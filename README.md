# Gym Coach

A mobile-first web app for a gym coach and their clients. The coach builds a weekly plan for each
client; clients open it on their phone, watch how each exercise is done and tick off their sets.

> **Status:** in development. The coach and client features are done. Installing the app on a
> phone, automated checks and deployment are next.

## Features

**Clients**

- See today's workout right after logging in, or any day of this week and last week
- Watch the exercise video and read how it is done
- Tick each set, with the real reps, time and weight if they want; up to 7 days back

**Coach**

- Exercise library with YouTube videos, invites by link or WhatsApp
- A weekly plan per client: sets, reps or time, weight, rest and notes; days can be copied
- See what each client completed, week by week

## Tech stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, i18next
- **Backend:** Supabase (Postgres, Auth, Row Level Security)
- **Tests:** Vitest, Testing Library, and PGlite (real Postgres in memory, no Docker)
- **Hosting:** Cloudflare Pages

## How access is protected

All rules are enforced by the database, not only by the screens:

- Every table has Row Level Security. A coach reaches only their own clients, exercises and plans;
  a client reaches only their own plan and logs.
- Accounts are created by a database trigger that needs a valid, unused invite. Without one, the
  signup is cancelled.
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

### 5. Create the coach account

1. In the **SQL Editor**, allow the coach's email (lower case):

   ```sql
   insert into private.coach_allowlist (email, full_name)
   values ('coach@example.com', 'Coach Name');
   ```

2. Straight afterwards, go to **Authentication → Users → Add user → Create new user** and use the
   same email. The permission is used up once the account exists.
3. Optional: paste `supabase/seed.sql` into the SQL Editor to add 26 sample exercises in Hebrew.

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

## Commands

| Command             | What it does                                          |
| ------------------- | ----------------------------------------------------- |
| `npm run dev`       | Start the app locally                                 |
| `npm test`          | Run app and database tests                            |
| `npm run lint`      | Check the code with ESLint                            |
| `npm run format`    | Format the code with Prettier                         |
| `npm run build`     | Type-check and build for production                   |
| `npm run db:push`   | Apply new migrations to the linked Supabase project   |
| `npm run gen:types` | Regenerate the database types from the linked project |

## Project structure

```text
src/
  app/          routes, layout, error pages
  components/   shared UI
  features/     one folder per feature: pages, hooks and API calls
  i18n/         translations and text direction
  lib/          Supabase client, environment, query client
  types/        database types
supabase/
  migrations/   tables, policies, functions
  tests/        security tests
  seed.sql      sample exercises
```
