-- «مسلك» MASLAK database. Run once in Supabase: SQL Editor -> New query -> paste -> Run.
-- The project market (projects, applications) is in market.sql: run it after this file.
-- Every table has Row Level Security: the browser only uses the public (anon) key, and these rules
-- decide what each signed-in person may read or write. No video or image is ever stored.

-- ---------- accounts ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null default '' check (char_length(name) <= 40),
  role text not null default 'student' check (role in ('student', 'company', 'supervisor')),
  org text not null default '' check (char_length(org) <= 80),        -- university or company name
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

-- a profile row is created with every new account; role comes from sign-up (student or company only)
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name, role, org)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data->>'name', ''), 40),
    case when new.raw_user_meta_data->>'role' = 'company' then 'company' else 'student' end,
    left(coalesce(new.raw_user_meta_data->>'org', ''), 80)
  );
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_supervisor() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'supervisor');
$$;

drop policy if exists "own profile: read" on public.profiles;
create policy "own profile: read" on public.profiles for select using (id = auth.uid() or public.is_supervisor());
drop policy if exists "own profile: edit" on public.profiles;
create policy "own profile: edit" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
-- nobody can change their own role from the site (a supervisor is set by the owner in the SQL editor)
create or replace function public.keep_role() returns trigger language plpgsql as $$
begin
  if new.role <> old.role and auth.uid() is not null then new.role := old.role; end if;
  return new;
end $$;
drop trigger if exists profiles_keep_role on public.profiles;
create trigger profiles_keep_role before update on public.profiles for each row execute function public.keep_role();

-- ---------- the student's own data (progress, sessions, travel...), synced between devices ----------
create table if not exists public.user_data (
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  key text not null check (key like 'maslak-%' and char_length(key) <= 60),
  value jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, key),
  check (pg_column_size(value) < 500000)
);
alter table public.user_data enable row level security;
drop policy if exists "own data" on public.user_data;
create policy "own data" on public.user_data for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------- academic matching ----------
-- the card other students see: only what the student chose to share
create table if not exists public.match_cards (
  user_id uuid primary key references auth.users on delete cascade default auth.uid(),
  name text not null check (char_length(name) between 1 and 40),
  university text not null default '' check (char_length(university) <= 80),
  major text not null default '' check (char_length(major) <= 60),
  country text not null default '' check (char_length(country) <= 40),
  subjects text[] not null default '{}' check (cardinality(subjects) <= 12),
  times text[] not null default '{}' check (cardinality(times) <= 4),     -- morning / afternoon / evening / night
  langs text[] not null default '{}' check (cardinality(langs) <= 4),
  goal text not null default '' check (char_length(goal) <= 140),
  visible boolean not null default true,
  updated_at timestamptz not null default now()
);
alter table public.match_cards enable row level security;
drop policy if exists "cards: read visible" on public.match_cards;
create policy "cards: read visible" on public.match_cards for select to authenticated using (visible or user_id = auth.uid());
drop policy if exists "cards: own write" on public.match_cards;
create policy "cards: own write" on public.match_cards for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create table if not exists public.match_requests (
  id uuid primary key default gen_random_uuid(),
  from_id uuid not null references auth.users on delete cascade default auth.uid(),
  to_id uuid not null references auth.users on delete cascade,
  message text not null default '' check (char_length(message) <= 200),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  room_code text check (room_code ~ '^[A-Z2-9]{6}$'),
  created_at timestamptz not null default now(),
  check (from_id <> to_id),
  unique (from_id, to_id)
);
alter table public.match_requests enable row level security;
drop policy if exists "requests: both sides read" on public.match_requests;
create policy "requests: both sides read" on public.match_requests for select using (auth.uid() in (from_id, to_id));
drop policy if exists "requests: send" on public.match_requests;
create policy "requests: send" on public.match_requests for insert with check (from_id = auth.uid() and status = 'pending' and room_code is null);
drop policy if exists "requests: receiver answers" on public.match_requests;
create policy "requests: receiver answers" on public.match_requests for update using (to_id = auth.uid())
  with check (to_id = auth.uid());
drop policy if exists "requests: either side removes" on public.match_requests;
create policy "requests: either side removes" on public.match_requests for delete using (auth.uid() in (from_id, to_id));

-- ---------- evaluation recordings of the study room (numbers only) ----------
create table if not exists public.eval_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  created_at timestamptz not null default now(),
  condition text not null default '' check (char_length(condition) <= 60),  -- e.g. "dim light, glasses"
  device text not null default '' check (char_length(device) <= 120),
  minutes real not null,
  report jsonb not null,
  csv text not null check (char_length(csv) < 8000000)
);
alter table public.eval_runs enable row level security;
drop policy if exists "eval: own or supervisor read" on public.eval_runs;
create policy "eval: own or supervisor read" on public.eval_runs for select using (user_id = auth.uid() or public.is_supervisor());
drop policy if exists "eval: own insert" on public.eval_runs;
create policy "eval: own insert" on public.eval_runs for insert with check (user_id = auth.uid());
drop policy if exists "eval: own delete" on public.eval_runs;
create policy "eval: own delete" on public.eval_runs for delete using (user_id = auth.uid());

-- ---------- API access (Row Level Security above still decides which rows) ----------
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.profiles, public.user_data, public.match_cards,
  public.match_requests, public.eval_runs to authenticated;
revoke all on public.profiles, public.user_data, public.match_cards, public.match_requests, public.eval_runs from anon;
grant execute on function public.is_supervisor() to authenticated;

-- To make someone a supervisor (e.g. Eng. Murad), after they sign up, run once with their email:
--   update public.profiles set role = 'supervisor' where id = (select id from auth.users where email = 'their@email');
