// app.js — Application entry point
import { registerRoute, initRouter, navigate } from './router.js';
import { initTheme } from './theme.js';
import { initTimer } from './timer.js';
import { renderDashboard } from './pages/dashboard.js';
import { renderComprendre } from './pages/comprendre.js';
import { renderExercise } from './pages/exercise.js';
import { renderRevue } from './pages/revue.js';
import { renderSimulation } from './pages/simulation.js';
import { renderJourJ } from './pages/jourj.js';
import { EXERCISES, EXERCISE_ORDER } from '../data/exercises.js';
import { getExerciseStatus, getStatusIcon, getStatusLabel } from './progress.js';

// Register routes
registerRoute('#/', renderDashboard);
registerRoute('#/comprendre', renderComprendre);
registerRoute('#/exercise/:id', renderExercise);
registerRoute('#/revue', renderRevue);
registerRoute('#/simulation', renderSimulation);
registerRoute('#/jourj', renderJourJ);

// Init
document.addEventListener('DOMContentLoaded', () => {
	initTheme();
	initTimer();
	initSidebar();
	initBurger();
	initRouter();
	registerSW();
});

function initSidebar() {
	const sidebar = document.getElementById('sidebar');
	if (!sidebar) return;
	const exerciseLinks = sidebar.querySelector('#sidebar-exercises');
	if (!exerciseLinks) return;

	EXERCISE_ORDER.forEach(id => {
		const ex = EXERCISES[id];
		const status = getExerciseStatus(id);
		const a = document.createElement('a');
		a.href = `#/exercise/${id}`;
		a.className = 'sidebar-link';
		a.innerHTML = `
      <span>${ex.icon}</span>
      <span>${ex.displayName}</span>
      <span class="badge badge-${status === 'ready' ? 'ready' : status === 'progress' ? 'progress' : 'todo'}">${getStatusLabel(status)}</span>
    `;
		exerciseLinks.appendChild(a);
	});

	// Update badges on progress change
	document.addEventListener('progress-changed', () => {
		const links = exerciseLinks.querySelectorAll('.sidebar-link');
		links.forEach((link, i) => {
			const id = EXERCISE_ORDER[i];
			if (!id) return;
			const status = getExerciseStatus(id);
			const badge = link.querySelector('.badge');
			if (badge) {
				badge.className = `badge badge-${status === 'ready' ? 'ready' : status === 'progress' ? 'progress' : 'todo'}`;
				badge.textContent = getStatusLabel(status);
			}
		});
	});
}

function initBurger() {
	const burger = document.getElementById('burger');
	const sidebar = document.getElementById('sidebar');
	const backdrop = document.getElementById('sidebar-backdrop');
	if (!burger || !sidebar) return;

	const toggle = () => {
		burger.classList.toggle('open');
		sidebar.classList.toggle('open');
		if (backdrop) backdrop.classList.toggle('open');
		document.body.style.overflow = sidebar.classList.contains('open') ? 'hidden' : '';
	};

	burger.addEventListener('click', toggle);
	if (backdrop) backdrop.addEventListener('click', toggle);

	// Close on nav
	sidebar.querySelectorAll('a').forEach(a => {
		a.addEventListener('click', () => {
			if (sidebar.classList.contains('open')) toggle();
		});
	});
}

function registerSW() {
	if ('serviceWorker' in navigator) {
		navigator.serviceWorker.register('./sw.js').catch(() => { });
	}
}
