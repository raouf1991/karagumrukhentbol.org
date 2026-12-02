import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import '../product-gallery.js';
import '../product-share.js';
import {makePreview,previewName,fetchImage} from './news-images.mjs';
export const share=globalThis.KH_PRODUCT_SHARE;
export async function getProducts(){
 const products=[];
 for(let offset=0;;offset+=500){
  const r=await fetch(`https://ukhnlbqjmulasfvgiqgn.supabase.co/rest/v1/store_products?active=eq.true&select=id,name_tr,name_en,description_tr,description_en,category,price,sale_price,image_url,image_urls,sizes,colors,stock,active,created_at,updated_at&order=id.asc&limit=500&offset=${offset}`,{headers:{apikey:'sb_publishable_nJDc_QBLF2IIr_we4PDJPQ_64YuLovu'},signal:AbortSignal.timeout(20000)});
  if(!r.ok)throw new Error(`Product query failed: ${r.status}`);
  const rows=await r.json();if(!Array.isArray(rows)||rows.some(p=>!share.isId(p.id)))throw new Error('Invalid products response');
  products.push(...rows);if(rows.length<500)return products;
 }
}
export function page(template,p,lang){
 const {esc}=share,title=share.title(p,lang),desc=share.description(p,lang),url=share.staticUrl(p,lang);
 const tags=`<title>${esc(title)} | Karagümrük Hentbol</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${esc(url)}"><meta property="og:type" content="product"><meta property="og:site_name" content="Karagümrük Hentbol"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${esc(url)}"><meta property="og:locale" content="${lang==='en'?'en_GB':'tr_TR'}"><meta property="og:image" content="${esc(p.preview_url)}"><meta property="og:image:secure_url" content="${esc(p.preview_url)}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(title)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${esc(p.preview_url)}"><link rel="alternate" hreflang="tr" href="${esc(share.staticUrl(p,'tr'))}"><link rel="alternate" hreflang="en" href="${esc(share.staticUrl(p,'en'))}">`;
 const schema=JSON.stringify({'@context':'https://schema.org','@type':'Product',name:title,description:desc,image:p.preview_url,url,sku:p.id,offers:{'@type':'Offer',priceCurrency:'TRY',price:Number(p.sale_price??p.price),availability:p.stock>0?'https://schema.org/InStock':'https://schema.org/OutOfStock',url}}).replace(/</g,'\\u003c');
 return template.replace('<html lang="tr">',`<html lang="${lang}">`).replace('<head>','<head><base href="/">')
 .replace(/<title>[\s\S]*?<\/title>/,'').replace(/<meta (?:name="(?:description|twitter:[^"]+)"|property="og:[^"]+")[^>]*>/g,'').replace(/<link rel="canonical"[^>]*>/,'')
 .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,()=>`<script type="application/ld+json">${schema}</script>`)
 .replace('</head>',()=>`${tags}</head>`).replace('<body>',`<body data-product-id="${esc(p.id)}">`)
 .replace('<div id="products" class="products"><div class="empty">Ürünler yükleniyor...</div></div>',()=>`<div id="products" class="products">${share.card(p,lang,[{id:p.id,revision:share.revision(p)}])}</div>`);
}
export async function generate(){
 const products=await getProducts(),template=await fs.readFile('store.html','utf8'),stage='.products-staging';
 const previous=await fs.readFile('products/index.json','utf8').then(JSON.parse).catch(()=>[]);
 await fs.rm(stage,{recursive:true,force:true});await fs.mkdir(`${stage}/previews`,{recursive:true});
 for(const p of products){
  const image=await makePreview(p.image_url?await fetchImage(p.image_url):await fs.readFile('assets/club-logo.png')),filename=previewName(p.id,image);
  p.preview_url=`${share.SITE_URL}/products/previews/${filename}`;
  await fs.writeFile(`${stage}/previews/${filename}`,image);
  for(const lang of ['tr','en'])await fs.writeFile(`${stage}/${path.basename(share.staticPath(p.id,lang))}`,page(template,p,lang));
 }
 const ids=new Set(products.map(p=>p.id));
 for(const old of previous.filter(p=>share.isId(p.id)&&!ids.has(p.id)))for(const lang of ['tr','en'])await fs.writeFile(`${stage}/${path.basename(share.staticPath(old.id,lang))}`,'<!doctype html><html><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Ürün mevcut değil / Product unavailable</title></head><body><p>Ürün mevcut değil / Product unavailable</p><a href="/store.html">Mağaza / Store</a></body></html>');
 await fs.writeFile(`${stage}/index.json`,JSON.stringify(products.map(p=>({id:p.id,revision:share.revision(p),image_url:p.image_url,preview_url:p.preview_url,url_tr:share.staticPath(p.id,'tr'),url_en:share.staticPath(p.id,'en')})),null,2)+'\n');
 let sitemap=await fs.readFile('sitemap.xml','utf8');sitemap=sitemap.replace(/\s*<url><loc>https:\/\/karagumrukhentbol\.org\/products\/[\s\S]*?<\/url>/g,'');
 const urls=products.flatMap(p=>['tr','en'].map(l=>`  <url><loc>${share.esc(share.staticUrl(p,l))}</loc><changefreq>weekly</changefreq><priority>0.7</priority></url>`)).join('\n');
 sitemap=sitemap.replace(/\s*<\/urlset>/,()=>`\n${urls}\n</urlset>`);
 await fs.mkdir('products',{recursive:true});await fs.cp(stage,'products',{recursive:true});await fs.writeFile('sitemap.xml',sitemap);await fs.rm(stage,{recursive:true,force:true});
 console.log(`Generated ${products.length} products in TR/EN with JPEG previews; originals unchanged.`);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href)await generate();
