import { useEffect, useId, useState, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, type LucideIcon } from 'lucide-react';
import { useToasts } from '../data/store';

/* ---------- Page header with back button ---------- */

export function PageHeader({ title, eyebrow, back, action }: { title: string; eyebrow?: string; back?: string; action?: ReactNode }) {
  const navigate = useNavigate();
  return (
    <header className="flex items-center gap-2 pb-4 pt-3">
      {back !== undefined && (
        <button
          onClick={() => (window.history.length > 1 ? navigate(-1) : navigate(back))}
          className="-ml-2 grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-surface/50"
          aria-label="Back"
        >
          <ChevronLeft aria-hidden size={24} strokeWidth={1.75} />
        </button>
      )}
      <div className="min-w-0 flex-1">
        {eyebrow && <p className="text-xs font-medium uppercase tracking-brand text-muted">{eyebrow}</p>}
        <h1 className="truncate text-2xl leading-tight">{title}</h1>
      </div>
      {action}
    </header>
  );
}

/* ---------- Form fields ---------- */

export function Field({ label, hint, children, id }: { label: string; hint?: string; children: ReactNode; id: string }) {
  return (
    <div className="mb-4">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

const inputCls =
  'w-full min-h-[48px] rounded-field border border-line/20 bg-bg px-3.5 text-base text-ink placeholder:text-muted/70 focus:border-accent';

export function TextInput({ label, hint, ...rest }: { label: string; hint?: string } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <Field label={label} hint={hint} id={id}>
      <input id={id} className={inputCls} {...rest} />
    </Field>
  );
}

export function TextArea({ label, hint, ...rest }: { label: string; hint?: string } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <Field label={label} hint={hint} id={id}>
      <textarea id={id} className={`${inputCls} min-h-[120px] py-3 leading-relaxed`} {...rest} />
    </Field>
  );
}

export function SelectInput({
  label,
  hint,
  options,
  ...rest
}: { label: string; hint?: string; options: { value: string; label: string }[] } & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <Field label={label} hint={hint} id={id}>
      <select id={id} className={inputCls} {...rest}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

/** Parses a number field; empty text becomes null. */
export const toNumber = (text: string): number | null => {
  if (text.trim() === '') return null;
  const n = Number(text.replace(',', '.'));
  return Number.isFinite(n) ? n : null;
};

/* ---------- Choice chips ---------- */

export function Chips<T extends string>({
  label,
  options,
  value,
  onChange,
  multi = false,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T[];
  onChange: (next: T[]) => void;
  multi?: boolean;
}) {
  return (
    <div role={multi ? 'group' : 'radiogroup'} aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = value.includes(o.value);
        return (
          <button
            key={o.value}
            type="button"
            role={multi ? 'checkbox' : 'radio'}
            aria-checked={on}
            onClick={() => onChange(multi ? (on ? value.filter((v) => v !== o.value) : [...value, o.value]) : [o.value])}
            className={`min-h-[44px] rounded-full border px-4 text-sm font-medium transition ${
              on ? 'border-accent bg-accent text-on-accent' : 'border-line/20 text-ink'
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* ---------- Delete with a second tap to confirm ---------- */

export function ConfirmButton({ label, confirmLabel, onConfirm }: { label: string; confirmLabel: string; onConfirm: () => void }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = window.setTimeout(() => setArmed(false), 4000);
    return () => window.clearTimeout(t);
  }, [armed]);
  return (
    <button
      type="button"
      onClick={() => (armed ? onConfirm() : setArmed(true))}
      className={`min-h-[48px] w-full rounded-full border px-6 text-sm font-semibold uppercase tracking-[0.12em] ${
        armed ? 'border-red-700 bg-red-700 text-white' : 'border-red-700/50 text-red-700 dark:text-red-400'
      }`}
    >
      {armed ? confirmLabel : label}
    </button>
  );
}

/* ---------- Progress ---------- */

export function ProgressRing({ value, max, size = 120, label, children }: { value: number; max: number; size?: number; label: string; children?: ReactNode }) {
  const pct = max > 0 ? Math.min(1, value / max) : 0;
  const r = (size - 12) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={label}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth="8" className="stroke-line/10" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          className="stroke-gold transition-all duration-500"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  );
}

export function ProgressBar({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="h-2 w-full overflow-hidden rounded-full bg-line/10">
      <div className="h-full rounded-full bg-accent transition-all duration-500" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function StatTile({ label, value, sub }: { label: string; value: ReactNode; sub?: string }) {
  return (
    <div className="rounded-card border border-line/10 bg-surface/40 p-3.5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">{label}</p>
      <p className="mt-1 font-display text-2xl tabular leading-none">{value}</p>
      {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
    </div>
  );
}

/* ---------- Navigation rows ---------- */

export function LinkRow({ to, icon: Icon, title, body, aside }: { to: string; icon?: LucideIcon; title: string; body?: string; aside?: ReactNode }) {
  return (
    <Link to={to} className="flex min-h-[56px] items-center gap-4 py-3">
      {Icon && <Icon aria-hidden size={22} strokeWidth={1.5} className="shrink-0" />}
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-medium">{title}</p>
        {body && <p className="text-sm text-muted">{body}</p>}
      </div>
      {aside}
      <ChevronRight aria-hidden size={18} className="shrink-0 text-muted" />
    </Link>
  );
}

export function Tag({ children }: { children: ReactNode }) {
  return <span className="rounded-full border border-line/20 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">{children}</span>;
}

/* ---------- Toasts ---------- */

export function Toaster() {
  const toasts = useToasts();
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[84px] z-50 flex flex-col-reverse items-center gap-2 px-4">
      {toasts.map((t) => (
        <div key={t.id} className="rounded-full bg-brand-black px-5 py-3 text-sm font-medium text-brand-offwhite shadow-lg ring-1 ring-brand-gold/50">
          {t.text}
        </div>
      ))}
    </div>
  );
}
