(function(){
  var style=document.createElement('style');
  style.textContent=[
    '.kh-member-overlay{position:fixed;inset:0;z-index:9998;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:14px;box-sizing:border-box}',
    '.kh-dual-wrap{display:grid;grid-template-columns:1fr 1fr;gap:14px;width:min(1080px,100%);max-height:calc(100dvh - 28px);box-sizing:border-box}',
    '.kh-dual-wrap.kh-dual-single{grid-template-columns:1fr;width:min(520px,100%)}',
    '.kh-member-popup{position:relative;min-width:0;min-height:0;max-height:calc(100dvh - 28px);overflow:auto;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#fff;border-radius:18px;padding:34px 28px 28px;box-sizing:border-box;background:radial-gradient(circle at 50% 0,rgba(226,11,18,.55),transparent 55%),linear-gradient(160deg,#1a0507,#07080a 62%);border:1px solid rgba(255,255,255,.16);box-shadow:0 30px 80px rgba(0,0,0,.55)}',
    '.kh-member-popup img{width:118px;height:118px;object-fit:contain;border-radius:50%}',
    '.kh-member-popup h2{font-family:"Barlow Condensed",sans-serif;font-size:42px;line-height:1;margin:16px 0 10px;text-transform:uppercase}',
    '.kh-member-popup p{color:#d7d8db;line-height:1.65;margin:0 auto 22px;max-width:410px}',
    '.kh-member-cta{display:inline-block;background:#e20b12;color:#fff;text-decoration:none;font-weight:800;padding:15px 30px;border-radius:8px;text-transform:uppercase;letter-spacing:.5px}',
    '.kh-member-close{position:absolute;top:12px;right:14px;width:40px;height:40px;border:0;border-radius:50%;background:rgba(255,255,255,.1);color:#fff;font-size:26px;line-height:1;cursor:pointer}',
    '.kh-member-later{display:block;margin:16px auto 0;background:none;border:0;color:#c9cacd;text-decoration:underline;cursor:pointer;font-size:14px}',
    '.kh-hp-popup{background:radial-gradient(circle at 50% 0,rgba(0,104,255,.5),transparent 55%),linear-gradient(160deg,#0d1e3a,#050b18 62%)}',
    '.kh-hp-popup img{width:min(340px,100%);height:auto;border-radius:0}',
    '.kh-hp-popup .kh-member-cta{background:#0068ff}',
    '@media (max-width:700px){.kh-member-overlay{padding:10px}.kh-dual-wrap{grid-template-columns:1fr;grid-template-rows:1fr 1fr;gap:10px;height:calc(100dvh - 20px);max-height:calc(100dvh - 20px)}.kh-dual-wrap.kh-dual-single{grid-template-rows:1fr;height:auto}.kh-member-popup{max-height:100%;padding:16px 18px 14px;border-radius:16px}.kh-member-popup img{width:62px;height:62px}.kh-hp-popup img{width:min(240px,82%);height:auto}.kh-member-popup h2{font-size:27px;margin:10px 0 6px}.kh-member-popup p{font-size:14px;line-height:1.45;margin-bottom:12px}.kh-member-cta{padding:11px 22px;font-size:14px}.kh-member-later{margin-top:9px;font-size:13px}.kh-member-close{top:8px;right:8px;width:34px;height:34px;font-size:22px}}',
    '.kh-kvkk-overlay{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:18px}',
    '.kh-kvkk-box{position:relative;width:min(680px,100%);max-height:88vh;overflow:auto;background:#fff;color:#17181a;border-radius:14px;padding:30px;line-height:1.75}',
    '.kh-kvkk-box h3{margin-top:0;font-size:24px}.kh-kvkk-close{position:absolute;top:10px;right:14px;border:0;background:none;font-size:28px;cursor:pointer}'
  ].join('');
  document.head.appendChild(style);

  function siteLang(){
    try{return localStorage.getItem('siteLang')==='en'?'en':'tr'}catch(e){return 'tr'}
  }
  var TEXT={
    tr:{close:'Kapat',later:'Şimdi değil, siteyi gez',
      hpLabel:'HandballPlatform',hpTitle:'HandballPlatform<br>Yayında',
      hpText:'Haberler, maç takibi ve makaleler tek platformda. Hentbolun nabzını HandballPlatform ile tutun.',
      hpCta:'Platformu Keşfet',
      memberLabel:'Üyelik başvurusu',memberTitle:'Karagümrük Hentbol’a<br>Üye Ol',
      memberText:'Kulübümüzün bir parçası olun. Üyelik başvurunuzu çevrim içi formdan hemen gönderin.',
      memberCta:'Üyelik Başvurusu'},
    en:{close:'Close',later:'Not now, browse the site',
      hpLabel:'HandballPlatform',hpTitle:'HandballPlatform<br>Is Live',
      hpText:'News, match coverage and articles in one platform. Follow the pulse of handball with HandballPlatform.',
      hpCta:'Explore the Platform',
      memberLabel:'Membership application',memberTitle:'Become a Karagümrük<br>Hentbol Member',
      memberText:'Be part of our club. Send your membership application now through the online form.',
      memberCta:'Membership Application'}
  };
  function popupQueue(){
    var t=TEXT[siteLang()],queue=[];
    queue.push({key:'khHpPopupSeen',cls:' kh-hp-popup',label:t.hpLabel,
      img:'handballplatform/assets/handballplatform-logo.png',alt:'HandballPlatform',
      title:t.hpTitle,text:t.hpText,cta:t.hpCta,href:'handballplatform/'});
    queue.push({key:'khMembershipPopupSeen',cls:'',label:t.memberLabel,
      img:'assets/club-logo.png?v=20260919',alt:'Karagümrük Hentbol Spor Kulübü',
      title:t.memberTitle,text:t.memberText,cta:t.memberCta,href:'uyelik.html'});
    return queue.filter(function(item){
      try{return !sessionStorage.getItem(item.key)}catch(e){return true}
    });
  }
  function showPopups(items){
    if(!items.length)return;
    var t=TEXT[siteLang()];
    var overlay=document.createElement('div');
    overlay.className='kh-member-overlay';
    overlay.setAttribute('role','dialog');
    overlay.setAttribute('aria-modal','true');
    overlay.setAttribute('aria-label',items.map(function(i){return i.label}).join(' / '));
    var wrap=document.createElement('div');
    wrap.className='kh-dual-wrap'+(items.length===1?' kh-dual-single':'');
    overlay.appendChild(wrap);
    function markSeen(item){try{sessionStorage.setItem(item.key,'1')}catch(e){}}
    function finishIfEmpty(){
      if(!wrap.children.length){
        overlay.remove();
        document.removeEventListener('keydown',esc);
      }
    }
    function closeAll(){
      items.forEach(markSeen);
      overlay.remove();
      document.removeEventListener('keydown',esc);
    }
    function esc(e){if(e.key==='Escape')closeAll()}
    items.forEach(function(item){
      var card=document.createElement('div');
      card.className='kh-member-popup'+item.cls;
      card.setAttribute('aria-label',item.label);
      card.innerHTML='<button class="kh-member-close" type="button" aria-label="'+t.close+'">&times;</button>'+
        '<img src="'+item.img+'" alt="'+item.alt+'">'+
        '<h2>'+item.title+'</h2>'+
        '<p>'+item.text+'</p>'+
        '<a class="kh-member-cta" href="'+item.href+'">'+item.cta+'</a>'+
        '<button class="kh-member-later" type="button">'+t.later+'</button>';
      function closeCard(){
        markSeen(item);
        card.remove();
        if(wrap.children.length===1)wrap.classList.add('kh-dual-single');
        finishIfEmpty();
      }
      card.querySelector('.kh-member-close').addEventListener('click',closeCard);
      card.querySelector('.kh-member-later').addEventListener('click',closeCard);
      card.querySelector('.kh-member-cta').addEventListener('click',function(){markSeen(item)});
      wrap.appendChild(card);
    });
    document.body.appendChild(overlay);
    overlay.addEventListener('click',function(e){if(e.target===overlay||e.target===wrap)closeAll()});
    document.addEventListener('keydown',esc);
  }
  function showPopup(){
    if(location.hash==='#membership'||location.hash==='#membershipForm'||/uyelik\.html$/.test(location.pathname))return;
    showPopups(popupQueue());
  }

  function showKvkk(e){
    e.preventDefault();
    var overlay=document.createElement('div');
    overlay.className='kh-kvkk-overlay';
    overlay.innerHTML='<div class="kh-kvkk-box" role="dialog" aria-modal="true" aria-label="KVKK Aydınlatma Metni">'+
      '<button class="kh-kvkk-close" type="button" aria-label="Kapat">&times;</button>'+
      '<h3>KVKK Aydınlatma Metni</h3>'+
      '<p>Karagümrük Hentbol Spor Kulübü olarak üyelik başvuru formunda paylaştığınız kimlik, iletişim, adres, meslek, üyelik tercihi, acil durum kişisi, veli bilgileri ve vesikalık fotoğrafınızı; başvurunuzun alınması, değerlendirilmesi, yönetim kurulu onay sürecinin yürütülmesi, üyelik kaydının oluşturulması, dijital üyelik kartının hazırlanması ve sizinle iletişim kurulması amaçlarıyla işleriz.</p>'+
      '<p>Kişisel verileriniz, kulüp faaliyetlerinin yürütülmesi için gerekli olduğu ölçüde kulüp yetkilileri ve hizmet aldığımız teknik hizmet sağlayıcılarla paylaşılabilir. Verileriniz ilgili mevzuatta öngörülen süreler ve üyelik ilişkisinin gerektirdiği süre boyunca saklanır.</p>'+
      '<p>6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında verilerinizin işlenip işlenmediğini öğrenme, işlenmişse bilgi talep etme, eksik veya yanlış işlenmişse düzeltilmesini isteme, şartları oluştuğunda silinmesini veya yok edilmesini isteme ve kanunda sayılan diğer haklara sahipsiniz. Taleplerinizi info@karagumrukhentbol.org adresine iletebilirsiniz.</p>'+
      '<p>Formdaki açık rıza kutusunu işaretlemeniz, fotoğrafınız dahil kişisel verilerinizin yukarıda belirtilen üyelik amaçlarıyla işlenmesine onay verdiğiniz anlamına gelir. Kulüp duyuruları için iletişim onayı ayrı ve isteğe bağlıdır.</p></div>';
    document.body.appendChild(overlay);
    overlay.querySelector('.kh-kvkk-close').addEventListener('click',function(){overlay.remove()});
    overlay.addEventListener('click',function(ev){if(ev.target===overlay)overlay.remove()});
  }

  function setupGuardian(){
    var birth=document.querySelector('#membershipForm [name="birth_date"]');
    var box=document.getElementById('guardianFields');
    if(!birth||!box)return;
    function update(){
      var under=false;
      if(birth.value){
        var d=new Date(birth.value+'T00:00:00'),now=new Date();
        var age=now.getFullYear()-d.getFullYear();
        var m=now.getMonth()-d.getMonth();
        if(m<0||(m===0&&now.getDate()<d.getDate()))age--;
        under=age<18;
      }
      box.style.display=under?'contents':'none';
      box.querySelectorAll('input').forEach(function(input){input.required=under;if(!under&&input.type!=='checkbox')input.value='';if(!under&&input.type==='checkbox')input.checked=false;});
    }
    birth.addEventListener('change',update);
    update();
  }

  document.addEventListener('DOMContentLoaded',function(){
    document.querySelectorAll('[data-kvkk-open]').forEach(function(a){a.addEventListener('click',showKvkk)});
    setupGuardian();
    setTimeout(showPopup,700);
  });
})();
