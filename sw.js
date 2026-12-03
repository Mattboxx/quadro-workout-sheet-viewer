// Cache the app shell only. OAuth and Sheets requests always go over the network.
const CACHE_PREFIX = 'quadro-shell:' + self.registration.scope + ':';
const CACHE = CACHE_PREFIX + '27';
const FILES = ['./', './index.html', './apri-quadro.js', './config.js', './google.js', './google.js?v=22', './manifest.webmanifest',
  './fogli/', './fogli/index.html', './fogli/app.css?v=26', './fogli/app.js?v=27', './fogli/workbook.js', './fogli/fflate.js',
  './fogli/google-live.js?v=22', './fogli/icon.svg', './fogli/expressions.js', './fogli/charts.js', './fogli/timer.js?v=22'];
const ALLOWED = new Set(FILES.map(path => new URL(path, self.registration.scope).href));
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key !== CACHE && key.startsWith(CACHE_PREFIX))
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request, address = new URL(request.url);
  if (request.method !== 'GET' || address.origin !== self.location.origin) return;
  const allowedUrl = request.mode === 'navigate' ? address.origin + address.pathname : address.href;
  if (!ALLOWED.has(allowedUrl)) return;
  event.respondWith(fetch(request, { cache: request.mode === 'navigate' ? 'no-cache' : 'default' }).then(response => {
    if (response.ok && response.type === 'basic') {
      const copy = response.clone();
      caches.open(CACHE).then(cache => cache.put(allowedUrl, copy)).catch(() => {});
    }
    return response;
  }).catch(async () => (await (await caches.open(CACHE)).match(allowedUrl)) || Response.error()));
});
