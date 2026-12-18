/* FIRIN'O form – internetsiz açılma.
   Sayfa ve listeler: önce internetten taze hâli alınır, internet yoksa telefondaki son kopya açılır.
   Yazı tipleri ve PDF kütüphanesi: telefondaki kopyadan açılır. */
const CACHE = 'firino-form-v2';
const CORE = ['./', 'index.html', 'items.json', 'lists.json', 'config.json', 'fonts/fonts.css', 'lib/pdfmake.min.js', 'lib/vfs_fonts.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const key = url.origin + url.pathname; // ?t= ve ?v= gibi ekleri yok say
  const isStatic = /\.(woff2|js)$/.test(url.pathname) && !url.pathname.endsWith('/sw.js');

  if (isStatic) {
    e.respondWith(caches.match(key).then(hit => hit || fetch(req).then(res => {
      if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(key, cp)); }
      return res;
    })));
    return;
  }

  e.respondWith(fetch(req).then(res => {
    if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(key, cp)); }
    return res;
  }).catch(async () => {
    const hit = await caches.match(key);
    if (hit) return hit;
    if (req.mode === 'navigate') return (await caches.match(url.origin + url.pathname.replace(/[^/]*$/, '') )) || (await caches.match(url.origin + url.pathname.replace(/[^/]*$/, 'index.html'))) || Response.error();
    return Response.error();
  }));
});

/* Bildirimler (web): FCM mesajını gösterir, dokununca ilgili ekranı açar */
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (_) {}
  const n = d.notification || {}, v = d.data || {};
  e.waitUntil(self.registration.showNotification(n.title || "FIRIN'O", {
    body: n.body || '', icon: 'img/ikon192.png', badge: 'img/ikon192.png', tag: v.ekran || undefined,
    data: { ekran: v.ekran || '' }
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const ekran = (e.notification.data || {}).ekran || '', hedef = new URL('./' + (ekran ? '?ekran=' + encodeURIComponent(ekran) : ''), self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    const c = cs.find(x => x.url.startsWith(self.registration.scope));
    if (c) { c.postMessage({ ekran }); return c.focus(); }
    return self.clients.openWindow(hedef);
  }));
});
