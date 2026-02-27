// simulation.js — Page "Simulation d'exam"
import { EXERCISES, EXERCISE_ORDER } from '../../data/exercises.js';
import { setTimer, startTimer, stopTimer, resetTimer, isRunning, getRemaining } from '../timer.js';
import { storage } from '../storage.js';

export function renderSimulation(container) {
	// Randomly pick exercises
	const level1 = ['broken_gnl', 'filter'];
	const level2 = ['n_queens', 'permutations', 'powerset', 'rip'];

	container.innerHTML = `
    <div class="content">
      <h1>🎲 Simulation d'Exam</h1>
      <p class="text-muted">Entraîne-toi dans les conditions réelles de l'exam.</p>

      <!-- Timer setup -->
      <div class="section">
        <h2 class="section-title"><span class="icon">⏱️</span> Timer</h2>
        <div class="card">
          <div style="display:flex;align-items:center;gap:1rem;flex-wrap:wrap">
            <div class="btn-group">
              <button class="btn btn-sm btn-secondary timer-preset" data-minutes="30">30 min</button>
              <button class="btn btn-sm btn-secondary timer-preset" data-minutes="45">45 min</button>
              <button class="btn btn-sm btn-secondary timer-preset" data-minutes="60">60 min</button>
            </div>
            <div class="timer-widget" style="font-size:2rem;padding:0.5rem 1rem">
              <span id="sim-timer-display">00:00</span>
            </div>
            <div class="btn-group">
              <button class="btn btn-sm btn-primary" id="sim-timer-start">▶ Start</button>
              <button class="btn btn-sm btn-secondary" id="sim-timer-stop">⏸ Pause</button>
              <button class="btn btn-sm btn-secondary" id="sim-timer-reset">↺ Reset</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Exercise draw -->
      <div class="section">
        <h2 class="section-title"><span class="icon">🎲</span> Tirage aléatoire</h2>
        <div class="card">
          <p class="text-sm text-muted mb-2">Tire un exercice au hasard comme en exam (1 level 1 + 1 level 2)</p>
          <button class="btn btn-primary" id="sim-draw">🎲 Tirer un exercice</button>
          <div id="sim-drawn" class="mt-2"></div>
        </div>
      </div>

      <!-- Startup checklist -->
      <div class="section">
        <h2 class="section-title"><span class="icon">✅</span> Checklist de départ</h2>
        <div class="card">
          <ul class="checklist" id="sim-checklist">
            ${renderSimChecklist([
		'J\'ai lu le sujet en entier',
		'J\'ai identifié les entrées et les sorties',
		'J\'ai noté les fonctions autorisées',
		'J\'ai identifié les edge cases',
		'J\'ai un plan de résolution',
		'J\'ai un plan de tests',
		'Je suis prêt à coder'
	])}
          </ul>
        </div>
      </div>

      <!-- Notepad -->
      <div class="section">
        <h2 class="section-title"><span class="icon">📝</span> Bloc-notes</h2>
        <div class="notepad">
          <div class="notepad-header">
            <span>Notes de simulation</span>
            <span class="text-muted text-sm" id="sim-note-status">Sauvegardé</span>
          </div>
          <textarea class="textarea" id="sim-notes" placeholder="Ecris tes notes, ton plan, tes observations pendant la simulation…" style="min-height:180px">${escapeHtml(storage.getNote('simulation'))}</textarea>
        </div>
      </div>

      <!-- Hints -->
      <div class="section">
        <h2 class="section-title"><span class="icon">💡</span> Outils d'aide</h2>
        <div class="card">
          <div class="btn-group">
            <button class="btn btn-outline btn-sm" id="sim-hint">💡 Révéler un indice</button>
            <button class="btn btn-outline btn-sm" id="sim-challenge">🏋️ Me challenger</button>
            <button class="btn btn-outline btn-sm" id="sim-tests">🧪 Générer des tests</button>
          </div>
          <div id="sim-hint-area" class="mt-2"></div>
        </div>
      </div>
    </div>
  `;

	// Timer
	let simInterval = null;
	const timerDisplay = container.querySelector('#sim-timer-display');
	let simRemaining = 0;
	let simRunning = false;

	function updateTimerDisplay() {
		const m = Math.floor(simRemaining / 60);
		const s = simRemaining % 60;
		timerDisplay.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
		if (simRemaining <= 60 && simRemaining > 0) timerDisplay.style.color = 'var(--accent-orange)';
		else if (simRemaining <= 0) timerDisplay.style.color = 'var(--accent-red)';
		else timerDisplay.style.color = '';
	}

	container.querySelectorAll('.timer-preset').forEach(btn => {
		btn.addEventListener('click', () => {
			simRemaining = parseInt(btn.dataset.minutes) * 60;
			simRunning = false;
			if (simInterval) clearInterval(simInterval);
			updateTimerDisplay();
		});
	});

	container.querySelector('#sim-timer-start').addEventListener('click', () => {
		if (simRunning || simRemaining <= 0) return;
		simRunning = true;
		simInterval = setInterval(() => {
			simRemaining--;
			updateTimerDisplay();
			if (simRemaining <= 0) {
				clearInterval(simInterval);
				simRunning = false;
				timerDisplay.textContent = '⏰ TEMPS !';
				timerDisplay.style.color = 'var(--accent-red)';
				try { if (Notification.permission === 'granted') new Notification('⏰ Temps écoulé !'); } catch { }
			}
		}, 1000);
	});

	container.querySelector('#sim-timer-stop').addEventListener('click', () => {
		simRunning = false;
		if (simInterval) clearInterval(simInterval);
	});

	container.querySelector('#sim-timer-reset').addEventListener('click', () => {
		simRunning = false;
		simRemaining = 0;
		if (simInterval) clearInterval(simInterval);
		updateTimerDisplay();
	});

	// Draw
	let currentDraw = null;
	container.querySelector('#sim-draw').addEventListener('click', () => {
		const l1 = level1[Math.floor(Math.random() * level1.length)];
		const l2 = level2[Math.floor(Math.random() * level2.length)];
		currentDraw = { l1, l2 };
		const ex1 = EXERCISES[l1];
		const ex2 = EXERCISES[l2];
		container.querySelector('#sim-drawn').innerHTML = `
      <div class="card-grid" style="grid-template-columns:1fr 1fr">
        <div class="card">
          <span class="tag tag-purple mb-1">Level 1</span>
          <h3>${ex1.icon} ${ex1.displayName}</h3>
          <p class="text-sm text-muted">${ex1.skillTested.substring(0, 80)}…</p>
          <a href="#/exercise/${l1}" class="btn btn-sm btn-outline mt-1">Voir la fiche →</a>
        </div>
        <div class="card">
          <span class="tag tag-pink mb-1">Level 2</span>
          <h3>${ex2.icon} ${ex2.displayName}</h3>
          <p class="text-sm text-muted">${ex2.skillTested.substring(0, 80)}…</p>
          <a href="#/exercise/${l2}" class="btn btn-sm btn-outline mt-1">Voir la fiche →</a>
        </div>
      </div>
    `;
	});

	// Checklist
	container.querySelectorAll('#sim-checklist .checklist-item').forEach(item => {
		const idx = parseInt(item.dataset.index);
		const cb = item.querySelector('input[type="checkbox"]');
		const saved = storage.getChecklist('sim_start');
		if (saved[idx]) { cb.checked = true; item.classList.add('checked'); }
		const toggle = () => {
			cb.checked = !cb.checked;
			item.classList.toggle('checked', cb.checked);
			storage.setChecklistItem('sim_start', idx, cb.checked);
		};
		item.addEventListener('click', (e) => { if (e.target !== cb) toggle(); });
		cb.addEventListener('change', () => {
			item.classList.toggle('checked', cb.checked);
			storage.setChecklistItem('sim_start', idx, cb.checked);
		});
	});

	// Notes
	const notesEl = container.querySelector('#sim-notes');
	const noteStatus = container.querySelector('#sim-note-status');
	let saveTimeout;
	notesEl.addEventListener('input', () => {
		noteStatus.textContent = 'Enregistrement…';
		clearTimeout(saveTimeout);
		saveTimeout = setTimeout(() => {
			storage.setNote('simulation', notesEl.value);
			noteStatus.textContent = 'Sauvegardé ✓';
		}, 500);
	});

	// Hints, challenges, tests
	const hintArea = container.querySelector('#sim-hint-area');
	let hintLevel = 0;

	container.querySelector('#sim-hint').addEventListener('click', () => {
		if (!currentDraw) {
			hintArea.innerHTML = '<div class="alert alert-warning"><span class="alert-icon">⚠️</span><span>Tire d\'abord un exercice.</span></div>';
			return;
		}
		const ex = EXERCISES[currentDraw.l2]; // hints for level 2 (harder)
		const hints = [
			`Cet exercice teste : ${ex.skillTested.substring(0, 100)}`,
			`Invariant clé : ${ex.invariants[0]}`,
			`Structure recommandée : ${ex.strategy.structures}`,
			`Condition d'arrêt : ${ex.strategy.stopCondition}`,
			`Piège fréquent : ${ex.pitfalls[0]}`
		];
		if (hintLevel < hints.length) {
			hintArea.innerHTML += `<div class="alert alert-info mt-1"><span class="alert-icon">💡</span><span><strong>Indice ${hintLevel + 1} :</strong> ${hints[hintLevel]}</span></div>`;
			hintLevel++;
		} else {
			hintArea.innerHTML += '<div class="alert alert-warning mt-1"><span class="alert-icon">⚠️</span><span>Plus d\'indices. Consulte la fiche de l\'exercice.</span></div>';
		}
	});

	container.querySelector('#sim-challenge').addEventListener('click', () => {
		const challenges = [
			'Explique à voix haute ta stratégie de résolution AVANT de coder.',
			'Écris 3 tests edge cases sans regarder le sujet.',
			'Code ta solution sans utiliser de variable globale.',
			'Compile et passe tous les tests en moins de 20 minutes.',
			'Trouve un bug intentionnel : que se passe-t-il si l\'input est vide ?',
			'Réécris ta fonction de vérification sans regarder ton ancien code.',
			'Quel est le pire cas de ton algo ? Calcule la complexité.'
		];
		const c = challenges[Math.floor(Math.random() * challenges.length)];
		hintArea.innerHTML = `<div class="alert alert-info mt-1"><span class="alert-icon">🏋️</span><span><strong>Challenge :</strong> ${c}</span></div>`;
	});

	container.querySelector('#sim-tests').addEventListener('click', () => {
		if (!currentDraw) {
			hintArea.innerHTML = '<div class="alert alert-warning"><span class="alert-icon">⚠️</span><span>Tire d\'abord un exercice.</span></div>';
			return;
		}
		const ex = EXERCISES[currentDraw.l2];
		hintArea.innerHTML = `
      <div class="card mt-1">
        <h4>🧪 Tests suggérés pour ${ex.displayName}</h4>
        <div class="table-wrap mt-1">
          <table>
            <thead><tr><th>Entrée</th><th>Sortie attendue</th></tr></thead>
            <tbody>
              ${ex.tests.map(t => `<tr><td><code>${escapeHtml(t.input)}</code></td><td>${escapeHtml(t.expected)}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
	});
}

function renderSimChecklist(items) {
	return items.map((item, i) => `
    <li class="checklist-item" data-index="${i}">
      <input type="checkbox" aria-label="${item}">
      <span class="checklist-label">${item}</span>
    </li>
  `).join('');
}

function escapeHtml(str) {
	if (!str) return '';
	return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
