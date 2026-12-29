'use strict';
// Bei jeder Veröffentlichung hochzählen, sonst bekommen installierte Apps die Änderung nicht.
const VERSION = 'kalorien-v1';
const FILES = [
  './', 'index.html', 'style.css', 'app.js', 'foods.js', 'manifest.webmanifest',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
  'vendor/zxing-reader.js', 'vendor/zxing_reader.wasm',
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    await cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    // Nur eigene Caches löschen: Andere Seiten unter derselben Adresse teilen sich den Speicher.
    const old = (await caches.keys()).filter((key) => key.startsWith('kalorien-') && key !== VERSION);
    await Promise.all(old.map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(VERSION);
    return (await cache.match(event.request, { ignoreSearch: true })) || fetch(event.request);
  })());
});
