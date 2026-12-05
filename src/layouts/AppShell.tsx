import { NavLink, Outlet } from 'react-router-dom';
import { Dumbbell, Footprints, House, TrendingUp, UserRound, type LucideIcon } from 'lucide-react';

const tabs: { to: string; label: string; icon: LucideIcon }[] = [
  { to: '/', label: 'Home', icon: House },
  { to: '/move', label: 'Move', icon: Footprints },
  { to: '/train', label: 'Train', icon: Dumbbell },
  { to: '/progress', label: 'Progress', icon: TrendingUp },
  { to: '/profile', label: 'Profile', icon: UserRound },
];

/** Every main screen: scrollable content above a fixed five-tab bottom bar. */
export function AppShell() {
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:p-3">
        Skip to content
      </a>
      <main id="main" className="pt-safe flex-1 px-5 pb-28">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  );
}

function BottomNav() {
  return (
    <nav
      aria-label="Main"
      className="pb-safe fixed inset-x-0 bottom-0 z-20 border-t border-line/10 bg-bg/95 backdrop-blur"
    >
      <ul className="mx-auto grid max-w-md grid-cols-5">
        {tabs.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex min-h-[60px] flex-col items-center justify-center gap-1 text-[11px] font-medium uppercase tracking-[0.08em] ${
                  isActive ? 'text-accent' : 'text-muted'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon aria-hidden size={22} strokeWidth={isActive ? 2 : 1.5} />
                  <span>{label}</span>
                  <span
                    aria-hidden
                    className={`h-0.5 w-5 rounded-full ${isActive ? 'bg-gold' : 'bg-transparent'}`}
                  />
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
