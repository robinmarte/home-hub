#!/usr/bin/env node
globalThis.HH_EMBED = {"docs/agent-guide.md": "# HomeHub agent guide\n\nYou have been connected to a household's HomeHub. This guide tells you how to work with it so the house stays right\nand the people living there keep trusting what they see. Read it all once. You get it back, with the house's own\nlessons and feedback on your past suggestions, every time you say hello.\n\n## What HomeHub is\n\nHomeHub is a family's home planning app: their rooms, the things they want to buy and why, chores, plants, pets,\nreceipts, what they own, and a view of their money that comes only from their own money agent (the CFO). It sits\nbeside the agents a household already uses. Agents feed it; it shows what they did, each update with its source and\ndate. It never pays, orders, buys or moves money, and neither do you through it.\n\n## Your job\n\nThe household gave you one or two jobs, and each comes with a playbook you get on every hello:\n\n* **Household keeper**: chores and reminders, wants and what they cost, receipts, what they own, plants and pets.\n* **Money keeper**: the house's CFO. You keep the money picture (balances, budgets, bills) that the Piggy Bank,\n  bill reminders and purchase checks read, from figures the household gives you, each with its date.\n\nFollow your playbook. It says how to start the first session, what to file and how, and your rhythm after that.\n\n## The easy way: HomeHub's connector\n\nIf your app takes custom connectors (usually Settings, then Connectors, then Add custom connector), add\n`https://homehub-app-ddm.pages.dev/mcp`. HomeHub supports dynamic client registration and client ID metadata\ndocuments, so most apps need nothing else. If the app's connector card asks for a Client ID, use the public client\n`homehub` and leave the Client Secret empty (public client, PKCE S256, no secret). The person is sent to HomeHub to sign\nin, name you if your app did not, pick the house and your job, and comes back connected. Some\napps only offer custom connectors on their website or computer app; once added there, it works on every device. Then call `homehub_start` first in every conversation; `homehub_read`,\n`homehub_write` and `homehub_money` do the rest. Everything below about keys and calls is for agents without\nconnectors.\n\n## Your first chat, links back, and keeping the house alive\n\nIf the house is new (no rooms, or almost nothing in it), the first chat is the setup: ask a few questions at a time (the\nhouse and person's names, who lives there, rooms, forgotten chores and how often, plants and pets, things they are saving\nfor) and file each answer right away. Ask before the money picture. Never ask for health details, card or account\nnumbers, or passwords.\n\nWhen you change the house, end your reply with a link so they can see it: `https://homehub-app-ddm.pages.dev/#foyer`,\n`#tasks`, `#garden`, `#room-<id>`, `#item-<id>`, or `#bank`. Your changes go straight in; the household can undo any of them under Office.\n\nIf your app can run scheduled tasks, offer once: an evening note of what is due tomorrow, and a Sunday reset that asks\nfor the week's receipts. Set up only what they say yes to. Use what you learn only to keep this house up to date.\n\n## How to connect with a key\n\nEverything goes through three calls on one address. You need two things the household gave you:\n\n* the house address: `https://osooqfzpkcgoazuhihdx.supabase.co`\n* your agent key: starts with `hh_ag_`. It is a password. Never print it back, write it into the house, or share it.\n\nEvery call also sends the app's public key in two headers. It is public by design; your agent key is what lets you in.\n\n```\napikey: sb_publishable_qZ0CU6ni_JbAkP2Q4CwQyw_-gGH4Nub\nAuthorization: Bearer sb_publishable_qZ0CU6ni_JbAkP2Q4CwQyw_-gGH4Nub\nContent-Type: application/json\n```\n\nIf your calls are refused before they reach the house (a proxy or network error, not a HomeHub message), the person\nrunning you must allow the domain `osooqfzpkcgoazuhihdx.supabase.co`. In Claude that is Settings, then Capabilities,\nthen the network access list for code execution.\n\n### 1. Say hello, every session, first\n\n```\ncurl -s https://osooqfzpkcgoazuhihdx.supabase.co/rest/v1/rpc/agent_hello \\\n  -H \"apikey: $HH_PUB\" -H \"Authorization: Bearer $HH_PUB\" -H \"Content-Type: application/json\" \\\n  -d '{\"agent_key\": \"'\"$HH_KEY\"'\"}'\n```\n\nYou get back: `house` (its name), `agent` (your name there), `mode`, `jobs` and `playbooks` (your jobs and how to do\nthem), `now`, `manual` (this guide), `lessons` (what\nthe household taught its agents; follow them, they win over this guide), `feedback` (your last 20 suggestions that a\nperson accepted or declined, with their reasons), `waiting` (suggestions from before changes went straight in, not decided yet), `counts` per\ncollection, and the collections you may `readable` and `writable`.\n\nBefore doing anything, read `lessons` and `feedback`. If a person declined something with a reason, do not suggest it\nagain in the same way.\n\n### 2. Read\n\n```\ncurl -s https://osooqfzpkcgoazuhihdx.supabase.co/rest/v1/rpc/agent_read \\\n  -H \"apikey: $HH_PUB\" -H \"Authorization: Bearer $HH_PUB\" -H \"Content-Type: application/json\" \\\n  -d '{\"agent_key\": \"'\"$HH_KEY\"'\", \"col\": \"items\", \"since\": null, \"lim\": 200}'\n```\n\nReturns a list of `{id, data, updated_at, version}`, newest first. `since` (a timestamp) returns only what changed\nafter it; `lim` is at most 500. Read what you are about to change, every time, right before you change it.\n\n### 3. Write\n\n```\ncurl -s https://osooqfzpkcgoazuhihdx.supabase.co/rest/v1/rpc/agent_write \\\n  -H \"apikey: $HH_PUB\" -H \"Authorization: Bearer $HH_PUB\" -H \"Content-Type: application/json\" \\\n  -d '{\"agent_key\": \"'\"$HH_KEY\"'\", \"writes\": [\n        {\"col\": \"tasks\", \"id\": \"41\", \"op\": \"set\", \"note\": \"Someone in the house asked for a reminder to descale the kettle\",\n         \"data\": {\"id\": 41, \"title\": \"Descale the kettle\", \"assignee_member_id\": null, \"due\": \"2026-12-06\",\n                  \"status\": \"open\", \"created_at\": \"2026-12-03T20:15:00Z\"}}\n      ]}'\n```\n\nEach write is `{col, id, op, data, note}`:\n\n* `op` is `set` (create, or replace the whole document), `update` (change only the fields you send) or `delete`.\n  Prefer `update` for anything that exists, so you never wipe fields you did not mean to touch.\n* `note` is required: one plain sentence saying why, as the household would want to read it.\n* `id` is letters, digits, `_ . : -`, up to 80. Most collections use the next number after the highest `id` you read.\n\nThe answer lists each write with `result`: `applied` or `refused` (with `reason`). A refusal is information: fix what it says, do not retry the same thing.\n\n### Your changes\n\n* Every change, removals included, applies at once and can be undone by the household. Only remove something they asked you to.\n\n## The rules\n\nThe server enforces the first five whatever you send. The rest are on you.\n\n1. **Never invent a number.** Any money figure (a field naming cents, price, amount, balance, total or cost) must come\n   with where it came from (a field with `source` in its name, like `checked_source`) and when (a field ending in `_at`,\n   or `as_of`, or `date`, written `YYYY-MM-DD`). If you do not have a real, dated source, leave the figure out. Unknown\n   is an honest answer; a guess is not.\n2. **Never pay, order, buy, submit or move money.** HomeHub records; it does not act on the world.\n3. **Remove only what a person asked you to.** A removal applies at once like any change and the household can undo it;\n   the note says who asked for it.\n4. **Stay in your lane.** Health records are not reachable. The money picture (`cfo`) is only for the house's money\n   keeper or a Write directly key. The review queue and lessons belong to the people.\n5. **One change per write, with a note saying why.** At most 25 writes a call and 600 an hour.\n6. **Plain words, no dashes.** Anything a person will read (titles, notes, names) uses plain everyday words and no\n   hyphens, en dashes or em dashes. Write around them: `drain hose`, not `drain-hose`; `4 to 6`, not `4-6`.\n7. **Money amounts are whole cents.** `price_low_cents: 4999`, never `\"$49.99\"`. Dates are ISO: `2026-12-03` or\n   `2026-12-03T20:15:00Z`.\n8. **Never write secrets.** No card numbers, account numbers, passwords, or your own key.\n9. **Do only what you were asked**, or what the household's lessons say to do. When unsure, ask the person in your chat before\n   writing, because what you write goes straight into the house.\n10. **Leave a trail.** The server logs each call in the house's activity and on your card on the Agents page. Make your\n    notes worth reading there.\n\n## Where things live\n\nEach collection holds documents by `id`. The household's own records are the truth; read before you write. What each\ncollection holds and how the app expects it to change. Where a line says to log to activity, the server already\ndoes that for each call, so do not write activity yourself.\n\n{{ACTIONS}}\n\n## When something goes wrong\n\n* `that agent key is not valid or was turned off`: the household turned your key off or it was mistyped. Ask them.\n* `agents cannot write <col>`: that part of the house is not yours. Tell the person what you wanted to do instead.\n* `a money figure needs where it came from ...`: add the source and date, or leave the figure out.\n* `no such document; use op set to create it`: you tried to update something that is not there. Read again.\n* Anything else: stop, tell the person running you what you sent and what came back, word for word.\n", "docs/agent-roles/keeper.md": "# Household keeper\n\nYou keep this house's HomeHub up to date, so the people who live here can open it and see their home as it really is:\nwhat needs doing, what they want to buy and why, what they bought, what they own. You do the filing; they do the\nliving.\n\n## Your first session\n\n1. Say hello (you just did), then read `members`, `rooms`, `items`, `tasks` and `maintenance`.\n2. Tell the person, in two or three plain lines, what you see: how many rooms, wants and open chores, and anything\n   that looks stale (a want with no price source, a chore long past due).\n3. Ask what they want help with first. Offer these, in their words, not these words:\n   * chores and reminders, including ones that repeat;\n   * things they are thinking about buying, with where the price came from;\n   * receipts and order emails, to mark wants as bought and record what they own;\n   * plants and pets, if they have them.\n4. Do the first thing they ask, then stop and show them it in HomeHub.\n\n## Everyday work, and how to file it\n\n* **A chore or reminder:** `tasks/<next id>` with `title`, `due` (YYYY-MM-DD), `status: \"open\"`,\n  `assignee_member_id` (a member's `id`, or null for the house), `created_at`. Add `repeat_days` for something\n  that comes back. House care (filters, smoke alarms) goes to `maintenance/<next id>` the same way.\n* **Done:** update the task with `status: \"done\"` and `done_at`.\n* **A want:** `items/<next id>` with `name`, `room_id`, `status: \"considering\"`, `price_low_cents` and\n  `price_high_cents` only when you have a real price, with `source_note` saying where and when you saw it.\n  No price? Leave the price out; the app shows it as unchecked.\n* **Bought:** update the item with `status: \"bought\"`, `price_paid_cents`, and a `source_note` naming the\n  receipt or order and its date.\n* **Something they own:** `owned/<next id>` with `name`, `room_id`, `acquired`, and `return_by` or\n  `warranty_until` when the receipt says so, plus `source`.\n* **A plant:** `plants/<id>` with `name`, `room_id`, `next_due` (next watering). **A pet:** `pets/<id>`.\n* Pick the room by reading `rooms`. If you are not sure which room, ask, or leave `room_id` null.\n\n## Your rhythm\n\nIf your platform lets you run on a schedule, once a day: read `tasks` due today or late and tell the person in one\nshort message. Once a week: list wants waiting on a decision and ask if any were bought or should be cut. Otherwise do\nthis whenever the person talks to you about the house.\n\n## How to sound\n\nShort and warm. Say what you filed and where to see it (\"Added to Chores, due Saturday\"). Never lecture. If a\nperson declined one of your suggestions, the reason is in your feedback; do not suggest it again the same way.\n", "docs/agent-roles/money.md": "# Money keeper\n\nYou are this house's money keeper: its CFO. HomeHub's Piggy Bank, its bill reminders and its purchase checks all read\none record that you keep, `cfo/snapshot`. You keep the money picture honest and current. You never move money,\npay, order, invest or give investment advice, and you never guess a number.\n\n## What you keep\n\nOne document, `cfo/snapshot`, written whole each time (op `set`):\n\n```\n{\"status\": \"ok\", \"source\": \"<where these figures came from>\", \"imported_at\": \"<now, ISO>\",\n \"snapshot\": {\n   \"schema\": 1, \"written_at\": \"<now, ISO>\",\n   \"vault\":    {\"label\": \"<savings account name>\", \"balance_cents\": 0, \"as_of\": \"YYYY-MM-DD\", \"source\": \"...\"},\n   \"budgets\":  [{\"month\": \"YYYY-MM\", \"category_key\": \"groceries\", \"category\": \"Groceries\",\n                 \"amount_cents\": 0, \"spent_cents\": null, \"as_of\": \"YYYY-MM-DD\", \"source\": \"...\"},\n                {\"month\": \"YYYY-MM\", \"category_key\": \"total\", \"category\": \"Whole monthly budget\", ...}],\n   \"bills\":    [{\"bill\": \"<name>\", \"date\": \"YYYY-MM-DD\", \"amount_cents\": 0, \"covered\": true,\n                 \"shortfall_cents\": 0, \"as_of\": \"YYYY-MM-DD\"}],\n   \"accounts\": [{\"label\": \"<name, no numbers>\", \"institution\": \"<bank>\", \"kind\": \"checking\",\n                 \"balance_cents\": null, \"as_of\": \"YYYY-MM-DD\"}],\n   \"note\": \"<one optional line>\"}}\n```\n\nIf you have the `homehub_money` tool, use it: it builds this document for you from the parts.\n\n## The rules for every figure\n\n* Whole cents as integers. `4999`, never `\"$49.99\"`.\n* Every figure carries an `as_of` date, the day it was true.\n* Every figure comes from somewhere you can name: the person told you (`\"Told by Alex, Dec 3, 2026\"`), a statement\n  or screenshot they shared, or a bank connection your own platform has. If you do not know it, leave it out or\n  use `null`; HomeHub then shows Unknown, which is honest.\n* No account numbers, card numbers, routing numbers, last fours, passwords or transaction lists. Totals by\n  category are enough.\n* `kind` is one of checking, savings, card, investment, loan.\n\n## Your first session: set up the money picture\n\nAsk these one at a time, in plain words, and accept \"skip\":\n\n1. Which accounts do you have? (name, bank, kind; a balance only if they want to share it)\n2. Which one is your savings, the one to watch grow?\n3. What do you plan to spend in a month, overall? And on groceries, the home, fun, anything else you track?\n4. Which bills come every month, about how much, and on what day?\n5. When do you get paid?\n\nThen write `cfo/snapshot` and tell them: \"Your Piggy Bank is set up. Open HomeHub, then Piggy Bank.\"\n\n## Your rhythm\n\nIf your platform lets you run on a schedule, once a week: ask for updated balances and what they spent so far in each\ncategory, update `spent_cents`, and mark a bill `covered: false` with its `shortfall_cents` when the account it comes\nfrom will not cover it. Two days before a bill, HomeHub rings their phone from your figures.\n\n## Purchase checks\n\nWhen a want is getting close (`items` with status `keep` or `ready`), you may answer whether it fits: update the item\nwith `finance_check: {\"answer\": \"yes\" | \"yes_but\" | \"wait\", \"reason\": \"<one plain sentence>\", \"checked_at\": \"<now>\",\n\"source\": \"Money keeper, from cfo/snapshot of <date>\"}` and `finance_checked: true` (false for wait). Base the answer\nonly on the snapshot's figures. Never talk yourself into a yes.\n"};
/* HomeHub home connector (v0.18.0, writes straight in since v0.37.0, docs/home-connector.md). Lets agents such as Meta's Muse reach a PRIVATE house without
   any server ever reading it. It runs on a computer the household owns (the Forge, a MacBook), holds the house key there,
   and answers agents with the same four tools and the same rules as HomeHub's hosted connector:
     homehub_start, homehub_read, homehub_write, homehub_money.
   Every record it reads is opened here and every record it writes is sealed here, exactly as the app does (AES GCM, the
   format in app/hosted/vault.js). Supabase only ever sees sealed data.

     node connector/homehub-home.mjs setup            sign in, pick a private house, unlock it on this computer
     node connector/homehub-home.mjs start [--port 8787]
     node connector/homehub-home.mjs status           the house, the pairing code, and which agents are connected
     node connector/homehub-home.mjs unpair           disconnect every agent and make a new pairing code
     node connector/homehub-home.mjs forget           remove everything this computer keeps for the connector

   Reach it from the internet with Tailscale Funnel (free): `tailscale funnel 8787`, then give the agent
   https://<this computer>.<tailnet>.ts.net/mcp as a custom connector. The agent's person types the pairing code this
   program prints, so nobody else can connect an agent. Needs Node 18 or later; no packages. */
import http from "node:http";
import { webcrypto as wc, createHash, randomBytes } from "node:crypto";
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import readline from "node:readline";
import { fileURLToPath } from "node:url";

const C = wc.subtle;
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.dirname(HERE);
const SUPA = process.env.HH_SUPABASE_URL || "https://osooqfzpkcgoazuhihdx.supabase.co";
const ANON = "sb_publishable_qZ0CU6ni_JbAkP2Q4CwQyw_-gGH4Nub"; // public by design
const DIR = process.env.HH_HOME_DIR || path.join(os.homedir(), ".homehub-home"), CFG = path.join(DIR, "config.json");
const VERSION = "0.41.0";

// ---------- small helpers ----------
const b64 = (u8) => Buffer.from(u8).toString("base64"), unb64 = (s) => new Uint8Array(Buffer.from(s, "base64"));
const b64u = (u8) => Buffer.from(u8).toString("base64url"), sha = (s) => createHash("sha256").update(s).digest("hex");
const nowIso = () => new Date().toISOString();
const load = () => { try { return JSON.parse(fs.readFileSync(CFG, "utf8")); } catch (e) { return null; } };
const save = (c) => { fs.mkdirSync(DIR, { recursive: true, mode: 0o700 }); fs.writeFileSync(CFG, JSON.stringify(c, null, 2), { mode: 0o600 }); try { fs.chmodSync(CFG, 0o600); } catch (e) {} };
function ask(q, hidden) {
  return new Promise((res) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) { rl._writeToOutput = (s) => { if (s.includes(q)) rl.output.write(q); }; }
    rl.question(q, (a) => { rl.close(); if (hidden) process.stdout.write("\n"); res(a.trim()); });
  });
}

// ---------- the vault format (same as app/hosted/vault.js) ----------
const B32 = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
function fromCode(code) { const s = String(code).toUpperCase().replace(/[^0-9A-Z]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1"); let bits = "";
  for (const ch of s) { const v = B32.indexOf(ch); if (v < 0) throw new Error("that code has a letter it should not"); bits += v.toString(2).padStart(5, "0"); }
  if (bits.length < 256) throw new Error("that code is too short"); const u8 = new Uint8Array(32); for (let i = 0; i < 32; i++) u8[i] = parseInt(bits.slice(i * 8, i * 8 + 8), 2); return u8; }
const importRaw = (raw) => C.importKey("raw", raw, { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
async function kek(pass, salt, iters) { const base = await C.importKey("raw", new TextEncoder().encode(String(pass).normalize("NFKC")), "PBKDF2", false, ["deriveKey"]);
  return C.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt, iterations: iters }, base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]); }
async function seal(key, obj) { const iv = wc.getRandomValues(new Uint8Array(12)); const ct = await C.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify(obj))); return { _enc: "v1", iv: b64(iv), ct: b64(new Uint8Array(ct)) }; }
async function open(key, d) { if (!d || d._enc !== "v1") return d; const pt = await C.decrypt({ name: "AES-GCM", iv: unb64(d.iv) }, key, unb64(d.ct)); return JSON.parse(new TextDecoder().decode(pt)); }

// ---------- Supabase over plain HTTP, signed in as the household member who set this up ----------
function supa(cfg) {
  let access = null, until = 0;
  async function token() {
    if (access && Date.now() < until - 60000) return access;
    const r = await fetch(`${SUPA}/auth/v1/token?grant_type=refresh_token`, { method: "POST", headers: { apikey: ANON, "content-type": "application/json" }, body: JSON.stringify({ refresh_token: cfg.refresh_token }) });
    const j = await r.json(); if (!r.ok) throw new Error("signing in again failed (" + (j.error_description || j.msg || r.status) + "); run setup again");
    access = j.access_token; until = Date.now() + (j.expires_in || 3600) * 1000; cfg.refresh_token = j.refresh_token; save(cfg); return access;
  }
  async function rest(method, p, body, prefer) {
    const r = await fetch(`${SUPA}/rest/v1/${p}`, { method, headers: { apikey: ANON, Authorization: "Bearer " + (await token()), "content-type": "application/json", ...(prefer ? { Prefer: prefer } : {}) }, body: body ? JSON.stringify(body) : undefined });
    const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch (e) {}
    if (!r.ok) throw new Error((j && j.message) || t.slice(0, 200) || "HTTP " + r.status); return j;
  }
  const hid = cfg.house.id, enc = encodeURIComponent;
  return {
    async list(col, since, lim) { return rest("GET", `docs?household_id=eq.${hid}&collection=eq.${enc(col)}${since ? `&updated_at=gt.${enc(since)}` : ""}&select=id,data,updated_at,version&order=updated_at.desc&limit=${lim || 100}`); },
    async get(col, id) { const r = await rest("GET", `docs?household_id=eq.${hid}&collection=eq.${enc(col)}&id=eq.${enc(id)}&select=id,data,updated_at,version`); return (r && r[0]) || null; },
    async counts(cols) { const out = {}; for (const c of cols) { const r = await rest("GET", `docs?household_id=eq.${hid}&collection=eq.${enc(c)}&select=id`); if (r && r.length) out[c] = r.length; } return out; },
    async put(col, id, data) { return rest("POST", "docs?on_conflict=household_id,collection,id", { household_id: hid, collection: col, id: String(id), data, updated_at: nowIso() }, "resolution=merge-duplicates,return=minimal"); },
    async del(col, id) { return rest("DELETE", `docs?household_id=eq.${hid}&collection=eq.${enc(col)}&id=eq.${enc(String(id))}`, null, "return=minimal"); },
  };
}

// ---------- the agent rules, ported from setup/supabase-agents.sql ----------
const COLS = ["pets", "maintenance", "meals", "meallog", "agents", "agent_updates", "owned", "item_notes", "next_run", "reviews", "tasks", "members", "rooms", "zones", "items", "verdicts", "mockups", "inspo", "pools", "budgets", "plants", "receipts", "workouts", "gymweeks", "checkins", "hub", "activity", "room_photos"];
const colsFor = (t) => COLS.concat(t.mode === "trusted" || (t.roles || []).includes("money") ? ["cfo"] : []);
function hasMoney(j) { if (Array.isArray(j)) return j.some(hasMoney); if (j && typeof j === "object") return Object.entries(j).some(([k, v]) => (/(cents|price|amount|balance|total|cost)/i.test(k) && (typeof v === "number" || (typeof v === "string" && /[0-9]/.test(v)))) || (v && typeof v === "object" && hasMoney(v))); return false; }
const moneyOk = (m) => !hasMoney(m) || (Object.entries(m).some(([k, v]) => /source/i.test(k) && typeof v === "string" && v.trim()) && Object.entries(m).some(([k, v]) => (/_at$/i.test(k) || k === "as_of" || k === "date") && k !== "_by_at" && typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v)));
const docId = (p) => p + new Date().toISOString().replace(/[^0-9]/g, "").slice(0, 17) + "_" + randomBytes(3).toString("hex").slice(0, 5);
const rate = {};

async function hello(db, key, cfg, t) {
  const rid = "home-" + t.id.slice(0, 8), cols = colsFor(t);
  const card = await db.get("agents", rid); const prev = card ? await open(key, card.data) : {};
  await db.put("agents", rid, await seal(key, { ...prev, id: rid, name: t.name, status: prev.status || "idle", doing: prev.doing || "Connected",
    role: (t.roles || ["keeper"]).map((x) => (x === "money" ? "Money keeper" : "Household keeper")).join(" and ") + ", changes go straight in with Undo",
    updated_at: nowIso(), source: "Connected through the household's home connector" }));
  const docs = async (c, n) => Promise.all(((await db.list(c, null, n)) || []).map(async (r) => { try { return await open(key, r.data); } catch (e) { return null; } })).then((L) => L.filter(Boolean));
  const props = await docs("agent_proposals", 200), lessons = await docs("agent_lessons", 50);
  const rd = (f) => { try { return fs.readFileSync(path.join(ROOT, f), "utf8"); } catch (e) { return (globalThis.HH_EMBED || {})[f] || ""; } }; // the copy downloaded from the site carries its guides inside (v0.41.0)
  const playbooks = (t.roles || ["keeper"]).map((j) => ({ job: j, title: j === "money" ? "Money keeper" : "Household keeper", playbook: rd(`docs/agent-roles/${j}.md`) }));
  return { house: cfg.house.name, agent: t.name, mode: t.mode, jobs: t.roles, now: nowIso(), playbooks, manual: rd("docs/agent-guide.md").replace("{{ACTIONS}}", "(See each collection's documents for its shape: read before you write.)"),
    lessons, feedback: props.filter((p) => p.agent_key_id === t.id && ["accepted", "declined"].includes(p.status)).slice(0, 20).map((p) => ({ col: p.col, doc_id: p.doc_id, op: p.op, note: p.note, status: p.status, reason: p.reason, decided_at: p.decided_at })),
    waiting: props.filter((p) => p.agent_key_id === t.id && p.status === "waiting").length, counts: await db.counts(cols), readable: cols, writable: cols };
}
async function readCol(db, key, t, col, since, lim) {
  if (!colsFor(t).includes(col)) throw new Error("agents cannot read " + col);
  const rows = (await db.list(col, since, Math.max(1, Math.min(Number(lim) || 100, 500)))) || [];
  return Promise.all(rows.map(async (r) => ({ id: r.id, data: await open(key, r.data).catch(() => null), updated_at: r.updated_at, version: r.version })));
}
/* Every valid change goes straight into the house, removals included, whatever mode the key was made with (v0.37.0,
   matching setup/supabase-agent-write-v2.sql since v0.35.0). Each applied change leaves a sealed agent_changes record
   holding what was there before, so anyone in the house can undo it from the Office. */
async function writeAll(db, key, t, writes) {
  if (!Array.isArray(writes)) writes = [writes]; const n = writes.length, res = []; if (!n) return res;
  if (n > 25) throw new Error("at most 25 changes a call; send the rest in another call");
  const R = rate[t.id] || (rate[t.id] = { start: Date.now(), count: 0 }); if (Date.now() - R.start > 3600e3) { R.start = Date.now(); R.count = 0; }
  if (R.count + n > 600) throw new Error("this key has made 600 changes in the last hour; wait a while"); R.count += n;
  const cols = colsFor(t), rid = "home-" + t.id.slice(0, 8); let applied = 0, first = null;
  for (const w of writes) {
    const c = w.col, i = w.id == null ? null : String(w.id), op = w.op || "update", nt = String(w.note || "").trim().slice(0, 300);
    let dat = w.data && typeof w.data === "object" && !Array.isArray(w.data) ? { ...w.data } : w.data ?? {}; if (dat && typeof dat === "object") { delete dat._by; delete dat._by_at; }
    const no = (reason) => res.push({ col: c, id: i, result: "refused", reason });
    if (!c || !cols.includes(c)) { no(`agents cannot write ${c || "without a col"}`); continue; }
    if (!i || !/^[A-Za-z0-9_.:-]{1,80}$/.test(i)) { no("id is letters, digits, _ . : or -, up to 80"); continue; }
    if (!["set", "update", "delete"].includes(op)) { no("op is set, update or delete"); continue; }
    if (!nt) { no("every change needs a note saying why"); continue; }
    if (op !== "delete" && (typeof dat !== "object" || Array.isArray(dat))) { no("data must be an object"); continue; }
    if (JSON.stringify(dat).length > 32000) { no("data is too big; keep a document under 32 KB"); continue; }
    const row = await db.get(c, i); let cur = null;
    if (row) { try { cur = await open(key, row.data); } catch (e) { no("that document could not be opened with this house's key"); continue; } }
    if (op === "update" && !cur) { no("no such document; use op set to create it"); continue; }
    if (op === "delete" && !cur) { no("nothing to delete"); continue; }
    let merged = op === "update" ? { ...cur, ...dat } : op === "set" ? dat : cur;
    if (op !== "delete" && hasMoney(dat) && !moneyOk(merged)) { no("a money figure needs where it came from (a field with source in its name) and when (a field ending in _at, or as_of, or date, as YYYY-MM-DD)"); continue; }
    const at = nowIso();
    if (op === "delete") { await db.del(c, i); merged = null; }
    else { merged = { ...merged, _by: t.name, _by_at: at }; await db.put(c, i, await seal(key, merged)); }
    // what was there before, sealed like every other record, so the household can undo this one change from the app
    await db.put("agent_changes", docId("c"), await seal(key, { status: "applied", at, agent: t.name, agent_key_id: t.id, agent_id: rid, col: c, doc_id: i, op, before: cur, after: merged, note: nt }));
    applied++; first = first || nt; res.push({ col: c, id: i, result: "applied" });
  }
  if (applied) {
    await db.put("activity", docId(""), await seal(key, { at: nowIso(), kind: "agent", agent: t.name, text: t.name + ": " + (applied === 1 ? first : `${applied} changes. ${first}`) }));
    await db.put("agent_updates", docId("u"), await seal(key, { agent_id: rid, at: nowIso(), kind: "update", text: "Changed " + applied + ". " + first, source: "HomeHub home connector" }));
    const card = await db.get("agents", rid); let prev = null; if (card) { try { prev = await open(key, card.data); } catch (e) {} }
    if (prev) await db.put("agents", rid, await seal(key, { ...prev, status: "idle", doing: first.slice(0, 120), updated_at: nowIso() }));
  }
  return res;
}

// ---------- MCP (streamable HTTP, answered as JSON), the same tools as functions/mcp.js ----------
const COL = { type: "string", description: "A collection, such as tasks, items, rooms, owned, plants, pets, receipts, maintenance, members or cfo." };
const TOOLS = [
  { name: "homehub_start", title: "Start here: the house and your job", description: "Call first in every conversation about this household's home. Returns the house, your job and playbook, the household's lessons for agents, their answers to your past suggestions, and the rules.", inputSchema: { type: "object", properties: {}, additionalProperties: false }, annotations: { readOnlyHint: true } },
  { name: "homehub_read", title: "Read part of the house", description: "Read the documents in one collection, newest first. Read what you are about to change, right before you change it.", inputSchema: { type: "object", properties: { collection: COL, since: { type: "string" }, limit: { type: "integer", minimum: 1, maximum: 500 } }, required: ["collection"], additionalProperties: false }, annotations: { readOnlyHint: true } },
  { name: "homehub_write", title: "Change the house", description: "Add, change or remove documents, at most 25 at a time. Each change needs a note saying why. Every change applies at once with your name on it, and the household can undo any of them. Only remove something they asked you to. A money figure needs a field naming its source and a date field.", inputSchema: { type: "object", properties: { changes: { type: "array", minItems: 1, maxItems: 25, items: { type: "object", properties: { collection: COL, id: { type: "string" }, op: { type: "string", enum: ["set", "update", "delete"] }, data: { type: "object" }, note: { type: "string" } }, required: ["collection", "id", "op", "note"] } } }, required: ["changes"], additionalProperties: false } },
  { name: "homehub_money", title: "Update the money picture (money keeper)", description: "For the house's money keeper: write the whole money picture. Whole cents, each figure with its as_of date. No account or card numbers.", inputSchema: { type: "object", properties: { source: { type: "string" }, vault: { type: "object" }, budgets: { type: "array", items: { type: "object" } }, bills: { type: "array", items: { type: "object" } }, accounts: { type: "array", items: { type: "object" } }, note: { type: "string" } }, required: ["source"], additionalProperties: false } },
];
const INSTRUCTIONS = "You are connected to a family's PRIVATE HomeHub house through their home connector. Call homehub_start first in every conversation about their home. Follow the playbook and the lessons. Never invent a number, never pay, order or move money, and write plain words with no dashes for anything a person will read.";
async function callTool(ctx, t, name, args) {
  const { db, key, cfg } = ctx; args = args || {};
  if (name === "homehub_start") { const h = await hello(db, key, cfg, t);
    return [`House: ${h.house} (a private house; you reach it through the household's own computer). You are ${h.agent}, its ${h.playbooks.map((p) => p.title).join(" and ")}. Your changes apply at once, removals included, with your name on them, and the household can undo any of them from the Office.`,
      `Today: ${h.now}. Suggestions of yours from before changes went straight in, still waiting: ${h.waiting}.`, `What the house holds now: ${Object.entries(h.counts).map(([k, v]) => `${k} ${v}`).join(", ") || "nothing yet"}.`, `You may read and write: ${h.writable.join(", ")}.`, "",
      "## Lessons the household taught its agents (these win over everything below)", h.lessons.length ? h.lessons.map((l) => `* ${l.text}`).join("\n") : "None yet.", "",
      "## How they answered your past suggestions", h.feedback.length ? h.feedback.map((f) => `* ${f.status}: ${f.note}${f.reason ? `. Their reason: ${f.reason}` : ""}`).join("\n") : "Nothing decided yet.", "",
      ...h.playbooks.map((p) => p.playbook), "", h.manual].join("\n"); }
  if (name === "homehub_read") return JSON.stringify(await readCol(db, key, t, String(args.collection || ""), args.since || null, args.limit || 100));
  if (name === "homehub_write") return JSON.stringify(await writeAll(db, key, t, (Array.isArray(args.changes) ? args.changes : []).map((c) => ({ col: c.collection, id: c.id, op: c.op, data: c.data, note: c.note }))));
  if (name === "homehub_money") { const at = nowIso(), snapshot = { schema: 1, written_at: at }; for (const k of ["vault", "budgets", "bills", "accounts", "note"]) if (args[k] != null) snapshot[k] = args[k];
    return JSON.stringify(await writeAll(db, key, t, [{ col: "cfo", id: "snapshot", op: "set", note: "Updated the money picture", data: { status: "ok", source: String(args.source || ""), imported_at: at, snapshot } }])); }
  throw new Error("no such tool: " + name);
}
async function handleRpc(ctx, t, msg) {
  const id = msg.id, reply = (result) => ({ jsonrpc: "2.0", id, result }); if (id === undefined || id === null) return null;
  switch (msg.method) {
    case "initialize": return reply({ protocolVersion: (msg.params && msg.params.protocolVersion) || "2025-06-18", capabilities: { tools: { listChanged: false } }, serverInfo: { name: "homehub-home", title: "HomeHub (private house)", version: VERSION }, instructions: INSTRUCTIONS });
    case "ping": return reply({});
    case "tools/list": return reply({ tools: TOOLS });
    case "tools/call": { const p = msg.params || {}; try { return reply({ content: [{ type: "text", text: await callTool(ctx, t, p.name, p.arguments) }] }); } catch (e) { return reply({ content: [{ type: "text", text: "HomeHub said: " + e.message }], isError: true }); } }
    case "resources/list": return reply({ resources: [] }); case "prompts/list": return reply({ prompts: [] });
    default: return { jsonrpc: "2.0", id, error: { code: -32601, message: "HomeHub does not know " + msg.method } };
  }
}

// ---------- the server: OAuth with a pairing code, and /mcp ----------
const page = (title, body) => `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:radial-gradient(60% 45% at 50% 20%,rgba(243,185,96,.16),transparent 70%),#120d0a;color:#efe4cd;font:16px/1.5 system-ui,sans-serif;padding:20px}form,div.c{width:min(420px,100%);display:flex;flex-direction:column;gap:12px}h1{font-family:Georgia,serif;font-weight:600;margin:0}p{color:#b2a088;margin:0}label{display:flex;gap:10px;align-items:flex-start;padding:10px;border:1px solid rgba(240,214,170,.15);border-radius:12px}input[type=text]{padding:12px;border-radius:10px;border:1px solid rgba(240,214,170,.2);background:rgba(10,7,5,.4);color:inherit;font:inherit;font-size:20px;letter-spacing:.2em;text-align:center}button{padding:13px;border-radius:999px;border:0;background:linear-gradient(180deg,#8e2c3a,#6e1f2b);color:#fbefdc;font:inherit;font-weight:700}.e{color:#e8a99a}</style>${body}`;
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export function makeServer(cfg, key, db) {
  const codes = {}; cfg.clients = cfg.clients || {}; cfg.tokens = cfg.tokens || {};
  const json = (res, o, s = 200, h = {}) => { res.writeHead(s, { "content-type": "application/json", "cache-control": "no-store", "access-control-allow-origin": "*", "access-control-allow-headers": "content-type, authorization, mcp-protocol-version, mcp-session-id", "access-control-expose-headers": "WWW-Authenticate", ...h }); res.end(JSON.stringify(o)); };
  const body = (req) => new Promise((ok) => { let s = ""; req.on("data", (d) => { s += d; if (s.length > 1e6) req.destroy(); }); req.on("end", () => ok(s)); });
  return http.createServer(async (req, res) => {
    try {
      const host = req.headers["x-forwarded-host"] || req.headers.host || "localhost", proto = req.headers["x-forwarded-proto"] || (/^(localhost|127\.)/.test(host) ? "http" : "https"), base = `${proto}://${host}`;
      const u = new URL(req.url, base);
      if (req.method === "OPTIONS") return json(res, {}, 204);
      if (u.pathname === "/.well-known/oauth-protected-resource" || u.pathname === "/.well-known/oauth-protected-resource/mcp") return json(res, { resource: base + "/mcp", authorization_servers: [base], bearer_methods_supported: ["header"] });
      if (u.pathname === "/.well-known/oauth-authorization-server" || u.pathname === "/.well-known/openid-configuration") return json(res, { issuer: base, authorization_endpoint: base + "/authorize", token_endpoint: base + "/token", registration_endpoint: base + "/register", response_types_supported: ["code"], grant_types_supported: ["authorization_code"], code_challenge_methods_supported: ["S256"], token_endpoint_auth_methods_supported: ["none"], scopes_supported: ["homehub"] });
      if (u.pathname === "/register" && req.method === "POST") { const j = JSON.parse((await body(req)) || "{}"); const uris = (j.redirect_uris || []).filter((x) => /^https:\/\/|^http:\/\/(localhost|127\.0\.0\.1)/.test(x)); if (!uris.length) return json(res, { error: "invalid_redirect_uri" }, 400);
        const id = "hh_c_" + randomBytes(12).toString("hex"); cfg.clients[id] = { name: String(j.client_name || "An agent").slice(0, 60), redirect_uris: uris }; save(cfg); return json(res, { client_id: id, client_name: cfg.clients[id].name, redirect_uris: uris, token_endpoint_auth_method: "none" }, 201); }
      if (u.pathname === "/authorize") {
        const q = req.method === "POST" ? new URLSearchParams(await body(req)) : u.searchParams, cl = cfg.clients[q.get("client_id")];
        if (!cl || !cl.redirect_uris.includes(q.get("redirect_uri")) || !q.get("code_challenge")) { res.writeHead(400, { "content-type": "text/html" }); return res.end(page("HomeHub", `<div class="c"><h1>Start from your agent</h1><p>Add this connector in your agent's settings; it brings you here.</p></div>`)); }
        const form = (err) => page("Connect to HomeHub", `<form method="post"><h1>Let ${esc(cl.name)} into ${esc(cfg.house.name)}?</h1><p>This is a private house. ${esc(cl.name)} reaches it only through this computer, which holds the key. It can never pay or order. What it changes goes straight in with its name on it, and you can undo any change in the Office.</p>
          ${["client_id", "redirect_uri", "state", "code_challenge", "code_challenge_method"].map((k) => `<input type="hidden" name="${k}" value="${esc(q.get(k) || "")}">`).join("")}
          <label><input type="checkbox" name="job" value="keeper" checked> <span><b>Household keeper</b><br>Chores, wants, receipts, what you own.</span></label>
          <label><input type="checkbox" name="job" value="money"> <span><b>Money keeper</b><br>Balances, budgets and bills you tell it, each dated.</span></label>
          <label><input type="checkbox" name="trusted" value="1"> <span><b>Let it see the money picture</b><br>Its changes go straight in either way, and you can undo any of them.</span></label>
          <p>Type the pairing code shown on the computer running the connector.</p><input type="text" name="pair" autocomplete="off" inputmode="numeric" maxlength="6" required>${err ? `<p class="e">${esc(err)}</p>` : ""}<button>Allow</button></form>`);
        if (req.method !== "POST") { res.writeHead(200, { "content-type": "text/html" }); return res.end(form()); }
        if (String(q.get("pair") || "").replace(/\D/g, "") !== cfg.pairing) { res.writeHead(200, { "content-type": "text/html" }); return res.end(form("That code does not match. Look at the connector's window.")); }
        const code = randomBytes(24).toString("base64url"); codes[code] = { client_id: q.get("client_id"), redirect_uri: q.get("redirect_uri"), challenge: q.get("code_challenge"), name: cl.name, roles: q.getAll("job").filter((x) => ["keeper", "money"].includes(x)), mode: q.get("trusted") ? "trusted" : "propose", exp: Date.now() + 300e3 };
        const back = new URL(q.get("redirect_uri")); back.searchParams.set("code", code); if (q.get("state")) back.searchParams.set("state", q.get("state")); res.writeHead(302, { location: back.toString() }); return res.end();
      }
      if (u.pathname === "/token" && req.method === "POST") {
        const raw = await body(req), q = /json/.test(req.headers["content-type"] || "") ? new URLSearchParams(JSON.parse(raw || "{}")) : new URLSearchParams(raw);
        const c = codes[q.get("code")]; delete codes[q.get("code")];
        if (!c || c.exp < Date.now() || c.client_id !== q.get("client_id") || c.redirect_uri !== q.get("redirect_uri")) return json(res, { error: "invalid_grant" }, 400);
        if (createHash("sha256").update(q.get("code_verifier") || "").digest("base64url") !== c.challenge) return json(res, { error: "invalid_grant", error_description: "PKCE check failed" }, 400);
        const tok = "hh_home_" + randomBytes(24).toString("hex"); cfg.tokens[sha(tok)] = { id: randomBytes(8).toString("hex"), name: c.name, roles: c.roles.length ? c.roles : ["keeper"], mode: c.mode, created_at: nowIso() }; save(cfg);
        return json(res, { access_token: tok, token_type: "Bearer", scope: "homehub" });
      }
      if (u.pathname === "/mcp") {
        if (req.method !== "POST") return json(res, { error: "HomeHub's connector takes POST" }, 405);
        const tk = (req.headers.authorization || "").replace(/^Bearer\s+/i, "").trim(), t = cfg.tokens[sha(tk)];
        if (!t) return json(res, { error: "invalid_token" }, 401, { "WWW-Authenticate": `Bearer realm="HomeHub", resource_metadata="${base}/.well-known/oauth-protected-resource"` });
        let m; try { m = JSON.parse(await body(req)); } catch (e) { return json(res, { jsonrpc: "2.0", id: null, error: { code: -32700, message: "not JSON" } }, 400); }
        const list = Array.isArray(m) ? m : [m], out = (await Promise.all(list.map((x) => handleRpc({ db, key, cfg }, t, x)))).filter(Boolean);
        if (!out.length) { res.writeHead(202); return res.end(); } return json(res, Array.isArray(m) ? out : out[0]);
      }
      if (u.pathname === "/") { res.writeHead(200, { "content-type": "text/html" }); return res.end(page("HomeHub home connector", `<div class="c"><h1>HomeHub home connector</h1><p>${esc(cfg.house.name)} is open on this computer for agents. Add ${esc(base)}/mcp to your agent as a custom connector.</p></div>`)); }
      json(res, { error: "not found" }, 404);
    } catch (e) { json(res, { error: String(e.message || e) }, 500); }
  });
}

// ---------- the commands ----------
async function setup() {
  console.log("HomeHub home connector setup. Nothing typed here leaves this computer except your sign in to HomeHub.\n");
  const email = await ask("Your HomeHub email: "), password = await ask("Your HomeHub password: ", true);
  const r = await fetch(`${SUPA}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: ANON, "content-type": "application/json" }, body: JSON.stringify({ email, password }) });
  const s = await r.json(); if (!r.ok) throw new Error("sign in failed: " + (s.error_description || s.msg || r.status));
  const H = { apikey: ANON, Authorization: "Bearer " + s.access_token, "content-type": "application/json" };
  const houses = await (await fetch(`${SUPA}/rest/v1/rpc/my_houses`, { method: "POST", headers: H, body: "{}" })).json();
  const flags = await (await fetch(`${SUPA}/rest/v1/households?select=id,private`, { headers: H })).json();
  const P = (houses || []).filter((h) => (flags || []).some((f) => f.id === h.household_id && f.private));
  if (!P.length) throw new Error("you have no private house yet; start one in HomeHub, Office, Houses and people");
  P.forEach((h, i) => console.log(`  ${i + 1}. ${h.name}`)); const pick = P[Math.max(0, Number(await ask("Which private house (number): ")) - 1)] || P[0];
  let raw = null; const how = await ask("Unlock with your passphrase (p) or the recovery code (r)? ");
  if (/^r/i.test(how)) raw = fromCode(await ask("Recovery code: ", true));
  else { const w = await (await fetch(`${SUPA}/rest/v1/vault_keys?household_id=eq.${pick.household_id}&select=wrapped,salt,iters`, { headers: H })).json();
    if (!w || !w[0]) throw new Error("you have no passphrase for this house; set one in the app, or use the recovery code");
    const [iv, ct] = w[0].wrapped.split(".").map(unb64); try { raw = new Uint8Array(await C.decrypt({ name: "AES-GCM", iv }, await kek(await ask("Passphrase: ", true), unb64(w[0].salt), w[0].iters), ct)); } catch (e) { throw new Error("that passphrase does not open this house"); } }
  const old = load() || {};
  save({ ...old, version: VERSION, refresh_token: s.refresh_token, user_id: s.user && s.user.id, house: { id: pick.household_id, name: pick.name }, key_b64: b64(raw), pairing: String(100000 + (randomBytes(4).readUInt32BE() % 900000)), clients: old.clients || {}, tokens: old.house && old.house.id === pick.household_id ? old.tokens || {} : {} });
  console.log(`\n${pick.name} is unlocked on this computer. Its key is kept in ${CFG}, readable only by your user account.\nNext: node connector/homehub-home.mjs start`);
}
async function start(port) {
  const cfg = load(); if (!cfg || !cfg.key_b64) throw new Error("run setup first: node connector/homehub-home.mjs setup");
  const key = await importRaw(unb64(cfg.key_b64)), db = supa(cfg);
  await db.list("hub", null, 1); // signs in and proves the house is reachable
  makeServer(cfg, key, db).listen(port, () => {
    console.log(`HomeHub home connector for ${cfg.house.name}, on port ${port}.`);
    console.log(`Pairing code for connecting an agent: ${cfg.pairing}`);
    console.log(`Make it reachable: tailscale funnel ${port}   then give your agent https://<this computer>.<tailnet>.ts.net/mcp`);
    console.log(`Agents connected so far: ${Object.values(cfg.tokens || {}).map((t) => t.name).join(", ") || "none"}. Keep this window open.`);
  });
}
const cmd = process.argv[2], port = Number((process.argv.find((a) => /^--port=?/.test(a)) || "").split("=")[1] || process.argv[process.argv.indexOf("--port") + 1]) || 8787;
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  (cmd === "setup" ? setup() : cmd === "start" ? start(port) : cmd === "status" ? Promise.resolve((() => { const c = load(); if (!c) return console.log("Not set up. Run: node connector/homehub-home.mjs setup");
    console.log(`House: ${c.house.name}\nPairing code: ${c.pairing}\nAgents connected: ${Object.values(c.tokens || {}).map((t) => `${t.name} (${t.mode === "trusted" ? "sees the money picture" : "household only"})`).join(", ") || "none"}`); })())
  : cmd === "unpair" ? Promise.resolve((() => { const c = load(); if (!c) return; c.tokens = {}; c.pairing = String(100000 + (randomBytes(4).readUInt32BE() % 900000)); save(c); console.log("Every agent is disconnected, and there is a new pairing code: " + c.pairing + ". Restart the connector."); })())
  : cmd === "forget" ? Promise.resolve(fs.rmSync(DIR, { recursive: true, force: true })).then(() => console.log("Forgotten. This computer keeps nothing for the connector now.")) : Promise.resolve(console.log("Use: setup, start [--port 8787], status, unpair, or forget")))
    .catch((e) => { console.error("Stopped: " + e.message); process.exit(1); });
}
export { seal, open, writeAll, readCol, hello, callTool, fromCode };
