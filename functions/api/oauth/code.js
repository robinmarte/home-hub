// HomeHub connector: after the person taps Allow on the connect page, the page has made the agent's key (as the
// signed in person, through create_agent_key) and hands it here. This keeps it for five minutes behind a one time code
// that only the agent that started (holding the PKCE verifier) can exchange.
import { lookup } from "./client.js";
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const hex = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => b.toString(16).padStart(2, "0")).join("");
export async function onRequestPost({ request, env }) {
  if (new URL(request.url).origin !== request.headers.get("origin")) return json({ error: "this only works from HomeHub's connect page" }, 403);
  let b; try { b = await request.json(); } catch (e) { return json({ error: "bad request" }, 400); }
  const c = await lookup(env, String(b.client_id || ""), String(b.redirect_uri || ""));
  if (!c.ok) return json({ error: c.why }, 400);
  if (!/^hh_ag_[0-9a-f]{48}$/.test(b.agent_key || "")) return json({ error: "no agent key" }, 400);
  if (!/^[A-Za-z0-9_-]{43,128}$/.test(b.code_challenge || "") || (b.code_challenge_method || "S256") !== "S256") return json({ error: "the agent must use PKCE (S256)" }, 400);
  const code = hex(24);
  await env.PUSH.put("oauth:code:" + code, JSON.stringify({ client_id: b.client_id, redirect_uri: b.redirect_uri, challenge: b.code_challenge, key: b.agent_key }), { expirationTtl: 300 });
  const to = new URL(b.redirect_uri); to.searchParams.set("code", code); if (b.state) to.searchParams.set("state", String(b.state));
  return json({ redirect: to.toString() });
}
