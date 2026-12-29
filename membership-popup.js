(function(){
  var style=document.createElement('style');
  style.textContent=[
    '.kh-member-overlay{position:fixed;inset:0;z-index:9998;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:18px}',
    '.kh-member-popup{position:relative;width:min(520px,100%);max-height:92vh;overflow:auto;text-align:center;color:#fff;border-radius:18px;padding:38px 30px 32px;background:radial-gradient(circle at 50% 0,rgba(226,11,18,.55),transparent 55%),linear-gradient(160deg,#1a0507,#07080a 62%);border:1px solid rgba(255,255,255,.16);box-shadow:0 30px 80px rgba(0,0,0,.55)}',
    '.kh-member-popup img{width:132px;height:132px;object-fit:contain;border-radius:50%}',
    '.kh-member-popup h2{font-family:"Barlow Condensed",sans-serif;font-size:44px;line-height:1;margin:18px 0 10px;text-transform:uppercase}',
    '.kh-member-popup p{color:#d7d8db;line-height:1.7;margin:0 auto 24px;max-width:410px}',
    '.kh-member-cta{display:inline-block;background:#e20b12;color:#fff;text-decoration:none;font-weight:800;padding:15px 30px;border-radius:8px;text-transform:uppercase;letter-spacing:.5px}',
    '.kh-member-close{position:absolute;top:12px;right:14px;width:40px;height:40px;border:0;border-radius:50%;background:rgba(255,255,255,.1);color:#fff;font-size:26px;line-height:1;cursor:pointer}',
    '.kh-member-later{display:block;margin:16px auto 0;background:none;border:0;color:#c9cacd;text-decoration:underline;cursor:pointer;font-size:14px}',
    '.kh-hp-popup{background:radial-gradient(circle at 50% 0,rgba(0,104,255,.5),transparent 55%),linear-gradient(160deg,#0d1e3a,#050b18 62%)}',
    '.kh-hp-popup img{width:min(340px,100%);height:auto;border-radius:0}',
    '.kh-hp-popup .kh-member-cta{background:#0068ff}',
    '@media (max-width:480px){.kh-member-overlay{padding:12px}.kh-member-popup{padding:32px 20px 26px}.kh-member-popup h2{font-size:36px}.kh-member-popup img{width:112px;height:112px}.kh-hp-popup img{width:min(300px,100%);height:auto}}',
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
  function showNextPopup(queue){
    if(!queue.length)return;
    var item=queue[0],t=TEXT[siteLang()];
    var overlay=document.createElement('div');
    overlay.className='kh-member-overlay';
    overlay.setAttribute('role','dialog');
    overlay.setAttribute('aria-modal','true');
    overlay.setAttribute('aria-label',item.label);
    overlay.innerHTML='<div class="kh-member-popup'+item.cls+'"><button class="kh-member-close" type="button" aria-label="'+t.close+'">&times;</button>'+
      '<img src="'+item.img+'" alt="'+item.alt+'">'+
      '<h2>'+item.title+'</h2>'+
      '<p>'+item.text+'</p>'+
      '<a class="kh-member-cta" href="'+item.href+'">'+item.cta+'</a>'+
      '<button class="kh-member-later" type="button">'+t.later+'</button></div>';
    document.body.appendChild(overlay);
    function markSeen(){try{sessionStorage.setItem(item.key,'1')}catch(e){}}
    function closeAndNext(){
      markSeen();overlay.remove();
      document.removeEventListener('keydown',esc);
      showNextPopup(queue.slice(1));
    }
    function esc(e){if(e.key==='Escape')closeAndNext()}
    overlay.querySelector('.kh-member-close').addEventListener('click',closeAndNext);
    overlay.querySelector('.kh-member-later').addEventListener('click',closeAndNext);
    overlay.querySelector('.kh-member-cta').addEventListener('click',markSeen);
    overlay.addEventListener('click',function(e){if(e.target===overlay)closeAndNext()});
    document.addEventListener('keydown',esc);
  }
  function showPopup(){
    if(location.hash==='#membership'||location.hash==='#membershipForm'||/uyelik\.html$/.test(location.pathname))return;
    showNextPopup(popupQueue());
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
