/* HandballPlatform public content — published items only, current language.
   Reads public.hp_content with the public (publishable) key; RLS hides drafts.
   If the table does not exist yet or is empty, the page simply stays empty. */
(function () {
  "use strict";
  var SUPABASE_URL = "https://ukhnlbqjmulasfvgiqgn.supabase.co";
  var PUBLISHABLE_KEY = "sb_publishable_nJDc_QBLF2IIr_we4PDJPQ_64YuLovu";
  var page = document.body.getAttribute("data-page");
  var MATCH_ALLOW = /world championship|mundial|مونديال|midar|grand 6/i;
  var ARAB_TEAMS = /egypt|tunisia|algeria|qatar|kuwait|bahrain|saudi|مصر|تونس|الجزائر|قطر|الكويت|البحرين|السعودية/i;
  if (!page || page === "home") return;
  var main = document.querySelector(".hp-main");
  if (!main) return;
  var box = document.createElement("div");
  box.className = "hp-content";
  main.appendChild(box);

  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function lang() {
    try {
      var q = new URLSearchParams(location.search).get("lang");
      if (["ar","en","fr","es","de"].indexOf(q) > -1) return q;
      var l = localStorage.getItem("hp-lang");
      return ["ar","en","fr","es","de"].indexOf(l) > -1 ? l : "en";
    } catch (e) { return "en"; }
  }
  var MATCH_STATUS = {
    ar: { upcoming: "قادمة", live: "مباشر", finished: "انتهت" },
    en: { upcoming: "Upcoming", live: "Live", finished: "Finished" },
    fr: { upcoming: "À venir", live: "En direct", finished: "Terminé" },
    es: { upcoming: "Próximo", live: "En vivo", finished: "Finalizado" },
    de: { upcoming: "Anstehend", live: "Live", finished: "Beendet" }
  };

  var DAYS = {
    ar: { yesterday: "أمس", today: "اليوم", tomorrow: "بكرة", upcoming: "قادمة", none: "لا توجد مباريات في هذا اليوم." },
    en: { yesterday: "Yesterday", today: "Today", tomorrow: "Tomorrow", upcoming: "Upcoming", none: "No matches on this day." },
    fr: { yesterday: "Hier", today: "Aujourd'hui", tomorrow: "Demain", upcoming: "À venir", none: "Aucun match ce jour-là." },
    es: { yesterday: "Ayer", today: "Hoy", tomorrow: "Mañana", upcoming: "Próximos", none: "No hay partidos este día." },
    de: { yesterday: "Gestern", today: "Heute", tomorrow: "Morgen", upcoming: "Kommende", none: "Keine Spiele an diesem Tag." }
  };
  var dayOffset = 0, allRows = [];
  function istanbulDay(offset) {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul",
      year: "numeric", month: "2-digit", day: "2-digit" })
      .format(new Date(Date.now() + offset * 864e5));
  }
  function rowDay(r) {
    if (!r.match_at) return null;
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul",
      year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(r.match_at));
  }
  function initials(name) {
    return String(name || "?").split(/\s+/).filter(Boolean).slice(0, 2)
      .map(function (w) { return w[0]; }).join("").toUpperCase();
  }
  function teamCell(name, logo) {
    var badge = logo
      ? '<img class="hp-team-logo" src="' + esc(logo) + '" alt="" loading="lazy" onerror="this.outerHTML=\'<span class=&quot;hp-team-badge&quot;>' + esc(initials(name)) + '</span>\'">'
      : '<span class="hp-team-badge">' + esc(initials(name)) + "</span>";
    return '<span class="hp-team">' + badge +
      '<span class="hp-team-name">' + esc(name || "") + "</span></span>";
  }
  var SHARE = { ar:"مشاركة", en:"Share", fr:"Partager", es:"Compartir", de:"Teilen" };
  function shareUrl(r){
    if (page === "news" && r && r.id) return location.origin + "/handballplatform/share/" +
      encodeURIComponent(r.id) + ".html";
    if (r && r.slug) return location.origin + "/handballplatform/p/" + r.slug + ".html";
    return location.origin + "/handballplatform/" + page + ".html#item-" + r.id;
  }
  function shareRow(r, l){
    var u = encodeURIComponent(shareUrl(r));
    var title = encodeURIComponent(r.share_title || r.title || "HandballPlatform");
    return '<div class="hp-share"><span>' + esc(SHARE[l]||SHARE.en) + '</span>' +
      '<a target="_blank" rel="noopener" href="https://wa.me/?text=' + title + '%20' + u + '">WhatsApp</a>' +
      '<a target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=' + u + '">Facebook</a>' +
      '<a target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text=' + title + '&url=' + u + '">X</a>' +
      '<button type="button" data-hp-copy="' + esc(shareUrl(r)) + '">Copy</button></div>';
  }
  function render(rows, l) {
    allRows = rows;
    var tabs = "", view = rows;
    if (page === "matches") {
      var d = DAYS[l] || DAYS.en;
      tabs = '<div class="hp-day-tabs" role="tablist">' + [-1, 0, 1, 2].map(function (o) {
        var label = o < 0 ? d.yesterday : o === 1 ? d.tomorrow : o === 2 ? (d.upcoming || "Upcoming") : d.today;
        return '<button type="button" role="tab" data-hp-day="' + o + '"' +
          (o === dayOffset ? ' class="is-active" aria-selected="true"' : ' aria-selected="false"') +
          ">" + esc(label) + "</button>";
      }).join("") + "</div>";
      if (dayOffset === 2) {
        var from = istanbulDay(2);
        view = rows.filter(function (r) { var rd = rowDay(r); return rd && rd >= from; });
      } else {
        var target = istanbulDay(dayOffset);
        view = rows.filter(function (r) { return rowDay(r) === target; });
      }
      if (!view.length) { box.innerHTML = tabs + '<p class="hp-day-none">' + esc(d.none) + "</p>"; return; }
    } else if (!rows.length) { box.innerHTML = ""; return; }
    box.innerHTML = tabs + view.map(function (r) {
      if (page === "matches") {
        var when = r.match_at ? new Date(r.match_at).toLocaleString(l,
          { timeZone: "Europe/Istanbul", weekday: "short", day: "numeric", month: "short",
            hour: "2-digit", minute: "2-digit" }) : "";
        var score = (r.score_home != null || r.score_away != null)
          ? '<div class="hp-match-score">' + esc(r.score_home == null ? "-" : r.score_home) +
            " : " + esc(r.score_away == null ? "-" : r.score_away) + "</div>"
          : '<div class="hp-match-score hp-match-vs">×</div>';
        return '<article class="hp-card hp-match" id="item-' + esc(r.id) + '">' +
          '<div class="hp-match-teams">' + teamCell(r.team_home, r.logo_home) + score +
          teamCell(r.team_away, r.logo_away) + "</div>" +
          '<div class="hp-meta">' + esc(r.competition || "") +
          (when ? " · " + esc(when) : "") +
          " · " + esc((MATCH_STATUS[l] || MATCH_STATUS.en)[r.match_status] || "") + "</div>" +
          (r.body ? '<p class="hp-body">' + esc(r.body) + "</p>" : "") + "</article>";
      }
      if (page === "about") {
        return '<article class="hp-card" id="item-' + esc(r.id) + '">' +
          (r.title ? "<h2>" + esc(r.title) + "</h2>" : "") +
          (r.image_url ? '<img class="hp-card-img" src="' + esc(r.image_url) + '" alt="" loading="lazy">' : "") +
          '<p class="hp-body">' + esc(r.body || "") + "</p></article>";
      }
      if (page === "news") {
        var href = "item.html?id=" + encodeURIComponent(r.id) + "&lang=" + encodeURIComponent(l);
        return '<article class="hp-card hp-news-card notranslate" translate="no" id="item-' + esc(r.id) + '">' +
          '<a class="hp-news-link" href="' + esc(href) + '">' +
          (r.image_url ? '<img class="hp-card-img hp-news-img" src="' + esc(r.image_url) + '" alt="" loading="lazy">' : "") +
          "<h2>" + esc(r.title || "") + "</h2></a></article>";
      }
      var date = r.published_at ? new Date(r.published_at).toLocaleDateString(l) : "";
      return '<article class="hp-card" id="item-' + esc(r.id) + '">' +
        (r.image_url ? '<img class="hp-card-img" src="' + esc(r.image_url) + '" alt="" loading="lazy">' : "") +
        "<h2>" + (r.slug ? '<a class="hp-card-link" href="/handballplatform/p/' + esc(r.slug) + '.html">' + esc(r.title || "") + "</a>" : esc(r.title || "")) + "</h2>" +
        (date ? '<div class="hp-meta">' + esc(date) + "</div>" : "") +
        (r.summary ? '<p class="hp-summary">' + esc(r.summary) + "</p>" : "") +
        (r.body ? '<p class="hp-body">' + esc(r.body) + "</p>" : "") +
        shareRow(r, l) + "</article>";
    }).join("");
  }

  function load() {
    var l = lang();
    var url = SUPABASE_URL + "/rest/v1/hp_content?select=*&section=eq." + encodeURIComponent(page) +
      (page === "matches" ? "" : "&lang=eq." + encodeURIComponent(l)) + "&status=eq.published" +
      (page === "matches" ? "&order=match_at.asc.nullslast,created_at.desc"
                          : "&order=published_at.desc.nullslast,created_at.desc");
    fetch(url, { headers: { apikey: PUBLISHABLE_KEY, Authorization: "Bearer " + PUBLISHABLE_KEY } })
      .then(function (res) { return res.ok ? res.json() : []; })
      .then(function (rows) {
        var list = Array.isArray(rows) ? rows : [];
        if (page === "matches") list = list.filter(function (r) {
          return MATCH_ALLOW.test(String(r.competition || "")) || MATCH_ALLOW.test(String(r.title || "")) ||
            ARAB_TEAMS.test(String(r.team_home || "") + " " + String(r.team_away || ""));
        });
        render(list, l);
        if (location.hash) { var el = document.querySelector(location.hash); if (el) el.scrollIntoView(); } })
      .catch(function () { box.innerHTML = ""; });
  }

  box.addEventListener("click", function (e) {
    var tab = e.target.closest("[data-hp-day]");
    if (tab) { dayOffset = Number(tab.getAttribute("data-hp-day")); render(allRows, lang()); return; }
    var b = e.target.closest("[data-hp-copy]"); if (!b) return;
    var done = function(){ b.textContent = "✓"; setTimeout(function(){ b.textContent = "Copy"; }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(b.getAttribute("data-hp-copy")).then(done).catch(done);
  });
  document.querySelectorAll("#hpLangMenu [data-lang]").forEach(function (btn) {
    btn.addEventListener("click", function () { setTimeout(load, 0); });
  });
  load();
})();
