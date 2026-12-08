// Cache the app shell only. OAuth and Sheets requests always go over the network.
const CACHE_PREFIX = 'quadro-shell:' + self.registration.scope + ':';
const CACHE = CACHE_PREFIX + '47';
const FILES = ['./', './index.html', './apri-quadro.js', './config.js', './i18n.js', './google.js?v=47',
  './manifest.webmanifest', './icon-180.png?v=37', './icon-192.png?v=37', './icon-512.png?v=37', './icon-maskable-512.png?v=37',
  './privacy.html', './fogli/', './fogli/index.html', './fogli/redirect.js',
  './sheets/', './sheets/index.html', './sheets/app.css?v=44', './sheets/app.js?v=47', './sheets/workbook.js', './sheets/fflate.js',
  './sheets/history.js?v=47', './sheets/google-live.js?v=47', './sheets/icon.svg?v=37', './sheets/expressions.js', './sheets/charts.js', './sheets/timer.js'];
const ALLOWED = new Set(FILES.map(path => new URL(path, self.registration.scope).href));
self.addEventListener('install', event => {
  const resources = FILES.map(path => new Request(new URL(path,self.registration.scope),{ cache:'reload' }));
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(resources)).then(() => self.skipWaiting()));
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
  event.respondWith((async () => {
    try {
      const cached = await (await caches.open(CACHE)).match(allowedUrl);
      if (cached) return cached;
    } catch {}
    return fetch(request);
  })());
});
