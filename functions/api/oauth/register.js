// HomeHub connector: an agent app (such as Meta's Muse) registers itself before asking a person to connect it
// (OAuth dynamic client registration, RFC 7591). Public clients only: no secret; PKCE guards the code exchange.
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, authorization", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store", ...CORS } });
const hex = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => b.toString(16).padStart(2, "0")).join("");
export const onRequestOptions = () => new Response(null, { status: 204, headers: CORS });
export async function onRequestPost({ request, env }) {
  if (!env.PUSH) return json({ error: "server_error", error_description: "storage is not switched on" }, 503);
  let b; try { b = await request.json(); } catch (e) { return json({ error: "invalid_client_metadata" }, 400); }
  const uris = Array.isArray(b.redirect_uris) ? b.redirect_uris.filter((u) => typeof u === "string" && u.length < 500).slice(0, 5) : [];
  if (!uris.length || !uris.every((u) => { try { const x = new URL(u); return x.protocol !== "javascript:" && x.protocol !== "data:"; } catch (e) { return false; } }))
    return json({ error: "invalid_redirect_uri" }, 400);
  const client_id = "hhc_" + hex(16), now = Math.floor(Date.now() / 1000);
  const name = String(b.client_name || "An agent").replace(/[<>]/g, "").slice(0, 40);
  await env.PUSH.put("oauth:client:" + client_id, JSON.stringify({ redirect_uris: uris, client_name: name, at: now }));
  return json({ client_id, client_id_issued_at: now, client_name: name, redirect_uris: uris, grant_types: ["authorization_code", "refresh_token"],
    response_types: ["code"], token_endpoint_auth_method: "none" }, 201);
}
