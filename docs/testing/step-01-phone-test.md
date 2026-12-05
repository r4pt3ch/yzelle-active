# Step 1 — Phone test checklist (about 10 minutes)

Do this on your Android phone after Parts A–D of the setup guide.
Tick each line. If anything does not match, tell Claude the step number and what you saw.

## Already tested by Claude (no action needed)

- [x] Code builds with no type errors
- [x] 10 unit tests pass (Melbourne dates across daylight saving, Monday week start, units)
- [x] Database migration, seed and security check pass on a real Postgres engine
- [x] Security test proven to fail when a data leak is deliberately planted
- [x] All five tabs render in light and dark themes with no console errors

## Your phone test

| # | Do this | You should see |
| --- | --- | --- |
| 1 | Open the app link in Chrome | Black splash: YZELLE ACTIVE, gold line, MOVE. TRAIN. BECOME. Then Home. |
| 2 | Look at Home | Greeting for the time of day, today's date (Melbourne), "Nothing logged yet today". No made-up numbers. |
| 3 | Tap **Start today's movement** | Move tab opens. |
| 4 | Look at **Daily challenges** on Move | 10 challenges, starting with "5-minute morning stretch". |
| 5 | Tap each bottom tab | Home, Move, Train, Progress, Profile all open; the active tab has a gold underline. |
| 6 | Profile → **Database** | "Connected · 10 challenges · 24 exercises · 8 templates · 12 badges". |
| 7 | Profile → Appearance → **Dark** | Whole app turns black and charcoal with gold accents. |
| 8 | Close and reopen the app | Dark theme is remembered. |
| 9 | Appearance → **Phone** | App follows your phone's light or dark setting. |
| 10 | Units → **Imperial** | Example line changes to 3.11 mi and 44.1 lb. |
| 11 | Chrome ⋮ → **Install app** | App icon (YA monogram placeholder) appears on your home screen and opens full screen. |
| 12 | Home → scroll below Quick actions | "Today's thought" shows a message from the database (on 28 Nov: "Progress is built through consistency, not perfection."). |
| 13 | Turn on airplane mode, reopen the installed app | The app still opens (data sections show a connection message). |

Every "Step 4", "Step 5" label is expected: those features are switched on in later steps.

**Step 1 passes when all 13 rows match.**
