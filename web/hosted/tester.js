/* HomeHub hosted: Help improve HomeHub (Robin, Dec 5, 2026). Off unless the person turned the switch on in the Office. When
   on, it keeps contents free notes about what they did and what got stuck, and sends them to the team. It never records the
   contents of the house: no item names, money, notes, member names, receipts or photos, and no keystrokes. The person turns
   it on once; it does not ask again per event, and they can turn it off in the Office. One session id, random, not a name. */
(function () {
  "use strict";
  var KEY = "hh-tester", SIDK = "hh-tester-sid";
  var on = false; try { on = localStorage.getItem(KEY) === "1"; } catch (e) {}
  var queue = [], sid = "", lastView = "", lastAt = Date.now();

  function makeSid() { if (sid) return sid; try { sid = sessionStorage.getItem(SIDK) || ""; } catch (e) {} if (!sid) { sid = Math.random().toString(36).slice(2, 10); try { sessionStorage.setItem(SIDK, sid); } catch (e) {} } return sid; }
  function meta() { var b = window.HOMEHUB_BUILD || {};
    return { v: b.version || "", platform: /Android/i.test(navigator.userAgent) ? "android" : /iPhone|iPad/i.test(navigator.userAgent) ? "ios" : "web",
      standalone: !!(window.matchMedia && matchMedia("(display-mode: standalone)").matches) || !!navigator.standalone,
      vw: innerWidth, vh: innerHeight, theme: (document.documentElement.getAttribute("data-theme") || (window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")), session: makeSid(), lang: navigator.language || "" }; }
  function pushEv(t, data) { if (!on) return; data = data || {}; var e = { t: String(t).slice(0, 24), at: new Date().toISOString() };
    ["view", "from", "step", "kind", "ok", "code", "msg", "where"].forEach(function (k) { if (data[k] != null) e[k] = typeof data[k] === "number" ? data[k] : String(data[k]).slice(0, 200); });
    if (typeof data.ms === "number") e.ms = Math.round(data.ms);
    queue.push(e); if (queue.length >= 40) send(false); }
  function send(beacon) { if (!on || !queue.length) return; var body = JSON.stringify({ meta: meta(), events: queue.splice(0, 200) });
    try { if (beacon && navigator.sendBeacon) { navigator.sendBeacon("api/report", new Blob([body], { type: "application/json" })); return; }
      fetch("api/report", { method: "POST", headers: { "content-type": "application/json" }, body: body, keepalive: true }).catch(function () {}); } catch (e) {} }
  function view() { return (location.hash || "#foyer").slice(1).split("-")[0] || "foyer"; }

  addEventListener("hashchange", function () { var v = view(), now = Date.now(); pushEv("nav", { view: v, from: lastView, ms: now - lastAt }); lastView = v; lastAt = now; });
  addEventListener("error", function (e) { pushEv("error", { msg: (e && e.message) || "error", where: (e && e.filename ? String(e.filename).split("/").pop() : "") + ":" + ((e && e.lineno) || 0) }); });
  addEventListener("unhandledrejection", function (e) { pushEv("reject", { msg: String((e && e.reason && e.reason.message) || (e && e.reason) || "rejection").slice(0, 200) }); });
  addEventListener("pagehide", function () { send(true); });
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") send(true); });
  setInterval(function () { send(false); }, 60000);
  addEventListener("load", function () { lastView = view(); lastAt = Date.now(); if (on) pushEv("open", { view: lastView }); });

  window.HHReport = { is: function () { return on; }, ev: pushEv,
    set: function (v) { on = !!v; try { localStorage.setItem(KEY, v ? "1" : "0"); } catch (e) {} if (on) { lastView = view(); lastAt = Date.now(); pushEv("on", { view: lastView }); } } };
})();
