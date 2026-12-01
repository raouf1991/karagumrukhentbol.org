import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import sharp from 'sharp';
import {share,page,generate} from '../scripts/generate-product-pages.mjs';
const template=await fs.readFile(new URL('../store.html',import.meta.url),'utf8');
const script=await fs.readFile(new URL('../store-order-email.js',import.meta.url),'utf8');
const p={id:'be8f2302-ac99-46ef-8bdd-b77ca094709c',name_tr:'Forma',name_en:'Match jersey',description_tr:'Kırmızı forma',description_en:'Red jersey',price:700,sale_price:600,stock:3,sizes:['S','M'],colors:['Red'],category:'jersey',image_url:'https://karagumrukhentbol.org/test.png',preview_url:'https://karagumrukhentbol.org/products/previews/test.jpg'};
test('product pages have unique localized metadata, safe HTML and existing checkout',()=>{
 for(const l of ['tr','en']){
  const html=page(template,p,l);assert.ok(html.includes(`property="og:title" content="${p['name_'+l]}"`));assert.ok(html.includes(`property="og:description" content="${p['description_'+l]}"`));assert.ok(html.includes(`property="og:url" content="${share.staticUrl(p,l)}"`));assert.equal((html.match(/property="og:title"/g)||[]).length,1);assert.ok(html.includes('<base href="/">'));assert.ok(html.includes('id="checkout"'));assert.ok(html.includes('data-size='));assert.ok(html.includes('data-color='));
 }
 const html=page(template,{...p,name_en:'</script><script>alert(1)</script>',description_en:'" ><script>alert(2)</script>'},'en');assert.ok(!html.includes('<script>alert('));
 assert.ok(share.description({...p,description_tr:null,description_en:null},'en').includes('600'));
 assert.notEqual(share.revision(p),share.revision({...p,price:800}));
 assert.ok(share.resolve(p,'tr',[]).startsWith(share.SITE_URL+'/store.html?product='));assert.throws(()=>share.staticPath('../oops','tr'));
});
test('store renders selected product, copies correct URL and retains size/cart behavior',async()=>{
 const nodes=new Map(),node=k=>{if(!nodes.has(k))nodes.set(k,{innerHTML:'',value:'',textContent:'',style:{},classList:{add(){},remove(){}},prepend(){}});return nodes.get(k)};
 const copy={dataset:{copyProduct:share.staticUrl(p,'en')}},add={dataset:{add:p.id}},query={select(){return this},eq(){return this},order(){return this},then(resolve){resolve({data:[p,{...p,id:'00000000-0000-0000-0000-000000000000',name_en:'Other product'}]})}};
 node(`[data-size="${p.id}"]`).value='M';node(`[data-color="${p.id}"]`).value='Red';const saved={};
 const context={URLSearchParams,AbortSignal,location:{search:'?lang=en'},localStorage:{getItem:()=>null,setItem:(k,v)=>saved[k]=v},document:{body:{dataset:{productId:p.id}},documentElement:{lang:'tr'},querySelector:node,querySelectorAll:s=>s==='[data-add]'?[add]:s==='[data-copy-product]'?[copy]:[],createElement:()=>node('back')},window:{KH_SUPABASE:{},KH_PRODUCT_SHARE:share,supabase:{createClient:()=>({from:()=>query})}},fetch:async()=>({ok:true,json:async()=>[{id:p.id,revision:share.revision(p)}]}),navigator:{clipboard:{writeText:async v=>context.copied=v}},setTimeout:()=>{},console};
 vm.runInNewContext(script,context);await new Promise(r=>setTimeout(r,20));
 assert.ok(node('#products').innerHTML.includes('Match jersey'));assert.ok(!node('#products').innerHTML.includes('Other product'));
 await copy.onclick();assert.equal(context.copied,share.staticUrl(p,'en'));add.onclick();const cart=JSON.parse(saved['kh-store-cart']);assert.equal(cart[0].size,'M');assert.equal(cart[0].color,'Red');assert.equal(cart[0].price,600);assert.equal(cart[0].qty,1);
});
test('new product generation is deterministic and failures preserve published output',async t=>{
 const cwd=process.cwd(),tmp=await fs.mkdtemp(path.join(os.tmpdir(),'product-preview-'));const image=await sharp({create:{width:30,height:60,channels:3,background:'red'}}).png().toBuffer();let bad=false,active=true;
 t.mock.method(globalThis,'fetch',async url=>String(url).includes('/rest/v1/')?Response.json(active?[p]:[]):new Response(bad?'bad':image,{headers:{'content-type':'image/png'}}));
 try{process.chdir(tmp);await fs.writeFile('store.html',template);await fs.writeFile('sitemap.xml','<urlset><url><loc>https://karagumrukhentbol.org/news/test.html</loc></url></urlset>');await generate();const first=await fs.readFile('products/index.json','utf8'),site=await fs.readFile('sitemap.xml','utf8');assert.ok(site.includes('/news/test.html'));await generate();assert.equal(await fs.readFile('products/index.json','utf8'),first);assert.equal(await fs.readFile('sitemap.xml','utf8'),site);bad=true;await assert.rejects(generate);assert.equal(await fs.readFile('products/index.json','utf8'),first);active=false;await generate();assert.match(await fs.readFile(`products/${p.id}.tr.html`,'utf8'),/noindex/);assert.deepEqual(JSON.parse(await fs.readFile('products/index.json','utf8')),[])}finally{process.chdir(cwd);await fs.rm(tmp,{recursive:true,force:true})}
});

test('pending and stale products never expose generic links through share controls',()=>{
 for(const index of [[],[{id:p.id,revision:'stale'}]]){
  const actions=share.actions(p,'tr',index);assert.ok(actions.includes('hazırlanıyor'));assert.ok(!actions.includes('wa.me'));assert.ok(!actions.includes('facebook.com'));assert.ok(!actions.includes('data-copy-product'));
  const card=share.card(p,'tr',index);assert.ok(card.includes('data-add='));assert.ok(card.includes('data-size='));
 }
 const actions=share.actions(p,'en',[{id:p.id,revision:share.revision(p)}]);assert.ok(actions.includes(encodeURIComponent(share.staticUrl(p,'en'))));assert.ok(!actions.includes('store.html'));
});

test('pending preview refresh unlocks sharing without replacing size or cart controls',async()=>{
 const nodes=new Map(),node=k=>{if(!nodes.has(k))nodes.set(k,{innerHTML:'',value:'',textContent:'',style:{},classList:{add(){},remove(){}},prepend(){}});return nodes.get(k)};
 const sharing={dataset:{productSharing:p.id},innerHTML:share.actions(p,'tr',[])},query={select(){return this},eq(){return this},order(){return this},then(resolve){resolve({data:[p]})}};
 let ready=false;const timers=[];
 const context={URLSearchParams,AbortSignal,location:{search:''},localStorage:{getItem:()=>null,setItem(){}},document:{body:{dataset:{}},documentElement:{lang:'tr'},querySelector:node,querySelectorAll:s=>s==='[data-product-sharing]'?[sharing]:[],createElement:()=>node('back')},window:{KH_SUPABASE:{},KH_PRODUCT_SHARE:share,supabase:{createClient:()=>({from:()=>query})}},fetch:async()=>({ok:true,json:async()=>ready?[{id:p.id,revision:share.revision(p)}]:[]}),setTimeout:fn=>timers.push(fn),console};
 vm.runInNewContext(script,context);await new Promise(r=>setTimeout(r,20));assert.equal(timers.length,1);const before=node('#products').innerHTML;node('[data-size]').value='M';ready=true;await timers.shift()();assert.ok(sharing.innerHTML.includes('data-copy-product'));assert.equal(node('#products').innerHTML,before);assert.equal(node('[data-size]').value,'M');assert.equal(timers.length,0);
});
