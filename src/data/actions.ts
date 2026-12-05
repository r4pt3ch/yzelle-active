import { challengeBySlug } from './content';
import { getData, newId, nowIso, setData } from './store';
import type { Level } from './types';

/** Ticks or unticks a habit for a day. Ticking twice on one day never counts twice. */
export function toggleHabit(habitId: string, date: string) {
  setData((d) => {
    const existing = d.habitCompletions.find((c) => c.habitId === habitId && c.date === date);
    return existing
      ? { ...d, habitCompletions: d.habitCompletions.filter((c) => c !== existing) }
      : { ...d, habitCompletions: [...d.habitCompletions, { id: newId(), habitId, date, createdAt: nowIso() }] };
  });
}

export function setPlanStatus(id: string, status: 'planned' | 'done' | 'skipped') {
  setData((d) => ({ ...d, plan: d.plan.map((p) => (p.id === id ? { ...p, status } : p)) }));
}

export function challengeDoneOn(slug: string, date: string): boolean {
  return getData().challengeCompletions.some((c) => c.challengeSlug === slug && c.date === date);
}

/** Challenge target scaled by the difficulty the user picks (beginner = as written). */
export function scaledTarget(slug: string, difficulty: Level): number {
  const c = challengeBySlug.get(slug);
  if (!c) return 0;
  const factor = { beginner: 1, intermediate: 1.5, advanced: 2 }[difficulty];
  const raw = c.target_value * factor;
  return c.target_unit === 'steps' ? Math.round(raw / 500) * 500 : Math.round(raw);
}

/**
 * Marks a challenge complete for a day (once per day).
 * `minutes` = active minutes to credit; 0 when a timed session already recorded them.
 */
export function completeChallenge(slug: string, date: string, difficulty: Level, minutes: number) {
  if (challengeDoneOn(slug, date)) return;
  setData((d) => ({
    ...d,
    challengeCompletions: [...d.challengeCompletions, { id: newId(), date, challengeSlug: slug, difficulty, minutes, createdAt: nowIso() }],
  }));
}
