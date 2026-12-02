(function(root){
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 class GalleryEditor{
  constructor(container,input,notify){this.container=container;this.input=input;this.notify=notify;this.items=[];
   input.addEventListener('change',()=>{try{this.addFiles([...input.files])}catch(e){notify(e.message,true)}finally{input.value=''}});
   container.addEventListener('click',e=>{const b=e.target.closest('[data-gallery-action]');if(!b)return;const i=Number(b.dataset.index);if(b.dataset.galleryAction==='remove')this.remove(i);else this.move(i,b.dataset.galleryAction==='primary'?0:i+Number(b.dataset.galleryAction));});
  }
  setProduct(p={}){this.items.forEach(x=>{if(x.preview)URL.revokeObjectURL(x.preview)});this.items=[...new Set([p.image_url,...(p.image_urls||[])].filter(Boolean))].map(url=>({url}));this.render()}
  addFiles(files){if(this.items.length+files.length>8)throw Error('En fazla 8 görsel ekleyebilirsiniz.');for(const f of files){if(!['image/jpeg','image/png','image/webp'].includes(f.type))throw Error('Yalnızca JPG, PNG veya WEBP yükleyin.');if(f.size>5*1024*1024)throw Error('Her görsel en fazla 5 MB olabilir.')}this.items.push(...files.map(file=>({file,preview:URL.createObjectURL(file)})));this.render()}
  move(i,to){if(i<0||i>=this.items.length||to<0||to>=this.items.length)return;const [item]=this.items.splice(i,1);this.items.splice(to,0,item);this.render()}
  remove(i){if(!this.items[i])return;const [item]=this.items.splice(i,1);if(item.preview)URL.revokeObjectURL(item.preview);this.render()}
  render(){this.container.innerHTML=this.items.length?this.items.map((x,i)=>`<div class="admin-gallery-item"><img src="${esc(x.preview||x.url)}" alt="Ürün görseli ${i+1}"><small>${i===0?'Ana görsel (paylaşım)':`Görsel ${i+1}`}</small><div class="actions"><button type="button" data-gallery-action="primary" data-index="${i}" ${i===0?'disabled':''}>Ana görsel</button><button type="button" data-gallery-action="-1" data-index="${i}" aria-label="Öne taşı" ${i===0?'disabled':''}>←</button><button type="button" data-gallery-action="1" data-index="${i}" aria-label="Geri taşı" ${i===this.items.length-1?'disabled':''}>→</button><button type="button" data-gallery-action="remove" data-index="${i}">Kaldır</button></div></div>`).join(''):'<p>Henüz görsel yok.</p>'}
  async save(upload){for(const item of this.items)if(!item.url){item.url=await upload(item.file);if(!item.url)throw Error('Görsel yüklenemedi.')}const urls=this.items.map(x=>x.url);return {image_url:urls[0]||null,image_urls:urls.slice(1)}}
 }
 root.KH_PRODUCT_GALLERY_EDITOR=GalleryEditor;
})(globalThis);
