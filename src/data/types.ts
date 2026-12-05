/**
 * Data saved on the phone in the standalone test app.
 * Distances are stored in metres and weights in kilograms; the app converts for display.
 * Every activity has a `date` = the user's calendar day (YYYY-MM-DD) so streaks
 * and weekly totals never shift with daylight saving.
 */

export type Level = 'beginner' | 'intermediate' | 'advanced';
export type Environment = 'home' | 'gym' | 'outdoors' | 'combination';

export interface Profile {
  name: string;
  level: Level;
  goals: string[];
  activities: string[];
  environment: Environment | null;
  /** 0 = Monday … 6 = Sunday */
  trainingDays: number[];
  sessionMinutes: number;
  weeklyWorkoutTarget: number;
  weeklyWalkTarget: number;
  dailyActiveMinutesTarget: number;
  remindersWanted: boolean;
  reminderTime: string;
  promotionalOptIn: boolean;
  onboardedAt: string;
}

export interface Walk {
  id: string;
  date: string;
  startTime: string;
  durationMin: number;
  distanceM: number | null;
  steps: number | null;
  notes: string;
  createdAt: string;
}

export interface MovementSession {
  id: string;
  date: string;
  activitySlug: string | null;
  challengeSlug: string | null;
  title: string;
  durationSec: number;
  notes: string;
  createdAt: string;
}

export interface ChallengeCompletion {
  id: string;
  date: string;
  challengeSlug: string;
  difficulty: Level;
  /** Minutes credited when marked complete by hand (0 when a timer session already recorded them). */
  minutes: number;
  createdAt: string;
}

export interface WorkoutSet {
  reps: number | null;
  weightKg: number | null;
  done: boolean;
}

export interface WorkoutExercise {
  exerciseSlug: string;
  restSec: number;
  sets: WorkoutSet[];
}

export interface Workout {
  id: string;
  date: string;
  startTime: string;
  name: string;
  category: string;
  templateId: string | null;
  durationMin: number;
  exercises: WorkoutExercise[];
  notes: string;
  createdAt: string;
}

/** A workout in progress, kept so leaving the screen never loses it. */
export interface WorkoutDraft extends Omit<Workout, 'durationMin' | 'createdAt'> {
  startedAt: string;
}

export interface TemplateExercise {
  exercise: string;
  sets: number;
  reps: string;
  rest_seconds: number;
}

export interface CustomTemplate {
  id: string;
  name: string;
  category: string;
  description: string;
  estimatedMinutes: number;
  basedOn: string | null;
  exercises: TemplateExercise[];
  createdAt: string;
}

export type HabitCategory = 'movement' | 'wellness' | 'lifestyle';

export interface Habit {
  id: string;
  name: string;
  category: HabitCategory;
  frequency: 'daily' | 'weekly';
  timesPerWeek: number;
  preferredTime: string;
  createdAt: string;
  archivedAt: string | null;
}

export interface HabitCompletion {
  id: string;
  habitId: string;
  date: string;
  createdAt: string;
}

export type GoalMetric =
  | 'weekly_workouts'
  | 'weekly_walks'
  | 'weekly_active_minutes'
  | 'walk_distance_km'
  | 'habit_days'
  | 'custom';

export interface Goal {
  id: string;
  title: string;
  description: string;
  metric: GoalMetric;
  target: number;
  unit: string;
  startDate: string;
  targetDate: string | null;
  status: 'active' | 'paused' | 'completed';
  manualProgress: number;
  completedAt: string | null;
  createdAt: string;
}

export type PlanKind = 'workout' | 'walk' | 'stretch' | 'rest' | 'habit' | 'lifestyle';

export interface PlanItem {
  id: string;
  date: string;
  kind: PlanKind;
  title: string;
  minutes: number | null;
  status: 'planned' | 'done' | 'skipped';
  createdAt: string;
}

export interface JournalEntry {
  id: string;
  date: string;
  prompt: string | null;
  body: string;
  wins: string;
  mood: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface RecoveryLog {
  id: string;
  date: string;
  restDay: boolean;
  sleepHours: number | null;
  energy: number | null;
  notes: string;
  createdAt: string;
}

export interface EarnedAchievement {
  code: string;
  earnedAt: string;
}

export interface AppData {
  version: 1;
  profile: Profile | null;
  walks: Walk[];
  sessions: MovementSession[];
  challengeCompletions: ChallengeCompletion[];
  workouts: Workout[];
  workoutDraft: WorkoutDraft | null;
  customTemplates: CustomTemplate[];
  habits: Habit[];
  habitCompletions: HabitCompletion[];
  goals: Goal[];
  plan: PlanItem[];
  journal: JournalEntry[];
  recovery: RecoveryLog[];
  achievements: EarnedAchievement[];
}

export type CollectionKey = {
  [K in keyof AppData]: AppData[K] extends Array<{ id: string }> ? K : never;
}[keyof AppData];
