-- =====================================================================
-- Yzelle Active — Seed 0001: starter content
-- Run AFTER migration 0001, once. Contains only general content
-- (challenges, exercises, templates, badges, messages) — no user data.
-- Edit any row later in Supabase → Table Editor without changing code.
--
-- Safety: instructions are general education, not medical advice.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Movement library (10)
-- ---------------------------------------------------------------------
insert into public.movement_activities (slug, name, category, description, duration_minutes, difficulty, instructions, equipment, safety_notes, sort_order) values
('easy-walk-10', 'Easy 10-minute walk', 'walking', 'A relaxed walk at a pace where you can still hold a conversation.', 10, 'beginner',
  array['Start slowly for the first two minutes.', 'Walk tall with relaxed shoulders and an easy arm swing.', 'Keep a pace where talking feels comfortable.', 'Slow down for the final minute.'],
  array['Comfortable shoes'], 'Choose a safe, well-lit route. Stop if you feel dizzy, short of breath or unwell.', 10),
('brisk-walk-20', 'Brisk 20-minute walk', 'walking', 'A purposeful walk that warms you up and lifts your breathing.', 20, 'intermediate',
  array['Warm up with three minutes of easy walking.', 'Increase to a brisk pace where talking takes a little effort.', 'Hold that pace for most of the walk.', 'Finish with three easy minutes.'],
  array['Comfortable shoes'], 'Build up gradually if you are new to brisk walking. Carry water on warm days.', 20),
('morning-stretch-5', 'Five-minute morning stretch', 'stretching', 'Gentle full-body stretches to start the day.', 5, 'beginner',
  array['Reach both arms overhead and lengthen through your sides for 30 seconds.', 'Roll your shoulders slowly forward and back.', 'Fold gently forward with soft knees and let your head relax.', 'Hold a calf stretch against a wall, 30 seconds each side.'],
  array[]::text[], 'Stretch to mild tension only, never pain. Breathe slowly throughout.', 30),
('hip-mobility-10', 'Ten-minute hip mobility', 'mobility', 'Easy movements to help hips feel looser after sitting.', 10, 'beginner',
  array['Hip circles standing, 10 each direction.', 'Slow alternating lunges, holding a support if needed.', 'Kneeling hip-flexor stretch, 45 seconds each side.', 'Lying knee rocks side to side for one minute.'],
  array['Mat (optional)'], 'Move within a comfortable range. Use a cushion under your knee if kneeling is uncomfortable.', 40),
('desk-break', 'Desk break reset', 'low_impact', 'A two-minute break to move between long periods of sitting.', 2, 'beginner',
  array['Stand up and march on the spot for 30 seconds.', 'Do 10 shoulder rolls.', 'Do 5 slow sit-to-stands from your chair.', 'Take three slow breaths.'],
  array['Sturdy chair'], 'Use a stable chair that will not roll.', 50),
('stair-climb', 'Take the stairs', 'low_impact', 'Swap the lift for the stairs at least once today.', 3, 'beginner',
  array['Use the handrail.', 'Climb at a steady pace.', 'Pause on a landing whenever you need to.'],
  array[]::text[], 'Skip this if stairs aggravate a knee or hip problem; a flat walk works too.', 60),
('outdoor-time-15', '15 minutes outdoors', 'outdoor', 'Any gentle movement outside: a walk, gardening or playing in the park.', 15, 'beginner',
  array['Head outside and move in any way you enjoy.', 'Notice what you can see and hear around you.'],
  array['Sun protection'], 'Wear sun protection: hat, sunscreen and sunglasses, especially between 10am and 3pm.', 70),
('active-recovery-15', 'Active recovery', 'recovery', 'Light movement on a rest day to help your body feel refreshed.', 15, 'beginner',
  array['Walk easily for 5 minutes.', 'Move through gentle stretches for your legs, hips and back.', 'Finish with two minutes of slow breathing.'],
  array['Mat (optional)'], 'Keep everything easy. Rest days are part of training, not a break from it.', 80),
('warm-up-5', 'Five-minute warm-up', 'warm_up', 'Prepares your body before a workout.', 5, 'beginner',
  array['March or walk on the spot for one minute.', 'Arm circles forward and back.', '10 bodyweight squats to a comfortable depth.', 'Gentle side-to-side torso turns.'],
  array[]::text[], 'Start slowly and increase the range gradually.', 90),
('cool-down-5', 'Five-minute cool-down', 'cool_down', 'Brings your breathing and heart rate down after exercise.', 5, 'beginner',
  array['Walk slowly for two minutes.', 'Stretch your thighs, calves and chest, 30 seconds each.', 'Finish with slow, deep breaths.'],
  array[]::text[], 'Hold stretches gently. Never bounce.', 100);

-- ---------------------------------------------------------------------
-- Daily challenges (10)
-- ---------------------------------------------------------------------
insert into public.daily_challenges (slug, title, summary, instructions, category, difficulty, target_value, target_unit, points, safety_notes, movement_activity_id, sort_order) values
('morning-stretch', '5-minute morning stretch', 'Wake up your body gently.', array['Follow the five-minute morning stretch.'], 'stretch', 'beginner', 5, 'minutes', 10, 'Stretch to mild tension only.', (select id from public.movement_activities where slug = 'morning-stretch-5'), 10),
('walk-10', '10-minute walk', 'Any pace, anywhere.', array['Walk for at least 10 minutes in one go.'], 'walk', 'beginner', 10, 'minutes', 10, 'Choose a safe route.', (select id from public.movement_activities where slug = 'easy-walk-10'), 20),
('walk-20', '20-minute walk', 'A little longer, a little stronger.', array['Walk for at least 20 minutes.'], 'walk', 'intermediate', 20, 'minutes', 15, 'Build up gradually.', (select id from public.movement_activities where slug = 'brisk-walk-20'), 30),
('steps-3000', '3,000-step challenge', 'Spread your steps across the day.', array['Reach 3,000 steps today, counted on your phone or watch.'], 'steps', 'beginner', 3000, 'steps', 10, '', null, 40),
('steps-5000', '5,000-step challenge', 'Keep moving through the day.', array['Reach 5,000 steps today, counted on your phone or watch.'], 'steps', 'intermediate', 5000, 'steps', 15, '', null, 50),
('mobility-10', '10-minute mobility session', 'Loosen up hips and back.', array['Follow the ten-minute hip mobility session.'], 'mobility', 'beginner', 10, 'minutes', 10, 'Move within a comfortable range.', (select id from public.movement_activities where slug = 'hip-mobility-10'), 60),
('take-the-stairs', 'Take the stairs', 'Choose stairs over the lift today.', array['Take the stairs at least once today.'], 'habit', 'beginner', 1, 'times', 5, 'Use the handrail.', (select id from public.movement_activities where slug = 'stair-climb'), 70),
('move-every-hour', 'Move every hour', 'Short breaks add up.', array['Stand and move for two minutes, six times during the day.'], 'habit', 'beginner', 6, 'times', 10, '', (select id from public.movement_activities where slug = 'desk-break'), 80),
('outdoor-activity', 'Outdoor activity', 'Fresh air and movement.', array['Spend at least 15 minutes moving outdoors.'], 'outdoor', 'beginner', 15, 'minutes', 10, 'Wear sun protection.', (select id from public.movement_activities where slug = 'outdoor-time-15'), 90),
('active-recovery', 'Active recovery', 'Easy movement on a rest day.', array['Complete 15 minutes of light movement and stretching.'], 'recovery', 'beginner', 15, 'minutes', 10, 'Keep it easy.', (select id from public.movement_activities where slug = 'active-recovery-15'), 100);

-- ---------------------------------------------------------------------
-- Exercise categories (12)
-- ---------------------------------------------------------------------
insert into public.exercise_categories (slug, name, sort_order) values
('strength', 'Strength training', 10), ('full-body', 'Full body', 20), ('upper-body', 'Upper body', 30),
('lower-body', 'Lower body', 40), ('core', 'Core', 50), ('cardio', 'Cardio', 60), ('running', 'Running', 70),
('pilates', 'Pilates', 80), ('yoga', 'Yoga', 90), ('home', 'Home workout', 100), ('gym', 'Gym workout', 110),
('recovery', 'Active recovery', 120);

-- ---------------------------------------------------------------------
-- Exercises (24)
-- ---------------------------------------------------------------------
insert into public.exercises (slug, name, category_id, muscle_groups, equipment, difficulty, workout_types, instructions, recommended_sets, recommended_reps, safety_notes, sort_order) values
('bodyweight-squat', 'Bodyweight squat', (select id from public.exercise_categories where slug='lower-body'), array['quadriceps','glutes'], array[]::text[], 'beginner', array['home','gym'],
  array['Stand with feet about hip-width apart.', 'Push your hips back and bend your knees as if sitting into a chair.', 'Keep your chest lifted and heels down.', 'Stand back up by pressing through your whole foot.'], 3, '10-12', 'Go only as low as is comfortable. Knees track in line with your toes.', 10),
('glute-bridge', 'Glute bridge', (select id from public.exercise_categories where slug='lower-body'), array['glutes','hamstrings'], array['Mat'], 'beginner', array['home','gym'],
  array['Lie on your back, knees bent, feet flat.', 'Press through your heels to lift your hips.', 'Pause at the top, then lower slowly.'], 3, '12', 'Avoid arching your lower back at the top.', 20),
('reverse-lunge', 'Reverse lunge', (select id from public.exercise_categories where slug='lower-body'), array['quadriceps','glutes'], array[]::text[], 'beginner', array['home','gym'],
  array['Stand tall.', 'Step one foot back and lower both knees.', 'Press through the front foot to return.', 'Alternate legs.'], 3, '8 each side', 'Hold a wall or chair for balance if needed.', 30),
('step-up', 'Step-up', (select id from public.exercise_categories where slug='lower-body'), array['quadriceps','glutes'], array['Step or sturdy bench'], 'beginner', array['home','gym'],
  array['Place one foot fully on the step.', 'Press through that foot to stand up on the step.', 'Step down with control.'], 3, '10 each side', 'Use a stable, low step.', 40),
('goblet-squat', 'Goblet squat', (select id from public.exercise_categories where slug='lower-body'), array['quadriceps','glutes','core'], array['Dumbbell or kettlebell'], 'intermediate', array['home','gym'],
  array['Hold the weight close to your chest.', 'Squat down, keeping your elbows inside your knees.', 'Stand up tall.'], 3, '8-10', 'Choose a weight you can control for every rep.', 50),
('romanian-deadlift', 'Romanian deadlift (dumbbell)', (select id from public.exercise_categories where slug='lower-body'), array['hamstrings','glutes','lower back'], array['Dumbbells'], 'intermediate', array['home','gym'],
  array['Stand holding dumbbells in front of your thighs.', 'Soften your knees and hinge at the hips, sliding the weights down your legs.', 'Keep your back flat.', 'Squeeze your glutes to stand.'], 3, '8-10', 'Keep a neutral spine. Stop the hinge when your back starts to round.', 60),
('incline-push-up', 'Incline push-up', (select id from public.exercise_categories where slug='upper-body'), array['chest','shoulders','triceps'], array['Bench, bench-top or wall'], 'beginner', array['home','gym'],
  array['Place your hands on a raised surface, shoulder-width apart.', 'Walk your feet back into a straight line.', 'Lower your chest towards the surface.', 'Press back up.'], 3, '8-12', 'The higher the surface, the easier the exercise.', 70),
('push-up', 'Push-up', (select id from public.exercise_categories where slug='upper-body'), array['chest','shoulders','triceps','core'], array[]::text[], 'intermediate', array['home','gym'],
  array['Start in a high plank, hands under shoulders.', 'Lower your body in one straight line.', 'Press back up.'], 3, '6-12', 'Drop to your knees to keep good form.', 80),
('dumbbell-row', 'One-arm dumbbell row', (select id from public.exercise_categories where slug='upper-body'), array['upper back','biceps'], array['Dumbbell','Bench'], 'beginner', array['home','gym'],
  array['Support one hand and knee on a bench.', 'Pull the dumbbell towards your hip.', 'Lower slowly.'], 3, '10 each side', 'Keep your back flat and neck relaxed.', 90),
('shoulder-press', 'Seated dumbbell shoulder press', (select id from public.exercise_categories where slug='upper-body'), array['shoulders','triceps'], array['Dumbbells','Bench'], 'beginner', array['home','gym'],
  array['Sit tall with dumbbells at shoulder height.', 'Press the weights overhead.', 'Lower back to shoulder height with control.'], 3, '8-10', 'Avoid arching your lower back.', 100),
('band-pull-apart', 'Band pull-apart', (select id from public.exercise_categories where slug='upper-body'), array['upper back','rear shoulders'], array['Resistance band'], 'beginner', array['home','gym'],
  array['Hold a band at shoulder height with straight arms.', 'Pull the band apart until it touches your chest.', 'Return slowly.'], 3, '12-15', 'Keep your shoulders down, away from your ears.', 110),
('lat-pulldown', 'Lat pulldown', (select id from public.exercise_categories where slug='gym'), array['upper back','biceps'], array['Cable machine'], 'beginner', array['gym'],
  array['Sit with thighs under the pads.', 'Pull the bar down towards your upper chest.', 'Return with control.'], 3, '10-12', 'Do not pull the bar behind your neck.', 120),
('leg-press', 'Leg press', (select id from public.exercise_categories where slug='gym'), array['quadriceps','glutes'], array['Leg press machine'], 'beginner', array['gym'],
  array['Sit with feet hip-width on the platform.', 'Lower the platform until knees are at a comfortable bend.', 'Press back without locking your knees.'], 3, '10-12', 'Keep your lower back against the seat.', 130),
('dead-bug', 'Dead bug', (select id from public.exercise_categories where slug='core'), array['core'], array['Mat'], 'beginner', array['home','gym'],
  array['Lie on your back, arms up, knees bent at 90 degrees.', 'Slowly lower the opposite arm and leg.', 'Return and switch sides.'], 3, '8 each side', 'Keep your lower back gently pressed into the floor.', 140),
('forearm-plank', 'Forearm plank', (select id from public.exercise_categories where slug='core'), array['core','shoulders'], array['Mat'], 'beginner', array['home','gym'],
  array['Rest on your forearms and toes (or knees).', 'Hold your body in a straight line.', 'Breathe steadily.'], 3, '20-40 sec', 'Stop if your lower back sags or aches.', 150),
('bird-dog', 'Bird dog', (select id from public.exercise_categories where slug='core'), array['core','glutes','back'], array['Mat'], 'beginner', array['home','gym'],
  array['Start on hands and knees.', 'Reach one arm forward and the opposite leg back.', 'Pause, return, and switch.'], 3, '8 each side', 'Move slowly and keep your hips level.', 160),
('side-plank', 'Side plank', (select id from public.exercise_categories where slug='core'), array['obliques','shoulders'], array['Mat'], 'intermediate', array['home','gym'],
  array['Lie on your side, propped on one forearm.', 'Lift your hips into a straight line.', 'Hold, then switch sides.'], 3, '15-30 sec', 'Bend your bottom knee to make it easier.', 170),
('marching-in-place', 'Marching in place', (select id from public.exercise_categories where slug='cardio'), array['legs','heart'], array[]::text[], 'beginner', array['home'],
  array['March on the spot, lifting your knees.', 'Swing your arms naturally.'], 1, '2 min', 'Keep it comfortable. Hold a support if needed.', 180),
('jumping-jacks', 'Low-impact jacks', (select id from public.exercise_categories where slug='cardio'), array['legs','shoulders','heart'], array[]::text[], 'beginner', array['home','gym'],
  array['Step one foot out to the side while raising your arms.', 'Return and repeat on the other side.'], 3, '30 sec', 'This step-out version avoids jumping.', 190),
('pilates-hundred', 'Pilates hundred (modified)', (select id from public.exercise_categories where slug='pilates'), array['core'], array['Mat'], 'intermediate', array['home','gym'],
  array['Lie on your back with knees bent in tabletop.', 'Lift your head and shoulders gently.', 'Pump your arms in small movements while breathing in for 5 and out for 5.'], 1, '50-100 pumps', 'Keep your head down if your neck feels strained.', 200),
('cat-cow', 'Cat-cow', (select id from public.exercise_categories where slug='yoga'), array['spine'], array['Mat'], 'beginner', array['home','gym'],
  array['Start on hands and knees.', 'Arch your back gently as you breathe in.', 'Round your back as you breathe out.'], 1, '8 breaths', 'Move slowly within a comfortable range.', 210),
('childs-pose', 'Child''s pose', (select id from public.exercise_categories where slug='yoga'), array['back','hips'], array['Mat'], 'beginner', array['home','gym'],
  array['Kneel and sit back towards your heels.', 'Reach your arms forward and rest your forehead down.', 'Breathe slowly.'], 1, '30-60 sec', 'Place a cushion between hips and heels if needed.', 220),
('hamstring-stretch', 'Lying hamstring stretch', (select id from public.exercise_categories where slug='recovery'), array['hamstrings'], array['Mat','Strap (optional)'], 'beginner', array['home','gym'],
  array['Lie on your back.', 'Raise one straight leg, holding behind the thigh or with a strap.', 'Hold, then switch.'], 1, '30 sec each side', 'Mild tension only.', 230),
('easy-jog', 'Easy jog', (select id from public.exercise_categories where slug='running'), array['legs','heart'], array['Running shoes'], 'intermediate', array['outdoors'],
  array['Jog at a pace where you could still speak in short sentences.', 'Mix with walking breaks as needed.'], 1, '10-20 min', 'Build running time gradually week by week.', 240);

-- ---------------------------------------------------------------------
-- Workout templates (8) and their exercises
-- ---------------------------------------------------------------------
insert into public.workout_templates (slug, name, category, description, difficulty, estimated_minutes, environment, sort_order) values
('beginner-full-body', 'Beginner full body', 'full_body', 'A simple, balanced session for your first weeks.', 'beginner', 25, 'any', 10),
('upper-body-strength', 'Upper-body strength', 'upper_body', 'Push and pull for strong shoulders and back.', 'intermediate', 30, 'any', 20),
('lower-body-strength', 'Lower-body strength', 'lower_body', 'Squat, hinge and lunge patterns.', 'intermediate', 30, 'any', 30),
('core-workout', 'Core workout', 'core', 'Steady, controlled core work.', 'beginner', 15, 'any', 40),
('home-20', '20-minute home workout', 'home', 'No gym needed: bodyweight and space for a mat.', 'beginner', 20, 'home', 50),
('gym-30', '30-minute gym workout', 'gym', 'Machines and dumbbells for a full session.', 'beginner', 30, 'gym', 60),
('beginner-mobility', 'Beginner mobility', 'yoga', 'Gentle movement for back, hips and hamstrings.', 'beginner', 15, 'any', 70),
('active-recovery', 'Active recovery', 'active_recovery', 'Easy movement for rest days.', 'beginner', 15, 'any', 80);

insert into public.workout_template_exercises (template_id, exercise_id, position, sets, reps, rest_seconds)
select t.id, e.id, x.position, x.sets, x.reps, x.rest
from (values
  ('beginner-full-body', 'bodyweight-squat', 0, 3, '10', 60),
  ('beginner-full-body', 'incline-push-up', 1, 3, '8', 60),
  ('beginner-full-body', 'glute-bridge', 2, 3, '12', 60),
  ('beginner-full-body', 'dumbbell-row', 3, 3, '10 each side', 60),
  ('beginner-full-body', 'dead-bug', 4, 2, '8 each side', 45),
  ('upper-body-strength', 'push-up', 0, 3, '8', 90),
  ('upper-body-strength', 'dumbbell-row', 1, 3, '10 each side', 90),
  ('upper-body-strength', 'shoulder-press', 2, 3, '8', 90),
  ('upper-body-strength', 'band-pull-apart', 3, 3, '15', 60),
  ('lower-body-strength', 'goblet-squat', 0, 3, '10', 90),
  ('lower-body-strength', 'romanian-deadlift', 1, 3, '10', 90),
  ('lower-body-strength', 'reverse-lunge', 2, 3, '8 each side', 75),
  ('lower-body-strength', 'glute-bridge', 3, 3, '12', 60),
  ('core-workout', 'dead-bug', 0, 3, '8 each side', 45),
  ('core-workout', 'forearm-plank', 1, 3, '30 sec', 45),
  ('core-workout', 'bird-dog', 2, 3, '8 each side', 45),
  ('core-workout', 'side-plank', 3, 2, '20 sec each side', 45),
  ('home-20', 'marching-in-place', 0, 1, '2 min', 30),
  ('home-20', 'bodyweight-squat', 1, 3, '12', 45),
  ('home-20', 'incline-push-up', 2, 3, '10', 45),
  ('home-20', 'reverse-lunge', 3, 2, '8 each side', 45),
  ('home-20', 'forearm-plank', 4, 2, '30 sec', 45),
  ('gym-30', 'leg-press', 0, 3, '12', 75),
  ('gym-30', 'lat-pulldown', 1, 3, '12', 75),
  ('gym-30', 'shoulder-press', 2, 3, '10', 75),
  ('gym-30', 'romanian-deadlift', 3, 3, '10', 75),
  ('gym-30', 'dead-bug', 4, 2, '8 each side', 45),
  ('beginner-mobility', 'cat-cow', 0, 1, '8 breaths', 15),
  ('beginner-mobility', 'bird-dog', 1, 2, '6 each side', 30),
  ('beginner-mobility', 'hamstring-stretch', 2, 1, '30 sec each side', 15),
  ('beginner-mobility', 'childs-pose', 3, 1, '60 sec', 0),
  ('active-recovery', 'marching-in-place', 0, 1, '3 min', 30),
  ('active-recovery', 'cat-cow', 1, 1, '8 breaths', 15),
  ('active-recovery', 'glute-bridge', 2, 2, '10', 30),
  ('active-recovery', 'hamstring-stretch', 3, 1, '30 sec each side', 15),
  ('active-recovery', 'childs-pose', 4, 1, '60 sec', 0)
) as x(template_slug, exercise_slug, position, sets, reps, rest)
join public.workout_templates t on t.slug = x.template_slug
join public.exercises e on e.slug = x.exercise_slug;

-- ---------------------------------------------------------------------
-- Achievements (12) — awarded by the database in Step 8
-- ---------------------------------------------------------------------
insert into public.achievements (code, name, description, how_to_earn, sort_order) values
('first_move', 'First Move', 'You started. That is the hardest part.', 'Log any walk, movement session or challenge.', 10),
('first_workout', 'First Workout', 'Your training journey has begun.', 'Log your first workout.', 20),
('streak_3', 'Three-Day Streak', 'Three days of showing up.', 'Be active on 3 days in a row (planned rest days count).', 30),
('streak_7', 'Seven-Day Streak', 'A full week of consistency.', 'Be active on 7 days in a row (planned rest days count).', 40),
('consistency_30', 'Thirty-Day Consistency', 'Consistency is becoming a habit.', 'Be active on 20 of any 30 days.', 50),
('workouts_10', 'Ten Workouts', 'Ten sessions of purposeful training.', 'Log 10 workouts.', 60),
('walked_50km', 'Fifty Kilometres Walked', 'Every step added up.', 'Walk a total of 50 km.', 70),
('habit_builder', 'Habit Builder', 'Small actions, repeated.', 'Complete any habit on 14 days.', 80),
('challenge_champion', 'Challenge Champion', 'You keep saying yes to the challenge.', 'Complete 20 daily challenges.', 90),
('stronger_every_week', 'Stronger Every Week', 'Steady progress, week after week.', 'Log at least one workout in 4 consecutive weeks.', 100),
('comeback', 'Comeback', 'Welcome back. Starting again takes strength.', 'Log activity after 7 or more days away.', 110),
('personal_best', 'Personal Best', 'You beat your own record.', 'Set a new personal record in any exercise.', 120);

-- ---------------------------------------------------------------------
-- Inspiration messages (14) — first today, then one per day from 1 Dec 2026
-- Add more rows any time; the app shows the latest one on or before today.
-- ---------------------------------------------------------------------
insert into public.inspiration_messages (body, category, publish_on) values
('Progress is built through consistency, not perfection.', 'consistency', '2026-11-28'),
('Ten minutes still counts. Start where you are.', 'movement', '2026-12-01'),
('Strength is quiet. It shows up again tomorrow.', 'strength', '2026-12-02'),
('A rest day is part of the plan, not a break from it.', 'wellness', '2026-12-03'),
('You do not need to feel ready. You need to begin.', 'confidence', '2026-12-04'),
('Discipline is choosing what you want most over what you want now.', 'discipline', '2026-12-05'),
('Move in a way that feels good today.', 'movement', '2026-12-06'),
('Small steps, repeated, become who you are.', 'growth', '2026-12-07'),
('Missed a day? Simply begin again.', 'consistency', '2026-12-08'),
('Your pace is the right pace.', 'confidence', '2026-12-09'),
('Strong is a feeling before it is a number.', 'strength', '2026-12-10'),
('Notice how you feel after you move. Remember it.', 'wellness', '2026-12-11'),
('Plan the week. Then be kind to yourself when it changes.', 'discipline', '2026-12-12'),
('Every session is a vote for the person you are becoming.', 'growth', '2026-12-13');
