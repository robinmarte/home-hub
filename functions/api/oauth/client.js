// HomeHub connector: the connect page asks who is connecting and whether the return address is one it may send back to.
// Three kinds of client id (v0.32.0, Gio's agent report, Dec 4, 2026: Muse's connector card would not go on without a
// Client ID, and HomeHub had none to give):
//   hhc_...   registered by the agent app itself (dynamic client registration)
//   homehub   HomeHub's published public client, for apps whose card asks for an ID. Any return address except script,
//             data and file links; the connect page asks the person to name their assistant and shows where Allow leads.
//   https://  a client id metadata document: the app's own details at that address (newer MCP clients)
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });
export const okReturn = (u) => { try { const x = new URL(u); return !["javascript:", "data:", "file:", "vbscript:"].includes(x.protocol) && u.length < 500; } catch (e) { return false; } };
export async function lookup(env, id, ru) {
  if (id === "homehub") return okReturn(ru) ? { ok: true, client_name: "", public: true } : { ok: false, code: 400, why: "That return address cannot be used. Start again from your assistant." };
  if (/^https:\/\//.test(id)) {
    let d = null;
    try { const r = await fetch(id, { headers: { accept: "application/json" }, cf: { cacheTtl: 300 } }); if (r.ok) { const t = await r.text(); if (t.length < 20000) d = JSON.parse(t); } } catch (e) {}
    if (!d || d.client_id !== id || !Array.isArray(d.redirect_uris)) return { ok: false, code: 404, why: "HomeHub could not read your assistant's details. Try again, or use the Client ID homehub." };
    if (!d.redirect_uris.includes(ru) || !okReturn(ru)) return { ok: false, code: 400, why: "This connect link does not match your assistant. Start again from your assistant." };
    return { ok: true, client_name: String(d.client_name || "").replace(/[<>]/g, "").slice(0, 40) };
  }
  const c = env.PUSH && /^hhc_[0-9a-f]{32}$/.test(id) ? await env.PUSH.get("oauth:client:" + id, "json") : null;
  if (!c) return { ok: false, code: 404, why: "HomeHub does not know this assistant yet. If your assistant asks for a Client ID, type homehub and leave the secret empty." };
  if (!c.redirect_uris.includes(ru)) return { ok: false, code: 400, why: "This connect link does not match the assistant that registered. Start again from your assistant." };
  return { ok: true, client_name: c.client_name };
}
export async function onRequestGet({ request, env }) {
  const u = new URL(request.url), r = await lookup(env, u.searchParams.get("client_id") || "", u.searchParams.get("redirect_uri") || "");
  return json(r.ok ? { ok: true, client_name: r.client_name, public: !!r.public } : { ok: false, why: r.why }, r.ok ? 200 : r.code);
}
