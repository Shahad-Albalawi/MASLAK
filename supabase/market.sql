-- «مسلك» real project market: companies post projects, students apply, companies answer.
-- Run after schema.sql (SQL Editor -> New query -> paste -> Run). Safe to run again.

create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid();
$$;
grant execute on function public.my_role() to authenticated;

-- ---------- projects ----------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references auth.users on delete cascade default auth.uid(),
  company_name text not null check (char_length(company_name) between 1 and 80),
  title text not null check (char_length(title) between 4 and 90),
  summary text not null check (char_length(summary) between 20 and 1500),
  deliverables text not null default '' check (char_length(deliverables) <= 1000),
  skills text[] not null default '{}' check (cardinality(skills) between 1 and 8),
  budget integer not null check (budget between 0 and 1000000),        -- SAR, for the whole project
  weeks integer not null check (weeks between 1 and 26),
  mode text not null default 'فردي' check (mode in ('فردي', 'فريق')),
  level text not null default 'مبتدئ' check (level in ('مبتدئ', 'متوسط', 'متقدم')),
  seats integer not null default 1 check (seats between 1 and 10),
  status text not null default 'open' check (status in ('open', 'closed')),
  created_at timestamptz not null default now()
);
alter table public.projects enable row level security;
drop policy if exists "projects: open ones are public" on public.projects;
create policy "projects: open ones are public" on public.projects for select using (status = 'open' or company_id = auth.uid());
drop policy if exists "projects: companies post" on public.projects;
create policy "projects: companies post" on public.projects for insert to authenticated
  with check (company_id = auth.uid() and public.my_role() = 'company');
drop policy if exists "projects: owner edits" on public.projects;
create policy "projects: owner edits" on public.projects for update using (company_id = auth.uid()) with check (company_id = auth.uid());
drop policy if exists "projects: owner deletes" on public.projects;
create policy "projects: owner deletes" on public.projects for delete using (company_id = auth.uid());

-- ---------- applications ----------
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects on delete cascade,
  student_id uuid not null references auth.users on delete cascade default auth.uid(),
  student_name text not null check (char_length(student_name) between 1 and 40),
  student_org text not null default '' check (char_length(student_org) <= 80),
  note text not null check (char_length(note) between 10 and 600),        -- why me, what I did before
  links text not null default '' check (char_length(links) <= 300),       -- portfolio / GitHub (optional)
  contact text not null default '' check (char_length(contact) <= 120),   -- shown to this company only
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  reply text not null default '' check (char_length(reply) <= 400),
  created_at timestamptz not null default now(),
  unique (project_id, student_id)
);
alter table public.applications enable row level security;

create or replace function public.owns_project(p uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.projects where id = p and company_id = auth.uid());
$$;
grant execute on function public.owns_project(uuid) to authenticated;

drop policy if exists "applications: student or project owner read" on public.applications;
create policy "applications: student or project owner read" on public.applications for select
  using (student_id = auth.uid() or public.owns_project(project_id));
drop policy if exists "applications: students apply to open projects" on public.applications;
create policy "applications: students apply to open projects" on public.applications for insert to authenticated
  with check (student_id = auth.uid() and status = 'pending' and reply = '' and public.my_role() = 'student'
    and exists (select 1 from public.projects p where p.id = project_id and p.status = 'open'));
drop policy if exists "applications: owner answers" on public.applications;
create policy "applications: owner answers" on public.applications for update
  using (public.owns_project(project_id)) with check (public.owns_project(project_id));
drop policy if exists "applications: student withdraws" on public.applications;
create policy "applications: student withdraws" on public.applications for delete using (student_id = auth.uid() and status = 'pending');

-- the company may only change the answer; the student's own words stay as she wrote them
create or replace function public.keep_application() returns trigger language plpgsql as $$
begin
  new.project_id := old.project_id; new.student_id := old.student_id; new.student_name := old.student_name;
  new.student_org := old.student_org; new.note := old.note; new.links := old.links; new.contact := old.contact;
  new.created_at := old.created_at;
  return new;
end $$;
drop trigger if exists applications_keep on public.applications;
create trigger applications_keep before update on public.applications for each row execute function public.keep_application();

-- ---------- API access ----------
grant select on public.projects to anon;
grant select, insert, update, delete on public.projects, public.applications to authenticated;
revoke all on public.applications from anon;

-- a student keeps seeing a project she applied to, even after the company closes it
create or replace function public.applied_to(p uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.applications where project_id = p and student_id = auth.uid());
$$;
grant execute on function public.applied_to(uuid) to authenticated;
drop policy if exists "projects: open ones are public" on public.projects;
create policy "projects: open ones are public" on public.projects for select
  using (status = 'open' or company_id = auth.uid() or public.applied_to(id));
