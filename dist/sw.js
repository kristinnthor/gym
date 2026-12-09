import { historySyncTag, syncWorkouts } from './history.mjs?v=6';

const cachePrefix = 'gym-shuffle-';
const cacheName = `${cachePrefix}v6`;
const assets = [
  './index.html', './styles.css?v=6', './app.mjs?v=6', './workouts.mjs?v=6', './history.mjs?v=6', './manifest.webmanifest',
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
];
const home = new URL('./index.html', self.location).href;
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
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  if (request.mode === 'navigate' && request.url.startsWith(self.registration.scope)) {
    event.respondWith(fetch(request).catch(async () => {
      const cache = await caches.open(cacheName);
      return cache.match(home);
    }));
  } else if (assetURLs.has(request.url)) {
    event.respondWith(caches.open(cacheName).then(
      async cache => (await cache.match(request)) || fetch(request),
    ));
  }
});
