// timer.js — Pomodoro / exam timer
import { storage } from './storage.js';

let interval = null;
let remaining = 0;
let running = false;

export function initTimer() {
	const state = storage.getTimer();
	remaining = state.remaining || 0;
	running = false;
	render();
}

export function setTimer(minutes) {
	stopTimer();
	remaining = minutes * 60;
	storage.setTimer({ running: false, remaining, mode: minutes });
	render();
}

export function startTimer() {
	if (remaining <= 0) return;
	running = true;
	interval = setInterval(() => {
		remaining--;
		if (remaining <= 0) {
			remaining = 0;
			stopTimer();
			notifyTimerEnd();
		}
		render();
		storage.setTimer({ running: true, remaining });
	}, 1000);
	render();
}

export function stopTimer() {
	running = false;
	if (interval) { clearInterval(interval); interval = null; }
	storage.setTimer({ running: false, remaining });
	render();
}

export function resetTimer() {
	stopTimer();
	remaining = 0;
	storage.setTimer({ running: false, remaining: 0 });
	render();
}

function notifyTimerEnd() {
	const el = document.getElementById('timer-display');
	if (el) el.style.color = 'var(--accent-red)';
	try { if (Notification.permission === 'granted') new Notification('⏰ Temps écoulé !'); }
	catch { }
}

function render() {
	const el = document.getElementById('timer-display');
	if (!el) return;
	const m = Math.floor(remaining / 60);
	const s = remaining % 60;
	el.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
	el.style.color = remaining <= 0 && remaining !== 0 ? 'var(--accent-red)' : '';
	const playBtn = document.getElementById('timer-play');
	if (playBtn) playBtn.textContent = running ? '⏸' : '▶';
}

export function getRemaining() { return remaining; }
export function isRunning() { return running; }
