import type { ButtonHTMLAttributes, ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

/* ---------- Brand ---------- */

export function Wordmark({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const cls = { sm: 'text-sm', md: 'text-lg', lg: 'text-3xl' }[size];
  return (
    <span className={`font-display font-medium uppercase tracking-brand ${cls}`} aria-label="Yzelle Active">
      Yzelle <span className="text-gold-text">Active</span>
    </span>
  );
}

export function GoldRule({ className = '' }: { className?: string }) {
  return <span aria-hidden className={`block h-px w-12 bg-gold ${className}`} />;
}

/* ---------- Layout ---------- */

export function ScreenHeader({ eyebrow, title, action }: { eyebrow?: string; title: string; action?: ReactNode }) {
  return (
    <header className="flex items-end justify-between gap-4 pb-5 pt-2">
      <div>
        {eyebrow && <p className="text-xs font-medium uppercase tracking-brand text-muted">{eyebrow}</p>}
        <h1 className="mt-1 text-2xl uppercase tracking-[0.08em]">{title}</h1>
      </div>
      {action}
    </header>
  );
}

export function Section({ title, children, aside }: { title: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="mt-7">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm uppercase tracking-[0.12em] text-muted">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-card border border-line/10 bg-surface/40 p-4 ${className}`}>{children}</div>;
}

/* ---------- Inputs ---------- */

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost';
  full?: boolean;
};

export function Button({ variant = 'primary', full, className = '', children, ...rest }: ButtonProps) {
  const styles = {
    primary: 'bg-accent text-on-accent hover:opacity-90',
    secondary: 'border border-line/25 text-ink hover:bg-surface/50',
    ghost: 'text-ink hover:bg-surface/50',
  }[variant];
  return (
    <button
      className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold uppercase tracking-[0.12em] transition disabled:cursor-not-allowed disabled:opacity-50 ${styles} ${full ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (next: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-full border border-line/15 p-1">
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <button
            key={o.value}
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(o.value)}
            className={`min-h-[40px] flex-1 rounded-full px-3 text-sm font-medium transition ${
              selected ? 'bg-accent text-on-accent' : 'text-muted'
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* ---------- Display ---------- */

export function EmptyState({
  icon: Icon,
  title,
  body,
  action,
}: {
  icon: LucideIcon;
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <Card className="flex flex-col items-center px-6 py-8 text-center">
      <span className="mb-4 grid h-14 w-14 place-items-center rounded-full border border-gold/60">
        <Icon aria-hidden size={24} strokeWidth={1.5} className="text-gold" />
      </span>
      <p className="font-display text-lg">{title}</p>
      <p className="mt-1 max-w-xs text-sm text-muted">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </Card>
  );
}

/** Clearly marks features that are planned but not yet working. */
export function ComingSoon({ label = 'Coming soon' }: { label?: string }) {
  return (
    <span className="rounded-full border border-line/20 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">
      {label}
    </span>
  );
}

export function FeatureRow({
  icon: Icon,
  title,
  body,
  status,
}: {
  icon: LucideIcon;
  title: string;
  body: string;
  status?: ReactNode;
}) {
  return (
    <div className="flex items-center gap-4 py-3">
      <Icon aria-hidden size={22} strokeWidth={1.5} className="shrink-0 text-ink" />
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-medium">{title}</p>
        <p className="text-sm text-muted">{body}</p>
      </div>
      {status}
    </div>
  );
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div aria-hidden className={`animate-pulse rounded-field bg-surface/60 ${className}`} />;
}

export function Notice({ tone = 'info', children }: { tone?: 'info' | 'error'; children: ReactNode }) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`rounded-card border p-4 text-sm ${tone === 'error' ? 'border-red-700/40' : 'border-line/15'}`}
    >
      {children}
    </div>
  );
}
