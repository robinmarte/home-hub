// HomeHub connector: the connect page asks who is connecting and whether the return address is the one they registered.
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });
export async function onRequestGet({ request, env }) {
  const u = new URL(request.url), id = u.searchParams.get("client_id") || "", ru = u.searchParams.get("redirect_uri") || "";
  const c = env.PUSH && /^hhc_[0-9a-f]{32}$/.test(id) ? await env.PUSH.get("oauth:client:" + id, "json") : null;
  if (!c) return json({ ok: false, why: "This agent is not registered with HomeHub. Start again from your agent's connector settings." }, 404);
  if (!c.redirect_uris.includes(ru)) return json({ ok: false, why: "This connect link does not match the agent that registered. Start again from your agent." }, 400);
  return json({ ok: true, client_name: c.client_name });
}
