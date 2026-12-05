import { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, Square } from 'lucide-react';
import { Button } from './ui';

/**
 * Countdown timer calculated from real clock time, so it stays correct
 * even if the phone locks or the app goes to the background.
 */
export function useCountdown(totalSec: number) {
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [banked, setBanked] = useState(0); // seconds elapsed before the last pause
  const [now, setNow] = useState(() => Date.now());

  const running = startedAt !== null;
  const elapsed = Math.min(totalSec > 0 ? totalSec : Infinity, banked + (running ? (now - startedAt) / 1000 : 0));
  const remaining = Math.max(0, totalSec - elapsed);

  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(t);
  }, [running]);

  const start = useCallback(() => {
    setNow(Date.now());
    setStartedAt(Date.now());
  }, []);
  const pause = useCallback(() => {
    if (startedAt === null) return;
    setBanked((b) => b + (Date.now() - startedAt) / 1000);
    setStartedAt(null);
  }, [startedAt]);
  const reset = useCallback(() => {
    setStartedAt(null);
    setBanked(0);
  }, []);

  return { running, elapsed, remaining, start, pause, reset, started: running || banked > 0 };
}

export const clock = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
};

/** Keeps the screen on while a timer runs (where the phone allows it). */
function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    let lock: { release: () => Promise<void> } | null = null;
    const nav = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> } };
    nav.wakeLock?.request('screen').then((l) => (lock = l)).catch(() => undefined);
    return () => {
      lock?.release().catch(() => undefined);
    };
  }, [active]);
}

/** Short chime + vibration when a countdown ends. */
export function chime() {
  try {
    navigator.vibrate?.([200, 100, 200]);
  } catch {
    /* not supported */
  }
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    [0, 0.25].forEach((delay) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = 880;
      g.gain.setValueAtTime(0.0001, ctx.currentTime + delay);
      g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + delay + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + 0.22);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + delay);
      o.stop(ctx.currentTime + delay + 0.25);
    });
    window.setTimeout(() => ctx.close().catch(() => undefined), 800);
  } catch {
    /* audio not available */
  }
}

export function ActivityTimer({ minutes, onFinish }: { minutes: number; onFinish: (elapsedSec: number) => void }) {
  const total = Math.max(1, Math.round(minutes * 60));
  const t = useCountdown(total);
  const done = t.remaining <= 0;
  const notified = useRef(false);
  useWakeLock(t.running);

  useEffect(() => {
    if (done && !notified.current) {
      notified.current = true;
      t.pause();
      chime();
    }
  }, [done, t]);

  const pct = t.elapsed / total;
  return (
    <div className="flex flex-col items-center">
      <div className="relative my-6 grid h-64 w-64 place-items-center">
        <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden>
          <circle cx="50" cy="50" r="45" fill="none" strokeWidth="3" className="stroke-line/10" />
          <circle cx="50" cy="50" r="45" fill="none" strokeWidth="3" strokeLinecap="round" className="stroke-gold" strokeDasharray={283} strokeDashoffset={283 * (1 - pct)} />
        </svg>
        <div className="text-center" role="timer" aria-live="off">
          <p className="font-display text-6xl tabular">{clock(t.remaining)}</p>
          <p className="mt-1 text-sm text-muted">{done ? 'Time! Well done.' : t.running ? 'Keep going' : t.started ? 'Paused' : `${minutes} min`}</p>
        </div>
      </div>
      <div className="flex w-full gap-3">
        {!done &&
          (t.running ? (
            <Button variant="secondary" full onClick={t.pause}>
              <Pause aria-hidden size={18} /> Pause
            </Button>
          ) : (
            <Button full onClick={t.start}>
              <Play aria-hidden size={18} /> {t.started ? 'Resume' : 'Start'}
            </Button>
          ))}
        {(t.started || done) && (
          <Button full variant={done ? 'primary' : 'secondary'} onClick={() => onFinish(Math.round(t.elapsed))}>
            <Square aria-hidden size={16} /> Finish and save
          </Button>
        )}
      </div>
      {t.started && !done && <p className="mt-3 text-center text-xs text-muted">Finishing early saves the time you actually did ({clock(t.elapsed)}).</p>}
    </div>
  );
}

/** Rest countdown shown during a workout after a set is ticked. */
export function RestBar({ seconds, onClose }: { seconds: number; onClose: () => void }) {
  const t = useCountdown(seconds);
  const fired = useRef(false);
  useEffect(() => {
    t.start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (t.remaining <= 0 && !fired.current) {
      fired.current = true;
      chime();
      const x = window.setTimeout(onClose, 1500);
      return () => window.clearTimeout(x);
    }
  }, [t.remaining, onClose]);
  return (
    <div className="fixed inset-x-0 bottom-[76px] z-30 mx-auto max-w-md px-4">
      <div className="flex items-center gap-3 rounded-card bg-brand-black px-4 py-3 text-brand-offwhite shadow-lg ring-1 ring-brand-gold/40">
        <p className="flex-1 text-sm">
          Rest <span className="font-display text-xl tabular">{clock(t.remaining)}</span>
        </p>
        <button onClick={onClose} className="min-h-[44px] rounded-full px-4 text-sm font-semibold uppercase tracking-[0.1em] text-brand-gold">
          {t.remaining <= 0 ? 'Go' : 'Skip'}
        </button>
      </div>
    </div>
  );
}
