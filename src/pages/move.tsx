import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AlertTriangle, BedDouble, CheckCircle2, Footprints, History, Library, Plus, Target, Timer as TimerIcon } from 'lucide-react';
import { Button, Card, EmptyState, ScreenHeader, Section } from '../components/ui';
import { Chips, ConfirmButton, LinkRow, PageHeader, StatTile, Tag, TextArea, TextInput, toNumber } from '../components/kit';
import { ActivityTimer } from '../components/Timer';
import { activities, activityBySlug, categoryLabel, challengeBySlug, challenges, pickForDay } from '../data/content';
import { completeChallenge, scaledTarget } from '../data/actions';
import { addItem, newId, nowIso, removeItem, showToast, updateItem, useAppData } from '../data/store';
import { sumRange, totalsByDay, weekRange } from '../data/stats';
import type { Level, Walk } from '../data/types';
import { useUnits } from '../hooks/useUnits';
import { addDays, localDate, localTime, shortDay } from '../lib/dates';
import { distanceToMetres, formatDistance, type UnitSystem } from '../lib/units';

const unitWord = { minutes: 'min', steps: 'steps', times: 'times' } as const;

/* ---------- Move dashboard ---------- */

export function MovePage() {
  const data = useAppData();
  const { units } = useUnits();
  const today = localDate();
  const challenge = pickForDay(challenges, today);
  const doneToday = new Set(data.challengeCompletions.filter((c) => c.date === today).map((c) => c.challengeSlug));
  const [ws, we] = weekRange(today);
  const week = sumRange(totalsByDay(data), ws, we);
  const recentWalks = [...data.walks].sort((a, b) => (a.date + a.startTime < b.date + b.startTime ? 1 : -1)).slice(0, 3);

  return (
    <>
      <ScreenHeader eyebrow="Everyday movement" title="Move" />
      <div className="grid grid-cols-3 gap-3">
        <StatTile label="Minutes" value={week.minutes} sub="this week" />
        <StatTile label="Walks" value={week.walks} sub="this week" />
        <StatTile label="Distance" value={formatDistance(week.distanceM, units).split(' ')[0]} sub={`${units === 'metric' ? 'km' : 'mi'} this week`} />
      </div>

      <Section title="Today's challenge">
        <Link to={`/move/challenge/${challenge.slug}`}>
          <Card className="flex items-center justify-between gap-3">
            <div>
              <p className="font-medium">{challenge.title}</p>
              <p className="text-sm text-muted">{challenge.summary}</p>
            </div>
            {doneToday.has(challenge.slug) ? <CheckCircle2 className="shrink-0 text-gold" aria-label="Completed today" /> : <Tag>{challenge.target_value.toLocaleString('en-AU')} {unitWord[challenge.target_unit]}</Tag>}
          </Card>
        </Link>
      </Section>

      <Section title="Walking" aside={<Link to="/move/walks" className="text-sm font-medium text-gold-text">History</Link>}>
        <Link to="/move/walk/new" className="mb-3 flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-accent text-sm font-semibold uppercase tracking-[0.12em] text-on-accent">
          <Plus aria-hidden size={18} /> Record a walk
        </Link>
        {recentWalks.length === 0 ? (
          <EmptyState icon={Footprints} title="Your first walk will appear here" body="Enter the time, distance and optional steps after your walk. Automatic step tracking comes with the phone health integration later." />
        ) : (
          <Card className="divide-y divide-line/10 py-1">
            {recentWalks.map((w) => (
              <WalkRow key={w.id} walk={w} units={units} />
            ))}
          </Card>
        )}
      </Section>

      <Section title="Explore">
        <Card className="divide-y divide-line/10 py-1">
          <LinkRow to="/move/challenges" icon={Target} title="Daily challenges" body={`${challenges.length} challenges · ${doneToday.size} done today`} />
          <LinkRow to="/move/library" icon={Library} title="Movement library" body="Walking, stretching, mobility, recovery" />
          <LinkRow to="/move/timer" icon={TimerIcon} title="Activity timer" body="Time any movement and save it" />
          <LinkRow to="/recovery" icon={BedDouble} title="Rest and recovery" body="Rest days, sleep and energy" />
          <LinkRow to="/move/walks" icon={History} title="Walking history" body="Weekly and monthly totals" />
        </Card>
      </Section>
    </>
  );
}

function WalkRow({ walk, units }: { walk: Walk; units: UnitSystem }) {
  return (
    <LinkRow
      to={`/move/walk/${walk.id}`}
      title={`${walk.durationMin} min walk${walk.distanceM ? ` · ${formatDistance(walk.distanceM, units)}` : ''}`}
      body={`${shortDay(walk.date)} · ${walk.startTime}${walk.steps ? ` · ${walk.steps.toLocaleString('en-AU')} steps` : ''}`}
    />
  );
}

/* ---------- Walk form (new and edit) ---------- */

export function WalkFormPage() {
  const { id } = useParams();
  const data = useAppData();
  const navigate = useNavigate();
  const { units } = useUnits();
  const existing = id ? data.walks.find((w) => w.id === id) : undefined;
  const distUnit = units === 'metric' ? 'km' : 'mi';
  const initialDistance = existing?.distanceM ? (units === 'metric' ? existing.distanceM / 1000 : existing.distanceM / 1609.344).toFixed(2) : '';

  const [date, setDate] = useState(existing?.date ?? localDate());
  const [time, setTime] = useState(existing?.startTime ?? localTime());
  const [duration, setDuration] = useState(existing ? String(existing.durationMin) : '');
  const [distance, setDistance] = useState(initialDistance);
  const [steps, setSteps] = useState(existing?.steps ? String(existing.steps) : '');
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [error, setError] = useState('');

  if (id && !existing) return <NotFound what="walk" back="/move/walks" />;

  const save = () => {
    const mins = toNumber(duration);
    const dist = toNumber(distance);
    const st = toNumber(steps);
    if (!mins || mins < 1 || mins > 600) return setError('Enter how long you walked, between 1 and 600 minutes.');
    if (dist != null && (dist < 0 || dist > 100)) return setError(`Distance looks too large. Enter it in ${distUnit}.`);
    if (st != null && (st < 0 || st > 100000)) return setError('Steps should be between 0 and 100,000.');
    if (date > localDate()) return setError('The date cannot be in the future.');
    const record = {
      date, startTime: time, durationMin: Math.round(mins),
      distanceM: dist != null && dist > 0 ? Math.round(distanceToMetres(dist, units)) : null,
      steps: st != null && st > 0 ? Math.round(st) : null, notes: notes.trim(),
    };
    if (existing) updateItem('walks', existing.id, record);
    else addItem('walks', { id: newId(), createdAt: nowIso(), ...record });
    showToast(existing ? 'Walk updated' : 'Walk saved');
    navigate(-1);
  };

  return (
    <>
      <PageHeader title={existing ? 'Edit walk' : 'Record a walk'} back="/move" />
      <form onSubmit={(e) => { e.preventDefault(); save(); }} noValidate>
        <div className="grid grid-cols-2 gap-3">
          <TextInput label="Date" type="date" value={date} max={localDate()} onChange={(e) => setDate(e.target.value)} required />
          <TextInput label="Start time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        </div>
        <TextInput label="Duration (minutes)" inputMode="numeric" value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="e.g. 20" required />
        <TextInput label={`Distance (${distUnit}, optional)`} inputMode="decimal" value={distance} onChange={(e) => setDistance(e.target.value)} placeholder={units === 'metric' ? 'e.g. 1.6' : 'e.g. 1.0'} />
        <TextInput label="Steps (optional)" inputMode="numeric" value={steps} onChange={(e) => setSteps(e.target.value)} hint="From your phone's own step counter, if you use one." />
        <TextArea label="Notes (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Where did you go? How did it feel?" maxLength={500} />
        {error && <p role="alert" className="mb-4 text-sm text-red-700 dark:text-red-400">{error}</p>}
        <Button full type="submit">{existing ? 'Save changes' : 'Save walk'}</Button>
      </form>
      {existing && (
        <div className="mt-4">
          <ConfirmButton label="Delete walk" confirmLabel="Tap again to delete" onConfirm={() => { removeItem('walks', existing.id); showToast('Walk deleted'); navigate('/move/walks', { replace: true }); }} />
        </div>
      )}
    </>
  );
}

/* ---------- Walking history ---------- */

export function WalkHistoryPage() {
  const data = useAppData();
  const { units } = useUnits();
  const today = localDate();
  const walks = [...data.walks].sort((a, b) => (a.date + a.startTime < b.date + b.startTime ? 1 : -1));
  const [ws] = weekRange(today);
  const monthStart = today.slice(0, 8) + '01';
  const sum = (list: Walk[]) => ({ n: list.length, m: list.reduce((s, w) => s + (w.distanceM ?? 0), 0), min: list.reduce((s, w) => s + w.durationMin, 0) });
  const week = sum(walks.filter((w) => w.date >= ws));
  const month = sum(walks.filter((w) => w.date >= monthStart));
  const all = sum(walks);
  const longest = walks.reduce((best, w) => Math.max(best, w.distanceM ?? 0), 0);
  const milestones = [5, 10, 25, 50, 100, 250].map((km) => ({ km, reached: all.m >= km * 1000 }));

  return (
    <>
      <PageHeader title="Walking history" back="/move" />
      <div className="grid grid-cols-2 gap-3">
        <StatTile label="This week" value={week.n} sub={`${formatDistance(week.m, units)} · ${week.min} min`} />
        <StatTile label="This month" value={month.n} sub={`${formatDistance(month.m, units)} · ${month.min} min`} />
        <StatTile label="All time" value={formatDistance(all.m, units)} sub={`${all.n} walks`} />
        <StatTile label="Longest walk" value={longest ? formatDistance(longest, units) : '—'} sub="your record" />
      </div>
      <Section title="Distance milestones">
        <div className="flex flex-wrap gap-2">
          {milestones.map((m) => (
            <span key={m.km} className={`rounded-full border px-3 py-1.5 text-sm ${m.reached ? 'border-gold bg-gold/15 font-medium' : 'border-line/15 text-muted'}`}>
              {m.reached ? '✓ ' : ''}{units === 'metric' ? `${m.km} km` : `${Math.round(m.km * 0.621)} mi`}
            </span>
          ))}
        </div>
      </Section>
      <Section title="All walks">
        {walks.length === 0 ? (
          <EmptyState icon={Footprints} title="No walks yet" body="Your walks will be listed here with weekly and monthly totals." action={<Link to="/move/walk/new" className="text-sm font-semibold underline">Record a walk</Link>} />
        ) : (
          <Card className="divide-y divide-line/10 py-1">{walks.map((w) => <WalkRow key={w.id} walk={w} units={units} />)}</Card>
        )}
      </Section>
    </>
  );
}

/* ---------- Challenges ---------- */

export function ChallengesPage() {
  const data = useAppData();
  const today = localDate();
  const done = new Set(data.challengeCompletions.filter((c) => c.date === today).map((c) => c.challengeSlug));
  const recent = [...data.challengeCompletions].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)).slice(0, 10);
  return (
    <>
      <PageHeader title="Daily challenges" eyebrow={`${done.size} completed today`} back="/move" />
      <p className="mb-4 text-sm text-muted">Each challenge can be completed once a day. Pick the difficulty that suits you today.</p>
      <div className="space-y-3">
        {challenges.map((c) => (
          <Link key={c.slug} to={`/move/challenge/${c.slug}`} className="block">
            <Card className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-medium">{c.title}</p>
                <p className="text-sm text-muted">{c.summary}</p>
              </div>
              {done.has(c.slug) ? <CheckCircle2 className="shrink-0 text-gold" aria-label="Completed today" /> : <Tag>{c.points} pts</Tag>}
            </Card>
          </Link>
        ))}
      </div>
      <Section title="Recently completed">
        {recent.length === 0 ? (
          <Card className="text-sm text-muted">Completed challenges will appear here.</Card>
        ) : (
          <Card className="divide-y divide-line/10 py-1">
            {recent.map((r) => (
              <div key={r.id} className="flex justify-between py-3 text-sm">
                <span>{challengeBySlug.get(r.challengeSlug)?.title ?? r.challengeSlug}</span>
                <span className="text-muted">{shortDay(r.date)}</span>
              </div>
            ))}
          </Card>
        )}
      </Section>
    </>
  );
}

export function ChallengeDetailPage() {
  const { slug = '' } = useParams();
  const data = useAppData();
  const navigate = useNavigate();
  const c = challengeBySlug.get(slug);
  const [difficulty, setDifficulty] = useState<Level>((data.profile?.level as Level) ?? 'beginner');
  if (!c) return <NotFound what="challenge" back="/move/challenges" />;
  const today = localDate();
  const done = data.challengeCompletions.find((x) => x.challengeSlug === slug && x.date === today);
  const target = scaledTarget(slug, difficulty);
  const activity = c.activity_slug ? activityBySlug.get(c.activity_slug) : undefined;

  return (
    <>
      <PageHeader title={c.title} eyebrow={`Daily challenge · ${categoryLabel(c.category)}`} back="/move/challenges" />
      <p className="text-muted">{c.summary}</p>
      <Section title="Difficulty">
        <Chips<Level> label="Difficulty" value={[difficulty]} onChange={(v) => setDifficulty(v[0])} options={[{ value: 'beginner', label: 'Beginner' }, { value: 'intermediate', label: 'Intermediate' }, { value: 'advanced', label: 'Advanced' }]} />
        <p className="mt-3 font-display text-3xl tabular">
          {target.toLocaleString('en-AU')} <span className="text-lg text-muted">{unitWord[c.target_unit]}</span>
        </p>
      </Section>
      <Section title="How to">
        <ol className="list-decimal space-y-2 pl-5 text-[15px]">
          {(activity?.instructions ?? c.instructions).map((s, i) => <li key={i}>{s}</li>)}
        </ol>
        {c.target_unit === 'steps' && <p className="mt-3 text-sm text-muted">Count steps with your phone's own step counter. Automatic step tracking arrives with the Health Connect integration later.</p>}
      </Section>
      <SafetyNote text={c.safety_notes} />
      <div className="mt-6 space-y-3">
        {done ? (
          <Card className="flex items-center gap-3"><CheckCircle2 className="text-gold" aria-hidden /> <span>Completed today. Nice work.</span></Card>
        ) : (
          <>
            {c.target_unit === 'minutes' && (
              <Button full onClick={() => navigate(`/move/timer?challenge=${slug}&minutes=${target}&difficulty=${difficulty}`)}>
                <TimerIcon aria-hidden size={18} /> Start {target}-minute timer
              </Button>
            )}
            <Button full variant={c.target_unit === 'minutes' ? 'secondary' : 'primary'} onClick={() => { completeChallenge(slug, today, difficulty, c.target_unit === 'minutes' ? target : 0); showToast('Challenge complete'); }}>
              <CheckCircle2 aria-hidden size={18} /> I did it — mark complete
            </Button>
          </>
        )}
      </div>
    </>
  );
}

/* ---------- Movement library ---------- */

export function LibraryPage() {
  const cats = [...new Set(activities.map((a) => a.category))];
  const [cat, setCat] = useState<string>('all');
  const list = cat === 'all' ? activities : activities.filter((a) => a.category === cat);
  return (
    <>
      <PageHeader title="Movement library" back="/move" />
      <div className="-mx-5 mb-4 overflow-x-auto px-5">
        <div className="flex w-max gap-2">
          <Chips label="Category" value={[cat]} onChange={(v) => setCat(v[0])} options={[{ value: 'all', label: 'All' }, ...cats.map((c) => ({ value: c, label: categoryLabel(c) }))]} />
        </div>
      </div>
      <div className="space-y-3">
        {list.map((a) => (
          <Link key={a.slug} to={`/move/activity/${a.slug}`} className="block">
            <Card>
              <div className="flex items-start justify-between gap-3">
                <p className="font-medium">{a.name}</p>
                <Tag>{a.duration_minutes} min</Tag>
              </div>
              <p className="mt-1 text-sm text-muted">{a.description}</p>
              <p className="mt-2 text-xs uppercase tracking-[0.1em] text-muted">{categoryLabel(a.category)} · {a.difficulty}</p>
            </Card>
          </Link>
        ))}
      </div>
    </>
  );
}

export function ActivityDetailPage() {
  const { slug = '' } = useParams();
  const navigate = useNavigate();
  const a = activityBySlug.get(slug);
  if (!a) return <NotFound what="activity" back="/move/library" />;
  return (
    <>
      <PageHeader title={a.name} eyebrow={`${categoryLabel(a.category)} · ${a.duration_minutes} min · ${a.difficulty}`} back="/move/library" />
      <ImageSlot label={a.name} />
      <p className="mt-4 text-[15px]">{a.description}</p>
      <Section title="Equipment">
        <p className="text-sm">{a.equipment.length ? a.equipment.join(', ') : 'None needed'}</p>
      </Section>
      <Section title="Steps">
        <ol className="list-decimal space-y-2 pl-5 text-[15px]">{a.instructions.map((s, i) => <li key={i}>{s}</li>)}</ol>
      </Section>
      <SafetyNote text={a.safety_notes} />
      <div className="mt-6 space-y-3">
        <Button full onClick={() => navigate(`/move/timer?activity=${a.slug}&minutes=${a.duration_minutes}`)}>
          <TimerIcon aria-hidden size={18} /> Start {a.duration_minutes}-minute timer
        </Button>
        <Button full variant="secondary" onClick={() => { addItem('sessions', { id: newId(), date: localDate(), activitySlug: a.slug, challengeSlug: null, title: a.name, durationSec: a.duration_minutes * 60, notes: '', createdAt: nowIso() }); showToast(`${a.name} saved`); navigate('/move'); }}>
          <CheckCircle2 aria-hidden size={18} /> I've done it — save without timer
        </Button>
      </div>
    </>
  );
}

/* ---------- Activity timer ---------- */

export function TimerPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const activitySlug = params.get('activity');
  const challengeSlug = params.get('challenge');
  const difficulty = (params.get('difficulty') as Level) || 'beginner';
  const activity = activitySlug ? activityBySlug.get(activitySlug) : undefined;
  const challenge = challengeSlug ? challengeBySlug.get(challengeSlug) : undefined;
  const fixedMinutes = toNumber(params.get('minutes') ?? '');
  const [minutes, setMinutes] = useState(fixedMinutes ?? 10);
  const [title, setTitle] = useState(challenge?.title ?? activity?.name ?? 'Movement session');
  const custom = !activity && !challenge;

  const finish = (sec: number) => {
    if (sec < 10) {
      showToast('Less than 10 seconds — nothing saved');
      return navigate(-1);
    }
    const today = localDate();
    addItem('sessions', { id: newId(), date: today, activitySlug: activity?.slug ?? null, challengeSlug: challenge?.slug ?? null, title: title.trim() || 'Movement session', durationSec: sec, notes: '', createdAt: nowIso() });
    if (challenge && sec >= minutes * 60 * 0.95) completeChallenge(challenge.slug, today, difficulty, 0);
    showToast('Session saved');
    navigate('/move', { replace: true });
  };

  return (
    <>
      <PageHeader title={challenge?.title ?? activity?.name ?? 'Activity timer'} back="/move" />
      {custom && (
        <>
          <TextInput label="What are you doing?" value={title} onChange={(e) => setTitle(e.target.value)} />
          <Chips<string> label="Minutes" value={[String(minutes)]} onChange={(v) => setMinutes(Number(v[0]))} options={['5', '10', '15', '20', '30', '45'].map((m) => ({ value: m, label: `${m} min` }))} />
        </>
      )}
      <ActivityTimer key={minutes} minutes={minutes} onFinish={finish} />
      {challenge && <p className="mt-4 text-center text-xs text-muted">The challenge is marked complete when you finish the full time.</p>}
    </>
  );
}

/* ---------- Rest and recovery ---------- */

export function RecoveryPage() {
  const data = useAppData();
  const today = localDate();
  const existing = data.recovery.find((r) => r.date === today);
  const [restDay, setRestDay] = useState(existing?.restDay ?? false);
  const [sleep, setSleep] = useState(existing?.sleepHours != null ? String(existing.sleepHours) : '');
  const [energy, setEnergy] = useState<number | null>(existing?.energy ?? null);
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const history = useMemo(() => [...data.recovery].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 14), [data.recovery]);
  const restThisWeek = data.recovery.filter((r) => r.restDay && r.date >= addDays(today, -6)).length + data.plan.filter((p) => p.kind === 'rest' && p.date >= addDays(today, -6) && p.date <= today).length;
  const recoveryActs = activities.filter((a) => ['recovery', 'stretching', 'mobility', 'cool_down'].includes(a.category));

  const save = () => {
    const s = toNumber(sleep);
    const record = { restDay, sleepHours: s != null && s >= 0 && s <= 24 ? s : null, energy, notes: notes.trim() };
    if (existing) updateItem('recovery', existing.id, record);
    else addItem('recovery', { id: newId(), date: today, createdAt: nowIso(), ...record });
    showToast('Recovery saved');
  };

  return (
    <>
      <PageHeader title="Rest and recovery" eyebrow="Rest is part of training" back="/move" />
      <Card className="mb-2 text-sm">
        Rest days count towards your streak. You've had <strong>{restThisWeek}</strong> rest {restThisWeek === 1 ? 'day' : 'days'} in the last 7 days.
      </Card>
      <Section title={`Today · ${shortDay(today)}`}>
        <Chips<'rest' | 'active'> label="Day type" value={[restDay ? 'rest' : 'active']} onChange={(v) => setRestDay(v[0] === 'rest')} options={[{ value: 'active', label: 'Active day' }, { value: 'rest', label: 'Rest day' }]} />
        <div className="mt-4" />
        <TextInput label="Sleep last night (hours, optional)" inputMode="decimal" value={sleep} onChange={(e) => setSleep(e.target.value)} placeholder="e.g. 7.5" />
        <p className="mb-2 text-sm font-medium">Energy today (optional)</p>
        <Chips<string> label="Energy" value={energy ? [String(energy)] : []} onChange={(v) => setEnergy(Number(v[0]))} options={[['1', 'Very low'], ['2', 'Low'], ['3', 'Okay'], ['4', 'Good'], ['5', 'Great']].map(([v, l]) => ({ value: v, label: l }))} />
        <div className="mt-4" />
        <TextArea label="Notes (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={500} />
        <Button full onClick={save}>Save today</Button>
      </Section>
      <Card className="mt-6 flex gap-3 border-red-700/30 text-sm">
        <AlertTriangle aria-hidden size={20} className="shrink-0 text-red-700 dark:text-red-400" />
        <p>If you have pain, an injury or symptoms that worry you, stop exercising and get assessed by a doctor or physiotherapist. Yzelle Active gives general information only, not medical advice.</p>
      </Card>
      <Section title="Active recovery ideas">
        <Card className="divide-y divide-line/10 py-1">
          {recoveryActs.map((a) => <LinkRow key={a.slug} to={`/move/activity/${a.slug}`} title={a.name} body={`${a.duration_minutes} min · ${categoryLabel(a.category)}`} />)}
        </Card>
      </Section>
      <Section title="Why rest matters">
        <p className="text-sm text-muted">Muscles adapt and get stronger between sessions, not during them. Regular sleep, easy movement and at least one rest day a week help you keep going for the long run. This is general educational information.</p>
      </Section>
      <Section title="Last 14 entries">
        {history.length === 0 ? (
          <Card className="text-sm text-muted">Your rest days, sleep and energy entries will appear here.</Card>
        ) : (
          <Card className="divide-y divide-line/10 py-1">
            {history.map((r) => (
              <div key={r.id} className="flex justify-between gap-3 py-3 text-sm">
                <span>{shortDay(r.date)}</span>
                <span className="text-right text-muted">
                  {[r.restDay ? 'Rest day' : 'Active', r.sleepHours != null ? `${r.sleepHours} h sleep` : null, r.energy ? `energy ${r.energy}/5` : null].filter(Boolean).join(' · ')}
                </span>
              </div>
            ))}
          </Card>
        )}
      </Section>
    </>
  );
}

/* ---------- Shared bits ---------- */

export function SafetyNote({ text }: { text: string }) {
  if (!text) return null;
  return (
    <Card className="mt-6 flex gap-3 text-sm">
      <AlertTriangle aria-hidden size={18} className="mt-0.5 shrink-0 text-gold-text" />
      <p><span className="font-semibold">Safety: </span>{text} Stop if anything hurts.</p>
    </Card>
  );
}

/** Placeholder where Canva artwork will go (public/assets/...). */
export function ImageSlot({ label }: { label: string }) {
  return (
    <div className="grid aspect-[4/3] place-items-center rounded-card border border-dashed border-line/20 bg-surface/30 text-center">
      <div>
        <Footprints aria-hidden className="mx-auto text-gold" strokeWidth={1.25} size={36} />
        <p className="mt-2 text-xs uppercase tracking-[0.12em] text-muted">Illustration coming · {label}</p>
      </div>
    </div>
  );
}

export function NotFound({ what, back }: { what: string; back: string }) {
  return (
    <>
      <PageHeader title="Not found" back={back} />
      <Card className="text-sm">This {what} doesn't exist any more. <Link to={back} className="font-medium underline">Go back</Link></Card>
    </>
  );
}
