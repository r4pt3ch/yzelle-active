import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BookOpen, Lock, Plus } from 'lucide-react';
import { Button, Card, EmptyState, Section } from '../components/ui';
import { Chips, ConfirmButton, PageHeader, TextArea, TextInput } from '../components/kit';
import { newId, nowIso, removeItem, setData, showToast, updateItem, useAppData } from '../data/store';
import { sumRange, totalsByDay, weekRange } from '../data/stats';
import { localDate, shortDay } from '../lib/dates';
import { NotFound } from './move';

export const PROMPTS = [
  'What did I accomplish today?',
  'What am I proud of?',
  'How did I move today?',
  'What would I like to improve tomorrow?',
  'What did I learn about myself this week?',
  'What went well, and what was hard?',
];
export const MOODS = [
  { value: '1', label: 'Drained' },
  { value: '2', label: 'Low' },
  { value: '3', label: 'Steady' },
  { value: '4', label: 'Good' },
  { value: '5', label: 'Strong' },
];
const moodLabel = (m: number | null) => (m ? MOODS[m - 1].label : null);

export function JournalPage() {
  const data = useAppData();
  const today = localDate();
  const entries = [...data.journal].sort((a, b) => (a.date + a.createdAt < b.date + b.createdAt ? 1 : -1));
  const [ws, we] = weekRange(today);
  const week = entries.filter((e) => e.date >= ws && e.date <= we);
  const moods = week.map((e) => e.mood).filter((m): m is number => m != null);
  const avgMood = moods.length ? Math.round(moods.reduce((a, b) => a + b, 0) / moods.length) : null;
  const wins = week.map((e) => e.wins).filter(Boolean);
  const activity = sumRange(totalsByDay(data), ws, we);

  return (
    <>
      <PageHeader title="Active Journal" eyebrow="Private to you" back="/" action={<Link to="/journal/new" aria-label="New entry" className="grid h-11 w-11 place-items-center rounded-full bg-accent text-on-accent"><Plus aria-hidden size={20} /></Link>} />
      <Card className="flex gap-3 text-sm text-muted"><Lock aria-hidden size={18} className="shrink-0" /> Entries are stored only on this phone and are never shared or used for recommendations.</Card>

      <Section title="This week's reflection">
        <Card>
          {week.length === 0 ? (
            <p className="text-sm text-muted">No entries this week yet. A few lines is enough.</p>
          ) : (
            <>
              <p className="text-sm">
                {week.length} {week.length === 1 ? 'entry' : 'entries'}{avgMood ? ` · mostly feeling ${moodLabel(avgMood)?.toLowerCase()}` : ''} · {activity.minutes} active minutes · {activity.workouts} workouts
              </p>
              {wins.length > 0 && (
                <>
                  <p className="mt-3 text-xs font-semibold uppercase tracking-[0.1em] text-muted">Wins</p>
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">{wins.map((w, i) => <li key={i}>{w}</li>)}</ul>
                </>
              )}
            </>
          )}
        </Card>
      </Section>

      <Section title="Entries">
        {entries.length === 0 ? (
          <EmptyState icon={BookOpen} title="Start your journal" body="Reflect on how you moved, what went well and what you'll try next." action={<Link to="/journal/new" className="text-sm font-semibold underline">Write the first entry</Link>} />
        ) : (
          <div className="space-y-3">
            {entries.map((e) => (
              <Link key={e.id} to={`/journal/${e.id}`} className="block">
                <Card>
                  <div className="flex justify-between text-xs text-muted"><span>{shortDay(e.date)}</span>{e.mood && <span>{moodLabel(e.mood)}</span>}</div>
                  {e.prompt && <p className="mt-1 text-sm font-medium">{e.prompt}</p>}
                  <p className="mt-1 line-clamp-3 text-sm">{e.body || e.wins}</p>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </Section>
    </>
  );
}

export function JournalEntryPage() {
  const { id } = useParams();
  const data = useAppData();
  const navigate = useNavigate();
  const existing = id ? data.journal.find((e) => e.id === id) : undefined;
  const [date, setDate] = useState(existing?.date ?? localDate());
  const [prompt, setPrompt] = useState<string | null>(existing?.prompt ?? PROMPTS[0]);
  const [body, setBody] = useState(existing?.body ?? '');
  const [wins, setWins] = useState(existing?.wins ?? '');
  const [mood, setMood] = useState<number | null>(existing?.mood ?? null);
  const [error, setError] = useState('');
  if (id && !existing) return <NotFound what="entry" back="/journal" />;

  const save = () => {
    if (!body.trim() && !wins.trim()) return setError('Write a few words in the entry or your win.');
    const record = { date, prompt, body: body.trim(), wins: wins.trim(), mood, updatedAt: nowIso() };
    if (existing) updateItem('journal', existing.id, record);
    else setData((d) => ({ ...d, journal: [...d.journal, { id: newId(), createdAt: nowIso(), ...record }] }));
    showToast('Journal saved');
    navigate('/journal', { replace: true });
  };

  return (
    <>
      <PageHeader title={existing ? 'Edit entry' : 'New entry'} back="/journal" />
      <TextInput label="Date" type="date" value={date} max={localDate()} onChange={(e) => setDate(e.target.value)} />
      <p className="mb-2 text-sm font-medium">Prompt</p>
      <div className="-mx-5 mb-4 overflow-x-auto px-5">
        <div className="flex w-max gap-2">
          <Chips<string> label="Prompt" value={prompt ? [prompt] : ['none']} onChange={(v) => setPrompt(v[0] === 'none' ? null : v[0])} options={[...PROMPTS.map((p) => ({ value: p, label: p })), { value: 'none', label: 'Free writing' }]} />
        </div>
      </div>
      <TextArea label={prompt ?? 'Your thoughts'} value={body} onChange={(e) => setBody(e.target.value)} maxLength={4000} />
      <TextInput label="Today's win (optional)" value={wins} onChange={(e) => setWins(e.target.value)} placeholder="e.g. Walked even though it rained" maxLength={160} />
      <p className="mb-2 text-sm font-medium">How do you feel? (optional)</p>
      <Chips<string> label="Mood" value={mood ? [String(mood)] : []} onChange={(v) => setMood(Number(v[0]))} options={MOODS} />
      <p className="mt-4 text-xs text-muted">Photo attachments arrive with secure accounts in a later update.</p>
      {error && <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-400">{error}</p>}
      <Button full className="mt-5" onClick={save}>Save entry</Button>
      {existing && <div className="mt-3"><ConfirmButton label="Delete entry" confirmLabel="Tap again to delete" onConfirm={() => { removeItem('journal', existing.id); navigate('/journal', { replace: true }); }} /></div>}
    </>
  );
}
