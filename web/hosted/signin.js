/* HomeHub hosted sign in (Robin, Dec 3, 2026: "I do not want the user to have to leave the app at all"; he chose
   passwords with no email, and Face ID on top, working the same on Android).
   * Returning: "Sign in with Face ID" (a passkey: Face ID or Touch ID on an iPhone, fingerprint or screen lock on
     Android), or email and password, which the phone's password manager fills in.
   * New: email and a new password, right here. Nothing is emailed (Confirm email is off in Supabase).
   * After signing in: one offer to turn on Face ID, so next time is one tap.
   * Forgot your password (v0.48.0): an emailed reset link signs them in, then boot.js asks for a new password before the
     house opens. It also serves an older account that never had a password.
   The session stays on the device until they sign out. Used by boot.js (the app) and connect.html (connecting an agent).
   Needs a client made with auth.experimental.passkey (supabase-js 2.120 or later). */
(function () {
  const CSS = `.hh-gate{position:fixed;inset:0;z-index:100;display:grid;place-items:center;padding:24px;overflow:auto;
    background:radial-gradient(60% 50% at 50% 35%,rgba(243,185,96,.14),transparent 70%),#120d0a;color:#efe4cd;font-family:Figtree,system-ui,sans-serif}
  .hh-gate form{width:min(380px,100%);display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center}
  .hh-gate img{width:120px;height:120px;filter:drop-shadow(0 0 18px rgba(255,205,130,.45))}
  .hh-gate h1{font-family:Fraunces,Georgia,serif;font-size:30px;margin:0;font-weight:600}.hh-gate p{margin:0;color:#b2a088;font-size:15px;line-height:1.5}
  .hh-gate input{width:100%;box-sizing:border-box;padding:13px 14px;border-radius:12px;border:1px solid rgba(240,214,170,.15);background:rgba(10,7,5,.4);color:inherit;font:inherit;font-size:16px}
  .hh-gate button{width:100%;padding:13px;border-radius:999px;border:0;background:linear-gradient(180deg,#8e2c3a,#6e1f2b);color:#fbefdc;font:inherit;font-weight:700;font-size:16px;cursor:pointer}
  .hh-gate button.soft{background:rgba(217,183,126,.12);border:1px solid rgba(217,183,126,.45);color:#f0d9a8}
  .hh-gate a.demo{display:block;box-sizing:border-box;width:100%;padding:12px;border-radius:999px;border:1px dashed rgba(217,183,126,.5);color:#f0d9a8;text-decoration:none;font-weight:600;font-size:15px}
  .hh-gate button.link{background:none;color:#d9b77e;font-weight:600;padding:6px;width:auto}
  .hh-gate button.show{align-self:flex-end;font-size:13px;padding:0 4px;margin-top:-6px}
  .hh-gate button[disabled]{opacity:.6}.hh-gate .msg{min-height:1.4em;color:#e8a99a}
  .hh-gate .legal{font-size:13px;color:#7d6c58}.hh-gate .legal a{color:#d9b77e}
  .hh-gate .or{display:flex;align-items:center;gap:10px;width:100%;color:#7d6c58;font-size:13px}.hh-gate .or:before,.hh-gate .or:after{content:"";flex:1;border-top:1px solid rgba(240,214,170,.12)}`;
  function ensureStyle() { if (document.getElementById("hhgatecss")) return; const st = document.createElement("style"); st.id = "hhgatecss"; st.textContent = CSS; document.head.appendChild(st); }
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const kit = (n) => (window.HOMEHUB_KIT_BASE || "kit/") + n + ".webp";
  const plain = (m) => String(m || "").replace(/[-‐-―]/g, " ");
  // v0.48.0: Supabase's own words, said plainly. Its built in mailer only sends to the project's team until a custom sender is set up.
  // v0.54.0: every other message from the sign in service is said plainly too; anything unknown shows as a sentence.
  const mailErr = (m) => { m = String((m && m.message) || m || "");
    if (/not authori[sz]ed/i.test(m)) return "HomeHub cannot email this address yet. Ask the person who runs your HomeHub, or try again later.";
    if (/rate limit|too many|security purposes|\b429\b/i.test(m)) return "Too many tries just now. Wait a few minutes, then try again.";
    if (/failed to fetch|networkerror|network request|load failed|timed? ?out|offline/i.test(m)) return "No connection just now. Check the internet, then try again.";
    const pw = m.match(/password should (?:be at least|contain at least) (\d+)/i); if (pw) return "Pick a longer password, at least " + pw[1] + " characters.";
    if (/password/i.test(m) && /weak|pwned|leaked|compromised|known to be/i.test(m)) return "That password is too easy to guess. Pick another one.";
    if (/invalid format|unable to validate email|invalid email/i.test(m)) return "That email address does not look right.";
    if (/email not confirmed/i.test(m)) return "Open the link we emailed you first, then sign in.";
    if (/jwt|auth session missing|refresh token/i.test(m)) return "You are signed out. Sign in again.";
    let s = plain(m).trim(); if (!s) return "Something went wrong. Try again in a moment.";
    s = s.charAt(0).toUpperCase() + s.slice(1); return /[.!?]$/.test(s) ? s : s + "."; };
  const canPasskey = (sb) => !!(window.PublicKeyCredential && sb.auth.signInWithPasskey);
  const android = /Android/i.test(navigator.userAgent || "");
  const phone = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent || "");
  const faceWord = () => (android ? "your fingerprint" : phone ? "Face ID" : "a passkey");
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch (x) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (x) {} } };

  // turning on a passkey for whoever is signed in (also used by the Office card)
  async function addPasskey(sb) {
    const { error } = await sb.auth.registerPasskey();
    if (error) throw error;
    await sb.auth.updateUser({ data: { has_passkey: true } }).catch(() => {});
    store.set("hh-passkey", "1");
  }

  function showToggle(f, id) { const b = f.querySelector('[data-x="show"]'), inp = f.querySelector("#" + id); if (!b || !inp) return;
    b.onclick = () => { const on = inp.type === "password"; inp.type = on ? "text" : "password"; b.textContent = on ? "Hide password" : "Show password"; }; }

  // v0.48.0: after a reset link, choose a new password before the house opens
  function newPassword(sb) {
    ensureStyle();
    let root = document.getElementById("hhgate");
    if (!root) { root = document.createElement("div"); root.id = "hhgate"; root.className = "hh-gate"; document.body.appendChild(root); }
    return new Promise((resolve) => {
      root.innerHTML = `<form autocomplete="on"><img src="${kit("guide-hop")}" alt=""><h1>Choose a new password</h1>
        <p>You are signed in from the link. Pick a new password; your phone can make a strong one and remember it.</p>
        <input aria-label="New password" type="password" id="hhnew" required minlength="8" placeholder="New password" autocomplete="new-password">
        <button type="button" class="link show" data-x="show" aria-controls="hhnew">Show password</button>
        <button type="submit">Save my new password</button><p class="msg" role="status"></p></form>`;
      const f = root.querySelector("form"), say = (t) => (root.querySelector(".msg").textContent = plain(t));
      showToggle(f, "hhnew");
      f.onsubmit = async (e) => { e.preventDefault(); const pw = root.querySelector("#hhnew").value; if (pw.length < 8) { say("Use at least 8 characters."); return; }
        f.querySelectorAll("button").forEach((b) => (b.disabled = true));
        const { error } = await sb.auth.updateUser({ password: pw, data: { has_password: true } });
        f.querySelectorAll("button").forEach((b) => (b.disabled = false));
        if (error) { say(/different from the old/i.test(error.message) ? "That is your old password. Pick a new one." : mailErr(error.message)); return; }
        root.remove(); resolve(true); };
    });
  }

  function start(sb, opts) {
    opts = opts || {};
    ensureStyle();
    let root = document.getElementById("hhgate");
    if (!root) { root = document.createElement("div"); root.id = "hhgate"; root.className = "hh-gate"; document.body.appendChild(root); }
    let email = store.get("hh-email") || "";
    const say = (t) => { const m = root.querySelector(".msg"); if (m) m.textContent = plain(t); };
    const busy = (on) => root.querySelectorAll("button").forEach((b) => (b.disabled = on));
    const remember = (e) => { email = e; store.set("hh-email", e); };
    let pendingNew = false;

    function signIn() {
      const pk = canPasskey(sb);
      root.innerHTML = `<form autocomplete="on"><img src="${kit("guide-wave")}" alt=""><h1>${esc(opts.title || "Welcome home")}</h1>
        <p>${esc(opts.lead || "Sign in to your house.")}</p>
        ${opts.demo ? `<a class="demo" href="${esc(opts.demo)}">Look around a sample house first</a>` : ""}
        ${pk ? `<button type="button" class="soft" data-x="pk">Sign in with ${esc(faceWord())}</button><div class="or">or</div>` : ""}
        <input aria-label="Email" type="email" name="email" id="hhemail" required placeholder="you@example.com" autocomplete="username webauthn" value="${esc(email)}">
        <input aria-label="Password" type="password" name="password" id="hhpass" required placeholder="Password" autocomplete="current-password">
        <button type="button" class="link show" data-x="show" aria-controls="hhpass">Show password</button>
        <button type="submit">Sign in</button><p class="msg" role="status"></p>
        <button type="button" class="link" data-x="new">New here? Make your account</button>
        <button type="button" class="link" data-x="forgot">Forgot your password?</button>
        <p class="legal"><a href="terms.html" target="_blank" rel="noopener">Terms</a> · <a href="privacy.html" target="_blank" rel="noopener">Privacy</a> · <a href="trust.html" target="_blank" rel="noopener">What the house never does</a></p></form>`;
      const f = root.querySelector("form");
      f.onsubmit = async (e) => { e.preventDefault(); const em = f.hhemail.value.trim();
        busy(true); const { error } = await sb.auth.signInWithPassword({ email: em, password: f.hhpass.value }); busy(false);
        if (error) { say(/invalid/i.test(error.message) ? "That email and password do not match." : mailErr(error.message)); return; }
        remember(em); };
      if (pk) root.querySelector('[data-x="pk"]').onclick = async () => { busy(true);
        const { error } = await sb.auth.signInWithPasskey(); busy(false);
        if (error) say(/cancel|abort|not allowed/i.test(error.message) ? "No passkey picked. Sign in with your password, then turn on " + faceWord() + "." : mailErr(error.message)); };
      root.querySelector('[data-x="new"]').onclick = () => { remember(f.hhemail.value.trim()); create(); };
      showToggle(f, "hhpass");
      // v0.48.0: a reset link replaces "Signed up before passwords?". It signs the person in and asks for a new password
      // (boot.js, newPassword below), so it also serves anyone who never had one.
      root.querySelector('[data-x="forgot"]').onclick = async () => { const ein = root.querySelector("#hhemail"), em = ein.value.trim(); if (!em) { say("Type your email above first, then tap Forgot your password again."); ein.focus(); return; }
        remember(em); busy(true); const { error } = await sb.auth.resetPasswordForEmail(em, { redirectTo: location.origin + "/" }); busy(false);
        say(error ? mailErr(error.message) : "If that email has an account, a link is on its way. Open it on this device, then choose a new password."); };
    }
    function create() {
      root.innerHTML = `<form autocomplete="on"><img src="${kit("guide-hop")}" alt=""><h1>Make your account</h1>
        <p>Your email and a password. Your phone can make a strong one and remember it for you.</p>
        <input aria-label="Email" type="email" name="email" id="hhemail" required placeholder="you@example.com" autocomplete="username" value="${esc(email)}">
        <input aria-label="New password" type="password" id="hhnew" required minlength="8" placeholder="New password" autocomplete="new-password">
        <button type="button" class="link show" data-x="show" aria-controls="hhnew">Show password</button>
        <button type="submit">Make my account</button><p class="msg" role="status"></p>
        <p class="legal">By making an account you agree to the <a href="terms.html" target="_blank" rel="noopener">terms</a> and the <a href="privacy.html" target="_blank" rel="noopener">privacy policy</a>.</p>
        <button type="button" class="link" data-x="back">I already have an account</button></form>`;
      const f = root.querySelector("form");
      f.onsubmit = async (e) => { e.preventDefault(); const em = f.hhemail.value.trim(), pw = f.hhnew.value;
        if (pw.length < 8) { say("Use at least 8 characters."); return; }
        remember(em); busy(true); pendingNew = true;
        const { data, error } = await sb.auth.signUp({ email: em, password: pw, options: { data: { has_password: true } } }); busy(false);
        if (error) { pendingNew = false; say(/registered|exists/i.test(error.message) ? "That email already has an account. Go back and sign in." : mailErr(error.message)); return; }
        if (!data.session) say("Your account is made, but this house still asks for email confirmation. Check your email once."); };
      showToggle(f, "hhnew");
      root.querySelector('[data-x="back"]').onclick = signIn;
    }
    function savePassword(next) {
      root.innerHTML = `<form autocomplete="on"><img src="${kit("guide-hop")}" alt=""><h1>You are in</h1>
        <p>Save a password so you never need an emailed link again.</p>
        <input type="email" name="email" autocomplete="username" value="${esc(email)}" readonly hidden>
        <input aria-label="New password" type="password" id="hhnew" autocomplete="new-password" minlength="8" placeholder="New password">
        <button type="submit">Save it</button><p class="msg" role="status"></p><button type="button" class="link" data-x="skip">Not now</button></form>`;
      const f = root.querySelector("form");
      f.onsubmit = async (e) => { e.preventDefault(); const pw = f.hhnew.value; if (pw.length < 8) { say("Use at least 8 characters."); return; }
        busy(true); const { error } = await sb.auth.updateUser({ password: pw, data: { has_password: true } }); busy(false);
        if (error) { say(mailErr(error.message)); return; } next(); };
      root.querySelector('[data-x="skip"]').onclick = next;
    }
    function offerPasskey(next) {
      root.innerHTML = `<form><img src="${kit("guide-wave")}" alt=""><h1>One tap next time?</h1>
        <p>Turn on ${esc(faceWord())} for HomeHub. Next time you open it, you are in without typing anything.</p>
        <button type="submit">Turn on ${esc(faceWord())}</button><p class="msg" role="status"></p><button type="button" class="link" data-x="skip">Not now</button></form>`;
      const f = root.querySelector("form");
      f.onsubmit = async (e) => { e.preventDefault(); busy(true);
        try { await addPasskey(sb); next(); } catch (x) { busy(false); say(/cancel|abort|not allowed/i.test(String(x.message)) ? "Not turned on. You can do it later in the Office." : x.message); } };
      root.querySelector('[data-x="skip"]').onclick = () => { store.set("hh-skip-pk", String(Date.now())); next(); };
    }
    return new Promise((resolve) => {
      let finished = false;
      const sub = sb.auth.onAuthStateChange((ev, session) => {
        if (!session || finished || ev !== "SIGNED_IN") return;
        finished = true; sub.data.subscription.unsubscribe();
        setTimeout(() => {
          const meta = (session.user && session.user.user_metadata) || {};
          const done = () => { root.remove(); resolve(session); };
          const pkStep = () => (canPasskey(sb) && !meta.has_passkey && store.get("hh-passkey") !== "1" && Date.now() - Number(store.get("hh-skip-pk") || 0) > 14 * 864e5 && opts.offerPasskey !== false ? offerPasskey(done) : done());
          if (!meta.has_password && !pendingNew) savePassword(pkStep); else pkStep();
        }, 0);
      });
      signIn();
    });
  }
  window.HomeHubSignIn = { start, addPasskey, canPasskey, ensureStyle, newPassword, mailErr, plainErr: mailErr };
})();
