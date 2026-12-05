import { describe, expect, it } from 'vitest';
import { emptyData } from './store';
import {
  currentStreak,
  goalProgress,
  habitCompletionRate,
  habitStreak,
  hasPersonalBest,
  longestStreak,
  qualifyingAchievements,
  streakDays,
  totalsByDay,
} from './stats';
import type { AppData, Habit, Workout } from './types';

const T = '2026-11-28T00:00:00.000Z';
const walk = (date: string, durationMin = 20, distanceM: number | null = 1500) => ({
  id: `w-${date}-${Math.random()}`, date, startTime: '07:00', durationMin, distanceM, steps: null, notes: '', createdAt: T,
});
const workout = (date: string, kg: number | null, reps: number, time = '18:00'): Workout => ({
  id: `wo-${date}-${time}`, date, startTime: time, name: 'Test', category: 'full_body', templateId: null, durationMin: 30, notes: '', createdAt: T,
  exercises: [{ exerciseSlug: 'goblet-squat', restSec: 60, sets: [{ reps, weightKg: kg, done: true }] }],
});
const data = (patch: Partial<AppData>): AppData => ({ ...emptyData(), ...patch });

describe('daily totals', () => {
  it('adds walks, sessions, workouts and hand-completed challenges per day', () => {
    const d = data({
      walks: [walk('2026-11-28', 20, 1500)],
      sessions: [{ id: 's', date: '2026-11-28', activitySlug: null, challengeSlug: null, title: 'Stretch', durationSec: 300, notes: '', createdAt: T }],
      workouts: [workout('2026-11-28', 10, 10)],
      challengeCompletions: [{ id: 'c', date: '2026-11-28', challengeSlug: 'x', difficulty: 'beginner', minutes: 10, createdAt: T }],
    });
    const t = totalsByDay(d).get('2026-11-28')!;
    expect(t.minutes).toBe(65);
    expect(t.walks).toBe(1);
    expect(t.workouts).toBe(1);
    expect(t.distanceM).toBe(1500);
  });
});

describe('streaks', () => {
  it('counts consecutive days and keeps yesterday\'s streak while today is still open', () => {
    const days = new Set(['2026-11-25', '2026-11-26', '2026-11-27']);
    expect(currentStreak(days, '2026-11-27')).toBe(3);
    expect(currentStreak(days, '2026-11-28')).toBe(3);
    expect(currentStreak(days, '2026-11-29')).toBe(0);
  });

  it('treats a planned rest day as part of the streak', () => {
    const d = data({
      walks: [walk('2026-11-26'), walk('2026-11-28')],
      plan: [{ id: 'p', date: '2026-11-27', kind: 'rest', title: 'Rest', minutes: null, status: 'planned', createdAt: T }],
    });
    expect(currentStreak(streakDays(d), '2026-11-28')).toBe(3);
  });

  it('finds the longest run across month boundaries', () => {
    expect(longestStreak(new Set(['2026-10-30', '2026-10-31', '2026-11-01', '2026-11-05']))).toBe(3);
  });
});

describe('habits', () => {
  const daily: Habit = { id: 'h', name: 'Water', category: 'wellness', frequency: 'daily', timesPerWeek: 7, preferredTime: '', createdAt: '2026-11-19T00:00:00Z', archivedAt: null };
  const weekly: Habit = { ...daily, id: 'hw', frequency: 'weekly', timesPerWeek: 2 };
  const done = (habitId: string, date: string) => ({ id: `${habitId}${date}`, habitId, date, createdAt: T });

  it('daily streak and 10-day completion rate', () => {
    const d = data({ habitCompletions: ['2026-11-26', '2026-11-27', '2026-11-28'].map((x) => done('h', x)) });
    expect(habitStreak(d, daily, '2026-11-28')).toBe(3);
    expect(habitCompletionRate(d, daily, '2026-11-28')).toBe(30); // 3 of 10 days since 19 Nov
  });

  it('weekly habit counts weeks that met the target', () => {
    // Weeks start Monday 16 Nov and 23 Nov; this week (from 30 Nov) not yet met
    const d = data({ habitCompletions: ['2026-11-17', '2026-11-19', '2026-11-24', '2026-11-28'].map((x) => done('hw', x)) });
    expect(habitStreak(d, weekly, '2026-11-30')).toBe(2);
  });
});

describe('personal bests and badges', () => {
  it('needs an earlier workout to beat', () => {
    expect(hasPersonalBest([workout('2026-11-20', 12, 10)])).toBe(false);
    expect(hasPersonalBest([workout('2026-11-20', 12, 10), workout('2026-11-24', 14, 8)])).toBe(true);
    expect(hasPersonalBest([workout('2026-11-20', null, 10), workout('2026-11-24', null, 12)])).toBe(true);
  });

  it('awards First Move, First Workout and Comeback from real records only', () => {
    expect(qualifyingAchievements(emptyData()).size).toBe(0);
    const got = qualifyingAchievements(data({ walks: [walk('2026-11-01'), walk('2026-11-09')], workouts: [workout('2026-11-09', 10, 10)] }));
    expect([...got].sort()).toEqual(['comeback', 'first_move', 'first_workout']);
  });

  it('does not award Comeback for a 6-day gap', () => {
    expect(qualifyingAchievements(data({ walks: [walk('2026-11-01'), walk('2026-11-08')] })).has('comeback')).toBe(false);
  });

  it('awards the 3-day streak and 50 km badges', () => {
    const walks = ['2026-11-26', '2026-11-27', '2026-11-28'].map((x) => walk(x, 300, 17000));
    const got = qualifyingAchievements(data({ walks }));
    expect(got.has('streak_3')).toBe(true);
    expect(got.has('walked_50km')).toBe(true);
    expect(got.has('streak_7')).toBe(false);
  });
});

describe('goal progress', () => {
  it('weekly workouts count only this Monday-to-Sunday week', () => {
    const d = data({ workouts: [workout('2026-11-22', 10, 10), workout('2026-11-23', 10, 10), workout('2026-11-28', 10, 10, '07:00')] });
    const g = { id: 'g', title: '', description: '', metric: 'weekly_workouts' as const, target: 3, unit: 'workouts', startDate: '2026-11-01', targetDate: null, status: 'active' as const, manualProgress: 0, completedAt: null, createdAt: T };
    expect(goalProgress(d, g, '2026-11-28')).toBe(2);
  });
});
