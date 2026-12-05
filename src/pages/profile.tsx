import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Database, HeartPulse, LifeBuoy, Lock, LogIn, Pencil, ShoppingBag, Sparkles, Users } from 'lucide-react';
import { Button, Card, ComingSoon, FeatureRow, ScreenHeader, Section, SegmentedControl } from '../components/ui';
import { Chips, ConfirmButton, LinkRow, PageHeader, StatTile, TextInput } from '../components/kit';
import { challengeBySlug, exerciseBySlug } from '../data/content';
import { emptyData, getData, normalise, replaceData, setData, showToast, useAppData } from '../data/store';
import { suggestedTargets } from '../data/stats';
import type { Environment, Level, Profile } from '../data/types';
import { useTheme, type ThemeChoice } from '../hooks/useTheme';
import { useUnits } from '../hooks/useUnits';
import { localDate } from '../lib/dates';
import { saveTextFile, toCsv } from '../lib/exporter';
import type { UnitSystem } from '../lib/units';
import { Stepper } from './OnboardingPage';

const levelLabel = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' };
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const patchProfile = (p: Partial<Profile>) => setData((d) => (d.profile ? { ...d, profile: { ...d.profile, ...p } } : d));

export function ProfilePage() {
  const data = useAppData();
  const { choice, setChoice } = useTheme();
  const { units, setUnits } = useUnits();
  const p = data.profile!;

  return (
    <>
      <ScreenHeader eyebrow="Your profile" title={p.name || 'Profile'} />
      <Card className="flex items-center justify-between gap-3">
        <div>
          <p className="font-medium">{levelLabel[p.level]}</p>
          <p className="text-sm text-muted">{p.weeklyWorkoutTarget} workouts · {p.weeklyWalkTarget} walks a week · {p.dailyActiveMinutesTarget} min a day</p>
        </div>
        <LinkButton to="/profile/edit" />
      </Card>

      <Section title="Appearance">
        <SegmentedControl<ThemeChoice> label="Appearance" value={choice} onChange={setChoice} options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }, { value: 'system', label: 'Phone' }]} />
      </Section>

      <Section title="Units">
        <SegmentedControl<UnitSystem> label="Units" value={units} onChange={setUnits} options={[{ value: 'metric', label: 'Metric (km, kg)' }, { value: 'imperial', label: 'Imperial (mi, lb)' }]} />
      </Section>

      <Section title="Reminders">
        <Card>
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-medium">Daily movement reminder</p>
              <p className="text-sm text-muted">{p.remindersWanted ? `Preferred time ${p.reminderTime}` : 'Off'}</p>
            </div>
            <Chips<'on' | 'off'> label="Daily reminder" value={[p.remindersWanted ? 'on' : 'off']} onChange={(v) => patchProfile({ remindersWanted: v[0] === 'on' })} options={[{ value: 'on', label: 'On' }, { value: 'off', label: 'Off' }]} />
          </div>
          {p.remindersWanted && <div className="mt-3"><TextInput label="Preferred time" type="time" value={p.reminderTime} onChange={(e) => patchProfile({ reminderTime: e.target.value })} /></div>}
          <div className="mt-2 flex items-center justify-between gap-3 border-t border-line/10 pt-3">
            <div>
              <p className="font-medium">Product news and offers</p>
              <p className="text-sm text-muted">Separate from activity reminders</p>
            </div>
            <Chips<'on' | 'off'> label="Promotional messages" value={[p.promotionalOptIn ? 'on' : 'off']} onChange={(v) => patchProfile({ promotionalOptIn: v[0] === 'on' })} options={[{ value: 'on', label: 'On' }, { value: 'off', label: 'Off' }]} />
          </div>
          <p className="mt-3 text-xs text-muted">Your choices are saved. Notifications themselves switch on in a later update; your phone will ask permission first.</p>
        </Card>
      </Section>

      <Section title="Your data and help">
        <Card className="divide-y divide-line/10 py-1">
          <LinkRow to="/profile/data" icon={Database} title="Your data" body="Export, back up, restore or delete" />
          <LinkRow to="/profile/privacy" icon={Lock} title="Privacy" body="What is stored and why" />
          <LinkRow to="/profile/help" icon={LifeBuoy} title="Help and support" body="FAQ and reporting a problem" />
        </Card>
      </Section>

      <Section title="Coming later">
        <Card className="divide-y divide-line/10 py-1">
          <FeatureRow icon={LogIn} title="Account and sync" body="Sign in, keep data across devices" status={<ComingSoon label="Step 2" />} />
          <FeatureRow icon={HeartPulse} title="Health Connect" body="Automatic steps and activity" status={<ComingSoon label="Phase 5" />} />
          <FeatureRow icon={Bell} title="Notifications" body="Reminders you control" status={<ComingSoon label="Phase 5" />} />
          <FeatureRow icon={ShoppingBag} title="Shop and rewards" body="Activewear, wishlist, Active Rewards" status={<ComingSoon label="Phase 3" />} />
          <FeatureRow icon={Users} title="Community" body="Group challenges, private by default" status={<ComingSoon label="Phase 4" />} />
          <FeatureRow icon={Sparkles} title="Yzelle Active Plus" body="Advanced analytics and programs" status={<ComingSoon label="Later" />} />
        </Card>
      </Section>
      <p className="mt-8 text-center text-xs text-muted">Yzelle Active · test version {__APP_VERSION__} · MOVE. TRAIN. BECOME.</p>
    </>
  );
}

function LinkButton({ to }: { to: string }) {
  const navigate = useNavigate();
  return (
    <button onClick={() => navigate(to)} aria-label="Edit profile" className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line/20">
      <Pencil aria-hidden size={18} />
    </button>
  );
}

export function ProfileEditPage() {
  const data = useAppData();
  const navigate = useNavigate();
  const p = data.profile!;
  const [draft, setDraft] = useState<Profile>(p);
  const set = (x: Partial<Profile>) => setDraft({ ...draft, ...x });
  const sug = suggestedTargets(draft.level);

  return (
    <>
      <PageHeader title="Edit profile" back="/profile" />
      <TextInput label="First name" value={draft.name} onChange={(e) => set({ name: e.target.value })} maxLength={40} />
      <p className="mb-2 text-sm font-medium">Fitness level</p>
      <Chips<Level> label="Fitness level" value={[draft.level]} onChange={(v) => set({ level: v[0] })} options={[{ value: 'beginner', label: 'Beginner' }, { value: 'intermediate', label: 'Intermediate' }, { value: 'advanced', label: 'Advanced' }]} />
      {draft.level !== p.level && (
        <Card className="mt-3 text-sm">
          Changing level doesn't change your targets by itself. Suggested for {levelLabel[draft.level].toLowerCase()}: {sug.weeklyWorkoutTarget} workouts, {sug.weeklyWalkTarget} walks, {sug.dailyActiveMinutesTarget} min a day.
          <Button variant="secondary" full className="mt-3" onClick={() => set(sug)}>Use suggested targets</Button>
        </Card>
      )}
      <Section title="Targets">
        <Stepper label="Workouts per week" value={draft.weeklyWorkoutTarget} min={0} max={6} onChange={(v) => set({ weeklyWorkoutTarget: v })} />
        <Stepper label="Walks per week" value={draft.weeklyWalkTarget} min={0} max={7} onChange={(v) => set({ weeklyWalkTarget: v })} />
        <Stepper label="Active minutes per day" value={draft.dailyActiveMinutesTarget} min={10} max={120} step={5} onChange={(v) => set({ dailyActiveMinutesTarget: v })} />
      </Section>
      <Section title="Training days">
        <Chips<string> multi label="Training days" value={draft.trainingDays.map(String)} onChange={(v) => set({ trainingDays: v.map(Number).sort() })} options={DAYS.map((d, i) => ({ value: String(i), label: d }))} />
        <div className="mt-3">
          <Chips<string> label="Session length" value={[String(draft.sessionMinutes)]} onChange={(v) => set({ sessionMinutes: Number(v[0]) })} options={['15', '20', '30', '45', '60'].map((m) => ({ value: m, label: `${m} min` }))} />
        </div>
      </Section>
      <Section title="Where you train">
        <Chips<Environment> label="Environment" value={draft.environment ? [draft.environment] : []} onChange={(v) => set({ environment: v[0] })} options={[{ value: 'home', label: 'Home' }, { value: 'gym', label: 'Gym' }, { value: 'outdoors', label: 'Outdoors' }, { value: 'combination', label: 'Combination' }]} />
      </Section>
      <Button full className="mt-8" onClick={() => { setData((d) => ({ ...d, profile: { ...draft, name: draft.name.trim() } })); showToast('Profile saved'); navigate(-1); }}>Save</Button>
    </>
  );
}

/* ---------- Your data ---------- */

export function DataPage() {
  const data = useAppData();
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState('');
  const stamp = localDate();
  const exName = (s: string) => exerciseBySlug.get(s)?.name ?? s;

  const run = async (name: string, rows: (string | number | boolean | null)[][]) => {
    if (rows.length <= 1) return setMessage('Nothing to export yet.');
    const r = await saveTextFile(`yzelle-active-${name}-${stamp}.csv`, toCsv(rows), 'text/csv');
    setMessage(r === 'cancelled' ? '' : `Exported ${rows.length - 1} rows.`);
  };

  const exports = [
    { label: 'Walks', go: () => run('walks', [['date', 'start_time', 'duration_min', 'distance_m', 'steps', 'notes'], ...data.walks.map((w) => [w.date, w.startTime, w.durationMin, w.distanceM, w.steps, w.notes])]) },
    { label: 'Workouts (one row per set)', go: () => run('workouts', [['date', 'workout', 'category', 'duration_min', 'exercise', 'set', 'reps', 'weight_kg', 'done'], ...data.workouts.flatMap((w) => w.exercises.flatMap((e) => e.sets.map((s, i) => [w.date, w.name, w.category, w.durationMin, exName(e.exerciseSlug), i + 1, s.reps, s.weightKg, s.done]))) ]) },
    { label: 'Movement sessions and challenges', go: () => run('movement', [['date', 'type', 'title', 'minutes'], ...data.sessions.map((s) => [s.date, 'session', s.title, Math.round(s.durationSec / 6) / 10]), ...data.challengeCompletions.map((c) => [c.date, 'challenge', challengeBySlug.get(c.challengeSlug)?.title ?? c.challengeSlug, c.minutes])]) },
    { label: 'Habits', go: () => run('habits', [['date', 'habit'], ...data.habitCompletions.map((c) => [c.date, data.habits.find((h) => h.id === c.habitId)?.name ?? 'Deleted habit'])]) },
    { label: 'Journal', go: () => run('journal', [['date', 'prompt', 'entry', 'win', 'mood_1_to_5'], ...data.journal.map((j) => [j.date, j.prompt, j.body, j.wins, j.mood])]) },
    { label: 'Recovery', go: () => run('recovery', [['date', 'rest_day', 'sleep_hours', 'energy_1_to_5', 'notes'], ...data.recovery.map((r) => [r.date, r.restDay, r.sleepHours, r.energy, r.notes])]) },
  ];

  const backup = async () => {
    const r = await saveTextFile(`yzelle-active-backup-${stamp}.json`, JSON.stringify(getData(), null, 1), 'application/json');
    setMessage(r === 'cancelled' ? '' : 'Backup created. Keep it somewhere safe, like Google Drive.');
  };

  const restore = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text());
      if (!parsed || parsed.version !== 1) throw new Error('not a backup');
      replaceData(normalise(parsed));
      setMessage('Backup restored.');
      showToast('Backup restored');
    } catch {
      setMessage('That file is not a Yzelle Active backup. Nothing was changed.');
    }
  };

  const counts = { Walks: data.walks.length, Workouts: data.workouts.length, Habits: data.habits.length, Journal: data.journal.length };

  return (
    <>
      <PageHeader title="Your data" back="/profile" />
      <Card className="text-sm">Everything is saved only on this phone. If you uninstall the app or clear its storage, your data is deleted — make a backup first.</Card>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {Object.entries(counts).map(([k, v]) => <StatTile key={k} label={k} value={v} />)}
      </div>
      <Section title="Export as CSV (opens in Excel or Google Sheets)">
        <div className="space-y-2">
          {exports.map((e) => <Button key={e.label} full variant="secondary" onClick={e.go}>{e.label}</Button>)}
        </div>
      </Section>
      <Section title="Backup and restore">
        <div className="space-y-2">
          <Button full onClick={backup}>Create full backup</Button>
          <Button full variant="secondary" onClick={() => fileRef.current?.click()}>Restore from backup</Button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) restore(f); e.target.value = ''; }} />
        </div>
        <p className="mt-2 text-xs text-muted">Restoring replaces what is on this phone with the backup.</p>
      </Section>
      {message && <p role="status" className="mt-4 text-sm font-medium">{message}</p>}
      <Section title="Delete everything">
        <ConfirmButton label="Delete all my data" confirmLabel="Tap again — this cannot be undone" onConfirm={() => { replaceData(emptyData()); navigate('/', { replace: true }); }} />
        <p className="mt-2 text-xs text-muted">Removes your profile, activity, habits, goals, plan, journal and badges from this phone, and restarts onboarding.</p>
      </Section>
    </>
  );
}

export function PrivacyPage() {
  return (
    <>
      <PageHeader title="Privacy" back="/profile" />
      <div className="space-y-4 text-[15px] leading-relaxed">
        <Card>
          <p className="font-medium">Where your data lives</p>
          <p className="mt-1 text-sm text-muted">In this test version, everything stays on this phone. Nothing is sent to Yzelle Active or anyone else. There are no ads and no tracking.</p>
        </Card>
        <Card>
          <p className="font-medium">What is stored</p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-muted">
            <li>Profile: first name, fitness level, goals, preferred days and targets</li>
            <li>Activity you log: walks, sessions, challenges, workouts and sets</li>
            <li>Habits, goals, weekly plan, recovery entries and badges</li>
            <li>Journal entries — private, never used for recommendations</li>
          </ul>
          <p className="mt-2 text-sm text-muted">Body weight, measurements and calories are not collected.</p>
        </Card>
        <Card>
          <p className="font-medium">Your control</p>
          <p className="mt-1 text-sm text-muted">Export, back up or delete everything from Profile → Your data, at no cost, at any time.</p>
        </Card>
        <Card>
          <p className="font-medium">When accounts arrive</p>
          <p className="mt-1 text-sm text-muted">Data will be stored securely in Australia (Sydney), visible only to you. A full privacy policy will be published and reviewed before public launch.</p>
        </Card>
      </div>
    </>
  );
}

export function HelpPage() {
  const faqs = [
    ['Is my data backed up?', 'Not automatically yet. Use Profile → Your data → Create full backup, and save the file to Google Drive or email it to yourself.'],
    ['Why can’t the app count my steps?', 'Automatic steps need the Health Connect integration, planned for a later phase. For now, type steps from your phone’s own step counter if you like.'],
    ['How is my streak counted?', 'Any day with logged activity counts, and so do planned or recorded rest days. If today has nothing yet, yesterday’s streak still stands.'],
    ['Do rest days count against me?', 'Never. Rest days count towards your streak because recovery is part of training.'],
    ['Something hurts. What should I do?', 'Stop, and get assessed by a doctor or physiotherapist. Yzelle Active gives general information only and is not medical advice.'],
    ['How do I report a problem?', 'Note the screen, what you tapped and what you expected, then send it to the Yzelle Active team. A support email and in-app feedback form will be added before launch.'],
  ];
  return (
    <>
      <PageHeader title="Help and support" back="/profile" />
      <div className="space-y-2">
        {faqs.map(([q, a]) => (
          <details key={q} className="rounded-card border border-line/10 bg-surface/40 p-4">
            <summary className="min-h-[28px] cursor-pointer font-medium">{q}</summary>
            <p className="mt-2 text-sm text-muted">{a}</p>
          </details>
        ))}
      </div>
      <Card className="mt-6 text-sm text-muted">Terms and conditions and the privacy policy are placeholders during testing and will be professionally reviewed before launch.</Card>
    </>
  );
}
