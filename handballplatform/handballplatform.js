/* HandballPlatform — language selector (section only, no external libraries). */
(function () {
  "use strict";

  var STRINGS = {
    ar: { name: "العربية", dir: "rtl",
      news: "أخبار", articles: "تحليل", matches: "مباريات",
      magazine: "ملفات", about: "عن المنصة", privacy: "سياسة الخصوصية" },
    en: { name: "English", dir: "ltr",
      news: "News", articles: "Articles", matches: "Today's Matches",
      magazine: "Magazine", about: "About Us", privacy: "Privacy Policy" },
    fr: { name: "Français", dir: "ltr",
      news: "Actualités", articles: "Articles", matches: "Matchs du jour",
      magazine: "Magazine", about: "À propos", privacy: "Confidentialité" },
    es: { name: "Español", dir: "ltr",
      news: "Noticias", articles: "Artículos", matches: "Partidos de hoy",
      magazine: "Revista", about: "Nosotros", privacy: "Privacidad" },
    de: { name: "Deutsch", dir: "ltr",
      news: "Nachrichten", articles: "Artikel", matches: "Spiele heute",
      magazine: "Magazin", about: "Über uns", privacy: "Datenschutz" }
  };

  /* Full SEO titles per page/language — never collapse to bare "HandballPlatform". */
  var TITLES = {
    ar: { home: "HandballPlatform — أخبار ومقالات ومباريات ومجلة كرة اليد",
      news: "أخبار كرة اليد — HandballPlatform",
      articles: "مقالات كرة اليد — HandballPlatform",
      matches: "مباريات كرة اليد اليوم والنتائج المباشرة — HandballPlatform",
      magazine: "مجلة كرة اليد — HandballPlatform",
      about: "من نحن HandballPlatform — منصة أسرة كرة اليد" },
    en: { home: "HandballPlatform — Handball News, Articles, Matches & Magazine",
      news: "Handball News — HandballPlatform",
      articles: "Handball Articles — HandballPlatform",
      matches: "Today's Handball Matches & Live Scores — HandballPlatform",
      magazine: "Handball Magazine — HandballPlatform",
      about: "About HandballPlatform — The Handball Family Platform" },
    fr: { home: "HandballPlatform — Actualités, articles, matchs et magazine de handball",
      news: "Actualités handball — HandballPlatform",
      articles: "Articles handball — HandballPlatform",
      matches: "Matchs de handball du jour et scores en direct — HandballPlatform",
      magazine: "Magazine handball — HandballPlatform",
      about: "À propos de HandballPlatform — La plateforme de la famille du handball" },
    es: { home: "HandballPlatform — Noticias, artículos, partidos y revista de balonmano",
      news: "Noticias de balonmano — HandballPlatform",
      articles: "Artículos de balonmano — HandballPlatform",
      matches: "Partidos de balonmano de hoy y resultados en vivo — HandballPlatform",
      magazine: "Revista de balonmano — HandballPlatform",
      about: "Nosotros HandballPlatform — La plataforma de la familia del balonmano" },
    de: { home: "HandballPlatform — Handball-Nachrichten, Artikel, Spiele & Magazin",
      news: "Handball-Nachrichten — HandballPlatform",
      articles: "Handball-Artikel — HandballPlatform",
      matches: "Handballspiele heute & Live-Ergebnisse — HandballPlatform",
      magazine: "Handball-Magazin — HandballPlatform",
      about: "Über HandballPlatform — Die Plattform der Handballfamilie" }
  };

  var INTRO = {
    ar: { news: "آخر أخبار كرة اليد العربية والعالمية: نتائج المنتخبات، قرارات الاتحادات، والانتقالات، بسرعة وقصر ومن مصدر معلن.",
      articles: "قراءة فنية في مباريات ومنتخبات كرة اليد: ليه النتيجة حصلت، وإيه اللي بعدها، بأرقام ومصادر.",
      matches: "مباريات اليوم وأمس وبكرة بتوقيت تركيا والقاهرة، ومونديال 2027 يومًا بيوم مع مواعيد المنتخبات العربية السبعة.",
      magazine: "أدلة ومراجع ترجع لها أكثر من مرة: دليل المونديال، نظام البطولة، الملاعب، وقوانين اللعبة.",
      about: "من نحن، وميثاقنا التحريري، وسياسة التصحيح والمصادر، وإزاي تتواصل معانا." },
    en: { news: "Latest Arab and world handball news: national-team results, federation decisions and transfers, fast and sourced.",
      articles: "Technical reading of handball matches and national teams: why the result happened, and what comes next.",
      matches: "Yesterday, today and tomorrow in Istanbul and Cairo time, plus Germany 2027 day by day.",
      magazine: "Guides and references: the World Championship guide, format, venues and the rules of the game.",
      about: "Who we are, our editorial charter, corrections and sources policy, and how to reach us." }
  };
  var KEY = "hp-lang";

  function saved() {
    try {
      var q = new URLSearchParams(location.search).get("lang");
      if (q && STRINGS[q]) localStorage.setItem(KEY, q);
      var l = localStorage.getItem(KEY);
      return STRINGS[l] ? l : "en";
    } catch (e) { return "en"; }
  }

  function apply(lang) {
    var s = STRINGS[lang] || STRINGS.en;
    document.documentElement.lang = lang;
    document.documentElement.dir = s.dir;

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var k = el.getAttribute("data-i18n");
      if (s[k]) el.textContent = s[k];
    });

    var intro = document.querySelector(".hp-intro");
    if (intro) { var im = INTRO[lang] || INTRO.en; var ik = intro.getAttribute("data-intro"); if (im[ik]) intro.textContent = im[ik]; }
    var page = document.body.getAttribute("data-page");
    var titles = TITLES[lang] || TITLES.en;
    if (page !== "article" && page !== "privacy") document.title = (page && titles[page]) || titles.home;

    var current = document.getElementById("hpLangCurrent");
    if (current) current.textContent = s.name;

    document.querySelectorAll("#hpLangMenu [data-lang]").forEach(function (btn) {
      var on = btn.getAttribute("data-lang") === lang;
      btn.classList.toggle("is-on", on);
      btn.setAttribute("aria-selected", on ? "true" : "false");
    });

    try { localStorage.setItem(KEY, lang); } catch (e) {}
  }

  var wrap = document.getElementById("hpLang");
  var btn = document.getElementById("hpLangBtn");
  var menu = document.getElementById("hpLangMenu");

  function close() {
    if (!wrap) return;
    wrap.classList.remove("is-open");
    if (btn) btn.setAttribute("aria-expanded", "false");
  }

  if (btn && menu) {
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = wrap.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    menu.querySelectorAll("[data-lang]").forEach(function (opt) {
      opt.addEventListener("click", function () {
        apply(opt.getAttribute("data-lang"));
        close();
      });
    });
    document.addEventListener("click", function (e) {
      if (!wrap.contains(e.target)) close();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
    });
  }

  apply(saved());
})();
