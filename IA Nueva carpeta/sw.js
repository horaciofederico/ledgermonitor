// Minimal service worker for PWA install capability
const CACHE_NAME = 'led-ticker-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', () => self.clients.claim());

self.addEventListener('fetch', (event) => {
  // Network-first strategy — always get fresh data
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});
