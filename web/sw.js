const C="homehub-0.55.0";
/* v0.30.1 (Robin, Dec 4: Gio's Android app went to a "site may be down or moved" page after tapping Terms, then every open
   failed). Cause: Cloudflare answers /index.html with a redirect to /, the helper saved that redirect and handed it back for
   every page load, and browsers refuse a redirected answer to a page load. Now: the app page is saved as "./" and any
   redirected answer is rebuilt as a plain one before it is saved or served. Only the app page itself opens from the phone;
   other pages (terms, privacy, setup, connect) come from the network and fall back to a saved copy, then to a calm offline
   note. Pictures, icons, fonts and pinned libraries: saved copy first, refreshed quietly. */
const CORE=["./","hosted/claude-shim.js","hosted/signin.js","hosted/boot.js","hosted/update.js","hosted/vault.js","hosted/reader-local.js","manifest.webmanifest"];
const plain=async r=>{ if(!r||!r.redirected) return r; const b=await r.blob(); return new Response(b,{status:r.status,statusText:r.statusText,headers:r.headers}); };
const put=async(c,req,r)=>{ r=await plain(r); if(r&&(r.ok||r.type==="opaque")) await c.put(req,r.clone()); return r; };
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil((async()=>{const c=await caches.open(C);
  await Promise.all(CORE.map(async u=>{const q=new Request(u,{cache:"reload"}); await put(c,q,await fetch(q));}));
  try{ const q="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0"; await put(c,q,await fetch(q)); }catch(x){} })());});
const KEEP=u=>{try{const x=new URL(u);return x.origin!==location.origin||/^\/(kit|icons|art)\//.test(x.pathname);}catch(e){return false;}};
/* v0.55.0 (Robin, Dec 7: "it slowed down my phone"): every open re-downloaded each saved picture, the sign in library and
   the font files in the background, about 25 downloads a visit for files that almost never change. Pinned files (the
   library at its version number, Google's font files) are never fetched again; pictures and icons at most once a day. */
const FIXED=u=>/^https:\/\/(fonts\.gstatic\.com\/|cdn\.jsdelivr\.net\/npm\/(@[^/]+\/)?[^/@]+@\d)/.test(u);
const FRESH=r=>{ const t=Date.parse((r.headers&&r.headers.get("date"))||""); return !!t&&Date.now()-t<864e5; };
self.addEventListener("activate",e=>e.waitUntil((async()=>{const ks=(await caches.keys()).filter(k=>k!==C); const nc=await caches.open(C);
  for(const k of ks){ try{ const oc=await caches.open(k); for(const req of await oc.keys()){ if(KEEP(req.url)&&!(await nc.match(req))){ const r=await oc.match(req); if(r&&!r.redirected) await nc.put(req,r); } } }catch(x){} }
  await Promise.all(ks.map(k=>caches.delete(k))); await self.clients.claim(); })()));
self.addEventListener("push",e=>{let d={};try{d=e.data.json();}catch(x){d={title:"HomeHub",body:e.data?e.data.text():""};}
  e.waitUntil(self.registration.showNotification(d.title||"HomeHub",{body:d.body||"",tag:d.tag||undefined,icon:"icons/icon-192.png",badge:"icons/icon-192.png",data:{url:d.url||"./#foyer"}}));});
self.addEventListener("notificationclick",e=>{e.notification.close();const u=new URL(e.notification.data&&e.notification.data.url||"./#foyer",self.registration.scope).href;
  e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(L=>{for(const c of L){if("focus" in c){c.navigate(u);return c.focus();}} return clients.openWindow(u);}));});
const OFF='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>HomeHub</title><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#120d0a;color:#f3e9d4;font:16px/1.5 system-ui,sans-serif;text-align:center;padding:24px"><div><p style="font-size:20px;margin:0 0 8px">This page needs a connection.</p><p style="opacity:.75;margin:0 0 20px">Your house is still here.</p><a href="./#foyer" style="color:#f3b960">Back to your house</a></div>';
const timed=(p,ms)=>new Promise((res,rej)=>{const t=setTimeout(()=>rej(new Error("slow")),ms); p.then(v=>{clearTimeout(t);res(v);},x=>{clearTimeout(t);rej(x);});});
self.addEventListener("fetch",e=>{const q=e.request, u=new URL(q.url); if(q.method!=="GET") return; if(u.origin!==location.origin&&!/^https:\/\/(cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com)$/.test(u.origin)) return; if(u.pathname.startsWith("/api/")||u.pathname==="/version.json"||u.pathname==="/mcp") return;
  if(q.mode==="navigate"){
    const shell=u.origin===location.origin&&(u.pathname==="/"||u.pathname==="/index.html");
    e.respondWith((async()=>{ const c=await caches.open(C);
      if(shell){ const hit=await c.match("./"); if(hit) return plain(hit);
        try{ return await timed(fetch(q).then(r=>put(c,"./",r)),6000); }catch(x){ return new Response(OFF,{headers:{"Content-Type":"text/html; charset=utf-8"}}); } }
      try{ return await timed(fetch(q).then(r=>put(c,q,r)),6000); }
      catch(x){ const hit=await c.match(q,{ignoreSearch:true}); return hit?plain(hit):new Response(OFF,{headers:{"Content-Type":"text/html; charset=utf-8"}}); } })());
    return; }
  e.respondWith((async()=>{ const c=await caches.open(C); const hit=await c.match(q);
    const net=()=>fetch(q).then(r=>put(c,q,r));
    if(hit){ if(KEEP(q.url)&&!FIXED(q.url)&&!FRESH(hit)) e.waitUntil(net().catch(()=>{})); return plain(hit); }
    try{ return await timed(net(),6000); }catch(x){ return Response.error(); } })());});
