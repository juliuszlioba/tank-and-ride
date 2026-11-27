<div align="center">

<img src="public/logo-icon/helmet.svg" alt="Tank & Ride logo" width="72" />

# Tank & Ride

**A personal motorcycle fuel tracker.** Log each fill-up from your phone and see your consumption on a speedometer-style dashboard.

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres_%2B_Auth-3FCF8E?logo=supabase&logoColor=white)

<img src="docs/screenshots/preview.png" alt="Tank & Ride dashboard on desktop" width="100%" />

</div>

---

## Contents

- [Features](#features)
- [How consumption is calculated](#how-consumption-is-calculated)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Scripts](#scripts)
- [Project structure](#project-structure)
- [Deploying with hosted Supabase](#deploying-with-hosted-supabase)

## Features

### Dashboard

<p align="center">
  <img src="docs/screenshots/preview.png" alt="Tank & Ride dashboard on desktop" width="74%" />
  <img src="docs/screenshots/home-mobile.png" alt="Dashboard on mobile" width="21.5%" />
</p>

- **Average dial.** A gauge shows your L/100 km. Switch between the **last 10 fills** and **all time**.
- **Running totals.** Kilometres tracked, number of fill-ups and total litres.
- **Consumption chart.** Every fill plotted by odometer reading, with the overall average shown as a dashed line. On mobile it shows the last 20 fills.
- **Last fill at a glance.** Its consumption, litres, distance and how full the tank was before filling.
- **Recent fill-ups.** The five latest records, each with a dot that shows whether it was above or below your average.

Numbers count up, and the dial and chart animate in when the page loads.

### Logging a fill-up

<p align="center">
  <img src="docs/screenshots/new-fillup-desktop.png" alt="New fill-up form on desktop with live preview" width="74%" />
  <img src="docs/screenshots/new-fillup-mobile.png" alt="New fill-up form on mobile" width="21.5%" />
</p>

- **Large numeric inputs.** Odometer and litres open the number keypad on mobile.
- **Live preview.** Distance since the last fill and the resulting L/100 km update as you type, compared with your average.
- **Fuel gauge before filling.** Pick the bar (0–5) the gauge showed. 0 means reserve.
- **Riding type.** Tag the fill as city, nature or mix.
- **Validation.** The odometer must fall between the previous and next records, so the history can't get out of order.
- **Responsive layout.** Two columns on desktop. On mobile it's a single column with a pinned save button.

### Records

<p align="center">
  <img src="docs/screenshots/records-desktop.png" alt="Records list on desktop" width="74%" />
  <img src="docs/screenshots/records-mobile.png" alt="Records list on mobile" width="21.5%" />
</p>

- Full history, newest first, loaded 20 at a time with **Load more**.
- Per-fill distance, litres and consumption, colour-coded against your average.
- Edit or delete any record from its row menu.

### Accounts and privacy

- Email and password sign-in through Supabase Auth.
- Postgres row-level security: each user can read and write only their own records.

## How consumption is calculated

Every fill-up is treated as a **full tank**. A fill's consumption is therefore:

```
consumption (L/100 km) = litres added ÷ km since the previous fill × 100
```

The first record (lowest odometer) is the baseline and has no consumption of its own. Averages are calculated over distance (total litres ÷ total km), not as a mean of per-fill values, so a short top-up can't skew them. All of this logic lives in [`lib/records.ts`](lib/records.ts) and is covered by unit tests in [`lib/records.test.ts`](lib/records.test.ts).

## Tech stack

| Layer     | Choice                                                                    |
| --------- | ------------------------------------------------------------------------- |
| Framework | [Next.js 16](https://nextjs.org) (App Router, Server Actions), React 19   |
| Language  | TypeScript                                                                |
| Styling   | Tailwind CSS 4, shadcn/ui on Base UI, Lucide icons                        |
| Charts    | Recharts                                                                  |
| Backend   | [Supabase](https://supabase.com): Postgres, Auth, row-level security      |
| Testing   | Vitest                                                                    |
| Tooling   | pnpm, ESLint, Supabase CLI                                                |

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org) 20+
- [pnpm](https://pnpm.io)
- [Docker](https://www.docker.com) (runs the local Supabase stack)

### 1. Install and start the database

```bash
pnpm install
pnpm exec supabase start   # starts local Supabase, applies migrations and seed data
```

### 2. Configure environment

Create `.env.local` in the project root. The values are printed by `supabase start` (or `supabase status`):

```env
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<publishable key>
```

### 3. Run the app

```bash
pnpm dev
```

Open <http://localhost:3000> and sign in with the seed account:

| Email              | Password      |
| ------------------ | ------------- |
| `test@example.com` | `password123` |

To restore the seed data at any time, run `pnpm exec supabase db reset`.

## Scripts

| Command      | Description                             |
| ------------ | --------------------------------------- |
| `pnpm dev`   | Start the development server            |
| `pnpm build` | Create a production build               |
| `pnpm start` | Serve the production build              |
| `pnpm test`  | Run unit tests for the consumption math |
| `pnpm lint`  | Lint the codebase                       |

## Project structure

```
app/
  (app)/              authenticated pages: dashboard, records, new/edit forms
  login/              sign-in page and action
components/           dashboard widgets (dial, gauge, chart), forms, lists
  ui/                 shadcn/ui primitives
lib/
  records.ts          consumption math, validation and formatting
  data.ts             Supabase queries
  supabase/           server, browser and proxy clients
supabase/
  migrations/         schema and row-level security policies
  seed.sql            demo user and sample fill-ups
docs/                 design spec, implementation plan, screenshots
```

## Deploying with hosted Supabase

1. Create a project at [supabase.com](https://supabase.com) and link it:
   ```bash
   pnpm exec supabase link
   ```
2. Push the schema:
   ```bash
   pnpm exec supabase db push
   ```
3. Create your user (**Authentication → Users**), then import your records with `user_id` set to that user's id.
4. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to the hosted project's values, either in `.env.local` or in your host's environment settings.

## Further reading

- Design spec: [`docs/superpowers/specs/2026-11-26-fuel-tracker-design.md`](docs/superpowers/specs/2026-11-26-fuel-tracker-design.md)
- Implementation plan: [`docs/superpowers/plans/2026-11-26-fuel-tracker.md`](docs/superpowers/plans/2026-11-26-fuel-tracker.md)
