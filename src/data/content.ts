import raw from '../content/starter-content.json';
import type { Level, TemplateExercise } from './types';

/**
 * Starter content bundled inside the app (same rows as supabase/seed/0001_starter_content.sql).
 * Original text written for Yzelle Active — have a qualified trainer review it before launch.
 */

export interface MovementActivity {
  slug: string;
  name: string;
  category: string;
  description: string;
  duration_minutes: number;
  difficulty: Level;
  instructions: string[];
  equipment: string[];
  safety_notes: string;
}

export interface Challenge {
  slug: string;
  title: string;
  summary: string;
  instructions: string[];
  category: string;
  difficulty: Level;
  target_value: number;
  target_unit: 'minutes' | 'steps' | 'times';
  points: number;
  safety_notes: string;
  activity_slug: string | null;
}

export interface Exercise {
  slug: string;
  name: string;
  category: string;
  muscle_groups: string[];
  equipment: string[];
  difficulty: Level;
  workout_types: string[];
  instructions: string[];
  recommended_sets: number;
  recommended_reps: string;
  safety_notes: string;
}

export interface Template {
  id: string;
  name: string;
  category: string;
  description: string;
  difficulty: Level;
  estimatedMinutes: number;
  environment: string;
  exercises: TemplateExercise[];
  custom: boolean;
}

export interface Achievement {
  code: string;
  name: string;
  description: string;
  how_to_earn: string;
}

type RawTemplate = {
  slug: string;
  name: string;
  category: string;
  description: string;
  difficulty: Level;
  estimated_minutes: number;
  environment: string;
  exercises: TemplateExercise[];
};

export const activities = raw.activities as MovementActivity[];
export const challenges = raw.challenges as Challenge[];
export const exercises = raw.exercises as Exercise[];
export const achievements = raw.achievements as Achievement[];
export const messages = raw.messages as { body: string; category: string }[];
export const builtInTemplates: Template[] = (raw.templates as RawTemplate[]).map((t) => ({
  id: t.slug,
  name: t.name,
  category: t.category,
  description: t.description,
  difficulty: t.difficulty,
  estimatedMinutes: t.estimated_minutes,
  environment: t.environment,
  exercises: t.exercises,
  custom: false,
}));

export const exerciseBySlug = new Map(exercises.map((e) => [e.slug, e]));
export const activityBySlug = new Map(activities.map((a) => [a.slug, a]));
export const challengeBySlug = new Map(challenges.map((c) => [c.slug, c]));
export const achievementByCode = new Map(achievements.map((a) => [a.code, a]));

export const categoryLabel = (value: string) =>
  value.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

/** Same item for everyone on a given day, rotating through the list. */
export function pickForDay<T>(items: T[], day: string): T {
  const [y, m, d] = day.split('-').map(Number);
  const dayNumber = Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
  return items[dayNumber % items.length];
}
