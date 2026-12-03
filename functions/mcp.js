// HomeHub connector (Robin, Dec 3, 2026: plug and play for any agent app). Any agent app that takes a custom MCP
// connector (Meta's Muse: Settings, Connectors, Add custom connector) pastes https://<this site>/mcp. It is sent to
// HomeHub's connect page to sign in and choose the house and the agent's job, then gets its own HomeHub agent key as a
// Bearer token. Every tool here is a thin door onto the same three functions plain agents call (setup/supabase-agents.sql),
// so the same rules hold: deletes wait for a person, money needs a source and a date, health records are out of reach.
// Streamable HTTP, answered as plain JSON.
const SUPABASE_URL = "https://osooqfzpkcgoazuhihdx.supabase.co";
const PUBLISHABLE = "sb_publishable_qZ0CU6ni_JbAkP2Q4CwQyw_-gGH4Nub"; // public by design
const VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, authorization, mcp-protocol-version, mcp-session-id",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS", "Access-Control-Expose-Headers": "WWW-Authenticate" };

const INSTRUCTIONS = `You are connected to a family's HomeHub: their home planning app (rooms, chores, wants, receipts, what they own, and a money picture from their own money keeper). Call homehub_start first in every conversation about their home: it tells you which house, your job there, your playbook, what the household taught its agents, and how they answered your past suggestions. Follow the playbook and the lessons. Never invent a number, never pay, order or move money, and write plain words with no dashes for anything a person will read.`;

const COL = { type: "string", description: "A collection, such as tasks, items, rooms, owned, plants, pets, receipts, maintenance, members or cfo. homehub_start lists the ones you may use." };
const TOOLS = [
  { name: "homehub_start", title: "Start here: the house and your job",
    description: "Call first in every conversation about this household's home. Returns the house, your job and its playbook, the household's lessons for its agents, their answers to your past suggestions, what each collection holds, and the rules.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false }, annotations: { readOnlyHint: true } },
  { name: "homehub_read", title: "Read part of the house",
    description: "Read the documents in one collection, newest first. Read what you are about to change, right before you change it.",
    inputSchema: { type: "object", properties: { collection: COL, since: { type: "string", description: "Optional ISO time: only what changed after it." },
      limit: { type: "integer", minimum: 1, maximum: 500, description: "At most this many, default 100." } }, required: ["collection"], additionalProperties: false },
    annotations: { readOnlyHint: true } },
  { name: "homehub_write", title: "Change the house",
    description: "Add, change or ask to remove documents, at most 25 at a time. Each change needs a note saying why, in plain words the household will read. Depending on what the household allowed, changes apply at once or wait for them to accept; removals always wait. A money figure needs a field naming its source and a date field, or it is refused.",
    inputSchema: { type: "object", properties: { changes: { type: "array", minItems: 1, maxItems: 25, items: { type: "object", properties: {
      collection: COL, id: { type: "string", description: "The document id; for a new one, the next number after the highest id you read." },
      op: { type: "string", enum: ["set", "update", "delete"], description: "set creates or replaces, update changes only the fields you send, delete asks a person to remove it." },
      data: { type: "object", description: "The fields (not for delete). Money in whole cents, dates as YYYY-MM-DD." },
      note: { type: "string", description: "One plain sentence saying why." } }, required: ["collection", "id", "op", "note"], additionalProperties: false } } },
      required: ["changes"], additionalProperties: false },
    annotations: { destructiveHint: false, idempotentHint: false } },
  { name: "homehub_money", title: "Update the money picture (money keeper)",
    description: "For the house's money keeper: write the whole money picture the Piggy Bank, bill reminders and purchase checks read. Whole cents, each figure with its as_of date (YYYY-MM-DD). No account or card numbers. Leave out anything you do not know.",
    inputSchema: { type: "object", properties: {
      source: { type: "string", description: "Where these figures came from, such as 'Told by Alex on Dec 3, 2026'." },
      vault: { type: "object", description: "The savings account to watch: {label, balance_cents, as_of, source}." },
      budgets: { type: "array", items: { type: "object" }, description: "Each {month YYYY-MM, category_key, category, amount_cents, spent_cents or null, as_of, source}. Use category_key total for the whole monthly budget." },
      bills: { type: "array", items: { type: "object" }, description: "Each {bill, date YYYY-MM-DD, amount_cents, covered, shortfall_cents, as_of}." },
      accounts: { type: "array", items: { type: "object" }, description: "Each {label with no numbers, institution, kind checking|savings|card|investment|loan, balance_cents or null, as_of}." },
      note: { type: "string", description: "One optional line." } }, required: ["source"], additionalProperties: false } },
];

const json = (o, s = 200, h = {}) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store", ...CORS, ...h } });
const unauthorized = (origin, why) => new Response(JSON.stringify({ error: "invalid_token", error_description: why }), { status: 401,
  headers: { "content-type": "application/json", ...CORS, "WWW-Authenticate": `Bearer realm="HomeHub", resource_metadata="${origin}/.well-known/oauth-protected-resource"` } });

class AuthError extends Error {}
async function rpc(fn, body) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, { method: "POST", body: JSON.stringify(body),
    headers: { apikey: PUBLISHABLE, Authorization: "Bearer " + PUBLISHABLE, "content-type": "application/json" } });
  const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (e) {}
  if (!r.ok) { if (j && j.code === "28000") throw new AuthError(j.message); throw new Error((j && j.message) || t.slice(0, 300)); }
  return j;
}
const nowIso = () => new Date().toISOString();

// the guide's connection section is about curl; through the connector the tools do that part
function guideForTools(manual) {
  const m = String(manual || "");
  const a = m.indexOf("## How to connect"), b = m.indexOf("### Your mode");
  return a >= 0 && b > a ? m.slice(0, a) + "## How you are connected\n\nThrough HomeHub's connector: homehub_read reads, homehub_write changes, homehub_money keeps the money picture.\n\n" + m.slice(b) : m;
}

async function callTool(key, name, args) {
  args = args || {};
  if (name === "homehub_start") {
    const h = await rpc("agent_hello", { agent_key: key });
    const jobs = (h.playbooks || []).map((p) => p.title).join(" and ") || "Household keeper";
    const out = [
      `House: ${h.house}. You are ${h.agent}, its ${jobs}. ${h.mode === "trusted" ? "Your changes apply at once (removals still wait for a person)." : "Your changes wait for the household to accept them."}`,
      `Today: ${h.now}. Suggestions of yours still waiting: ${h.waiting}.`,
      `What the house holds now: ${Object.entries(h.counts || {}).map(([k, v]) => `${k} ${v}`).join(", ") || "nothing yet, a fresh house"}.`,
      `You may read and write: ${(h.writable || []).join(", ")}.`,
      "",
      "## Lessons the household taught its agents (these win over everything below)",
      (h.lessons || []).length ? h.lessons.map((l) => `* ${l.text}${l.about ? ` (after: ${l.about})` : ""}`).join("\n") : "None yet.",
      "",
      "## How they answered your past suggestions",
      (h.feedback || []).length ? h.feedback.map((f) => `* ${f.status}: ${f.note}${f.reason ? `. Their reason: ${f.reason}` : ""}`).join("\n") : "Nothing decided yet.",
      "",
      ...(h.playbooks || []).map((p) => p.playbook),
      "",
      guideForTools(h.manual),
    ].join("\n");
    return out;
  }
  if (name === "homehub_read") {
    const rows = await rpc("agent_read", { agent_key: key, col: String(args.collection || ""), since: args.since || null, lim: args.limit || 100 });
    return JSON.stringify(rows);
  }
  if (name === "homehub_write") {
    const writes = (Array.isArray(args.changes) ? args.changes : []).map((c) => ({ col: c.collection, id: c.id == null ? c.id : String(c.id), op: c.op, data: c.data, note: c.note }));
    return JSON.stringify(await rpc("agent_write", { agent_key: key, writes }));
  }
  if (name === "homehub_money") {
    const at = nowIso(), snapshot = { schema: 1, written_at: at };
    for (const k of ["vault", "budgets", "bills", "accounts", "note"]) if (args[k] != null) snapshot[k] = args[k];
    const res = await rpc("agent_write", { agent_key: key, writes: [{ col: "cfo", id: "snapshot", op: "set", note: "Updated the money picture",
      data: { status: "ok", source: String(args.source || ""), imported_at: at, snapshot } }] });
    return JSON.stringify(res);
  }
  throw new Error("no such tool: " + name);
}

async function handle(msg, key) {
  const id = msg.id, reply = (result) => ({ jsonrpc: "2.0", id, result }), fail = (code, message) => ({ jsonrpc: "2.0", id, error: { code, message } });
  if (id === undefined || id === null) return null; // a notification
  switch (msg.method) {
    case "initialize": {
      const want = msg.params && msg.params.protocolVersion;
      return reply({ protocolVersion: VERSIONS.includes(want) ? want : VERSIONS[0], capabilities: { tools: { listChanged: false } },
        serverInfo: { name: "homehub", title: "HomeHub", version: "0.10.0" }, instructions: INSTRUCTIONS });
    }
    case "ping": return reply({});
    case "tools/list": return reply({ tools: TOOLS });
    case "tools/call": {
      const p = msg.params || {};
      try { return reply({ content: [{ type: "text", text: await callTool(key, p.name, p.arguments) }] }); }
      catch (e) { if (e instanceof AuthError) throw e; return reply({ content: [{ type: "text", text: "HomeHub said: " + e.message }], isError: true }); }
    }
    case "resources/list": return reply({ resources: [] });
    case "prompts/list": return reply({ prompts: [] });
    default: return fail(-32601, "HomeHub does not know " + msg.method);
  }
}

export async function onRequest({ request }) {
  const origin = new URL(request.url).origin;
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (request.method !== "POST") return json({ error: "HomeHub's connector takes POST. Add this address to your agent as a custom connector." }, 405, { Allow: "POST, OPTIONS" });
  const key = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();
  if (!/^hh_ag_[0-9a-f]{48}$/.test(key)) return unauthorized(origin, "connect this agent to a HomeHub house first");
  let body; try { body = await request.json(); } catch (e) { return json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "not JSON" } }, 400); }
  try {
    const list = Array.isArray(body) ? body : [body];
    const out = (await Promise.all(list.map((m) => handle(m, key)))).filter(Boolean);
    if (!out.length) return new Response(null, { status: 202, headers: CORS });
    return json(Array.isArray(body) ? out : out[0]);
  } catch (e) {
    if (e instanceof AuthError) return unauthorized(origin, e.message);
    return json({ jsonrpc: "2.0", id: null, error: { code: -32603, message: String(e.message || e) } }, 500);
  }
}
