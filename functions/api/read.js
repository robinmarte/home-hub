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
    const text = await readPictures(env, prompt, images);
    return json({ text });
  } catch (e) {
    const msg = String(e && e.message || e);
    return json({ error: /neuron|limit|quota|429|capacity/i.test(msg) ? "today's free picture reading is used up; it resets at 7 PM New York time" : "the reader could not read that: " + msg.slice(0, 160) }, 502);
  }
}
// Llama 4 Scout first, with all pictures in one message; if that model refuses the format, Llama 3.2 Vision one picture
// at a time, merging the lines it finds.
async function readPictures(env, prompt, images) {
  try {
    const out = await env.AI.run(MODEL, { messages: [{ role: "user", content: [{ type: "text", text: prompt }, ...images.map((url) => ({ type: "image_url", image_url: { url } }))] }], max_tokens: 3000, temperature: 0.1 });
    const t = typeof out?.response === "string" ? out.response : JSON.stringify(out?.response ?? "");
    if (t && t.trim()) return t;
  } catch (e) { if (/neuron|limit|quota|429/i.test(String(e))) throw e; }
  const V = "@cf/meta/llama-3.2-11b-vision-instruct"; let head = null; const lines = [];
  for (const url of images) {
    const bytes = [...Uint8Array.from(atob(url.split(",")[1]), (c) => c.charCodeAt(0))];
    let out;
    try { out = await env.AI.run(V, { prompt, image: bytes, max_tokens: 2500, temperature: 0.1 }); }
    catch (e) { if (/agree/i.test(String(e))) { await env.AI.run(V, { prompt: "agree" }); out = await env.AI.run(V, { prompt, image: bytes, max_tokens: 2500, temperature: 0.1 }); } else throw e; }
    const t = String(out?.response || ""); let j = null; try { j = JSON.parse(t.match(/\{[\s\S]*\}/)[0]); } catch (x) {}
    if (j) { head = head || j; (j.lines || []).forEach((l) => lines.push(l)); } else if (!head) head = { raw: t };
  }
  return JSON.stringify(Object.assign({}, head || {}, { lines }));
}
export async function onRequestGet({ env, request }) {
  // a one line health check that reads the site's own icon, so the owner can see the reader works without signing in
  if (!env.AI) return json({ ok: false, why: "no AI binding" });
  const png = await fetch(new URL("/icons/icon-192.png", request.url)).then((r) => r.arrayBuffer());
  const url = "data:image/png;base64," + btoa(String.fromCharCode(...new Uint8Array(png)));
  try { const t = await readPictures(env, "In five words, what is in this picture? Reply with JSON only: {\"lines\":[{\"name\":\"...\"}]}", [url]); return json({ ok: true, sample: String(t).slice(0, 160) }); }
  catch (e) { return json({ ok: false, why: String(e && e.message || e).slice(0, 200) }); }
}
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json" } });
