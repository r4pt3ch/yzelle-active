import { describe, expect, it } from 'vitest';
import { suggestWeek } from './plan';
import type { Profile } from '../data/types';

const base: Profile = {
  name: '', level: 'beginner', goals: [], activities: [], environment: null, trainingDays: [0, 2, 4], sessionMinutes: 30,
  weeklyWorkoutTarget: 2, weeklyWalkTarget: 3, dailyActiveMinutesTarget: 20, remindersWanted: false, reminderTime: '07:30', promotionalOptIn: false, onboardedAt: '',
};

describe('weekly planning assistant', () => {
  it('plans the chosen number of workouts on preferred days plus a rest day', () => {
    const plan = suggestWeek(base, '2026-11-30');
    expect(plan.filter((p) => p.kind === 'workout')).toHaveLength(2);
    expect(plan.filter((p) => p.kind === 'walk')).toHaveLength(1);
    expect(plan.some((p) => p.kind === 'rest')).toBe(true);
  });

  it('never fills all 7 days with training, even if every day is chosen', () => {
    const plan = suggestWeek({ ...base, trainingDays: [0, 1, 2, 3, 4, 5, 6], weeklyWorkoutTarget: 6 }, '2026-11-30');
    expect(plan.filter((p) => p.kind !== 'rest').length).toBeLessThanOrEqual(6);
    expect(plan.some((p) => p.kind === 'rest')).toBe(true);
  });

  it('avoids back-to-back workouts when the days allow it', () => {
    const plan = suggestWeek({ ...base, trainingDays: [0, 1, 2, 3], weeklyWorkoutTarget: 2 }, '2026-11-30');
    expect(plan.filter((p) => p.kind === 'workout').map((p) => p.date)).toEqual(['2026-11-30', '2026-12-02']);
  });
});
