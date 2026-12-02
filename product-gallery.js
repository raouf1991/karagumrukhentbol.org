(function(root){
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const safe=url=>typeof url==='string'&&(url.startsWith('https://')||(/^\/(?!\/)/).test(url));
 function images(p){return [...new Set([p.image_url,...(Array.isArray(p.image_urls)?p.image_urls:[])].filter(safe))].slice(0,8)}
 function markup(p,title,lang='tr'){
  const urls=images(p);if(!urls.length)urls.push('/assets/club-logo.png');const en=lang==='en';
  return `<div class="product-gallery" data-gallery-images="${esc(JSON.stringify(urls))}" data-gallery-title="${esc(title)}" data-gallery-lang="${lang==='en'?'en':'tr'}"><button class="gallery-open" type="button" aria-label="${en?'Enlarge image':'Görseli büyüt'}: ${esc(title)}"><img class="gallery-main" src="${esc(urls[0])}" alt="${esc(title)}"><span class="gallery-hint">${en?'Tap to enlarge':'Büyütmek için dokunun'}</span></button>${urls.length>1?`<div class="gallery-thumbs" aria-label="${en?'Product images':'Ürün görselleri'}">${urls.map((url,i)=>`<button type="button" data-gallery-index="${i}" aria-label="${en?'Image':'Görsel'} ${i+1}" aria-pressed="${i===0}"><img src="${esc(url)}" alt="" loading="lazy"></button>`).join('')}</div>`:''}</div>`;
 }
 function mount(doc){
  let modal,source,urls=[],index=0,trigger;
  function display(i){index=(i+urls.length)%urls.length;const img=modal.querySelector('img');img.src=urls[index];img.alt=source.dataset.galleryTitle+' — '+(index+1);modal.querySelector('[data-count]').textContent=`${index+1} / ${urls.length}`;modal.querySelectorAll('[data-step]').forEach(b=>b.hidden=urls.length<2)}
  function select(gallery,i){const list=JSON.parse(gallery.dataset.galleryImages);if(!list[i])return;gallery.dataset.galleryCurrent=String(i);gallery.querySelector('.gallery-main').src=list[i];gallery.querySelectorAll('[data-gallery-index]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.galleryIndex)===i)))}
  doc.addEventListener('click',event=>{
   const thumb=event.target.closest('[data-gallery-index]');if(thumb){select(thumb.closest('.product-gallery'),Number(thumb.dataset.galleryIndex));return}
   const open=event.target.closest('.gallery-open');if(!open)return;
   source=open.closest('.product-gallery');urls=JSON.parse(source.dataset.galleryImages);trigger=open;
   if(!modal){modal=doc.createElement('dialog');modal.className='product-lightbox';modal.innerHTML='<div class="lightbox-toolbar"><span data-count aria-live="polite"></span><button type="button" data-close-gallery></button></div><div class="lightbox-stage"><button type="button" data-step="-1">‹</button><img alt=""><button type="button" data-step="1">›</button></div>';doc.body.append(modal);
    modal.querySelector('[data-close-gallery]').onclick=()=>modal.close();modal.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>display(index+Number(b.dataset.step)));
    modal.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();display(index+(e.key==='ArrowRight'?1:-1))}});
    modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});modal.addEventListener('close',()=>{if(trigger?.isConnected)trigger.focus()});
    let touchX;modal.addEventListener('touchstart',e=>{touchX=e.touches[0].clientX},{passive:true});modal.addEventListener('touchend',e=>{if(touchX!=null){const dx=e.changedTouches[0].clientX-touchX;if(Math.abs(dx)>50)display(index+(dx<0?1:-1));touchX=null}},{passive:true});
   }
   const en=source.dataset.galleryLang==='en';modal.setAttribute('aria-label',source.dataset.galleryTitle);modal.querySelector('[data-close-gallery]').textContent=en?'Close ✕':'Kapat ✕';modal.querySelector('[data-step="-1"]').setAttribute('aria-label',en?'Previous image':'Önceki görsel');modal.querySelector('[data-step="1"]').setAttribute('aria-label',en?'Next image':'Sonraki görsel');display(Number(source.dataset.galleryCurrent||0));modal.showModal();
  });
 }
 root.KH_PRODUCT_GALLERY=Object.freeze({images,markup,mount});
 if(typeof document!=='undefined')mount(document);
})(globalThis);
