/* Jogo do Bernardo - service worker (v41, raiz do GitHub Pages)
   Página rede-primeiro (correção nova entra na hora); arquivos do
   pacote em cache para jogar offline e o convite de instalação. */
var CACHE = 'bernardo-v41';
var CORE = [
  '', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'icon.svg', 'og-image.svg', 'assets-data-1.js', 'assets-data-2.js', 'assets-data-3.js', 'assets-data-4.js', 'assets-data-5.js', 'assets-data-6.js', 'assets-data-7.js', 'assets-data-8.js'
];
self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return Promise.all(CORE.map(function (url) {
        return cache.add(url).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});
self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        return key === CACHE ? null : caches.delete(key);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});
self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;
  var url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  var isPage = event.request.mode === 'navigate' ||
    /\.html($|\?)/.test(url.pathname) || /\/($|\?)/.test(url.pathname);
  if (isPage) {
    event.respondWith(
      fetch(event.request).then(function (response) {
        if (response && response.ok) {
          var copy = response.clone();
          caches.open(CACHE).then(function (cache) { return cache.put(event.request, copy); }).catch(function () {});
        }
        return response;
      }).catch(function () {
        return caches.match(event.request, { ignoreSearch: true })
          .then(function (cached) { return cached || caches.match('index.html'); });
      })
    );
    return;
  }
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then(function (cached) {
      if (cached) return cached;
      return fetch(event.request).then(function (response) {
        if (response && response.ok) {
          var copy = response.clone();
          caches.open(CACHE).then(function (cache) { cache.put(event.request, copy); }).catch(function () {});
        }
        return response;
      });
    })
  );
});
