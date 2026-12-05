# Standalone test app — phone test checklist (about 20 minutes)

Tick each row on your Android phone. If something doesn't match, tell Claude the row number,
what you tapped and what you saw.

## Already tested by Claude

- [x] 24 unit tests pass: daily totals, streaks (rest days count), habit streaks and completion
      rates, personal bests, all badge rules, goal progress, weekly planning assistant,
      Melbourne dates across daylight saving
- [x] Full click-through on a simulated phone screen: onboarding → walk → challenge → template
      workout with rest timer → habit → weekly plan → journal → recovery → timer → progress →
      CSV export → backup, with no errors
- [x] Light and dark themes checked on Home, Workout, Progress
- [ ] Not possible here: installing the APK on a real phone — that's your test below

## Your test

| # | Do this | You should see |
| --- | --- | --- |
| 1 | Open the app the first time | Black splash, then 11 onboarding screens with Skip on the optional ones |
| 2 | Finish onboarding | Home greets you by name; ring shows 0 of your daily minutes; nothing invented |
| 3 | Home → Record a walk → 20 min, 1.5 km → Save | "Walk saved", then "Badge earned: First Move"; ring shows 20 |
| 4 | Move → Today's challenge → Start timer → wait 10 s → Finish and save | Session saved; Move minutes go up |
| 5 | Train → Beginner full body → Start workout → enter kg on set 1 | Later sets fill with the same kg |
| 6 | Tick set 1 done | Rest countdown appears at the bottom; Skip works |
| 7 | Finish workout → Save | Workout summary; "Badge earned: First Workout" |
| 8 | Train → Personal records | Your heaviest and most reps per exercise |
| 9 | Home → Complete a habit → Quick add "Drink water" → tick it | Ticked; tapping twice never counts twice |
| 10 | Habits → Drink water → calendar → tap yesterday | Yesterday marked done; streak becomes 2 |
| 11 | Home → Weekly plan → Suggest → Add to plan | Workouts on your days, at least one rest day |
| 12 | Plan → move an item to another day; delete one | Changes stick |
| 13 | Home → Active Journal → write, pick a mood, Save | Entry and weekly reflection appear |
| 14 | Move → Rest and recovery → Rest day, 7.5 h sleep → Save | Saved; rest day counts in streak |
| 15 | Progress → Week / Month / Custom | Real totals, bar chart, comparison with last period |
| 16 | Progress → Achievements | Earned badges in gold with dates; others show how to earn |
| 17 | Profile → Appearance → Dark | Whole app turns dark; status bar matches |
| 18 | Profile → Units → Imperial | Walks show miles, weights lb |
| 19 | Profile → Your data → Walks | Android share sheet opens with a CSV file |
| 20 | Profile → Your data → Create full backup → save to Drive | Backup file saved |
| 21 | Android back button on any inner screen | Goes back one screen; on Home it closes the app |
| 22 | Close the app fully and reopen | Everything is still there |
| 23 | Airplane mode on, open the app | Works normally (no internet needed) |
