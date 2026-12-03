// HomeHub hosted: read receipt and order pictures for free (Robin, Dec 3, 2026: "find a way to do it free for now").
// Runs as a Cloudflare Pages Function with a Workers AI binding named AI. The free Workers plan includes 10,000
// neurons a day and cannot be charged; one picture costs a few hundred, so a household gets dozens of reads a day.
// Only signed in HomeHub people can use it: the caller's Supabase session is checked first.
const SUPABASE_URL = "https://osooqfzpkcgoazuhihdx.supabase.co";
const PUBLISHABLE = "sb_publishable_qZ0CU6ni_JbAkP2Q4CwQyw_-gGH4Nub"; // public by design
const MODEL = "@cf/meta/llama-4-scout-17b-16e-instruct";

export async function onRequestPost({ request, env }) {
  const token = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return json({ error: "sign in first" }, 401);
  const who = await fetch(SUPABASE_URL + "/auth/v1/user", { headers: { apikey: PUBLISHABLE, Authorization: "Bearer " + token } });
  if (!who.ok) return json({ error: "sign in first" }, 401);
  if (!env.AI) return json({ error: "picture reading is not switched on for this site yet" }, 503);
  let body; try { body = await request.json(); } catch (e) { return json({ error: "bad request" }, 400); }
  const prompt = String(body.prompt || "").slice(0, 12000);
  const images = (Array.isArray(body.images) ? body.images : []).slice(0, 3).filter((u) => /^data:image\/(jpeg|png|webp);base64,/.test(u));
  if (!images.length) return json({ error: "no pictures" }, 400);
  try {
    const out = await env.AI.run(MODEL, {
      messages: [{ role: "user", content: [{ type: "text", text: prompt }, ...images.map((url) => ({ type: "image_url", image_url: { url } }))] }],
      max_tokens: 3000, temperature: 0.1,
    });
    const text = typeof out?.response === "string" ? out.response : JSON.stringify(out?.response ?? out);
    return json({ text, model: MODEL });
  } catch (e) {
    const msg = String(e && e.message || e);
    return json({ error: /neuron|limit|quota|429/i.test(msg) ? "today's free picture reading is used up; it resets at 7 PM New York time" : "the reader could not read that: " + msg.slice(0, 160) }, 502);
  }
}
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json" } });
