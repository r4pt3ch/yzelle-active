# Yzelle Active — Development checklist

Last updated: 29 November 2026 · Version 0.2.0 (standalone Android test app)

## Completed

- [x] Phase 0 — Product foundation document
- [x] Step 1 — Project structure, design system, themes, splash, five-tab shell
- [x] Step 1 — PWA manifest, offline app shell, placeholder icons
- [x] Step 1 — Migration 0001 (21 tables, RLS, daily summary view)
- [x] Step 1 — Seed 0001 (10 activities, 10 challenges, 24 exercises, 8 templates, 12 badges, 14 messages)
- [x] Step 1 — Security test script (passes; proven to fail on a planted leak)
- [x] Step 1 — Unit tests for dates (daylight saving) and units
- [x] Step 1 — Brand fonts set to Fraunces (display) + Manrope (interface); theme setting shared across all screens
- [x] Step 1 — Re-verified 28 Nov 2026: build passes, 10/10 unit tests, migration + seed + security test pass on Postgres, planted leak caught, all tabs screenshot-checked in light and dark

- [x] Standalone test app — all Phase 1 features plus Active Journal and recovery, data on the phone
- [x] Standalone — 24 unit tests; full click-through on a simulated phone with no errors
- [x] Standalone — Capacitor Android project, Yzelle Active placeholder icon and splash, test signing key
- [x] Standalone — GitHub Actions workflow that builds the APK and publishes it to Releases

## Pending — Phase 1

- [ ] You: create GitHub account and empty private repository `yzelle-active` (docs/setup/android-test-app.md)
- [ ] Claude: upload code; first APK build on GitHub
- [ ] You: install the APK and run docs/testing/standalone-test-checklist.md

- [ ] Accounts set up: GitHub, Supabase, Cloudflare (founder)
- [ ] Step 1 phone test (docs/testing/step-01-phone-test.md)
- [ ] Step 2 — Registration, login, logout, password recovery, session
- [ ] Step 3 — Onboarding (11 screens), profile, preferences saved to database, avatar upload
- [ ] Step 4 — Daily challenges, walk logging and history, movement library, activity timer
- [ ] Step 5 — Exercise library, templates, workout logging, rest timer, history, records
- [ ] Step 6 — Habits, completion, streaks, calendar, statistics
- [ ] Step 7 — Goals, weekly plan, rest days, rescheduling
- [ ] Step 8 — Live Home dashboard, achievements awarded by database triggers
- [ ] Step 9 — Progress charts (Recharts)
- [ ] Step 10 — CSV export, account deletion, privacy dashboard, help, accessibility pass, custom email sender, domain
- [ ] Canva batch 1 — Branding (docs/canva-prompts/01-branding.md)

## Future — Phases 2–5

Active Journal · Recovery dashboard · Full planner and assistant · Activity calendar · Active Inspiration articles ·
Active Points and levels · Favourites · Weekly reports and PDF export · Offline logging with sync ·
Shop and wishlist · Promotional banners · Active Rewards · Yzelle Active Plus · Community, group challenges,
leaderboards, moderation · Health Connect · Apple HealthKit · Push notifications · Subscriptions ·
AI Companion · Google Play and App Store apps (Capacitor)
