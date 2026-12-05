# Yzelle Active — Setup guide (phone only)

You never install anything or type commands. Claude writes, builds and tests the code,
then pushes it to GitHub. Cloudflare publishes it. You use three websites in Chrome on
your Android phone. Allow about 30 minutes the first time.

Keep a note (or your password manager) open for the values marked **SAVE**.

---

## Part A — GitHub (where the code lives) · 5 minutes

1. Go to **github.com** and sign up (free). Verify your email.
2. Tap your profile photo → **Your repositories** → **New**.
3. Repository name: `yzelle-active`
4. Choose **Private**. Leave "Add a README" **unticked**.
5. Tap **Create repository**.
6. **SAVE** your GitHub username.
7. Tell Claude: "My GitHub repository is `<username>/yzelle-active`."
   Claude will connect to it and upload the code. If GitHub asks you to approve
   access for Claude, approve it for this one repository.

## Part B — Supabase (logins and database) · 10 minutes

1. Go to **supabase.com** → **Start your project** → sign up with GitHub (easiest).
2. **New project**
   - Name: `yzelle-active`
   - Database password: tap **Generate a password**, then **SAVE** it.
   - Region: **Sydney (ap-southeast-2)** — closest to your users.
   - Plan: **Free**.
3. Wait about 2 minutes for the project to finish setting up.

### Run the database files (copy from GitHub, paste into Supabase)

Do these three in order. For each one:

- In GitHub, open the file, tap the **⋯** or **Copy raw file** button to copy it all.
- In Supabase, open **SQL Editor** → **New query** → paste → **Run**.

| Order | File in GitHub | Expected result |
| --- | --- | --- |
| 1 | `supabase/migrations/0001_phase1_schema.sql` | "Success. No rows returned" |
| 2 | `supabase/seed/0001_starter_content.sql` | "Success. No rows returned" |
| 3 | `supabase/tests/rls_check.sql` | One row: **All security checks passed** |

If file 3 shows a message starting with **FAIL**, stop and paste that message to Claude.

### Copy your two connection values

Supabase → **Project Settings** (gear icon) → **API** (or **API Keys**):

- **SAVE** the **Project URL** (looks like `https://abcd1234.supabase.co`).
- **SAVE** the **anon public** key (newer projects call it the **publishable** key).

Never copy or share the **service_role** / **secret** key. It is not needed.

## Part C — Cloudflare Pages (publishes the app) · 10 minutes

1. Go to **dash.cloudflare.com** and sign up (free).
2. Open **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Connect your GitHub account and choose the `yzelle-active` repository.
4. Build settings:
   - Framework preset: **React (Vite)** (or "None")
   - Build command: `npm run build`
   - Build output directory: `dist`
5. Open **Environment variables** and add:

   | Variable name | Value |
   | --- | --- |
   | `VITE_SUPABASE_URL` | your Project URL |
   | `VITE_SUPABASE_ANON_KEY` | your anon / publishable key |

6. Tap **Save and Deploy**. After 1–2 minutes you get a link like
   `https://yzelle-active.pages.dev`. **SAVE** it.

From now on, every change Claude pushes to GitHub appears at that link automatically.

## Part D — Install the app on your phone · 1 minute

1. Open your `pages.dev` link in **Chrome**.
2. Tap **⋮** → **Install app** (or **Add to Home screen**).
3. Open Yzelle Active from your home screen. It opens full screen, like a store app.

---

## Troubleshooting

| What you see | What to do |
| --- | --- |
| Profile says "Not connected" | The two environment variables are missing or misspelled in Cloudflare. Fix them, then **Deployments → Retry deployment**. |
| Profile says it could not reach the database | Check the migration and seed ran (Part B). Open the Supabase dashboard once in case the free project paused. |
| Cloudflare build failed | Copy the last 20 lines of the build log and paste them to Claude. |
| SQL error in Supabase | Paste the full error to Claude. Do not run the file a second time; most files can only run once. |
| Supabase project "paused" | Free projects pause after 7 days without use. Open the dashboard and tap **Restore**. |
