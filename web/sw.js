const C="homehub-v1";
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(["./","index.html","hosted/claude-shim.js","hosted/boot.js","manifest.webmanifest"])));});
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url); if(e.request.method!=="GET"||u.origin!==location.origin) return;
  e.respondWith(fetch(e.request).then(r=>{const k=r.clone(); caches.open(C).then(c=>c.put(e.request,k)); return r;}).catch(()=>caches.match(e.request)));});
