/* Shows order alerts, also while the website is closed. It caches nothing, so it can never serve old pages. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
  const { title = 'Khan Copier Solutions', body = '', url = '/', tag } = event.data?.json() ?? {};
  event.waitUntil(Promise.all([
    self.registration.showNotification(title, { body, tag, renotify: Boolean(tag), icon: '/icon-192.png', badge: '/badge-96.png', vibrate: [200, 100, 200], data: { url } }),
    // Open pages reload what they show.
    self.clients.matchAll({ type: 'window' }).then((pages) => pages.forEach((page) => page.postMessage({ type: 'order-alert' }))),
  ]));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url ?? '/', self.location.origin);
  if (url.origin !== self.location.origin) return;
  event.waitUntil(self.clients.matchAll({ type: 'window' }).then(async (pages) => {
    const same = pages.find((page) => page.url === url.href);
    return same ? same.focus() : self.clients.openWindow(url.href);
  }));
});
