/* HomeHub private houses (v0.16.0, docs/local-vault-plan.md phase 3). Robin, Dec 3, 2026: "a secure household vault for users
   that they can really trust", built for free and without breaking what exists.

   Each private house has one random house key (AES GCM, 256 bits) made on the device that starts the house. Records and
   pictures are encrypted with it before they leave the device; the server only ever holds ciphertext.
   * On a device: once unlocked, the house key is kept in this browser's own storage, so the house opens without typing.
   * For a person: their copy of the house key is stored on the server locked with a key made from their passphrase
     (PBKDF2, SHA 256, 600,000 rounds). The passphrase never leaves the device. A new device unlocks with it.
   * For the household: a recovery code (the house key itself, written out) shown once when the house is made. Lose every
     device, every passphrase and the code, and nobody, HomeHub included, can open the house again.
   * Invites: the house key travels in the invite link after the # sign, which browsers never send to any server.
   Uses only the browser's built in Web Crypto. */
(function (root) {
  const C = root.crypto && root.crypto.subtle; const ITERS = 600000;
  const enc = new TextEncoder(), dec = new TextDecoder();
  const b64 = (u8) => { let s = ""; const a = new Uint8Array(u8); for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const b64u = (u8) => b64(u8).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const unb64u = (s) => unb64(String(s).replace(/-/g, "+").replace(/_/g, "/") + "===".slice((String(s).length + 3) % 4));
  // the recovery code: the 32 key bytes in Crockford base32, in groups of four, easy to read out and type
  const B32 = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
  function toCode(u8) { let bits = "", out = ""; u8.forEach((b) => (bits += b.toString(2).padStart(8, "0"))); bits = bits.padEnd(Math.ceil(bits.length / 5) * 5, "0");
    for (let i = 0; i < bits.length; i += 5) out += B32[parseInt(bits.slice(i, i + 5), 2)]; return out.match(/.{1,4}/g).join("-"); }
  function fromCode(code) { const s = String(code).toUpperCase().replace(/[^0-9A-Z]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1"); let bits = "";
    for (const ch of s) { const v = B32.indexOf(ch); if (v < 0) throw new Error("that code has a letter it should not"); bits += v.toString(2).padStart(5, "0"); }
    const n = Math.floor(bits.length / 8); if (n < 32) throw new Error("that code is too short"); const u8 = new Uint8Array(32);
    for (let i = 0; i < 32; i++) u8[i] = parseInt(bits.slice(i * 8, i * 8 + 8), 2); return u8; }

  // ---- this device's keys (IndexedDB holds the CryptoKey itself) ----
  let dbp = null;
  const idb = () => dbp || (dbp = new Promise((res) => { try { const r = indexedDB.open("homehub-vault", 1); r.onupgradeneeded = () => r.result.createObjectStore("keys"); r.onsuccess = () => res(r.result); r.onerror = () => res(null); } catch (e) { res(null); } }));
  async function kv(mode, fn) { const d = await idb(); if (!d) return null; return new Promise((res) => { try { const t = d.transaction("keys", mode); const r = fn(t.objectStore("keys")); t.oncomplete = () => res(r && "result" in r ? r.result : null); t.onerror = () => res(null); } catch (e) { res(null); } }); }
  const cache = {};
  async function deviceKey(hid) { if (cache[hid]) return cache[hid]; const k = await kv("readonly", (s) => s.get(hid)); if (k) cache[hid] = k; return k || null; }
  async function keep(hid, key) { cache[hid] = key; await kv("readwrite", (s) => s.put(key, hid)); }
  async function forget(hid) { if (hid) { delete cache[hid]; await kv("readwrite", (s) => s.delete(hid)); } else { Object.keys(cache).forEach((k) => delete cache[k]); await kv("readwrite", (s) => s.clear()); } }

  const importRaw = (raw) => C.importKey("raw", raw, { name: "AES-GCM" }, true, ["encrypt", "decrypt"]);
  async function kek(pass, salt, iters) {
    const base = await C.importKey("raw", enc.encode(String(pass).normalize("NFKC")), "PBKDF2", false, ["deriveKey"]);
    return C.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt, iterations: iters }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  }
  async function wrapForMe(sb, hid, key, pass) {
    const salt = root.crypto.getRandomValues(new Uint8Array(16)), iv = root.crypto.getRandomValues(new Uint8Array(12));
    const raw = new Uint8Array(await C.exportKey("raw", key));
    const ct = await C.encrypt({ name: "AES-GCM", iv }, await kek(pass, salt, ITERS), raw);
    const { data } = await sb.auth.getUser(); const uid = data && data.user && data.user.id;
    const { error } = await sb.from("vault_keys").upsert({ household_id: hid, user_id: uid, wrapped: b64(iv) + "." + b64(ct), salt: b64(salt), iters: ITERS });
    if (error) throw new Error("could not save your locked key: " + error.message);
  }
  const V = {
    // start a private house: returns the recovery code (shown once)
    async create(sb, name, pass) {
      if (!C) throw new Error("this browser cannot encrypt; use a current Safari, Chrome or Firefox");
      const { data: hid, error } = await sb.rpc("create_private_household", { hh_name: name }); if (error) throw error;
      const raw = root.crypto.getRandomValues(new Uint8Array(32)), key = await importRaw(raw);
      await wrapForMe(sb, hid, key, pass); await keep(hid, key);
      return { hid, code: toCode(raw) };
    },
    async unlock(sb, hid, pass) {
      const { data, error } = await sb.from("vault_keys").select("wrapped,salt,iters").eq("household_id", hid).maybeSingle();
      if (error) throw error; if (!data) throw new Error("you have no passphrase for this house yet; use the invite link or the recovery code");
      const [iv, ct] = data.wrapped.split(".").map(unb64);
      let raw; try { raw = await C.decrypt({ name: "AES-GCM", iv }, await kek(pass, unb64(data.salt), data.iters), ct); } catch (e) { throw new Error("that passphrase does not open this house"); }
      await keep(hid, await importRaw(raw)); return true;
    },
    // a recovery code or an invite fragment opens the house on this device; then the person sets their own passphrase
    async fromCode(hid, code) { await keep(hid, await importRaw(fromCode(code))); },
    async fromFragment(hid, frag) { const raw = unb64u(frag); if (raw.length !== 32) throw new Error("the invite link was cut short"); await keep(hid, await importRaw(raw)); },
    async setPassphrase(sb, hid, pass) { const k = await deviceKey(hid); if (!k) throw new Error("this house is not open on this device"); await wrapForMe(sb, hid, k, pass); },
    async hasPassphrase(sb, hid) { const { data } = await sb.from("vault_keys").select("household_id").eq("household_id", hid).maybeSingle(); return !!data; },
    async inviteFragment(hid) { const k = await deviceKey(hid); return k ? "vk=" + b64u(new Uint8Array(await C.exportKey("raw", k))) : ""; },
    async recoveryCode(hid) { const k = await deviceKey(hid); return k ? toCode(new Uint8Array(await C.exportKey("raw", k))) : ""; },
    deviceKey, forget,
    // records: {_enc:"v1", iv, ct}
    async seal(key, obj) { const iv = root.crypto.getRandomValues(new Uint8Array(12)); const ct = await C.encrypt({ name: "AES-GCM", iv }, key, enc.encode(JSON.stringify(obj))); return { _enc: "v1", iv: b64(iv), ct: b64(ct) }; },
    async open(key, d) { if (!d || d._enc !== "v1") return d; const pt = await C.decrypt({ name: "AES-GCM", iv: unb64(d.iv) }, key, unb64(d.ct)); return JSON.parse(dec.decode(pt)); },
    // files: 12 byte iv, then ciphertext
    async sealBlob(key, blob) { const iv = root.crypto.getRandomValues(new Uint8Array(12)); const ct = await C.encrypt({ name: "AES-GCM", iv }, key, await blob.arrayBuffer()); return new Blob([iv, ct], { type: "application/octet-stream" }); },
    async openBlob(key, blob, type) { const b = new Uint8Array(await blob.arrayBuffer()); const pt = await C.decrypt({ name: "AES-GCM", iv: b.slice(0, 12) }, key, b.slice(12)); return new Blob([pt], { type: type || "image/jpeg" }); },
    _code: { toCode, fromCode },
  };


  // ---- Face ID or a fingerprint (v0.17.0): a passkey's PRF secret locks a copy of the house key ----
  const rnd = (n) => root.crypto.getRandomValues(new Uint8Array(n));
  async function prfKey(secret) { const base = await C.importKey("raw", secret, "HKDF", false, ["deriveKey"]);
    return C.deriveKey({ name: "HKDF", hash: "SHA-256", salt: enc.encode("homehub-vault"), info: enc.encode("house key") }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]); }
  V.prfMaybe = async () => { if (!root.PublicKeyCredential || !navigator.credentials) return false;
    try { if (PublicKeyCredential.getClientCapabilities) { const c = await PublicKeyCredential.getClientCapabilities(); if (c && c["extension:prf"] === false) return false; } } catch (e) {} return true; };
  V.passkeyCount = async (sb, hid) => { const { data } = await sb.from("vault_passkeys").select("cred_id").eq("household_id", hid); return (data || []).length; };
  V.addPasskey = async (sb, hid, label) => {
    const key = await deviceKey(hid); if (!key) throw new Error("open the house on this device first");
    const salt = rnd(32), { data: u } = await sb.auth.getUser(); const uid = u && u.user && u.user.id;
    const cred = await navigator.credentials.create({ publicKey: { rp: { name: "HomeHub", id: location.hostname }, user: { id: rnd(16), name: (u && u.user && u.user.email) || "HomeHub", displayName: label || "HomeHub private house" },
      challenge: rnd(32), pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }],
      authenticatorSelection: { residentKey: "preferred", userVerification: "required" }, extensions: { prf: { eval: { first: salt } } } } });
    const ext = (cred.getClientExtensionResults && cred.getClientExtensionResults().prf) || {};
    if (ext.enabled === false) throw new Error("this phone or browser cannot unlock a house with a passkey yet; your passphrase still works");
    let first = ext.results && ext.results.first;
    if (!first) { const a = await navigator.credentials.get({ publicKey: { challenge: rnd(32), allowCredentials: [{ type: "public-key", id: cred.rawId }], userVerification: "required", extensions: { prf: { eval: { first: salt } } } } });
      const r = a.getClientExtensionResults && a.getClientExtensionResults().prf; first = r && r.results && r.results.first; }
    if (!first) throw new Error("this phone or browser cannot unlock a house with a passkey yet; your passphrase still works");
    const iv = rnd(12), ct = await C.encrypt({ name: "AES-GCM", iv }, await prfKey(first), new Uint8Array(await C.exportKey("raw", key)));
    const { error } = await sb.from("vault_passkeys").upsert({ household_id: hid, user_id: uid, cred_id: b64u(new Uint8Array(cred.rawId)), salt: b64(salt), wrapped: b64(iv) + "." + b64(ct) });
    if (error) throw new Error("could not save it: " + error.message); return true;
  };
  V.unlockPasskey = async (sb, hid) => {
    const { data: rows, error } = await sb.from("vault_passkeys").select("cred_id,salt,wrapped").eq("household_id", hid); if (error) throw error;
    if (!rows || !rows.length) throw new Error("no passkey is set up for this house yet");
    const byCred = {}; rows.forEach((r) => (byCred[r.cred_id] = { first: unb64(r.salt) }));
    const a = await navigator.credentials.get({ publicKey: { challenge: rnd(32), userVerification: "required", allowCredentials: rows.map((r) => ({ type: "public-key", id: unb64u(r.cred_id) })), extensions: { prf: { evalByCredential: byCred } } } });
    const id = b64u(new Uint8Array(a.rawId)), row = rows.find((r) => r.cred_id === id), res = a.getClientExtensionResults && a.getClientExtensionResults().prf;
    const first = res && res.results && res.results.first; if (!row || !first) throw new Error("that passkey did not give the house key; use your passphrase");
    const [iv, ct] = row.wrapped.split(".").map(unb64); let raw; try { raw = await C.decrypt({ name: "AES-GCM", iv }, await prfKey(first), ct); } catch (e) { throw new Error("that passkey does not open this house"); }
    await keep(hid, await importRaw(raw)); return true;
  };
  // ---- the unlock screen, shown when a private house opens on a device that does not hold its key yet ----
  const esc = (x) => String(x == null ? "" : x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function screen(html) { root.HomeHubSignIn && root.HomeHubSignIn.ensureStyle && root.HomeHubSignIn.ensureStyle();
    let el = document.getElementById("hhvault"); if (!el) { el = document.createElement("div"); el.id = "hhvault"; el.className = "hh-gate"; document.body.appendChild(el); }
    el.innerHTML = html; return el; }
  // returns the house key, after the person unlocks (and, if they have none yet, sets their passphrase)
  async function gate(sb, hid, name) {
    let key = await deviceKey(hid);
    const hasPass = await V.hasPassphrase(sb, hid).catch(() => true);
    const pkN = !key && (await V.prfMaybe()) ? await V.passkeyCount(sb, hid).catch(() => 0) : 0;
    const face = /Android/i.test(navigator.userAgent || "") ? "your fingerprint" : "Face ID";
    if (!key) key = await new Promise((done) => {
      const ask = (mode, msg) => {
        const el = screen(`<form autocomplete="on"><img src="kit/guide-sleep.webp" alt=""><h1>${esc(name || "Your house")} is private</h1>
          <p>${mode === "code" ? "Type the recovery code you saved when the house was made." : hasPass ? "Type your passphrase to open it on this device. It stays open here after that." : "This device does not hold the house key yet. Open the invite link again, or use the recovery code."}</p>
          ${mode === "code" ? `<input aria-label="Recovery code" id="vcode" autocomplete="off" spellcheck="false" placeholder="XXXX-XXXX-XXXX-..." style="font-family:ui-monospace,monospace">` : hasPass ? `<input aria-label="Passphrase" type="password" id="vpass" autocomplete="current-password" placeholder="Passphrase">` : ""}
          ${mode === "code" || hasPass ? `<button type="submit">Open the house</button>` : ""}${pkN && mode !== "code" ? `<button type="button" class="soft" data-x="pk">Open with ${face}</button>` : ""}<p class="msg" role="status">${esc(msg || "")}</p>
          <button type="button" class="link" data-x="swap">${mode === "code" ? "Use my passphrase instead" : "Use the recovery code"}</button>
          <button type="button" class="link" data-x="other">Open a different house</button></form>`);
        const f = el.querySelector("form"), say = (t) => (el.querySelector(".msg").textContent = t);
        f.onsubmit = async (e) => { e.preventDefault(); const btn = f.querySelector('button[type="submit"]'); btn.disabled = true; say("Opening. This takes a second on purpose.");
          try { if (mode === "code") await V.fromCode(hid, f.vcode.value); else await V.unlock(sb, hid, f.vpass.value); done(await deviceKey(hid)); } catch (x) { btn.disabled = false; say(x.message); } };
        const pkb = el.querySelector('[data-x="pk"]'); if (pkb) pkb.onclick = async () => { pkb.disabled = true; say("Waiting for " + face + ".");
          try { await V.unlockPasskey(sb, hid); done(await deviceKey(hid)); } catch (x) { pkb.disabled = false; say(/cancel|abort|not allowed/i.test(String(x.message)) ? "Not opened. Try again, or use your passphrase." : x.message); } };
        el.querySelector('[data-x="swap"]').onclick = () => ask(mode === "code" ? "pass" : "code");
        el.querySelector('[data-x="other"]').onclick = () => { try { localStorage.removeItem("hh-house"); } catch (x) {} location.reload(); };
      };
      ask(hasPass ? "pass" : "code");
    });
    if (!hasPass) await new Promise((done) => {
      const el = screen(`<form><img src="kit/guide-wave.webp" alt=""><h1>Make your passphrase</h1><p>It opens this house on your other devices. Only you know it; HomeHub never sees it and cannot reset it.</p>
        <input aria-label="New passphrase" type="password" id="vp1" autocomplete="new-password" minlength="10" placeholder="At least 10 characters"><input aria-label="New passphrase again" type="password" id="vp2" autocomplete="new-password" placeholder="Again">
        <button type="submit">Save it</button><p class="msg" role="status"></p><button type="button" class="link" data-x="later">Later</button></form>`);
      const f = el.querySelector("form"), say = (t) => (el.querySelector(".msg").textContent = t);
      f.onsubmit = async (e) => { e.preventDefault(); if (f.vp1.value.length < 10) return say("Use at least 10 characters. A short sentence works well."); if (f.vp1.value !== f.vp2.value) return say("The two do not match.");
        say("Locking your copy of the key."); try { await V.setPassphrase(sb, hid, f.vp1.value); done(); } catch (x) { say(x.message); } };
      el.querySelector('[data-x="later"]').onclick = () => done();
    });
    const el = document.getElementById("hhvault"); if (el) el.remove();
    return key;
  }
  V.gate = gate;
  root.HomeHubVault = V;
})(typeof window !== "undefined" ? window : globalThis);
