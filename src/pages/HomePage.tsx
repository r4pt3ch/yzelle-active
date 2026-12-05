import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BedDouble, BookOpen, CalendarDays, CheckCircle2, Circle, Dumbbell, Flame, Footprints, ShoppingBag, Sparkles, Target, Trophy,
} from 'lucide-react';
import { Button, Card, ComingSoon, GoldRule, Section, Wordmark } from '../components/ui';
import { ProgressBar, ProgressRing } from '../components/kit';
import { achievementByCode, challenges, messages, pickForDay } from '../data/content';
import { setPlanStatus, toggleHabit } from '../data/actions';
import { useAppData } from '../data/store';
import { currentStreak, goalProgress, habitDone, streakDays, sumRange, totalsByDay, weekRange } from '../data/stats';
import { greetingFor, localDate, localHour, longDateLabel } from '../lib/dates';

export function HomePage() {
  const data = useAppData();
  const navigate = useNavigate();
  const today = localDate();
  const now = new Date();
  const profile = data.profile!;

  const s = useMemo(() => {
    const byDay = totalsByDay(data);
    const [ws, we] = weekRange(today);
    const week = sumRange(byDay, ws, we);
    return {
      todayTotals: byDay.get(today),
      week,
      streak: currentStreak(streakDays(data), today),
      hasAnyActivity: byDay.size > 0,
    };
  }, [data, today]);

  const habits = data.habits.filter((h) => !h.archivedAt);
  const habitsDone = habits.filter((h) => habitDone(data, h.id, today)).length;
  const planToday = data.plan.filter((p) => p.date === today);
  const challenge = pickForDay(challenges, today);
  const challengeDone = data.challengeCompletions.some((c) => c.challengeSlug === challenge.slug && c.date === today);
  const goals = data.goals.filter((g) => g.status === 'active').slice(0, 3);
  const recent = [...data.achievements].sort((a, b) => (a.earnedAt < b.earnedAt ? 1 : -1)).slice(0, 3);
  const minutes = s.todayTotals?.minutes ?? 0;
  const target = profile.dailyActiveMinutesTarget;

  return (
    <>
      <div className="flex items-center justify-between pb-5 pt-4">
        <Wordmark size="sm" />
        <span className="text-xs text-muted">{longDateLabel(now)}</span>
      </div>

      <h1 className="text-3xl leading-tight">
        {greetingFor(localHour(now))}
        {profile.name ? `, ${profile.name}` : ''}.
      </h1>
      <p className="mt-1 text-muted">Your next level starts today.</p>
      <GoldRule className="mt-5" />

      <Section title="Today">
        <Card>
          <div className="flex items-center gap-5">
            <ProgressRing value={minutes} max={target} label={`${minutes} of ${target} active minutes today`}>
              <div>
                <p className="font-display text-3xl tabular leading-none">{minutes}</p>
                <p className="mt-1 text-[11px] uppercase tracking-[0.1em] text-muted">of {target} min</p>
              </div>
            </ProgressRing>
            <dl className="min-w-0 flex-1 space-y-2 text-[13px] leading-snug">
              <Row icon={Flame} label="Streak" value={`${s.streak}-day streak`} />
              <Row icon={Dumbbell} label="Workouts" value={`${s.week.workouts} / ${profile.weeklyWorkoutTarget} workouts this week`} />
              <Row icon={Footprints} label="Walks" value={`${s.week.walks} / ${profile.weeklyWalkTarget} walks this week`} />
              <Row icon={CheckCircle2} label="Habits" value={habits.length ? `${habitsDone} / ${habits.length} habits today` : 'No habits yet'} />
            </dl>
          </div>
          {!s.todayTotals && (
            <p className="mt-4 border-t border-line/10 pt-3 text-sm text-muted">
              {s.hasAnyActivity ? 'Nothing logged yet today. Pick it back up with something small.' : 'Nothing logged yet. A 10-minute walk counts.'}
            </p>
          )}
          <Button full className="mt-4" onClick={() => navigate(`/move/challenge/${challenge.slug}`)}>
            Start today's movement
          </Button>
        </Card>
      </Section>

      <Section title="Today's plan" aside={<Link to="/plan" className="text-sm font-medium text-gold-text">Week</Link>}>
        {planToday.length === 0 ? (
          <Card className="text-sm text-muted">
            Nothing planned for today. <Link to="/plan" className="font-medium text-ink underline">Plan your week</Link>
          </Card>
        ) : (
          <Card className="divide-y divide-line/10 py-1">
            {planToday.map((p) => (
              <TickRow key={p.id} done={p.status === 'done'} label={p.title} sub={p.kind === 'rest' ? 'Rest day — counts towards your streak' : p.minutes ? `${p.minutes} min` : undefined} onToggle={() => setPlanStatus(p.id, p.status === 'done' ? 'planned' : 'done')} />
            ))}
          </Card>
        )}
      </Section>

      <Section title="Habits" aside={<Link to="/habits" className="text-sm font-medium text-gold-text">All</Link>}>
        {habits.length === 0 ? (
          <Card className="text-sm text-muted">
            Small daily wins add up. <Link to="/habits/new" className="font-medium text-ink underline">Add your first habit</Link>
          </Card>
        ) : (
          <Card className="divide-y divide-line/10 py-1">
            {habits.slice(0, 5).map((h) => (
              <TickRow key={h.id} done={habitDone(data, h.id, today)} label={h.name} onToggle={() => toggleHabit(h.id, today)} />
            ))}
          </Card>
        )}
      </Section>

      <Section title="Today's challenge">
        <Link to={`/move/challenge/${challenge.slug}`}>
          <Card className="flex items-center justify-between gap-3">
            <div>
              <p className="font-medium">{challenge.title}</p>
              <p className="text-sm text-muted">{challenge.summary}</p>
            </div>
            {challengeDone ? <CheckCircle2 className="shrink-0 text-gold" aria-label="Completed" /> : <Trophy className="shrink-0 text-muted" aria-hidden size={20} />}
          </Card>
        </Link>
      </Section>

      {goals.length > 0 && (
        <Section title="Goals" aside={<Link to="/goals" className="text-sm font-medium text-gold-text">All</Link>}>
          <Card className="space-y-4">
            {goals.map((g) => {
              const p = goalProgress(data, g, today);
              return (
                <div key={g.id}>
                  <div className="mb-1.5 flex justify-between text-sm">
                    <span className="font-medium">{g.title}</span>
                    <span className="tabular text-muted">
                      {p} / {g.target} {g.unit}
                    </span>
                  </div>
                  <ProgressBar value={p} max={g.target} label={g.title} />
                </div>
              );
            })}
          </Card>
        </Section>
      )}

      <Section title="Achievements" aside={<Link to="/achievements" className="text-sm font-medium text-gold-text">All</Link>}>
        <Card className="flex items-center gap-3">
          <Trophy aria-hidden className="shrink-0 text-gold" />
          <p className="text-sm">
            {recent.length === 0
              ? 'Your first badge is one walk away: log any movement to earn First Move.'
              : `Latest: ${recent.map((r) => achievementByCode.get(r.code)?.name).join(', ')}`}
          </p>
        </Card>
      </Section>

      <Section title="Quick actions">
        <div className="grid grid-cols-2 gap-3">
          <Quick to="/train/log" icon={Dumbbell} label="Log a workout" />
          <Quick to="/move/walk/new" icon={Footprints} label="Record a walk" />
          <Quick to="/habits" icon={CheckCircle2} label="Complete a habit" />
          <Quick to="/plan" icon={CalendarDays} label="Weekly plan" />
          <Quick to="/move/challenges" icon={Target} label="Start a challenge" />
          <Quick to="/journal/new" icon={BookOpen} label="Active Journal" />
          <Quick to="/recovery" icon={BedDouble} label="Rest & recovery" />
          <Quick to="/achievements" icon={Trophy} label="Achievements" />
        </div>
      </Section>

      <Section title="Today's thought">
        <Card className="flex gap-3">
          <Sparkles aria-hidden size={20} strokeWidth={1.5} className="mt-1 shrink-0 text-gold" />
          <p className="font-display text-lg leading-snug">{pickForDay(messages, today).body}</p>
        </Card>
      </Section>

      <Section title="Yzelle Active Shop" aside={<ComingSoon label="Phase 3" />}>
        <Card className="flex items-center gap-3 text-sm text-muted">
          <ShoppingBag aria-hidden size={20} className="shrink-0" />
          The activewear shop opens in a later phase. No products are shown until real ones are added.
        </Card>
      </Section>
    </>
  );
}

function Row({ icon: Icon, label, value }: { icon: typeof Flame; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      <Icon aria-hidden size={16} className="shrink-0 text-gold" />
      <dt className="sr-only">{label}</dt>
      <dd className="tabular">{value}</dd>
    </div>
  );
}

export function TickRow({ done, label, sub, onToggle }: { done: boolean; label: string; sub?: string; onToggle: () => void }) {
  return (
    <button onClick={onToggle} role="checkbox" aria-checked={done} className="flex min-h-[52px] w-full items-center gap-3 py-2.5 text-left">
      {done ? <CheckCircle2 aria-hidden className="shrink-0 text-gold" /> : <Circle aria-hidden className="shrink-0 text-muted" />}
      <span className="min-w-0 flex-1">
        <span className={`block text-[15px] ${done ? 'text-muted line-through' : 'font-medium'}`}>{label}</span>
        {sub && <span className="block text-xs text-muted">{sub}</span>}
      </span>
      <span className="text-xs text-muted">{done ? 'Done' : 'To do'}</span>
    </button>
  );
}

function Quick({ to, icon: Icon, label }: { to: string; icon: typeof Flame; label: string }) {
  return (
    <Link to={to} className="flex min-h-[64px] items-center gap-3 rounded-card border border-line/10 bg-surface/40 px-3.5 py-3">
      <Icon aria-hidden size={20} strokeWidth={1.5} className="shrink-0 text-gold" />
      <span className="text-sm font-medium leading-tight">{label}</span>
    </Link>
  );
}
