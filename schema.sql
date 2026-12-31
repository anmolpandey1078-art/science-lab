-- Shared public Study Lab schema. Anyone with the website link can read and change the library.
create table if not exists public.resources (
 id uuid primary key,
 owner_id uuid,
 file_name text not null,
 storage_path text not null unique,
 chapter text not null default '',
 subject text not null default 'Other',
 source_text text,
 status text not null default 'uploaded' check(status in ('uploaded','processing','needs_review','verified','failed')),
 created_at timestamptz not null default now()
);
alter table public.resources add column if not exists owner_id uuid;
alter table public.resources alter column owner_id drop not null;
alter table public.resources drop constraint if exists resources_owner_id_fkey;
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
create table if not exists public.test_attempts (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid,
 question_count integer not null check(question_count >= 0),
 answered_count integer not null check(answered_count >= 0 and answered_count <= question_count),
 results jsonb not null default '[]'::jsonb,
 created_at timestamptz not null default now()
);
alter table public.test_attempts alter column owner_id drop not null;
alter table public.test_attempts drop constraint if exists test_attempts_owner_id_fkey;

alter table public.resources enable row level security;
alter table public.questions enable row level security;
alter table public.test_attempts enable row level security;
drop policy if exists "owners manage own resources" on public.resources;
drop policy if exists "owners manage own questions" on public.questions;
drop policy if exists "owners manage own test attempts" on public.test_attempts;
drop policy if exists "public shared resources" on public.resources;
drop policy if exists "public shared questions" on public.questions;
drop policy if exists "public shared test attempts" on public.test_attempts;
create policy "public shared resources" on public.resources for all to anon, authenticated using (true) with check (true);
create policy "public shared questions" on public.questions for all to anon, authenticated using (true) with check (true);
create policy "public shared test attempts" on public.test_attempts for all to anon, authenticated using (true) with check (true);

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('science-resources','science-resources',true,26214400,array['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict(id) do update set public=true,allowed_mime_types=excluded.allowed_mime_types,file_size_limit=excluded.file_size_limit;
drop policy if exists "owners manage own study files" on storage.objects;
drop policy if exists "public shared study files" on storage.objects;
create policy "public shared study files" on storage.objects for all to anon, authenticated
using (bucket_id='science-resources') with check (bucket_id='science-resources');

grant select, insert, update, delete on public.resources to anon, authenticated;
grant select, insert, update, delete on public.questions to anon, authenticated;
grant select, insert, update, delete on public.test_attempts to anon, authenticated;
create index if not exists test_attempts_created_idx on public.test_attempts(created_at desc);
