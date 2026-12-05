import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Award, CheckCircle2, Circle, Copy, Dumbbell, History, LayoutList, Library, Pencil, Play, Plus, Search, Trash2, X } from 'lucide-react';
import { Button, Card, EmptyState, ScreenHeader, Section } from '../components/ui';
import { ConfirmButton, LinkRow, PageHeader, SelectInput, StatTile, Tag, TextArea, TextInput, toNumber } from '../components/kit';
import { RestBar, clock } from '../components/Timer';
import { builtInTemplates, categoryLabel, exerciseBySlug, exercises, type Template } from '../data/content';
import { getData, newId, nowIso, removeItem, setData, showToast, updateItem, useAppData } from '../data/store';
import { exerciseRecords, mostWorkoutsInAWeek, sumRange, totalsByDay, weekRange } from '../data/stats';
import type { AppData, CustomTemplate, TemplateExercise, Workout, WorkoutDraft, WorkoutExercise } from '../data/types';
import { useUnits } from '../hooks/useUnits';
import { localDate, localTime, shortDay } from '../lib/dates';
import { formatWeight, weightToKg, type UnitSystem } from '../lib/units';
import { NotFound, SafetyNote, ImageSlot } from './move';

const CATEGORIES = ['strength', 'full_body', 'upper_body', 'lower_body', 'core', 'cardio', 'running', 'pilates', 'yoga', 'home', 'gym', 'active_recovery'];

export function allTemplates(data: AppData): Template[] {
  return [
    ...data.customTemplates.map((t) => ({ id: t.id, name: t.name, category: t.category, description: t.description, difficulty: 'beginner' as const, estimatedMinutes: t.estimatedMinutes, environment: 'any', exercises: t.exercises, custom: true })),
    ...builtInTemplates,
  ];
}

const exName = (slug: string) => exerciseBySlug.get(slug)?.name ?? slug;
const firstNumber = (reps: string) => {
  const m = reps.match(/\d+/);
  return m ? Number(m[0]) : null;
};
const displayKg = (kg: number | null, units: UnitSystem) => (kg == null ? '' : units === 'metric' ? String(kg) : String(Math.round((kg / 0.45359237) * 10) / 10));

/* ---------- Train dashboard ---------- */

export function TrainPage() {
  const data = useAppData();
  const navigate = useNavigate();
  const today = localDate();
  const [ws, we] = weekRange(today);
  const week = sumRange(totalsByDay(data), ws, we);
  const recent = [...data.workouts].sort((a, b) => (a.date + a.startTime < b.date + b.startTime ? 1 : -1)).slice(0, 3);
  const templates = allTemplates(data);
  const target = data.profile?.weeklyWorkoutTarget ?? 0;

  return (
    <>
      <ScreenHeader eyebrow="Structured training" title="Train" />
      {data.workoutDraft && (
        <Card className="mb-4 flex items-center justify-between gap-3 ring-1 ring-gold">
          <div>
            <p className="font-medium">Workout in progress</p>
            <p className="text-sm text-muted">{data.workoutDraft.name}</p>
          </div>
          <Button onClick={() => navigate('/train/log')}>Resume</Button>
        </Card>
      )}
      <div className="grid grid-cols-2 gap-3">
        <StatTile label="This week" value={`${week.workouts}${target ? ` / ${target}` : ''}`} sub="workouts" />
        <StatTile label="Total logged" value={data.workouts.length} sub="workouts" />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Button onClick={() => navigate('/train/log?new=1')}><Plus aria-hidden size={18} /> Log workout</Button>
        <Button variant="secondary" onClick={() => navigate('/train/exercises')}><Library aria-hidden size={18} /> Exercises</Button>
      </div>

      <Section title="Workout templates" aside={<Link to="/train/template/new" className="text-sm font-medium text-gold-text">Create</Link>}>
        <div className="space-y-3">
          {templates.map((t) => (
            <Link key={t.id} to={`/train/template/${t.id}`} className="block">
              <Card>
                <div className="flex items-start justify-between gap-3">
                  <p className="font-medium">{t.name}</p>
                  <Tag>{t.custom ? 'Mine' : `${t.estimatedMinutes} min`}</Tag>
                </div>
                <p className="mt-1 text-sm text-muted">{t.description || `${t.exercises.length} exercises`}</p>
              </Card>
            </Link>
          ))}
        </div>
      </Section>

      <Section title="Recent workouts" aside={<Link to="/train/history" className="text-sm font-medium text-gold-text">History</Link>}>
        {recent.length === 0 ? (
          <EmptyState icon={Dumbbell} title="No workouts yet" body="Start a template or log your own session. Your history and personal records build from here." />
        ) : (
          <Card className="divide-y divide-line/10 py-1">{recent.map((w) => <WorkoutRow key={w.id} w={w} />)}</Card>
        )}
      </Section>

      <Section title="More">
        <Card className="divide-y divide-line/10 py-1">
          <LinkRow to="/train/records" icon={Award} title="Personal records" body="Your own bests, never targets" />
          <LinkRow to="/train/history" icon={History} title="Workout history" body="Weekly and monthly frequency" />
          <LinkRow to="/train/exercises" icon={LayoutList} title="Exercise library" body={`${exercises.length} exercises with instructions`} />
        </Card>
      </Section>
    </>
  );
}

function WorkoutRow({ w }: { w: Workout }) {
  const sets = w.exercises.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0);
  return <LinkRow to={`/train/workout/${w.id}`} title={w.name} body={`${shortDay(w.date)} · ${w.durationMin} min · ${sets} sets`} />;
}

/* ---------- Template detail ---------- */

export function TemplateDetailPage() {
  const { id = '' } = useParams();
  const data = useAppData();
  const navigate = useNavigate();
  const t = allTemplates(data).find((x) => x.id === id);
  if (!t) return <NotFound what="template" back="/train" />;

  const duplicate = () => {
    const copy: CustomTemplate = { id: newId(), name: `${t.name} (my version)`, category: t.category, description: t.description, estimatedMinutes: t.estimatedMinutes, basedOn: t.custom ? null : t.id, exercises: t.exercises.map((e) => ({ ...e })), createdAt: nowIso() };
    setData((d) => ({ ...d, customTemplates: [copy, ...d.customTemplates] }));
    showToast('Copy saved to your templates');
    navigate(`/train/template/${copy.id}/edit`);
  };

  return (
    <>
      <PageHeader title={t.name} eyebrow={`${categoryLabel(t.category)} · about ${t.estimatedMinutes} min`} back="/train" />
      {t.description && <p className="text-muted">{t.description}</p>}
      <Section title={`${t.exercises.length} exercises`}>
        <Card className="divide-y divide-line/10 py-1">
          {t.exercises.map((e, i) => (
            <Link key={i} to={`/train/exercise/${e.exercise}`} className="flex items-center justify-between gap-3 py-3">
              <span className="font-medium">{exName(e.exercise)}</span>
              <span className="text-sm tabular text-muted">{e.sets} × {e.reps} · rest {e.rest_seconds}s</span>
            </Link>
          ))}
        </Card>
      </Section>
      <div className="mt-6 space-y-3">
        <Button full onClick={() => navigate(`/train/log?template=${t.id}`)}><Play aria-hidden size={18} /> Start workout</Button>
        {t.custom ? (
          <>
            <Button full variant="secondary" onClick={() => navigate(`/train/template/${t.id}/edit`)}><Pencil aria-hidden size={16} /> Edit template</Button>
            <Button full variant="secondary" onClick={duplicate}><Copy aria-hidden size={16} /> Duplicate</Button>
            <ConfirmButton label="Delete template" confirmLabel="Tap again to delete" onConfirm={() => { setData((d) => ({ ...d, customTemplates: d.customTemplates.filter((x) => x.id !== t.id) })); navigate('/train', { replace: true }); }} />
          </>
        ) : (
          <Button full variant="secondary" onClick={duplicate}><Copy aria-hidden size={16} /> Customise (saves your own copy)</Button>
        )}
      </div>
    </>
  );
}

/* ---------- Create / edit own template ---------- */

export function TemplateEditPage() {
  const { id } = useParams();
  const data = useAppData();
  const navigate = useNavigate();
  const existing = id ? data.customTemplates.find((t) => t.id === id) : undefined;
  const [name, setName] = useState(existing?.name ?? '');
  const [category, setCategory] = useState(existing?.category ?? 'full_body');
  const [minutes, setMinutes] = useState(String(existing?.estimatedMinutes ?? 30));
  const [items, setItems] = useState<TemplateExercise[]>(existing?.exercises ?? []);
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState('');
  if (id && !existing) return <NotFound what="template" back="/train" />;

  const save = () => {
    if (!name.trim()) return setError('Give your template a name.');
    if (items.length === 0) return setError('Add at least one exercise.');
    const record = { name: name.trim(), category, estimatedMinutes: toNumber(minutes) ?? 30, exercises: items, description: existing?.description ?? '' };
    if (existing) updateItem('customTemplates', existing.id, record);
    else setData((d) => ({ ...d, customTemplates: [{ id: newId(), basedOn: null, createdAt: nowIso(), ...record }, ...d.customTemplates] }));
    showToast('Template saved');
    navigate('/train', { replace: true });
  };
  const patch = (i: number, p: Partial<TemplateExercise>) => setItems(items.map((x, j) => (j === i ? { ...x, ...p } : x)));

  return (
    <>
      <PageHeader title={existing ? 'Edit template' : 'New template'} back="/train" />
      <TextInput label="Name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
      <div className="grid grid-cols-2 gap-3">
        <SelectInput label="Category" value={category} onChange={(e) => setCategory(e.target.value)} options={CATEGORIES.map((c) => ({ value: c, label: categoryLabel(c) }))} />
        <TextInput label="Minutes" inputMode="numeric" value={minutes} onChange={(e) => setMinutes(e.target.value)} />
      </div>
      <Section title="Exercises">
        <div className="space-y-3">
          {items.map((e, i) => (
            <Card key={i}>
              <div className="flex items-center justify-between">
                <p className="font-medium">{exName(e.exercise)}</p>
                <button aria-label={`Remove ${exName(e.exercise)}`} onClick={() => setItems(items.filter((_, j) => j !== i))} className="grid h-10 w-10 place-items-center rounded-full"><Trash2 aria-hidden size={18} /></button>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2">
                <TextInput label="Sets" inputMode="numeric" value={String(e.sets)} onChange={(ev) => patch(i, { sets: Math.max(1, Math.min(10, toNumber(ev.target.value) ?? 1)) })} />
                <TextInput label="Reps" value={e.reps} onChange={(ev) => patch(i, { reps: ev.target.value })} />
                <TextInput label="Rest (s)" inputMode="numeric" value={String(e.rest_seconds)} onChange={(ev) => patch(i, { rest_seconds: toNumber(ev.target.value) ?? 60 })} />
              </div>
            </Card>
          ))}
        </div>
        {picking ? (
          <ExercisePicker onPick={(slug) => { const ex = exerciseBySlug.get(slug)!; setItems([...items, { exercise: slug, sets: ex.recommended_sets, reps: ex.recommended_reps, rest_seconds: 60 }]); setPicking(false); }} onClose={() => setPicking(false)} />
        ) : (
          <Button full variant="secondary" className="mt-3" onClick={() => setPicking(true)}><Plus aria-hidden size={18} /> Add exercise</Button>
        )}
      </Section>
      {error && <p role="alert" className="mt-4 text-sm text-red-700 dark:text-red-400">{error}</p>}
      <Button full className="mt-6" onClick={save}>Save template</Button>
    </>
  );
}

function ExercisePicker({ onPick, onClose }: { onPick: (slug: string) => void; onClose: () => void }) {
  const [q, setQ] = useState('');
  const list = exercises.filter((e) => e.name.toLowerCase().includes(q.toLowerCase()) || e.muscle_groups.some((m) => m.includes(q.toLowerCase())));
  return (
    <Card className="mt-3">
      <div className="flex items-center gap-2">
        <Search aria-hidden size={18} className="text-muted" />
        <input autoFocus aria-label="Search exercises" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search exercise or muscle" className="min-h-[44px] flex-1 bg-transparent text-base" />
        <button aria-label="Close" onClick={onClose} className="grid h-10 w-10 place-items-center"><X aria-hidden size={18} /></button>
      </div>
      <div className="mt-2 max-h-72 divide-y divide-line/10 overflow-y-auto">
        {list.map((e) => (
          <button key={e.slug} onClick={() => onPick(e.slug)} className="flex min-h-[48px] w-full items-center justify-between py-2 text-left">
            <span className="font-medium">{e.name}</span>
            <span className="text-xs text-muted">{e.category}</span>
          </button>
        ))}
      </div>
    </Card>
  );
}

/* ---------- Workout logger ---------- */

function draftFromTemplate(t: Template | undefined): WorkoutDraft {
  return {
    id: newId(),
    date: localDate(),
    startTime: localTime(),
    startedAt: nowIso(),
    name: t?.name ?? 'My workout',
    category: t?.category ?? 'full_body',
    templateId: t?.id ?? null,
    notes: '',
    exercises: (t?.exercises ?? []).map((e) => ({
      exerciseSlug: e.exercise,
      restSec: e.rest_seconds,
      sets: Array.from({ length: e.sets }, () => ({ reps: firstNumber(e.reps), weightKg: null, done: false })),
    })),
  };
}

const setDraft = (fn: (d: WorkoutDraft) => WorkoutDraft) => setData((d) => (d.workoutDraft ? { ...d, workoutDraft: fn(d.workoutDraft) } : d));

export function WorkoutLoggerPage() {
  const data = useAppData();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { units } = useUnits();
  const [picking, setPicking] = useState(false);
  const [rest, setRest] = useState<{ key: number; sec: number } | null>(null);
  const [finishing, setFinishing] = useState(false);
  const [now, setNow] = useState(Date.now());
  const draft = data.workoutDraft;

  useEffect(() => {
    if (!getData().workoutDraft) {
      const t = allTemplates(getData()).find((x) => x.id === params.get('template'));
      setData((d) => ({ ...d, workoutDraft: draftFromTemplate(t) }));
    }
  }, [params]);

  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  if (!draft) return null;
  const elapsedSec = (now - Date.parse(draft.startedAt)) / 1000;

  const patchEx = (i: number, fn: (e: WorkoutExercise) => WorkoutExercise) => setDraft((d) => ({ ...d, exercises: d.exercises.map((e, j) => (j === i ? fn(e) : e)) }));

  return (
    <>
      <PageHeader title="Workout" eyebrow={`In progress · ${clock(elapsedSec)}`} back="/train" />
      <TextInput label="Workout name" value={draft.name} onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))} />
      <SelectInput label="Category" value={draft.category} onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value }))} options={CATEGORIES.map((c) => ({ value: c, label: categoryLabel(c) }))} />

      <div className="space-y-4">
        {draft.exercises.map((ex, i) => (
          <Card key={i}>
            <div className="flex items-center justify-between gap-2">
              <Link to={`/train/exercise/${ex.exerciseSlug}`} className="font-medium underline-offset-2 hover:underline">{exName(ex.exerciseSlug)}</Link>
              <button aria-label={`Remove ${exName(ex.exerciseSlug)}`} onClick={() => setDraft((d) => ({ ...d, exercises: d.exercises.filter((_, j) => j !== i) }))} className="grid h-10 w-10 place-items-center rounded-full text-muted"><Trash2 aria-hidden size={18} /></button>
            </div>
            <div className="mt-2 grid grid-cols-[1.75rem_minmax(0,1fr)_minmax(0,1fr)_2.75rem] items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">
              <span>Set</span><span>Reps</span><span>{units === 'metric' ? 'kg' : 'lb'}</span><span className="text-center">Done</span>
            </div>
            {ex.sets.map((s, k) => (
              <div key={k} className="mt-2 grid grid-cols-[1.75rem_minmax(0,1fr)_minmax(0,1fr)_2.75rem] items-center gap-2">
                <span className="text-sm tabular text-muted">{k + 1}</span>
                <input aria-label={`Set ${k + 1} reps`} inputMode="numeric" value={s.reps ?? ''} onChange={(e) => patchEx(i, (x) => ({ ...x, sets: x.sets.map((y, m) => (m === k ? { ...y, reps: toNumber(e.target.value) } : y)) }))} className="min-h-[44px] w-full min-w-0 rounded-field border border-line/20 bg-bg px-3 text-base tabular" />
                <input aria-label={`Set ${k + 1} weight`} inputMode="decimal" placeholder="—" value={displayKg(s.weightKg, units)} onChange={(e) => {
                    const v = toNumber(e.target.value);
                    const kg = v == null ? null : Math.round(weightToKg(v, units) * 100) / 100;
                    // later empty, unticked sets take the same weight to save typing
                    patchEx(i, (x) => ({ ...x, sets: x.sets.map((y, m) => (m === k || (m > k && !y.done && y.weightKg == null && kg != null) ? { ...y, weightKg: kg } : y)) }));
                  }} className="min-h-[44px] w-full min-w-0 rounded-field border border-line/20 bg-bg px-3 text-base tabular" />
                <button
                  role="checkbox"
                  aria-checked={s.done}
                  aria-label={`Set ${k + 1} done`}
                  onClick={() => {
                    patchEx(i, (x) => ({ ...x, sets: x.sets.map((y, m) => (m === k ? { ...y, done: !y.done } : y)) }));
                    if (!s.done && ex.restSec > 0) setRest({ key: Date.now(), sec: ex.restSec });
                  }}
                  className="grid h-11 w-11 place-items-center justify-self-center"
                >
                  {s.done ? <CheckCircle2 className="text-gold" aria-hidden /> : <Circle className="text-muted" aria-hidden />}
                </button>
              </div>
            ))}
            <button onClick={() => patchEx(i, (x) => ({ ...x, sets: [...x.sets, { ...(x.sets.at(-1) ?? { reps: null, weightKg: null }), done: false }] }))} className="mt-3 min-h-[44px] text-sm font-semibold text-gold-text">
              + Add set
            </button>
          </Card>
        ))}
      </div>

      {picking ? (
        <ExercisePicker onPick={(slug) => { const e = exerciseBySlug.get(slug)!; setDraft((d) => ({ ...d, exercises: [...d.exercises, { exerciseSlug: slug, restSec: 60, sets: Array.from({ length: e.recommended_sets }, () => ({ reps: firstNumber(e.recommended_reps), weightKg: null, done: false })) }] })); setPicking(false); }} onClose={() => setPicking(false)} />
      ) : (
        <Button full variant="secondary" className="mt-4" onClick={() => setPicking(true)}><Plus aria-hidden size={18} /> Add exercise</Button>
      )}

      <TextArea label="Notes (optional)" value={draft.notes} onChange={(e) => setDraft((d) => ({ ...d, notes: e.target.value }))} placeholder="How did it feel?" maxLength={1000} />

      {finishing ? (
        <FinishPanel draft={draft} elapsedMin={Math.max(1, Math.round(elapsedSec / 60))} onCancel={() => setFinishing(false)} onSaved={(id) => navigate(`/train/workout/${id}?new=1`, { replace: true })} />
      ) : (
        <div className="space-y-3">
          <Button full onClick={() => setFinishing(true)}>Finish workout</Button>
          <ConfirmButton label="Discard workout" confirmLabel="Tap again to discard" onConfirm={() => { setData((d) => ({ ...d, workoutDraft: null })); navigate('/train', { replace: true }); }} />
        </div>
      )}
      {rest && <RestBar key={rest.key} seconds={rest.sec} onClose={() => setRest(null)} />}
    </>
  );
}

function FinishPanel({ draft, elapsedMin, onCancel, onSaved }: { draft: WorkoutDraft; elapsedMin: number; onCancel: () => void; onSaved: (id: string) => void }) {
  const [duration, setDuration] = useState(String(elapsedMin));
  const doneSets = draft.exercises.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0);
  const save = () => {
    const mins = Math.max(1, Math.min(600, Math.round(toNumber(duration) ?? elapsedMin)));
    const { startedAt: _ignored, ...rest } = draft;
    void _ignored;
    const workout: Workout = { ...rest, name: draft.name.trim() || 'My workout', durationMin: mins, createdAt: nowIso(), exercises: draft.exercises.map((e) => ({ ...e, sets: e.sets.filter((s) => s.done || s.reps != null) })).filter((e) => e.sets.length > 0) };
    setData((d) => ({ ...d, workouts: [...d.workouts, workout], workoutDraft: null }));
    onSaved(workout.id);
  };
  return (
    <Card className="mt-2">
      <p className="font-medium">Finish and save</p>
      <p className="mb-3 text-sm text-muted">{doneSets} {doneSets === 1 ? 'set' : 'sets'} ticked as done.{doneSets === 0 ? ' You can still save the session.' : ''}</p>
      <TextInput label="Duration (minutes)" inputMode="numeric" value={duration} onChange={(e) => setDuration(e.target.value)} />
      <div className="grid grid-cols-2 gap-3">
        <Button variant="secondary" onClick={onCancel}>Keep going</Button>
        <Button onClick={save}>Save</Button>
      </div>
    </Card>
  );
}

/* ---------- Saved workout ---------- */

export function WorkoutDetailPage() {
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  const data = useAppData();
  const navigate = useNavigate();
  const { units } = useUnits();
  const w = data.workouts.find((x) => x.id === id);
  const [editing, setEditing] = useState(false);
  const [date, setDate] = useState(w?.date ?? '');
  const [duration, setDuration] = useState(String(w?.durationMin ?? ''));
  const [notes, setNotes] = useState(w?.notes ?? '');
  const prsHere = useMemo(() => {
    if (!w) return [];
    const before = exerciseRecords(data.workouts.filter((x) => x.id !== w.id));
    const after = exerciseRecords(data.workouts);
    return after.filter((r) => w.exercises.some((e) => e.exerciseSlug === r.exerciseSlug)).filter((r) => {
      const b = before.find((x) => x.exerciseSlug === r.exerciseSlug);
      if (!b) return false;
      return (r.heaviestKg ?? 0) > (b.heaviestKg ?? 0) || ((r.heaviestKg ?? 0) === 0 && (r.mostReps ?? 0) > (b.mostReps ?? 0));
    });
  }, [data.workouts, w]);
  if (!w) return <NotFound what="workout" back="/train/history" />;

  return (
    <>
      <PageHeader title={w.name} eyebrow={`${shortDay(w.date)} · ${w.durationMin} min · ${categoryLabel(w.category)}`} back="/train/history" />
      {params.get('new') && <Card className="mb-4 flex items-center gap-3 ring-1 ring-gold"><CheckCircle2 aria-hidden className="text-gold" /> Workout saved. Every session counts.</Card>}
      {prsHere.length > 0 && (
        <Card className="mb-4 flex gap-3">
          <Award aria-hidden className="shrink-0 text-gold" />
          <p className="text-sm">New personal record{prsHere.length > 1 ? 's' : ''}: {prsHere.map((r) => exName(r.exerciseSlug)).join(', ')}.</p>
        </Card>
      )}
      <div className="space-y-3">
        {w.exercises.map((e, i) => (
          <Card key={i}>
            <p className="font-medium">{exName(e.exerciseSlug)}</p>
            <ul className="mt-2 space-y-1 text-sm tabular">
              {e.sets.map((s, k) => (
                <li key={k} className={s.done ? '' : 'text-muted'}>
                  Set {k + 1}: {s.reps ?? '—'} reps{s.weightKg ? ` × ${formatWeight(s.weightKg, units)}` : ''}{s.done ? '' : ' (not done)'}
                </li>
              ))}
            </ul>
          </Card>
        ))}
        {w.exercises.length === 0 && <Card className="text-sm text-muted">No sets were recorded for this session.</Card>}
      </div>
      {w.notes && !editing && <Card className="mt-3 text-sm">{w.notes}</Card>}
      {editing ? (
        <Card className="mt-4">
          <TextInput label="Date" type="date" value={date} max={localDate()} onChange={(e) => setDate(e.target.value)} />
          <TextInput label="Duration (minutes)" inputMode="numeric" value={duration} onChange={(e) => setDuration(e.target.value)} />
          <TextArea label="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
          <div className="grid grid-cols-2 gap-3">
            <Button variant="secondary" onClick={() => setEditing(false)}>Cancel</Button>
            <Button onClick={() => { updateItem('workouts', w.id, { date: date || w.date, durationMin: Math.max(1, Math.round(toNumber(duration) ?? w.durationMin)), notes: notes.trim() }); setEditing(false); showToast('Workout updated'); }}>Save</Button>
          </div>
        </Card>
      ) : (
        <div className="mt-6 space-y-3">
          <Button full variant="secondary" onClick={() => setEditing(true)}><Pencil aria-hidden size={16} /> Edit date, time or notes</Button>
          <ConfirmButton label="Delete workout" confirmLabel="Tap again to delete" onConfirm={() => { removeItem('workouts', w.id); showToast('Workout deleted'); navigate('/train/history', { replace: true }); }} />
        </div>
      )}
    </>
  );
}

/* ---------- Exercise library ---------- */

export function ExerciseLibraryPage() {
  const [q, setQ] = useState('');
  const [muscle, setMuscle] = useState('all');
  const [equip, setEquip] = useState('all');
  const [level, setLevel] = useState('all');
  const [type, setType] = useState('all');
  const muscles = [...new Set(exercises.flatMap((e) => e.muscle_groups))].sort();
  const equipment = [...new Set(exercises.flatMap((e) => (e.equipment.length ? e.equipment : ['None'])))].sort();
  const types = [...new Set(exercises.flatMap((e) => e.workout_types))].sort();
  const list = exercises.filter(
    (e) =>
      (q === '' || e.name.toLowerCase().includes(q.toLowerCase())) &&
      (muscle === 'all' || e.muscle_groups.includes(muscle)) &&
      (equip === 'all' || (equip === 'None' ? e.equipment.length === 0 : e.equipment.includes(equip))) &&
      (level === 'all' || e.difficulty === level) &&
      (type === 'all' || e.workout_types.includes(type)),
  );
  const opts = (xs: string[]) => [{ value: 'all', label: 'All' }, ...xs.map((x) => ({ value: x, label: categoryLabel(x) }))];

  return (
    <>
      <PageHeader title="Exercise library" eyebrow={`${list.length} of ${exercises.length}`} back="/train" />
      <TextInput label="Search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. squat" />
      <div className="grid grid-cols-2 gap-3">
        <SelectInput label="Muscle group" value={muscle} onChange={(e) => setMuscle(e.target.value)} options={opts(muscles)} />
        <SelectInput label="Equipment" value={equip} onChange={(e) => setEquip(e.target.value)} options={opts(equipment)} />
        <SelectInput label="Difficulty" value={level} onChange={(e) => setLevel(e.target.value)} options={opts(['beginner', 'intermediate', 'advanced'])} />
        <SelectInput label="Workout type" value={type} onChange={(e) => setType(e.target.value)} options={opts(types)} />
      </div>
      {list.length === 0 ? (
        <Card className="text-sm text-muted">No exercises match these filters.</Card>
      ) : (
        <Card className="divide-y divide-line/10 py-1">
          {list.map((e) => <LinkRow key={e.slug} to={`/train/exercise/${e.slug}`} title={e.name} body={`${e.muscle_groups.join(', ')} · ${e.difficulty}`} />)}
        </Card>
      )}
    </>
  );
}

export function ExerciseDetailPage() {
  const { slug = '' } = useParams();
  const data = useAppData();
  const { units } = useUnits();
  const e = exerciseBySlug.get(slug);
  if (!e) return <NotFound what="exercise" back="/train/exercises" />;
  const rec = exerciseRecords(data.workouts).find((r) => r.exerciseSlug === slug);
  const history = data.workouts.filter((w) => w.exercises.some((x) => x.exerciseSlug === slug)).sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 5);
  return (
    <>
      <PageHeader title={e.name} eyebrow={`${e.category} · ${e.difficulty}`} back="/train/exercises" />
      <ImageSlot label={e.name} />
      <div className="mt-4 grid grid-cols-2 gap-3">
        <StatTile label="Suggested" value={`${e.recommended_sets} × ${e.recommended_reps}`} sub="sets × reps" />
        <StatTile label="Your best" value={rec?.heaviestKg ? formatWeight(rec.heaviestKg, units) : rec?.mostReps ? `${rec.mostReps} reps` : '—'} sub="personal record" />
      </div>
      <Section title="Targets"><p className="text-sm">{e.muscle_groups.map(categoryLabel).join(', ')}</p></Section>
      <Section title="Equipment"><p className="text-sm">{e.equipment.length ? e.equipment.join(', ') : 'None (bodyweight)'}</p></Section>
      <Section title="How to do it"><ol className="list-decimal space-y-2 pl-5 text-[15px]">{e.instructions.map((s, i) => <li key={i}>{s}</li>)}</ol></Section>
      <SafetyNote text={e.safety_notes} />
      {history.length > 0 && (
        <Section title="Your recent sessions">
          <Card className="divide-y divide-line/10 py-1">{history.map((w) => <WorkoutRow key={w.id} w={w} />)}</Card>
        </Section>
      )}
    </>
  );
}

/* ---------- History and records ---------- */

export function WorkoutHistoryPage() {
  const data = useAppData();
  const today = localDate();
  const workouts = [...data.workouts].sort((a, b) => (a.date + a.startTime < b.date + b.startTime ? 1 : -1));
  const [ws] = weekRange(today);
  const monthStart = today.slice(0, 8) + '01';
  const totalMin = workouts.reduce((s, w) => s + w.durationMin, 0);
  return (
    <>
      <PageHeader title="Workout history" back="/train" />
      <div className="grid grid-cols-2 gap-3">
        <StatTile label="This week" value={workouts.filter((w) => w.date >= ws).length} sub="workouts" />
        <StatTile label="This month" value={workouts.filter((w) => w.date >= monthStart).length} sub="workouts" />
        <StatTile label="Total" value={workouts.length} sub="workouts" />
        <StatTile label="Training time" value={`${Math.floor(totalMin / 60)}h ${totalMin % 60}m`} sub="all time" />
      </div>
      <Section title="Sessions">
        {workouts.length === 0 ? (
          <EmptyState icon={Dumbbell} title="No workouts yet" body="Finished workouts are listed here. Tap one to edit or delete it." />
        ) : (
          <Card className="divide-y divide-line/10 py-1">{workouts.map((w) => <WorkoutRow key={w.id} w={w} />)}</Card>
        )}
      </Section>
    </>
  );
}

export function RecordsPage() {
  const data = useAppData();
  const { units } = useUnits();
  const recs = exerciseRecords(data.workouts).sort((a, b) => exName(a.exerciseSlug).localeCompare(exName(b.exerciseSlug)));
  const longestWorkout = Math.max(0, ...data.workouts.map((w) => w.durationMin));
  const longestWalk = Math.max(0, ...data.walks.map((w) => w.distanceM ?? 0));
  return (
    <>
      <PageHeader title="Personal records" eyebrow="Your own bests — not targets" back="/train" />
      <div className="grid grid-cols-2 gap-3">
        <StatTile label="Longest workout" value={longestWorkout ? `${longestWorkout} min` : '—'} />
        <StatTile label="Longest walk" value={longestWalk ? `${(units === 'metric' ? longestWalk / 1000 : longestWalk / 1609.344).toFixed(2)}` : '—'} sub={longestWalk ? (units === 'metric' ? 'km' : 'mi') : undefined} />
        <StatTile label="Best training week" value={mostWorkoutsInAWeek(data.workouts)} sub="workouts in one week" />
        <StatTile label="Exercises logged" value={recs.length} />
      </div>
      <Section title="By exercise">
        {recs.length === 0 ? (
          <EmptyState icon={Award} title="No records yet" body="Log a workout with reps or weight and your records appear here automatically." />
        ) : (
          <Card className="divide-y divide-line/10 py-1">
            {recs.map((r) => (
              <Link key={r.exerciseSlug} to={`/train/exercise/${r.exerciseSlug}`} className="flex items-center justify-between gap-3 py-3">
                <span className="font-medium">{exName(r.exerciseSlug)}</span>
                <span className="text-right text-sm tabular text-muted">
                  {r.heaviestKg ? `${formatWeight(r.heaviestKg, units)} heaviest` : ''}
                  {r.heaviestKg && r.mostReps ? ' · ' : ''}
                  {r.mostReps ? `${r.mostReps} reps most` : ''}
                </span>
              </Link>
            ))}
          </Card>
        )}
      </Section>
    </>
  );
}
