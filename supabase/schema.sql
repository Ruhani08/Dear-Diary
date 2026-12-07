-- ============================================================
-- DEAR DIARY — SUPABASE POSTGRESQL SCHEMA + RLS + LOCK ENFORCEMENT
-- Run this entire script in your Supabase SQL Editor.
-- Every personal table enforces Row Level Security (auth.uid() = user_id).
-- Locked Future Letters & Time Capsules enforce unlock_date <= current_date
-- directly in PostgreSQL RLS policies so contents cannot be fetched early.
-- ============================================================

create extension if not exists "pgcrypto";

-- 1. User Profiles & Preferences
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text not null default 'Bestie',
  avatar_url text default '',
  favorite_color text default '#D96B8A',
  onboarding_completed boolean not null default false,
  preferences jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);
create policy "Users can insert own profile"
  on public.profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "Users can delete own profile"
  on public.profiles for delete using (auth.uid() = id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', split_part(coalesce(new.email, 'Bestie'), '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. General User-Owned Diary Records (entries, voice, museum, albums, soundtracks, dreams, habits, goals, scrapbooks, etc.)
create table if not exists public.diary_records (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  collection text not null,
  record_date text default '',
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, collection, id)
);

create index if not exists idx_diary_records_user_collection
  on public.diary_records (user_id, collection);

alter table public.diary_records enable row level security;

create policy "Users can read own diary records"
  on public.diary_records for select using (auth.uid() = user_id);
create policy "Users can insert own diary records"
  on public.diary_records for insert with check (auth.uid() = user_id);
create policy "Users can update own diary records"
  on public.diary_records for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can delete own diary records"
  on public.diary_records for delete using (auth.uid() = user_id);

-- 3. Backend-Locked Future Me Letters (Metadata vs Protected Content)
create table if not exists public.future_letters_meta (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  written_date date not null,
  open_date date not null,
  duration_preset text default 'custom',
  status text not null default 'sealed' check (status in ('draft', 'sealed', 'opened')),
  envelope_color text default '#FADADD',
  opened_at timestamptz,
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);

create table if not exists public.future_letters_content (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null default '',
  attachments jsonb not null default '[]'::jsonb,
  thought_then text default '',
  life_now text default '',
  primary key (user_id, id),
  foreign key (user_id, id) references public.future_letters_meta(user_id, id) on delete cascade
);

alter table public.future_letters_meta enable row level security;
alter table public.future_letters_content enable row level security;

create policy "Users manage own letter metadata"
  on public.future_letters_meta for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- CRITICAL BACKEND LOCK: Letter body & attachments CANNOT be selected while sealed before open_date!
create policy "Locked letter content enforced in PostgreSQL"
  on public.future_letters_content for select
  using (
    auth.uid() = user_id
    and exists (
      select 1 from public.future_letters_meta m
      where m.user_id = future_letters_content.user_id
        and m.id = future_letters_content.id
        and (m.status = 'draft' or m.open_date <= current_date)
    )
  );

create policy "Users insert own letter content"
  on public.future_letters_content for insert
  with check (auth.uid() = user_id);

create policy "Users update draft or unlocked letter content"
  on public.future_letters_content for update
  using (
    auth.uid() = user_id
    and exists (
      select 1 from public.future_letters_meta m
      where m.user_id = future_letters_content.user_id
        and m.id = future_letters_content.id
        and (m.status = 'draft' or m.open_date <= current_date)
    )
  );

-- 4. Backend-Locked Time Capsules (Metadata vs Protected Content)
create table if not exists public.time_capsules_meta (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text default '',
  creation_date date not null,
  unlock_date date not null,
  cover_color text default '#FCEBF0',
  cover_sticker text default 'bow',
  status text not null default 'sealed' check (status in ('draft', 'sealed', 'opened')),
  opened_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create table if not exists public.time_capsules_content (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  prediction text default '',
  attachments jsonb not null default '[]'::jsonb,
  reflection_after_opening text default '',
  primary key (user_id, id),
  foreign key (user_id, id) references public.time_capsules_meta(user_id, id) on delete cascade
);

alter table public.time_capsules_meta enable row level security;
alter table public.time_capsules_content enable row level security;

create policy "Users manage own capsule metadata"
  on public.time_capsules_meta for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- CRITICAL BACKEND LOCK: Capsule contents CANNOT be selected while sealed before unlock_date!
create policy "Locked capsule content enforced in PostgreSQL"
  on public.time_capsules_content for select
  using (
    auth.uid() = user_id
    and exists (
      select 1 from public.time_capsules_meta m
      where m.user_id = time_capsules_content.user_id
        and m.id = time_capsules_content.id
        and (m.status = 'draft' or m.unlock_date <= current_date)
    )
  );

create policy "Users insert own capsule content"
  on public.time_capsules_content for insert
  with check (auth.uid() = user_id);

create policy "Users update draft or unlocked capsule content"
  on public.time_capsules_content for update
  using (
    auth.uid() = user_id
    and exists (
      select 1 from public.time_capsules_meta m
      where m.user_id = time_capsules_content.user_id
        and m.id = time_capsules_content.id
        and (m.status = 'draft' or m.unlock_date <= current_date)
    )
  );

-- 5. Secure Self-Service Account Deletion RPC
create or replace function public.delete_own_account()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'Not authenticated';
  end if;
  delete from public.time_capsules_meta where user_id = uid;
  delete from public.future_letters_meta where user_id = uid;
  delete from public.diary_records where user_id = uid;
  delete from public.profiles where id = uid;
  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_own_account() from public;
grant execute on function public.delete_own_account() to authenticated;

-- 6. Private Storage Bucket with File Size & MIME Limits
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'diary-media',
  'diary-media',
  false,
  15728640, -- 15 MB limit
  array[
    'image/jpeg', 'image/png', 'image/webp', 'image/gif',
    'audio/webm', 'audio/mp4', 'audio/mpeg', 'audio/ogg', 'audio/wav',
    'video/mp4', 'video/webm'
  ]
)
on conflict (id) do update set
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Users can upload own media"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'diary-media' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Users can view own media"
  on storage.objects for select to authenticated
  using (bucket_id = 'diary-media' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Users can update own media"
  on storage.objects for update to authenticated
  using (bucket_id = 'diary-media' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Users can delete own media"
  on storage.objects for delete to authenticated
  using (bucket_id = 'diary-media' and (storage.foldername(name))[1] = auth.uid()::text);
