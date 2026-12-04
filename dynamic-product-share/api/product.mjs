// Deploy this isolated directory as a Vercel project; it does not replace the store.
const SITE='https://karagumrukhentbol.org';
const DB='https://ukhnlbqjmulasfvgiqgn.supabase.co';
const KEY='sb_publishable_nJDc_QBLF2IIr_we4PDJPQ_64YuLovu';
const ID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const plain=v=>String(v??'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 res.setHeader('X-Content-Type-Options','nosniff');
 if(!['GET','HEAD'].includes(req.method)){res.setHeader('Allow','GET, HEAD');return res.status(405).end();}
 const id=typeof req.query.id==='string'?req.query.id:'',lang=req.query.lang==='en'?'en':'tr';
 if(!ID.test(id))return res.status(400).send('Invalid product.');
 try{
 const url=new URL(DB+'/rest/v1/store_products');url.searchParams.set('id','eq.'+id);url.searchParams.set('active','eq.true');url.searchParams.set('select','id,name_tr,name_en,description_tr,description_en,image_url,image_urls');url.searchParams.set('limit','1');
 const response=await fetch(url,{headers:{apikey:KEY,Accept:'application/json'},signal:AbortSignal.timeout(8000)});
 if(!response.ok)return res.status(502).send('Product temporarily unavailable.');
 const rows=await response.json(),p=rows?.[0];
 if(!p)return res.status(404).send('Product not found.');
 const title=plain(p['name_'+lang]||p.name_tr||p.name_en)||'Karagümrük Hentbol';
 const desc=plain(p['description_'+lang]||p.description_tr||p.description_en).slice(0,190);
 const allowed=DB+'/storage/v1/object/public/site-media/store/';
 const image=[p.image_url,...(Array.isArray(p.image_urls)?p.image_urls:[])].find(v=>typeof v==='string'&&v.startsWith(allowed))||SITE+'/assets/club-logo.png';
 const destination=SITE+'/store.html?product='+encodeURIComponent(id)+'&lang='+lang;
 const revision=typeof req.query.v==='string'&&/^[a-f0-9]{8}$/i.test(req.query.v)?'&v='+req.query.v:'';
 // Relative canonical avoids trusting request Host headers; use configured trusted deployment URL when provided.
 const base=process.env.PUBLIC_SHARE_ORIGIN;
 const canonical=base?new URL('/api/product?id='+encodeURIComponent(id)+'&lang='+lang+revision,base).href:destination;
 res.setHeader('Content-Type','text/html; charset=utf-8');
 res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src https:; base-uri 'none'; frame-ancestors 'none'");
 const html='<!doctype html><html lang="'+lang+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title><meta name="description" content="'+esc(desc)+'"><meta property="og:type" content="product"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(desc)+'"><meta property="og:image" content="'+esc(image)+'"><meta property="og:url" content="'+esc(canonical)+'"><meta property="og:site_name" content="Karagümrük Hentbol"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+esc(title)+'"><meta name="twitter:description" content="'+esc(desc)+'"><meta name="twitter:image" content="'+esc(image)+'"></head><body><h1>'+esc(title)+'</h1><a href="'+esc(destination)+'">'+(lang==='en'?'Open product':'Ürünü aç')+'</a><script>location.replace('+JSON.stringify(destination)+');</script></body></html>';
 return req.method==='HEAD'?res.status(200).end():res.status(200).send(html);
 }catch{return res.status(502).send('Product temporarily unavailable.');}
}
