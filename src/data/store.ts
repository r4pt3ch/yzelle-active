/**
 * On-device store for the standalone test app.
 *
 * All data lives on this phone only (localStorage), with no account and no server.
 * Users can back up and restore from Profile → Your data.
 * When the app moves to Supabase (Phase 1, Step 2), these same records are uploaded.
 */
import { useSyncExternalStore } from 'react';
import { achievementByCode } from './content';
import { qualifyingAchievements } from './stats';
import type { AppData, CollectionKey } from './types';

const KEY = 'ya-data-v1';

export function emptyData(): AppData {
  return {
    version: 1,
    profile: null,
    walks: [],
    sessions: [],
    challengeCompletions: [],
    workouts: [],
    workoutDraft: null,
    customTemplates: [],
    habits: [],
    habitCompletions: [],
    goals: [],
    plan: [],
    journal: [],
    recovery: [],
    achievements: [],
  };
}

/** Fills any missing collections so older saves keep working after an update. */
export function normalise(input: unknown): AppData {
  const base = emptyData();
  if (!input || typeof input !== 'object') return base;
  const obj = input as Record<string, unknown>;
  const out: Record<string, unknown> = { ...base };
  for (const key of Object.keys(base) as (keyof AppData)[]) {
    const value = obj[key];
    if (Array.isArray(base[key])) out[key] = Array.isArray(value) ? value : [];
    else if (value !== undefined) out[key] = value;
  }
  out.version = 1;
  return out as unknown as AppData;
}

function load(): AppData {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? normalise(JSON.parse(raw)) : emptyData();
  } catch {
    return emptyData();
  }
}

let state: AppData = load();
let saveFailed = false;
const listeners = new Set<() => void>();

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    saveFailed = false;
  } catch {
    saveFailed = true;
  }
}

/* ---------- Celebrations (new badges) ---------- */

type Toast = { id: number; text: string };
let toasts: Toast[] = [];
const toastListeners = new Set<() => void>();
let toastId = 0;

export function showToast(text: string) {
  const id = ++toastId;
  toasts = [...toasts, { id, text }];
  toastListeners.forEach((l) => l());
  window.setTimeout(() => {
    toasts = toasts.filter((t) => t.id !== id);
    toastListeners.forEach((l) => l());
  }, 3200);
}

export function useToasts() {
  return useSyncExternalStore(
    (l) => {
      toastListeners.add(l);
      return () => toastListeners.delete(l);
    },
    () => toasts,
  );
}

/** Adds any badge the data now qualifies for. Each badge is awarded once and kept. */
function awardAchievements(data: AppData): AppData {
  const have = new Set(data.achievements.map((a) => a.code));
  const fresh = [...qualifyingAchievements(data)].filter((c) => !have.has(c));
  if (fresh.length === 0) return data;
  const now = new Date().toISOString();
  for (const code of fresh) {
    const name = achievementByCode.get(code)?.name ?? code;
    queueMicrotask(() => showToast(`Badge earned: ${name}`));
  }
  return { ...data, achievements: [...data.achievements, ...fresh.map((code) => ({ code, earnedAt: now }))] };
}

/* ---------- Reading and writing ---------- */

export function getData(): AppData {
  return state;
}

export function setData(updater: (d: AppData) => AppData) {
  state = awardAchievements(updater(state));
  save();
  listeners.forEach((l) => l());
}

/** Replaces everything (restore from backup, or delete all data). */
export function replaceData(next: AppData) {
  state = next;
  save();
  listeners.forEach((l) => l());
}

export function useAppData(): AppData {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
  );
}

export const storageProblem = () => saveFailed;

export function newId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

type Item<K extends CollectionKey> = AppData[K][number];

export function addItem<K extends CollectionKey>(key: K, item: Item<K>) {
  setData((d) => ({ ...d, [key]: [...(d[key] as Item<K>[]), item] }));
}

export function updateItem<K extends CollectionKey>(key: K, id: string, patch: Partial<Item<K>>) {
  setData((d) => ({
    ...d,
    [key]: (d[key] as Item<K>[]).map((x) => (x.id === id ? { ...x, ...patch } : x)),
  }));
}

export function removeItem<K extends CollectionKey>(key: K, id: string) {
  setData((d) => ({ ...d, [key]: (d[key] as Item<K>[]).filter((x) => x.id !== id) }));
}

export const nowIso = () => new Date().toISOString();
