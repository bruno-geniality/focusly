-- Focusly core schema: profiles, tasks, daily planning, focus sessions, distractions.
--
-- Ownership model: every user-owned row carries user_id. Child rows reference
-- their parent through composite foreign keys on (id, user_id), so the database
-- itself rejects a child that points at another user's parent row.

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type public.context_type as enum ('student', 'professional', 'both', 'other');
create type public.task_status as enum ('inbox', 'todo', 'in_progress', 'completed', 'archived');
create type public.task_priority as enum ('low', 'medium', 'high');
create type public.focus_session_type as enum ('focus', 'short_break', 'long_break');
create type public.focus_session_status as enum ('running', 'paused', 'completed', 'cancelled');

-- ---------------------------------------------------------------------------
-- Shared trigger: keep updated_at current
-- ---------------------------------------------------------------------------
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 80),
  locale text not null default 'pt-BR' check (locale in ('pt-BR', 'en')),
  theme text not null default 'light' check (theme in ('light', 'dark', 'system')),
  timezone text not null default 'UTC' check (char_length(timezone) between 1 and 64),
  context_type public.context_type,

  -- Onboarding: the step to resume at, and completion time.
  onboarding_step smallint not null default 1 check (onboarding_step between 1 and 4),
  onboarding_completed_at timestamptz,

  -- Availability. Weekdays use 0 = Sunday ... 6 = Saturday. Null = not provided.
  available_weekdays smallint[] check (
    available_weekdays is null
    or (available_weekdays <@ array[0,1,2,3,4,5,6]::smallint[])
  ),
  day_start_time time,
  day_end_time time,

  -- Focus cycle preferences.
  focus_minutes smallint not null default 25 check (focus_minutes between 1 and 180),
  short_break_minutes smallint not null default 5 check (short_break_minutes between 1 and 60),
  long_break_minutes smallint not null default 15 check (long_break_minutes between 1 and 90),
  long_break_interval smallint not null default 4 check (long_break_interval between 1 and 12),

  productivity_goals text[] not null default '{}' check (
    productivity_goals <@ array[
      'concentration', 'organization', 'procrastination', 'estimation', 'routine'
    ]::text[]
  ),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint profiles_day_window check (
    day_start_time is null or day_end_time is null or day_start_time < day_end_time
  )
);

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- Create a profile for every new auth user. Locale comes from sign-up metadata
-- when it is valid; anything else falls back to the default.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_locale text := new.raw_user_meta_data ->> 'locale';
begin
  insert into public.profiles (id, locale)
  values (
    new.id,
    case when requested_locale in ('pt-BR', 'en') then requested_locale else 'pt-BR' end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Backfill profiles for users that existed before this migration.
insert into public.profiles (id)
select id from auth.users
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- tasks
-- ---------------------------------------------------------------------------
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 200),
  description text check (char_length(description) <= 5000),
  status public.task_status not null default 'inbox',
  priority public.task_priority,
  category text check (char_length(category) between 1 and 50),
  due_date date,
  planned_date date,
  estimated_minutes integer check (estimated_minutes between 1 and 1440),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint tasks_id_user_unique unique (id, user_id),
  constraint tasks_completed_at_matches_status check (
    (status = 'completed') = (completed_at is not null)
    or (status = 'archived')
  )
);

create index tasks_user_status_idx on public.tasks (user_id, status);
create index tasks_user_planned_date_idx on public.tasks (user_id, planned_date);
create index tasks_user_due_date_idx on public.tasks (user_id, due_date);

-- Server-side completion timestamp: set when a task becomes completed, cleared
-- when it leaves that state (archived tasks keep whatever they had).
create function public.tasks_sync_completed_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'completed' then
    if tg_op = 'INSERT' or old.status is distinct from 'completed' then
      new.completed_at = now();
    else
      new.completed_at = old.completed_at; -- not client-editable
    end if;
  elsif new.status = 'archived' then
    new.completed_at = case when tg_op = 'UPDATE' then old.completed_at end;
  else
    new.completed_at = null;
  end if;
  return new;
end;
$$;

create trigger tasks_sync_completed_at
before insert or update on public.tasks
for each row execute function public.tasks_sync_completed_at();

create trigger tasks_set_updated_at
before update on public.tasks
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- daily_plans and daily_priorities
-- ---------------------------------------------------------------------------
create table public.daily_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  plan_date date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint daily_plans_one_per_day unique (user_id, plan_date),
  constraint daily_plans_id_user_unique unique (id, user_id)
);

create trigger daily_plans_set_updated_at
before update on public.daily_plans
for each row execute function public.set_updated_at();

-- user_id is denormalised here so composite foreign keys can guarantee that the
-- plan and the task belong to the same user as the priority row.
create table public.daily_priorities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  daily_plan_id uuid not null,
  task_id uuid not null,
  position smallint not null check (position between 1 and 3),
  created_at timestamptz not null default now(),

  constraint daily_priorities_plan_fk foreign key (daily_plan_id, user_id)
    references public.daily_plans (id, user_id) on delete cascade,
  constraint daily_priorities_task_fk foreign key (task_id, user_id)
    references public.tasks (id, user_id) on delete cascade,
  -- Positions 1-3 that are unique per plan cap each plan at three priorities.
  constraint daily_priorities_position_unique unique (daily_plan_id, position)
    deferrable initially immediate,
  constraint daily_priorities_task_unique unique (daily_plan_id, task_id)
);

create index daily_priorities_task_idx on public.daily_priorities (task_id, user_id);

-- ---------------------------------------------------------------------------
-- focus_sessions
-- ---------------------------------------------------------------------------
create table public.focus_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  task_id uuid,
  session_type public.focus_session_type not null default 'focus',
  status public.focus_session_status not null default 'running',
  started_at timestamptz not null default now(),
  current_segment_started_at timestamptz,
  paused_at timestamptz,
  accumulated_seconds integer not null default 0 check (accumulated_seconds >= 0),
  target_seconds integer not null check (target_seconds between 60 and 10800),
  actual_seconds integer check (actual_seconds >= 0),
  ended_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint focus_sessions_id_user_unique unique (id, user_id),
  constraint focus_sessions_task_fk foreign key (task_id, user_id)
    references public.tasks (id, user_id) on delete set null (task_id),

  -- State-shape invariants for each status.
  constraint focus_sessions_state_shape check (
    case status
      when 'running' then current_segment_started_at is not null and paused_at is null
        and ended_at is null
      when 'paused' then current_segment_started_at is null and paused_at is not null
        and ended_at is null
      else ended_at is not null and current_segment_started_at is null
        and actual_seconds is not null
    end
  )
);

-- At most one running or paused session per user.
create unique index focus_sessions_one_active_per_user
  on public.focus_sessions (user_id)
  where status in ('running', 'paused');

create index focus_sessions_user_started_idx on public.focus_sessions (user_id, started_at desc);
create index focus_sessions_task_idx on public.focus_sessions (task_id, user_id);

create trigger focus_sessions_set_updated_at
before update on public.focus_sessions
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- distractions
-- ---------------------------------------------------------------------------
create table public.distractions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  focus_session_id uuid not null,
  note text not null check (char_length(btrim(note)) between 1 and 500),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,

  constraint distractions_session_fk foreign key (focus_session_id, user_id)
    references public.focus_sessions (id, user_id) on delete cascade
);

create index distractions_session_idx on public.distractions (focus_session_id, user_id);
create index distractions_user_created_idx on public.distractions (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Privileges. Anonymous visitors get nothing. Authenticated users get only the
-- operations listed here, further restricted row-by-row by RLS below.
-- ---------------------------------------------------------------------------
revoke all on public.profiles, public.tasks, public.daily_plans, public.daily_priorities,
  public.focus_sessions, public.distractions from anon, authenticated;

grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.tasks to authenticated;
grant select, insert, update, delete on public.daily_plans to authenticated;
grant select, insert, update, delete on public.daily_priorities to authenticated;
-- Focus sessions change state only through server functions (added with Focus
-- Mode), so clients can read them but never write them directly.
grant select on public.focus_sessions to authenticated;
grant select, insert, update, delete on public.distractions to authenticated;

-- Profile id and creation time are never client-editable.
revoke update on public.profiles from authenticated;
grant update (
  display_name, locale, theme, timezone, context_type, onboarding_step,
  onboarding_completed_at, available_weekdays, day_start_time, day_end_time,
  focus_minutes, short_break_minutes, long_break_minutes, long_break_interval,
  productivity_goals
) on public.profiles to authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.tasks enable row level security;
alter table public.daily_plans enable row level security;
alter table public.daily_priorities enable row level security;
alter table public.focus_sessions enable row level security;
alter table public.distractions enable row level security;

create policy "profiles: read own" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "profiles: update own" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "tasks: read own" on public.tasks
  for select to authenticated using (user_id = (select auth.uid()));
create policy "tasks: insert own" on public.tasks
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "tasks: update own" on public.tasks
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "tasks: delete own" on public.tasks
  for delete to authenticated using (user_id = (select auth.uid()));

create policy "daily_plans: read own" on public.daily_plans
  for select to authenticated using (user_id = (select auth.uid()));
create policy "daily_plans: insert own" on public.daily_plans
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "daily_plans: update own" on public.daily_plans
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "daily_plans: delete own" on public.daily_plans
  for delete to authenticated using (user_id = (select auth.uid()));

create policy "daily_priorities: read own" on public.daily_priorities
  for select to authenticated using (user_id = (select auth.uid()));
create policy "daily_priorities: insert own" on public.daily_priorities
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "daily_priorities: update own" on public.daily_priorities
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "daily_priorities: delete own" on public.daily_priorities
  for delete to authenticated using (user_id = (select auth.uid()));

create policy "focus_sessions: read own" on public.focus_sessions
  for select to authenticated using (user_id = (select auth.uid()));

create policy "distractions: read own" on public.distractions
  for select to authenticated using (user_id = (select auth.uid()));
create policy "distractions: insert own" on public.distractions
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "distractions: update own" on public.distractions
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "distractions: delete own" on public.distractions
  for delete to authenticated using (user_id = (select auth.uid()));

-- Distraction notes are immutable once written; only reviewed_at may change.
revoke update on public.distractions from authenticated;
grant update (reviewed_at) on public.distractions to authenticated;
