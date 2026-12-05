import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import '../news-share.js';
import { makePreview, previewName, fetchImage } from './news-images.mjs';
const share = globalThis.KH_NEWS_SHARE;

const SUPABASE_URL='https://ukhnlbqjmulasfvgiqgn.supabase.co';
const SUPABASE_KEY='sb_publishable_nJDc_QBLF2IIr_we4PDJPQ_64YuLovu';
const SITE_URL='https://karagumrukhentbol.org';
const OUT_DIR='news';

const esc=(v='')=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const plain=(v='')=>String(v).replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
const slugify=(v='')=>String(v).toLocaleLowerCase('tr-TR').replace(/ğ/g,'g').replace(/ü/g,'u').replace(/ş/g,'s').replace(/ı/g,'i').replace(/ö/g,'o').replace(/ç/g,'c').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,90)||'haber';
const fileName=n=>`${slugify(n.title_tr||n.title_en)}-${n.id}.html`;

export async function getNews(){
 const news=[];
 for(let offset=0;;offset+=500){
  const url=`${SUPABASE_URL}/rest/v1/news?published=eq.true&select=id,title_tr,title_en,body_tr,body_en,image_url,published_at,created_at&order=published_at.desc,id.asc&limit=500&offset=${offset}`;
  const r=await fetch(url,{headers:{apikey:SUPABASE_KEY},signal:AbortSignal.timeout(20000)});
  if(!r.ok)throw new Error(`Supabase returned ${r.status}`);
  const rows=await r.json();
  if(!Array.isArray(rows)||rows.some(n=>!share.isId(n.id)))throw new Error('Invalid news response');
  news.push(...rows);
  if(rows.length<500)return news;
 }
}

export function page(n,all,lang='tr'){
 lang=share.language(lang);
 const tr=lang==='tr';
 const title=(tr?n.title_tr:n.title_en)||(tr?n.title_en:n.title_tr)||(tr?'Haber':'News');
 const body=(tr?n.body_tr:n.body_en)||(tr?n.body_en:n.body_tr)||'';
 const desc=plain(body).slice(0,190)||(tr?'Karagümrük Hentbol Spor Kulübü haberleri':'News from Karagümrük Handball Club');
 const image=n.preview_url;
 const canonical=share.staticUrl(n,lang);
 const published=new Date(n.published_at||n.created_at||Date.now());
 const iso=published.toISOString();
 const date=published.toLocaleDateString(tr?'tr-TR':'en-GB',{year:'numeric',month:'long',day:'numeric'});
 const related=all.filter(x=>x.id!==n.id).slice(0,3).map(x=>`<a class="card" href="${esc(share.staticUrl(x,lang))}">${x.image_url?`<img src="${esc(x.image_url)}" alt="${esc((tr?x.title_tr:x.title_en)||x.title_tr||x.title_en||'')}">`:''}<h3>${esc((tr?x.title_tr:x.title_en)||x.title_tr||x.title_en||'')}</h3></a>`).join('');
 const schema=JSON.stringify({'@context':'https://schema.org','@type':'NewsArticle',headline:title,description:desc,image:[image],datePublished:iso,dateModified:iso,mainEntityOfPage:canonical,author:{'@type':'Organization',name:'Karagümrük Hentbol Spor Kulübü',url:SITE_URL},publisher:{'@type':'SportsOrganization',name:'Karagümrük Hentbol Spor Kulübü',logo:{'@type':'ImageObject',url:`${SITE_URL}/assets/club-logo.png`}}}).replace(/</g,'\\u003c');
 return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} | Karagümrük Hentbol</title><meta name="description" content="${esc(desc)}"><meta name="robots" content="index,follow,max-image-preview:large"><link rel="canonical" href="${esc(canonical)}"><link rel="manifest" href="/manifest.webmanifest"><meta name="theme-color" content="#e10600"><meta property="og:type" content="article"><meta property="og:site_name" content="Karagümrük Hentbol Spor Kulübü"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${esc(image)}"><meta property="og:image:secure_url" content="${esc(image)}"><meta property="og:url" content="${esc(canonical)}"><meta property="og:locale" content="${tr?'tr_TR':'en_GB'}"><meta property="og:locale:alternate" content="${tr?'en_GB':'tr_TR'}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(title)}"><link rel="alternate" hreflang="tr" href="${esc(share.staticUrl(n,'tr'))}"><link rel="alternate" hreflang="en" href="${esc(share.staticUrl(n,'en'))}"><meta property="article:published_time" content="${iso}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${esc(image)}"><script type="application/ld+json">${schema}</script><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Inter:wght@400;600;700&display=swap" rel="stylesheet"><style>*{box-sizing:border-box}body{margin:0;background:#f3f4f6;color:#151515;font-family:Inter,Arial,sans-serif}.top{background:#111;color:#fff}.wrap{width:min(1040px,calc(100% - 32px));margin:auto}.nav{min-height:82px;display:flex;align-items:center;justify-content:space-between}.brand{display:flex;align-items:center;gap:13px;color:#fff;text-decoration:none;font:800 24px 'Barlow Condensed',sans-serif}.brand img{width:62px;height:62px;object-fit:contain;background:#fff;border-radius:50%}.back{color:#fff;text-decoration:none;font-weight:700}.hero{background:linear-gradient(135deg,#111,#290000);padding:58px 0 105px;color:#fff}.kick{color:#ff423d;font-weight:800;letter-spacing:.12em;text-transform:uppercase}.hero h1{font:800 clamp(38px,7vw,74px)/1 'Barlow Condensed',sans-serif;margin:14px 0 20px;max-width:950px}.date{color:#ddd}.article{width:min(900px,calc(100% - 32px));margin:-62px auto 58px;background:#fff;border-radius:18px;overflow:hidden;box-shadow:0 18px 60px #0002}.cover{display:block;width:100%;max-height:560px;object-fit:cover}.content{padding:clamp(25px,5vw,56px)}.body{white-space:pre-wrap;font-size:18px;line-height:1.85}.actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:34px;padding-top:22px;border-top:1px solid #ddd}.btn{padding:13px 18px;border-radius:8px;text-decoration:none;font-weight:800}.red{background:#e10600;color:#fff}.black{background:#111;color:#fff}.related{padding-bottom:60px}.related h2{font:800 36px 'Barlow Condensed',sans-serif}.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}.card{background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 8px 25px #0001;color:#111;text-decoration:none}.card img{width:100%;height:170px;object-fit:cover}.card h3{font:700 24px 'Barlow Condensed',sans-serif;padding:16px;margin:0}@media(max-width:760px){.grid{grid-template-columns:1fr}.brand span{display:none}}</style></head><body><header class="top"><div class="wrap nav"><a class="brand" href="/"><img src="/assets/club-logo.png" alt="Karagümrük Hentbol"><span>KARAGÜMRÜK HENTBOL</span></a><a class="back" href="/#news">← ${tr?'Haberlere Dön':'Back to News'}</a></div></header><main><section class="hero"><div class="wrap"><span class="kick">${tr?'Kulüpten Haberler':'Club News'}</span><h1>${esc(title)}</h1><time class="date" datetime="${iso}">${esc(date)}</time></div></section><article class="article">${n.image_url?`<img class="cover" src="${esc(n.image_url)}" alt="${esc(title)}">`:''}<div class="content"><div class="body">${esc(body.replace(/https:\/\/karagumrukhentbol\.org\/#academyForm\s*$/i,"").trimEnd())}</div>${/https:\/\/karagumrukhentbol\.org\/#academyForm\s*$/i.test(body)?`<div style="margin-top:28px"><a class="btn red" style="display:inline-block" href="https://karagumrukhentbol.org/index.html?apply=academy#academyForm">${tr?'AKADEMİ KAYIT FORMU – HEMEN BAŞVUR':'ACADEMY APPLICATION FORM – APPLY NOW'}</a></div>`:""}<div class="actions"><a class="btn red" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(title+' '+canonical)}">${tr?'WhatsApp’ta Paylaş':'Share on WhatsApp'}</a><a class="btn black" href="${esc(canonical)}">${tr?'Bağlantıyı Kopyala':'Copy Share Link'}</a></div></div></article><section class="wrap related"><h2>${tr?'Diğer Haberler':'Other News'}</h2><div class="grid">${related}</div></section></main><script>document.querySelector('.black').addEventListener('click',async e=>{e.preventDefault();await navigator.clipboard.writeText(document.querySelector('link[rel=canonical]').href);alert(${JSON.stringify(tr?'Bağlantı kopyalandı.':'Link copied.')});});</script></body></html>`;
}

function sitemap(news){
 const staticUrls=[['/', 'daily','1.0'],['/news.html','daily','0.8'],['/store.html','weekly','0.7'],['/sponsorship.html','monthly','0.7'],['/sponsorship-en.html','monthly','0.7']];
 const rows=staticUrls.map(([u,f,p])=>`  <url><loc>${SITE_URL}${u}</loc><changefreq>${f}</changefreq><priority>${p}</priority></url>`);
 for(const n of news)for(const lang of ['tr','en']){const d=new Date(n.published_at||n.created_at||Date.now()).toISOString().slice(0,10);rows.push(`  <url><loc>${esc(share.staticUrl(n,lang))}</loc><lastmod>${d}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>`)}
 return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join('\n')}\n</urlset>\n`;
}

export async function generate(){
 const news=await getNews();
 const staging='.news-staging';
 await fs.rm(staging,{recursive:true,force:true});
 await fs.mkdir(path.join(staging,'previews'),{recursive:true});
 const previous=await fs.readFile(path.join(OUT_DIR,'index.json'),'utf8').then(JSON.parse).catch(()=>[]);
 // Finish every download and conversion before changing published output files.
 for(const n of news){
  const input=n.image_url?await fetchImage(n.image_url):await fs.readFile('assets/club-logo.png');
  const buffer=await makePreview(input);
  const name=previewName(n.id,buffer);
  n.preview_url=`${SITE_URL}/news/previews/${name}`;
  await fs.writeFile(path.join(staging,'previews',name),buffer);
 }
 const existing=await fs.readdir(OUT_DIR).catch(()=>[]);
 for(const n of news){
  for(const lang of ['tr','en'])await fs.writeFile(path.join(staging,path.basename(share.staticPath(n.id,lang))),page(n,news,lang));
  // Keep all previously shared Turkish slug URLs working, including renamed titles.
  const aliases=new Set([fileName(n),...existing.filter(f=>f.endsWith(`-${n.id}.html`))]);
  for(const alias of aliases)await fs.writeFile(path.join(staging,alias),page(n,news,'tr'));
 }
 const liveIds=new Set(news.map(n=>n.id));
 for(const old of previous.filter(n=>!liveIds.has(n.id))){
  for(const filename of existing.filter(f=>f.endsWith(`-${old.id}.html`)||f===`${old.id}.tr.html`||f===`${old.id}.en.html`)){
   await fs.writeFile(path.join(staging,filename),'<!doctype html><html><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>News unavailable</title></head><body><p>Haber yayında değil / This news is not published.</p><a href="/">Karagümrük Hentbol</a></body></html>');
  }
 }
 const index=news.map(n=>({id:n.id,url:share.staticPath(n.id,'tr'),url_tr:share.staticPath(n.id,'tr'),url_en:share.staticPath(n.id,'en'),revision:share.revision(n),image_url:n.image_url,preview_url:n.preview_url}));
 await fs.writeFile(path.join(staging,'index.json'),JSON.stringify(index,null,2)+'\n');
 await fs.mkdir(OUT_DIR,{recursive:true});
 await fs.cp(staging,OUT_DIR,{recursive:true});
 await fs.writeFile('sitemap.xml',sitemap(news));
 await fs.rm(staging,{recursive:true,force:true});
 console.log(`Generated ${news.length} news items in TR/EN with JPEG previews; original images unchanged.`);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href)await generate();
