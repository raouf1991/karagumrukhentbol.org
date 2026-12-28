/* HandballPlatform — language selector (section only, no external libraries). */
(function () {
  "use strict";

  var STRINGS = {
    ar: { name: "العربية", dir: "rtl",
      news: "الأخبار", articles: "المقالات", matches: "مباريات اليوم",
      magazine: "المجلة", about: "من نحن" },
    en: { name: "English", dir: "ltr",
      news: "News", articles: "Articles", matches: "Today's Matches",
      magazine: "Magazine", about: "About Us" },
    fr: { name: "Français", dir: "ltr",
      news: "Actualités", articles: "Articles", matches: "Matchs du jour",
      magazine: "Magazine", about: "À propos" },
    es: { name: "Español", dir: "ltr",
      news: "Noticias", articles: "Artículos", matches: "Partidos de hoy",
      magazine: "Revista", about: "Nosotros" },
    de: { name: "Deutsch", dir: "ltr",
      news: "Nachrichten", articles: "Artikel", matches: "Spiele heute",
      magazine: "Magazin", about: "Über uns" }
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

  var KEY = "hp-lang";

  function saved() {
    try {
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

    var page = document.body.getAttribute("data-page");
    var titles = TITLES[lang] || TITLES.en;
    document.title = (page && titles[page]) || titles.home;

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
