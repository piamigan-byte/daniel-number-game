const PREFIX = 'daniel-';
const CACHE_NAME = PREFIX + 'v4';
const ASSETS = [
    './', './index.html', './manifest.json', './icon-192.png', './icon-512.png',
    './css/style.css', './css/themes.css', './css/animations.css',
    './js/storage.js', './js/themes.js', './js/badges.js', './js/number-game.js', './js/culture-quiz.js', './js/app.js',
    './data/culture-facts.js', './data/motivational-messages.js'
];

self.addEventListener('install', (e) => {
    e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
    self.skipWaiting();
});

self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches.keys().then((names) =>
            Promise.all(
                names
                    .filter((n) => n.startsWith(PREFIX) && n !== CACHE_NAME)
                    .map((n) => caches.delete(n))
            )
        ).then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (e) => {
    e.respondWith(caches.match(e.request).then((res) => res || fetch(e.request)));
});
