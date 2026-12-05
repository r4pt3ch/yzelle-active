import { useMemo, useState } from 'react';
import { Award, ChevronLeft, ChevronRight, Info, ListChecks, Lock, Target, Trophy } from 'lucide-react';
import { Card, ComingSoon, ScreenHeader, Section } from '../components/ui';
import { Chips, LinkRow, PageHeader, StatTile, TextInput } from '../components/kit';
import { achievements } from '../data/content';
import { useAppData } from '../data/store';
import { currentStreak, longestStreak, streakDays, sumRange, totalsByDay } from '../data/stats';
import { useUnits } from '../hooks/useUnits';
import { addDays, daysBetween, localDate, shortDay, startOfWeek } from '../lib/dates';
import { formatDistance } from '../lib/units';
import { MonthGrid } from './habits';

type Mode = 'week' | 'month' | 'custom';

function periodFor(mode: Mode, anchor: string, custom: [string, string]): [string, string] {
  if (mode === 'week') {
    const s = startOfWeek(anchor);
    return [s, addDays(s, 6)];
  }
  if (mode === 'month') {
    const [y, m] = anchor.split('-').map(Number);
    const start = `${anchor.slice(0, 7)}-01`;
    const end = new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
    return [start, end];
  }
  return custom[0] <= custom[1] ? custom : [custom[1], custom[0]];
}

export function ProgressPage() {
  const data = useAppData();
  const { units } = useUnits();
  const today = localDate();
  const [mode, setMode] = useState<Mode>('week');
  const [anchor, setAnchor] = useState(today);
  const [custom, setCustom] = useState<[string, string]>([addDays(today, -13), today]);
  const [calMonth, setCalMonth] = useState(today.slice(0, 7));

  const byDay = useMemo(() => totalsByDay(data), [data]);
  const counted = useMemo(() => streakDays(data), [data]);
  const [from, to] = periodFor(mode, anchor, custom);
  const length = daysBetween(from, to) + 1;
  const prevFrom = mode === 'month' ? periodFor('month', addDays(from, -1), custom)[0] : addDays(from, -length);
  const prevTo = addDays(from, -1);
  const cur = sumRange(byDay, from, to);
  const prev = sumRange(byDay, prevFrom, prevTo);
  const habitsDone = data.habitCompletions.filter((c) => c.date >= from && c.date <= to).length;
  const prevHabits = data.habitCompletions.filter((c) => c.date >= prevFrom && c.date <= prevTo).length;
  const trainingMin = data.workouts.filter((w) => w.date >= from && w.date <= to).reduce((s, w) => s + w.durationMin, 0);
  const days = Array.from({ length }, (_, i) => addDays(from, i));
  const maxMin = Math.max(1, ...days.map((d) => byDay.get(d)?.minutes ?? 0));
  const shift = (n: number) => setAnchor(mode === 'week' ? addDays(anchor, 7 * n) : periodFor('month', n < 0 ? addDays(from, -1) : addDays(to, 1), custom)[0]);
  const hasData = byDay.size > 0 || data.habitCompletions.length > 0;

  return (
    <>
      <ScreenHeader eyebrow="Your progress" title="Progress" />
      <Chips<Mode> label="Period" value={[mode]} onChange={(v) => { setMode(v[0]); setAnchor(today); }} options={[{ value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }, { value: 'custom', label: 'Custom' }]} />
      {mode === 'custom' ? (
        <div className="mt-4 grid grid-cols-2 gap-3">
          <TextInput label="From" type="date" value={custom[0]} max={today} onChange={(e) => setCustom([e.target.value || custom[0], custom[1]])} />
          <TextInput label="To" type="date" value={custom[1]} max={today} onChange={(e) => setCustom([custom[0], e.target.value || custom[1]])} />
        </div>
      ) : (
        <div className="my-4 flex items-center justify-between">
          <button aria-label="Previous period" onClick={() => shift(-1)} className="grid h-11 w-11 place-items-center rounded-full border border-line/15"><ChevronLeft aria-hidden size={20} /></button>
          <p className="font-medium">{shortDay(from)} – {shortDay(to)}</p>
          <button aria-label="Next period" disabled={to >= today} onClick={() => shift(1)} className="grid h-11 w-11 place-items-center rounded-full border border-line/15 disabled:opacity-30"><ChevronRight aria-hidden size={20} /></button>
        </div>
      )}

      {!hasData && <Card className="mb-4 text-sm text-muted">Your charts fill in as you log walks, workouts, sessions and habits. Nothing here is estimated.</Card>}

      <div className="grid grid-cols-2 gap-3">
        <StatTile label="Active minutes" value={cur.minutes} sub={compare(cur.minutes, prev.minutes)} />
        <StatTile label="Workouts" value={cur.workouts} sub={compare(cur.workouts, prev.workouts)} />
        <StatTile label="Walks" value={cur.walks} sub={`${formatDistance(cur.distanceM, units)} · ${compare(cur.walks, prev.walks)}`} />
        <StatTile label="Habits ticked" value={habitsDone} sub={compare(habitsDone, prevHabits)} />
        <StatTile label="Training time" value={`${trainingMin} min`} sub="from workouts" />
        <StatTile label="Challenges" value={cur.challenges} sub={compare(cur.challenges, prev.challenges)} />
      </div>

      <Section title="Active minutes per day">
        <Card>
          <div className="flex h-40 items-end gap-[3px]" role="img" aria-label={`Active minutes per day from ${shortDay(from)} to ${shortDay(to)}; highest ${maxMin} minutes`}>
            {days.map((d) => {
              const v = byDay.get(d)?.minutes ?? 0;
              return (
                <div key={d} className="flex h-full flex-1 flex-col justify-end" title={`${shortDay(d)}: ${v} min`}>
                  <div className={`w-full rounded-t-sm ${d === today ? 'bg-gold' : 'bg-accent'} ${v === 0 ? 'opacity-20' : ''}`} style={{ height: `${v === 0 ? 2 : Math.max(4, (v / maxMin) * 100)}%` }} />
                </div>
              );
            })}
          </div>
          <div className="mt-2 flex justify-between text-[11px] text-muted">
            <span>{shortDay(from)}</span>
            <span>Highest: {maxMin === 1 && cur.minutes === 0 ? 0 : maxMin} min</span>
            <span>{shortDay(to)}</span>
          </div>
        </Card>
      </Section>

      <Section title="Consistency">
        <div className="grid grid-cols-2 gap-3">
          <StatTile label="Current streak" value={currentStreak(counted, today)} sub="days" />
          <StatTile label="Longest streak" value={longestStreak(counted)} sub="days" />
        </div>
        <div className="mt-3">
          <MonthGrid month={calMonth} setMonth={setCalMonth} today={today} isDone={(d) => counted.has(d)} />
        </div>
      </Section>

      <Section title="Explore">
        <Card className="divide-y divide-line/10 py-1">
          <LinkRow to="/goals" icon={Target} title="Goals" body={`${data.goals.filter((g) => g.status === 'active').length} active`} />
          <LinkRow to="/achievements" icon={Trophy} title="Achievements" body={`${data.achievements.length} of ${achievements.length} badges`} />
          <LinkRow to="/habits" icon={ListChecks} title="Habits" body="Streaks, calendar and completion rates" />
          <LinkRow to="/train/records" icon={Award} title="Personal records" body="Your own bests" />
        </Card>
      </Section>

      <details className="mt-6 rounded-card border border-line/10 p-4 text-sm">
        <summary className="flex min-h-[32px] cursor-pointer items-center gap-2 font-medium"><Info aria-hidden size={16} /> How these numbers are calculated</summary>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-muted">
          <li>Active minutes = walk durations + timed sessions + workout durations + minutes credited when you mark a timed challenge complete.</li>
          <li>Weeks run Monday to Sunday, using your phone's timezone, so daylight saving never moves an activity to the wrong day.</li>
          <li>Streak days = any day with logged activity, plus planned or recorded rest days.</li>
          <li>Comparisons are against the previous period of the same length — only against yourself.</li>
          <li>Nothing is estimated: no calories, body weight or step guesses.</li>
        </ul>
      </details>
      <p className="mt-4 text-center text-xs text-muted">PDF progress reports and weekly summaries arrive in a later update.</p>
    </>
  );
}

function compare(cur: number, prev: number): string {
  if (prev === 0 && cur === 0) return 'same as before';
  if (prev === 0) return 'up from 0 last period';
  const pct = Math.round(((cur - prev) / prev) * 100);
  return pct === 0 ? 'same as last period' : `${pct > 0 ? '+' : ''}${pct}% vs last period`;
}


/* ---------- Achievements ---------- */

export function AchievementsPage() {
  const data = useAppData();
  const earned = new Map(data.achievements.map((a) => [a.code, a.earnedAt]));
  return (
    <>
      <PageHeader title="Achievements" eyebrow={`${earned.size} of ${achievements.length} earned`} back="/progress" />
      <p className="mb-4 text-sm text-muted">Badges reward showing up and consistency — never body shape or extreme effort.</p>
      <div className="grid grid-cols-2 gap-3">
        {achievements.map((a) => {
          const at = earned.get(a.code);
          return (
            <Card key={a.code} className={`flex flex-col items-center text-center ${at ? 'ring-1 ring-gold' : ''}`}>
              <span className={`mb-3 grid h-16 w-16 place-items-center rounded-full ${at ? 'bg-gold/20' : 'border border-dashed border-line/25'}`}>
                {at ? <Trophy aria-hidden className="text-gold-text" size={28} /> : <Lock aria-hidden className="text-muted" size={22} />}
              </span>
              <p className="font-medium leading-tight">{a.name}</p>
              <p className="mt-1 text-xs text-muted">{at ? `Earned ${new Date(at).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' })}` : a.how_to_earn}</p>
            </Card>
          );
        })}
      </div>
      <Card className="mt-6 flex items-center justify-between gap-3 text-sm">
        <span>Active Points and levels (Starter → Limitless)</span>
        <ComingSoon label="Later update" />
      </Card>
      <p className="mt-3 text-center text-xs text-muted">Badge artwork from Canva will replace these icons.</p>
    </>
  );
}

