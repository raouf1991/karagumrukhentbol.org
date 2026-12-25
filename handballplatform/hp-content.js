/* HandballPlatform public content — published items only, current language.
   Reads public.hp_content with the public (publishable) key; RLS hides drafts.
   If the table does not exist yet or is empty, the page simply stays empty. */
(function () {
  "use strict";
  var SUPABASE_URL = "https://ukhnlbqjmulasfvgiqgn.supabase.co";
  var PUBLISHABLE_KEY = "sb_publishable_nJDc_QBLF2IIr_we4PDJPQ_64YuLovu";
  var page = document.body.getAttribute("data-page");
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
    try { return localStorage.getItem("hp-lang") || "en"; } catch (e) { return "en"; }
  }
  var MATCH_STATUS = {
    ar: { upcoming: "قادمة", live: "مباشر", finished: "انتهت" },
    en: { upcoming: "Upcoming", live: "Live", finished: "Finished" },
    fr: { upcoming: "À venir", live: "En direct", finished: "Terminé" },
    es: { upcoming: "Próximo", live: "En vivo", finished: "Finalizado" },
    de: { upcoming: "Anstehend", live: "Live", finished: "Beendet" }
  };

  var SHARE = { ar:"مشاركة", en:"Share", fr:"Partager", es:"Compartir", de:"Teilen" };
  function shareUrl(r){ return location.origin + "/handballplatform/share/" + r.id + ".html"; }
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
    if (!rows.length) { box.innerHTML = ""; return; }
    box.innerHTML = rows.map(function (r) {
      if (page === "matches") {
        var when = r.match_at ? new Date(r.match_at).toLocaleString(l) : "";
        var score = (r.score_home != null || r.score_away != null)
          ? '<div class="hp-match-score">' + esc(r.score_home == null ? "-" : r.score_home) +
            " : " + esc(r.score_away == null ? "-" : r.score_away) + "</div>" : "";
        return '<article class="hp-card hp-match" id="item-' + esc(r.id) + '">' +
          '<div class="hp-match-teams">' + esc(r.team_home || "") +
          ' <span class="hp-vs">×</span> ' + esc(r.team_away || "") + "</div>" + score +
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
      var date = r.published_at ? new Date(r.published_at).toLocaleDateString(l) : "";
      return '<article class="hp-card" id="item-' + esc(r.id) + '">' +
        (r.image_url ? '<img class="hp-card-img" src="' + esc(r.image_url) + '" alt="" loading="lazy">' : "") +
        "<h2>" + esc(r.title || "") + "</h2>" +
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
      .then(function (rows) { render(Array.isArray(rows) ? rows : [], l);
        if (location.hash) { var el = document.querySelector(location.hash); if (el) el.scrollIntoView(); } })
      .catch(function () { box.innerHTML = ""; });
  }

  box.addEventListener("click", function (e) {
    var b = e.target.closest("[data-hp-copy]"); if (!b) return;
    var done = function(){ b.textContent = "✓"; setTimeout(function(){ b.textContent = "Copy"; }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(b.getAttribute("data-hp-copy")).then(done).catch(done);
  });
  document.querySelectorAll("#hpLangMenu [data-lang]").forEach(function (btn) {
    btn.addEventListener("click", function () { setTimeout(load, 0); });
  });
  load();
})();
