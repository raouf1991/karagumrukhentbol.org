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
    '.kh-kvkk-overlay{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:18px}',
    '.kh-kvkk-box{position:relative;width:min(680px,100%);max-height:88vh;overflow:auto;background:#fff;color:#17181a;border-radius:14px;padding:30px;line-height:1.75}',
    '.kh-kvkk-box h3{margin-top:0;font-size:24px}.kh-kvkk-close{position:absolute;top:10px;right:14px;border:0;background:none;font-size:28px;cursor:pointer}'
  ].join('');
  document.head.appendChild(style);

  function closePopup(){
    var el=document.querySelector('.kh-member-overlay');
    if(el)el.remove();
    try{sessionStorage.setItem('khMembershipPopupSeen','1')}catch(e){}
  }
  function showPopup(){
    try{if(sessionStorage.getItem('khMembershipPopupSeen'))return}catch(e){}
    if(location.hash==='#membership'||location.hash==='#membershipForm'||/uyelik\.html$/.test(location.pathname))return;
    var overlay=document.createElement('div');
    overlay.className='kh-member-overlay';
    overlay.setAttribute('role','dialog');
    overlay.setAttribute('aria-modal','true');
    overlay.setAttribute('aria-label','Üyelik başvurusu');
    overlay.innerHTML='<div class="kh-member-popup"><button class="kh-member-close" type="button" aria-label="Kapat">&times;</button>'+
      '<img src="assets/club-logo.png?v=20260919" alt="Karagümrük Hentbol Spor Kulübü">'+
      '<h2>Karagümrük Hentbol’a<br>Üye Ol</h2>'+
      '<p>Kulübümüzün bir parçası olun. Üyelik başvurunuzu çevrim içi formdan hemen gönderin.</p>'+
      '<a class="kh-member-cta" href="uyelik.html">Üyelik Başvurusu</a>'+
      '<button class="kh-member-later" type="button">Şimdi değil, siteyi gez</button></div>';
    document.body.appendChild(overlay);
    overlay.querySelector('.kh-member-close').addEventListener('click',closePopup);
    overlay.querySelector('.kh-member-later').addEventListener('click',closePopup);
    overlay.querySelector('.kh-member-cta').addEventListener('click',closePopup);
    overlay.addEventListener('click',function(e){if(e.target===overlay)closePopup()});
    document.addEventListener('keydown',function esc(e){if(e.key==='Escape'){closePopup();document.removeEventListener('keydown',esc)}});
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
