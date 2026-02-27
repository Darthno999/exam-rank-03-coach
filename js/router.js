// router.js — Hash-based SPA router
const routes = {};
let currentPage = null;

export function registerRoute(hash, renderFn) {
	routes[hash] = renderFn;
}

export function navigate(hash) {
	window.location.hash = hash;
}

export function initRouter() {
	window.addEventListener('hashchange', () => handleRoute());
	handleRoute();
}

function handleRoute() {
	const hash = window.location.hash || '#/';
	const container = document.getElementById('app-content');
	if (!container) return;

	// Find matching route
	let renderFn = routes[hash];
	let params = {};

	if (!renderFn) {
		// Try pattern matching for exercise pages: #/exercise/xxx
		for (const [pattern, fn] of Object.entries(routes)) {
			if (pattern.includes(':')) {
				const patternParts = pattern.split('/');
				const hashParts = hash.split('/');
				if (patternParts.length === hashParts.length) {
					let match = true;
					const p = {};
					for (let i = 0; i < patternParts.length; i++) {
						if (patternParts[i].startsWith(':')) {
							p[patternParts[i].slice(1)] = hashParts[i];
						} else if (patternParts[i] !== hashParts[i]) {
							match = false; break;
						}
					}
					if (match) { renderFn = fn; params = p; break; }
				}
			}
		}
	}

	if (!renderFn) renderFn = routes['#/'];

	// Transition
	container.classList.remove('page-enter');
	void container.offsetWidth;
	container.innerHTML = '';
	if (renderFn) renderFn(container, params);
	container.classList.add('page-enter');

	// Update active nav links
	updateActiveLinks(hash);

	// Scroll to top
	window.scrollTo({ top: 0, behavior: 'instant' });

	currentPage = hash;
}

function updateActiveLinks(hash) {
	document.querySelectorAll('.header-nav a, .sidebar-link').forEach(a => {
		const href = a.getAttribute('href');
		if (!href) return;
		const isExact = href === hash;
		const isPrefix = hash.startsWith(href) && href !== '#/';
		a.classList.toggle('active', isExact || isPrefix);
	});
}

export function getCurrentRoute() { return currentPage; }
