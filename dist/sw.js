import { historySyncTag, syncWorkouts } from './history.mjs?v=14';

const cachePrefix = 'gym-shuffle-';
const cacheName = `${cachePrefix}v14`;
const assets = [
  './index.html', './guest', './styles.css?v=14', './app.mjs?v=14', './workouts.mjs?v=14', './history.mjs?v=14',
  './manifest.webmanifest', './guest.webmanifest',
  './assets/hero.jpg', './assets/icon-192.png', './assets/icon-512.png',
  './assets/dm-sans.woff2', './assets/barlow-condensed.woff2',
  './assets/strength-0-0.jpg', './assets/strength-1-0.jpg', './assets/strength-2-0.jpg',
  './assets/strength-0-1.jpg', './assets/strength-1-1.jpg', './assets/strength-2-1.jpg',
  './assets/bodyweight-0-0.jpg', './assets/bodyweight-1-0.jpg',
  './assets/bodyweight-0-1.jpg', './assets/bodyweight-1-1.jpg',
  './assets/cardio-0-0.jpg', './assets/cardio-1-0.jpg', './assets/cardio-0-1.jpg', './assets/cardio-1-1.jpg',
  './assets/fallback-0-0.jpg', './assets/fallback-1-0.jpg', './assets/fallback-0-1.jpg', './assets/fallback-1-1.jpg',
  './assets/addition-0-0.jpg', './assets/addition-1-0.jpg', './assets/addition-0-1.jpg', './assets/addition-1-1.jpg',
  './assets/conditioning-0-0.jpg', './assets/conditioning-1-0.jpg', './assets/conditioning-0-1.jpg',
  './assets/plank-0-0.jpg',
  './assets/home-pushup.svg',
  './assets/home-crunch.svg',
  './assets/home-planks.svg',
  './assets/home-trx-curl.svg',
  './assets/home-kb-swing.svg',
  './assets/home-kb-squat.svg',
  './assets/home-kb-row.svg',
  './assets/home-kb-press.svg',
];
const root = new URL('./', self.location).pathname;
const home = new URL('./index.html', self.location);
const guest = new URL('./guest', self.location);
const assetURLs = new Set(assets.map(path => new URL(path, self.location).href));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(key => key.startsWith(cachePrefix) && key !== cacheName).map(key => caches.delete(key)),
    )).then(() => self.clients.claim()),
  );
});

self.addEventListener('sync', event => {
  if (event.tag === historySyncTag) event.waitUntil(syncWorkouts());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    const fallback = url.pathname === guest.pathname ? guest
      : [root, home.pathname].includes(url.pathname) ? home : null;
    if (!fallback) return;
    event.respondWith(fetch(request).then(async response => {
      if (fallback === home && response.ok && !response.redirected) {
        await caches.open(cacheName).then(cache => cache.put(home, response.clone())).catch(() => {});
      }
      return response;
    }, () => caches.match(fallback, { cacheName })));
  } else if (assetURLs.has(request.url)) {
    event.respondWith(caches.open(cacheName).then(
      async cache => (await cache.match(request)) || fetch(request),
    ));
  }
});
