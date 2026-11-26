# Tank & Ride — Implementation Plan

> Design: `docs/superpowers/specs/2026-11-26-fuel-tracker-design.md` (read it first).
> Approach: server-rendered pages, Server Actions for mutations, all math in `lib/records.ts`.

**Stack facts that shape this plan**

- Next 16.4 with `cacheComponents: true` (see `next.config.ts`). Reading
  `cookies()` (which the Supabase server client does) outside a `<Suspense>`
  boundary is a **build error**. Every page that loads user data renders an
  async inner component inside `<Suspense>` with a skeleton fallback. Read
  `node_modules/next/dist/docs/01-app/02-guides/authentication-with-cache-components.md`
  and `.../01-getting-started/07-mutating-data.md` before Task 3.
- Forms with validation errors: Client Component + `useActionState`
  (`node_modules/next/dist/docs/01-app/02-guides/forms.md`).
- After mutations: `revalidatePath` / `refresh` from `next/cache`
  (see `.../02-guides/upgrading/version-16.md`).
- `proxy.ts` already redirects signed-out users to `/login`. Server Actions
  must still check auth themselves (they're reachable by direct POST).
- shadcn style is `base-nova` (Base UI primitives, not Radix): use the
  generated component APIs, don't assume Radix props like `asChild`.
- Local dev: `pnpm exec supabase start`, then `pnpm dev`. Log in as
  `test@example.com` / `password123`.

Verification after every task: `pnpm lint` and `pnpm build` pass; tests pass
from Task 1 on (`pnpm test`).

---

## Task 0 — Repo hygiene

1. `git init`, commit the current tree as "Initial scaffold" (check that
   `.env.local` is covered by `.gitignore` first).
2. Commit the spec and this plan.

## Task 1 — Test setup + domain module (TDD)

**Files:** `package.json`, `vitest.config.ts`, `lib/records.ts`, `lib/records.test.ts`

1. `pnpm add -D vitest` and add the script `"test": "vitest run"`. In
   `vitest.config.ts`, resolve `@/` to the project root (match `tsconfig.json`).
2. Write the tests first (`lib/records.test.ts`):
   - `withStats(records)` sorts by `kilometrage` ascending regardless of
     input order, and returns rows with `distance` and `consumption`
     (L/100 km). The first row has `distance: null, consumption: null`.
   - Small fixture: `[{km:1000, l:0}, {km:1200, l:12}, {km:1300, l:5}]` →
     distances `[null, 200, 100]`, consumption `[null, 6, 5]`.
   - `summary(records)` → `{ totalKm, avgConsumption }`.
     Fixture: totalKm 300, avg = 17/300×100 ≈ 5.667.
     0 or 1 record → `null` (the empty state).
   - `avgConsumption` is total litres ÷ total km, **not** the mean of
     per-fill values (fixture where these differ: assert the right one).
   - Seed-data test: a fixture file `lib/__fixtures__/seed-records.ts`
     holding the 110 seed rows (`kilometrage`, `tank_add` only) →
     `totalKm === 19250`, `avgConsumption ≈ 6.02` (to 2 dp), last fill
     (33782, 11.88 L) → consumption ≈ 6.60, second record (15103, 30 L) ≈ 5.25.
   - `validateOdometer({ km, prev, next })` → error message string or `null`:
     must be `> prev` (when there is a prev) and `< next` (when there is a next).
   - `previewLine(km, litres, prevKm)` → `"+176 km since last fill · 6.5 L/100 km"`,
     or `null` when inputs are incomplete or invalid.
3. Run: tests fail. Implement `lib/records.ts`:
   ```ts
   export type Environment = "city" | "nature" | "mix";
   export type RecordRow = {
     id: number; created_at: string; kilometrage: number;
     tank_add: number; tank_mark: number; environment: Environment | null;
   };
   export type RecordWithStats = RecordRow & {
     distance: number | null; consumption: number | null;
   };
   export function withStats(rows: RecordRow[]): RecordWithStats[];
   export function summary(rows: RecordRow[]): { totalKm: number; avgConsumption: number } | null;
   export function validateOdometer(a: { km: number; prev?: number; next?: number }): string | null;
   export function previewLine(km: number, litres: number, prevKm: number | undefined): string | null;
   ```
   Pure functions only: no Supabase imports.
4. Run the tests until they pass. Commit: "Add records domain module with tests".

## Task 2 — Data access layer

**File:** `lib/data.ts` (`import "server-only"`; add the `server-only` package if missing)

- `getUser()`: `supabase.auth.getUser()`. Redirects to `/login` if there's no user.
- `getAllRecords()`: select the columns from Task 1, ordered by `kilometrage` asc.
- `getRecordsPage(offset: number, limit = 20)`: order `kilometrage` desc,
  `.range(offset, offset + limit)` (that's **limit + 1** rows), so the last
  visible row has its predecessor. Return
  `{ rows: RecordWithStats[] (limit, newest first), hasMore: boolean }`.
  Compute stats with `withStats` on the fetched slice, then drop the extra
  row. When the extra row doesn't exist, the oldest row is the baseline and
  its distance stays `null`. `hasMore = fetched.length > limit`: the extra
  row *is* the first row of the next page, so it doubles as the "more exist" signal.
- `getRecord(id)`, `getNeighbours(km, excludeId?)`: the nearest lower and
  higher kilometrage, for edit validation.
- `getLatest()`: latest record (for the add form's prev km and default environment).

No tests against a live DB. The logic that matters is in Task 1.
Commit: "Add data access layer".

## Task 3 — Login + layout shell

**Files:** `app/login/page.tsx`, `app/login/login-form.tsx`,
`app/login/actions.ts`, `app/layout.tsx`, `components/site-header.tsx`

1. `pnpm dlx shadcn@latest add input label skeleton`.
2. `app/login/actions.ts` (`"use server"`): `login(prev, formData)` calls
   `signInWithPassword`. On error it returns `{ error: "Wrong email or password" }`,
   on success `redirect("/")`. `logout()` calls `signOut` then `redirect("/login")`.
3. `login-form.tsx`: client component with `useActionState`, email and
   password inputs, and a full-width submit with a pending state.
4. `app/layout.tsx`: metadata title "Tank & Ride". Remove the unused Geist
   fonts if Inter is the sans font (keep one). Wrap children in
   `max-w-5xl mx-auto px-4`.
5. `components/site-header.tsx`: app name; links Home (`/`) and Records
   (`/records`); an **Add** button linking to `/records/new`; a sign-out
   form button. Hide it on `/login` (put the header in an
   `app/(app)/layout.tsx` route group with `/`, `/records`, `/records/new`
   and `/records/[id]/edit` inside, and keep `/login` outside the group).
   It must fit at 360 px width: use a `+` icon for Add on small screens if needed.
6. Delete the create-next-app content from `app/page.tsx` (it moves into the group).
7. Manual check: signed out → `/` redirects to `/login`. Log in → `/`. Sign out works.
   Commit: "Add login and app shell".

## Task 4 — Home page: stats + chart

**Files:** `app/(app)/page.tsx`, `components/consumption-chart.tsx`

1. `page.tsx`: a static heading shell plus `<Suspense fallback={<HomeSkeleton/>}><HomeData/></Suspense>`.
   `HomeData` calls `getAllRecords()`, `summary()` and `withStats()`.
   - `null` summary → empty state: "Add your first fill-ups to see stats" with a link to `/records/new`.
   - Two stats: `19,250 km tracked`, `6.0 L/100 km average`. Large number,
     small muted label, `toLocaleString("en-US")` for km, 1 dp for L/100 km.
     Side by side, wrapping on narrow screens. No cards needed.
2. `consumption-chart.tsx` (client), using shadcn `ChartContainer` + Recharts `LineChart`:
   - Data: `withStats` rows minus the baseline →
     `{ km, consumption, litres, date }`.
   - `XAxis dataKey="km" type="number" domain={["dataMin","dataMax"]}`, km tick formatter.
   - `YAxis` narrow, 1 dp. `CartesianGrid vertical={false}` faint.
   - `Line type="monotone" dot={false} strokeWidth={1.5}`.
   - `ReferenceLine y={avg} strokeDasharray="4 4"`, where `avg` comes from props (full history).
   - Tooltip: date (`toLocaleDateString`), odometer, litres, L/100 km.
   - Mobile window: `useMediaQuery("(min-width: 768px)")` (small hook in
     `hooks/use-media-query.ts`). Below that, `data.slice(-20)`. Default to the
     **desktop** view during SSR/first render to avoid a mismatch, then switch.
   - Full width: `className="aspect-auto h-64 w-full"`. No legend, no card.
3. Manual check at 1280 px and 375 px. Commit: "Add home stats and consumption chart".

## Task 5 — Records table + load more

**Files:** `app/(app)/records/page.tsx`, `app/(app)/records/records-table.tsx`,
`app/(app)/records/actions.ts`

1. `pnpm dlx shadcn@latest add table dropdown-menu alert-dialog`.
2. `actions.ts` (`"use server"`): `loadMore(offset)` checks the user, then
   returns `getRecordsPage(offset)`.
3. `page.tsx`: `<Suspense fallback={<TableSkeleton/>}>`. The inner component
   gets `getRecordsPage(0)` and passes it to the client `RecordsTable`.
4. `records-table.tsx` (client): state `rows` and `hasMore`. The
   **Load 20 more** button calls `loadMore(rows.length)` inside
   `useTransition`, appends the result and shows a pending label.
   The button is hidden when `!hasMore`.
   - Columns: Odometer (`33,782 km`), Difference (`+180 km` / `—`),
     Fuel added (`11.88 L`), Environment (`City` / `—`), and an actions
     menu (⋯) with Edit (link to `/records/[id]/edit`) and Delete.
   - On mobile the four columns should fit at 360 px: use short headers
     ("Km", "Diff", "Fuel", "Env") under `sm:`, numbers right-aligned.
5. Delete: `deleteRecord(id)` in `actions.ts` checks the user, deletes,
   then `revalidatePath("/")` and `revalidatePath("/records")`.
   An AlertDialog confirms first, with the text from the spec:
   - Middle row: "The next fill-up will cover the combined distance, so its
     L/100 km will be off."
   - Baseline (oldest) row: "Total km tracked will start from the next record."
   After deleting, reset the client list (re-fetch page 0, or `router.refresh()`
   and reset state from new props).
6. Manual check: 20 rows → load more → 40. The Difference at the boundary row
   matches the seed. Delete works. Commit: "Add records table with pagination and delete".

## Task 6 — Add / edit form

**Files:** `app/(app)/records/new/page.tsx`,
`app/(app)/records/[id]/edit/page.tsx`, `components/record-form.tsx`,
`app/(app)/records/actions.ts`

1. `pnpm dlx shadcn@latest add toggle-group` (or `button` groups if
   toggle-group doesn't fit `base-nova`).
2. Actions (`useActionState` signature `(prev, formData)`):
   - `createRecord`: parse `kilometrage` (int), `tank_add` (float > 0),
     `tank_mark` (0–5), `environment` (enum). Load `getLatest()` and validate
     with `validateOdometer({ km, prev: latest?.kilometrage })`. Insert without
     `user_id` (the DB default handles it). Revalidate `/` and `/records`, then
     `redirect(returnTo)`, where `returnTo` is a hidden field limited to `"/"` or
     `"/records"` (never redirect to arbitrary input).
   - `updateRecord`: same parsing. Validate against `getNeighbours(km, id)`.
     Update by id, revalidate, redirect to `/records`.
   - Return `{ errors: { field: message }, values }` on failure so the inputs keep their values.
3. `record-form.tsx` (client):
   - Props: `mode`, `initial?`, `prevKm?`, `defaultEnvironment`, `returnTo`.
   - Odometer: `inputMode="numeric"`. Litres: `inputMode="decimal"`, and
     accept a comma as the decimal separator (normalise on server too).
   - Gauge: six buttons 0–5 → hidden input `tank_mark`. No default on create;
     required.
   - Environment: City / Nature / Mix → hidden input. Default is `defaultEnvironment`.
   - Live preview line from `previewLine(km, litres, prevKm)`.
   - Full-width Save button with pending state "Saving…". Inline field errors.
   - Large touch targets (h-11+). Single column, `max-w-md`.
4. `new/page.tsx`: Suspense, then load `getLatest()` and render the form.
   `returnTo` comes from the `?from=` search param (whitelisted), set by the
   header Add link based on the current path.
5. `[id]/edit/page.tsx`: load the record and its neighbours (prev km is used for
   the preview). `notFound()` if it's missing.
6. Manual check on a 375 px viewport (DevTools device mode): add → home stats
   update; a too-low odometer shows an inline error; edit keeps neighbours
   valid. Commit: "Add fill-up form for create and edit".

## Task 7 — Final pass

1. `pnpm lint`, `pnpm test`, `pnpm build` are all clean.
2. Click through every page at 375 px and 1280 px, in light mode (dark mode
   optional, since the shadcn tokens already support it).
3. Grep for anything local-only that slipped in (`127.0.0.1`, seed UUID):
   there should be none outside `supabase/` and `.env.local`.
4. Update `README.md`: how to run locally (supabase start, seed login,
   pnpm dev, pnpm test) and that pointing to hosted Supabase only means
   changing `.env.local` / host env vars and running `supabase db push`.
5. Commit: "Polish and docs".
