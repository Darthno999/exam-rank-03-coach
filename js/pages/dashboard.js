// dashboard.js — Page d'accueil / Dashboard
import { EXERCISES, EXERCISE_ORDER, REVISION_TIMELINE } from '../../data/exercises.js';
import { getExerciseStatus, getGlobalProgress, getStatusLabel, getStatusIcon, renderStatusSelector } from '../progress.js';

export function renderDashboard(container) {
	const progress = getGlobalProgress();

	container.innerHTML = `
    <div class="content">
      <div class="text-center mb-3">
        <h1>🎯 Exam Rank 03 — Coach</h1>
        <p class="text-muted text-sm">Ton outil de révision technique pour réussir l'examen</p>
      </div>

      <!-- Stats -->
      <div class="stats-row">
        <div class="stat-card">
          <div class="stat-value">${progress.total}</div>
          <div class="stat-label">Exercices</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${progress.ready}</div>
          <div class="stat-label">Prêts</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${progress.percent}%</div>
          <div class="stat-label">Progression</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">2</div>
          <div class="stat-label">Niveaux</div>
        </div>
      </div>

      <!-- Progress bar -->
      <div class="card mb-3">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.5rem">
          <span style="font-weight:600;font-size:0.9rem">Progression globale</span>
          <span class="text-muted text-sm">${progress.ready}/${progress.total} exercices prêts</span>
        </div>
        <div class="progress-bar">
          <div class="progress-fill" style="width:${progress.percent}%"></div>
        </div>
      </div>

      <!-- CTA -->
      <div class="text-center mb-3">
        <a href="#/comprendre" class="btn btn-primary btn-lg">🚀 Commencer ma révision</a>
      </div>

      <!-- Exercise cards -->
      <div class="section">
        <h2 class="section-title"><span class="icon">📚</span> Exercices</h2>
        <div class="card-grid" id="exercise-cards"></div>
      </div>

      <!-- Revision timeline -->
      <div class="section">
        <h2 class="section-title"><span class="icon">🗺️</span> Chronologie de révision recommandée</h2>
        <div class="card">
          <div id="timeline"></div>
        </div>
      </div>

      <!-- Quick exam info -->
      <div class="section">
        <h2 class="section-title"><span class="icon">ℹ️</span> L'exam en bref</h2>
        <div class="card">
          <ul style="list-style:none;margin:0">
            <li style="padding:0.5rem 0;border-bottom:1px solid var(--border-glass)">
              <strong>Format :</strong> 1 exercice level 1 + 1 exercice level 2
            </li>
            <li style="padding:0.5rem 0;border-bottom:1px solid var(--border-glass)">
              <strong>Level 1 :</strong> broken_GNL ou filter
            </li>
            <li style="padding:0.5rem 0;border-bottom:1px solid var(--border-glass)">
              <strong>Level 2 :</strong> n_queens, permutations, powerset ou rip
            </li>
            <li style="padding:0.5rem 0;border-bottom:1px solid var(--border-glass)">
              <strong>Langage :</strong> C (norminette non requise en exam)
            </li>
            <li style="padding:0.5rem 0">
              <strong>Clé :</strong> Comprendre le sujet, coder propre, tester soi-même
            </li>
          </ul>
        </div>
      </div>
    </div>
  `;

	// Render exercise cards
	const cardsContainer = container.querySelector('#exercise-cards');
	EXERCISE_ORDER.forEach(id => {
		const ex = EXERCISES[id];
		const status = getExerciseStatus(id);
		const stars = renderDifficulty(ex.difficulty);
		const trustBadge = getTrustBadge(ex.trustSource);
		const levelTag = ex.level === 1 ? '<span class="tag tag-purple">Level 1</span>' : '<span class="tag tag-pink">Level 2</span>';

		const card = document.createElement('div');
		card.className = 'card card-clickable';
		card.innerHTML = `
      <div class="card-header">
        <span class="card-icon">${ex.icon}</span>
        <div id="status-${id}"></div>
      </div>
      <h3 class="card-title">${ex.displayName}</h3>
      <div class="card-meta">
        ${levelTag}
        ${trustBadge}
        <span class="difficulty">${stars}</span>
      </div>
      <p class="card-desc">${ex.skillTested.substring(0, 100)}…</p>
      <div class="progress-bar mt-2">
        <div class="progress-fill" style="width:${status === 'ready' ? '100' : status === 'progress' ? '50' : '0'}%"></div>
      </div>
    `;
		card.addEventListener('click', (e) => {
			if (e.target.closest('.status-selector')) return;
			window.location.hash = `#/exercise/${id}`;
		});
		cardsContainer.appendChild(card);
		renderStatusSelector(id, card.querySelector(`#status-${id}`));
	});

	// Render timeline
	const timelineEl = container.querySelector('#timeline');
	REVISION_TIMELINE.forEach((item, i) => {
		const ex = EXERCISES[item.id];
		const status = getExerciseStatus(item.id);
		timelineEl.innerHTML += `
      <div style="display:flex;align-items:center;gap:1rem;padding:0.75rem 0;${i < REVISION_TIMELINE.length - 1 ? 'border-bottom:1px solid var(--border-glass)' : ''}">
        <span style="width:28px;height:28px;border-radius:50%;background:linear-gradient(135deg,var(--accent-purple),var(--accent-cyan));display:flex;align-items:center;justify-content:center;font-size:0.75rem;font-weight:700;color:#fff;flex-shrink:0">${i + 1}</span>
        <div style="flex:1">
          <a href="#/exercise/${item.id}" style="font-weight:600;font-size:0.9rem">${ex.icon} ${ex.displayName}</a>
          <div class="text-muted text-sm">${item.reason}</div>
        </div>
        <span style="font-size:0.8rem">${getStatusIcon(status)} ${getStatusLabel(status)}</span>
      </div>
    `;
	});

	// Listen for progress changes
	document.addEventListener('progress-changed', () => {
		const p = getGlobalProgress();
		const fill = container.querySelector('.progress-fill');
		if (fill) fill.style.width = p.percent + '%';
	});
}

function renderDifficulty(level) {
	let html = '';
	for (let i = 0; i < 3; i++) {
		html += `<span class="star${i < level ? '' : ' empty'}">★</span>`;
	}
	return html;
}

function getTrustBadge(trust) {
	if (trust.subject === 'complete') return '<span class="tag tag-green">✅ Sujet fiable</span>';
	if (trust.subject === 'corrupted') return '<span class="tag tag-orange">⚠️ Sujet corrompu</span>';
	if (trust.subject === 'missing') return '<span class="tag tag-red">❓ Sujet manquant</span>';
	return '';
}
