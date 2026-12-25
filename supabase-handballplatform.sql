-- HandballPlatform content (admin panel tab + public section)
-- Run ONCE in Supabase SQL Editor (club project). Safe to re-run.
create extension if not exists pgcrypto;

create table if not exists public.hp_content (
  id uuid primary key default gen_random_uuid(),
  section text not null check (section in ('news','articles','matches','magazine','about')),
  lang text not null default 'en' check (lang in ('ar','en','fr','es','de')),
  title text,
  summary text,
  body text,
  image_url text,
  status text not null default 'draft' check (status in ('draft','published')),
  published_at timestamptz,
  -- matches only
  team_home text,
  team_away text,
  competition text,
  match_at timestamptz,
  score_home integer,
  score_away integer,
  match_status text check (match_status in ('upcoming','live','finished')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists hp_content_section_lang_status_idx
  on public.hp_content (section, lang, status, published_at desc);

alter table public.hp_content enable row level security;

drop policy if exists "Public read published hp content" on public.hp_content;
create policy "Public read published hp content" on public.hp_content
  for select using (status = 'published' or public.is_admin());

drop policy if exists "Admin manage hp content" on public.hp_content;
create policy "Admin manage hp content" on public.hp_content
  for all using (public.is_admin()) with check (public.is_admin());

grant select on public.hp_content to anon, authenticated;
grant insert, update, delete on public.hp_content to authenticated;
