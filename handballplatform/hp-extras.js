/* HandballPlatform extras: Germany 2027 countdown, search, newsletter, social.
   All UI text in the five section languages; follows the language selector. */
(function () {
  "use strict";
  var SUPABASE_URL = "https://ukhnlbqjmulasfvgiqgn.supabase.co";
  var PUBLISHABLE_KEY = "sb_publishable_nJDc_QBLF2IIr_we4PDJPQ_64YuLovu";
  var page = document.body.getAttribute("data-page");
  var main = document.querySelector(".hp-main");
  if (!main) return;

  var T = {
    ar: { cd: "بطولة العالم ألمانيا 2027 تبدأ بعد", d: "يوم", h: "ساعة", m: "دقيقة", s: "ثانية",
      search: "ابحث في الأخبار والمقالات…", noRes: "لا توجد نتائج مطابقة.",
      nl: "النشرة البريدية", nlText: "سجّل إيميلك ويوصلك جديد HandballPlatform.",
      email: "بريدك الإلكتروني", join: "اشترك", ok: "تم الاشتراك ✅ أهلًا بيك في أسرة كرة اليد.",
      dup: "الإيميل ده مشترك بالفعل.", bad: "اكتب إيميل صحيح.", err: "حصلت مشكلة، جرّب تاني.",
      social: "تابعنا", yt: "أحدث فيديوهات يوتيوب", ig: "إنستجرام @handballplatf",
      consent: "أوافق على استلام رسائل من HandballPlatform، وقرأت", privacy: "سياسة الخصوصية", live: "البطولة شغالة", liveText: "مونديال 2027 في ألمانيا من 13 لـ31 يناير · النهائي في كولونيا · مباريات اليوم على صفحة مباريات" },
    en: { cd: "Germany 2027 World Championship starts in", d: "Days", h: "Hours", m: "Minutes", s: "Seconds",
      search: "Search news and articles…", noRes: "No matching results.",
      nl: "Newsletter", nlText: "Leave your email and get HandballPlatform updates.",
      email: "Your email", join: "Subscribe", ok: "Subscribed ✅ Welcome to the handball family.",
      dup: "This email is already subscribed.", bad: "Enter a valid email.", err: "Something went wrong, try again.",
      social: "Follow us", yt: "Latest on YouTube", ig: "Instagram @handballplatf",
      consent: "I agree to receive emails from HandballPlatform and have read the", privacy: "Privacy Policy", live: "The tournament is on", liveText: "Germany 2027 runs 13-31 January · Final in Cologne · Todays matches on the Matches page" },
    fr: { cd: "Le Championnat du monde Allemagne 2027 commence dans", d: "Jours", h: "Heures", m: "Minutes", s: "Secondes",
      search: "Rechercher dans les actualités et articles…", noRes: "Aucun résultat.",
      nl: "Newsletter", nlText: "Laissez votre e-mail pour recevoir les nouveautés HandballPlatform.",
      email: "Votre e-mail", join: "S'abonner", ok: "Inscription réussie ✅ Bienvenue dans la famille du handball.",
      dup: "Cet e-mail est déjà inscrit.", bad: "Entrez un e-mail valide.", err: "Une erreur est survenue, réessayez.",
      social: "Suivez-nous", yt: "Dernières vidéos YouTube", ig: "Instagram @handballplatf",
      consent: "J'accepte de recevoir les e-mails de HandballPlatform et j'ai lu la", privacy: "politique de confidentialité", live: "Le tournoi est en cours", liveText: "Allemagne 2027, du 13 au 31 janvier · Finale à Cologne · Les matchs du jour sur la page Matchs" },
    es: { cd: "El Mundial Alemania 2027 comienza en", d: "Días", h: "Horas", m: "Minutos", s: "Segundos",
      search: "Buscar en noticias y artículos…", noRes: "Sin resultados.",
      nl: "Boletín", nlText: "Deja tu correo y recibe las novedades de HandballPlatform.",
      email: "Tu correo", join: "Suscribirse", ok: "Suscripción lista ✅ Bienvenido a la familia del balonmano.",
      dup: "Este correo ya está suscrito.", bad: "Escribe un correo válido.", err: "Algo salió mal, inténtalo de nuevo.",
      social: "Síguenos", yt: "Lo último en YouTube", ig: "Instagram @handballplatf",
      consent: "Acepto recibir correos de HandballPlatform y he leído la", privacy: "política de privacidad", live: "El torneo está en marcha", liveText: "Alemania 2027, del 13 al 31 de enero · Final en Colonia · Partidos de hoy en la página Partidos" },
    de: { cd: "Die WM Deutschland 2027 beginnt in", d: "Tage", h: "Stunden", m: "Minuten", s: "Sekunden",
      search: "Nachrichten und Artikel suchen…", noRes: "Keine Treffer.",
      nl: "Newsletter", nlText: "E-Mail eintragen und HandballPlatform-News erhalten.",
      email: "Ihre E-Mail", join: "Abonnieren", ok: "Abonniert ✅ Willkommen in der Handball-Familie.",
      dup: "Diese E-Mail ist bereits eingetragen.", bad: "Bitte gültige E-Mail eingeben.", err: "Etwas ist schiefgelaufen, bitte erneut versuchen.",
      social: "Folgen Sie uns", yt: "Neueste YouTube-Videos", ig: "Instagram @handballplatf",
      consent: "Ich stimme dem Erhalt von E-Mails von HandballPlatform zu und habe die", privacy: "Datenschutzerklärung", live: "Das Turnier läuft", liveText: "Deutschland 2027, 13. bis 31. Januar · Finale in Köln · Spiele von heute auf der Spiele-Seite" }
  };
  function lang() { try { return T[localStorage.getItem("hp-lang")] ? localStorage.getItem("hp-lang") : "en"; } catch (e) { return "en"; } }
  function t() { return T[lang()]; }

  /* ---- Countdown (home, top of main) ---- */
  var target = new Date("2027-01-13T16:30:00Z").getTime(); /* first match 17:30 German time */
  var cdBox = null, cdTimer = null;
  function renderCountdown() {
    if (page !== "home") return;
    if (!cdBox) {
      cdBox = document.createElement("section");
      cdBox.className = "hp-countdown";
      main.insertBefore(cdBox, main.firstChild);
    }
    var s = t();
    if (Date.now() >= target) {
      cdBox.innerHTML = '<div class="hp-cd-title">' + s.live + '</div>' +
        '<div class="hp-cd-live">' + s.liveText + '</div>';
      if (cdTimer) { clearInterval(cdTimer); cdTimer = null; }
      return;
    }
    cdBox.innerHTML = '<div class="hp-cd-title">' + s.cd + '</div><div class="hp-cd-grid">' +
      ["d", "h", "m", "s"].map(function (k) {
        return '<div class="hp-cd-cell"><strong data-cd="' + k + '">–</strong><span>' + s[k] + "</span></div>";
      }).join("") + "</div>";
    tick();
    if (cdTimer) clearInterval(cdTimer);
    cdTimer = setInterval(tick, 1000);
  }
  function tick() {
    if (!cdBox) return;
    var diff = Math.max(0, target - Date.now());
    var v = { d: Math.floor(diff / 864e5), h: Math.floor(diff / 36e5) % 24,
              m: Math.floor(diff / 6e4) % 60, s: Math.floor(diff / 1e3) % 60 };
    Object.keys(v).forEach(function (k) {
      var el = cdBox.querySelector('[data-cd="' + k + '"]');
      if (el) el.textContent = v[k];
    });
  }

  /* ---- Social (home) ---- */
  var socialBox = null;
  function renderSocial() {
    if (page !== "home") return;
    if (!socialBox) { socialBox = document.createElement("section"); socialBox.className = "hp-social"; main.appendChild(socialBox); }
    var s = t();
    socialBox.innerHTML = "<h2>" + s.social + "</h2>" +
      '<div class="hp-social-grid">' +
      '<div class="hp-social-card"><h3>' + s.yt + '</h3>' +
      '<div class="hp-yt"><iframe src="https://www.youtube.com/embed/videoseries?list=UU9JijPwT4JwUQt-iCudbXEA" title="HandballPlatform YouTube" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>' +
      '<a class="hp-social-link" href="https://www.youtube.com/@handballplatform" target="_blank" rel="noopener">youtube.com/@handballplatform</a></div>' +
      '<div class="hp-social-card"><h3>' + s.ig + '</h3>' +
      '<a class="hp-ig-card" href="https://www.instagram.com/handballplatf/" target="_blank" rel="noopener">' +
      '<img src="assets/handballplatform-logo.png" alt="HandballPlatform">' +
      "<span>@handballplatf</span></a>" +
      '<a class="hp-social-link" href="https://www.instagram.com/handballplatf/" target="_blank" rel="noopener">instagram.com/handballplatf</a></div>' +
      "</div>";
  }

  /* ---- Search (news / articles): filters published cards as you type ---- */
  var searchBox = null;
  function renderSearch() {
    if (page !== "news" && page !== "articles") return;
    if (!searchBox) {
      searchBox = document.createElement("div");
      searchBox.className = "hp-search";
      searchBox.innerHTML = '<input type="search" id="hpSearchInput"><p class="hp-search-none" hidden></p>';
      var rule = main.querySelector(".hp-rule");
      if (rule && rule.nextSibling) main.insertBefore(searchBox, rule.nextSibling);
      else main.appendChild(searchBox);
      searchBox.querySelector("input").addEventListener("input", filterCards);
    }
    searchBox.querySelector("input").placeholder = t().search;
    searchBox.querySelector(".hp-search-none").textContent = t().noRes;
  }
  function filterCards() {
    var q = (searchBox.querySelector("input").value || "").trim().toLowerCase();
    var cards = main.querySelectorAll(".hp-content .hp-card");
    var shown = 0;
    cards.forEach(function (c) {
      var hit = !q || c.textContent.toLowerCase().indexOf(q) !== -1;
      c.style.display = hit ? "" : "none";
      if (hit) shown++;
    });
    searchBox.querySelector(".hp-search-none").hidden = !(q && cards.length && !shown);
  }
  /* Re-apply filter after content (re)loads */
  new MutationObserver(function () { if (searchBox) filterCards(); })
    .observe(main, { childList: true, subtree: true });

  /* ---- Newsletter (all pages, bottom of main) ---- */
  var nlBox = null;
  function renderNewsletter() {
    if (!nlBox) {
      nlBox = document.createElement("section");
      nlBox.className = "hp-newsletter";
      main.appendChild(nlBox);
    }
    var s = t();
    nlBox.innerHTML = "<h2>" + s.nl + "</h2><p>" + s.nlText + "</p>" +
      '<form class="hp-nl-form"><input type="email" required autocomplete="email" placeholder="' + s.email + '">' +
      '<label class="hp-consent"><input type="checkbox" id="hpConsent" required>' +
      '<span>' + s.consent + ' <a href="privacy.html" target="_blank" rel="noopener">' + s.privacy + '</a></span></label>' +
      '<button type="submit">' + s.join + '</button></form><p class="hp-nl-msg" role="status"></p>';
    nlBox.querySelector("form").addEventListener("submit", subscribe);
  }
  function subscribe(e) {
    e.preventDefault();
    var input = nlBox.querySelector("input"), msg = nlBox.querySelector(".hp-nl-msg"), s = t();
    var email = (input.value || "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msg.textContent = s.bad; return; }
    var consentBox = nlBox.querySelector("#hpConsent");
    if (consentBox && !consentBox.checked) { msg.textContent = s.err; return; }
    var btn = nlBox.querySelector("button"); btn.disabled = true;
    fetch(SUPABASE_URL + "/rest/v1/hp_newsletter", {
      method: "POST",
      headers: { apikey: PUBLISHABLE_KEY, Authorization: "Bearer " + PUBLISHABLE_KEY,
                 "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ email: email, lang: lang(), source: "handballplatform/" + (page || "home"),
        consent: true, consent_at: new Date().toISOString() })
    }).then(function (res) {
      if (res.status === 201) { msg.textContent = s.ok; input.value = ""; }
      else if (res.status === 409) msg.textContent = s.dup;
      else msg.textContent = s.err;
    }).catch(function () { msg.textContent = s.err; })
      .finally(function () { btn.disabled = false; });
  }

  function renderAll() { renderCountdown(); renderSearch(); renderSocial(); renderNewsletter(); }
  document.querySelectorAll("#hpLangMenu [data-lang]").forEach(function (btn) {
    btn.addEventListener("click", function () { setTimeout(renderAll, 0); });
  });
  renderAll();
})();
