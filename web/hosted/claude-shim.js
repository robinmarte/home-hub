/* HomeHub hosted adapter (docs/hosting-plan.md, step 1). The app talks to its data through window.claude.use("db"),
   the artifact runtime's interface. Outside claude.ai this file provides the same small interface on top of a
   Supabase client, so app/index.html runs unchanged in both places:
     db.collection(c)[.orderBy(f,"desc")][.limit(n)].onSnapshot(ok, err)
     db.collection(c).doc(id).set(data) / .update(fields) / .delete()
   plus use("user").can("data.write") and use("assets").upload(file). It never moves money; it stores documents. */
(function (root) {
  function makeClaude(sb, householdId, opts) {
    opts = opts || {};
    const role = opts.role || "member";
    const rows = (c) => sb.from("docs").select("id,data,updated_at").eq("household_id", householdId).eq("collection", c);
    function query(c, order, lim) {
      return {
        orderBy: (f, dir) => query(c, { f, desc: dir === "desc" }, lim),
        limit: (n) => query(c, order, n),
        where: () => query(c, order, lim),
        onSnapshot(ok, err) {
          let live = true;
          const load = async () => {
            const { data, error } = await rows(c);
            if (!live) return;
            if (error) { err && err(error); return; }
            let L = data.map((r) => ({ id: r.id, d: r.data }));
            if (order) L.sort((a, b) => String(a.d[order.f] ?? "").localeCompare(String(b.d[order.f] ?? "")) * (order.desc ? -1 : 1));
            if (lim) L = L.slice(0, lim);
            ok({ docs: L.map((r) => ({ id: r.id, data: () => r.d })), metadata: { fromCache: false } });
          };
          load();
          const ch = sb.channel("docs-" + c + "-" + Math.random().toString(36).slice(2, 7))
            .on("postgres_changes", { event: "*", schema: "public", table: "docs", filter: "household_id=eq." + householdId }, (p) => {
              const rec = p.new && p.new.collection ? p.new : p.old;
              if (!rec || rec.collection === c || !rec.collection) load();
            }).subscribe();
          return () => { live = false; sb.removeChannel(ch); };
        },
        doc(id) {
          const key = { household_id: householdId, collection: c, id: String(id) };
          const fail = (error) => { const e = new Error(error.message || "write failed"); e.code = error.code === "42501" ? "invalid_argument" : "unavailable"; throw e; };
          return {
            id: String(id),
            async set(data) { const { error } = await sb.from("docs").upsert({ ...key, data, updated_at: new Date().toISOString() }); if (error) fail(error); },
            async update(fields) {
              const { data: cur, error: e1 } = await sb.from("docs").select("data").match(key).maybeSingle();
              if (e1) fail(e1); if (!cur) fail({ message: "missing document" });
              const { error } = await sb.from("docs").update({ data: { ...cur.data, ...fields }, updated_at: new Date().toISOString() }).match(key);
              if (error) fail(error);
            },
            async delete() { const { error } = await sb.from("docs").delete().match(key); if (error) fail(error); },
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
        const { error } = await sb.storage.from("paintings").upload(path, file);
        if (error) throw error;
        // a private bucket: the link is signed for a year and only works for this household's members' sessions to create
        const { data, error: e2 } = await sb.storage.from("paintings").createSignedUrl(path, 60 * 60 * 24 * 365);
        if (e2) throw e2;
        return { id: path, url: data.signedUrl };
      },
    };
    // reading pictures on the hosted app: the site's own free reader (functions/api/read.js)
    const toDataUrl = (b) => new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(b); });
    const sample = async (prompt, o) => {
      const { data } = await sb.auth.getSession(); const token = data && data.session && data.session.access_token;
      const images = await Promise.all(((o && o.images) || []).slice(0, 3).map((b) => typeof b === "string" ? b : toDataUrl(b)));
      const r = await fetch("api/read", { method: "POST", headers: { "content-type": "application/json", Authorization: "Bearer " + token }, body: JSON.stringify({ prompt, images }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { const e = new Error(j.error || "the reader is not available"); e.code = "reader"; throw e; }
      return { text: j.text };
    };
    sample.limits = async () => ({ images: true });
    return { use: async (k) => (k === "db" ? db : k === "user" ? user : k === "assets" ? assets : k === "sample" ? sample : null) };
  }
  root.HomeHubHosted = { makeClaude };
  if (typeof module !== "undefined") module.exports = { makeClaude };
})(typeof window !== "undefined" ? window : globalThis);
