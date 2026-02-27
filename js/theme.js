// theme.js — Dark/Light toggle with persistence
import { storage } from './storage.js';

export function initTheme() {
	const saved = storage.get('theme', 'dark');
	applyTheme(saved);
	const btn = document.getElementById('theme-toggle');
	if (btn) {
		btn.addEventListener('click', () => {
			const current = document.documentElement.getAttribute('data-theme') || 'dark';
			const next = current === 'dark' ? 'light' : 'dark';
			applyTheme(next);
			storage.set('theme', next);
		});
	}
}

function applyTheme(theme) {
	document.documentElement.setAttribute('data-theme', theme);
	const btn = document.getElementById('theme-toggle');
	if (btn) btn.textContent = theme === 'dark' ? '☀️' : '🌙';
}
