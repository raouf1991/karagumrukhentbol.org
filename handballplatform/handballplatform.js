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
    document.title = (page && s[page])
      ? s[page] + " | HandballPlatform"
      : "HandballPlatform";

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
