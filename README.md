# Fitnamo

A mobile-first web app for a gym coach and their clients. The coach builds a weekly plan for each
client; clients open it on their phone, watch how each exercise is done and tick off their sets.

The interface is in Hebrew (right to left) and English. Everything runs on free plans.

| Today's workout                                                  | Logging sets                                                       | The coach's plan builder                                     |
| ---------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------ |
| ![Today's workout on a phone](docs/screenshots/client-today.png) | ![An exercise with its sets](docs/screenshots/client-exercise.png) | ![A weekly plan on desktop](docs/screenshots/coach-plan.png) |

<details>
<summary>More screens</summary>

| The client's week                                                 | What a client completed                                          |
| ----------------------------------------------------------------- | ---------------------------------------------------------------- |
| ![The client's week on a phone](docs/screenshots/client-week.png) | ![Completed sets on desktop](docs/screenshots/coach-history.png) |

</details>

## Features

**Clients**

- See today's workout right after logging in, or any day of this week and last week
- Watch the exercise video, read how it is done and see which coach added it
- Tick each set, with the real reps, time and weight if they want; up to 7 days back
- Answer a few questions at the first sign-in (body, training, health), declare that the answers are
  true, and change them at any time
- Install the app on the phone's home screen

**Admin**

- Overview of the gym: who trained in the last 7 days, who didn't and who is waiting for a plan
- Invite pilot coaches for free, approve or decline coaches who signed up by themselves, and see each coach's plan
- Log in with a password and a code from an authenticator app
- Pause anyone's access, and move a client with plan and history to another coach

**Coach**

- Sign up alone: choose a monthly plan, fill in the details and see how paying will look. No payment
  company is connected yet, so nothing is charged and an admin approves the account
- Exercise library with YouTube videos, invites by link or WhatsApp
- A weekly plan per client: sets, reps or time, weight, rest and notes; days can be copied
- See what each client completed, week by week
- Read each client's answers, with a clear mark on health issues and on who is waiting for a plan

## Tech stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, i18next
- **Backend:** Supabase (Postgres, Auth, Row Level Security)
- **Tests:** Vitest, Testing Library, and PGlite (real Postgres in memory, no Docker)
- **Hosting:** Cloudflare Pages; GitHub Actions runs the checks

## Architecture

There is no server of our own: the browser talks to Supabase directly, and the database decides what
each user may see or change.

```mermaid
flowchart LR
  user["Admin, coach or client<br/>(phone or desktop)"] --> app["React app"]
  pages["Cloudflare Pages"] -- "serves the files" --> app
  app -- "log in" --> auth["Supabase Auth"]
  app -- "read and write" --> api["Supabase API"]
  auth -- "new account" --> trigger["Trigger: needs a valid invite"]
  trigger --> db[("Postgres")]
  api -- "as the logged-in user" --> rls["Row Level Security"]
  rls --> db
  app -. "embeds" .-> youtube["YouTube"]
  actions["GitHub Actions"] -. "daily ping" .-> api
```

### Database

```mermaid
erDiagram
  PROFILES ||--o{ PROFILES : "coaches"
  PROFILES ||--o{ INVITES : "coach or admin creates"
  PROFILES ||--o{ EXERCISES : "coach owns"
  PROFILES ||--o{ PLAN_DAYS : "client follows"
  PLAN_DAYS ||--o{ PLAN_EXERCISES : "contains"
  PROFILES ||--o{ PLAN_EXERCISES : "coach added"
  EXERCISES ||--o{ PLAN_EXERCISES : "used in"
  PROFILES ||--o{ WORKOUT_LOGS : "client logs"
  PROFILES ||--o| CLIENT_DETAILS : "client answers"
  PROFILES ||--o{ CLIENT_WEIGHTS : "client weighs"
  PROFILES ||--o{ CLIENT_DECLARATIONS : "client accepts"
  PLAN_EXERCISES |o--o{ WORKOUT_LOGS : "completed as"

  PROFILES {
    uuid id PK
    enum role "admin, coach or client"
    text full_name
    uuid coach_id FK
    boolean is_active
  }
  INVITES {
    text code UK
    text client_name
    timestamptz used_at
    timestamptz expires_at
  }
  EXERCISES {
    text name_he
    text name_en
    enum muscle_group
    text video_url
  }
  PLAN_DAYS {
    uuid client_id FK
    smallint day_of_week "0 is Sunday"
    text title
  }
  PLAN_EXERCISES {
    integer position
    smallint sets
    smallint reps_min
    smallint reps_max
    integer duration_seconds
    numeric weight_kg
  }
  CLIENT_DETAILS {
    uuid client_id PK
    date birth_date
    enum goal
    text injuries "empty means none"
    text allergies
    timestamptz health_consent_at
  }
  CLIENT_DECLARATIONS {
    text version "which text"
    jsonb answers "copy, not in the API"
    timestamptz accepted_at
  }
  CLIENT_WEIGHTS {
    date measured_on
    numeric weight_kg
  }
  WORKOUT_LOGS {
    date performed_on
    smallint set_number
    smallint reps_done
    numeric weight_done
    text exercise_name_he "copy of the plan"
  }
```

Each log keeps a copy of what was planned, so the history stays correct when the plan changes later.

## How access is protected

All rules are enforced by the database, not only by the screens:

- Every table has Row Level Security. A coach reaches only their own clients, exercises and plans;
  a client reaches only their own plan and logs.
- Answers about health are saved only with the client's consent. Only the client and their current
  coach can read them, and they are deleted together with the account.
- Clients must be 18 or older. Answers are saved only together with an accepted declaration. Each acceptance is kept with its date,
  the version of the text and a copy of the answers, and nobody can change it through the app.
- An admin gets names, emails and an activity summary, but not plans, logged numbers or health
  answers, only whether the questions were answered. Every admin
  action is a database function that checks the role itself.
- Accounts are created by a database trigger. Clients and pilot coaches need a valid, unused invite.
  Without one, only a coach who chose a plan can sign up, and has no rights until an admin approves.
  Anything else cancels the signup. With an invite, the new role follows from who sent the invite: admins invite coaches and
  coaches invite clients.
- `supabase/tests` runs the real migrations and checks these rules as each kind of user.

## Setup

You need Node.js 22.12 or newer and a free [Supabase](https://supabase.com) account.

### 1. Install

```powershell
npm install
```

### 2. Create the Supabase project

Create a project on the free plan, in a region near your users (Frankfurt is close to Israel), and
save the database password in a password manager.

### 3. Create the database

The project ref is the `abcd…` part of `https://abcd….supabase.co`.

```powershell
npx supabase@3 login
npx supabase@3 link --project-ref YOUR_PROJECT_REF
npm run db:push
```

### 4. Configure login

In the Supabase dashboard, under **Authentication**:

- **Email provider:** turn **Confirm email** off (the invite already controls who can join) and set
  the minimum password length to 8. Leave new signups enabled; the database rejects anyone without
  an invite.
- **URL configuration:** set the site URL to `http://localhost:5173` and add
  `http://localhost:5173/**` to the redirect URLs.

### 5. Create the admin account

1. In the **SQL Editor**, allow the admin's email (lower case):

   ```sql
   insert into private.staff_allowlist (email, full_name, role)
   values ('admin@example.com', 'Admin Name', 'admin');
   ```

2. Straight afterwards, go to **Authentication → Users → Add user → Create new user** and use the
   same email. The permission is used up once the account exists.
3. Log in to the app as the admin and invite the coaches under **Coaches**.

Every approved coach starts with their own copy of a library of 120 exercises.

### 6. Connect the app

Copy `.env.example` to `.env` and fill in the project URL and the **publishable** (or `anon`) key.
Never use the secret / `service_role` key here.

```powershell
npm run dev
```

### 7. Password reset emails

Supabase's built-in sender is only meant for testing. Before inviting clients, create a dedicated
Gmail account, turn on 2-step verification, create an app password, and enter it under
**Authentication → Emails → SMTP settings** (host `smtp.gmail.com`, port `465`).

## Deployment

[docs/deployment.md](docs/deployment.md) goes through everything step by step: GitHub, Cloudflare
Pages, the settings to change in Supabase, the daily ping that keeps a free project awake, and
installing the app on a phone.

## Design decisions

- **No offline mode.** The app needs a connection. When a request fails it says so and offers a
  retry, instead of showing old data as if it were current.
- **No service worker.** Browsers no longer need one to install an app, and without it there is no
  old version stuck in a cache.
- **No `_redirects` file.** Cloudflare Pages already opens `index.html` for addresses such as
  `/week`. The usual `/* /index.html 200` rule is reported as a loop and ignored.

## Commands

| Command                | What it does                                          |
| ---------------------- | ----------------------------------------------------- |
| `npm run dev`          | Start the app locally                                 |
| `npm test`             | Run app and database tests                            |
| `npm run lint`         | Check the code with ESLint                            |
| `npm run format`       | Format the code with Prettier                         |
| `npm run build`        | Type-check and build for production                   |
| `npm run db:push`      | Apply new migrations to the linked Supabase project   |
| `npm run test-clients` | Create test clients and save their logins locally     |
| `npm run gen:types`    | Regenerate the database types from the linked project |

## Project structure

```text
.github/workflows/  code checks, daily ping
docs/               deployment guide, screenshots
public/             web app manifest and icons
src/
  app/          routes, layout, error pages
  components/   shared UI
  features/     one folder per feature: pages, hooks and API calls
  i18n/         translations and text direction
  lib/          Supabase client, dates, validation and other helpers
  test/         a fake backend and helpers for tests
  types/        database types
supabase/
  migrations/   tables, policies, functions
  tests/        security tests
```
