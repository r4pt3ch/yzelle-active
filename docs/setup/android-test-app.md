# Yzelle Active — Android test app (phone only, about 20 minutes once)

The test app is a real Android app (APK). Everything you log is saved **on your phone only** —
no account, no Supabase, no internet needed after install.

GitHub builds the APK for us on its own computers, because Google's Android build tools
can't run in Claude's workspace. You only use Chrome on your phone.

---

## Part 1 — Create a GitHub account and an empty repository (5 minutes)

1. In Chrome, go to **github.com** → **Sign up** (free). Verify your email.
2. Tap your profile photo → **Your repositories** → **New**.
3. Repository name: `yzelle-active`
4. Choose **Private**. Leave every "Add …" box **unticked**.
5. Tap **Create repository**.
6. Tell Claude: **"My repository is `<your-username>/yzelle-active`."**
   Claude connects to it and uploads the code. If GitHub asks you to approve access for
   Claude, approve it for this repository.

## Part 2 — Wait for the build (about 8–12 minutes)

1. Open your repository on github.com → tap the **Actions** tab.
2. You'll see **Build Android test APK** running (yellow dot).
3. Green tick = done. Red cross = tell Claude "the build failed" and it will fix it.

## Part 3 — Install on your phone (2 minutes)

1. In your repository, tap **Releases** (on the main page, or go to
   `github.com/<your-username>/yzelle-active/releases`).
2. Open the newest **Yzelle Active test build** → tap the `.apk` file to download it.
3. Open the downloaded file. Android will say installing from Chrome is blocked →
   tap **Settings** → turn on **Allow from this source** → go back → **Install**.
4. If Google Play Protect warns that the app is unknown, tap **More details → Install anyway**.
   This is normal for test apps that aren't in the Play Store yet.
5. Open **Yzelle Active** from your home screen.

## Updating to a new test build

Every time Claude pushes changes, a new release appears. Download and install it the same way —
it installs **over** the old version and **keeps your data** (all test builds share one test
signing key for this reason).

## Protect your test data

- **Uninstalling the app deletes everything on it.**
- Back up any time: **Profile → Your data → Create full backup** → save to Google Drive.
- Restore on a new install: **Profile → Your data → Restore from backup**.

## Before Google Play (later)

- The test signing key in `android/app/yzelle-test.keystore` is for testing only. A separate,
  private release key is created for the Play Store and never stored in the code.
- App ID `com.yzelleactive.app` is the app's permanent identity — confirm it before release.
- Google Play developer account: one-off US$25.
