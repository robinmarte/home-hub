-- HomeHub: database lockdown (Dec 7, 2026). Closes what Supabase's security advisor flagged on Dec 7 without changing
-- what anyone can do in the app, the connector or the tester log. Safe to run more than once. Run it in the Supabase
-- SQL editor (project "homehub") as the postgres role, the same way as the other setup/*.sql files.
--
-- Who may run what after this:
--   signed in only   create_household, create_invite, join_household, my_houses, rename_house, set_default_house
--                    (each already refused a signed-out caller inside the function; now the database refuses first)
--   nobody over API  vault_guard_agents, vault_guard_docs (triggers on agent_keys and docs; they still fire on every write)
--   kept open        agent_hello, agent_read, agent_write: the hosted connector (functions/mcp.js) and any agent using
--                    curl call these with the publishable key and no sign-in; the agent key (hh_ag_ + 48 hex, stored only
--                    as a sha256 hash, checked by agent_auth) is the password. report_add: functions/api/report.js keeps
--                    tester batches with the publishable key. report_read: the daily digest reads with its read key.
-- Tables with row level security and no policies (agent_keys, agent_manual, agent_roles, invites, tester_reports,
-- tester_settings) stay as they are on purpose: nothing reads them directly; only the definer functions above reach them.
-- pg_net stays in public: it cannot be moved in place, and the push tick cron job uses it.

begin;

-- 1. House functions: signed in people only.
--    These were executable by PUBLIC (which is how anon got them), so take it from PUBLIC and anon,
--    and grant authenticated and service_role by name so nothing that works today loses access.
revoke execute on function public.create_household(text)    from public, anon;
revoke execute on function public.create_invite(uuid)       from public, anon;
revoke execute on function public.join_household(text)      from public, anon;
revoke execute on function public.my_houses()               from public, anon;
revoke execute on function public.rename_house(uuid, text)  from public, anon;
revoke execute on function public.set_default_house(uuid)   from public, anon;
grant  execute on function public.create_household(text)    to authenticated, service_role;
grant  execute on function public.create_invite(uuid)       to authenticated, service_role;
grant  execute on function public.join_household(text)      to authenticated, service_role;
grant  execute on function public.my_houses()               to authenticated, service_role;
grant  execute on function public.rename_house(uuid, text)  to authenticated, service_role;
grant  execute on function public.set_default_house(uuid)   to authenticated, service_role;

-- 2. Trigger functions: never called over the API. A trigger does not need EXECUTE to fire,
--    so the private house guards keep working on every insert and update.
revoke execute on function public.vault_guard_agents() from public, anon, authenticated;
revoke execute on function public.vault_guard_docs()   from public, anon, authenticated;

-- 3. Agent helpers: pin search_path so a caller's own schema can never stand in for public.
--    None of these is callable over the API (no grants beyond postgres); they run inside agent_hello/read/write.
alter function public.agent_roster_id(public.agent_keys) set search_path = public;
alter function public.agent_cols(boolean)                set search_path = public;
alter function public.agent_cols_for(public.agent_keys)  set search_path = public;
alter function public.agent_has_money(jsonb)             set search_path = public;
alter function public.agent_money_ok(jsonb)              set search_path = public;
alter function public.agent_now()                        set search_path = public;
alter function public.agent_doc_id(text)                 set search_path = public;

commit;

-- Check afterwards (read only): every row should say what the header above says.
-- select p.proname,
--        has_function_privilege('anon', p.oid, 'EXECUTE') as anon,
--        has_function_privilege('authenticated', p.oid, 'EXECUTE') as signed_in,
--        p.proconfig
-- from pg_proc p join pg_namespace n on n.oid = p.pronamespace
-- where n.nspname = 'public' and (p.prosecdef or p.proname like 'agent\_%')
-- order by 1;
