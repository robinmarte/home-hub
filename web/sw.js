const C="homehub-0.28.0";
/* v0.28.0 (Robin, Dec 4: the iPhone app sat on "cannot be reached" and showed nothing after Update on a weak signal):
   the app opens from what is already on the phone. Each version's helper saves that version's app files when it installs
   and serves them straight from the phone; a new version arrives as a new helper (the browser checks on every open, and
   the update banner asks for it). Pictures, icons, fonts and pinned libraries: saved copy first, refreshed quietly. Only
   files never saved go to the network, for 6 s at most. An update brings over what the last version saved. */
const CORE=["./","index.html","hosted/claude-shim.js","hosted/signin.js","hosted/boot.js","hosted/update.js","hosted/vault.js","hosted/reader-local.js","manifest.webmanifest"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:"reload"})))).then(()=>caches.open(C)).then(c=>c.add("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0").catch(()=>{})));});
const KEEP=u=>{try{const x=new URL(u);return x.origin!==location.origin||/^\/(kit|icons)\//.test(x.pathname);}catch(e){return false;}};
self.addEventListener("activate",e=>e.waitUntil((async()=>{const ks=(await caches.keys()).filter(k=>k!==C); const nc=await caches.open(C);
  for(const k of ks){ try{ const oc=await caches.open(k); for(const req of await oc.keys()){ if(KEEP(req.url)&&!(await nc.match(req))){ const r=await oc.match(req); if(r) await nc.put(req,r); } } }catch(x){} }
  await Promise.all(ks.map(k=>caches.delete(k))); await self.clients.claim(); })()));
self.addEventListener("push",e=>{let d={};try{d=e.data.json();}catch(x){d={title:"HomeHub",body:e.data?e.data.text():""};}
  e.waitUntil(self.registration.showNotification(d.title||"HomeHub",{body:d.body||"",tag:d.tag||undefined,icon:"icons/icon-192.png",badge:"icons/icon-192.png",data:{url:d.url||"./#foyer"}}));});
self.addEventListener("notificationclick",e=>{e.notification.close();const u=new URL(e.notification.data&&e.notification.data.url||"./#foyer",self.registration.scope).href;
  e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(L=>{for(const c of L){if("focus" in c){c.navigate(u);return c.focus();}} return clients.openWindow(u);}));});
self.addEventListener("fetch",e=>{const u=new URL(e.request.url); if(e.request.method!=="GET") return; if(u.origin!==location.origin&&!/^https:\/\/(cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com)$/.test(u.origin)) return; if(u.pathname.startsWith("/api/")||u.pathname==="/version.json") return;
  const save=r=>{ if(r&&(r.ok||r.type==="opaque")){const k=r.clone(); caches.open(C).then(c=>c.put(e.request,k)).catch(()=>{});} return r; };
  const nav=e.request.mode==="navigate"; const key=nav?"index.html":e.request;
  const net=()=>fetch(e.request).then(save);
  e.respondWith(caches.match(key,{ignoreSearch:nav}).then(hit=>{
    if(hit){ if(KEEP(e.request.url)) e.waitUntil(net().catch(()=>{})); return hit; }
    return new Promise(res=>{ let done=false; const t=setTimeout(()=>{ if(!done){ done=true; res(Response.error()); } },6000);
      net().then(r=>{ if(!done){ done=true; clearTimeout(t); res(r); } }).catch(()=>{ if(!done){ done=true; clearTimeout(t); res(Response.error()); } }); }); }));});
