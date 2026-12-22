// Macht die App ohne Internet nutzbar. Bei einer neuen Version die Zahl erhöhen.
const V='spieleabend-v1',FILES=['./','index.html','stil.css','schrift.css','games.js','logik.js','speicher.js','app.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('spieleabend-')&&x!==V).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>r||c.match('index.html')))))});
