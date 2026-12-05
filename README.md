# Yzelle Active

**MOVE. TRAIN. BECOME.** — a mobile-first lifestyle, movement and training app (PWA) for the Yzelle Active brand.

Current version: **0.2.0 — Standalone Android test app**

All data is stored on the phone (no account or server yet). The Supabase database files are
ready for Step 2, when accounts and sync are added.

## What works in this version

- Onboarding (11 screens, optional questions skippable) and editable profile and targets
- Home dashboard from real data: active-minute ring, streak, weekly workouts and walks, habits, plan, challenge, goals, badges
- Move: walk logging and history with milestones, 10 daily challenges with difficulty, movement library, activity timer, rest and recovery log
- Train: 8 starter templates, own templates (create, customise, duplicate), workout logger with rest timer, exercise library with filters, history, personal records
- Habits with streaks, calendar and explained completion rates
- Goals (weekly and cumulative, pause, complete) with level-based suggestions
- Weekly plan with planning assistant, repeat, move, reschedule missed, rest days
- Active Journal with prompts, mood, wins and weekly reflection
- Progress: week, month or custom range, daily chart, comparison with the previous period, activity calendar
- 12 achievement badges awarded from real records
- CSV export, full backup and restore, delete all data, privacy and help pages
- Light, dark and follow-the-phone themes; metric and imperial

## Get the Android test app

Follow **[docs/setup/android-test-app.md](docs/setup/android-test-app.md)** (phone only).
GitHub Actions builds the APK (`.github/workflows/android-apk.yml`) and publishes it under Releases.
Test it with **[docs/testing/standalone-test-checklist.md](docs/testing/standalone-test-checklist.md)**.

## For developers on a computer

```bash
npm install
npm run dev            # web version at http://localhost:5173
npm test               # 24 unit tests
npm run build:android  # build and copy into android/ (then open android/ in Android Studio)
```

## Stack

React 19 · TypeScript · Vite · Tailwind CSS · React Router · Lucide icons · Capacitor 8 (Android) · Vitest · Supabase ready for Step 2 · vite-plugin-pwa for the web version

## Project map

| Folder | Contents |
| --- | --- |
| `src/components` | Shared UI: buttons, cards, empty states, wordmark |
| `src/layouts` | App shell and bottom navigation |
| `src/pages` | One file per screen |
| `src/features/*` | Feature modules, filled in from Step 2 onward |
| `src/hooks` | Theme and units |
| `android/` | Capacitor Android project (icons, splash, test signing) |
| `src/lib` | Supabase client, dates (Melbourne timezone), units, ids |
| `src/data` | On-device store, calculations (stats.ts), starter content, actions |
| `public/assets/*` | Canva artwork goes here (placeholders until then) |
| `supabase/` | Migrations, seed content, security tests |
| `docs/` | Setup, testing, Canva prompts, checklist |

## Rules this codebase follows

- Never commit secrets. Only the public anon key is used in the app.
- Never show invented activity data.
- Unfinished features are labelled with the step or phase that delivers them.
- Streaks, points and badges are calculated in the database, not on the phone.

See `docs/checklist.md` for completed, pending and future features.
