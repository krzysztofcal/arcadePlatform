// The Netlify build supplies two content-versioned allowlists of public static files.
const prefix = 'arcade-poker-offline-';
const lobby = '/poker/index.html';
const play = '/poker/offline/play.html';
const files = new Map();
for (const pack of packs) {
  for (const path of pack.files) files.set(path, prefix + pack.version);
}

async function complete(pack, repair) {
  const cache = await caches.open(prefix + pack.version);
  const saved = new Set((await cache.keys()).map(key => new URL(key.url).pathname));
  const missing = pack.files.filter(path => !saved.has(path));
  if (!missing.length) return true;
  if (!repair) return false;
  await cache.addAll(missing.map(path => new Request(path, { credentials: 'omit', cache: 'no-cache' })));
  return true;
}
self.addEventListener('install', event => {
  event.waitUntil(Promise.all(packs.map(pack => complete(pack, true))));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith(prefix) && !packs.some(pack => prefix + pack.version === key))
    .map(key => caches.delete(key)))));
});
self.addEventListener('message', event => {
  if (event.data !== 'poker-pack-ready' && event.data !== 'poker-pack-repair') return;
  event.waitUntil(Promise.all(packs.map(pack => complete(pack, event.data === 'poker-pack-repair')))
    .then(results => { if (event.ports[0]) event.ports[0].postMessage(results.every(Boolean)); }));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const path = url.pathname === '/poker/' ? lobby : url.pathname;
  if (!files.has(path) || (path !== lobby && url.search)) return;

  // Keep the isolated table and its assets together. Other pages always use
  // the network. Only lobby navigation and its static files have a fallback.
  const source = request.referrer && new URL(request.referrer).pathname;
  const cached = () => caches.open(files.get(path)).then(cache => cache.match(path));
  if (path === play || source === play) {
    event.respondWith(cached().then(response => response || fetch(request)));
  } else if (path === lobby || source === lobby || source === '/poker/' || request.destination === 'image') {
    event.respondWith(fetch(request).catch(() => cached().then(response => response || Response.error())));
  }
});
