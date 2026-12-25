/* Offline-Speicher. Bei jeder neuen Version die Nummer erhöhen. */
const VERSION = 'spieleabend-v20';
const FILES = ["./", "index.html", "stil.css", "schrift.css", "games.js", "logik.js", "speicher.js", "kalender.js", "app.js", "teilen.js", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
/* Nur eigene alte Speicher löschen: Auf derselben Adresse liegen auch andere Apps. */
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('spieleabend') && x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async c => (await c.match(e.request.mode === 'navigate' ? 'index.html' : e.request, { ignoreSearch: true })) || fetch(e.request)));
});
