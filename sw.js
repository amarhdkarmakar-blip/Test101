const CACHE = 'aniwave-v8';
const ASSETS = ['./', './index.html', './css/style.css', './js/api.js', './js/app.js', './js/quotes.js', './manifest.json'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // API responses are never cached by the SW: the app fetches them live
  // (js/api.js handles in-memory caching + throttling + offline fallback;
  //  js/quotes.js caches Animechan quotes in localStorage with a TTL).
  if (e.request.url.includes('api.jikan.moe') || e.request.url.includes('api.animechan.io')) {
    e.respondWith(fetch(e.request));
    return;
  }
  e.respondWith(caches.match(e.request).then(cached => cached || fetch(e.request).then(res => {
    const copy = res.clone();
    caches.open(CACHE).then(c => c.put(e.request, copy));
    return res;
  }).catch(() => caches.match('./index.html'))));
});
