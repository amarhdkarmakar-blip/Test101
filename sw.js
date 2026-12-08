const CACHE = 'aniwave-v10';
const ASSETS = ['./', './index.html', './css/style.css', './js/api.js', './js/app.js', './js/quotes.js', './manifest.json'];
self.addEventListener('install', e => {
  // Cache each asset independently: one failed fetch must not abort the
  // whole install (that would leave the old worker in control forever).
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(
    ASSETS.map(a => c.add(a).catch(() => {}))
  )).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // API responses are never cached by the SW: the app fetches them live
  // (js/api.js handles in-memory caching + throttling + offline fallback;
  //  js/quotes.js caches Animechan quotes in localStorage with a TTL).
  // YouTube (iframe_api script + trailer embeds) also bypasses the SW
  // entirely — routing embeds through the cache-first handler breaks
  // trailer playback.
  if (e.request.url.includes('api.jikan.moe') || e.request.url.includes('api.animechan.io') ||
      e.request.url.includes('youtube.com') || e.request.url.includes('youtube-nocookie.com')) {
    e.respondWith(fetch(e.request));
    return;
  }
  const url = new URL(e.request.url);
  const isAppShell = e.request.mode === 'navigate' ||
    (url.origin === self.location.origin && /\.(?:html|js|css)$/.test(url.pathname));
  if (isAppShell) {
    // Network-first for the HTML shell and JS/CSS so code updates reach
    // users immediately instead of being trapped in a stale cache.
    e.respondWith(fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request).then(cached => cached || caches.match('./index.html'))));
    return;
  }
  // Cache-first (with runtime caching) for images, fonts and other assets.
  e.respondWith(caches.match(e.request).then(cached => cached || fetch(e.request).then(res => {
    const copy = res.clone();
    caches.open(CACHE).then(c => c.put(e.request, copy));
    return res;
  }).catch(() => caches.match('./index.html'))));
});
