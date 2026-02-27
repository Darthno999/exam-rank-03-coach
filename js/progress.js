// progress.js — Exercise progress tracking
import { storage } from './storage.js';
import { EXERCISES } from '../data/exercises.js';

const STATUSES = ['todo', 'progress', 'ready'];
const STATUS_LABELS = { todo: 'À revoir', progress: 'En cours', ready: 'Prêt' };
const STATUS_ICONS = { todo: '📋', progress: '🔄', ready: '✅' };

export function getExerciseStatus(id) {
	return storage.getProgress(id) || 'todo';
}

export function cycleStatus(id) {
	const current = getExerciseStatus(id);
	const idx = STATUSES.indexOf(current);
	const next = STATUSES[(idx + 1) % STATUSES.length];
	storage.setProgress(id, next);
	return next;
}

export function setStatus(id, status) {
	storage.setProgress(id, status);
}

export function getGlobalProgress() {
	const ids = Object.keys(EXERCISES);
	let ready = 0;
	ids.forEach(id => { if (getExerciseStatus(id) === 'ready') ready++; });
	return { total: ids.length, ready, percent: Math.round((ready / ids.length) * 100) };
}

export function getStatusLabel(status) { return STATUS_LABELS[status] || status; }
export function getStatusIcon(status) { return STATUS_ICONS[status] || ''; }

export function renderStatusSelector(exerciseId, container) {
	const current = getExerciseStatus(exerciseId);
	container.innerHTML = '';
	const sel = document.createElement('div');
	sel.className = 'status-selector';
	STATUSES.forEach(s => {
		const btn = document.createElement('button');
		btn.className = 'status-option' + (current === s ? ` active-${s}` : '');
		btn.textContent = STATUS_LABELS[s];
		btn.setAttribute('aria-label', `Statut: ${STATUS_LABELS[s]}`);
		btn.addEventListener('click', () => {
			setStatus(exerciseId, s);
			renderStatusSelector(exerciseId, container);
			document.dispatchEvent(new CustomEvent('progress-changed'));
		});
		sel.appendChild(btn);
	});
	container.appendChild(sel);
}
