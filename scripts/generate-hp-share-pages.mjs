#!/usr/bin/env node
/* Generate static share pages for published HandballPlatform items.
   Why: WhatsApp/Facebook/X crawlers do not run JavaScript, so OG tags must
   exist in static HTML. Each page carries the story's own image/title/
   description (og:title/og:image) and redirects humans to the story page.
   This is the standing system for EVERY future story (Raouf, 2026-12-30):
   publish in hp_content with title + summary + image_url, and the share
   page appears automatically — the GitHub Actions workflow
   .github/workflows/generate-news-pages.yml runs this script on its
   5-minute schedule and commits handballplatform/share/. Manual run:
   node scripts/generate-hp-share-pages.mjs  (any cwd; safe to re-run;
   removes pages for items no longer published).
   Full notes: handballplatform/SHARE-PREVIEWS.md */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SUPABASE_URL = 'https://ukhnlbqjmulasfvgiqgn.supabase.co';
const SUPABASE_KEY = 'sb_publishable_nJDc_QBLF2IIr_we4PDJPQ_64YuLovu';
const SITE = 'https://karagumrukhentbol.org';
const REPO = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const OUT = path.join(REPO, 'handballplatform', 'share');
const esc = (v = '') => String(v).replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function published() {
  const rows = [];
  for (let offset = 0; ; offset += 500) {
    const url = `${SUPABASE_URL}/rest/v1/hp_content?status=eq.published` +
      `&section=in.(news,articles,magazine,about)` +
      `&select=id,section,lang,title,summary,body,image_url,share_title,share_description,share_image_url,published_at` +
      `&order=published_at.desc.nullslast&limit=500&offset=${offset}`;
    const r = await fetch(url, { headers: { apikey: SUPABASE_KEY }, signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error(`Supabase returned ${r.status} (table/columns may not exist yet — run supabase-handballplatform.sql)`);
    const batch = await r.json();
    rows.push(...batch);
    if (batch.length < 500) return rows;
  }
}

function page(r) {
  const title = r.share_title || r.title || 'HandballPlatform';
  const desc = (r.share_description || r.summary || (r.body || '').slice(0, 190) ||
    'HandballPlatform').replace(/\s+/g, ' ').trim().slice(0, 300);
  const image = r.image_url || r.share_image_url ||
    `${SITE}/handballplatform/assets/handballplatform-og-20261228.png`;
  const canonical = `${SITE}/handballplatform/share/${r.id}.html`;
  const target = r.section === 'news'
    ? `${SITE}/handballplatform/item.html?id=${r.id}&lang=${r.lang || 'en'}`
    : `${SITE}/handballplatform/${r.section}.html#item-${r.id}`;
  const dir = r.lang === 'ar' ? 'rtl' : 'ltr';
  return `<!doctype html><html lang="${esc(r.lang || 'en')}" dir="${dir}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} | HandballPlatform</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(canonical)}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="HandballPlatform">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(image)}">
<meta property="og:image:secure_url" content="${esc(image)}">
<meta property="og:url" content="${esc(canonical)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${esc(image)}">
<meta http-equiv="refresh" content="0;url=${esc(target)}">
<script>location.replace(${JSON.stringify(target)});</script>
<style>body{margin:0;font-family:Arial,sans-serif;background:#0D1E3A;color:#fff;display:grid;place-items:center;min-height:100vh;text-align:center;padding:24px}img{max-width:min(640px,100%);border-radius:14px}a{color:#7db4ff;font-weight:700}</style>
</head><body><main>
<img src="${esc(image)}" alt="">
<h1>${esc(title)}</h1><p>${esc(desc)}</p>
<p><a href="${esc(target)}">HandballPlatform →</a></p>
</main></body></html>\n`;
}

const rows = await published();
await fs.mkdir(OUT, { recursive: true });
const keep = new Set(rows.map(r => `${r.id}.html`));
for (const f of await fs.readdir(OUT).catch(() => [])) {
  if (f.endsWith('.html') && !keep.has(f)) await fs.rm(path.join(OUT, f));
}
for (const r of rows) await fs.writeFile(path.join(OUT, `${r.id}.html`), page(r));
await fs.writeFile(path.join(OUT, 'index.json'),
  JSON.stringify(rows.map(r => ({ id: r.id, section: r.section, lang: r.lang,
    url: `${SITE}/handballplatform/share/${r.id}.html` })), null, 2) + '\n');
console.log(`hp share pages: ${rows.length} generated in ${OUT}/`);
for (const r of rows) {
  if (!r.image_url && !r.share_image_url)
    console.warn(`WARNING ${r.section}/${r.lang} ${r.id}: no image_url — share preview falls back to the site logo`);
  if (r.section === 'news')
    console.log(`  news/${r.lang}: ${SITE}/handballplatform/share/${r.id}.html`);
}
