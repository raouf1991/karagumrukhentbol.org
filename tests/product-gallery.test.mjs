import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {JSDOM} from 'jsdom';
import '../product-gallery.js';
const gallery=globalThis.KH_PRODUCT_GALLERY;
const p={image_url:'https://example.com/front.jpg',image_urls:['https://example.com/back.jpg','https://example.com/detail.jpg']};
const viewerCode=await fs.readFile(new URL('../product-gallery.js',import.meta.url),'utf8');
const editorCode=await fs.readFile(new URL('../admin-product-gallery.js',import.meta.url),'utf8');

test('gallery preserves primary, deduplicates URLs and renders safe thumbnails',()=>{
 assert.deepEqual(gallery.images({...p,image_urls:[p.image_url,...p.image_urls,'javascript:alert(1)']}),[p.image_url,...p.image_urls]);
 assert.equal(gallery.images({image_url:p.image_url}).length,1);
 const html=gallery.markup(p,'"<unsafe>','en');assert.ok(!html.includes('<unsafe>'));assert.equal((html.match(/data-gallery-index=/g)||[]).length,3);
 assert.ok(!gallery.markup({image_url:p.image_url},'One').includes('data-gallery-index'));
});

test('thumbnails, enlargement, arrows, swipe and focus return work without rerendering cart controls',()=>{
 const dom=new JSDOM(`<body>${gallery.markup(p,'Jersey','en')}<select id="size"><option>M</option></select></body>`,{runScripts:'outside-only'}),w=dom.window,d=w.document;
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false;this.dispatchEvent(new w.Event('close'))};w.eval(viewerCode);
 d.querySelector('[data-gallery-index="1"]').click();assert.equal(d.querySelector('.gallery-main').src,p.image_urls[0]);assert.equal(d.querySelector('[aria-pressed="true"]').dataset.galleryIndex,'1');
 const opener=d.querySelector('.gallery-open');opener.click();const modal=d.querySelector('dialog');assert.equal(modal.open,true);assert.equal(modal.querySelector('img').src,p.image_urls[0]);
 modal.querySelector('[data-step="1"]').click();assert.equal(modal.querySelector('img').src,p.image_urls[1]);modal.dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));assert.equal(modal.querySelector('img').src,p.image_url);
 const start=new w.Event('touchstart');Object.defineProperty(start,'touches',{value:[{clientX:150}]});modal.dispatchEvent(start);const end=new w.Event('touchend');Object.defineProperty(end,'changedTouches',{value:[{clientX:40}]});modal.dispatchEvent(end);assert.equal(modal.querySelector('img').src,p.image_urls[0]);
 modal.querySelector('[data-close-gallery]').click();assert.equal(modal.open,false);assert.equal(d.activeElement,opener);assert.equal(d.querySelector('#size').value,'M');dom.window.close();
});

function editor(){const dom=new JSDOM('<input type="file" multiple><div id="editor"></div>',{runScripts:'outside-only'}),w=dom.window;w.URL.createObjectURL=()=>`blob:test-${Math.random()}`;w.URL.revokeObjectURL=()=>{};w.eval(editorCode);return {dom,edit:new w.KH_PRODUCT_GALLERY_EDITOR(w.document.querySelector('#editor'),w.document.querySelector('input'),()=>{})}}
test('editor keeps existing image, reorders/removes locally, and saves primary plus extras',async()=>{
 const {dom,edit}=editor();edit.setProduct(p);edit.move(2,0);assert.equal(edit.items[0].url,p.image_urls[1]);edit.remove(1);
 const saved=await edit.save(()=>{throw Error('Existing files must not upload')});assert.deepEqual(JSON.parse(JSON.stringify(saved)),{image_url:p.image_urls[1],image_urls:[p.image_urls[0]]});edit.setProduct();assert.equal(edit.items.length,0);dom.window.close();
});
test('uploads validate as a batch and successful uploads are retained across retry',async()=>{
 const {dom,edit}=editor();const file={type:'image/png',size:100,name:'photo.png'};edit.setProduct({image_url:p.image_url});
 assert.throws(()=>edit.addFiles([file,{...file,type:'text/html'}]));assert.equal(edit.items.length,1);assert.throws(()=>edit.addFiles([{...file,size:6*1024*1024}]));assert.throws(()=>edit.addFiles(Array(8).fill(file)));
 edit.addFiles([file,file]);let calls=0;await assert.rejects(()=>edit.save(async()=>{if(++calls===2)throw Error('offline');return 'https://example.com/new1.png'}));
 const saved=await edit.save(async()=>{calls++;return 'https://example.com/new2.png'});assert.equal(calls,3);assert.deepEqual(JSON.parse(JSON.stringify(saved)),{image_url:p.image_url,image_urls:['https://example.com/new1.png','https://example.com/new2.png']});dom.window.close();
});

test('admin save integrates multiple uploads and retains the order/email code',async()=>{
 const html=await fs.readFile(new URL('../admin-store.html',import.meta.url),'utf8'),script=await fs.readFile(new URL('../admin-store.js',import.meta.url),'utf8'),dom=new JSDOM(html,{url:'https://karagumrukhentbol.org/admin-store.html',runScripts:'outside-only'}),w=dom.window;
 w.URL.createObjectURL=()=>`blob:test-${Math.random()}`;w.URL.revokeObjectURL=()=>{};w.scrollTo=()=>{};let saved,uploads=0;
 const table={select(){return this},order(){return this},then(resolve){resolve({data:[]})},insert(data){saved=data;return Promise.resolve({error:null})}};
 w.KH_SUPABASE={};
 const storageBucket={upload:async()=>{uploads++;return {error:null}},getPublicUrl:path=>({data:{publicUrl:'https://example.com/'+path}})};
 w.supabase={createClient:()=>({from:()=>table,auth:{getSession:async()=>({data:{session:{user:{email:'test@example.com'}}}})},storage:{from:()=>storageBucket}})};
 w.eval(editorCode);w.eval(script);const f=w.document.querySelector('#productForm');f.elements.name_tr.value='Test jersey';f.elements.price.value='500';f.elements.stock.value='10';
 Object.defineProperty(f.elements.image_file,'files',{value:[new w.File(['x'],'front.png',{type:'image/png'}),new w.File(['y'],'back.png',{type:'image/png'})]});f.elements.image_file.dispatchEvent(new w.Event('change'));
 f.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));await new Promise(r=>setTimeout(r,30));assert.equal(uploads,2);assert.equal(saved.image_urls.length,1);assert.ok(saved.image_url.startsWith('https://example.com/store/'));assert.notEqual(saved.image_url,saved.image_urls[0]);assert.equal(f.inert,false);dom.window.close();
});

test('additional gallery photos do not replace the social preview',async()=>{
 const {page,share}=await import('../scripts/generate-product-pages.mjs');
 const template=await fs.readFile(new URL('../store.html',import.meta.url),'utf8');
 const product={...p,id:'a64a3129-5f78-4dc5-8217-97fec2cb401b',name_tr:'Forma',name_en:'Jersey',price:500,stock:2,preview_url:'https://karagumrukhentbol.org/products/previews/main.jpg'};
 const html=page(template,product,'en');assert.ok(html.includes(p.image_urls[0]));assert.ok(html.includes('property="og:image" content="'+product.preview_url+'"'));assert.equal(share.revision(product),share.revision({...product,image_urls:[]}));assert.notEqual(share.revision(product),share.revision({...product,image_url:p.image_urls[0]}));
});
