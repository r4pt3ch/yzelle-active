import { useMemo, useState } from 'react';
import { AlertTriangle, ArrowRightLeft, CheckCircle2, ChevronLeft, ChevronRight, Circle, Copy, Moon, Plus, Sparkles, Trash2, X } from 'lucide-react';
import { Button, Card, Section } from '../components/ui';
import { Chips, PageHeader, SelectInput, TextInput, toNumber } from '../components/kit';
import { setPlanStatus } from '../data/actions';
import { getData, newId, nowIso, removeItem, setData, showToast, updateItem, useAppData } from '../data/store';
import type { PlanItem, PlanKind, Profile } from '../data/types';
import { addDays, localDate, shortDay, startOfWeek, weekdayIndex } from '../lib/dates';

const KINDS: { value: PlanKind; label: string }[] = [
  { value: 'workout', label: 'Workout' },
  { value: 'walk', label: 'Walk' },
  { value: 'stretch', label: 'Stretch' },
  { value: 'rest', label: 'Rest day' },
  { value: 'habit', label: 'Habit' },
  { value: 'lifestyle', label: 'Lifestyle' },
];
const TRAINING: PlanKind[] = ['workout', 'walk', 'stretch'];

/**
 * Balanced week from the user's preferences: workouts on preferred days (never two hard
 * days in a row where avoidable), walks on other preferred days, and at least one rest day.
 */
export function suggestWeek(profile: Profile, weekStart: string): Omit<PlanItem, 'id' | 'createdAt'>[] {
  const days = profile.trainingDays.length ? [...profile.trainingDays].sort() : [0, 2, 4];
  const workouts = Math.min(profile.weeklyWorkoutTarget, days.length, 6);
  const minutes = profile.sessionMinutes || 30;
  const out: Omit<PlanItem, 'id' | 'createdAt'>[] = [];
  const picked: number[] = [];
  for (const d of days) if (picked.length < workouts && !picked.includes(d - 1)) picked.push(d);
  for (const d of days) if (picked.length < workouts && !picked.includes(d)) picked.push(d);
  for (let i = 0; i < 7; i++) {
    const date = addDays(weekStart, i);
    if (picked.includes(i)) out.push({ date, kind: 'workout', title: 'Workout', minutes, status: 'planned' });
    else if (days.includes(i)) out.push({ date, kind: 'walk', title: 'Walk', minutes: Math.min(30, minutes), status: 'planned' });
  }
  const used = new Set(out.map((o) => weekdayIndex(o.date)));
  const restDay = [6, 5, 3, 1, 0, 2, 4].find((i) => !used.has(i));
  if (restDay !== undefined) out.push({ date: addDays(weekStart, restDay), kind: 'rest', title: 'Rest day', minutes: null, status: 'planned' });
  else {
    // every day was chosen: turn the last walk into rest so the week stays balanced
    const lastWalk = [...out].reverse().find((o) => o.kind === 'walk');
    if (lastWalk) Object.assign(lastWalk, { kind: 'rest', title: 'Rest day', minutes: null });
  }
  return out.sort((a, b) => (a.date < b.date ? -1 : 1));
}

export function PlanPage() {
  const data = useAppData();
  const today = localDate();
  const [weekStart, setWeekStart] = useState(startOfWeek(today));
  const [adding, setAdding] = useState<string | null>(null);
  const [suggestion, setSuggestion] = useState<Omit<PlanItem, 'id' | 'createdAt'>[] | null>(null);
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const items = useMemo(() => data.plan.filter((p) => p.date >= weekStart && p.date <= addDays(weekStart, 6)), [data.plan, weekStart]);
  const missed = data.plan.filter((p) => p.status === 'planned' && p.date < today && p.date >= addDays(today, -14) && p.kind !== 'rest');
  const trainingDays = new Set(items.filter((i) => TRAINING.includes(i.kind) && i.kind !== 'stretch').map((i) => i.date)).size;
  const hasRest = items.some((i) => i.kind === 'rest');
  const workoutCount = items.filter((i) => i.kind === 'workout').length;

  const addMany = (list: Omit<PlanItem, 'id' | 'createdAt'>[]) => setData((d) => ({ ...d, plan: [...d.plan, ...list.map((x) => ({ ...x, id: newId(), createdAt: nowIso() }))] }));

  const copyLastWeek = () => {
    const last = getData().plan.filter((p) => p.date >= addDays(weekStart, -7) && p.date < weekStart);
    if (last.length === 0) return showToast('Nothing planned last week to copy');
    addMany(last.map((p) => ({ date: addDays(p.date, 7), kind: p.kind, title: p.title, minutes: p.minutes, status: 'planned' })));
    showToast(`Copied ${last.length} items from last week`);
  };

  return (
    <>
      <PageHeader title="My weekly plan" back="/" />
      <div className="mb-4 flex items-center justify-between">
        <button aria-label="Previous week" onClick={() => setWeekStart(addDays(weekStart, -7))} className="grid h-11 w-11 place-items-center rounded-full border border-line/15"><ChevronLeft aria-hidden size={20} /></button>
        <p className="font-medium">{shortDay(weekStart)} – {shortDay(addDays(weekStart, 6))}</p>
        <button aria-label="Next week" onClick={() => setWeekStart(addDays(weekStart, 7))} className="grid h-11 w-11 place-items-center rounded-full border border-line/15"><ChevronRight aria-hidden size={20} /></button>
      </div>

      {(trainingDays > 6 || workoutCount > 6 || (items.length >= 7 && !hasRest)) && (
        <Card className="mb-4 flex gap-3 text-sm">
          <AlertTriangle aria-hidden size={18} className="shrink-0 text-gold-text" />
          <p>This week has no rest day or more than 6 training days. Rest helps your body adapt — consider adding a rest day.</p>
        </Card>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Button variant="secondary" onClick={() => { if (!data.profile) return; const s = suggestWeek(data.profile, weekStart).filter((x) => x.date >= today); if (s.length === 0) showToast('This week is over — try next week'); else setSuggestion(s); }}><Sparkles aria-hidden size={16} /> Suggest</Button>
        <Button variant="secondary" onClick={copyLastWeek}><Copy aria-hidden size={16} /> Repeat last week</Button>
      </div>

      {suggestion && (
        <Card className="mt-4 ring-1 ring-gold">
          <p className="font-medium">Suggested balanced week</p>
          <p className="mb-2 text-xs text-muted">From today onwards. Based on your preferred days, {data.profile?.weeklyWorkoutTarget} workouts a week and {data.profile?.sessionMinutes}-minute sessions. Nothing is added until you choose.</p>
          <ul className="space-y-1 text-sm">{suggestion.map((s, i) => <li key={i}>{shortDay(s.date)} · {s.title}{s.minutes ? ` · ${s.minutes} min` : ''}</li>)}</ul>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Button variant="secondary" onClick={() => setSuggestion(null)}>No thanks</Button>
            <Button onClick={() => { addMany(suggestion); setSuggestion(null); showToast('Added to your plan'); }}>Add to plan</Button>
          </div>
        </Card>
      )}

      {missed.length > 0 && weekStart === startOfWeek(today) && (
        <Section title="Missed — reschedule?">
          <Card className="divide-y divide-line/10 py-1">
            {missed.map((m) => (
              <div key={m.id} className="flex items-center justify-between gap-2 py-2.5">
                <span className="text-sm">{m.title} <span className="text-muted">· {shortDay(m.date)}</span></span>
                <div className="flex gap-1">
                  <button onClick={() => updateItem('plan', m.id, { date: today })} className="min-h-[40px] rounded-full border border-line/20 px-3 text-xs font-semibold">Today</button>
                  <button onClick={() => setPlanStatus(m.id, 'skipped')} className="min-h-[40px] rounded-full px-3 text-xs text-muted">Let go</button>
                </div>
              </div>
            ))}
          </Card>
          <p className="mt-2 text-xs text-muted">Missing a session is part of real life. Move it or let it go — no guilt.</p>
        </Section>
      )}

      <div className="mt-6 space-y-3">
        {days.map((d) => {
          const dayItems = items.filter((i) => i.date === d);
          return (
            <Card key={d} className={d === today ? 'ring-1 ring-accent' : ''}>
              <div className="flex items-center justify-between">
                <p className="font-medium">{shortDay(d)}{d === today ? ' · Today' : ''}</p>
                <button aria-label={`Add to ${shortDay(d)}`} onClick={() => setAdding(adding === d ? null : d)} className="grid h-10 w-10 place-items-center rounded-full border border-line/15"><Plus aria-hidden size={18} /></button>
              </div>
              {dayItems.length === 0 && adding !== d && <p className="mt-1 text-sm text-muted">Nothing planned</p>}
              <ul className="mt-1 divide-y divide-line/10">
                {dayItems.map((p) => <PlanRow key={p.id} p={p} weekStart={weekStart} />)}
              </ul>
              {adding === d && <AddForm date={d} onDone={() => setAdding(null)} />}
            </Card>
          );
        })}
      </div>
    </>
  );
}

function PlanRow({ p, weekStart }: { p: PlanItem; weekStart: string }) {
  const [moving, setMoving] = useState(false);
  const done = p.status === 'done';
  return (
    <li className="py-2">
      <div className="flex items-center gap-2">
        <button role="checkbox" aria-checked={done} aria-label={`${p.title} done`} onClick={() => setPlanStatus(p.id, done ? 'planned' : 'done')} className="grid h-11 w-11 shrink-0 place-items-center">
          {p.kind === 'rest' ? <Moon aria-hidden className="text-gold" /> : done ? <CheckCircle2 aria-hidden className="text-gold" /> : <Circle aria-hidden className="text-muted" />}
        </button>
        <div className="min-w-0 flex-1">
          <p className={`text-[15px] ${done ? 'text-muted line-through' : p.status === 'skipped' ? 'text-muted' : 'font-medium'}`}>{p.title}</p>
          <p className="text-xs text-muted">{p.kind === 'rest' ? 'Rest day · counts towards your streak' : `${KINDS.find((k) => k.value === p.kind)?.label}${p.minutes ? ` · ${p.minutes} min` : ''}${p.status === 'skipped' ? ' · let go' : ''}`}</p>
        </div>
        <button aria-label={`Move ${p.title}`} onClick={() => setMoving(!moving)} className="grid h-10 w-10 place-items-center text-muted"><ArrowRightLeft aria-hidden size={16} /></button>
        <button aria-label={`Delete ${p.title}`} onClick={() => removeItem('plan', p.id)} className="grid h-10 w-10 place-items-center text-muted"><Trash2 aria-hidden size={16} /></button>
      </div>
      {moving && (
        <div className="mt-2 flex flex-wrap gap-1.5 pl-12">
          {Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)).map((d) => (
            <button key={d} disabled={d === p.date} onClick={() => { updateItem('plan', p.id, { date: d, status: 'planned' }); setMoving(false); }} className="min-h-[40px] rounded-full border border-line/20 px-3 text-xs disabled:opacity-30">{shortDay(d).split(' ')[0]}</button>
          ))}
        </div>
      )}
    </li>
  );
}

function AddForm({ date, onDone }: { date: string; onDone: () => void }) {
  const [kind, setKind] = useState<PlanKind>('workout');
  const [title, setTitle] = useState('');
  const [minutes, setMinutes] = useState('30');
  const [repeat, setRepeat] = useState('1');
  const save = () => {
    const weeks = Math.max(1, Math.min(12, Number(repeat)));
    const label = title.trim() || KINDS.find((k) => k.value === kind)!.label;
    setData((d) => ({
      ...d,
      plan: [...d.plan, ...Array.from({ length: weeks }, (_, i) => ({ id: newId(), date: addDays(date, 7 * i), kind, title: label, minutes: kind === 'rest' ? null : toNumber(minutes), status: 'planned' as const, createdAt: nowIso() }))],
    }));
    onDone();
  };
  return (
    <div className="mt-3 border-t border-line/10 pt-3">
      <div className="mb-3 flex items-center justify-between"><p className="text-sm font-medium">Add to {shortDay(date)}</p><button aria-label="Close" onClick={onDone} className="grid h-9 w-9 place-items-center"><X aria-hidden size={16} /></button></div>
      <Chips<PlanKind> label="Activity type" value={[kind]} onChange={(v) => setKind(v[0])} options={KINDS} />
      <div className="mt-3" />
      {kind !== 'rest' && (
        <div className="grid grid-cols-[1fr_6rem] gap-3">
          <TextInput label="Title (optional)" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={KINDS.find((k) => k.value === kind)!.label} />
          <TextInput label="Minutes" inputMode="numeric" value={minutes} onChange={(e) => setMinutes(e.target.value)} />
        </div>
      )}
      <SelectInput label="Repeat" value={repeat} onChange={(e) => setRepeat(e.target.value)} options={[{ value: '1', label: 'Just this week' }, { value: '4', label: 'Weekly for 4 weeks' }, { value: '8', label: 'Weekly for 8 weeks' }]} />
      <Button full onClick={save}>Add</Button>
    </div>
  );
}
