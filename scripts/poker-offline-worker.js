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

// A Wi-Fi connection without upstream access can leave fetch pending for minutes.
// Only fall back to a known public static file. Keep the cached document's CSP.
async function lobbyResource(request, path, cached) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2000);
  try {
    const response = await fetch(request, { signal: controller.signal });
    // Fetch resolves at headers. Keep the deadline until the boot files are complete.
    await response.clone().arrayBuffer();
    return response;
  } catch {
    const response = await cached();
    if (!response) return Response.error();
    if (path !== lobby) return response;
    const headers = new Headers(response.headers);
    headers.delete('content-encoding');
    headers.delete('content-length');
    const html = (await response.text())
      .replace('<html ', '<html data-poker-cached ')
      .replace(/<link [^>]*href="https:\/\/fonts\.[^>]*>/g, '');
    return new Response(html, { headers });
  } finally {
    clearTimeout(timer);
  }
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const path = url.pathname === '/poker/' ? lobby : url.pathname;
  if (!files.has(path) || (path !== lobby && url.search)) return;

  // Stylesheet images refer to their CSS file. Use the actual document to
  // distinguish the isolated table from the online table sharing those assets.
  event.respondWith((async () => {
    const cached = () => caches.open(files.get(path)).then(cache => cache.match(path));
    if (path === lobby) return lobbyResource(request, path, cached);
    const client = event.clientId && await self.clients.get(event.clientId);
    const source = client ? new URL(client.url).pathname : request.referrer && new URL(request.referrer).pathname;
    if (path === play || source === play) return await cached() || fetch(request);
    if (source === lobby || source === '/poker/') return lobbyResource(request, path, cached);
    return fetch(request);
  })());
});
