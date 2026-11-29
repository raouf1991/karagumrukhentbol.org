import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { getNews } from './generate-news-pages.mjs';
import '../news-share.js';
const share=globalThis.KH_NEWS_SHARE;
const live=process.argv.includes('--live');
const headers={'User-Agent':'facebookexternalhit/1.1'};
async function read(path,binary=false){
  if(!live)return fs.readFile(path,binary?undefined:'utf8');
  const response=await fetch(share.SITE_URL+'/'+path,{headers,signal:AbortSignal.timeout(20000)});
  assert.equal(response.status,200,path);
  if(binary)assert.match(response.headers.get('content-type'),/^image\/jpeg/);
  return binary?Buffer.from(await response.arrayBuffer()):response.text();
}
const decode=value=>value.replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
function meta(html,key){return decode(html.match(new RegExp(`<meta property="${key}" content="([^"]*)"`))?.[1]||'');}
const news=await getNews(),index=JSON.parse(await read('news/index.json'));
const results=[];
for(const n of news){
  const entry=index.find(x=>x.id===n.id);
  assert.equal(entry.revision,share.revision(n),'stale snapshot '+n.id);
  for(const lang of ['tr','en']){
    const file=share.staticPath(n.id,lang).slice(1);
    const html=await read(file);
    const title=n['title_'+lang]||n.title_tr||n.title_en||'';
    const body=n['body_'+lang]||n.body_tr||n.body_en||'';
    assert.equal(meta(html,'og:title'),title);
    assert.equal(meta(html,'og:description'),share.plain(body).slice(0,190));
    assert.equal(meta(html,'og:url'),share.staticUrl(n,lang));
    assert.equal(meta(html,'og:image'),entry.preview_url);
    assert.equal(meta(html,'og:locale'),lang==='tr'?'tr_TR':'en_GB');
    assert.equal(meta(html,'og:image:type'),'image/jpeg');
    const url=new URL(entry.preview_url);assert.equal(url.origin,share.SITE_URL);
  }
  const buffer=await read(new URL(entry.preview_url).pathname.slice(1),true);
  const info=await sharp(buffer).metadata();
  assert.equal(info.format,'jpeg');assert.equal(info.width,1200);assert.equal(info.height,630);
  assert.ok(buffer.length<=300*1024);
  results.push({id:n.id,languages:2,preview_bytes:buffer.length});
}
console.log(JSON.stringify({mode:live?'live HTTP (Facebook crawler user agent)':'local',articles:news.length,pages:news.length*2,results},null,2));
