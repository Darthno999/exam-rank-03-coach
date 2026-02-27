// Service Worker — Cache-first for offline support
const CACHE_NAME = 'e03-coach-v1';
const ASSETS = [
	'./',
	'./index.html',
	'./css/style.css',
	'./js/app.js',
	'./js/router.js',
	'./js/storage.js',
	'./js/theme.js',
	'./js/timer.js',
	'./js/progress.js',
	'./js/pages/dashboard.js',
	'./js/pages/comprendre.js',
	'./js/pages/exercise.js',
	'./js/pages/revue.js',
	'./js/pages/simulation.js',
	'./js/pages/jourj.js',
	'./data/exercises.js',
	'./manifest.webmanifest'
];

self.addEventListener('install', event => {
	event.waitUntil(
		caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
	);
	self.skipWaiting();
});

self.addEventListener('activate', event => {
	event.waitUntil(
		caches.keys().then(keys =>
			Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
		)
	);
	self.clients.claim();
});

self.addEventListener('fetch', event => {
	event.respondWith(
		caches.match(event.request).then(cached => {
			if (cached) return cached;
			return fetch(event.request).then(response => {
				if (response.ok && event.request.method === 'GET') {
					const clone = response.clone();
					caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
				}
				return response;
			}).catch(() => caches.match('./index.html'));
		})
	);
});
