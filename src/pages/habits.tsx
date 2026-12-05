import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, ChevronLeft, ChevronRight, Info, ListChecks, Plus } from 'lucide-react';
import { Button, Card, EmptyState, Section } from '../components/ui';
import { Chips, ConfirmButton, PageHeader, StatTile, TextInput } from '../components/kit';
import { toggleHabit } from '../data/actions';
import { newId, nowIso, removeItem, setData, showToast, updateItem, useAppData } from '../data/store';
import { habitCompletionRate, habitDone, habitLongestStreak, habitStreak } from '../data/stats';
import type { HabitCategory } from '../data/types';
import { addDays, localDate, startOfWeek } from '../lib/dates';
import { TickRow } from './HomePage';
import { NotFound } from './move';

const SUGGESTED: { name: string; category: HabitCategory }[] = [
  { name: 'Walk', category: 'movement' },
  { name: 'Stretch', category: 'movement' },
  { name: 'Exercise', category: 'movement' },
  { name: 'Get outdoors', category: 'movement' },
  { name: 'Drink water', category: 'wellness' },
  { name: 'Regular bedtime', category: 'wellness' },
  { name: 'Practise mindfulness', category: 'wellness' },
  { name: 'Take screen breaks', category: 'wellness' },
  { name: 'Prepare a balanced meal', category: 'lifestyle' },
  { name: 'Read', category: 'lifestyle' },
  { name: 'Journal', category: 'lifestyle' },
  { name: 'Personal development', category: 'lifestyle' },
];

export function HabitsPage() {
  const data = useAppData();
  const today = localDate();
  const habits = data.habits.filter((h) => !h.archivedAt);
  const done = habits.filter((h) => habitDone(data, h.id, today)).length;
  const existing = new Set(habits.map((h) => h.name.toLowerCase()));
  const quick = SUGGESTED.filter((s) => !existing.has(s.name.toLowerCase())).slice(0, 6);

  const quickAdd = (s: (typeof SUGGESTED)[number]) => {
    setData((d) => ({ ...d, habits: [...d.habits, { id: newId(), name: s.name, category: s.category, frequency: 'daily', timesPerWeek: 7, preferredTime: '', createdAt: nowIso(), archivedAt: null }] }));
    showToast(`Added: ${s.name}`);
  };

  return (
    <>
      <PageHeader title="Habits" eyebrow={habits.length ? `${done} of ${habits.length} done today` : 'Small daily wins'} back="/" action={<Link to="/habits/new" aria-label="New habit" className="grid h-11 w-11 place-items-center rounded-full bg-accent text-on-accent"><Plus aria-hidden size={20} /></Link>} />
      {habits.length === 0 ? (
        <EmptyState icon={ListChecks} title="No habits yet" body="Pick one small thing to repeat. You can add more later." action={<Link to="/habits/new" className="text-sm font-semibold underline">Create a habit</Link>} />
      ) : (
        <Card className="divide-y divide-line/10 py-1">
          {habits.map((h) => (
            <div key={h.id} className="flex items-center">
              <div className="flex-1"><TickRow done={habitDone(data, h.id, today)} label={h.name} sub={`${h.frequency === 'daily' ? 'Daily' : `${h.timesPerWeek}× a week`} · streak ${habitStreak(data, h, today)}`} onToggle={() => toggleHabit(h.id, today)} /></div>
              <Link to={`/habits/${h.id}`} aria-label={`${h.name} details`} className="grid h-11 w-9 place-items-center text-muted"><ChevronRight aria-hidden size={18} /></Link>
            </div>
          ))}
        </Card>
      )}
      <p className="mt-3 text-center text-sm text-muted">Progress is built through consistency, not perfection.</p>
      {quick.length > 0 && (
        <Section title="Quick add">
          <div className="flex flex-wrap gap-2">
            {quick.map((s) => (
              <button key={s.name} onClick={() => quickAdd(s)} className="min-h-[44px] rounded-full border border-line/20 px-4 text-sm">+ {s.name}</button>
            ))}
          </div>
        </Section>
      )}
    </>
  );
}

export function HabitFormPage() {
  const { id } = useParams();
  const data = useAppData();
  const navigate = useNavigate();
  const existing = id ? data.habits.find((h) => h.id === id) : undefined;
  const [name, setName] = useState(existing?.name ?? '');
  const [category, setCategory] = useState<HabitCategory>(existing?.category ?? 'movement');
  const [frequency, setFrequency] = useState<'daily' | 'weekly'>(existing?.frequency ?? 'daily');
  const [times, setTimes] = useState(existing?.timesPerWeek && existing.frequency === 'weekly' ? existing.timesPerWeek : 3);
  const [time, setTime] = useState(existing?.preferredTime ?? '');
  const [error, setError] = useState('');
  if (id && !existing) return <NotFound what="habit" back="/habits" />;

  const save = () => {
    if (!name.trim()) return setError('Give your habit a short name.');
    const record = { name: name.trim(), category, frequency, timesPerWeek: frequency === 'daily' ? 7 : times, preferredTime: time };
    if (existing) updateItem('habits', existing.id, record);
    else setData((d) => ({ ...d, habits: [...d.habits, { id: newId(), createdAt: nowIso(), archivedAt: null, ...record }] }));
    showToast('Habit saved');
    navigate(-1);
  };

  return (
    <>
      <PageHeader title={existing ? 'Edit habit' : 'New habit'} back="/habits" />
      <TextInput label="Habit" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Drink water" maxLength={50} />
      <p className="mb-2 text-sm font-medium">Type</p>
      <Chips<HabitCategory> label="Type" value={[category]} onChange={(v) => setCategory(v[0])} options={[{ value: 'movement', label: 'Movement' }, { value: 'wellness', label: 'Wellness' }, { value: 'lifestyle', label: 'Lifestyle' }]} />
      <p className="mb-2 mt-5 text-sm font-medium">How often</p>
      <Chips<'daily' | 'weekly'> label="Frequency" value={[frequency]} onChange={(v) => setFrequency(v[0])} options={[{ value: 'daily', label: 'Every day' }, { value: 'weekly', label: 'Some days a week' }]} />
      {frequency === 'weekly' && (
        <div className="mt-3">
          <Chips<string> label="Times per week" value={[String(times)]} onChange={(v) => setTimes(Number(v[0]))} options={['1', '2', '3', '4', '5', '6'].map((n) => ({ value: n, label: `${n}×` }))} />
        </div>
      )}
      <div className="mt-5" />
      <TextInput label="Preferred time (optional)" type="time" value={time} onChange={(e) => setTime(e.target.value)} hint="Reminder notifications switch on in a later update." />
      {error && <p role="alert" className="mb-4 text-sm text-red-700 dark:text-red-400">{error}</p>}
      <Button full onClick={save}>Save habit</Button>
    </>
  );
}

export function HabitDetailPage() {
  const { id = '' } = useParams();
  const data = useAppData();
  const navigate = useNavigate();
  const today = localDate();
  const [month, setMonth] = useState(today.slice(0, 7));
  const h = data.habits.find((x) => x.id === id);
  if (!h) return <NotFound what="habit" back="/habits" />;
  const rate = habitCompletionRate(data, h, today);
  const last7 = Array.from({ length: 7 }, (_, i) => addDays(today, -i)).filter((d) => habitDone(data, h.id, d)).length;
  const weekCount = Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(today), i)).filter((d) => habitDone(data, h.id, d)).length;

  return (
    <>
      <PageHeader title={h.name} eyebrow={h.frequency === 'daily' ? 'Every day' : `${h.timesPerWeek} times a week`} back="/habits" />
      <div className="grid grid-cols-2 gap-3">
        <StatTile label="Current streak" value={habitStreak(data, h, today)} sub={h.frequency === 'daily' ? 'days' : 'weeks'} />
        <StatTile label="Longest streak" value={h.frequency === 'daily' ? habitLongestStreak(data, h) : '—'} sub={h.frequency === 'daily' ? 'days' : 'weekly habits show weeks'} />
        <StatTile label="This week" value={h.frequency === 'daily' ? `${last7}/7` : `${weekCount}/${h.timesPerWeek}`} sub={h.frequency === 'daily' ? 'last 7 days' : 'Mon–Sun'} />
        <StatTile label="Completion" value={rate == null ? '—' : `${rate}%`} sub={h.frequency === 'daily' ? 'last 30 days' : 'last 8 weeks'} />
      </div>
      <Card className="mt-3 flex gap-2 text-xs text-muted">
        <Info aria-hidden size={16} className="shrink-0" />
        <p>{h.frequency === 'daily' ? 'Completion = days ticked ÷ days since you created the habit (up to the last 30 days).' : 'Completion = weeks you reached your target ÷ weeks since you created the habit (up to the last 8).'} Missing a day never resets your history.</p>
      </Card>
      <Section title="Calendar">
        <MonthGrid month={month} setMonth={setMonth} today={today} isDone={(d) => habitDone(data, h.id, d)} createdOn={h.createdAt.slice(0, 10)} onToggle={(d) => toggleHabit(h.id, d)} />
      </Section>
      <div className="mt-6 space-y-3">
        <Button full variant="secondary" onClick={() => navigate(`/habits/${h.id}/edit`)}>Edit habit</Button>
        <ConfirmButton label="Delete habit and its history" confirmLabel="Tap again to delete" onConfirm={() => { removeItem('habits', h.id); setData((d) => ({ ...d, habitCompletions: d.habitCompletions.filter((c) => c.habitId !== h.id) })); navigate('/habits', { replace: true }); }} />
      </div>
    </>
  );
}

/** Month calendar: filled tick = done, outline = scheduled/not done, dot = before the habit existed. */
export function MonthGrid({ month, setMonth, today, isDone, createdOn, onToggle }: { month: string; setMonth: (m: string) => void; today: string; isDone: (d: string) => boolean; createdOn?: string; onToggle?: (d: string) => void }) {
  const first = `${month}-01`;
  const gridStart = startOfWeek(first);
  const [y, m] = month.split('-').map(Number);
  const label = new Intl.DateTimeFormat('en-AU', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, 1)));
  const shift = (n: number) => {
    const d = new Date(Date.UTC(y, m - 1 + n, 1));
    setMonth(d.toISOString().slice(0, 7));
  };
  const days = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i)).filter((d, i) => i < 35 || d.slice(0, 7) === month);
  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <button aria-label="Previous month" onClick={() => shift(-1)} className="grid h-10 w-10 place-items-center"><ChevronLeft aria-hidden size={20} /></button>
        <p className="font-medium">{label}</p>
        <button aria-label="Next month" onClick={() => shift(1)} disabled={month >= today.slice(0, 7)} className="grid h-10 w-10 place-items-center disabled:opacity-30"><ChevronRight aria-hidden size={20} /></button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[11px] uppercase text-muted">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i}>{d}</span>)}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {days.map((d) => {
          const inMonth = d.slice(0, 7) === month;
          const future = d > today;
          const done = isDone(d);
          const before = createdOn ? d < createdOn : false;
          const status = done ? 'done' : future ? 'upcoming' : before ? 'before start' : 'not done';
          return (
            <button
              key={d}
              disabled={!onToggle || future || !inMonth}
              onClick={() => onToggle?.(d)}
              aria-label={`${d}: ${status}`}
              className={`relative grid aspect-square place-items-center rounded-full text-sm tabular ${!inMonth ? 'opacity-0' : ''} ${done ? 'bg-gold/25 font-semibold' : ''} ${d === today ? 'ring-1 ring-accent' : ''} ${future ? 'text-muted/50' : ''}`}
            >
              {Number(d.slice(8))}
              {done && <CheckCircle2 aria-hidden size={10} className="absolute bottom-1 text-gold-text" />}
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-muted">Highlighted with a tick = done. Tap a past day to correct it.</p>
    </Card>
  );
}

