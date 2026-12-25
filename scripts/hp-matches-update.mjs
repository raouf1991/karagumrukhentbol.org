#!/usr/bin/env node
/* HandballPlatform — auto matches updater: yesterday + today + tomorrow.
   Source (free, verified 2026-12-25): TheSportsDB eventsday API, handball,
   incl. team badges (strHomeTeamBadge/strAwayTeamBadge).
     https://www.thesportsdb.com/api/v1/json/123/eventsday.php?d=YYYY-MM-DD&s=Handball
   "123" is TheSportsDB's public free/test key. Limits: coverage strongest
   for big leagues, scores update when the source updates them (not
   guaranteed second-by-second live), some days/leagues may be missing.
   Never invents results or logos: missing = shown without.
   Writes public.hp_content (section='matches', lang='en' — team names are
   language-neutral, public page shows matches in every language),
   de-duplicated by external_id = 'thesportsdb:<idEvent>'.
   Auth (one of, via environment — never hard-code secrets, never in chat):
     SUPABASE_SERVICE_ROLE_KEY=...        (server-side key), or
     HP_ADMIN_EMAIL=... HP_ADMIN_PASSWORD=...  (admin login, RLS is_admin)
   Usage:
     node scripts/hp-matches-update.mjs --dry-run   # print only, 3 days
     node scripts/hp-matches-update.mjs             # upsert 3 days
     node scripts/hp-matches-update.mjs 2026-12-26  # that day +/- 1
   Schedule (Europe/Istanbul): daily 07:00 fetch, then every 30 min
   12:00–23:30 refresh scores. A day whose source fetch fails is skipped
   (nothing written for it, existing rows untouched); exit non-zero only
   if every day failed or the upsert failed. */
const SUPABASE_URL = 'https://ukhnlbqjmulasfvgiqgn.supabase.co';
const PUBLISHABLE_KEY = 'sb_publishable_nJDc_QBLF2IIr_we4PDJPQ_64YuLovu';
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const dateArg = args.find(a => /^\d{4}-\d{2}-\d{2}$/.test(a));
const istanbulDay = (offset) => new Intl.DateTimeFormat('en-CA',
  { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit' })
  .format(new Date(Date.now() + offset * 864e5));
const centre = dateArg || istanbulDay(0);
const shift = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const dates = [shift(centre, -1), centre, shift(centre, 1)];

function statusOf(e) {
  const s = String(e.strStatus || '').toUpperCase();
  if (['FT', 'AET', 'PEN', 'FINISHED'].includes(s)) return 'finished';
  if (s && !['NS', 'NOT STARTED', 'POSTPONED', 'CANCELLED', 'CANCELED'].includes(s)) return 'live';
  return 'upcoming';
}
const badge = (u) => (typeof u === 'string' && /^https:\/\//.test(u) ? u : null);

let rows = [], failed = 0;
for (const date of dates) {
  try {
    const res = await fetch(
      `https://www.thesportsdb.com/api/v1/json/123/eventsday.php?d=${date}&s=Handball`,
      { signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error('source returned ' + res.status);
    const data = await res.json();
    const events = Array.isArray(data?.events) ? data.events : [];
    const day = events.filter(e => e.idEvent && e.strHomeTeam && e.strAwayTeam).map(e => ({
      section: 'matches', lang: 'en', status: 'published',
      team_home: e.strHomeTeam, team_away: e.strAwayTeam,
      logo_home: badge(e.strHomeTeamBadge), logo_away: badge(e.strAwayTeamBadge),
      competition: e.strLeague || null,
      match_at: e.strTimestamp ? new Date(e.strTimestamp + 'Z').toISOString() : null,
      score_home: e.intHomeScore == null || e.intHomeScore === '' ? null : Number(e.intHomeScore),
      score_away: e.intAwayScore == null || e.intAwayScore === '' ? null : Number(e.intAwayScore),
      match_status: statusOf(e),
      published_at: new Date().toISOString(),
      external_id: `thesportsdb:${e.idEvent}`, source: 'thesportsdb',
      updated_at: new Date().toISOString()
    }));
    console.log(`${date}: ${day.length} handball matches from TheSportsDB`);
    day.forEach(r => console.log(` - ${r.competition}: ${r.team_home} × ${r.team_away}` +
      (r.score_home != null ? ` ${r.score_home}:${r.score_away}` : '') +
      ` (${r.match_status}) logos:${r.logo_home ? 'H' : '-'}${r.logo_away ? 'A' : '-'}`));
    rows.push(...day);
  } catch (e) {
    failed++; console.error(`${date}: source fetch failed (${e.message}) — day skipped, nothing written for it`);
  }
}
if (failed === dates.length) { console.error('all days failed'); process.exit(2); }
if (dryRun || !rows.length) process.exit(0);

let token = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
if (!token && process.env.HP_ADMIN_EMAIL && process.env.HP_ADMIN_PASSWORD) {
  const login = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: 'POST', headers: { apikey: PUBLISHABLE_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: process.env.HP_ADMIN_EMAIL, password: process.env.HP_ADMIN_PASSWORD })
  });
  const body = await login.json().catch(() => ({}));
  if (!login.ok || !body.access_token) {
    console.error('admin login failed:', body.error_description || login.status); process.exit(3);
  }
  token = body.access_token;
}
if (!token) {
  console.error('No credentials: set SUPABASE_SERVICE_ROLE_KEY or HP_ADMIN_EMAIL/HP_ADMIN_PASSWORD.');
  process.exit(3);
}
async function upsert(payload) {
  return fetch(`${SUPABASE_URL}/rest/v1/hp_content?on_conflict=external_id`, {
    method: 'POST',
    headers: { apikey: PUBLISHABLE_KEY, Authorization: `Bearer ${token}`,
               'Content-Type': 'application/json',
               Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify(payload)
  });
}
let up = await upsert(rows);
if (!up.ok) {
  const text = await up.text();
  if (/logo_home|logo_away/.test(text)) {
    console.error('logo columns missing — run updated supabase-handballplatform.sql; retrying without logos');
    up = await upsert(rows.map(({ logo_home, logo_away, ...r }) => r));
    if (!up.ok) { console.error('upsert failed:', up.status, (await up.text()).slice(0, 300)); process.exit(4); }
  } else {
    console.error('upsert failed:', up.status, text.slice(0, 300)); process.exit(4);
  }
}
console.log(`upserted ${rows.length} matches (yesterday/today/tomorrow) into hp_content`);
