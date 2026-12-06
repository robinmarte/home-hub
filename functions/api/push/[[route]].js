// HomeHub hosted: phone notifications from the house guide (Robin, Dec 3, 2026). Free on Cloudflare's free plan.
//   GET  api/push/key        the public key a phone needs to subscribe
//   POST api/push/plan       a signed in phone sends its subscription and the alerts it wants, each with a time
//   POST api/push/test       send one notification now, to check it works
//   GET  api/push/tick       sends whatever is due; called every 15 minutes by a Supabase cron job
// Storage is a KV namespace bound as PUSH. The signing keys are made here on first use and kept in KV, so no one
// ever types a secret. Alerts are worked out on the phone from the house's own records; this only delivers them.
const SUPABASE_URL = "https://osooqfzpkcgoazuhihdx.supabase.co";
const PUBLISHABLE = "sb_publishable_qZ0CU6ni_JbAkP2Q4CwQyw_-gGH4Nub";
const SUBJECT = "https://homehub-app-ddm.pages.dev";
const enc = new TextEncoder();
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64u = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
const cat = (...a) => { const n = a.reduce((x, y) => x + y.length, 0), o = new Uint8Array(n); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json" } });

async function vapid(env) {
  let k = await env.PUSH.get("vapid", "json");
  if (!k) {
    const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
    k = { priv: await crypto.subtle.exportKey("jwk", kp.privateKey), pub: b64u(await crypto.subtle.exportKey("raw", kp.publicKey)) };
    await env.PUSH.put("vapid", JSON.stringify(k));
  }
  return k;
}
async function userOf(request) {
  const token = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const r = await fetch(SUPABASE_URL + "/auth/v1/user", { headers: { apikey: PUBLISHABLE, Authorization: "Bearer " + token } });
  return r.ok ? (await r.json()).id : null;
}
async function hkdf(salt, ikm, info, len) {
  const key = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, key, len * 8));
}
// RFC 8291 message encryption (aes128gcm) and RFC 8292 VAPID
async function send(env, sub, payload) {
  const k = await vapid(env);
  const uaPub = unb64u(sub.keys.p256dh), auth = unb64u(sub.keys.auth);
  const as = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const asPub = new Uint8Array(await crypto.subtle.exportKey("raw", as.publicKey));
  const uaKey = await crypto.subtle.importKey("raw", uaPub, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, as.privateKey, 256));
  const ikm = await hkdf(auth, shared, cat(enc.encode("WebPush: info\0"), uaPub, asPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(salt, ikm, enc.encode("Content-Encoding: nonce\0"), 12);
  const aes = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, aes, cat(enc.encode(JSON.stringify(payload)), new Uint8Array([2]))));
  const body = cat(salt, new Uint8Array([0, 0, 16, 0]), new Uint8Array([asPub.length]), asPub, ct);
  const aud = new URL(sub.endpoint).origin;
  const head = b64u(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const claims = b64u(enc.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: SUBJECT })));
  const signer = await crypto.subtle.importKey("jwk", k.priv, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const sig = b64u(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, signer, enc.encode(head + "." + claims)));
  return fetch(sub.endpoint, { method: "POST", body, headers: {
    Authorization: `vapid t=${head}.${claims}.${sig}, k=${k.pub}`, "Content-Encoding": "aes128gcm",
    "Content-Type": "application/octet-stream", TTL: "86400", Urgency: "normal" } });
}
const keyOf = async (user, endpoint) => "sub:" + user + ":" + b64u(await crypto.subtle.digest("SHA-256", enc.encode(endpoint))).slice(0, 22);

export async function onRequest({ request, env, params }) {
  if (!env.PUSH) return json({ error: "phone notifications are not switched on for this site yet" }, 503);
  const route = (params.route || []).join("/");
  if (route === "key") return json({ key: (await vapid(env)).pub });
  if (route === "tick") {
    const now = Date.now(); let sent = 0, gone = 0; let cursor;
    do {
      const page = await env.PUSH.list({ prefix: "sub:", cursor }); cursor = page.list_complete ? null : page.cursor;
      for (const { name } of page.keys) {
        const rec = await env.PUSH.get(name, "json"); if (!rec) continue; let changed = false;
        for (const a of rec.alerts || []) {
          if (a.sent || Date.parse(a.at) > now || Date.parse(a.at) < now - 36 * 3600e3) continue;
          const r = await send(env, rec.subscription, { title: a.title, body: a.body, url: a.url || "./#foyer", tag: a.id });
          if (r.status === 404 || r.status === 410) { await env.PUSH.delete(name); gone++; changed = false; break; }
          a.sent = new Date().toISOString(); changed = true; sent++;
        }
        if (changed) await env.PUSH.put(name, JSON.stringify(rec));
      }
    } while (cursor);
    return json({ sent, gone });
  }
  if (request.method !== "POST") return json({ error: "not found" }, 404);
  const user = await userOf(request); if (!user) return json({ error: "sign in first" }, 401);
  let body; try { body = await request.json(); } catch (e) { return json({ error: "bad request" }, 400); }
  if (route === "forget") { // delete my account: remove every phone this person registered
    let cursor, removed = 0;
    do { const page = await env.PUSH.list({ prefix: "sub:", cursor }); cursor = page.list_complete ? null : page.cursor;
      for (const k of page.keys) { const rec = await env.PUSH.get(k.name, "json"); if (rec && rec.user === user) { await env.PUSH.delete(k.name); removed++; } } } while (cursor);
    return json({ ok: true, removed });
  }
  const sub = body.subscription;
  if (!sub || !/^https:\/\//.test(sub.endpoint || "") || !sub.keys || !sub.keys.p256dh || !sub.keys.auth) return json({ error: "no subscription" }, 400);
  const name = await keyOf(user, sub.endpoint);
  if (route === "test") {
    const r = await send(env, sub, { title: body.title || "HomeHub", body: body.body || "Notifications are on.", url: "./#foyer", tag: "test" });
    return json({ ok: r.ok, status: r.status });
  }
  if (route === "plan") {
    const old = (await env.PUSH.get(name, "json")) || {};
    const sentIds = new Set((old.alerts || []).filter((a) => a.sent).map((a) => a.id));
    const alerts = (Array.isArray(body.alerts) ? body.alerts : []).slice(0, 60).map((a) => ({
      id: String(a.id).slice(0, 80), at: new Date(a.at).toISOString(), title: String(a.title || "HomeHub").slice(0, 60),
      body: String(a.body || "").slice(0, 180), url: String(a.url || "./#foyer").slice(0, 120), sent: sentIds.has(String(a.id).slice(0, 80)) ? "earlier" : null }));
    await env.PUSH.put(name, JSON.stringify({ user, subscription: sub, alerts, updated_at: new Date().toISOString() }));
    return json({ ok: true, planned: alerts.filter((a) => !a.sent).length });
  }
  return json({ error: "not found" }, 404);
}
