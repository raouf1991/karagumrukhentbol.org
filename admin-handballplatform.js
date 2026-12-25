/* HandballPlatform admin tab — same login/session as the club panel.
   Table: public.hp_content (see supabase-handballplatform.sql).
   If the table does not exist yet, shows a clear setup message. */
(() => {
  "use strict";
  const cfg = window.KH_SUPABASE || {};
  const $ = (s, r = document) => r.querySelector(s);
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const SECTIONS = [
    ["news", "News — الأخبار"], ["articles", "Articles — المقالات"],
    ["matches", "Today's Matches — مباريات اليوم"], ["magazine", "Magazine — المجلة"],
    ["about", "About Us — من نحن"]
  ];
  const LANGS = [["ar", "العربية"], ["en", "English"], ["fr", "Français"], ["es", "Español"], ["de", "Deutsch"]];
  let db = null, section = "news", rows = [], editingId = null, tableMissing = false;

  function toast(text, error = false) {
    const el = $("#toast"); if (!el) { alert(text); return; }
    el.textContent = text; el.style.background = error ? "#8b0000" : "#111";
    el.classList.add("show"); setTimeout(() => el.classList.remove("show"), 4000);
  }
  function isMissing(err) {
    const m = (err && (err.message || "")) + " " + (err && err.code || "");
    return /hp_content/.test(m) && /(does not exist|not find|schema cache|42P01|PGRST205)/i.test(m);
  }

  function ensureUi() {
    const side = $(".side");
    if (side && !side.querySelector('[data-tab="handballplatform"]')) {
      const btn = document.createElement("button");
      btn.dataset.tab = "handballplatform"; btn.textContent = "HandballPlatform";
      const anchor = side.querySelector("a");
      side.insertBefore(btn, anchor || null);
      btn.addEventListener("click", openTab);
    }
    const main = $(".main");
    if (main && !$("#handballplatform")) {
      const tab = document.createElement("div");
      tab.id = "handballplatform"; tab.className = "tab hidden";
      tab.innerHTML = `
      <div class="panel">
        <h2>HandballPlatform — لوحة المحتوى</h2>
        <div id="hpSetup" class="hidden" style="background:#fff3cd;border:1px solid #e6c200;border-radius:10px;padding:14px;margin:12px 0">
          <strong>خطوة إعداد واحدة لسه ناقصة:</strong>
          جدول المحتوى لسه مش موجود في قاعدة البيانات. افتح Supabase ← SQL Editor،
          والصق محتوى ملف <code>supabase-handballplatform.sql</code> وشغّله مرة واحدة،
          وبعدين ارجع هنا واضغط «تحديث القائمة». باقي اللوحة شغالة عادي.
        </div>
        <div class="actions" id="hpSectionBtns" style="margin:12px 0">
          ${SECTIONS.map(([k, label]) => `<button type="button" class="btn ${k === section ? "primary" : "dark"}" data-hp-section="${k}">${label}</button>`).join("")}
        </div>
        <form id="hpForm" class="grid2">
          <input type="hidden" name="id">
          <div class="field"><label>اللغة / Language</label>
            <select name="lang">${LANGS.map(([k, label]) => `<option value="${k}">${label}</option>`).join("")}</select></div>
          <div class="field"><label>الحالة / Status</label>
            <select name="status"><option value="draft">مسودة / Draft</option><option value="published">منشور / Published</option></select></div>
          <div class="field full" data-hp-field="title"><label>العنوان / Title</label><input name="title"></div>
          <div class="field full" data-hp-field="summary"><label>ملخص / Summary</label><textarea name="summary" style="min-height:70px"></textarea></div>
          <div class="field full" data-hp-field="body"><label>النص / Text</label><textarea name="body" style="min-height:160px"></textarea></div>
          <div class="field" data-hp-field="image"><label>رابط صورة / Image URL</label><input name="image_url" type="url" placeholder="https://..."></div>
          <div class="field" data-hp-field="image"><label>أو رفع صورة / Upload image</label>
            <input type="file" name="image_file" accept="image/jpeg,image/png,image/webp">
            <span class="hint">JPG, PNG, WEBP — max 5 MB</span></div>
          <div class="field" data-hp-field="match"><label>الفريق الأول / Home team</label><input name="team_home"></div>
          <div class="field" data-hp-field="match"><label>الفريق الثاني / Away team</label><input name="team_away"></div>
          <div class="field" data-hp-field="match"><label>لوجو الفريق الأول (رابط) / Home logo URL</label><input name="logo_home" placeholder="https://..."></div>
          <div class="field" data-hp-field="match"><label>لوجو الفريق الثاني (رابط) / Away logo URL</label><input name="logo_away" placeholder="https://..."></div>
          <div class="field" data-hp-field="match"><label>البطولة / Competition</label><input name="competition"></div>
          <div class="field" data-hp-field="match"><label>التاريخ والوقت / Date &amp; time</label><input type="datetime-local" name="match_at"></div>
          <div class="field" data-hp-field="match"><label>نتيجة الأول / Home score</label><input type="number" name="score_home" min="0"></div>
          <div class="field" data-hp-field="match"><label>نتيجة الثاني / Away score</label><input type="number" name="score_away" min="0"></div>
          <div class="field" data-hp-field="match"><label>حالة المباراة / Match status</label>
            <select name="match_status"><option value="upcoming">قادمة / Upcoming</option>
            <option value="live">مباشر / Live</option><option value="finished">انتهت / Finished</option></select></div>
          <div class="field full" data-hp-field="share" style="border-top:1px dashed #ccd1d8;padding-top:10px"><strong>صورة الشير / Share preview</strong>
            <span class="hint">لما اللينك يتشيّر في واتساب/فيسبوك/إكس تظهر الصورة والعنوان دول. سيبهم فاضيين وهيتاخدوا من العنوان والملخص والصورة.</span></div>
          <div class="field" data-hp-field="share"><label>عنوان الشير / Share title</label><input name="share_title"></div>
          <div class="field" data-hp-field="share"><label>وصف الشير / Share description</label><input name="share_description"></div>
          <div class="field" data-hp-field="share"><label>رابط صورة الشير / Share image URL</label><input name="share_image_url" type="url" placeholder="https://..."></div>
          <div class="field" data-hp-field="share"><label>أو رفع صورة الشير / Upload share image</label>
            <input type="file" name="share_image_file" accept="image/jpeg,image/png,image/webp">
            <span class="hint">JPG, PNG, WEBP — max 5 MB — الأفضل 1200×630</span></div>
          <div class="field" data-hp-field="date"><label>تاريخ النشر / Publish date</label><input type="datetime-local" name="published_at"></div>
          <div class="actions full">
            <button class="btn primary" type="submit" id="hpSaveBtn">إضافة / Add</button>
            <button class="btn dark hidden" type="button" id="hpCancelBtn">إلغاء التعديل / Cancel edit</button>
            <button class="btn dark" type="button" id="hpReloadBtn">تحديث القائمة / Refresh</button>
          </div>
        </form>
        <h3 style="margin-top:22px">النشرة البريدية / Newsletter subscribers</h3>
        <div class="actions"><button type="button" class="btn dark" id="hpNlBtn">عرض المشتركين / Show subscribers</button></div>
        <div id="hpNlList" style="margin-top:10px"></div>
        <h3 style="margin-top:22px">العناصر / Items</h3>
        <div id="hpList"><p>…</p></div>
      </div>`;
      main.appendChild(tab);
      tab.querySelectorAll("[data-hp-section]").forEach(b =>
        b.addEventListener("click", () => { section = b.dataset.hpSection; resetForm(); syncSectionUi(); load(); }));
      $("#hpForm").addEventListener("submit", save);
      $("#hpCancelBtn").addEventListener("click", resetForm);
      $("#hpReloadBtn").addEventListener("click", load);
      $("#hpNlBtn").addEventListener("click", loadNewsletter);
      syncSectionUi();
    }
  }

  function syncSectionUi() {
    document.querySelectorAll("[data-hp-section]").forEach(b =>
      b.className = "btn " + (b.dataset.hpSection === section ? "primary" : "dark"));
    const isMatch = section === "matches", isAbout = section === "about";
    document.querySelectorAll("[data-hp-field]").forEach(el => {
      const k = el.dataset.hpField;
      el.classList.toggle("hidden",
        (k === "match" && !isMatch) ||
        ((k === "title" || k === "summary" || k === "image" || k === "date" || k === "share") && isMatch) ||
        (k === "summary" && isAbout));
    });
  }

  function openTab() {
    document.querySelectorAll(".tab").forEach(t => t.classList.add("hidden"));
    $("#handballplatform")?.classList.remove("hidden");
    const title = $("#pageTitle"); if (title) title.textContent = "HandballPlatform";
    load();
  }

  async function client() {
    if (db) return db;
    if (!window.supabase || !cfg.url || !cfg.publishableKey) throw new Error("Supabase غير جاهز");
    db = window.supabase.createClient(cfg.url, cfg.publishableKey,
      { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
    return db;
  }

  async function load() {
    const list = $("#hpList"); if (!list) return;
    try {
      const c = await client();
      const { data, error } = await c.from("hp_content").select("*")
        .eq("section", section)
        .order("published_at", { ascending: false, nullsFirst: false })
        .order("created_at", { ascending: false });
      if (error) throw error;
      tableMissing = false; $("#hpSetup")?.classList.add("hidden");
      rows = data || [];
      renderList();
    } catch (err) {
      if (isMissing(err)) {
        tableMissing = true; $("#hpSetup")?.classList.remove("hidden");
        list.innerHTML = "<p>الجدول لسه مش موجود — نفّذ خطوة SQL اللي فوق الأول.</p>";
      } else {
        list.innerHTML = `<p style="color:#a00000">${esc(err.message || err)}</p>`;
      }
    }
  }

  function rowTitle(r) {
    if (r.section === "matches") return `${r.team_home || "?"} × ${r.team_away || "?"}`;
    return r.title || (r.body ? r.body.slice(0, 60) + "…" : "(بدون عنوان)");
  }
  function renderList() {
    const list = $("#hpList");
    if (!rows.length) { list.innerHTML = "<p>لا توجد عناصر بعد في هذا القسم.</p>"; return; }
    list.innerHTML = rows.map(r => `
      <div class="card">
        <strong>${esc(rowTitle(r))}</strong>
        ${(r.share_image_url || r.image_url) ? `<img class="thumb" src="${esc(r.share_image_url || r.image_url)}" alt="">` : ""}
        ${r.summary ? `<p>${esc(r.summary)}</p>` : ""}
        ${r.section === "matches" ? `<p>${esc(r.competition || "")} ${r.match_at ? "· " + esc(new Date(r.match_at).toLocaleString()) : ""}
          ${(r.score_home != null || r.score_away != null) ? `· <b>${esc(r.score_home ?? "-")} : ${esc(r.score_away ?? "-")}</b>` : ""}
          · ${esc({ upcoming: "قادمة", live: "مباشر", finished: "انتهت" }[r.match_status] || "")}</p>` : ""}
        <small>${esc((LANGS.find(l => l[0] === r.lang) || [])[1] || r.lang)} ·
          ${r.status === "published" ? "✅ منشور" : "📝 مسودة"}</small>
        <div class="actions">
          <button type="button" class="btn dark" data-hp-edit="${r.id}">تعديل / Edit</button>
          <button type="button" class="btn dark" data-hp-toggle="${r.id}">${r.status === "published" ? "رجوع لمسودة / Unpublish" : "نشر / Publish"}</button>
          ${r.section !== "matches" ? `<button type="button" class="btn dark" data-hp-share="${r.id}">نسخ رابط الشير / Copy share link</button>` : ""}
          <button type="button" class="btn danger" data-hp-delete="${r.id}">حذف / Delete</button>
        </div>
      </div>`).join("");
    list.querySelectorAll("[data-hp-edit]").forEach(b => b.onclick = () => startEdit(b.dataset.hpEdit));
    list.querySelectorAll("[data-hp-toggle]").forEach(b => b.onclick = () => togglePublish(b.dataset.hpToggle));
    list.querySelectorAll("[data-hp-share]").forEach(b => b.onclick = async () => {
      const url = location.origin + "/handballplatform/share/" + b.dataset.hpShare + ".html";
      try { await navigator.clipboard.writeText(url); toast("اتنسخ رابط الشير ✅ " + url); }
      catch { prompt("رابط الشير:", url); }
    });
    list.querySelectorAll("[data-hp-delete]").forEach(b => b.onclick = () => remove(b.dataset.hpDelete));
  }

  function resetForm() {
    editingId = null;
    const f = $("#hpForm"); if (!f) return;
    f.reset(); f.elements.id.value = "";
    $("#hpSaveBtn").textContent = "إضافة / Add";
    $("#hpCancelBtn").classList.add("hidden");
  }
  function toLocalInput(iso) {
    if (!iso) return "";
    const d = new Date(iso); if (isNaN(d)) return "";
    const p = n => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
  }
  function startEdit(id) {
    const r = rows.find(x => x.id === id); if (!r) return;
    editingId = id;
    const f = $("#hpForm");
    ["lang", "status", "title", "summary", "body", "image_url", "team_home", "team_away",
     "competition", "logo_home", "logo_away", "score_home", "score_away", "match_status",
     "share_title", "share_description", "share_image_url"].forEach(k => {
      if (f.elements[k]) f.elements[k].value = r[k] ?? "";
    });
    f.elements.id.value = id;
    f.elements.match_at.value = toLocalInput(r.match_at);
    f.elements.published_at.value = toLocalInput(r.published_at);
    $("#hpSaveBtn").textContent = "حفظ التعديل / Save changes";
    $("#hpCancelBtn").classList.remove("hidden");
    f.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function uploadImage(file) {
    if (!file || !file.size) return null;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
      throw new Error("الصورة لازم JPG أو PNG أو WEBP");
    if (file.size > 5 * 1024 * 1024) throw new Error("الصورة أكبر من 5 MB");
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
    const path = `handballplatform/${Date.now()}-${crypto.randomUUID()}.${ext}`;
    const c = await client();
    const { error } = await c.storage.from("site-media").upload(path, file,
      { cacheControl: "3600", upsert: false, contentType: file.type });
    if (error) throw new Error("رفع الصورة فشل: " + error.message);
    return c.storage.from("site-media").getPublicUrl(path).data.publicUrl;
  }

  async function save(e) {
    e.preventDefault();
    if (tableMissing) { toast("نفّذ خطوة SQL الأول", true); return; }
    const f = e.currentTarget, btn = $("#hpSaveBtn");
    btn.disabled = true;
    try {
      const d = Object.fromEntries(new FormData(f).entries());
      const isMatch = section === "matches";
      const payload = {
        section, lang: d.lang, status: d.status,
        title: isMatch ? null : (d.title || null),
        summary: isMatch ? null : (d.summary || null),
        body: d.body || null,
        image_url: isMatch ? null : (d.image_url || null),
        share_title: isMatch ? null : (d.share_title || null),
        share_description: isMatch ? null : (d.share_description || null),
        share_image_url: isMatch ? null : (d.share_image_url || null),
        team_home: isMatch ? (d.team_home || null) : null,
        team_away: isMatch ? (d.team_away || null) : null,
        competition: isMatch ? (d.competition || null) : null,
        logo_home: isMatch ? (d.logo_home || null) : null,
        logo_away: isMatch ? (d.logo_away || null) : null,
        match_at: isMatch && d.match_at ? new Date(d.match_at).toISOString() : null,
        score_home: isMatch && d.score_home !== "" ? Number(d.score_home) : null,
        score_away: isMatch && d.score_away !== "" ? Number(d.score_away) : null,
        match_status: isMatch ? d.match_status : null,
        published_at: d.status === "published"
          ? (d.published_at ? new Date(d.published_at).toISOString() : new Date().toISOString())
          : (d.published_at ? new Date(d.published_at).toISOString() : null),
        updated_at: new Date().toISOString()
      };
      if (isMatch && (!payload.team_home || !payload.team_away))
        throw new Error("اكتب الفريقين الأول");
      if (!isMatch && section !== "about" && !payload.title)
        throw new Error("اكتب العنوان الأول");
      if (section === "about" && !payload.body)
        throw new Error("اكتب النص التعريفي الأول");
      const uploaded = await uploadImage(f.elements.image_file.files[0]);
      if (uploaded) payload.image_url = uploaded;
      const shareUploaded = await uploadImage(f.elements.share_image_file?.files[0]);
      if (shareUploaded) payload.share_image_url = shareUploaded;
      const c = await client();
      const { error } = editingId
        ? await c.from("hp_content").update(payload).eq("id", editingId)
        : await c.from("hp_content").insert(payload);
      if (error) throw error;
      toast(editingId ? "اتحفظ التعديل ✅" : "اتضاف ✅");
      resetForm(); await load();
    } catch (err) {
      if (isMissing(err)) { tableMissing = true; $("#hpSetup")?.classList.remove("hidden"); }
      toast(err.message || String(err), true);
    } finally { btn.disabled = false; }
  }

  async function loadNewsletter() {
    const box = $("#hpNlList"); if (!box) return;
    box.innerHTML = "<p>…</p>";
    try {
      const c = await client();
      const { data, error } = await c.from("hp_newsletter").select("*")
        .order("created_at", { ascending: false }).limit(500);
      if (error) throw error;
      box.innerHTML = data.length
        ? `<p><strong>${data.length}</strong> مشترك</p>` + data.map(r =>
            `<div class="card"><strong>${esc(r.email)}</strong><br><small>${esc(r.lang || "")} · ${esc(new Date(r.created_at).toLocaleString())}</small></div>`).join("")
        : "<p>لا يوجد مشتركون بعد.</p>";
    } catch (err) {
      box.innerHTML = `<p style="color:#a00000">${esc(err.message || err)} — لو الجدول لسه مش موجود، نفّذ ملف SQL المحدّث.</p>`;
    }
  }
  async function togglePublish(id) {
    const r = rows.find(x => x.id === id); if (!r) return;
    const next = r.status === "published" ? "draft" : "published";
    const c = await client();
    const { error } = await c.from("hp_content").update({
      status: next,
      published_at: next === "published" ? (r.published_at || new Date().toISOString()) : r.published_at,
      updated_at: new Date().toISOString()
    }).eq("id", id);
    toast(error ? error.message : (next === "published" ? "اتنشر ✅" : "رجع مسودة"), !!error);
    if (!error) load();
  }
  async function remove(id) {
    if (!confirm("حذف نهائي؟ / Delete permanently?")) return;
    const c = await client();
    const { error } = await c.from("hp_content").delete().eq("id", id);
    toast(error ? error.message : "اتحذف", !!error);
    if (!error) { if (editingId === id) resetForm(); load(); }
  }

  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", ensureUi);
  else ensureUi();
})();
