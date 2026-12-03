/* HomeHub hosted boot (docs/hosting-plan.md). Runs before the app. It signs the person in with an emailed link
   (Supabase Auth), finds or starts their household, then hands the app the same window.claude interface it has inside
   claude.ai, backed by the household's rows. Until sign in finishes, window.claude.use waits, so the app simply shows
   "Opening the house". Config comes from window.HOMEHUB_SUPABASE = {url, anonKey}; the anon key is public by design,
   and row level security keeps each household's rows to its own members. */
(function () {
  const cfg = window.HOMEHUB_SUPABASE || {};
  let release; const ready = new Promise((r) => (release = r));
  window.claude = { use: async (k) => (await ready).use(k) };
  if (!cfg.url || !cfg.anonKey || !window.supabase) { console.warn("HomeHub hosted: no Supabase config"); return; }
  const sb = window.supabase.createClient(cfg.url, cfg.anonKey, { auth: { persistSession: true, detectSessionInUrl: true } });
  window.HOMEHUB_SB = sb;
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
      history.replaceState(null, "", location.pathname + location.hash); if (je) alertLater = je.message; else joined = jh; }
    const { data: houses, error } = await sb.rpc("my_houses");
    if (error) throw error;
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
  window.HOMEHUB_SWITCH = (hid) => { try { localStorage.setItem("hh-house", hid); } catch (x) {} location.hash = "#foyer"; location.reload(); };
  async function start(session) {
    await bodyReady();
    if (!session) {
      const g = gate(`<form id="hhsign"><img src="kit/guide-wave.webp" alt=""><h1>Welcome home</h1><p>${new URLSearchParams(location.search).get("join")?"You have been invited into a house. ":""}Sign in with your email. I will send you a link; open it on this phone and you are in.</p><input type="email" id="hhemail" required placeholder="you@example.com" autocomplete="email"><button>Send my link</button><p id="hhmsg"></p></form>`);
      const jc = new URLSearchParams(location.search).get("join"); if (jc) { try { localStorage.setItem("hh-join", jc); } catch (x) {} }
      g.querySelector("form").onsubmit = async (e) => { e.preventDefault(); const email = g.querySelector("#hhemail").value.trim();
        const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname } });
        g.querySelector("#hhmsg").textContent = error ? "That did not send: " + error.message : "Check your email for the link."; };
      return;
    }
    try {
      const m = await household(); ungate();
      window.HOMEHUB_HOUSEHOLD = m; window.HOMEHUB_USER_EMAIL = (session.user && session.user.email) || "";
      release(window.HomeHubHosted.makeClaude(sb, m.household_id, { role: m.role }));
      if (alertLater) setTimeout(() => alert("The invite did not work: " + alertLater), 600);
    } catch (e) { gate(`<form><img src="kit/guide-sleep.webp" alt=""><h1>The house is not answering</h1><p>${String(e.message || e).replace(/</g, "&lt;")}</p></form>`); }
  }
  let started = false;
  sb.auth.onAuthStateChange((_ev, session) => { if (session && !started) { started = true; start(session); } });
  sb.auth.getSession().then(({ data }) => { if (!started) { if (data.session) { started = true; start(data.session); } else start(null); } });
})();
