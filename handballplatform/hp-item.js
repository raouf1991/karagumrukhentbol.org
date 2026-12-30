/* HandballPlatform single news item — full story on its own page.
   Reads one published news row from public.hp_content by id. */
(function () {
  "use strict";
  var SUPABASE_URL = "https://ukhnlbqjmulasfvgiqgn.supabase.co";
  var PUBLISHABLE_KEY = "sb_publishable_nJDc_QBLF2IIr_we4PDJPQ_64YuLovu";
  var LANGS = ["ar", "en", "fr", "es", "de"];
  var box = document.getElementById("hpItem");
  if (!box) return;

  var T = {
    ar: { back: "← كل الأخبار", share: "مشاركة", loading: "جاري تحميل الخبر…",
          notFound: "الخبر ده مش موجود أو اتشال." },
    en: { back: "← All news", share: "Share", loading: "Loading the story…",
          notFound: "This story is not available." },
    fr: { back: "← Toutes les actualités", share: "Partager", loading: "Chargement…",
          notFound: "Cette actualité n'est pas disponible." },
    es: { back: "← Todas las noticias", share: "Compartir", loading: "Cargando…",
          notFound: "Esta noticia no está disponible." },
    de: { back: "← Alle Nachrichten", share: "Teilen", loading: "Wird geladen…",
          notFound: "Diese Nachricht ist nicht verfügbar." }
  };

  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function lang() {
    try {
      var l = localStorage.getItem("hp-lang");
      return LANGS.indexOf(l) > -1 ? l : "en";
    } catch (e) { return "en"; }
  }
  function t() { return T[lang()] || T.en; }
  function params() { return new URLSearchParams(location.search); }

  var current = null;

  function itemUrl(r, l) {
    return location.origin + "/handballplatform/item.html?id=" +
      encodeURIComponent(r.id) + "&lang=" + encodeURIComponent(l);
  }
  function shareRow(r, l) {
    var u = encodeURIComponent(location.origin + "/handballplatform/share/" + encodeURIComponent(r.id) + ".html");
    var title = encodeURIComponent(r.share_title || r.title || "HandballPlatform");
    return '<div class="hp-share"><span>' + esc(t().share) + "</span>" +
      '<a target="_blank" rel="noopener" href="https://wa.me/?text=' + title + "%20" + u + '">WhatsApp</a>' +
      '<a target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=' + u + '">Facebook</a>' +
      '<a target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text=' + title + "&url=" + u + '">X</a>' +
      '<button type="button" data-hp-copy="' + esc(location.origin + "/handballplatform/share/" + encodeURIComponent(r.id) + ".html") + '">Copy</button></div>';
  }
  function setMeta(selector, value) {
    var el = document.querySelector(selector);
    if (el && value) el.setAttribute("content", value);
  }
  function render(r) {
    current = r;
    var l = (r.lang && LANGS.indexOf(r.lang) > -1) ? r.lang : lang();
    document.documentElement.lang = l;
    document.documentElement.dir = (l === "ar" ? "rtl" : "ltr");
    var date = r.published_at ? new Date(r.published_at).toLocaleDateString(l) : "";
    document.title = (r.title || "HandballPlatform") + " — HandballPlatform";
    setMeta('meta[name="description"]', r.summary || r.title || "");
    setMeta('meta[property="og:title"]', r.share_title || r.title || "");
    setMeta('meta[property="og:description"]', r.share_description || r.summary || "");
    if (r.share_image_url || r.image_url) {
      setMeta('meta[property="og:image"]', r.share_image_url || r.image_url);
      setMeta('meta[name="twitter:image"]', r.share_image_url || r.image_url);
    }
    box.innerHTML =
      '<a class="hp-back" href="news.html?lang=' + esc(l) + '">' + esc(t().back) + "</a>" +
      '<article class="hp-article hp-item-article notranslate" translate="no">' +
      (date ? '<div class="hp-meta">' + esc(date) + "</div>" : "") +
      "<h1>" + esc(r.title || "") + "</h1>" +
      (r.image_url ? '<img class="hp-item-img" src="' + esc(r.image_url) + '" alt="">' : "") +
      (r.summary ? '<p class="hp-summary">' + esc(r.summary) + "</p>" : "") +
      (r.body ? '<p class="hp-body">' + esc(r.body) + "</p>" : "") +
      shareRow(r, l) +
      "</article>";
  }
  function notFound() {
    box.innerHTML = '<a class="hp-back" href="news.html?lang=' + esc(lang()) + '">' +
      esc(t().back) + '</a><p class="hp-body">' + esc(t().notFound) + "</p>";
  }
  function fetchRows(query) {
    return fetch(SUPABASE_URL + "/rest/v1/hp_content?select=*&" + query, {
      headers: { apikey: PUBLISHABLE_KEY, Authorization: "Bearer " + PUBLISHABLE_KEY }
    }).then(function (res) { return res.ok ? res.json() : []; })
      .then(function (rows) { return Array.isArray(rows) ? rows : []; })
      .catch(function () { return []; });
  }
  function load(id) {
    if (!id) { notFound(); return; }
    box.innerHTML = '<p class="hp-body">' + esc(t().loading) + "</p>";
    fetchRows("section=eq.news&status=eq.published&id=eq." + encodeURIComponent(id))
      .then(function (rows) {
        if (!rows.length) { notFound(); return; }
        var row = rows[0], want = lang();
        /* The id may point at another language's row (shared link) while the
           visitor's chosen language differs: show the same story in the
           chosen language instead of mixing UI and story languages. */
        if (row.lang && row.lang !== want) {
          current = row;
          switchLanguage(want);
        } else {
          render(row);
        }
      });
  }
  function baseKey(v) {
    return String(v || "").toLowerCase().replace(/[-_](ar|en|fr|es|de)$/, "");
  }
  function sameStory(a, b) {
    if (!a || !b) return false;
    if (a.external_id && b.external_id && baseKey(a.external_id) === baseKey(b.external_id)) return true;
    if (a.slug && b.slug && baseKey(a.slug) === baseKey(b.slug)) return true;
    return !!(a.image_url && a.image_url === b.image_url &&
      String(a.published_at || "").slice(0, 10) === String(b.published_at || "").slice(0, 10));
  }
  function switchLanguage(l) {
    if (!current) { load(params().get("id")); return; }
    fetchRows("section=eq.news&status=eq.published&lang=eq." + encodeURIComponent(l) +
              "&order=published_at.desc.nullslast,created_at.desc")
      .then(function (rows) {
        var match = rows.filter(function (r) { return sameStory(current, r); })[0];
        if (match) {
          try {
            history.replaceState(null, "", "item.html?id=" + encodeURIComponent(match.id) +
              "&lang=" + encodeURIComponent(l));
          } catch (e) {}
          render(match);
        } else {
          location.href = "news.html?lang=" + encodeURIComponent(l);
        }
      });
  }

  box.addEventListener("click", function (e) {
    var b = e.target.closest("[data-hp-copy]");
    if (!b) return;
    var done = function () {
      b.textContent = "✓";
      setTimeout(function () { b.textContent = "Copy"; }, 1600);
    };
    if (navigator.clipboard) navigator.clipboard.writeText(b.getAttribute("data-hp-copy")).then(done).catch(done);
  });
  document.querySelectorAll("#hpLangMenu [data-lang]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var l = btn.getAttribute("data-lang");
      setTimeout(function () { switchLanguage(l); }, 0);
    });
  });

  load(params().get("id"));
})();
