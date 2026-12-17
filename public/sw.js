// Cache rotation: previous shell was adel-academy-shell-v24.
const CACHE_NAME = 'adel-academy-shell-v25';
const scopeUrl = new URL(self.registration.scope);
const appEntry = new URL('./index.html', scopeUrl).toString();
const coreFiles = [
  appEntry,
  new URL('./academy-icon.svg', scopeUrl).toString(),
  new URL('./favicon.svg', scopeUrl).toString(),
  new URL('./favicon-96.png', scopeUrl).toString(),
  new URL('./favicon-32.png', scopeUrl).toString(),
  new URL('./apple-touch-icon.png', scopeUrl).toString(),
  new URL('./academy-icon.png', scopeUrl).toString(),
  new URL('./academy-splash.svg', scopeUrl).toString(),
  new URL('./academy-social.svg', scopeUrl).toString(),
  new URL('./manifest.webmanifest', scopeUrl).toString(),
  new URL('./share-system.js', scopeUrl).toString(),
  // Cache the standalone learning areas too; they are separate navigation documents.
  new URL('./funny/index.html', scopeUrl).toString(),
  new URL('./dictionary/index.html', scopeUrl).toString(),
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(async (cache) => {
        // Cache core assets independently: one optional asset must not cancel install.
        await Promise.all(coreFiles.map(async (url) => {
          try { await cache.add(url); } catch (error) { console.warn('Offline asset skipped:', url, error); }
        }));
        // Preload Vite's hashed JavaScript and CSS bundles so the first offline
        // launch works after the initial successful online visit.
        try {
          const shell = await cache.match(appEntry);
          if (shell) {
            const html = await shell.clone().text();
            const assets = [...html.matchAll(/(?:src|href)=["']([^"']+\.(?:js|css)(?:\?[^"']*)?)["']/g)]
              .map((match) => new URL(match[1], scopeUrl).toString());
            await Promise.all(assets.map(async (asset) => {
              try { await cache.add(asset); } catch (error) { console.warn('Offline bundle skipped:', asset, error); }
            }));
          }
        } catch (error) {
          console.warn('Could not warm the app bundles for offline use:', error);
        }
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('adel-academy-') && key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

// Auth and database requests are never cached; only same-origin static assets are eligible.
function isCacheableStatic(request, url) {
  if (request.method !== 'GET' || url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return false;
  if (request.headers.get('cache-control') === 'no-store') return false;
  const destination = request.destination;
  if (['script', 'style', 'image', 'font', 'audio', 'video'].includes(destination)) return true;
  return /\.(?:js|mjs|css|svg|png|jpe?g|webp|avif|gif|ico|woff2?|ttf|otf|webmanifest|json)$/i.test(url.pathname)
    || url.pathname.endsWith('/share-system.js');
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).then(async (response) => {
        if (response.ok && response.type !== 'opaque') {
          const cache = await caches.open(CACHE_NAME);
          // Keep each navigation document in its own cache key. In particular,
          // an iframe visit to /funny/ must never replace the main app shell.
          await cache.put(request, response.clone());
          const normalizedUrl = new URL(url.pathname, url.origin).toString();
          await cache.put(normalizedUrl, response.clone());
          const scopePath = new URL(self.registration.scope).pathname;
          const isAppShell = url.pathname === scopePath
            || url.pathname === new URL(appEntry).pathname;
          if (isAppShell) await cache.put(appEntry, response.clone());
        }
        return response;
      }).catch(async () => {
        const cachedPage = await caches.match(request, { ignoreSearch: true });
        if (cachedPage) return cachedPage;
        const scopePath = new URL(self.registration.scope).pathname;
        const isAppShell = url.pathname === scopePath
          || url.pathname === new URL(appEntry).pathname;
        return isAppShell ? ((await caches.match(appEntry)) || Response.error()) : Response.error();
      })
    );
    return;
  }

  if (isCacheableStatic(request, url)) {
    event.respondWith(
      caches.match(request).then(async (cached) => {
        if (cached) return cached;
        try {
          const response = await fetch(request);
          if (response.ok && response.type === 'basic') {
            const cache = await caches.open(CACHE_NAME);
            await cache.put(request, response.clone());
          }
          return response;
        } catch {
          return Response.error();
        }
      })
    );
  }
});

// The share-target inbox is local-only. It stores only files explicitly shared to the app.
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'POST' || !url.pathname.endsWith('/share-target/')) return;
  event.respondWith((async () => {
    try {
      const form = await event.request.formData();
      const files = form.getAll('files').filter(file => file && typeof file.arrayBuffer === 'function' && file.size > 0)
        .map(file => ({ name: file.name || 'shared-file', type: file.type || 'application/octet-stream', size: file.size, blob: file }));
      const payload = {
        title: String(form.get('title') || 'محتوى وارد'),
        text: String(form.get('text') || ''),
        url: String(form.get('url') || ''),
        files,
        createdAt: Date.now()
      };
      const segment = new URL(self.registration.scope).pathname.split('/').filter(Boolean)[0] || 'root';
      const dbName = 'universal-share-inbox-' + segment;
      const db = await new Promise((resolve, reject) => {
        const request = indexedDB.open(dbName, 1);
        request.onupgradeneeded = () => {
          if (!request.result.objectStoreNames.contains('items')) request.result.createObjectStore('items', { keyPath: 'id', autoIncrement: true });
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      await new Promise((resolve, reject) => {
        const request = db.transaction('items', 'readwrite').objectStore('items').add(payload);
        request.onsuccess = resolve;
        request.onerror = () => reject(request.error);
      });
      return Response.redirect(new URL('./?shared=1', self.registration.scope), 303);
    } catch (error) {
      console.error('Universal share target failed:', error);
      return Response.redirect(new URL('./?share-error=1', self.registration.scope), 303);
    }
  })());
});
