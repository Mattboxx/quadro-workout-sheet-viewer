// Cache the app shell only. OAuth and Sheets requests always go over the network.
const CACHE = 'scheda-app-16';
const FILES = ['./', './index.html', './apri-quadro.js', './config.js', './google.js', './manifest.webmanifest',
  './fogli/', './fogli/index.html', './fogli/app.css', './fogli/app.js', './fogli/workbook.js', './fogli/fflate.js',
  './fogli/google-live.js', './fogli/icon.svg', './fogli/expressions.js', './fogli/charts.js', './fogli/timer.js'];
const ALLOWED = new Set(FILES.map(path => new URL(path, self.registration.scope).href));
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key !== CACHE && (key === 'scheda-v1' || key.startsWith('scheda-app-')))
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request, address = new URL(request.url);
  if (request.method !== 'GET' || address.origin !== self.location.origin) return;
  const allowedUrl = new URL(address.pathname, self.registration.scope).href;
  if (!ALLOWED.has(allowedUrl)) return;
  event.respondWith(fetch(request).then(response => {
    if (response.ok && response.type === 'basic') {
      const copy = response.clone();
      caches.open(CACHE).then(cache => cache.put(allowedUrl, copy)).catch(() => {});
    }
    return response;
  }).catch(async () => (await caches.match(allowedUrl)) || Response.error()));
});
