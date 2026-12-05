/**
 * Every number the app shows is calculated here from records the user actually saved.
 * Pure functions with no side effects, so they are covered by unit tests (stats.test.ts).
 */
import { addDays, startOfWeek } from '../lib/dates';
import type { AppData, Goal, Habit, Level, Workout } from './types';

/* ---------- Activity per day ---------- */

export interface DayTotals {
  minutes: number;
  walks: number;
  distanceM: number;
  workouts: number;
  sessions: number;
  challenges: number;
}

const emptyDay = (): DayTotals => ({ minutes: 0, walks: 0, distanceM: 0, workouts: 0, sessions: 0, challenges: 0 });

/** Totals per calendar day: walks + movement sessions + workouts + hand-completed challenges. */
export function totalsByDay(data: AppData): Map<string, DayTotals> {
  const map = new Map<string, DayTotals>();
  const day = (d: string) => {
    let t = map.get(d);
    if (!t) map.set(d, (t = emptyDay()));
    return t;
  };
  for (const w of data.walks) {
    const t = day(w.date);
    t.minutes += w.durationMin;
    t.walks += 1;
    t.distanceM += w.distanceM ?? 0;
  }
  for (const s of data.sessions) {
    const t = day(s.date);
    t.minutes += s.durationSec / 60;
    t.sessions += 1;
  }
  for (const w of data.workouts) {
    const t = day(w.date);
    t.minutes += w.durationMin;
    t.workouts += 1;
  }
  for (const c of data.challengeCompletions) {
    const t = day(c.date);
    t.minutes += c.minutes;
    t.challenges += 1;
  }
  for (const t of map.values()) t.minutes = Math.round(t.minutes);
  return map;
}

/** Days that count towards a streak: any logged activity, a planned rest day, or a rest day in Recovery. */
export function streakDays(data: AppData): Set<string> {
  const days = new Set<string>(totalsByDay(data).keys());
  for (const p of data.plan) if (p.kind === 'rest' && p.status !== 'skipped') days.add(p.date);
  for (const r of data.recovery) if (r.restDay) days.add(r.date);
  return days;
}

/**
 * Current streak: consecutive counted days ending today.
 * If today has nothing yet, the streak ending yesterday still stands (today isn't over).
 */
export function currentStreak(days: Set<string>, today: string): number {
  let cursor = days.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (days.has(cursor)) {
    n += 1;
    cursor = addDays(cursor, -1);
  }
  return n;
}

export function longestStreak(days: Set<string>): number {
  let best = 0;
  for (const d of days) {
    if (days.has(addDays(d, -1))) continue; // not the start of a run
    let n = 1;
    let cursor = addDays(d, 1);
    while (days.has(cursor)) {
      n += 1;
      cursor = addDays(cursor, 1);
    }
    best = Math.max(best, n);
  }
  return best;
}

/** Sums totals for every day from `from` to `to` inclusive. */
export function sumRange(byDay: Map<string, DayTotals>, from: string, to: string): DayTotals {
  const sum = emptyDay();
  for (let d = from; d <= to; d = addDays(d, 1)) {
    const t = byDay.get(d);
    if (!t) continue;
    sum.minutes += t.minutes;
    sum.walks += t.walks;
    sum.distanceM += t.distanceM;
    sum.workouts += t.workouts;
    sum.sessions += t.sessions;
    sum.challenges += t.challenges;
  }
  return sum;
}

export function weekRange(today: string): [string, string] {
  const start = startOfWeek(today);
  return [start, addDays(start, 6)];
}

/* ---------- Habits ---------- */

export function habitDone(data: AppData, habitId: string, date: string): boolean {
  return data.habitCompletions.some((c) => c.habitId === habitId && c.date === date);
}

/** Daily habit: days in a row. Weekly habit: weeks in a row that met the weekly target. */
export function habitStreak(data: AppData, habit: Habit, today: string): number {
  const dates = new Set(data.habitCompletions.filter((c) => c.habitId === habit.id).map((c) => c.date));
  if (habit.frequency === 'daily') return currentStreak(dates, today);
  const metWeek = (weekStart: string) => {
    let count = 0;
    for (let i = 0; i < 7; i++) if (dates.has(addDays(weekStart, i))) count += 1;
    return count >= habit.timesPerWeek;
  };
  let week = startOfWeek(today);
  if (!metWeek(week)) week = addDays(week, -7); // this week is still in progress
  let n = 0;
  while (metWeek(week)) {
    n += 1;
    week = addDays(week, -7);
  }
  return n;
}

export function habitLongestStreak(data: AppData, habit: Habit): number {
  const dates = new Set(data.habitCompletions.filter((c) => c.habitId === habit.id).map((c) => c.date));
  return habit.frequency === 'daily' ? longestStreak(dates) : 0;
}

/**
 * Completion rate over the last 30 days (daily) or last 8 weeks (weekly),
 * counting only from the day the habit was created. Shown with this explanation in the app.
 */
export function habitCompletionRate(data: AppData, habit: Habit, today: string): number | null {
  const created = habit.createdAt.slice(0, 10);
  const dates = new Set(data.habitCompletions.filter((c) => c.habitId === habit.id).map((c) => c.date));
  if (habit.frequency === 'daily') {
    let start = addDays(today, -29);
    if (created > start) start = created;
    let total = 0;
    let done = 0;
    for (let d = start; d <= today; d = addDays(d, 1)) {
      total += 1;
      if (dates.has(d)) done += 1;
    }
    return total === 0 ? null : Math.round((done / total) * 100);
  }
  let total = 0;
  let met = 0;
  for (let i = 0; i < 8; i++) {
    const weekStart = addDays(startOfWeek(today), -7 * i);
    if (addDays(weekStart, 6) < created) break;
    let count = 0;
    for (let j = 0; j < 7; j++) if (dates.has(addDays(weekStart, j))) count += 1;
    total += 1;
    if (count >= habit.timesPerWeek) met += 1;
  }
  return total === 0 ? null : Math.round((met / total) * 100);
}

/* ---------- Training records ---------- */

export interface ExerciseRecord {
  exerciseSlug: string;
  heaviestKg: number | null;
  heaviestDate: string | null;
  mostReps: number | null;
  mostRepsDate: string | null;
}

const doneSets = (w: Workout, slug: string) =>
  w.exercises.filter((e) => e.exerciseSlug === slug).flatMap((e) => e.sets.filter((s) => s.done));

export function exerciseRecords(workouts: Workout[]): ExerciseRecord[] {
  const map = new Map<string, ExerciseRecord>();
  const sorted = [...workouts].sort((a, b) => (a.date + a.startTime < b.date + b.startTime ? -1 : 1));
  for (const w of sorted) {
    for (const ex of w.exercises) {
      let r = map.get(ex.exerciseSlug);
      if (!r) {
        r = { exerciseSlug: ex.exerciseSlug, heaviestKg: null, heaviestDate: null, mostReps: null, mostRepsDate: null };
        map.set(ex.exerciseSlug, r);
      }
      for (const s of ex.sets) {
        if (!s.done) continue;
        if (s.weightKg != null && s.weightKg > 0 && (r.heaviestKg == null || s.weightKg > r.heaviestKg)) {
          r.heaviestKg = s.weightKg;
          r.heaviestDate = w.date;
        }
        if (s.reps != null && s.reps > 0 && (r.mostReps == null || s.reps > r.mostReps)) {
          r.mostReps = s.reps;
          r.mostRepsDate = w.date;
        }
      }
    }
  }
  return [...map.values()];
}

/** True when some workout beat every earlier workout of the same exercise (weight, or reps without weight). */
export function hasPersonalBest(workouts: Workout[]): boolean {
  const sorted = [...workouts].sort((a, b) => (a.date + a.startTime < b.date + b.startTime ? -1 : 1));
  const best = new Map<string, { kg: number; reps: number }>();
  for (const w of sorted) {
    const slugs = new Set(w.exercises.map((e) => e.exerciseSlug));
    for (const slug of slugs) {
      const sets = doneSets(w, slug);
      if (sets.length === 0) continue;
      const kg = Math.max(0, ...sets.map((s) => s.weightKg ?? 0));
      const reps = Math.max(0, ...sets.map((s) => s.reps ?? 0));
      const prev = best.get(slug);
      if (prev && ((kg > 0 && kg > prev.kg) || (kg === 0 && prev.kg === 0 && reps > prev.reps))) return true;
      best.set(slug, { kg: Math.max(kg, prev?.kg ?? 0), reps: Math.max(reps, prev?.reps ?? 0) });
    }
  }
  return false;
}

export function mostWorkoutsInAWeek(workouts: Workout[]): number {
  const perWeek = new Map<string, number>();
  for (const w of workouts) {
    const wk = startOfWeek(w.date);
    perWeek.set(wk, (perWeek.get(wk) ?? 0) + 1);
  }
  return Math.max(0, ...perWeek.values());
}

/* ---------- Goals ---------- */

export function goalProgress(data: AppData, goal: Goal, today: string): number {
  const byDay = totalsByDay(data);
  const [ws, we] = weekRange(today);
  switch (goal.metric) {
    case 'weekly_workouts':
      return sumRange(byDay, ws, we).workouts;
    case 'weekly_walks':
      return sumRange(byDay, ws, we).walks;
    case 'weekly_active_minutes':
      return sumRange(byDay, ws, we).minutes;
    case 'walk_distance_km': {
      const m = data.walks.filter((w) => w.date >= goal.startDate).reduce((s, w) => s + (w.distanceM ?? 0), 0);
      return Math.round(m / 100) / 10;
    }
    case 'habit_days':
      return new Set(data.habitCompletions.filter((c) => c.date >= goal.startDate).map((c) => c.date)).size;
    case 'custom':
      return goal.manualProgress;
  }
}

export const goalIsWeekly = (g: Goal) =>
  g.metric === 'weekly_workouts' || g.metric === 'weekly_walks' || g.metric === 'weekly_active_minutes';

/** Realistic starting targets by level (the user can change every one). */
export function suggestedTargets(level: Level) {
  return {
    beginner: { weeklyWorkoutTarget: 2, weeklyWalkTarget: 3, dailyActiveMinutesTarget: 20 },
    intermediate: { weeklyWorkoutTarget: 3, weeklyWalkTarget: 4, dailyActiveMinutesTarget: 30 },
    advanced: { weeklyWorkoutTarget: 4, weeklyWalkTarget: 4, dailyActiveMinutesTarget: 45 },
  }[level];
}

/* ---------- Achievements ---------- */

/** Badge codes the data currently qualifies for. Rules match the badge descriptions shown in the app. */
export function qualifyingAchievements(data: AppData): Set<string> {
  const earned = new Set<string>();
  const byDay = totalsByDay(data);
  const activeDays = [...byDay.keys()].sort();
  const counted = streakDays(data);

  if (data.walks.length || data.sessions.length || data.challengeCompletions.length) earned.add('first_move');
  if (data.workouts.length >= 1) earned.add('first_workout');
  const longest = longestStreak(counted);
  if (longest >= 3) earned.add('streak_3');
  if (longest >= 7) earned.add('streak_7');

  // 20 active days inside any 30-day window
  for (let i = 0; i < activeDays.length; i++) {
    const windowEnd = addDays(activeDays[i], 29);
    let n = 0;
    for (let j = i; j < activeDays.length && activeDays[j] <= windowEnd; j++) n += 1;
    if (n >= 20) {
      earned.add('consistency_30');
      break;
    }
  }

  if (data.workouts.length >= 10) earned.add('workouts_10');
  if (data.walks.reduce((s, w) => s + (w.distanceM ?? 0), 0) >= 50_000) earned.add('walked_50km');

  const perHabit = new Map<string, Set<string>>();
  for (const c of data.habitCompletions) {
    if (!perHabit.has(c.habitId)) perHabit.set(c.habitId, new Set());
    perHabit.get(c.habitId)!.add(c.date);
  }
  if ([...perHabit.values()].some((s) => s.size >= 14)) earned.add('habit_builder');
  if (data.challengeCompletions.length >= 20) earned.add('challenge_champion');

  const workoutWeeks = new Set(data.workouts.map((w) => startOfWeek(w.date)));
  for (const wk of workoutWeeks) {
    if ([1, 2, 3].every((i) => workoutWeeks.has(addDays(wk, 7 * i)))) {
      earned.add('stronger_every_week');
      break;
    }
  }

  for (let i = 1; i < activeDays.length; i++) {
    if (activeDays[i] >= addDays(activeDays[i - 1], 8)) {
      earned.add('comeback');
      break;
    }
  }

  if (hasPersonalBest(data.workouts)) earned.add('personal_best');
  return earned;
}
