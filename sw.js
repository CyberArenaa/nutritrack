// Offline-first service worker: the whole app is cached at install, then served from cache.
const VERSION = 'nutritrack-v1.10.1';
const ASSETS = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css',
  'js/app.js', 'js/db.js', 'js/calc.js', 'js/i18n.js', 'js/seed.js', 'js/charts.js', 'js/lock.js',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png',
  'img/foods/banana.jpg', 'img/foods/bar.jpg', 'img/foods/basmati_ck.jpg', 'img/foods/basmati_raw.jpg', 'img/foods/beef.jpg', 'img/foods/bread.jpg', 'img/foods/chicken_ck.jpg', 'img/foods/chicken_raw.jpg', 'img/foods/choco85.jpg', 'img/foods/creatine.jpg', 'img/foods/cucumber.jpg', 'img/foods/egg.jpg', 'img/foods/eggwhite.jpg', 'img/foods/fries.jpg', 'img/foods/granola.jpg', 'img/foods/kefta.jpg', 'img/foods/lentils_ck.jpg', 'img/foods/lentils_raw.jpg', 'img/foods/lettuce.jpg', 'img/foods/milk.jpg', 'img/foods/oats.jpg', 'img/foods/pb.jpg', 'img/foods/perly.jpg', 'img/foods/potato_boiled.jpg', 'img/foods/potato_raw.jpg', 'img/foods/rice_ck.jpg', 'img/foods/rice_raw.jpg', 'img/foods/ricecake.jpg', 'img/foods/sardine.jpg', 'img/foods/sardine_fresh.jpg', 'img/foods/sardine_grill.jpg', 'img/foods/tomato.jpg', 'img/foods/tuna.jpg', 'img/foods/turkey_raw.jpg', 'img/foods/whey.jpg', 'img/foods/zott.jpg', 'img/foods/turkey_ck.jpg', 'img/foods/kefta_ck.jpg', 'img/foods/beef_ck.jpg', 'img/foods/egg_ck.jpg',
];

self.addEventListener('install', e => {
  // cache: 'reload' bypasses the browser HTTP cache so an update never mixes old and new files
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))));
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', e => { if (e.data === 'skipWaiting') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    if (req.mode === 'navigate') {
      return (await cache.match('index.html')) || fetch(req);
    }
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res.ok) cache.put(req, res.clone());
      return res;
    } catch (err) {
      return new Response('', { status: 504, statusText: 'offline' });
    }
  })());
});
