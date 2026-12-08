'use strict';

var CACHE_NAME = 'my-camtool-v27';
var ASSETS = [
  './',
  './index.html',
  './style.css',
  './calc.js',
  './app.js',
  './gear.json',
  './manifest.webmanifest',
  './icon.svg',
  './apple-touch-icon.png',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return Promise.all(ASSETS.map(function (asset) {
        return fetch(new Request(asset, { cache: 'no-cache' })).then(function (res) {
          if (res && res.ok) return cache.put(asset, res);
        });
      }));
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) {
          return k !== CACHE_NAME;
        }).map(function (k) {
          return caches.delete(k);
        })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;

  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  var fetchWithTimeout = Promise.race([
    fetch(req, { cache: 'no-cache' }),
    new Promise(function (_, reject) {
      setTimeout(function () { reject(new Error('timeout')); }, 2500);
    })
  ]);

  event.respondWith(
    fetchWithTimeout.then(function (res) {
      if (res && res.status === 200 && res.type === 'basic') {
        var clone = res.clone();
        caches.open(CACHE_NAME).then(function (cache) {
          cache.put(req, clone);
        });
      }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (cached) {
        if (cached) return cached;
        if (req.mode === 'navigate') {
          return caches.match('./index.html');
        }
        return new Response('오프라인 상태입니다.', { status: 503, statusText: 'Offline' });
      });
    })
  );
});
