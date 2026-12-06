// Shell is cached on install; plan.json is fetched network-first so weekly
// updates show up as soon as the phone is online, with the cached copy offline.
const VERSION = 'v1';
const SHELL = `shell-${VERSION}`;
const DATA = 'data';
const FONTS = 'fonts';
const SHELL_FILES = ['./', 'index.html', 'app.js', 'anim.js', 'manifest.webmanifest', 'icon-192.png', 'apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(Promise.all([
    caches.open(SHELL).then(c => c.addAll(SHELL_FILES)),
    caches.open(DATA).then(c => fetch('plan.json', { cache: 'no-cache' }).then(r => r.ok && c.put('plan.json', r)).catch(() => {}))
  ]).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('shell-') && k !== SHELL).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.origin === location.origin && url.pathname.endsWith('/plan.json')) {
    e.respondWith(fetch(req).then(res => {
      const copy = res.clone();
      caches.open(DATA).then(c => c.put('plan.json', copy));
      return res;
    }).catch(() => caches.open(DATA).then(c => c.match('plan.json'))));
    return;
  }

  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FONTS).then(c => c.match(req).then(hit => {
      const net = fetch(req).then(res => { c.put(req, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    })));
    return;
  }

  if (url.origin === location.origin) {
    e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(SHELL).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match('index.html'))));
  }
});
