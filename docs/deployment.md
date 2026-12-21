# Putting the app online

Do the [setup in the README](../README.md#setup) first, so the app works on your computer. Then follow
these steps in order. Everything here is free and needs no credit card.

The names of buttons can change over time; the idea of each step stays the same.

## 1. Put the code on GitHub

1. On [github.com/new](https://github.com/new), create a **public** repository. Leave it empty: no
   README, no `.gitignore`.
2. In the project folder, connect it and upload the code. Use your own address:

   ```powershell
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
   ```

   ```powershell
   git push -u origin main
   ```

   The first time, a browser window asks you to log in to GitHub.

`.env` and `test-clients.txt` are never uploaded; `.gitignore` excludes them.

Under the **Actions** tab, the **CI** workflow now checks the formatting, the code, the tests and the
build. It does this again after every upload.

## 2. Put the app on Cloudflare Pages

1. Create a free account at [dash.cloudflare.com](https://dash.cloudflare.com) and open
   **Workers & Pages**.
2. Choose **Create application**. At the bottom of the page, follow the link to continue to **Pages**,
   then choose **Import an existing Git repository** and pick the repository.

   Cloudflare suggests Workers for new projects. This guide is for **Pages**.

3. Enter these settings:

   | Setting                | Value           |
   | ---------------------- | --------------- |
   | Production branch      | `main`          |
   | Build command          | `npm run build` |
   | Build output directory | `dist`          |

4. Under **Environment variables**, add the same two values as in your `.env` file:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`

   Both are public by design. Never add the secret / `service_role` key.

5. Choose **Save and Deploy**. The app gets an address such as `https://your-project.pages.dev`.

The variables are built into the app. If you change them later (**Settings → Variables and Secrets**),
start a new deployment as well.

## 3. Tell Supabase about the new address

In the Supabase dashboard, under **Authentication → URL Configuration**:

- **Site URL:** `https://your-project.pages.dev`
- **Redirect URLs:** add `https://your-project.pages.dev/**` and keep `http://localhost:5173/**`

Without this, the links in password reset emails open the wrong address.

### Robot check

Anyone can open the coach sign-up, so Cloudflare Turnstile (free) keeps robots out of the login,
sign-up and password forms. **Keep this order**, or nobody can log in:

1. In Cloudflare, open **Turnstile** and add a widget in **Managed** mode for the app's address, such
   as `your-project.pages.dev`. It gives you a site key (public) and a secret key.
2. Put the site key in `.env.production` as `VITE_TURNSTILE_SITE_KEY`, upload the change and wait for
   the new version. Check that you can still log in.
3. In Supabase, open the **CAPTCHA protection** setting under **Authentication**, switch it on, choose
   Turnstile, paste the **secret key** and save.

If logging in fails afterwards, switch the setting in Supabase off again; that works at once.
`npm run test-clients` and a local app without a site key can't log in while it is on.

### The admin's phone code

An admin logs in with a password and a 6-digit code from an authenticator app. The app asks to connect
one at the first login. The database gives an admin no rights without the code, so connect the app
right after creating the account.

**Lost phone:** run this in Supabase's **SQL Editor** with the admin's email. The next login asks to
connect an app again.

```sql
delete from auth.mfa_factors
where user_id = (select id from auth.users where email = 'admin@example.com');
```

### Error reports

When something breaks in the live app, it sends a short report to [Sentry](https://sentry.io) (free
plan). A report holds the kind of error, the place in the code, the screen without ids, the time and the
browser. It holds no names, emails, answers or internet addresses: `src/lib/errorReports.ts` and
`src/lib/sentry.ts` decide what goes in.

1. Create the Sentry account with **European Union** as the data storage location. The app's security
   rules (`public/_headers`) only allow Sentry's European address.
2. Create a **Browser JavaScript** project and put its public DSN in `.env.production` as
   `VITE_SENTRY_DSN`. Without it nothing is sent.
3. In the project's **Security & Privacy** settings, turn on **Prevent Storing of IP Addresses**.
   Then add the rule **Remove Anything** from `$user.geo.**`, or Sentry still stores the city.

## 4. Keep Supabase awake

Supabase pauses free projects after about 7 days with little activity. The **Keep Supabase awake**
workflow sends a few requests every day to prevent that. It calls `ping()`, which returns `true` and
reveals nothing.

1. In the GitHub repository, open **Settings → Secrets and variables → Actions → Variables**.
2. Add two **repository variables** with the same names and values as in step 2:
   `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
3. Open **Actions → Keep Supabase awake** and choose **Run workflow**. A green tick means it works.

### The 60-day limit

GitHub turns scheduled workflows off in public repositories after 60 days without activity in the
repository. A successful ping doesn't count as activity.

- Set yourself a reminder every 50 days to open **Actions → Keep Supabase awake**. If there is a
  notice that the workflow is disabled, choose **Enable workflow**.
- Uploading any change to the code also counts as activity.
- Once clients use the app every day, they keep the project awake themselves. The ping then only
  matters during quiet weeks.

### If the project was paused anyway

Supabase sends a warning email about a week before. A paused project can be restored for up to a year:
open it in the Supabase dashboard and choose **Resume project**. The data is kept.

### Backups

Supabase's free plan keeps no backups. `npm run backup` copies all rows, logins included, to the folder
`Fitnamo backups` in your Windows user folder. It only reads the database and uses the Supabase login of
this computer. The newest 30 backups are kept, and `log.txt` lists every attempt.

- **Every day:** run `powershell -ExecutionPolicy Bypass -File scripts/schedule-backup.ps1` once. If
  there is no new backup for more than 3 days, a message appears on the screen.
- **Keep the files private.** They hold health answers and password hashes. The code is on a public
  GitHub page, so never store a backup there, and don't move the folder into OneDrive.
- **Not included:** open sessions, authenticator apps and Supabase's own settings, such as the login
  options and email sender.

**To put lost data back:**

1. Make a fresh backup first, so you can always return to today.
2. Run `npm run restore-file -- "path to the backup"`. It writes a `.restore.sql` file and changes nothing.
3. In an empty new project, first run the migrations. In the existing project, skip this step.
4. Run `npx supabase db query --remote --file "path to the .restore.sql file"`, then delete that file.

A restore only adds missing rows and never changes or deletes existing ones. It also brings back
people who were deleted on purpose after the backup, so delete those again.

## 5. Before inviting real clients

- [ ] Set up Gmail for password reset emails
      ([README, step 7](../README.md#7-password-reset-emails)), then try "forgot password" yourself.
- [ ] Delete the test clients under **Authentication → Users** in Supabase. This also deletes their
      plans and logs.
- [ ] Send an invite to yourself with a different email address, and open it on your phone.
- [ ] Add an exercise to that client's plan, and tick a set on the phone.

## 6. Install the app on a phone

Clients first open their invite link and create an account. Then:

- **iPhone:** open the app in Safari, tap **Share**, then **Add to Home Screen**. The installed app may
  ask them to log in once more.
- **Android:** open the app in Chrome, open the **⋮** menu and choose **Add to Home screen** or
  **Install app**.

## Updating the app

Every upload to `main` is put online automatically:

```powershell
git push
```

If a change adds a file to `supabase/migrations`, update the database first:

```powershell
npm run db:push
```

If something goes wrong, open the project in Cloudflare, go to **Deployments**, find the last version
that worked and choose **Rollback to this deployment**. This doesn't undo database changes.
