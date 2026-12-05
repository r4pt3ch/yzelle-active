/**
 * Date helpers.
 *
 * Every activity record stores two things:
 *   1. the exact moment (an ISO timestamp, saved by the database in UTC), and
 *   2. the user's calendar day ("local date", YYYY-MM-DD) in their own timezone.
 *
 * Streaks and weekly totals always use the local date, so daylight-saving
 * changes and travel never break a streak.
 */

function deviceTimeZone(): string | undefined {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    return undefined;
  }
}

/** The phone's own timezone; Australia/Melbourne if it cannot be read. */
export const DEFAULT_TIMEZONE =
  (import.meta.env?.VITE_DEFAULT_TIMEZONE as string | undefined) || deviceTimeZone() || 'Australia/Melbourne';

/** Calendar day (YYYY-MM-DD) of `instant` in `timeZone`. */
export function localDate(instant: Date = new Date(), timeZone: string = DEFAULT_TIMEZONE): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(instant);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

/** Hour of day (0–23) of `instant` in `timeZone`. */
export function localHour(instant: Date = new Date(), timeZone: string = DEFAULT_TIMEZONE): number {
  const hour = new Intl.DateTimeFormat('en-AU', { timeZone, hour: 'numeric', hourCycle: 'h23' }).format(instant);
  return Number(hour);
}

/** Adds whole days to a YYYY-MM-DD string without any timezone drift. */
export function addDays(day: string, amount: number): string {
  const [y, m, d] = day.split('-').map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d + amount));
  return utc.toISOString().slice(0, 10);
}

/** Monday of the week containing `day` (weeks start on Monday in Australia). */
export function startOfWeek(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0 = Sunday
  const offset = weekday === 0 ? -6 : 1 - weekday;
  return addDays(day, offset);
}

/** Friendly greeting based on the local hour. Kept calm and encouraging. */
export function greetingFor(hour: number): string {
  if (hour < 5) return 'Good evening';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

/** e.g. "Saturday 28 November" in the user's timezone. */
export function longDateLabel(instant: Date = new Date(), timeZone: string = DEFAULT_TIMEZONE): string {
  return new Intl.DateTimeFormat('en-AU', {
    timeZone,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(instant);
}

/** Current time as HH:MM in `timeZone`. */
export function localTime(instant: Date = new Date(), timeZone: string = DEFAULT_TIMEZONE): string {
  return new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(instant);
}

/** e.g. "Mon 30 Nov" for a YYYY-MM-DD day. */
export function shortDay(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  return new Intl.DateTimeFormat('en-AU', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' }).format(
    new Date(Date.UTC(y, m - 1, d)),
  );
}

/** Weekday index for a YYYY-MM-DD day: 0 = Monday … 6 = Sunday. */
export function weekdayIndex(day: string): number {
  const [y, m, d] = day.split('-').map(Number);
  return (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
}

/** Whole days from `a` to `b` (b − a). */
export function daysBetween(a: string, b: string): number {
  const toNum = (s: string) => {
    const [y, m, d] = s.split('-').map(Number);
    return Date.UTC(y, m - 1, d) / 86_400_000;
  };
  return Math.round(toNum(b) - toNum(a));
}
