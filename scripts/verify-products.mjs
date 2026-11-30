import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import {getProducts,share} from './generate-product-pages.mjs';
const live=process.argv.includes('--live'),headers={'User-Agent':'facebookexternalhit/1.1'};
async function read(path){if(!live)return fs.readFile(path);const r=await fetch(`${share.SITE_URL}/${path}`,{headers,signal:AbortSignal.timeout(20000)});assert.equal(r.status,200,path);return Buffer.from(await r.arrayBuffer())}
const index=JSON.parse(await read('products/index.json')),products=await getProducts();
assert.equal(index.length,products.length);
for(const p of products){
 const entry=index.find(x=>x.id===p.id);assert.equal(entry.revision,share.revision(p));
 for(const lang of ['tr','en']){
  const html=String(await read(share.staticPath(p.id,lang).slice(1)));
  for(const [key,value]of Object.entries({'og:title':share.title(p,lang),'og:description':share.description(p,lang),'og:url':share.staticUrl(p,lang),'og:image':entry.preview_url,'og:locale':lang==='en'?'en_GB':'tr_TR'})){
   assert.equal(html.match(new RegExp(`<meta property="${key}" content="([^"]*)"`))?.[1],share.esc(value),key);
  }
  assert.ok(html.includes(`data-product-id="${p.id}"`));assert.ok(html.includes('data-add='));
 }
 const image=await read(new URL(entry.preview_url).pathname.slice(1)),meta=await sharp(image).metadata();
 assert.equal(meta.format,'jpeg');assert.equal(meta.width,1200);assert.equal(meta.height,630);assert.ok(image.length<=300*1024);
 console.log(`${p.id}: TR/EN metadata and JPEG passed (${image.length} bytes)`);
}
console.log(`Verified ${products.length} products (${live?'live':'local'}).`);
