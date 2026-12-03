// Cache the app shell only. OAuth and Sheets requests always go over the network.
const CACHE_PREFIX = 'quadro-shell:' + self.registration.scope + ':';
const CACHE = CACHE_PREFIX + '29';
const FILES = ['./', './index.html', './apri-quadro.js', './config.js', './i18n.js', './google.js', './google.js?v=29',
  './manifest.webmanifest', './privacy.html', './fogli/', './fogli/index.html', './fogli/redirect.js',
  './sheets/', './sheets/index.html', './sheets/app.css?v=29', './sheets/app.js', './sheets/workbook.js', './sheets/fflate.js',
  './sheets/google-live.js', './sheets/icon.svg', './sheets/expressions.js', './sheets/charts.js', './sheets/timer.js'];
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
