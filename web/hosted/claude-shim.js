/* HomeHub hosted adapter (docs/hosting-plan.md, step 1). The app talks to its data through window.claude.use("db"),
   the artifact runtime's interface. Outside claude.ai this file provides the same small interface on top of a
   Supabase client, so app/index.html runs unchanged in both places:
     db.collection(c)[.orderBy(f,"desc")][.limit(n)].onSnapshot(ok, err)
     db.collection(c).doc(id).set(data) / .update(fields) / .delete()
   plus use("user").can("data.write") and use("assets").upload(file). It never moves money; it stores documents.

   A full copy on this device (v0.14.0, the household vault plan, phase 2, docs/local-vault-plan.md): every collection the
   app opens is also kept in this browser's own storage (IndexedDB). The app opens from that copy at once, keeps working with
   no connection, and changes made offline wait in an outbox and go up, in order, when the connection is back. Signing out,
   leaving or deleting a house clears the copy. Where the browser has no IndexedDB, everything works as before. */
(function (root) {
  // ---- the local copy: one record per house and collection, plus an outbox of writes made offline ----
  const IDB = typeof indexedDB !== "undefined" ? indexedDB : null;
  let dbp = null;
  function idb() {
    if (!IDB) return Promise.resolve(null);
    if (!dbp) dbp = new Promise((res) => {
      let r; try { r = IDB.open("homehub-local", 1); } catch (e) { res(null); return; }
      r.onupgradeneeded = () => { const d = r.result; d.createObjectStore("cols"); d.createObjectStore("outbox", { autoIncrement: true }); };
      r.onsuccess = () => res(r.result); r.onerror = () => res(null); r.onblocked = () => res(null);
    });
    return dbp;
  }
  async function tx(store, mode, fn) {
    const d = await idb(); if (!d) return null;
    return new Promise((res) => { try { const t = d.transaction(store, mode), st = t.objectStore(store); const out = fn(st); t.oncomplete = () => res(out && "result" in out ? out.result : out); t.onerror = () => res(null); } catch (e) { res(null); } });
  }
  const local = {
    get: (hid, c) => tx("cols", "readonly", (st) => st.get(hid + "|" + c)),
    put: (hid, c, rows) => tx("cols", "readwrite", (st) => st.put({ rows, at: new Date().toISOString() }, hid + "|" + c)),
    queue: (w) => tx("outbox", "readwrite", (st) => st.add(w)),
    async outbox(hid) { const d = await idb(); if (!d) return [];
      return new Promise((res) => { const L = []; try { const t = d.transaction("outbox", "readonly"); const cur = t.objectStore("outbox").openCursor();
        cur.onsuccess = () => { const k = cur.result; if (!k) return; if (k.value.hid === hid) L.push({ key: k.primaryKey, w: k.value }); k.continue(); };
        t.oncomplete = () => res(L); t.onerror = () => res([]); } catch (e) { res([]); } }); },
    drop: (key) => tx("outbox", "readwrite", (st) => st.delete(key)),
    async forget(hid) { const d = await idb(); if (!d) return;
      await new Promise((res) => { try { const t = d.transaction(["cols", "outbox"], "readwrite"); const a = t.objectStore("cols").openCursor();
        a.onsuccess = () => { const k = a.result; if (!k) return; if (!hid || String(k.key).startsWith(hid + "|")) k.delete(); k.continue(); };
        const b = t.objectStore("outbox").openCursor(); b.onsuccess = () => { const k = b.result; if (!k) return; if (!hid || k.value.hid === hid) k.delete(); k.continue(); };
        t.oncomplete = res; t.onerror = res; } catch (e) { res(); } }); },
  };
  // a failure that means "no connection", as opposed to "not allowed"
  const offline = (error) => (typeof navigator !== "undefined" && navigator.onLine === false) || !error || (!error.code && /fetch|network|load failed|timed out|offline/i.test(String(error.message || error)));

  function makeClaude(sb, householdId, opts) {
    opts = opts || {};
    const role = opts.role || "member";
    // a private house (v0.16.0): every record and picture is sealed with the house key on this device before it is sent
    const vk = opts.vaultKey || null, V = root.HomeHubVault;
    const seal = (d) => (vk ? V.seal(vk, d) : d), unseal = async (d) => (vk ? V.open(vk, d) : d);
    const rows = (c) => sb.from("docs").select("id,data,updated_at").eq("household_id", householdId).eq("collection", c);
    // v0.51.0 (Robin, Dec 7: "the app feels super laggy ... make it more snappy"): opening the house used to send one request
    // and open one live connection per collection (35 of each). Now the collections that open together share one request
    // for the whole house, and one live connection tells every collection about its own changes.
    let bulk = null;
    async function fetchAll() {
      const out = [];
      for (let from = 0; ; from += 1000) {
        const { data, error } = await sb.from("docs").select("id,collection,data,updated_at").eq("household_id", householdId).order("collection").order("id").range(from, from + 999);
        if (error) return { data: null, error };
        out.push(...(data || [])); if (!data || data.length < 1000) break;
      }
      return { data: out, error: null };
    }
    const rowsOf = (c, together) => {
      if (!together) return rows(c);
      if (!bulk) { bulk = fetchAll(); setTimeout(() => { bulk = null; }, 4000); }
      return bulk.then((r) => (r.error ? r : { data: r.data.filter((x) => x.collection === c), error: null }));
    };
    const listeners = {}; let chan = null;
    function listen(c, fn) {
      (listeners[c] = listeners[c] || new Set()).add(fn);
      if (!chan) chan = sb.channel("docs-" + Math.random().toString(36).slice(2, 9))
        .on("postgres_changes", { event: "*", schema: "public", table: "docs", filter: "household_id=eq." + householdId }, (p) => {
          const rec = p.new && p.new.collection ? p.new : p.old, k = rec && rec.collection;
          if (k) (listeners[k] || new Set()).forEach((f) => f());
          else Object.values(listeners).forEach((L) => L.forEach((f) => f()));
        }).subscribe();
      return () => { listeners[c] && listeners[c].delete(fn); if (chan && !Object.values(listeners).some((L) => L.size)) { sb.removeChannel(chan); chan = null; } };
    }
    const watchers = {};  // collection -> set of functions that re-emit the local copy
    const emitLocal = (c) => (watchers[c] || new Set()).forEach((f) => f());
    // apply a write to the local copy, so the app sees it at once, online or not
    async function applyLocal(c, id, op, data) {
      const cur = (await local.get(householdId, c)) || { rows: [] }; let R = cur.rows.filter((r) => r.id !== id);
      if (op === "set") R.push({ id, d: data });
      if (op === "update") { const old = cur.rows.find((r) => r.id === id); R.push({ id, d: { ...(old ? old.d : {}), ...data } }); }
      await local.put(householdId, c, R); emitLocal(c);
    }
    const fail = (error) => { const e = new Error(error.message || "write failed"); e.code = error.code === "42501" ? "invalid_argument" : "unavailable"; throw e; };
    async function sendWrite(w) {
      const key = { household_id: householdId, collection: w.c, id: w.id };
      if (w.op === "set") return (await sb.from("docs").upsert({ ...key, data: await seal(w.data), updated_at: new Date().toISOString() })).error;
      if (w.op === "delete") return (await sb.from("docs").delete().match(key)).error;
      const { data: cur, error: e1 } = await sb.from("docs").select("data").match(key).maybeSingle();
      if (e1) return e1; if (!cur) return { message: "missing document", code: "missing" };
      let was; try { was = await unseal(cur.data); } catch (e) { return { message: "this record could not be opened on this device", code: "42501" }; }
      return (await sb.from("docs").update({ data: await seal({ ...was, ...w.data }), updated_at: new Date().toISOString() }).match(key)).error;
    }
    let flushing = null;
    function flush() {
      if (flushing) return flushing;
      flushing = (async () => { const L = await local.outbox(householdId);
        for (const { key, w } of L) { const error = await sendWrite(w); if (error && offline(error)) break; await local.drop(key); }
      })().finally(() => { flushing = null; });
      return flushing;
    }
    if (typeof addEventListener === "function") addEventListener("online", () => flush().then(() => Object.keys(watchers).forEach((c) => (watchers[c] || new Set()).forEach((f) => f(true)))));
    function query(c, order, lim) {
      const shape = (L, fromCache) => { L = L.slice(); if (order) L.sort((a, b) => String(a.d[order.f] ?? "").localeCompare(String(b.d[order.f] ?? "")) * (order.desc ? -1 : 1));
        if (lim) L = L.slice(0, lim); return { docs: L.map((r) => ({ id: r.id, data: () => r.d })), metadata: { fromCache } }; };
      return {
        orderBy: (f, dir) => query(c, { f, desc: dir === "desc" }, lim),
        limit: (n) => query(c, order, n),
        where: () => query(c, order, lim),
        onSnapshot(ok, err) {
          let live = true, shown = false;
          const fromLocal = async () => { const cur = await local.get(householdId, c); if (live && cur) { shown = true; ok(shape(cur.rows, true)); } return !!cur; };
          const load = async (together) => {
            await flush();
            const { data, error } = await rowsOf(c, together === true);
            if (!live) return;
            if (error) { if (!shown && !(await fromLocal())) err && err(error); return; }
            const L = (await Promise.all(data.map(async (r) => { try { return { id: r.id, d: await unseal(r.data) }; } catch (e) { return null; } }))).filter(Boolean);
            // writes still waiting in the outbox stay visible until they go up
            const waiting = (await local.outbox(householdId)).filter((x) => x.w.c === c);
            let M = L; for (const { w } of waiting) { M = M.filter((r) => r.id !== w.id); if (w.op === "set") M.push({ id: w.id, d: w.data }); if (w.op === "update") { const o = L.find((r) => r.id === w.id); M.push({ id: w.id, d: { ...(o ? o.d : {}), ...w.data } }); } }
            await local.put(householdId, c, M); shown = true; ok(shape(M, false));
          };
          const re = (net) => (net ? load(true) : fromLocal());
          (watchers[c] = watchers[c] || new Set()).add(re);
          fromLocal().then(() => load(true));
          const unlisten = listen(c, () => load());
          return () => { live = false; watchers[c] && watchers[c].delete(re); unlisten(); };
        },
        doc(id) {
          id = String(id);
          const write = async (op, data) => {
            const w = { hid: householdId, c, id, op, data: data || null, at: new Date().toISOString() };
            const error = (typeof navigator !== "undefined" && navigator.onLine === false) ? { message: "offline" } : await sendWrite(w);
            if (!error) { await applyLocal(c, id, op, data); return; }
            if (offline(error) && (await idb())) { await local.queue(w); await applyLocal(c, id, op, data); return; }
            fail(error);
          };
          return {
            id,
            set: (data) => write("set", data),
            update: (fields) => write("update", fields),
            delete: () => write("delete"),
          };
        },
      };
    }
    // the app also writes by path, db.doc("items/12"), as the artifact runtime allows (Dec 3, 2026: this was missing,
    // so every path write on the hosted app failed)
    const db = { collection: (c) => query(c), doc: (p) => { const s = String(p); const k = s.indexOf("/"); return query(s.slice(0, k)).doc(s.slice(k + 1)); } };
    const user = { can: async (what) => (what === "data.write" ? role !== "viewer" : true) };
    const assets = {
      async upload(file) {
        const path = householdId + "/" + Date.now() + "-" + (file.name || "image").replace(/[^\w.]+/g, "_");
        if (vk) { // private house: the picture is sealed here; the app shows it through the vault:// resolver below
          const { error } = await sb.storage.from("paintings").upload(path, await V.sealBlob(vk, file), { contentType: "application/octet-stream" });
          if (error) throw error; return { id: path, url: "vault://" + path };
        }
        const { error } = await sb.storage.from("paintings").upload(path, file);
        if (error) throw error;
        // a private bucket: the link is signed for a year and only works for this household's members' sessions to create
        const { data, error: e2 } = await sb.storage.from("paintings").createSignedUrl(path, 60 * 60 * 24 * 365);
        if (e2) throw e2;
        return { id: path, url: data.signedUrl };
      },
    };
    // pictures of a private house: <img src="vault://path"> is fetched, opened with the house key and shown from memory
    if (vk && typeof document !== "undefined" && typeof MutationObserver !== "undefined") {
      const shown = {}, typeOf = (p) => (/\.png$/i.test(p) ? "image/png" : /\.svg$/i.test(p) ? "image/svg+xml" : /\.webp$/i.test(p) ? "image/webp" : "image/jpeg");
      const blobUrl = (path) => shown[path] || (shown[path] = sb.storage.from("paintings").download(path).then(({ data, error }) => { if (error) throw error; return V.openBlob(vk, data, typeOf(path)); }).then((b) => URL.createObjectURL(b)));
      const fix = (root2) => {
        (root2.querySelectorAll ? root2 : document).querySelectorAll('img[src^="vault://"]').forEach((img) => { const p = img.getAttribute("src").slice(8); img.dataset.vsrc = "vault://" + p; img.removeAttribute("src"); blobUrl(p).then((u) => (img.src = u)).catch(() => {}); });
        (root2.querySelectorAll ? root2 : document).querySelectorAll('[style*="vault://"]').forEach((el) => { const m = el.getAttribute("style").match(/vault:\/\/([^'")]+)/); if (!m) return; const st = el.getAttribute("style"); el.dataset.vbg = "vault://" + m[1]; el.setAttribute("style", st.replace(/url\(['"]?vault:\/\/[^'")]+['"]?\)/, "none")); blobUrl(m[1]).then((u) => (el.style.backgroundImage = "url('" + u + "')")).catch(() => {}); });
      };
      const start = () => { fix(document); new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => n.nodeType === 1 && fix(n)))).observe(document.body, { childList: true, subtree: true }); };
      if (document.body) start(); else addEventListener("DOMContentLoaded", start);
      root.HOMEHUB_VAULT_BLOB = blobUrl; // the app fetches a private picture's bytes through this
    }
    // reading pictures: on this device (free, private, plainer) or with the site's cloud reader (functions/api/read.js).
    // A private house reads on the device unless the person agrees, each time, to send a picture to the cloud.
    const readerMode = () => { let m = null; try { m = localStorage.getItem("hh-reader"); } catch (e) {} return m || (vk ? "device" : "cloud"); };
    const isReceiptAsk = (prompt) => /Reply with JSON only/.test(prompt) && /"lines"/.test(prompt);
    const toDataUrl = (b) => new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(b); });
    const sample = async (prompt, o) => {
      const imgs = (o && o.images) || [];
      if (imgs.length && readerMode() === "device" && isReceiptAsk(prompt) && root.HomeHubReader) return { text: await root.HomeHubReader.read(imgs, o && o.onProgress) };
      if (vk && !(typeof confirm === "function" && confirm(imgs.length ? "This is a private house. Send this picture to HomeHub's cloud reader to be read? It is not kept there, but it does leave this device." : "This is a private house. Send what you typed to HomeHub's cloud helper to be sorted? It is not kept there, but it does leave this device."))) {
        const e = new Error("kept on this device"); e.code = "not_granted"; throw e; }
      const { data } = await sb.auth.getSession(); const token = data && data.session && data.session.access_token;
      const images = await Promise.all(((o && o.images) || []).slice(0, 3).map((b) => typeof b === "string" ? b : toDataUrl(b)));
      const r = await fetch("api/read", { method: "POST", headers: { "content-type": "application/json", Authorization: "Bearer " + token }, body: JSON.stringify({ prompt, images }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { const e = new Error(j.error || "the reader is not available"); e.code = "reader"; throw e; }
      return { text: j.text };
    };
    sample.limits = async () => ({ images: true });
    // saving a file to the person's own device (a house copy, a calendar file): the phone's share sheet where it has one,
    // otherwise an ordinary download. Nothing passes through any server.
    const downloads = { async save({ filename, data }) {
      const blob = data instanceof Blob ? data : new Blob([data]); const file = typeof File === "function" ? new File([blob], filename, { type: blob.type || "application/octet-stream" }) : null;
      if (file && navigator.canShare && navigator.canShare({ files: [file] }) && /iPhone|iPad|Android/i.test(navigator.userAgent || "")) { try { await navigator.share({ files: [file], title: filename }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    } };
    return { use: async (k) => (k === "db" ? db : k === "user" ? user : k === "assets" ? assets : k === "sample" ? sample : k === "downloads" ? downloads : null) };
  }
  root.HomeHubHosted = { makeClaude, forgetLocal: (hid) => local.forget(hid) };
  if (typeof module !== "undefined") module.exports = { makeClaude, forgetLocal: (hid) => local.forget(hid) };
})(typeof window !== "undefined" ? window : globalThis);
