import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import '../news-share.js';
import { page, generate } from '../scripts/generate-news-pages.mjs';
import { makePreview, MAX_PREVIEW_BYTES } from '../scripts/news-images.mjs';

const share = globalThis.KH_NEWS_SHARE;
const news = {id:'d42ddaa8-18f5-4f88-8827-3b8f68aa1749',title_tr:'Türkçe başlık',title_en:'English title',body_tr:'Türkçe açıklama',body_en:'English description',image_url:'https://ukhnlbqjmulasfvgiqgn.supabase.co/storage/v1/object/public/site-media/news/photo.png',preview_url:share.SITE_URL+'/news/previews/test.jpg',published_at:'2026-11-28T12:00:00Z',created_at:'2026-11-28T12:00:00Z'};
const meta = (html,key) => html.match(new RegExp(`<meta property="${key}" content="([^"]*)"`))?.[1];

test('each language has independent server-rendered title, description and URL',()=>{
  for(const lang of ['tr','en']){
    const html=page(news,[news],lang);
    assert.equal(meta(html,'og:title'),news['title_'+lang]);
    assert.equal(meta(html,'og:description'),news['body_'+lang]);
    assert.equal(meta(html,'og:url'),share.staticUrl(news,lang));
    assert.equal(meta(html,'og:image'),news.preview_url);
    assert.match(html,new RegExp(`<html lang="${lang}">`));
    assert.match(html,/class="cover" src="https:\/\/ukhnlbqjmulasfvgiqgn.supabase.co/);
  }
});

test('stale or missing snapshots use working official article URLs',()=>{
  assert.equal(share.resolve(news,'en',[]),share.articleUrl(news.id,'en'));
  assert.equal(share.resolve(news,'en',[{id:news.id,revision:'old'}]),share.articleUrl(news.id,'en'));
  assert.equal(share.resolve(news,'en',[{id:news.id,revision:share.revision(news),url:'https://example.com/'}]),share.staticUrl(news,'en'));
  assert.notEqual(share.revision(news),share.revision({...news,body_en:'Edited'}));
  assert.throws(()=>share.articleUrl('../outside','tr'));
});

test('content is escaped in tags and JSON-LD cannot close its script',()=>{
  const unsafe={...news,title_en:'" ><script>alert(1)</script>',body_en:'Text </script><script>alert(2)</script>'};
  const html=page(unsafe,[unsafe],'en');
  assert.ok(!html.includes('<script>alert('));
  const json=html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1];
  assert.equal(JSON.parse(json).headline,unsafe.title_en);
});

test('missing translation falls back to existing content without blank metadata',()=>{
  const html=page({...news,title_en:'',body_en:''},[],'en');
  assert.equal(meta(html,'og:title'),news.title_tr);
  assert.equal(meta(html,'og:description'),news.body_tr);
});

test('portrait, transparent and landscape images produce bounded JPG without cropping',async()=>{
  for(const [width,height] of [[400,1200],[2400,800],[1200,630]]){
    const input=await sharp({create:{width,height,channels:4,background:{r:255,g:0,b:0,alpha:0.8}}}).png().toBuffer();
    const original=Buffer.from(input);
    const output=await makePreview(input);
    const info=await sharp(output).metadata();
    assert.equal(info.format,'jpeg');assert.equal(info.width,1200);assert.equal(info.height,630);
    assert.ok(output.length<=MAX_PREVIEW_BYTES);assert.deepEqual(input,original);
    const center=await sharp(output).extract({left:600,top:315,width:1,height:1}).raw().toBuffer();
    assert.ok(center[0]>150);
  }
});

test('corrupt image fails instead of publishing a broken preview',async()=>{
  await assert.rejects(()=>makePreview(Buffer.from('not an image')));
});

test('article query language wins over saved preference and share buttons use the official domain',async()=>{
  const html=await fs.readFile(new URL('../news.html',import.meta.url),'utf8');
  const script=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1];
  const nodes=new Map();const element=key=>{if(!nodes.has(key))nodes.set(key,{innerHTML:'',content:'',textContent:''});return nodes.get(key);};
  const query={select(){return this;},eq(){return this;},neq(){return this;},order(){return this;},async maybeSingle(){return {data:news};},async limit(){return {data:[]};}};
  const context={URLSearchParams,AbortSignal,location:{search:'?id='+news.id+'&lang=en',origin:'https://preview.example.com'},localStorage:{getItem:()=> 'tr'},document:{documentElement:{},getElementById:element,querySelector:element},window:{KH_SUPABASE:{url:'https://test.invalid',publishableKey:'test'},KH_NEWS_SHARE:share,supabase:{createClient:()=>({from:()=>query})}},fetch:async()=>({ok:true,json:async()=>[{id:news.id,revision:share.revision(news),preview_url:news.preview_url}]}),navigator:{clipboard:{writeText:async value=>{context.copied=value;}}},alert:()=>{}};
  vm.runInNewContext(script,context);
  await new Promise(resolve=>setTimeout(resolve,20));
  assert.equal(context.document.documentElement.lang,'en');
  assert.match(element('page').innerHTML,/English title/);
  assert.ok(element('page').innerHTML.includes(encodeURIComponent(share.staticUrl(news,'en'))));
  assert.ok(!element('page').innerHTML.includes('preview.example.com'));
  await element('copyBtn').onclick();assert.equal(context.copied,share.staticUrl(news,'en'));
});

const worker=await import('data:text/javascript;base64,'+Buffer.from(await fs.readFile(new URL('../cloudflare-news-share-worker.js',import.meta.url),'utf8')).toString('base64'));
test('prepared Worker filters unpublished news, returns both languages, handles HEAD and avoids other site routes',async t=>{
  const calls=[];
  t.mock.method(globalThis,'fetch',async input=>{
    const url=typeof input==='string'?input:input.url;
    calls.push(url);
    if(url.includes('/rest/v1/news?')){assert.ok(url.includes('published=eq.true'));return Response.json([news]);}
    if(url.endsWith('/news/index.json'))return Response.json([{id:news.id,image_url:news.image_url,preview_url:news.preview_url}]);
    return new Response('origin preserved');
  });
  for(const lang of ['tr','en']){
    const response=await worker.default.fetch(new Request(share.SITE_URL+'/share/news?id='+news.id+'&lang='+lang));
    assert.equal(response.status,200);const html=await response.text();
    assert.equal(meta(html,'og:title'),news['title_'+lang]);
    assert.ok(html.includes('&amp;lang='+lang));
    assert.ok(html.includes('&amp;v='+share.revision(news)));
    assert.equal(meta(html,'og:image'),news.preview_url);
  }
  assert.equal(await (await worker.default.fetch(new Request(share.SITE_URL+'/share/news?id='+news.id,{method:'HEAD'}))).text(),'');
  assert.equal(await (await worker.default.fetch(new Request(share.SITE_URL+'/live'))).text(),'origin preserved');
  assert.equal((await worker.default.fetch(new Request(share.SITE_URL+'/share/news?id=invalid'))).status,400);
});

test('prepared Worker does not cache absent news or network failures',async t=>{
  t.mock.method(globalThis,'fetch',async()=>Response.json([]));
  let response=await worker.default.fetch(new Request(share.SITE_URL+'/share/news?id='+news.id));
  assert.equal(response.status,404);assert.equal(response.headers.get('cache-control'),'no-store');
  globalThis.fetch=async()=>{throw new Error('offline');};
  response=await worker.default.fetch(new Request(share.SITE_URL+'/share/news?id='+news.id));
  assert.equal(response.status,502);
});

test('new article generation preserves aliases and a failed image leaves prior output intact',async t=>{
  const cwd=process.cwd(),temp=await fs.mkdtemp(path.join(os.tmpdir(),'kh-news-'));
  const added={...news,id:'11111111-2222-3333-4444-555555555555',title_tr:'Yeni haber',title_en:'New article'};
  const input=await sharp({create:{width:100,height:200,channels:3,background:'red'}}).png().toBuffer();
  let broken=false;
  t.mock.method(globalThis,'fetch',async inputUrl=>String(inputUrl).includes('/rest/v1/news?')?Response.json([news,added]):new Response(broken?'invalid':input,{headers:{'content-type':'image/png'}}));
  try{
    process.chdir(temp);await fs.mkdir('news');
    const alias='news/previous-title-'+news.id+'.html';await fs.writeFile(alias,'old');
    await generate();
    const index=JSON.parse(await fs.readFile('news/index.json'));
    assert.equal(index.length,2);
    assert.match(await fs.readFile('news/'+added.id+'.en.html','utf8'),/New article/);
    assert.match(await fs.readFile(alias,'utf8'),/Türkçe başlık/);
    const before=await fs.readFile('news/index.json','utf8');broken=true;
    await assert.rejects(generate);
    assert.equal(await fs.readFile('news/index.json','utf8'),before);
  }finally{process.chdir(cwd);await fs.rm(temp,{recursive:true,force:true});}
});
