-- =====================================================================
-- Yzelle Active — Security check for migration 0001
-- Paste into Supabase → SQL Editor and press Run.
-- It creates two temporary test users, tries to break the rules,
-- then deletes the test users. Expected final message:
--   "All security checks passed"
-- Any failure stops with a message saying which rule failed.
-- =====================================================================
do $$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  a_workout uuid;
  b_walk uuid;
  n integer;
  badge uuid;
begin
  -- Two test accounts (profiles are created automatically by the trigger)
  insert into auth.users (id, email, raw_user_meta_data) values
    (a, 'rls-test-a@example.com', '{"display_name":"Tester A"}'),
    (b, 'rls-test-b@example.com', '{"display_name":"Tester B"}');

  select count(*) into n from public.profiles where id in (a, b);
  if n <> 2 then raise exception 'FAIL: profiles were not created for new users'; end if;
  select count(*) into n from public.user_preferences where user_id in (a, b);
  if n <> 2 then raise exception 'FAIL: preferences were not created for new users'; end if;

  -- Act as user B: log a walk
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  insert into public.walk_records (client_id, started_at, local_date, duration_minutes, distance_m)
  values (gen_random_uuid(), now(), current_date, 20, 1800) returning id into b_walk;

  -- Duplicate protection: the same client_id twice must fail
  begin
    insert into public.walk_records (client_id, started_at, local_date, duration_minutes)
    select client_id, now(), current_date, 20 from public.walk_records where id = b_walk;
    raise exception 'FAIL: duplicate client_id was accepted';
  exception when unique_violation then null;
  end;

  -- Act as user A
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';

  select count(*) into n from public.walk_records;
  if n <> 0 then raise exception 'FAIL: user A can see user B''s walks'; end if;

  update public.walk_records set duration_minutes = 99 where id = b_walk;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'FAIL: user A changed user B''s walk'; end if;

  select count(*) into n from public.profiles;
  if n <> 1 then raise exception 'FAIL: user A can see other profiles (saw %)', n; end if;

  -- A cannot create a row that belongs to B
  begin
    insert into public.walk_records (user_id, client_id, started_at, local_date, duration_minutes)
    values (b, gen_random_uuid(), now(), current_date, 10);
    raise exception 'FAIL: user A inserted a walk for user B';
  exception when insufficient_privilege then null;
  end;

  -- Invalid data is rejected by the database
  begin
    insert into public.walk_records (client_id, started_at, local_date, duration_minutes)
    values (gen_random_uuid(), now(), current_date, 5000);
    raise exception 'FAIL: a 5,000-minute walk was accepted';
  exception when check_violation then null;
  end;

  -- A can log their own workout and sets
  insert into public.workouts (client_id, name, started_at, local_date, duration_minutes)
  values (gen_random_uuid(), 'Test workout', now(), current_date, 30) returning id into a_workout;
  insert into public.workout_sets (workout_id, exercise_id, exercise_position, set_number, reps, weight_kg)
  values (a_workout, (select id from public.exercises limit 1), 0, 1, 10, 12.5);

  -- Users cannot award themselves badges
  select id into badge from public.achievements limit 1;
  begin
    insert into public.user_achievements (user_id, achievement_id) values (a, badge);
    raise exception 'FAIL: a user awarded themselves a badge';
  exception when insufficient_privilege then null;
  end;

  -- Users cannot make themselves admins
  begin
    insert into public.admin_roles (user_id) values (a);
    raise exception 'FAIL: a user made themselves an admin';
  exception when insufficient_privilege then null;
  end;

  -- Users cannot edit content
  update public.daily_challenges set title = 'Hacked';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'FAIL: a normal user edited challenges'; end if;

  -- Content is readable
  select count(*) into n from public.daily_challenges;
  if n = 0 then raise exception 'FAIL: published challenges are not readable (did you run the seed?)'; end if;

  -- Summary view only shows A's own day
  select count(*) into n from public.daily_summaries;
  if n <> 1 then raise exception 'FAIL: daily_summaries shows % rows for user A (expected 1)', n; end if;

  -- Logged-out visitors (anon) see content but no personal rows
  execute 'reset role';
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  execute 'set local role anon';
  select count(*) into n from public.walk_records;
  if n <> 0 then raise exception 'FAIL: logged-out visitor can see walks'; end if;
  select count(*) into n from public.daily_challenges;
  if n = 0 then raise exception 'FAIL: logged-out visitor cannot read challenges'; end if;

  -- Clean up: deleting the users removes all their rows
  execute 'reset role';
  delete from auth.users where id in (a, b);
  select count(*) into n from public.workouts where user_id in (a, b);
  if n <> 0 then raise exception 'FAIL: deleting an account left workouts behind'; end if;

  raise notice 'All security checks passed';
end;
$$;

select 'All security checks passed' as result;
