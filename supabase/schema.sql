-- ═══════════════════════════════════════════════════════════════════
-- CodePath — Supabase schema (paste into SQL Editor → Run)
-- Tables: profiles, lesson_progress, user_notes
-- Auth: Google OAuth (Authentication → Providers → Google).
-- RLS is enabled with owner-only policies on every table.
-- ═══════════════════════════════════════════════════════════════════

-- ── profiles (one row per signed-in user) ─────────────────────────
create table if not exists public.profiles (
  id                uuid primary key references auth.users (id) on delete cascade,
  display_name      text,
  telegram_chat_id  text,                          -- e.g. '123456789'
  daily_reminders   boolean not null default true,
  milestone_alerts  boolean not null default true,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

-- ── lesson_progress (one row per checklist item per user) ─────────
create table if not exists public.lesson_progress (
  id              bigint generated always as identity primary key,
  user_id         uuid not null references auth.users (id) on delete cascade,
  track           text not null check (track in ('python', 'css', 'cpp')),
  module_slug     text not null,
  lesson_slug     text not null,
  checklist_item  text not null,                  -- read | breakdown | ran-code | challenge | teach-back
  checklist_key   text not null,                  -- 'python/variables-and-types/values-names-and-types:read'
  is_done         boolean not null default false,
  updated_at      timestamptz not null default now(),
  unique (user_id, checklist_key)
);
create index if not exists lesson_progress_user_idx on public.lesson_progress (user_id);

-- ── user_notes (one note per lesson per user) ─────────────────────
create table if not exists public.user_notes (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references auth.users (id) on delete cascade,
  lesson_key  text not null,                      -- 'python/variables-and-types/values-names-and-types'
  body        text not null default '',
  updated_at  timestamptz not null default now(),
  unique (user_id, lesson_key)
);
create index if not exists user_notes_user_idx on public.user_notes (user_id);

-- ── auto-create a profile row when a user signs up ────────────────
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── keep updated_at fresh ─────────────────────────────────────────
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();
drop trigger if exists lesson_progress_touch on public.lesson_progress;
create trigger lesson_progress_touch before update on public.lesson_progress
  for each row execute function public.touch_updated_at();
drop trigger if exists user_notes_touch on public.user_notes;
create trigger user_notes_touch before update on public.user_notes
  for each row execute function public.touch_updated_at();

-- ── Row Level Security: users only ever see their own rows ────────
alter table public.profiles        enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.user_notes      enable row level security;

-- profiles
drop policy if exists "profiles: own row read"   on public.profiles;
drop policy if exists "profiles: own row insert" on public.profiles;
drop policy if exists "profiles: own row update" on public.profiles;
drop policy if exists "profiles: own row delete" on public.profiles;
create policy "profiles: own row read"   on public.profiles for select using (auth.uid() = id);
create policy "profiles: own row insert" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles: own row update" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "profiles: own row delete" on public.profiles for delete using (auth.uid() = id);

-- lesson_progress
drop policy if exists "lesson_progress: own rows" on public.lesson_progress;
create policy "lesson_progress: own rows"
  on public.lesson_progress for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- user_notes
drop policy if exists "user_notes: own rows" on public.user_notes;
create policy "user_notes: own rows"
  on public.user_notes for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- NOTE: the daily-reminder cron reads opted-in profiles with the
-- service-role key (server-only), which bypasses RLS by design.
-- Never expose that key in the browser.
