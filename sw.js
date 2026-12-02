// Cache the app shell only. OAuth and Sheets requests always go over the network.
const CACHE = 'scheda-app-7';
const FILES = ['./', './index.html', './app.css', './app.js', './engine.js', './config.js', './google.js', './imprint.js',
  './sync.js', './manifest.webmanifest', './icon.svg', './icon-180.png', './icon-192.png', './icon-512.png', './programmi/esempio.json'];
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
  const home = new URL('./index.html', self.registration.scope).href;
  const page = request.mode === 'navigate' && (address.pathname === new URL(self.registration.scope).pathname || address.pathname === new URL(home).pathname);
  if (!page && !ALLOWED.has(address.href)) return;
  event.respondWith(fetch(request).then(response => {
    if (response.ok && response.type === 'basic') {
      const copy = response.clone();
      caches.open(CACHE).then(cache => cache.put(page ? home : address.href, copy)).catch(() => {});
    }
    return response;
  }).catch(async () => (await caches.match(page ? home : address.href)) || Response.error()));
});
