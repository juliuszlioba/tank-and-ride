# Tank & Ride — fuel consumption tracker (design)

Date: 2026-11-26

## Intent

A personal app for logging motorcycle fill-ups and admiring the bike's fuel
consumption history. One rider, mostly used on a phone — at the petrol
station or after getting home from a ride. Functionality first; aesthetic is
minimal, built from shadcn/ui components.

## Goals

- See at a glance: total km tracked since the bike was bought, and the
  overall average consumption (L/100 km).
- Admire consumption history in a minimal, full-width chart.
- Browse every fill-up in a table, newest first, 20 at a time.
- Add a fill-up from a phone in a few seconds; fix or remove mistakes.

## Non-goals

- Multiple bikes, cost/price tracking, fuel station tracking.
- Charts beyond the one on the home page; filtering or searching records.
- Polished visual design (later, not now).
- Sign-up flow — accounts are created in Supabase directly.

## Anti-goals

- Spinners/empty loading states on the phone at the pump.
- Consumption numbers that are subtly wrong (averaging per-fill values,
  miscounting distance across page boundaries).

## Existing state (what the builder starts from)

- Next.js 16.4 (App Router, `proxy.ts` instead of middleware), React 19.3,
  Tailwind 4, shadcn `base-nova` style (Base UI primitives), Recharts 3.8,
  pnpm. Read `node_modules/next/dist/docs/` before writing code — this
  Next version differs from older conventions (see `AGENTS.md`).
- shadcn components present: `button`, `card`, `chart`. Add others with the
  shadcn CLI as needed (input, label, table, toggle-group, dropdown-menu,
  dialog/alert-dialog, etc.).
- Supabase: `lib/supabase/{client,server,proxy}.ts` set up. `proxy.ts`
  redirects unauthenticated users to `/login` — **which does not exist yet**.
- Table `public.records`:
  `id bigint`, `created_at timestamptz default now()`, `tank_add real`
  (litres added), `tank_mark smallint` (fuel gauge 0–5 before filling),
  `kilometrage int` (odometer), `environment` enum `city|nature|mix`
  (nullable), `user_id uuid default auth.uid()`. RLS: users see/manage only
  their own rows.
- `supabase/seed.sql`: ~110 real records plus test user
  `test@example.com` / `password123`. Records 1–60 all share the same
  `created_at` (bulk import), so dates are not a usable ordering or axis.
- `app/page.tsx` and layout metadata are still create-next-app defaults.

## Domain rules

- Every fill-up is a full tank. Consumption for a record =
  `tank_add / (kilometrage − previous.kilometrage) × 100`.
- The first record (lowest odometer) is the baseline: the odometer when the
  bike was bought. It has no distance or consumption.
- Ordering is by `kilometrage`, never by `created_at` or `id`.
- **Total km tracked** = latest odometer − first odometer.
- **Average consumption** = sum of `tank_add` over all records except the
  first ÷ total km × 100. (Not the mean of per-fill values.)
- With the seed data: 19,250 km tracked, ≈ 6.0 L/100 km average (110 records). Use these as unit-test expectations.

## Approaches considered

1. **Server-rendered pages, math in one TypeScript module** — *chosen.*
   Server Components fetch from Supabase; Server Actions handle
   create/update/delete; a pure module computes distance, consumption and
   totals. Fast first paint on mobile, one place for logic, easy to unit
   test. Home loads all records (~110, growing ~25/yr) — negligible.
2. Server-rendered, math in a Postgres view (window `lag()`). Rejected:
   needs a migration and care for RLS on the view (`security_invoker`),
   splits logic between SQL and TS.
3. Client-only fetching. Rejected: spinners on mobile data, more code,
   works against the existing SSR Supabase setup.

## Design

### Auth — `/login`

- Email + password form using the existing Supabase server client
  (`signInWithPassword` in a Server Action). On success redirect to `/`.
- Session persists (Supabase cookies refreshed by `proxy.ts`), so on the
  phone this is rarely seen.
- A small sign-out action in the header.

### Layout / navigation

- Minimal header on every authenticated page: app name, links **Home** and
  **Records**, and an **Add** button. Must work at phone width.
- Update `metadata` title to the app name.

### Home — `/`

- Two stats side by side (stacked on narrow screens if needed):
  - Total km tracked (e.g. "19,250 km").
  - Average consumption (e.g. "6.0 L/100 km", one decimal).
- Below, full-page-width line chart (Recharts via shadcn `chart`):
  - One point per fill-up: that fill's L/100 km.
  - X-axis: odometer (km), not date.
  - Dashed horizontal reference line at the overall average.
  - Minimal: single line, faint gridlines, no legend, no surrounding card.
  - Tooltip on hover/tap: date, odometer, litres, L/100 km.
  - **Narrow screens (< 768 px): last 20 fill-ups. Wider: full history.**
    Overall average stat and reference line always use the full history.
- Empty state: with 0 or 1 records, show a short prompt to add fill-ups
  instead of stats/chart.

### Records — `/records`

- Table, newest (highest odometer) first, columns:
  **Odometer** · **Difference** (km since previous fill) · **Fuel added**
  (L) · **Environment**. Plus a row-actions menu (Edit, Delete).
- `null` environment → "—". Baseline record → Difference "—".
- Initially 20 rows; **Load 20 more** button appends the next 20; hidden
  when no more records. Difference must be correct for the last row of each
  batch (fetch one extra row to have its predecessor).
- Delete asks for confirmation. *(Builder-check call, see below.)*

### Add / edit fill-up

- Reached from the header **Add** button (own route, e.g. `/records/new`,
  and `/records/[id]/edit` for edit; same form).
- Single column, large touch targets, numeric keypad
  (`inputMode="numeric"` / `"decimal"`).
- Fields:
  - Odometer (km) — integer, required. On create must be greater than the
    current latest odometer. On edit must stay between its neighbours.
  - Litres added — decimal, required, > 0.
  - Gauge before fill — six tap buttons 0–5, stored as `tank_mark`.
  - Environment — City / Nature / Mix toggle, defaulting to the
    environment of the latest record.
- Live preview under the fields: "+176 km since last fill · 6.5 L/100 km".
- Date = time of saving (`created_at` default); no date picker.
- Validation on the server too (Server Action); errors shown inline.
- After save, return to where the user came from (home or records).

### Data access

- One module (e.g. `lib/records.ts`) with pure functions: sort by
  kilometrage, compute per-record distance and consumption, compute totals.
  Unit-tested against known values from the seed data.
- Queries go through `lib/supabase/server.ts`; RLS scopes to the user, and
  inserts rely on the `user_id` default.

## Left to the builder

- Exact component choices within shadcn, file/route structure details,
  number formatting locale, pagination mechanism for "Load 20 more"
  (Server Action returning rows vs. search param), testing tool choice.

## Calls made after review (designer's calls, not the rider's)

- **Deleting a middle record** is allowed. The next fill then covers the
  merged distance, so its L/100 km reflects the gap. The confirmation dialog
  says so in one line. Deleting the baseline is allowed too; the dialog warns
  that total km tracked will start from the next record. Editing an odometer
  stays limited to the range between its neighbours (see Add / edit).
- **No offline support.** "No spinners" means pages arrive already rendered.
  The Save button shows a pending state while the Server Action runs. No
  service worker, offline queue or optimistic UI.
- **Hosting is out of scope (rider's decision).** Development runs against
  the local Supabase (`supabase start`, seed user `test@example.com`).
  Later the rider will point the app at a hosted Supabase project by
  changing env vars, so nothing in the code may assume local-only (no
  hard-coded URLs or seed IDs), and schema changes, if any, go in
  `supabase/migrations/`.
