// HomeHub hosted: the "Help improve HomeHub" log (Robin, Dec 5, 2026). A tester who has turned the switch on in the Office
// sends contents free notes about what they did and what got stuck: which views they opened, how long a setup step took,
// where something broke, a dead end they hit. Never the contents of their house: no item names, money, notes, member names,
// receipts or photos. The browser only sends the whitelist below, and this endpoint keeps only that whitelist again.
//   POST api/report           a tester's browser sends a batch of events; stored for 30 days in KV (PUSH)
//   GET  api/report?key=...    the team reads the latest reports, only when REPORT_KEY is set as an environment variable
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "POST, GET, OPTIONS" };
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store", ...CORS } });
export const onRequestOptions = () => new Response(null, { status: 204, headers: CORS });

// v0.34.1: each batch is also kept in the database (setup/supabase-tester-reports.sql), where the team's daily digest can read
// it with its read key; Cloudflare's shared protection on pages.dev turns away automated readers, so KV alone was not enough.
const SUPABASE_URL = "https://osooqfzpkcgoazuhihdx.supabase.co";
const PUBLISHABLE = "sb_publishable_qZ0CU6ni_JbAkP2Q4CwQyw_-gGH4Nub";
const META = ["v", "platform", "standalone", "vw", "vh", "theme", "session", "lang"];       // about the device, never the person
const EV = ["t", "at", "view", "from", "ms", "step", "kind", "ok", "code", "msg", "where"];  // about an action, never house contents
const clean = (s, n) => String(s == null ? "" : s).replace(/[\u0000-\u001f]/g, " ").slice(0, n);

export async function onRequestPost({ request, env, waitUntil }) {
  let b; try { b = await request.json(); } catch (e) { return json({ ok: false, why: "bad request" }, 400); }
  const meta = {}; for (const k of META) if (b.meta && b.meta[k] != null) meta[k] = clean(b.meta[k], 80);
  const events = (Array.isArray(b.events) ? b.events : []).slice(0, 200).map((e) => {
    const o = {}; for (const k of EV) if (e[k] != null) o[k] = typeof e[k] === "number" ? e[k] : clean(e[k], 200); return o;
  });
  if (!events.length) return json({ ok: true, stored: 0 });
  const toDb = fetch(SUPABASE_URL + "/rest/v1/rpc/report_add", { method: "POST", headers: { apikey: PUBLISHABLE, Authorization: "Bearer " + PUBLISHABLE, "content-type": "application/json" }, body: JSON.stringify({ meta, events }) }).catch(() => {});
  if (waitUntil) waitUntil(toDb); else await toDb;
  if (env.PUSH) { const id = "report:" + Date.now() + ":" + Math.random().toString(36).slice(2, 8);
    await env.PUSH.put(id, JSON.stringify({ at: new Date().toISOString(), meta, events }), { expirationTtl: 2592000 }); }
  return json({ ok: true, stored: events.length });
}

export async function onRequestGet({ request, env }) {
  const key = env && env.REPORT_KEY;
  if (!key) return json({ configured: false, how: "Set REPORT_KEY as a Cloudflare Pages environment variable to read reports here." }, 404);
  if (new URL(request.url).searchParams.get("key") !== key) return json({ error: "no" }, 401);
  const list = await env.PUSH.list({ prefix: "report:", limit: 400 });
  const out = [];
  for (const k of list.keys.sort((a, b) => b.name.localeCompare(a.name)).slice(0, 200)) {
    const r = await env.PUSH.get(k.name, "json"); if (r) out.push(r);
  }
  return json({ count: out.length, reports: out });
}
