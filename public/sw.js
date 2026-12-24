/* service worker: only for push notifications */
/* network pass-through: the app is live data (prices, trips), so nothing is cached.
   Having a fetch handler is also what makes the app installable on Android. */
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(fetch(event.request));
});
self.addEventListener('install', (e) => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('push', (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (e) {}
  const title = data.title || 'تنبيه رحلة';
  const body = data.body || '';
  event.waitUntil((async () => {
    await self.registration.showNotification(title, {
      body,
      dir: 'rtl',
      lang: 'ar',
      tag: data.tripId || 'a17',
      data
    });
    /* if the app is open somewhere, let it ring/vibrate too */
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of list) {
      try { c.postMessage({ type: 'a17-alert', data }); } catch (e) {}
    }
  })());
});
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(self.clients.matchAll({ type: 'window' }).then((list) => {
    for (const c of list) { if ('focus' in c) return c.focus(); }
    if (self.clients.openWindow) return self.clients.openWindow('/');
  }));
});
