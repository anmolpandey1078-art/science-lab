-- Run in the Supabase SQL editor.\nalter table public.resources add column if not exists source_text text;
create table if not exists public.resources (
  id uuid primary key,
  file_name text not null,
  storage_path text not null unique,
  chapter text not null default 'Not assigned',
  status text not null default 'uploaded'
    check (status in ('uploaded','processing','needs_review','verified','failed')),
  created_at timestamptz not null default now()
);

create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  resource_id uuid not null references public.resources(id) on delete cascade,
  source_page integer,
  exact_text text not null,
  question_type text,
  marks integer,
  answer_key text,
  rubric jsonb,
  extraction_status text not null default 'needs_review'
    check (extraction_status in ('needs_review','verified','rejected')),
  created_at timestamptz not null default now()
);

alter table public.resources enable row level security;
alter table public.questions enable row level security;

-- Prototype note: these permissive policies are for a single-user private project
-- only when the Supabase project itself is not exposed to other users.
-- Before public deployment, add Supabase Auth and owner_id policies.
create policy "prototype resources access" on public.resources for all using (true) with check (true);
create policy "prototype questions access" on public.questions for all using (true) with check (true);

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('science-resources','science-resources',false,26214400,array['application/pdf'])
on conflict (id) do nothing;

-- Storage policies are intentionally not opened publicly. Configure authenticated
-- owner-based policies before enabling multi-user deployment.
