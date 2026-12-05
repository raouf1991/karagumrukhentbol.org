import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {JSDOM} from 'jsdom';
const script=await readFile('sponsorship.js','utf8');
async function setup(lang='tr'){
 const html=await readFile(lang==='tr'?'sponsorship.html':'sponsorship-en.html','utf8');
 const dom=new JSDOM(html,{runScripts:'outside-only',url:'https://karagumrukhentbol.org/sponsorship.html'});
 const w=dom.window,form=w.document.querySelector('form');
 const calls=[];w.fetch=async(url,options)=>{calls.push({url,...options});return{ok:true}};
 w.eval(script);
 for(const [key,value] of Object.entries({full_name:'Test Sponsor',email:'sponsor@example.invalid',company:'Example Organisation',phone:'+90 000 000 00 00',support_type:'equipment',message:'Equipment partnership enquiry for validation.'}))form.elements[key].value=value;
 form.elements.consent.checked=true;
 return{w,form,calls,close:()=>w.close()};
}
const flush=()=>new Promise(resolve=>setImmediate(resolve));
test('TR and EN submit labelled enquiries into existing inbox and show confirmed success',async()=>{
 for(const lang of ['tr','en']){
  const s=await setup(lang);s.form.requestSubmit();await flush();
  assert.equal(s.calls.length,1);
  const sent=JSON.parse(s.calls[0].body);
  assert.equal(sent.source,'sponsorship');assert.equal(sent.status,'new');
  assert.match(sent.message,/Example Organisation/);assert.match(sent.message,new RegExp(`Language: ${lang}`));
  assert.match(sent.message,/Contact consent: Yes/);
  assert.ok(sent.message.length<5000);assert.equal(s.form.hidden,true);
  assert.equal(s.w.document.querySelector('#form-status').hidden,false);
  s.close();
 }
});
test('pending request blocks duplicate sends, and success cannot resend hidden form',async()=>{
 const s=await setup();let finish;s.w.fetch=(...args)=>{s.calls.push(args);return new Promise(r=>finish=r)};
 s.form.requestSubmit();s.form.dispatchEvent(new s.w.Event('submit',{cancelable:true}));assert.equal(s.calls.length,1);
 finish({ok:true});await flush();s.form.dispatchEvent(new s.w.Event('submit',{cancelable:true}));assert.equal(s.calls.length,1);s.close();
});
test('network and server errors preserve entered values and allow retry without false confirmation',async()=>{
 for(const failure of ['network','server']){
  const s=await setup('en');s.w.fetch=async()=>{if(failure==='network')throw Error('offline');return{ok:false}};
  s.form.requestSubmit();await flush();assert.equal(s.form.hidden,false);assert.equal(s.form.elements.company.value,'Example Organisation');assert.equal(s.form.querySelector('button').disabled,false);assert.match(s.w.document.querySelector('#form-status').textContent,/could not confirm/);s.close();
 }
});
test('missing consent, whitespace-only messages and honeypot values do not send',async()=>{
 for(const scenario of ['consent','whitespace','honeypot']){
  const s=await setup();if(scenario==='consent')s.form.elements.consent.checked=false;
  if(scenario==='whitespace')s.form.elements.message.value='            ';
  if(scenario==='honeypot')s.form.elements.website.value='https://spam.invalid';
  s.form.requestSubmit();await flush();assert.equal(s.calls.length,0);s.close();
 }
});
test('support links preselect requested support and homepage links follow selected language',async()=>{
 const s=await setup();s.w.document.querySelector('[data-interest="academy"]').click();assert.equal(s.form.elements.support_type.value,'academy');s.close();
 const d=new JSDOM('<html lang="tr"><a data-sponsorship-link href="sponsorship.html">Support</a></html>',{runScripts:'outside-only',url:'https://karagumrukhentbol.org/'});
 d.window.eval(await readFile('sponsorship-links.js','utf8'));d.window.document.documentElement.lang='en';await flush();assert.equal(d.window.document.querySelector('a').getAttribute('href'),'sponsorship-en.html');d.window.close();
});
