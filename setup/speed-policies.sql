-- HomeHub v0.56.0: faster access rules and missing indexes (Supabase performance advisor, Dec 7, 2026).
--
-- What it changes, and what it does not:
-- 1. Eight access rules called auth.uid() once for every row they checked. Wrapped as (select auth.uid()), Postgres
--    works out who you are once per query instead. Who can see or change what stays exactly the same.
-- 2. "members write docs" covered reading too, so every read of the house checked two rules. It is split into its
--    insert, update and delete parts; reading is still covered by "members read docs". Same people, same rights.
-- 3. Nine indexes for links between tables that had none (the biggest is members by person, used on every open).
--
-- Safe to run more than once. Run it in the Supabase SQL editor, or ask Claude to run it once you say yes.

begin;

-- 1. once per query, not once per row
alter policy "members read their households" on public.households
  using (exists (select 1 from public.members m where m.household_id = households.id and m.user_id = (select auth.uid())));

alter policy "members see their membership" on public.members
  using (user_id = (select auth.uid()));

alter policy "members read docs" on public.docs
  using (exists (select 1 from public.members m where m.household_id = docs.household_id and m.user_id = (select auth.uid())));

alter policy "own vault key" on public.vault_keys
  using ((user_id = (select auth.uid())) and exists (select 1 from public.members m where m.household_id = vault_keys.household_id and m.user_id = (select auth.uid())))
  with check ((user_id = (select auth.uid())) and exists (select 1 from public.members m where m.household_id = vault_keys.household_id and m.user_id = (select auth.uid())));

alter policy "own vault passkeys" on public.vault_passkeys
  using ((user_id = (select auth.uid())) and exists (select 1 from public.members m where m.household_id = vault_passkeys.household_id and m.user_id = (select auth.uid())))
  with check ((user_id = (select auth.uid())) and exists (select 1 from public.members m where m.household_id = vault_passkeys.household_id and m.user_id = (select auth.uid())));

alter policy "feedback_insert_own" on public.feedback
  with check ((user_id = (select auth.uid()))
    and (household_id is null or exists (select 1 from public.members m where m.household_id = feedback.household_id and m.user_id = (select auth.uid())))
    and (public.feedback_sent_today() < 20));

alter policy "feedback_select_own" on public.feedback
  using (user_id = (select auth.uid()));

-- 2. one rule per action on docs (reading stays with "members read docs")
drop policy if exists "members write docs" on public.docs;
drop policy if exists "members insert docs" on public.docs;
drop policy if exists "members update docs" on public.docs;
drop policy if exists "members delete docs" on public.docs;
create policy "members insert docs" on public.docs for insert
  with check (exists (select 1 from public.members m where m.household_id = docs.household_id and m.user_id = (select auth.uid()) and m.role <> 'viewer'));
create policy "members update docs" on public.docs for update
  using (exists (select 1 from public.members m where m.household_id = docs.household_id and m.user_id = (select auth.uid()) and m.role <> 'viewer'))
  with check (exists (select 1 from public.members m where m.household_id = docs.household_id and m.user_id = (select auth.uid()) and m.role <> 'viewer'));
create policy "members delete docs" on public.docs for delete
  using (exists (select 1 from public.members m where m.household_id = docs.household_id and m.user_id = (select auth.uid()) and m.role <> 'viewer'));

-- 3. indexes for links between tables
create index if not exists members_user_id_idx on public.members (user_id);
create index if not exists agent_keys_household_id_idx on public.agent_keys (household_id);
create index if not exists agent_keys_created_by_idx on public.agent_keys (created_by);
create index if not exists invites_household_id_idx on public.invites (household_id);
create index if not exists invites_created_by_idx on public.invites (created_by);
create index if not exists invites_used_by_idx on public.invites (used_by);
create index if not exists feedback_household_id_idx on public.feedback (household_id);
create index if not exists vault_keys_user_id_idx on public.vault_keys (user_id);
create index if not exists vault_passkeys_user_id_idx on public.vault_passkeys (user_id);

commit;
