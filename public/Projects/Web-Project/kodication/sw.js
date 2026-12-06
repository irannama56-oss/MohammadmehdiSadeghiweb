// Service Worker for KidSel PWA
// STRICT RULE: Never cache /api/*, /admin/*, media streaming, or user-specific session requests
self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Exclude API, admin routes, media stream, and non-GET requests from SW interception completely
  if (
    event.request.method !== 'GET' ||
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/admin') ||
    url.pathname.includes('/stream')
  ) {
    return;
  }
});
