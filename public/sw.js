const CACHE_NAME = 'adel-academy-shell-v14';
const scopeUrl = new URL(self.registration.scope);
const appEntry = new URL('./index.html', scopeUrl).toString();

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll([appEntry, new URL('./academy-icon.svg', scopeUrl).toString(), new URL('./manifest.webmanifest', scopeUrl).toString()]))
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

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(appEntry, copy));
        }
        return response;
      }).catch(async () => (await caches.match(request, { ignoreSearch: true })) || (await caches.match(appEntry)) || Response.error())
    );
    return;
  }

  // Cache only the static application shell. Auth and database requests are never cached.
  if (url.pathname.includes('/assets/') || url.pathname.endsWith('.svg') || url.pathname.endsWith('.webmanifest') || url.pathname.endsWith('/share-system.js') || url.pathname.endsWith('/funny/dictionary-data.json')) {
    event.respondWith(
      caches.match(request).then(async (cached) => {
        if (cached) return cached;
        try {
          const response = await fetch(request);
          if (response.ok && response.type === 'basic') {
            const copy = response.clone();
            void caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        } catch {
          return Response.error();
        }
      })
    );
  }
});

self.addEventListener('fetch', event => {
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
