-- HomeHub v0.50.0: the feedback box behind Help, "Tell us".
-- Run once in the Supabase SQL editor. Safe to run again.
--
-- Signed-in people can send a note and read back only their own notes. Nobody can change or delete a note from the app;
-- the owner reads them in the Supabase table editor (or with the service role). A note is erased with the account that
-- sent it (delete_my_account removes the auth user, and the foreign key cascades). At most 20 notes a day per person.

create table if not exists public.feedback (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  household_id uuid references public.households(id) on delete set null,
  kind text not null check (kind in ('broken', 'confusing', 'idea', 'other')),
  body text not null check (char_length(btrim(body)) between 1 and 4000),
  page text check (char_length(page) <= 200),
  app_version text check (char_length(app_version) <= 40)
);

create index if not exists feedback_user_time on public.feedback (user_id, created_at desc);

alter table public.feedback enable row level security;

revoke all on public.feedback from anon, authenticated;
grant select on public.feedback to authenticated;
grant insert (household_id, kind, body, page, app_version) on public.feedback to authenticated;

-- a small helper so the daily limit can count the person's own notes without the policy reading the table it guards
create or replace function public.feedback_sent_today()
returns integer
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select count(*)::int from public.feedback where user_id = auth.uid() and created_at > now() - interval '1 day';
$$;
revoke all on function public.feedback_sent_today() from public, anon;
grant execute on function public.feedback_sent_today() to authenticated;

drop policy if exists feedback_insert_own on public.feedback;
create policy feedback_insert_own on public.feedback
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and (household_id is null
         or exists (select 1 from public.members m where m.household_id = feedback.household_id and m.user_id = auth.uid()))
    and public.feedback_sent_today() < 20
  );

drop policy if exists feedback_select_own on public.feedback;
create policy feedback_select_own on public.feedback
  for select to authenticated
  using (user_id = auth.uid());
