-- Nexora Motion Studio schema
-- Run this once in Supabase Dashboard > SQL Editor.
-- Existing tables are not modified.

create extension if not exists pgcrypto;

create table if not exists public.motion_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Untitled Motion Project',
  project_data jsonb not null default '{"version":1,"aspectRatio":"16:9","scenes":[]}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists motion_projects_user_updated_idx on public.motion_projects(user_id, updated_at desc);

create table if not exists public.motion_assets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  kind text not null check (kind in ('image','audio','video','subtitle')),
  url text not null,
  public_id text,
  resource_type text,
  bytes bigint,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists motion_assets_user_created_idx on public.motion_assets(user_id, created_at desc);

create table if not exists public.motion_music_library (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  mood text not null default 'neutral',
  audio_url text not null,
  license_name text not null,
  license_url text,
  attribution text,
  is_active boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.motion_templates (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  aspect_ratio text not null default '16:9' check (aspect_ratio in ('16:9','9:16','1:1','4:5')),
  template_json jsonb not null default '{"version":1,"scenes":[]}'::jsonb,
  is_published boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.motion_projects enable row level security;
alter table public.motion_assets enable row level security;
alter table public.motion_music_library enable row level security;
alter table public.motion_templates enable row level security;

drop policy if exists "Users manage own motion projects" on public.motion_projects;
create policy "Users manage own motion projects" on public.motion_projects
  for all to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage own motion assets" on public.motion_assets;
create policy "Users manage own motion assets" on public.motion_assets
  for all to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Authenticated users read active music" on public.motion_music_library;
create policy "Authenticated users read active music" on public.motion_music_library
  for select to authenticated using (is_active = true or exists (
    select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin' and p.is_verified = true and p.is_banned = false
  ));
drop policy if exists "Admins manage motion music" on public.motion_music_library;
create policy "Admins manage motion music" on public.motion_music_library
  for all to authenticated using (exists (
    select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin' and p.is_verified = true and p.is_banned = false
  )) with check (exists (
    select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin' and p.is_verified = true and p.is_banned = false
  ));

drop policy if exists "Authenticated users read published templates" on public.motion_templates;
create policy "Authenticated users read published templates" on public.motion_templates
  for select to authenticated using (is_published = true or exists (
    select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin' and p.is_verified = true and p.is_banned = false
  ));
drop policy if exists "Admins manage motion templates" on public.motion_templates;
create policy "Admins manage motion templates" on public.motion_templates
  for all to authenticated using (exists (
    select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin' and p.is_verified = true and p.is_banned = false
  )) with check (exists (
    select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin' and p.is_verified = true and p.is_banned = false
  ));

grant select, insert, update, delete on public.motion_projects to authenticated;
grant select, insert, update, delete on public.motion_assets to authenticated;
grant select, insert, update, delete on public.motion_music_library to authenticated;
grant select, insert, update, delete on public.motion_templates to authenticated;
