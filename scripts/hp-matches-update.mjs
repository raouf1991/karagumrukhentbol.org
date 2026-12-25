#!/usr/bin/env node
/* HandballPlatform — auto "Today's Matches" updater.
   Source (free, verified 2026-12-25): TheSportsDB eventsday API, handball.
     https://www.thesportsdb.com/api/v1/json/123/eventsday.php?d=YYYY-MM-DD&s=Handball
   The "123" key is TheSportsDB's public free/test key. Limits: coverage is
   strongest for big leagues (e.g. German Handball-Bundesliga), scores update
   when the source updates them (not guaranteed second-by-second live), and
   some days/leagues may be missing. Never invents results: missing score =
   no score shown.
   Writes into public.hp_content (section='matches', lang='en' — team names
   are language-neutral and the public page shows matches in every language),
   de-duplicated by external_id = 'thesportsdb:<idEvent>'.
   Auth (one of, via environment — never hard-code secrets):
     SUPABASE_SERVICE_ROLE_KEY=...        (server-side key), or
     HP_ADMIN_EMAIL=... HP_ADMIN_PASSWORD=...  (admin login, RLS is_admin)
   Usage:
     node scripts/hp-matches-update.mjs --dry-run   # print only
     node scripts/hp-matches-update.mjs             # upsert today's matches
     node scripts/hp-matches-update.mjs 2026-12-26  # specific date
   Suggested schedule (Europe/Istanbul): daily 07:00 fetch the day, then
   every 30 min 12:00–23:30 refresh scores. On source failure: exits
   non-zero, writes nothing, existing matches stay untouched. */
const SUPABASE_URL = 'https://ukhnlbqjmulasfvgiqgn.supabase.co';
const PUBLISHABLE_KEY = 'sb_publishable_nJDc_QBLF2IIr_we4PDJPQ_64YuLovu';
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const dateArg = args.find(a => /^\d{4}-\d{2}-\d{2}$/.test(a));
const todayIstanbul = new Intl.DateTimeFormat('en-CA',
  { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit' })
  .format(new Date());
const date = dateArg || todayIstanbul;

const res = await fetch(
  `https://www.thesportsdb.com/api/v1/json/123/eventsday.php?d=${date}&s=Handball`,
  { signal: AbortSignal.timeout(20000) }).catch(e => {
    console.error('source fetch failed:', e.message); process.exit(2);
  });
if (!res.ok) { console.error('source returned', res.status); process.exit(2); }
const data = await res.json().catch(() => null);
const events = Array.isArray(data?.events) ? data.events : [];

function statusOf(e) {
  const s = String(e.strStatus || '').toUpperCase();
  if (['FT', 'AET', 'PEN', 'FINISHED'].includes(s)) return 'finished';
  if (s && !['NS', 'NOT STARTED', 'POSTPONED', 'CANCELLED', 'CANCELED'].includes(s)) return 'live';
  return 'upcoming';
}
const rows = events.filter(e => e.idEvent && e.strHomeTeam && e.strAwayTeam).map(e => ({
  section: 'matches', lang: 'en', status: 'published',
  team_home: e.strHomeTeam, team_away: e.strAwayTeam,
  competition: e.strLeague || null,
  match_at: e.strTimestamp ? new Date(e.strTimestamp + 'Z').toISOString() : null,
  score_home: e.intHomeScore == null || e.intHomeScore === '' ? null : Number(e.intHomeScore),
  score_away: e.intAwayScore == null || e.intAwayScore === '' ? null : Number(e.intAwayScore),
  match_status: statusOf(e),
  published_at: new Date().toISOString(),
  external_id: `thesportsdb:${e.idEvent}`, source: 'thesportsdb',
  updated_at: new Date().toISOString()
}));
console.log(`${date}: ${rows.length} handball matches from TheSportsDB`);
rows.forEach(r => console.log(` - ${r.competition}: ${r.team_home} × ${r.team_away}` +
  (r.score_home != null ? ` ${r.score_home}:${r.score_away}` : '') + ` (${r.match_status})`));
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
const up = await fetch(`${SUPABASE_URL}/rest/v1/hp_content?on_conflict=external_id`, {
  method: 'POST',
  headers: { apikey: PUBLISHABLE_KEY, Authorization: `Bearer ${token}`,
             'Content-Type': 'application/json',
             Prefer: 'resolution=merge-duplicates,return=minimal' },
  body: JSON.stringify(rows)
});
if (!up.ok) {
  console.error('upsert failed:', up.status, (await up.text()).slice(0, 300),
    '\n(if columns are missing, run the updated supabase-handballplatform.sql)');
  process.exit(4);
}
console.log(`upserted ${rows.length} matches into hp_content`);
