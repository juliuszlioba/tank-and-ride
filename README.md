# Tank & Ride

Personal motorcycle fuel tracker: log fill-ups from your phone, see total km
tracked, average L/100 km, and a consumption history chart.

Every fill-up is assumed to be a full tank, so a fill's consumption is
`litres added ÷ km since the previous fill × 100`. The first record (lowest
odometer) is the baseline. The math lives in `lib/records.ts`.

## Run locally

Requires Docker (for local Supabase) and pnpm.

```bash
pnpm install
pnpm exec supabase start        # local database, migrations and seed data
pnpm dev                        # http://localhost:3000
```

`.env.local` needs `NEXT_PUBLIC_SUPABASE_URL` and
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (printed by `supabase start` / `supabase status`).

Seed login: `test@example.com` / `password123`.
`pnpm exec supabase db reset` restores the seed data.

## Checks

```bash
pnpm test     # unit tests for the consumption math
pnpm lint
pnpm build
```

## Moving to hosted Supabase

1. Create a project at supabase.com and link it: `pnpm exec supabase link`.
2. Push the schema: `pnpm exec supabase db push`.
3. Create your user (Authentication → Users), then import your records with
   `user_id` set to that user's id.
4. Set the two env vars above to the hosted project's URL and publishable key
   (in `.env.local` or your host's settings).

## Docs

- Design: `docs/superpowers/specs/2026-11-26-fuel-tracker-design.md`
- Plan: `docs/superpowers/plans/2026-11-26-fuel-tracker.md`
