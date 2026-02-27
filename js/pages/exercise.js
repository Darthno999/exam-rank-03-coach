// exercise.js — Template page for each exercise
import { EXERCISES } from '../../data/exercises.js';
import { renderStatusSelector } from '../progress.js';
import { storage } from '../storage.js';

export function renderExercise(container, params) {
	const id = params.id;
	const ex = EXERCISES[id];
	if (!ex) {
		container.innerHTML = '<div class="content"><h1>Exercice introuvable</h1><p><a href="#/">Retour au dashboard</a></p></div>';
		return;
	}

	container.innerHTML = `
    <div class="content">
      <div style="display:flex;align-items:center;gap:1rem;margin-bottom:0.5rem;flex-wrap:wrap">
        <a href="#/" class="btn btn-sm btn-secondary">← Dashboard</a>
        <span class="tag ${ex.level === 1 ? 'tag-purple' : 'tag-pink'}">Level ${ex.level}</span>
        <span class="difficulty">${renderDifficulty(ex.difficulty)}</span>
        <div id="ex-status"></div>
      </div>
      <h1>${ex.icon} ${ex.displayName}</h1>
      ${ex.compilationNote ? `<div class="alert alert-info"><span class="alert-icon">ℹ️</span><span>${ex.compilationNote}</span></div>` : ''}

      <!-- Trust box -->
      <div class="trust-box">
        <h4>🔍 Source de confiance</h4>
        ${ex.trustDetails.map(t => `<div class="trust-item"><span class="icon">${t.icon}</span><span>${t.text}</span></div>`).join('')}
      </div>

      <!-- Tabs -->
      <div class="tabs" role="tablist">
        <button class="tab-btn active" data-tab="contrat" role="tab" aria-selected="true">Contrat</button>
        <button class="tab-btn" data-tab="strategie" role="tab">Stratégie</button>
        <button class="tab-btn" data-tab="pieges" role="tab">Pièges</button>
        <button class="tab-btn" data-tab="tests" role="tab">Tests</button>
        <button class="tab-btn" data-tab="debug" role="tab">Debug</button>
        <button class="tab-btn" data-tab="snippets" role="tab">Snippets</button>
      </div>

      <!-- Tab: Contrat -->
      <div class="tab-panel active" id="panel-contrat">
        <div class="section">
          <h2 class="section-title"><span class="icon">📜</span> Contrat exact</h2>
          <div class="card">
            <table class="contract-table">
              <tr><td style="font-weight:600;width:120px;vertical-align:top">Mission</td><td>${ex.contract.what}</td></tr>
              <tr><td style="font-weight:600;vertical-align:top">Entrée</td><td>${ex.contract.input}</td></tr>
              <tr><td style="font-weight:600;vertical-align:top">Sortie</td><td>${ex.contract.output}</td></tr>
              <tr><td style="font-weight:600;vertical-align:top">Format</td><td>${ex.contract.format}</td></tr>
              <tr><td style="font-weight:600;vertical-align:top">Erreurs</td><td>${ex.contract.errors}</td></tr>
              <tr><td style="font-weight:600;vertical-align:top">Fichiers</td><td><code>${ex.files.join('</code>, <code>')}</code></td></tr>
              <tr><td style="font-weight:600;vertical-align:top">Fonctions</td><td><code>${ex.allowedFn.join('</code>, <code>')}</code></td></tr>
            </table>
          </div>
        </div>

        <div class="section">
          <h2 class="section-title"><span class="icon">🎯</span> Ce que l'exam teste</h2>
          <div class="card">
            <p>${ex.skillTested}</p>
          </div>
        </div>

        <div class="section">
          <h2 class="section-title"><span class="icon">🔒</span> Invariants</h2>
          <div class="card">
            <ul class="content">
              ${ex.invariants.map(inv => `<li>${inv}</li>`).join('')}
            </ul>
          </div>
        </div>

        <div class="section">
          <h2 class="section-title"><span class="icon">📊</span> Complexité</h2>
          <div class="card">
            <p>${ex.complexity}</p>
          </div>
        </div>
      </div>

      <!-- Tab: Stratégie -->
      <div class="tab-panel" id="panel-strategie">
        <div class="section">
          <h2 class="section-title"><span class="icon">🗺️</span> Stratégie de résolution</h2>
          <div class="card">
            <h4>Vue d'ensemble</h4>
            <p>${ex.strategy.overview}</p>

            <h4 class="mt-2">Sous-problèmes</h4>
            <ol class="content">
              ${ex.strategy.subproblems.map(sp => `<li>${sp}</li>`).join('')}
            </ol>

            <h4 class="mt-2">Structures utiles</h4>
            <p class="text-sm">${ex.strategy.structures}</p>

            <h4 class="mt-2">Condition d'arrêt</h4>
            <p class="text-sm">${ex.strategy.stopCondition}</p>

            ${ex.strategy.pruning ? `<h4 class="mt-2">Pruning</h4><p class="text-sm">${ex.strategy.pruning}</p>` : ''}
          </div>
        </div>

        <div class="section">
          <h2 class="section-title"><span class="icon">✅</span> Critère de réussite</h2>
          <ul class="checklist" id="checklist-ready">
            ${ex.readyChecklist.map((item, i) => `
              <li class="checklist-item" data-checklist="ready_${id}" data-index="${i}">
                <input type="checkbox" aria-label="${item}">
                <span class="checklist-label">${item}</span>
              </li>
            `).join('')}
          </ul>
        </div>
      </div>

      <!-- Tab: Pièges -->
      <div class="tab-panel" id="panel-pieges">
        <div class="section">
          <h2 class="section-title"><span class="icon">⚠️</span> Pièges fréquents</h2>
          <div class="accordion" id="pitfalls-accordion">
            ${ex.pitfalls.map((p, i) => `
              <div class="accordion-item">
                <div class="accordion-header" tabindex="0" role="button" aria-expanded="false">
                  <span>⚠️ ${p.length > 80 ? p.substring(0, 80) + '…' : p}</span>
                  <span class="arrow">▼</span>
                </div>
                <div class="accordion-body">
                  <div class="accordion-content text-sm">${p}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- Tab: Tests -->
      <div class="tab-panel" id="panel-tests">
        <div class="section">
          <h2 class="section-title"><span class="icon">🧪</span> Tests ciblés</h2>
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>Entrée</th><th>Sortie attendue</th></tr>
              </thead>
              <tbody>
                ${ex.tests.map(t => `<tr><td><code>${escapeHtml(t.input)}</code></td><td>${escapeHtml(t.expected)}</td></tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Tab: Debug -->
      <div class="tab-panel" id="panel-debug">
        <div class="section">
          <h2 class="section-title"><span class="icon">🔧</span> Guide de debug</h2>
          ${ex.debugGuide.map(d => `
            <div class="card mb-2">
              <h4 style="color:var(--accent-red)">🔴 Symptôme : ${d.symptom}</h4>
              <p class="text-sm mt-1"><strong>Hypothèse :</strong> ${d.hypothesis}</p>
              <p class="text-sm"><strong>Correction :</strong> ${d.fix}</p>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Tab: Snippets -->
      <div class="tab-panel" id="panel-snippets">
        <div class="section">
          <h2 class="section-title"><span class="icon">💡</span> Mini extraits autorisés</h2>
          <div class="alert alert-info mb-2">
            <span class="alert-icon">ℹ️</span>
            <span>Ces snippets sont des micro-extraits ≤ 10 lignes. Ils illustrent un concept local, pas une solution complète.</span>
          </div>
          ${ex.snippets.map(s => `
            <div class="card mb-2">
              <h4>${s.title}</h4>
              <div class="code-block">${escapeHtml(s.code)}</div>
              <p class="text-sm text-muted">${s.explanation}</p>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Notes personnelles -->
      <div class="section mt-3">
        <h2 class="section-title"><span class="icon">📝</span> Mes notes</h2>
        <div class="notepad">
          <div class="notepad-header">
            <span>Notes personnelles pour ${ex.displayName}</span>
            <span class="text-muted" id="note-status">Sauvegardé</span>
          </div>
          <textarea class="textarea" id="exercise-notes" placeholder="Écris tes notes ici… Elles seront sauvegardées automatiquement." style="min-height:120px">${escapeHtml(storage.getNote(id))}</textarea>
        </div>
      </div>
    </div>
  `;

	// Init status selector
	renderStatusSelector(id, container.querySelector('#ex-status'));

	// Init tabs
	container.querySelectorAll('.tab-btn').forEach(btn => {
		btn.addEventListener('click', () => {
			container.querySelectorAll('.tab-btn').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
			container.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
			btn.classList.add('active');
			btn.setAttribute('aria-selected', 'true');
			const panel = container.querySelector(`#panel-${btn.dataset.tab}`);
			if (panel) panel.classList.add('active');
		});
	});

	// Init accordions
	container.querySelectorAll('.accordion-header').forEach(header => {
		header.addEventListener('click', () => {
			header.parentElement.classList.toggle('open');
			header.setAttribute('aria-expanded', header.parentElement.classList.contains('open'));
		});
		header.addEventListener('keypress', (e) => {
			if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); header.click(); }
		});
	});

	// Init checklists
	container.querySelectorAll('.checklist-item').forEach(item => {
		const clId = item.dataset.checklist;
		const idx = parseInt(item.dataset.index);
		const cb = item.querySelector('input[type="checkbox"]');
		const saved = storage.getChecklist(clId);
		if (saved[idx]) { cb.checked = true; item.classList.add('checked'); }
		const toggle = () => {
			cb.checked = !cb.checked;
			item.classList.toggle('checked', cb.checked);
			storage.setChecklistItem(clId, idx, cb.checked);
		};
		item.addEventListener('click', (e) => { if (e.target !== cb) toggle(); });
		cb.addEventListener('change', () => {
			item.classList.toggle('checked', cb.checked);
			storage.setChecklistItem(clId, idx, cb.checked);
		});
	});

	// Init notes
	const notesEl = container.querySelector('#exercise-notes');
	const noteStatus = container.querySelector('#note-status');
	let saveTimeout;
	if (notesEl) {
		notesEl.addEventListener('input', () => {
			noteStatus.textContent = 'Enregistrement…';
			clearTimeout(saveTimeout);
			saveTimeout = setTimeout(() => {
				storage.setNote(id, notesEl.value);
				noteStatus.textContent = 'Sauvegardé ✓';
			}, 500);
		});
	}
}

function renderDifficulty(level) {
	let html = '';
	for (let i = 0; i < 3; i++) html += `<span class="star${i < level ? '' : ' empty'}">★</span>`;
	return html;
}

function escapeHtml(str) {
	if (!str) return '';
	return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
