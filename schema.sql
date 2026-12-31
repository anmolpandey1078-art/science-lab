-- Run this complete script in the Supabase SQL editor.
create table if not exists public.resources (
 id uuid primary key,
 owner_id uuid references auth.users(id) on delete cascade,
 file_name text not null,
 storage_path text not null unique,
 chapter text not null default '',
 subject text not null default 'Other',
 source_text text,
 status text not null default 'uploaded' check(status in ('uploaded','processing','needs_review','verified','failed')),
 created_at timestamptz not null default now()
);
alter table public.resources add column if not exists owner_id uuid references auth.users(id) on delete cascade;
alter table public.resources add column if not exists source_text text;
alter table public.resources add column if not exists subject text not null default 'Other';
create table if not exists public.questions (
 id uuid primary key default gen_random_uuid(),
 resource_id uuid not null references public.resources(id) on delete cascade,
 source_page integer,
 exact_text text not null,
 question_type text,
 marks integer,
 answer_key text,
 rubric jsonb,
 extraction_status text not null default 'needs_review' check(extraction_status in ('needs_review','verified','rejected')),
 created_at timestamptz not null default now()
);
alter table public.resources enable row level security;
alter table public.questions enable row level security;
drop policy if exists "prototype resources access" on public.resources;
drop policy if exists "prototype questions access" on public.questions;
drop policy if exists "owners manage own resources" on public.resources;
drop policy if exists "owners manage own questions" on public.questions;
create policy "owners manage own resources" on public.resources for all
using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create policy "owners manage own questions" on public.questions for all
using (exists(select 1 from public.resources r where r.id=questions.resource_id and r.owner_id=auth.uid()))
with check (exists(select 1 from public.resources r where r.id=questions.resource_id and r.owner_id=auth.uid()));
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('science-resources','science-resources',false,26214400,array['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict(id) do update set public=false,allowed_mime_types=excluded.allowed_mime_types,file_size_limit=excluded.file_size_limit;
drop policy if exists "prototype storage access" on storage.objects;
drop policy if exists "owners manage own study files" on storage.objects;
create policy "owners manage own study files" on storage.objects for all
using (bucket_id='science-resources' and (storage.foldername(name))[1]=auth.uid()::text)
with check (bucket_id='science-resources' and (storage.foldername(name))[1]=auth.uid()::text);


-- Account-synced evaluated attempts and revision history.
create table if not exists public.test_attempts (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id) on delete cascade,
 question_count integer not null check(question_count >= 0),
 answered_count integer not null check(answered_count >= 0 and answered_count <= question_count),
 results jsonb not null default '[]'::jsonb,
 created_at timestamptz not null default now()
);
alter table public.test_attempts enable row level security;
drop policy if exists "owners manage own test attempts" on public.test_attempts;
create policy "owners manage own test attempts" on public.test_attempts for all
using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create index if not exists test_attempts_owner_created_idx on public.test_attempts(owner_id,created_at desc);
