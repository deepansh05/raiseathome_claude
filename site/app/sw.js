// Raise at Home parent app: keeps the app screen available when the network is slow or offline.
// Scope is /app/ only, so the website's own pages are not affected. Class data always comes live from Firebase.
const CACHE = 'rah-app-9254c6e2';
const SHELL = ['./', 'app.css?v=9254c6e2', 'app.js?v=9254c6e2', '../js/chat-data.js?v=9254c6e2', 'icons/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('rah-app-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // network first, cached copy if offline
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: false }).then(r => r || caches.match('./'))));
});
