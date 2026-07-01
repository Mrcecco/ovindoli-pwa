var CACHE_NAME = 'coach-allenamenti-v1';
var FILES_TO_CACHE = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', function(e) {
    e.waitUntil(
        caches.open(CACHE_NAME).then(function(cache) {
            return cache.addAll(FILES_TO_CACHE);
        })
    );
    self.skipWaiting();
});

self.addEventListener('activate', function(e) {
    e.waitUntil(
        caches.keys().then(function(keys) {
            return Promise.all(keys.filter(function(k) { return k !== CACHE_NAME; }).map(function(k) { return caches.delete(k); }));
        })
    );
    self.clients.claim();
});

self.addEventListener('fetch', function(e) {
    // Never cache API calls (intervals.icu / Anthropic) - always go to network.
    if (e.request.url.indexOf('intervals.icu') !== -1 || e.request.url.indexOf('anthropic.com') !== -1 || e.request.url.indexOf('esm.sh') !== -1) {
        return;
    }
    e.respondWith(
        caches.match(e.request).then(function(resp) {
            return resp || fetch(e.request);
        }).catch(function() {
            return caches.match('./index.html');
        })
    );
});
