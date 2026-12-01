/* Public product sharing helpers; used by the store and static generator. */
(function(root){
 const SITE_URL='https://karagumrukhentbol.org';
 const isId=id=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(id));
 const language=v=>v==='en'?'en':'tr';
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const plain=v=>String(v||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
 const title=(p,l)=>plain(p[`name_${language(l)}`]||p.name_tr||p.name_en)||(l==='en'?'Product':'Ürün');
 const money=(p,l)=>new Intl.NumberFormat(language(l)==='en'?'en-GB':'tr-TR',{style:'currency',currency:'TRY'}).format(Number(p.sale_price??p.price??0));
 const description=(p,l)=>plain(p[`description_${language(l)}`]||p.description_tr||p.description_en).slice(0,190)||`${title(p,l)} · ${money(p,l)} · Karagümrük Hentbol ${language(l)==='en'?'Official Store':'Resmî Mağaza'}`;
 function revision(p){let h=2166136261;const s=JSON.stringify(['name_tr','name_en','description_tr','description_en','image_url','price','sale_price'].map(k=>p[k]??''));for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return(h>>>0).toString(16).padStart(8,'0')}
 function staticPath(id,l){if(!isId(id))throw new Error('Invalid product ID');return `/products/${id}.${language(l)}.html`}
 const staticUrl=(p,l)=>`${SITE_URL}${staticPath(p.id,l)}?v=${revision(p)}`;
 function resolve(p,l,index=[]){return index.some(x=>x.id===p.id&&x.revision===revision(p))?staticUrl(p,l):`${SITE_URL}/store.html?product=${encodeURIComponent(p.id)}&lang=${language(l)}`}
 function isReady(p,index=[]){return index.some(x=>x.id===p.id&&x.revision===revision(p))}
 function actions(p,l='tr',index=[]){
  const en=language(l)==='en';
  if(!isReady(p,index))return `<small class="muted" role="status">${en?'Your product is available. Its sharing preview is being prepared; sharing buttons will appear automatically when ready.':'Ürün satışta. Paylaşım önizlemesi hazırlanıyor; hazır olduğunda paylaşım düğmeleri otomatik olarak görünecek.'}</small>`;
  const url=staticUrl(p,l),name=title(p,l);
  return `<div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn dark" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(name+' '+url)}">WhatsApp</a><a class="btn light" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}">Facebook</a><button class="btn light" data-copy-product="${esc(url)}">${en?'Copy Link':'Bağlantıyı Kopyala'}</button></div>`;
 }
 function card(p,l='tr',index=[]){
  l=language(l);const en=l==='en',name=title(p,l),url=resolve(p,l,index);
  const category=({jersey:en?'Jersey':'Forma',training:en?'Training':'Antrenman',fan:en?'Fan':'Taraftar',accessory:en?'Accessory':'Aksesuar',other:en?'Other':'Diğer'})[p.category]||p.category;
  return `<article class="product" data-product-id="${esc(p.id)}"><img src="${esc(p.image_url||'/assets/club-logo.png')}" alt="${esc(name)}"><div class="product-body"><div class="muted">${esc(category)}</div><h3><a style="color:inherit;text-decoration:none" href="${esc(url)}">${esc(name)}</a></h3><div class="muted">${esc(p[`description_${l}`]||p.description_tr||p.description_en||'')}</div><div class="price">${esc(money(p,l))}${p.sale_price!=null?`<span class="old">${esc(money({...p,sale_price:null},l))}</span>`:''}</div><div class="muted">${en?'Stock':'Stok'}: ${esc(p.stock)}</div><div class="opts">${p.sizes?.length?`<select aria-label="${en?'Size':'Beden'}" data-size="${esc(p.id)}">${p.sizes.map(x=>`<option>${esc(x)}</option>`).join('')}</select>`:'<span></span>'}${p.colors?.length?`<select aria-label="${en?'Color':'Renk'}" data-color="${esc(p.id)}">${p.colors.map(x=>`<option>${esc(x)}</option>`).join('')}</select>`:'<span></span>'}</div><button class="btn red" data-add="${esc(p.id)}" ${p.stock<1?'disabled':''}>${p.stock<1?(en?'Sold out':'Tükendi'):(en?'Add to Cart':'Sepete Ekle')}</button><div data-product-sharing="${esc(p.id)}">${actions(p,l,index)}</div></div></article>`;
 }
 root.KH_PRODUCT_SHARE=Object.freeze({SITE_URL,isId,language,esc,title,description,money,revision,staticPath,staticUrl,resolve,isReady,actions,card});
})(globalThis);
