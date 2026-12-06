// Shell is cached on install; plan.json and nutrition.json are fetched network-first
// so weekly updates show up as soon as the phone is online, with the cached copy offline.
const VERSION = 'v5';
const SHELL = `shell-${VERSION}`;
const DATA = 'data';
const FONTS = 'fonts';
const SHELL_FILES = ['./', 'index.html', 'app.js', 'anim.js', 'manifest.webmanifest', 'icon-192.png', 'apple-touch-icon.png'];
const DATA_FILES = ['plan.json', 'nutrition.json'];

self.addEventListener('install', e => {
  e.waitUntil(Promise.all([
    // cache: 'reload' skips the browser's HTTP cache, so a new version never stores old files.
    caches.open(SHELL).then(c => c.addAll(SHELL_FILES.map(f => new Request(f, { cache: 'reload' })))),
    caches.open(DATA).then(c => Promise.all(DATA_FILES.map(f =>
      fetch(f, { cache: 'no-cache' }).then(r => r.ok && c.put(f, r)).catch(() => {}))))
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

  const dataFile = url.origin === location.origin && DATA_FILES.find(f => url.pathname.endsWith('/' + f));
  if (dataFile) {
    e.respondWith(fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(DATA).then(c => c.put(dataFile, copy)); }
      return res;
    }).catch(() => caches.open(DATA).then(c => c.match(dataFile))));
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
