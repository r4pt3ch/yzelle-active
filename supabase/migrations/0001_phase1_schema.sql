-- =====================================================================
-- Yzelle Active — Migration 0001: Phase 1 schema and security
-- MOVE. TRAIN. BECOME.
--
-- Run once in Supabase: Dashboard → SQL Editor → New query → paste → Run.
-- Safe to read top to bottom: types, helpers, tables, security, view.
--
-- Conventions
--   * UUID primary keys, created_at / updated_at on every table.
--   * Personal rows carry user_id and are protected by Row Level Security.
--   * Every activity row stores the exact moment (timestamptz, UTC) AND the
--     user's calendar day (local_date) so streaks survive daylight saving.
--   * client_id (made on the phone) + a unique constraint = no duplicates.
--   * Distances in metres, weights in kilograms. The app converts for display.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Types
-- ---------------------------------------------------------------------
create type public.level as enum ('beginner', 'intermediate', 'advanced');
create type public.unit_system as enum ('metric', 'imperial');
create type public.theme_choice as enum ('light', 'dark', 'system');
create type public.habit_frequency as enum ('daily', 'weekly');
create type public.goal_status as enum ('active', 'paused', 'completed');
create type public.goal_metric as enum (
  'active_minutes_per_day', 'workouts_per_week', 'walking_distance', 'walking_steps',
  'training_days_per_week', 'habit_consistency', 'milestone', 'lifestyle'
);
create type public.plan_item_kind as enum ('workout', 'walk', 'stretch', 'rest', 'habit', 'lifestyle');
create type public.plan_item_status as enum ('planned', 'done', 'skipped');

-- ---------------------------------------------------------------------
-- 2. Helpers
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- 3. Accounts
-- ---------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 60),
  avatar_path text check (char_length(avatar_path) <= 300),
  fitness_level public.level,
  age_range text check (age_range in ('18-24', '25-34', '35-44', '45-54', '55-64', '65+', 'prefer_not')),
  units public.unit_system not null default 'metric',
  theme public.theme_choice not null default 'system',
  timezone text not null default 'Australia/Melbourne' check (char_length(timezone) <= 64),
  onboarding_completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_preferences (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  goals text[] not null default '{}',
  preferred_activities text[] not null default '{}',
  training_environment text check (training_environment in ('home', 'gym', 'outdoors', 'combination')),
  training_days smallint[] not null default '{}'
    check (training_days <@ array[1, 2, 3, 4, 5, 6, 7]::smallint[]),  -- 1 = Monday
  session_minutes smallint check (session_minutes between 5 and 180),
  equipment text[] not null default '{}',
  weekly_workout_target smallint check (weekly_workout_target between 0 and 14),
  daily_active_minutes_target smallint check (daily_active_minutes_target between 0 and 300),
  reminders jsonb not null default '{}'::jsonb,
  promotional_notifications boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.admin_roles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'admin' check (role in ('admin', 'editor')),
  created_at timestamptz not null default now()
);

-- Admin check used by security policies. Runs with owner rights so it can
-- read admin_roles without exposing that table.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admin_roles where user_id = auth.uid());
$$;

-- Create a profile and preferences row automatically for every new account.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, nullif(left(coalesce(new.raw_user_meta_data ->> 'display_name', ''), 60), ''));
  insert into public.user_preferences (user_id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- 4. Content (managed by admins in the Supabase table editor)
-- ---------------------------------------------------------------------
create table public.movement_activities (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null check (char_length(name) between 1 and 80),
  category text not null check (category in (
    'walking', 'stretching', 'mobility', 'low_impact', 'recovery', 'beginner', 'warm_up', 'cool_down', 'outdoor')),
  description text not null default '',
  duration_minutes smallint not null check (duration_minutes between 1 and 180),
  difficulty public.level not null default 'beginner',
  instructions text[] not null default '{}',
  equipment text[] not null default '{}',
  safety_notes text not null default '',
  image_path text,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.daily_challenges (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  title text not null check (char_length(title) between 1 and 80),
  summary text not null default '',
  instructions text[] not null default '{}',
  category text not null check (category in ('walk', 'steps', 'stretch', 'mobility', 'habit', 'outdoor', 'recovery')),
  difficulty public.level not null default 'beginner',
  target_value integer not null check (target_value > 0),
  target_unit text not null check (target_unit in ('minutes', 'steps', 'times')),
  points smallint not null default 10 check (points between 0 and 100),
  safety_notes text not null default '',
  movement_activity_id uuid references public.movement_activities (id) on delete set null,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.exercise_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.exercises (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null check (char_length(name) between 1 and 80),
  category_id uuid not null references public.exercise_categories (id) on delete restrict,
  muscle_groups text[] not null default '{}',
  equipment text[] not null default '{}',
  difficulty public.level not null default 'beginner',
  workout_types text[] not null default '{}',   -- e.g. {home,gym}
  instructions text[] not null default '{}',
  recommended_sets smallint check (recommended_sets between 1 and 10),
  recommended_reps text check (char_length(recommended_reps) <= 20),
  safety_notes text not null default '',
  media_path text,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index exercises_category_idx on public.exercises (category_id);

-- owner_id null = starter template for everyone; otherwise a user's saved routine.
create table public.workout_templates (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users (id) on delete cascade,
  source_template_id uuid references public.workout_templates (id) on delete set null,
  slug text unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null check (char_length(name) between 1 and 80),
  category text not null default 'full_body',
  description text not null default '',
  difficulty public.level not null default 'beginner',
  estimated_minutes smallint check (estimated_minutes between 5 and 180),
  environment text check (environment in ('home', 'gym', 'outdoors', 'any')),
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index workout_templates_owner_idx on public.workout_templates (owner_id);

create table public.workout_template_exercises (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references public.workout_templates (id) on delete cascade,
  exercise_id uuid not null references public.exercises (id) on delete restrict,
  position smallint not null check (position >= 0),
  sets smallint not null default 3 check (sets between 1 and 10),
  reps text not null default '10' check (char_length(reps) <= 20),
  rest_seconds smallint not null default 60 check (rest_seconds between 0 and 600),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (template_id, position)
);

create table public.achievements (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[a-z0-9_]+$'),
  name text not null,
  description text not null default '',
  how_to_earn text not null default '',
  icon_path text,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.inspiration_messages (
  id uuid primary key default gen_random_uuid(),
  body text not null check (char_length(body) between 1 and 280),
  category text not null check (category in (
    'movement', 'strength', 'discipline', 'consistency', 'confidence', 'growth', 'wellness')),
  publish_on date not null,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index inspiration_messages_publish_idx on public.inspiration_messages (publish_on desc);

-- ---------------------------------------------------------------------
-- 5. Personal activity
-- ---------------------------------------------------------------------
create table public.walk_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  client_id uuid not null,
  started_at timestamptz not null,
  local_date date not null,
  duration_minutes smallint not null check (duration_minutes between 1 and 1440),
  distance_m integer check (distance_m between 0 and 200000),
  steps integer check (steps between 0 and 200000),
  notes text check (char_length(notes) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, client_id)
);
create index walk_records_user_date_idx on public.walk_records (user_id, local_date desc);

create table public.movement_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  client_id uuid not null,
  activity_id uuid references public.movement_activities (id) on delete set null,
  challenge_id uuid references public.daily_challenges (id) on delete set null,
  title text not null check (char_length(title) between 1 and 80),
  completed_at timestamptz not null,
  local_date date not null,
  duration_seconds integer not null check (duration_seconds between 1 and 86400),
  notes text check (char_length(notes) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, client_id)
);
create index movement_sessions_user_date_idx on public.movement_sessions (user_id, local_date desc);

create table public.challenge_completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  client_id uuid not null,
  challenge_id uuid not null references public.daily_challenges (id) on delete cascade,
  local_date date not null,
  completed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, challenge_id, local_date),   -- once per challenge per day
  unique (user_id, client_id)
);
create index challenge_completions_user_date_idx on public.challenge_completions (user_id, local_date desc);

create table public.workouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  client_id uuid not null,
  template_id uuid references public.workout_templates (id) on delete set null,
  name text not null check (char_length(name) between 1 and 80),
  category text not null default 'full_body',
  started_at timestamptz not null,
  local_date date not null,
  duration_minutes smallint check (duration_minutes between 1 and 600),
  notes text check (char_length(notes) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, client_id)
);
create index workouts_user_date_idx on public.workouts (user_id, local_date desc);

create table public.workout_sets (
  id uuid primary key default gen_random_uuid(),
  workout_id uuid not null references public.workouts (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  exercise_id uuid not null references public.exercises (id) on delete restrict,
  exercise_position smallint not null check (exercise_position >= 0),
  set_number smallint not null check (set_number between 1 and 50),
  reps smallint check (reps between 0 and 1000),
  weight_kg numeric(6, 2) check (weight_kg between 0 and 1000),
  distance_m integer check (distance_m between 0 and 200000),
  duration_seconds integer check (duration_seconds between 0 and 86400),
  rest_seconds smallint check (rest_seconds between 0 and 1800),
  completed boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workout_id, exercise_position, set_number)
);
create index workout_sets_workout_idx on public.workout_sets (workout_id);
create index workout_sets_user_exercise_idx on public.workout_sets (user_id, exercise_id);

-- ---------------------------------------------------------------------
-- 6. Habits, goals, weekly plan
-- ---------------------------------------------------------------------
create table public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  category text not null default 'custom' check (category in ('movement', 'wellness', 'lifestyle', 'custom')),
  frequency public.habit_frequency not null default 'daily',
  target_per_week smallint not null default 7 check (target_per_week between 1 and 7),
  preferred_time time,
  reminder_enabled boolean not null default false,
  sort_order integer not null default 0,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index habits_user_idx on public.habits (user_id) where archived_at is null;

create table public.habit_completions (
  id uuid primary key default gen_random_uuid(),
  habit_id uuid not null references public.habits (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  local_date date not null,
  completed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (habit_id, local_date)   -- one tick per habit per day
);
create index habit_completions_user_date_idx on public.habit_completions (user_id, local_date desc);

create table public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 80),
  description text check (char_length(description) <= 500),
  metric public.goal_metric not null,
  target_value numeric(10, 2) check (target_value > 0),
  start_date date not null default current_date,
  target_date date,
  status public.goal_status not null default 'active',
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (target_date is null or target_date >= start_date)
);
create index goals_user_status_idx on public.goals (user_id, status);

create table public.weekly_plan_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  plan_date date not null,
  kind public.plan_item_kind not null,
  title text not null check (char_length(title) between 1 and 80),
  notes text check (char_length(notes) <= 500),
  duration_minutes smallint check (duration_minutes between 1 and 600),
  template_id uuid references public.workout_templates (id) on delete set null,
  habit_id uuid references public.habits (id) on delete set null,
  repeat_weekly boolean not null default false,
  status public.plan_item_status not null default 'planned',
  completed_at timestamptz,
  position smallint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index weekly_plan_items_user_date_idx on public.weekly_plan_items (user_id, plan_date);

-- ---------------------------------------------------------------------
-- 7. Achievements earned (written only by the database, Step 8)
-- ---------------------------------------------------------------------
create table public.user_achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  achievement_id uuid not null references public.achievements (id) on delete cascade,
  earned_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, achievement_id)   -- each badge once
);

-- ---------------------------------------------------------------------
-- 8. updated_at triggers
-- ---------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    'profiles', 'user_preferences', 'movement_activities', 'daily_challenges', 'exercise_categories',
    'exercises', 'workout_templates', 'workout_template_exercises', 'achievements', 'inspiration_messages',
    'walk_records', 'movement_sessions', 'challenge_completions', 'workouts', 'workout_sets', 'habits',
    'habit_completions', 'goals', 'weekly_plan_items', 'user_achievements'
  ] loop
    execute format(
      'create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
  end loop;
end;
$$;

-- ---------------------------------------------------------------------
-- 9. Row Level Security
-- ---------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.user_preferences enable row level security;
alter table public.admin_roles enable row level security;
alter table public.movement_activities enable row level security;
alter table public.daily_challenges enable row level security;
alter table public.exercise_categories enable row level security;
alter table public.exercises enable row level security;
alter table public.workout_templates enable row level security;
alter table public.workout_template_exercises enable row level security;
alter table public.achievements enable row level security;
alter table public.inspiration_messages enable row level security;
alter table public.walk_records enable row level security;
alter table public.movement_sessions enable row level security;
alter table public.challenge_completions enable row level security;
alter table public.workouts enable row level security;
alter table public.workout_sets enable row level security;
alter table public.habits enable row level security;
alter table public.habit_completions enable row level security;
alter table public.goals enable row level security;
alter table public.weekly_plan_items enable row level security;
alter table public.user_achievements enable row level security;

-- Profiles: read and update your own. Rows are created by handle_new_user().
create policy "profiles: read own" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "profiles: update own" on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "preferences: read own" on public.user_preferences
  for select to authenticated using (user_id = (select auth.uid()));
create policy "preferences: update own" on public.user_preferences
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Admin roles: you may see whether you are an admin. Roles are granted in the dashboard only.
create policy "admin_roles: read own" on public.admin_roles
  for select to authenticated using (user_id = (select auth.uid()));

-- Content: everyone reads published rows; admins read and write everything.
do $$
declare t text;
begin
  foreach t in array array[
    'movement_activities', 'daily_challenges', 'exercise_categories', 'exercises', 'achievements', 'inspiration_messages'
  ] loop
    execute format(
      'create policy "%1$s: read published" on public.%1$I for select to anon, authenticated using (is_published or public.is_admin())', t);
    execute format(
      'create policy "%1$s: admins write" on public.%1$I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end;
$$;

-- Workout templates: starter templates are public; saved routines belong to their owner.
create policy "workout_templates: read starter or own" on public.workout_templates
  for select to anon, authenticated
  using ((owner_id is null and is_published) or owner_id = (select auth.uid()) or public.is_admin());
create policy "workout_templates: insert own" on public.workout_templates
  for insert to authenticated with check (owner_id = (select auth.uid()) or (owner_id is null and public.is_admin()));
create policy "workout_templates: update own" on public.workout_templates
  for update to authenticated
  using (owner_id = (select auth.uid()) or (owner_id is null and public.is_admin()))
  with check (owner_id = (select auth.uid()) or (owner_id is null and public.is_admin()));
create policy "workout_templates: delete own" on public.workout_templates
  for delete to authenticated using (owner_id = (select auth.uid()) or (owner_id is null and public.is_admin()));

create policy "template_exercises: read with template" on public.workout_template_exercises
  for select to anon, authenticated
  using (exists (select 1 from public.workout_templates t where t.id = template_id));  -- template RLS applies
create policy "template_exercises: write own template" on public.workout_template_exercises
  for all to authenticated
  using (exists (select 1 from public.workout_templates t where t.id = template_id
                 and (t.owner_id = (select auth.uid()) or (t.owner_id is null and public.is_admin()))))
  with check (exists (select 1 from public.workout_templates t where t.id = template_id
                 and (t.owner_id = (select auth.uid()) or (t.owner_id is null and public.is_admin()))));

-- Personal tables: each person sees and changes only their own rows.
do $$
declare t text;
begin
  foreach t in array array[
    'walk_records', 'movement_sessions', 'challenge_completions', 'workouts', 'habits', 'goals', 'weekly_plan_items'
  ] loop
    execute format(
      'create policy "%1$s: own rows" on public.%1$I for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t);
  end loop;
end;
$$;

-- Child rows must also point at a parent the user owns.
create policy "workout_sets: own rows" on public.workout_sets
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid())
    and exists (select 1 from public.workouts w where w.id = workout_id and w.user_id = (select auth.uid())));

create policy "habit_completions: own rows" on public.habit_completions
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid())
    and exists (select 1 from public.habits h where h.id = habit_id and h.user_id = (select auth.uid())));

-- Earned badges: read your own. No insert/update/delete from the app at all.
create policy "user_achievements: read own" on public.user_achievements
  for select to authenticated using (user_id = (select auth.uid()));
revoke insert, update, delete on public.user_achievements from anon, authenticated;
revoke insert, update, delete on public.admin_roles from anon, authenticated;
revoke insert, delete on public.profiles from anon, authenticated;
revoke insert, delete on public.user_preferences from anon, authenticated;

-- ---------------------------------------------------------------------
-- 10. Daily summary view (totals calculated from real records only)
-- security_invoker = the reader's own RLS applies, so people only see their own days.
-- ---------------------------------------------------------------------
create view public.daily_summaries
with (security_invoker = true) as
select user_id,
       local_date,
       sum(active_minutes)::integer as active_minutes,
       sum(walk_distance_m)::integer as walk_distance_m,
       sum(walk_count)::integer as walks,
       sum(workout_count)::integer as workouts
from (
  select user_id, local_date, duration_minutes as active_minutes, coalesce(distance_m, 0) as walk_distance_m,
         1 as walk_count, 0 as workout_count
  from public.walk_records
  union all
  select user_id, local_date, ceil(duration_seconds / 60.0)::integer, 0, 0, 0
  from public.movement_sessions
  union all
  select user_id, local_date, coalesce(duration_minutes, 0), 0, 0, 1
  from public.workouts
) as activity
group by user_id, local_date;

grant select on public.daily_summaries to authenticated;
