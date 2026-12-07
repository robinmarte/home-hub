// HomeHub connector: the agent trades its one time code (with its PKCE verifier) for its HomeHub agent key, which it
// then sends as a Bearer token to /mcp. The person can turn the key off any time in the Office; the agent then has to
// be connected again. A refresh simply hands back the same key while it is still on.
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, authorization", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store", pragma: "no-cache", ...CORS } });
const b64url = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export const onRequestOptions = () => new Response(null, { status: 204, headers: CORS });
export async function onRequestPost({ request, env }) {
  let p = {};
  const ct = request.headers.get("content-type") || "";
  try { p = ct.includes("json") ? await request.json() : Object.fromEntries(new URLSearchParams(await request.text())); } catch (e) { return json({ error: "invalid_request" }, 400); }
  if (p.grant_type === "authorization_code") {
    const rec = /^[0-9a-f]{48}$/.test(p.code || "") ? await env.PUSH.get("oauth:code:" + p.code, "json") : null;
    if (!rec) return json({ error: "invalid_grant", error_description: "that code is used up or expired; connect again" }, 400);
    await env.PUSH.delete("oauth:code:" + p.code);
    if ((p.client_id && p.client_id !== rec.client_id) || (p.redirect_uri && p.redirect_uri !== rec.redirect_uri)) return json({ error: "invalid_grant" }, 400);
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(p.code_verifier || "")));
    if (b64url(digest) !== rec.challenge) return json({ error: "invalid_grant", error_description: "PKCE check failed" }, 400);
    return json({ access_token: rec.key, token_type: "Bearer", refresh_token: rec.key, scope: "homehub" });
  }
  if (p.grant_type === "refresh_token") {
    if (!/^hh_ag_[0-9a-f]{48}$/.test(p.refresh_token || "")) return json({ error: "invalid_grant" }, 400);
    return json({ access_token: p.refresh_token, token_type: "Bearer", refresh_token: p.refresh_token, scope: "homehub" });
  }
  return json({ error: "unsupported_grant_type" }, 400);
}
