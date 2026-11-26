alter table public.records
  add column user_id uuid not null
    default auth.uid()
    references auth.users (id) on delete cascade;

create index records_user_id_idx on public.records (user_id);

alter table public.records enable row level security;

create policy "Users manage their own records"
  on public.records for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
