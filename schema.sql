-- Run in the Supabase SQL editor.
create table if not exists public.resources (
 id uuid primary key,
 file_name text not null,
 storage_path text not null unique,
 chapter text not null default '',
 subject text not null default 'Other',
 source_text text,
 status text not null default 'uploaded' check(status in ('uploaded','processing','needs_review','verified','failed')),
 created_at timestamptz not null default now()
);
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
-- Single-user prototype only. Replace these policies with owner-scoped Auth policies before public use.
create policy "prototype resources access" on public.resources for all using(true) with check(true);
create policy "prototype questions access" on public.questions for all using(true) with check(true);
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('science-resources','science-resources',false,26214400,array['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict(id) do update set allowed_mime_types=excluded.allowed_mime_types,file_size_limit=excluded.file_size_limit;

-- Prototype-only storage access. Replace with owner-scoped policies before public deployment.
drop policy if exists "prototype storage access" on storage.objects;
create policy "prototype storage access" on storage.objects for all
using (bucket_id = 'science-resources')
with check (bucket_id = 'science-resources');
