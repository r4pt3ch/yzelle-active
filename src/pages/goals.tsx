import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, Pause, Play, Plus, Target } from 'lucide-react';
import { Button, Card, EmptyState, Section } from '../components/ui';
import { ConfirmButton, PageHeader, ProgressBar, SelectInput, TextArea, TextInput, toNumber } from '../components/kit';
import { newId, nowIso, removeItem, setData, showToast, updateItem, useAppData } from '../data/store';
import { goalIsWeekly, goalProgress, suggestedTargets } from '../data/stats';
import type { Goal, GoalMetric } from '../data/types';
import { localDate, shortDay } from '../lib/dates';
import { NotFound } from './move';

const METRICS: { value: GoalMetric; label: string; unit: string; hint: string }[] = [
  { value: 'weekly_workouts', label: 'Workouts per week', unit: 'workouts', hint: 'Counts workouts logged Monday to Sunday.' },
  { value: 'weekly_walks', label: 'Walks per week', unit: 'walks', hint: 'Counts walks logged Monday to Sunday.' },
  { value: 'weekly_active_minutes', label: 'Active minutes per week', unit: 'min', hint: 'Walks, sessions, workouts and challenges, Monday to Sunday.' },
  { value: 'walk_distance_km', label: 'Walking distance', unit: 'km', hint: 'Adds up walks from the start date.' },
  { value: 'habit_days', label: 'Habit consistency', unit: 'days', hint: 'Days with at least one habit ticked, from the start date.' },
  { value: 'custom', label: 'Personal milestone', unit: '', hint: 'You update the progress yourself.' },
];

export function GoalsPage() {
  const data = useAppData();
  const today = localDate();
  const groups: { title: string; status: Goal['status'] }[] = [
    { title: 'Active', status: 'active' },
    { title: 'Paused', status: 'paused' },
    { title: 'Completed', status: 'completed' },
  ];
  return (
    <>
      <PageHeader title="Goals" back="/progress" action={<Link to="/goals/new" aria-label="New goal" className="grid h-11 w-11 place-items-center rounded-full bg-accent text-on-accent"><Plus aria-hidden size={20} /></Link>} />
      {data.goals.length === 0 && <EmptyState icon={Target} title="No goals yet" body="Set one realistic goal to start. Progress fills in from what you log." action={<Link to="/goals/new" className="text-sm font-semibold underline">Create a goal</Link>} />}
      {groups.map((g) => {
        const list = data.goals.filter((x) => x.status === g.status);
        if (list.length === 0) return null;
        return (
          <Section key={g.status} title={g.title}>
            <div className="space-y-3">
              {list.map((goal) => {
                const p = goalProgress(data, goal, today);
                return (
                  <Link key={goal.id} to={`/goals/${goal.id}`} className="block">
                    <Card>
                      <div className="mb-2 flex justify-between gap-3">
                        <p className="font-medium">{goal.title}</p>
                        <span className="shrink-0 text-sm tabular text-muted">{p} / {goal.target} {goal.unit}</span>
                      </div>
                      <ProgressBar value={p} max={goal.target} label={goal.title} />
                      <p className="mt-2 text-xs text-muted">{goalIsWeekly(goal) ? 'Resets each Monday' : goal.targetDate ? `Target date ${shortDay(goal.targetDate)}` : `Since ${shortDay(goal.startDate)}`}</p>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </Section>
        );
      })}
    </>
  );
}

export function GoalFormPage() {
  const { id } = useParams();
  const data = useAppData();
  const navigate = useNavigate();
  const existing = id ? data.goals.find((g) => g.id === id) : undefined;
  const level = data.profile?.level ?? 'beginner';
  const sug = suggestedTargets(level);
  const suggestion: Record<GoalMetric, number> = { weekly_workouts: sug.weeklyWorkoutTarget, weekly_walks: sug.weeklyWalkTarget, weekly_active_minutes: sug.dailyActiveMinutesTarget * 5, walk_distance_km: level === 'beginner' ? 10 : level === 'intermediate' ? 25 : 50, habit_days: 14, custom: 1 };
  const [metric, setMetric] = useState<GoalMetric>(existing?.metric ?? 'weekly_workouts');
  const info = METRICS.find((m) => m.value === metric)!;
  const [title, setTitle] = useState(existing?.title ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [target, setTarget] = useState(String(existing?.target ?? suggestion[metric]));
  const [unit, setUnit] = useState(existing?.unit ?? '');
  const [startDate, setStartDate] = useState(existing?.startDate ?? localDate());
  const [targetDate, setTargetDate] = useState(existing?.targetDate ?? '');
  const [error, setError] = useState('');
  if (id && !existing) return <NotFound what="goal" back="/goals" />;

  const save = () => {
    const t = toNumber(target);
    if (!t || t <= 0) return setError('Enter a target above zero.');
    if (metric === 'weekly_workouts' && t > 7) return setError('More than 7 workouts a week is not recommended. Build up gradually and include rest days.');
    const record = { metric, title: title.trim() || info.label, description: description.trim(), target: t, unit: metric === 'custom' ? unit.trim() : info.unit, startDate, targetDate: targetDate || null };
    if (existing) updateItem('goals', existing.id, record);
    else setData((d) => ({ ...d, goals: [...d.goals, { id: newId(), status: 'active', manualProgress: 0, completedAt: null, createdAt: nowIso(), ...record }] }));
    showToast('Goal saved');
    navigate(-1);
  };

  return (
    <>
      <PageHeader title={existing ? 'Edit goal' : 'New goal'} back="/goals" />
      <SelectInput label="Goal type" value={metric} onChange={(e) => { const m = e.target.value as GoalMetric; setMetric(m); if (!existing) setTarget(String(suggestion[m])); }} options={METRICS.map((m) => ({ value: m.value, label: m.label }))} hint={info.hint} />
      <TextInput label="Title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={info.label} maxLength={60} />
      <div className="grid grid-cols-2 gap-3">
        <TextInput label="Target" inputMode="decimal" value={target} onChange={(e) => setTarget(e.target.value)} hint={existing ? undefined : `Suggested for ${level}: ${suggestion[metric]}`} />
        {metric === 'custom' ? <TextInput label="Unit" value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="e.g. push-ups" /> : <TextInput label="Unit" value={info.unit} readOnly />}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <TextInput label="Start date" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        <TextInput label="Target date (optional)" type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
      </div>
      <TextArea label="Why it matters (optional)" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={300} />
      {error && <p role="alert" className="mb-4 text-sm text-red-700 dark:text-red-400">{error}</p>}
      <Button full onClick={save}>Save goal</Button>
    </>
  );
}

export function GoalDetailPage() {
  const { id = '' } = useParams();
  const data = useAppData();
  const navigate = useNavigate();
  const g = data.goals.find((x) => x.id === id);
  const [manual, setManual] = useState(String(g?.manualProgress ?? 0));
  if (!g) return <NotFound what="goal" back="/goals" />;
  const p = goalProgress(data, g, localDate());
  const reached = p >= g.target;
  return (
    <>
      <PageHeader title={g.title} eyebrow={g.status === 'active' ? 'Active goal' : g.status === 'paused' ? 'Paused' : 'Completed'} back="/goals" />
      <Card>
        <p className="font-display text-4xl tabular">{p} <span className="text-lg text-muted">/ {g.target} {g.unit}</span></p>
        <div className="mt-3"><ProgressBar value={p} max={g.target} label={g.title} /></div>
        <p className="mt-3 text-sm text-muted">{METRICS.find((m) => m.value === g.metric)?.hint}</p>
        {g.description && <p className="mt-3 text-sm">{g.description}</p>}
      </Card>
      {g.metric === 'custom' && g.status === 'active' && (
        <Card className="mt-3">
          <TextInput label="Update progress" inputMode="decimal" value={manual} onChange={(e) => setManual(e.target.value)} />
          <Button full variant="secondary" onClick={() => { updateItem('goals', g.id, { manualProgress: toNumber(manual) ?? 0 }); showToast('Progress updated'); }}>Save progress</Button>
        </Card>
      )}
      {reached && g.status === 'active' && <Card className="mt-3 flex items-center gap-3 ring-1 ring-gold"><CheckCircle2 aria-hidden className="text-gold" /> Target reached{goalIsWeekly(g) ? ' this week' : ''}. Well done.</Card>}
      <div className="mt-6 space-y-3">
        {g.status !== 'completed' && !goalIsWeekly(g) && <Button full onClick={() => { updateItem('goals', g.id, { status: 'completed', completedAt: nowIso() }); showToast('Goal completed'); }}><CheckCircle2 aria-hidden size={18} /> Mark complete</Button>}
        {g.status === 'active' && <Button full variant="secondary" onClick={() => updateItem('goals', g.id, { status: 'paused' })}><Pause aria-hidden size={16} /> Pause goal</Button>}
        {g.status !== 'active' && <Button full variant="secondary" onClick={() => updateItem('goals', g.id, { status: 'active', completedAt: null })}><Play aria-hidden size={16} /> Make active again</Button>}
        <Button full variant="secondary" onClick={() => navigate(`/goals/${g.id}/edit`)}>Edit goal</Button>
        <ConfirmButton label="Delete goal" confirmLabel="Tap again to delete" onConfirm={() => { removeItem('goals', g.id); navigate('/goals', { replace: true }); }} />
      </div>
      <p className="mt-4 text-center text-xs text-muted">Your logged activity is never deleted when a goal changes.</p>
    </>
  );
}

