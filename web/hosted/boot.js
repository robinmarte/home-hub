/* HomeHub hosted boot (docs/hosting-plan.md). Runs before the app. It signs the person in with an emailed link
   (Supabase Auth), finds or starts their household, then hands the app the same window.claude interface it has inside
   claude.ai, backed by the household's rows. Until sign in finishes, window.claude.use waits, so the app simply shows
   "Opening the house". Config comes from window.HOMEHUB_SUPABASE = {url, anonKey}; the anon key is public by design,
   and row level security keeps each household's rows to its own members. */
(function () {
  // v0.54.0: was this device already signed in before this open? The "what's new" note is only for people who were.
  try { window.HOMEHUB_RETURNING = !!localStorage.getItem("hh-houses-cache"); } catch (x) {}
  const cfg = window.HOMEHUB_SUPABASE || {};
  let release; const ready = new Promise((r) => (release = r));
  window.claude = { use: async (k) => (await ready).use(k) };
  if (!cfg.url || !cfg.anonKey || !window.supabase) { console.warn("HomeHub hosted: no Supabase config"); return; }
  const sb = window.supabase.createClient(cfg.url, cfg.anonKey, { auth: { persistSession: true, detectSessionInUrl: true, experimental: { passkey: true } } });
  window.HOMEHUB_SB = sb;
  // v0.48.0: a password reset link lands here signed in; ask for the new password before opening the house
  let recovering = /type=recovery/.test(location.hash || "") || /type=recovery/.test(location.search || "");
  sb.auth.onAuthStateChange((ev) => { if (ev === "PASSWORD_RECOVERY") recovering = true; });
  const css = `.hh-gate{position:fixed;inset:0;z-index:100;display:grid;place-items:center;padding:24px;background:radial-gradient(60% 50% at 50% 35%,rgba(243,185,96,.14),transparent 70%),#120d0a;color:#efe4cd;font-family:Figtree,system-ui,sans-serif}
  .hh-gate form{width:min(380px,100%);display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center}
  .hh-gate img{width:120px;height:120px;filter:drop-shadow(0 0 18px rgba(255,205,130,.45))}
  .hh-gate h1{font-family:Fraunces,Georgia,serif;font-size:30px;margin:0}.hh-gate p{margin:0;color:#b2a088;font-size:15px;line-height:1.5}
  .hh-gate input{width:100%;padding:13px 14px;border-radius:12px;border:1px solid rgba(240,214,170,.15);background:rgba(10,7,5,.4);color:inherit;font:inherit;font-size:16px}
  .hh-gate button{width:100%;padding:13px;border-radius:999px;border:0;background:linear-gradient(180deg,#8e2c3a,#6e1f2b);color:#fbefdc;font:inherit;font-weight:700;font-size:16px}`;
  const bodyReady = () => document.body ? Promise.resolve() : new Promise((r) => document.addEventListener("DOMContentLoaded", r, { once: true }));
  function gate(html) {
    let g = document.getElementById("hhgate");
    if (!g) { const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
      g = document.createElement("div"); g.id = "hhgate"; g.className = "hh-gate"; document.body.appendChild(g); }
    g.innerHTML = html; return g;
  }
  function ungate() { document.getElementById("hhgate")?.remove(); }
  let alertLater = null;
  async function household() {
    // an invite first: joining makes that house the one to open
    const join = new URLSearchParams(location.search).get("join") || localStorage.getItem("hh-join");
    let joined = null;
    if (join) { const { data: jh, error: je } = await sb.rpc("join_household", { invite_code: join }); localStorage.removeItem("hh-join");
      history.replaceState(null, "", location.pathname + location.hash); if (je) alertLater = /not valid any more|invalid/i.test(je.message || "") ? "It has expired or was already used. Ask for a new invite link." : (window.HomeHubSignIn && window.HomeHubSignIn.mailErr ? window.HomeHubSignIn.mailErr(je.message) : je.message); else { joined = jh; try { sessionStorage.setItem("hh-joined", "1"); } catch (x) {} } }
    let { data: houses, error } = await sb.rpc("my_houses");
    // no connection: open the house this device last had, from its own copy (the vault plan, phase 2)
    if (error) { let c = null; try { c = JSON.parse(localStorage.getItem("hh-houses-cache") || "null"); } catch (x) {}
      if (c && c.length) { houses = c; error = null; window.HOMEHUB_OFFLINE = true; } else throw error; }
    else { try { localStorage.setItem("hh-houses-cache", JSON.stringify(houses || [])); } catch (x) {} }
    window.HOMEHUB_HOUSES = houses || [];
    if (!houses || !houses.length) {
      const { data: hid, error: e2 } = await sb.rpc("create_household", { hh_name: "Our home" });
      if (e2) throw e2;
      await sb.rpc("set_default_house", { hid });
      window.HOMEHUB_HOUSES = [{ household_id: hid, name: "Our home", role: "owner", is_default: true, people: 1 }];
      return window.HOMEHUB_HOUSES[0];
    }
    // which house to open: the one just joined, then the one chosen on this device, then the pinned default, then the newest
    let pick = null; try { pick = joined || localStorage.getItem("hh-house"); } catch (x) {}
    const m = houses.find((h) => h.household_id === pick) || houses.find((h) => h.is_default) || houses[0];
    try { localStorage.setItem("hh-house", m.household_id); } catch (x) {}
    return m;
  }
  // v0.51.0 (Robin, Dec 7: the "opening the house" screen is odd and the app feels slow): a house this device has opened
  // before opens straight from its saved list, while the list is checked in the background. A change there (the house is
  // gone, or your role in it changed) reloads once. An invite, a private house or a first visit still waits for the check.
  function savedHouse() {
    try {
      if (new URLSearchParams(location.search).get("join") || localStorage.getItem("hh-join")) return null;
      const c = JSON.parse(localStorage.getItem("hh-houses-cache") || "null"); if (!c || !c.length) return null;
      const pick = localStorage.getItem("hh-house");
      const m = c.find((h) => h.household_id === pick) || c.find((h) => h.is_default) || c[0];
      return m && m.private === false ? { houses: c, m } : null;
    } catch (x) { return null; }
  }
  window.HOMEHUB_SWITCH = (hid) => { try { localStorage.setItem("hh-house", hid); } catch (x) {} location.hash = "#foyer"; location.reload(); };
  // an invite to a private house carries its key after the #, which no server ever sees; keep it for this visit, then clear it
  { const vm = (location.hash || "").match(/vk=([A-Za-z0-9_-]{40,})/); if (vm) { try { sessionStorage.setItem("hh-vk", vm[1]); } catch (x) {} history.replaceState(null, "", location.pathname + location.search + "#foyer"); } }
  async function start(session) {
    await bodyReady();
    if (!session) {
      // sign in happens inside the app: password (filled by the phone), or a code typed here (hosted/signin.js)
      const jc = new URLSearchParams(location.search).get("join"); if (jc) { try { localStorage.setItem("hh-join", jc); } catch (x) {} }
      ungate();
      // v0.36.0 (t112): tell the app the visitor is signed out, so it says so instead of timing out into a signal error
      window.HOMEHUB_SIGNED_OUT = true; dispatchEvent(new Event("homehub:signedout"));
      session = await window.HomeHubSignIn.start(sb, { demo: jc ? "" : "demo", lead: jc ? "You have been invited into a house. Sign in, or make your account if you are new." : "Your home in one calm place: rooms, chores, receipts and your money picture. Sign in, or make your account." });
      window.HOMEHUB_SIGNED_OUT = false; dispatchEvent(new Event("homehub:signedin"));
    }
    if (recovering && window.HomeHubSignIn && window.HomeHubSignIn.newPassword) { ungate(); await window.HomeHubSignIn.newPassword(sb); recovering = false; }
    const quick = savedHouse();
    if (quick) {
      const m = quick.m; window.HOMEHUB_HOUSES = quick.houses; window.HOMEHUB_HOUSEHOLD = m;
      window.HOMEHUB_USER = session.user || {}; window.HOMEHUB_USER_EMAIL = (session.user && session.user.email) || "";
      ungate(); release(window.HomeHubHosted.makeClaude(sb, m.household_id, { role: m.role }));
      household().then((n) => { if (!n || n.household_id !== m.household_id || n.role !== m.role) location.reload(); }).catch(() => {});
      return;
    }
    try {
      const m = await household(); ungate();
      window.HOMEHUB_HOUSEHOLD = m; window.HOMEHUB_USER = session.user || {}; window.HOMEHUB_USER_EMAIL = (session.user && session.user.email) || "";
      // a private house (v0.16.0): open it with the house key held on this device, or ask for the passphrase or the code
      let vaultKey = null;
      if (m.private === undefined) { const { data: hp } = await sb.from("households").select("private").eq("id", m.household_id).maybeSingle(); m.private = !!(hp && hp.private);
        try { const c = JSON.parse(localStorage.getItem("hh-houses-cache") || "[]"); c.forEach((h) => { if (h.household_id === m.household_id) h.private = m.private; }); localStorage.setItem("hh-houses-cache", JSON.stringify(c)); } catch (x) {} }
      if (m.private && window.HomeHubVault) {
        let vk = null; try { vk = sessionStorage.getItem("hh-vk"); sessionStorage.removeItem("hh-vk"); } catch (x) {}
        if (vk && !(await window.HomeHubVault.deviceKey(m.household_id))) { try { await window.HomeHubVault.fromFragment(m.household_id, vk); } catch (x) { alertLater = x.message; } }
        vaultKey = await window.HomeHubVault.gate(sb, m.household_id, m.name);
      }
      release(window.HomeHubHosted.makeClaude(sb, m.household_id, { role: m.role, vaultKey }));
      if (alertLater) setTimeout(() => alert("The invite did not work: " + alertLater), 600);
    } catch (e) {
      // v0.48.0: say it plainly and offer a way back in, instead of a dead end
      const off = navigator.onLine === false, msg = String((e && e.message) || e || "").replace(/</g, "&lt;");
      const g = gate(`<form><img src="kit/guide-sleep.webp" alt=""><h1>The house is not answering</h1><p>${off ? "This phone has no connection right now. Your house is safe; try again once you are back online." : "Something went wrong opening your house. It is usually brief, so try again in a moment."}</p>
        <button type="button" data-x="retry">Try again</button>${!off && msg ? `<p style="font-size:12px;opacity:.6">${msg}</p>` : ""}</form>`);
      g.querySelector('[data-x="retry"]').onclick = () => location.reload();
      if (off) addEventListener("online", () => location.reload(), { once: true });
    }
  }
  // a session saved on this device opens the house straight away; an old emailed link still works too
  sb.auth.getSession().then(({ data }) => start(data.session || null));
})();
