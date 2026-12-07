-- HomeHub: test accounts you can wipe and start over (Dec 7, 2026, v0.47.0). Robin: "Make a way for me to use the
-- account associated with the robinmarte4 email address as a true test account and be able to fully wipe it and
-- restart as a brand new user". Run it in the Supabase SQL editor (project "homehub") as the postgres role, the same
-- way as the other setup/*.sql files. Safe to run more than once.
--
-- What it adds
--   public.test_accounts   one row per account that may wipe itself. Row level security is on with no policies, so
--                          nobody can read or change it from the app or the API. Only this file (or the SQL editor)
--                          adds a row. There is no switch for it anywhere in the app.
--   my_test_account()      signed in only. Returns null for everyone who is not on that list, so the app shows the
--                          wipe panel to nobody else. For a test account it returns what a wipe would do.
--   wipe_test_account(t)   signed in only, and refuses anyone not on the list. t must be exactly 'WIPE'.
--
-- What a wipe does, for the signed-in test account only
--   A house where it is the only member: the house is deleted, and with it (by the existing cascades) its docs,
--     members, invites, agent keys and private-house keys. The app deletes that house's pictures from storage first,
--     because Supabase does not let SQL delete stored files.
--   A house it shares with anyone else: only its own membership, its private-house keys there, the agent keys it
--     made there and its unused invite links there are removed. The house and everything in it stay as they are.
--     If it is the only owner of a house others live in, the wipe stops before changing anything and names the house.
--   The account itself is kept, with its email and sign-in, so the same address signs in again. On that next
--   sign-in the app finds no house and starts a fresh "Our home", which is the true first run.

begin;

create table if not exists public.test_accounts (
  user_id  uuid primary key references auth.users(id) on delete cascade,
  added_at timestamptz not null default now()
);
alter table public.test_accounts enable row level security;
revoke all on table public.test_accounts from public, anon, authenticated;

-- What a wipe would do for the caller, or null when the caller is not a test account.
create or replace function public.my_test_account()
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare uid uuid := auth.uid();
begin
  if uid is null or not exists (select 1 from public.test_accounts t where t.user_id = uid) then
    return null;
  end if;
  return jsonb_build_object(
    'remove', coalesce((
      select jsonb_agg(jsonb_build_object('id', h.id, 'name', h.name) order by h.created_at)
      from public.members m join public.households h on h.id = m.household_id
      where m.user_id = uid
        and not exists (select 1 from public.members o where o.household_id = m.household_id and o.user_id <> uid)
    ), '[]'::jsonb),
    'leave', coalesce((
      select jsonb_agg(jsonb_build_object('id', h.id, 'name', h.name,
               'blocked', m.role = 'owner' and not exists (
                 select 1 from public.members o where o.household_id = m.household_id and o.user_id <> uid and o.role = 'owner'))
             order by h.created_at)
      from public.members m join public.households h on h.id = m.household_id
      where m.user_id = uid
        and exists (select 1 from public.members o where o.household_id = m.household_id and o.user_id <> uid)
    ), '[]'::jsonb)
  );
end $$;

create or replace function public.wipe_test_account(confirm text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  uid uuid := auth.uid();
  stuck text;
  removed int := 0;
  left_n int := 0;
begin
  if uid is null then raise exception 'Sign in first.'; end if;
  if not exists (select 1 from public.test_accounts t where t.user_id = uid) then
    raise exception 'This account is not a test account.';
  end if;
  if confirm is distinct from 'WIPE' then raise exception 'Type WIPE to confirm.'; end if;

  -- Stop before any change if leaving would take the last owner out of a house other people use.
  select h.name into stuck
  from public.members m join public.households h on h.id = m.household_id
  where m.user_id = uid and m.role = 'owner'
    and exists (select 1 from public.members o where o.household_id = m.household_id and o.user_id <> uid)
    and not exists (select 1 from public.members o where o.household_id = m.household_id and o.user_id <> uid and o.role = 'owner')
  limit 1;
  if stuck is not null then
    raise exception 'You are the only owner of "%", and others live there. Delete that house first, or ask them to leave it.', stuck;
  end if;

  -- Shared houses: take out only this account's own pieces.
  with shared as (
    select m.household_id from public.members m
    where m.user_id = uid
      and exists (select 1 from public.members o where o.household_id = m.household_id and o.user_id <> uid)
  ), a as (
    delete from public.agent_keys k using shared s where k.household_id = s.household_id and k.created_by = uid returning 1
  ), i as (
    delete from public.invites v using shared s where v.household_id = s.household_id and v.created_by = uid and v.used_by is null returning 1
  ), vk as (
    delete from public.vault_keys x using shared s where x.household_id = s.household_id and x.user_id = uid returning 1
  ), vp as (
    delete from public.vault_passkeys x using shared s where x.household_id = s.household_id and x.user_id = uid returning 1
  ), mm as (
    delete from public.members m using shared s where m.household_id = s.household_id and m.user_id = uid returning 1
  )
  select count(*) into left_n from mm;

  -- Houses where it is the only member: delete them whole (docs, members, invites, keys go by cascade).
  with solo as (
    select m.household_id from public.members m
    where m.user_id = uid
      and not exists (select 1 from public.members o where o.household_id = m.household_id and o.user_id <> uid)
  ), d as (
    delete from public.households h using solo s where h.id = s.household_id returning 1
  )
  select count(*) into removed from d;

  return jsonb_build_object('houses_deleted', removed, 'houses_left', left_n);
end $$;

revoke execute on function public.my_test_account()        from public, anon;
revoke execute on function public.wipe_test_account(text)  from public, anon;
grant  execute on function public.my_test_account()        to authenticated, service_role;
grant  execute on function public.wipe_test_account(text)  to authenticated, service_role;

commit;

-- Flag a test account. Replace the address with the one to flag and run this on its own. It adds the account only
-- when exactly one account has that address, and tells you either way. (The address is not written here because
-- this repository is public.)
--
-- do $$
-- declare n int; u uuid;
-- begin
--   select count(*), min(id::text)::uuid into n, u from auth.users where lower(email) = lower('test-address@example.com');
--   if n <> 1 then raise exception 'Expected one account with that address, found %', n; end if;
--   insert into public.test_accounts(user_id) values (u) on conflict do nothing;
--   raise notice 'Flagged %', u;
-- end $$;
--
-- To stop an account being a test account: delete from public.test_accounts where user_id = '<its id>';
