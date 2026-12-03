// Offline copy of the guide. pwa/plugin.mjs fills in the version and file list at build time.
const PREFIX = 'case-guide-';
const CACHE = PREFIX + '__VERSION__';
const FILES = __FILES__;
const SLOW_MS = 4000;

self.addEventListener('install', (event) => {
  // addAll is all or nothing, so a half-downloaded version is never used.
  event.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  // Keep the previous version too: a page that is still open may need its files.
  event.waitUntil(
    caches
      .keys()
      .then((keys) => {
        const older = keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE);
        return Promise.all(older.slice(0, -1).map((k) => caches.delete(k)));
      })
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  const scope = new URL(self.registration.scope);
  if (request.method !== 'GET' || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  const path = url.pathname.slice(scope.pathname.length);
  if (request.mode === 'navigate' && (path === '' || path === 'index.html')) event.respondWith(networkFirst(request, './index.html'));
  else if (path === 'data/content.json') event.respondWith(networkFirst(request, './data/content.json'));
  else event.respondWith(caches.match(request, { ignoreVary: true }).then((hit) => hit ?? fetch(request)));
});

// Online users get the latest page and case definitions. Offline, or on a very weak signal, the saved copy.
// Nothing is saved here: the saved copy only changes as a whole, when a new version installs.
async function networkFirst(request, key) {
  const saved = await (await caches.open(CACHE)).match(key, { ignoreVary: true });
  if (!saved) return fetch(request);
  const network = fetch(request.url, { cache: 'no-cache' }).then(
    (res) => (res.ok && !res.redirected ? res : saved),
    () => saved,
  );
  return Promise.race([network, new Promise((done) => setTimeout(done, SLOW_MS, saved))]);
}
