// Raise at Home service worker: lets the site install as an app and shows a
// friendly page when offline. Always tries the network first, so visitors
// never see an old version of a page while they are online.
const CACHE = 'rah-08d2b1ad';
const PRECACHE = ['offline.html', 'css/site.css', 'img/logo.png', 'img/icons/icon-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('rah-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  // only same-site GETs; leave logins, forms, videos and other sites alone
  if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range') || u.pathname.startsWith('/media/')) return;
  e.respondWith(fetch(r).then(res => {
    if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); }
    return res;
  }).catch(() => caches.match(r, { ignoreSearch: r.mode !== 'navigate' })
    .then(hit => hit || (r.mode === 'navigate' ? caches.match('offline.html') : Response.error()))));
});
