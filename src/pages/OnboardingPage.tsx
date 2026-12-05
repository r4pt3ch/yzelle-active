import { useState, type ReactNode } from 'react';
import { ChevronLeft } from 'lucide-react';
import { Button } from '../components/ui';
import { Chips, TextInput, toNumber } from '../components/kit';
import { newId, nowIso, setData } from '../data/store';
import { suggestedTargets } from '../data/stats';
import { localDate } from '../lib/dates';
import type { Environment, Goal, Level, Profile } from '../data/types';

const GOALS = ['Become more active', 'Improve fitness', 'Build strength', 'Walk more', 'Improve consistency', 'Build healthier habits'];
const ACTIVITIES = ['Walking', 'Running', 'Strength training', 'Stretching', 'Mobility', 'Yoga', 'Pilates', 'Cardio', 'Outdoor activity'];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const TOTAL = 11;

export function OnboardingPage() {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [level, setLevel] = useState<Level>('beginner');
  const [goals, setGoals] = useState<string[]>([]);
  const [acts, setActs] = useState<string[]>([]);
  const [env, setEnv] = useState<Environment | null>(null);
  const [days, setDays] = useState<number[]>([0, 2, 4]);
  const [minutes, setMinutes] = useState('30');
  const [targets, setTargets] = useState(suggestedTargets('beginner'));
  const [reminders, setReminders] = useState(false);
  const [reminderTime, setReminderTime] = useState('07:30');

  const next = () => setStep((s) => Math.min(TOTAL, s + 1));
  const back = () => setStep((s) => Math.max(1, s - 1));
  const chooseLevel = (l: Level) => {
    setLevel(l);
    setTargets(suggestedTargets(l));
  };

  const finish = () => {
    const now = nowIso();
    const today = localDate();
    const profile: Profile = {
      name: name.trim(),
      level,
      goals,
      activities: acts,
      environment: env,
      trainingDays: [...days].sort(),
      sessionMinutes: toNumber(minutes) ?? 30,
      ...targets,
      remindersWanted: reminders,
      reminderTime,
      promotionalOptIn: false,
      onboardedAt: now,
    };
    const goal = (title: string, metric: Goal['metric'], target: number, unit: string): Goal => ({
      id: newId(), title, description: 'Starting goal from onboarding. Change it any time.', metric, target, unit,
      startDate: today, targetDate: null, status: 'active', manualProgress: 0, completedAt: null, createdAt: now,
    });
    setData((d) => ({
      ...d,
      profile,
      goals: [
        ...d.goals,
        goal('Workouts each week', 'weekly_workouts', targets.weeklyWorkoutTarget, 'workouts'),
        goal('Walks each week', 'weekly_walks', targets.weeklyWalkTarget, 'walks'),
      ],
    }));
  };

  const dark = step <= 2 || step === TOTAL;
  const optional = step >= 3 && step <= 10;

  return (
    <div className={`min-h-screen ${dark ? 'bg-brand-black text-brand-offwhite' : 'bg-bg text-ink'}`}>
      <div className="pt-safe mx-auto flex min-h-screen max-w-md flex-col px-6 pb-8">
        <div className="flex h-14 items-center justify-between">
          {step > 1 ? (
            <button onClick={back} aria-label="Back" className="-ml-2 grid h-11 w-11 place-items-center rounded-full">
              <ChevronLeft aria-hidden size={24} />
            </button>
          ) : (
            <span />
          )}
          {optional && (
            <button onClick={next} className="min-h-[44px] px-2 text-sm font-semibold uppercase tracking-[0.12em] text-muted">
              Skip
            </button>
          )}
        </div>
        <div className="relative mb-8 h-0.5 w-full overflow-hidden rounded-full" aria-hidden>
          <div className="absolute inset-0 bg-current opacity-15" />
          <div className="relative h-full rounded-full bg-brand-gold transition-all" style={{ width: `${(step / TOTAL) * 100}%` }} />
        </div>
        <p className="sr-only" aria-live="polite">
          Step {step} of {TOTAL}
        </p>

        <div className="flex-1">
          {step === 1 && (
            <Center>
              <p className="font-display text-4xl font-medium uppercase tracking-brand">
                Yzelle <span className="text-brand-gold">Active</span>
              </p>
              <span className="mx-auto mt-6 block h-px w-16 bg-brand-gold" />
              <p className="mt-6 text-sm font-medium uppercase tracking-[0.32em] text-brand-stone">Move. Train. Become.</p>
            </Center>
          )}
          {step === 2 && (
            <Center>
              <h1 className="font-display text-4xl leading-tight">Your journey starts with one small step.</h1>
              <p className="mt-4 text-brand-stone">More than fitness. A lifestyle in progress. No need to be fit before you start — every question from here is optional.</p>
            </Center>
          )}
          {step === 3 && (
            <Q title="What should we call you?" body="Your first name is enough. A profile photo arrives with accounts.">
              <TextInput label="First name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" maxLength={40} />
            </Q>
          )}
          {step === 4 && (
            <Q title="Where are you starting from?" body="This sets gentle starting targets. You can change it any time.">
              <Options
                value={level}
                onChange={chooseLevel}
                options={[
                  { value: 'beginner', label: 'Beginner', body: 'New to exercise or getting back into it' },
                  { value: 'intermediate', label: 'Intermediate', body: 'Active a few times most weeks' },
                  { value: 'advanced', label: 'Advanced', body: 'Training regularly and confidently' },
                ]}
              />
            </Q>
          )}
          {step === 5 && (
            <Q title="What would you like to achieve?" body="Choose as many as you like.">
              <Chips multi label="Goals" value={goals} onChange={setGoals} options={GOALS.map((g) => ({ value: g, label: g }))} />
            </Q>
          )}
          {step === 6 && (
            <Q title="What do you enjoy?" body="We'll show these first.">
              <Chips multi label="Preferred activities" value={acts} onChange={setActs} options={ACTIVITIES.map((g) => ({ value: g, label: g }))} />
            </Q>
          )}
          {step === 7 && (
            <Q title="Where will you train?">
              <Options<Environment>
                value={env ?? undefined}
                onChange={setEnv}
                options={[
                  { value: 'home', label: 'Home', body: 'Little or no equipment' },
                  { value: 'gym', label: 'Gym', body: 'Machines and weights' },
                  { value: 'outdoors', label: 'Outdoors', body: 'Walks, runs, parks' },
                  { value: 'combination', label: 'A combination', body: 'A bit of everything' },
                ]}
              />
            </Q>
          )}
          {step === 8 && (
            <Q title="When can you move?" body="Pick the days that usually work and roughly how long you have.">
              <Chips<string>
                multi
                label="Preferred days"
                value={days.map(String)}
                onChange={(v) => setDays(v.map(Number))}
                options={DAYS.map((d, i) => ({ value: String(i), label: d }))}
              />
              <div className="mt-6">
                <Chips<string>
                  label="Time per session"
                  value={[minutes]}
                  onChange={(v) => setMinutes(v[0])}
                  options={['15', '20', '30', '45', '60'].map((m) => ({ value: m, label: `${m} min` }))}
                />
              </div>
            </Q>
          )}
          {step === 9 && (
            <Q title="Your starting goals" body={`Suggested for a ${level} starting point. Adjust them to suit your week.`}>
              <Stepper label="Workouts per week" value={targets.weeklyWorkoutTarget} min={0} max={6} onChange={(v) => setTargets({ ...targets, weeklyWorkoutTarget: v })} />
              <Stepper label="Walks per week" value={targets.weeklyWalkTarget} min={0} max={7} onChange={(v) => setTargets({ ...targets, weeklyWalkTarget: v })} />
              <Stepper label="Active minutes per day" value={targets.dailyActiveMinutesTarget} min={10} max={120} step={5} onChange={(v) => setTargets({ ...targets, dailyActiveMinutesTarget: v })} />
              <p className="mt-2 text-xs text-muted">Targets never increase without you choosing to change them.</p>
            </Q>
          )}
          {step === 10 && (
            <Q title="Gentle reminders" body="Optional. We'll never send guilt trips or more than one reminder a day.">
              <Options<'yes' | 'no'>
                value={reminders ? 'yes' : 'no'}
                onChange={(v) => setReminders(v === 'yes')}
                options={[
                  { value: 'yes', label: 'Yes, remind me', body: 'One daily nudge to move' },
                  { value: 'no', label: 'Not now', body: 'You can switch this on in Profile' },
                ]}
              />
              {reminders && <TextInput label="Preferred time" type="time" value={reminderTime} onChange={(e) => setReminderTime(e.target.value)} />}
              <p className="mt-2 text-xs text-muted">Your choice is saved now. Reminder notifications switch on in a later update, and your phone will ask permission then.</p>
            </Q>
          )}
          {step === TOTAL && (
            <Center>
              <h1 className="font-display text-4xl leading-tight">
                Welcome to Yzelle Active{name.trim() ? `, ${name.trim()}` : ''}. Let's begin.
              </h1>
              <p className="mt-4 text-brand-stone">Progress over perfection. A 10-minute walk counts.</p>
            </Center>
          )}
        </div>

        <Button full onClick={step === TOTAL ? finish : next}>
          {step === 1 ? 'Get started' : step === TOTAL ? 'Go to my dashboard' : 'Continue'}
        </Button>
      </div>
    </div>
  );
}

function Center({ children }: { children: ReactNode }) {
  return <div className="flex h-full min-h-[60vh] flex-col justify-center text-center">{children}</div>;
}

function Q({ title, body, children }: { title: string; body?: string; children: ReactNode }) {
  return (
    <div>
      <h1 className="font-display text-3xl leading-tight">{title}</h1>
      {body && <p className="mt-2 text-muted">{body}</p>}
      <div className="mt-6">{children}</div>
    </div>
  );
}

function Options<T extends string>({ value, onChange, options }: { value?: T; onChange: (v: T) => void; options: { value: T; label: string; body: string }[] }) {
  return (
    <div role="radiogroup" className="space-y-3">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={`w-full rounded-card border p-4 text-left transition ${on ? 'border-accent bg-accent/10 ring-1 ring-accent' : 'border-line/15'}`}
          >
            <p className="font-medium">{o.label}</p>
            <p className="text-sm text-muted">{o.body}</p>
          </button>
        );
      })}
    </div>
  );
}

export function Stepper({ label, value, onChange, min, max, step = 1 }: { label: string; value: number; onChange: (v: number) => void; min: number; max: number; step?: number }) {
  return (
    <div className="mb-3 flex items-center justify-between rounded-card border border-line/15 p-3">
      <span className="text-sm font-medium">{label}</span>
      <div className="flex items-center gap-3">
        <button aria-label={`Decrease ${label}`} onClick={() => onChange(Math.max(min, value - step))} className="grid h-11 w-11 place-items-center rounded-full border border-line/20 text-lg">
          −
        </button>
        <span className="w-10 text-center font-display text-xl tabular" aria-live="polite">
          {value}
        </span>
        <button aria-label={`Increase ${label}`} onClick={() => onChange(Math.min(max, value + step))} className="grid h-11 w-11 place-items-center rounded-full border border-line/20 text-lg">
          +
        </button>
      </div>
    </div>
  );
}
