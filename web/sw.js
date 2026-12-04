const C="homehub-0.16.0";
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(["./","index.html","hosted/claude-shim.js","hosted/signin.js","hosted/boot.js","hosted/update.js","hosted/vault.js","hosted/reader-local.js","manifest.webmanifest"])).then(()=>caches.open(C)).then(c=>c.add("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0").catch(()=>{})));});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("push",e=>{let d={};try{d=e.data.json();}catch(x){d={title:"HomeHub",body:e.data?e.data.text():""};}
  e.waitUntil(self.registration.showNotification(d.title||"HomeHub",{body:d.body||"",tag:d.tag||undefined,icon:"icons/icon-192.png",badge:"icons/icon-192.png",data:{url:d.url||"./#foyer"}}));});
self.addEventListener("notificationclick",e=>{e.notification.close();const u=new URL(e.notification.data&&e.notification.data.url||"./#foyer",self.registration.scope).href;
  e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(L=>{for(const c of L){if("focus" in c){c.navigate(u);return c.focus();}} return clients.openWindow(u);}));});
self.addEventListener("fetch",e=>{const u=new URL(e.request.url); if(e.request.method!=="GET") return; if(u.origin!==location.origin&&!/^https:\/\/(cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com)$/.test(u.origin)) return; if(u.pathname.startsWith("/api/")||u.pathname==="/version.json") return;
  e.respondWith(fetch(e.request).then(r=>{const k=r.clone(); caches.open(C).then(c=>c.put(e.request,k)); return r;}).catch(()=>caches.match(e.request)));});
