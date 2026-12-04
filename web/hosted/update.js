/* HomeHub hosted: knows when a newer version is live and offers one tap to get it (Robin, Dec 3, 2026). The Android app and
   the iPhone home screen app both load this site, so they update when this does. Checks when the app opens, when it comes
   back to the front, and every 10 minutes. Never reloads by itself: it asks, so nothing is lost mid edit. */
(function () {
  const mine = (window.HOMEHUB_BUILD || {}).version;
  if (!mine) return;
  let shown = false;
  function banner(v) {
    if (shown) return; shown = true;
    const el = document.createElement("div"); el.setAttribute("role", "status");
    el.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);top:max(12px,env(safe-area-inset-top));z-index:120;width:min(420px,92vw);display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:16px;background:linear-gradient(180deg,#f3e9d4,#e8dbbf);color:#2a1f19;box-shadow:0 14px 34px rgba(0,0,0,.5);font:600 15px Figtree,system-ui,sans-serif";
    el.innerHTML = '<span style="flex:1">A new HomeHub is ready.</span><button type="button" style="border:0;border-radius:999px;padding:9px 16px;background:linear-gradient(180deg,#8e2c3a,#6e1f2b);color:#fbefdc;font:700 14px Figtree,system-ui,sans-serif;cursor:pointer">Update</button>';
    el.querySelector("button").onclick = async () => {
      /* v0.28.0: keep what the phone already has. Fetch the new version's helper, wait (up to 8 s) for it to take over,
         then reload. Wiping every saved file first made a weak signal show an empty page. */
      const b = el.querySelector("button"); b.disabled = true; b.textContent = "Updating";
      try {
        const sw = navigator.serviceWorker;
        if (sw && sw.controller) {
          const took = new Promise((res) => { sw.addEventListener("controllerchange", res, { once: true }); setTimeout(res, 8000); });
          const rs = await sw.getRegistrations(); await Promise.all(rs.map((r) => r.update().catch(() => {})));
          await took;
        }
      } catch (e) {}
      location.reload();
    };
    document.body.appendChild(el);
  }
  async function check(loud) {
    try {
      const r = await fetch("version.json?t=" + Date.now(), { cache: "no-store" });
      if (!r.ok) return "error";
      const j = await r.json();
      if (j.version && j.version !== mine) { banner(j.version); return "newer"; }
      return "current";
    } catch (e) { return "error"; }
  }
  window.HomeHubUpdate = { check };
  addEventListener("load", () => setTimeout(check, 4000));
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") check(); });
  setInterval(check, 10 * 60 * 1000);
})();
