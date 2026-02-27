// revue.js — Page "Revue de code" interactive
import { EXERCISES, EXERCISE_ORDER } from '../../data/exercises.js';

export function renderRevue(container) {
	container.innerHTML = `
    <div class="content">
      <h1>🔎 Revue de Code</h1>
      <p class="text-muted">Colle ton code ci-dessous. Le guide te donnera des pistes de diagnostic structurées — sans jamais livrer la solution complète.</p>

      <div class="alert alert-info mb-2">
        <span class="alert-icon">ℹ️</span>
        <span>Cette revue est un guide statique basé sur les erreurs fréquentes de chaque exercice. Elle ne fait pas d'analyse dynamique de ton code.</span>
      </div>

      <div class="section">
        <h3>1. Sélectionne l'exercice</h3>
        <select class="select" id="revue-exercise" style="width:100%;max-width:300px">
          ${EXERCISE_ORDER.map(id => `<option value="${id}">${EXERCISES[id].icon} ${EXERCISES[id].displayName}</option>`).join('')}
        </select>
      </div>

      <div class="section">
        <h3>2. Colle ton code</h3>
        <textarea class="textarea" id="revue-code" placeholder="// Colle ton code C ici…" style="min-height:250px;font-size:0.82rem"></textarea>
      </div>

      <div class="section">
        <div class="btn-group">
          <button class="btn btn-primary" id="revue-analyze">🔍 Analyser mon code</button>
          <button class="btn btn-secondary" id="revue-clear">Effacer</button>
        </div>
      </div>

      <div id="revue-results" class="section hidden"></div>
    </div>
  `;

	const exerciseSelect = container.querySelector('#revue-exercise');
	const codeArea = container.querySelector('#revue-code');
	const analyzeBtn = container.querySelector('#revue-analyze');
	const clearBtn = container.querySelector('#revue-clear');
	const resultsDiv = container.querySelector('#revue-results');

	analyzeBtn.addEventListener('click', () => {
		const code = codeArea.value.trim();
		const exId = exerciseSelect.value;
		if (!code) {
			resultsDiv.innerHTML = '<div class="alert alert-warning"><span class="alert-icon">⚠️</span><span>Colle d\'abord ton code pour obtenir un diagnostic.</span></div>';
			resultsDiv.classList.remove('hidden');
			return;
		}
		analyzeCode(code, exId, resultsDiv);
	});

	clearBtn.addEventListener('click', () => {
		codeArea.value = '';
		resultsDiv.classList.add('hidden');
	});
}

function analyzeCode(code, exId, resultsDiv) {
	const ex = EXERCISES[exId];
	const checks = getChecks(exId, code);
	const issues = checks.filter(c => c.found);
	const passed = checks.filter(c => !c.found);

	let html = '<h2 class="section-title"><span class="icon">📋</span> Diagnostic</h2>';

	if (issues.length === 0) {
		html += `
      <div class="alert alert-success">
        <span class="alert-icon">✅</span>
        <span>Aucun problème fréquent détecté ! Vérifie tout de même avec les tests de l'exercice.</span>
      </div>
    `;
	} else {
		html += `<p class="text-muted text-sm mb-2">${issues.length} point(s) à vérifier détecté(s)</p>`;
		issues.forEach(issue => {
			html += `
        <div class="card mb-2">
          <h4 style="color:var(--accent-orange)">⚠️ ${issue.problem}</h4>
          <p class="text-sm mt-1"><strong>Pourquoi c'est un problème :</strong> ${issue.why}</p>
          <p class="text-sm"><strong>Impact :</strong> ${issue.impact}</p>
          <p class="text-sm"><strong>Correction recommandée :</strong> ${issue.fix}</p>
          <p class="text-sm"><strong>Test à lancer :</strong> ${issue.test}</p>
        </div>
      `;
		});
	}

	// General tips for the exercise
	html += `
    <h3 class="mt-3">📌 Points clés pour ${ex.displayName}</h3>
    <div class="card">
      <ul class="content">
        ${ex.readyChecklist.map(item => `<li>${item}</li>`).join('')}
      </ul>
    </div>
  `;

	// Debug guide
	html += `
    <h3 class="mt-2">🔧 Si ton code ne marche toujours pas</h3>
    ${ex.debugGuide.map(d => `
      <div class="card mb-2">
        <h4 style="color:var(--accent-red)">🔴 ${d.symptom}</h4>
        <p class="text-sm mt-1"><strong>Hypothèse :</strong> ${d.hypothesis}</p>
        <p class="text-sm"><strong>Fix :</strong> ${d.fix}</p>
      </div>
    `).join('')}
  `;

	resultsDiv.innerHTML = html;
	resultsDiv.classList.remove('hidden');
}

function getChecks(exId, code) {
	const checks = [];
	const lower = code.toLowerCase();

	// Generic checks
	if (!code.includes('\\0') && !code.includes("'\\0'")) {
		checks.push({ found: true, problem: 'Pas de \\0 visible', why: 'Les chaînes en C doivent être terminées par \\0.', impact: 'Comportement indéfini, crash possible.', fix: 'Ajoute str[len] = \'\\0\' après chaque construction de chaîne.', test: 'Compile et lance avec valgrind pour détecter les lectures hors bornes.' });
	} else {
		checks.push({ found: false });
	}

	if (code.includes('malloc') && !code.includes('free')) {
		checks.push({ found: true, problem: 'malloc sans free', why: 'Mémoire allouée jamais libérée → fuite mémoire.', impact: 'En exam ce n\'est pas toujours testé, mais c\'est une mauvaise habitude.', fix: 'Ajoute un free() pour chaque malloc().', test: 'Compile avec -fsanitize=leak.' });
	}

	if (code.includes('malloc') && !code.includes('NULL') && !code.includes('null') && !code.includes('!')) {
		checks.push({ found: true, problem: 'Pas de vérification du retour de malloc', why: 'malloc peut retourner NULL si plus de mémoire.', impact: 'Segfault si tu déréférences un pointeur NULL.', fix: 'Vérifie toujours if (!ptr) après un malloc.', test: 'Test avec de très gros inputs.' });
	}

	// Exercise-specific checks
	if (exId === 'broken_gnl') {
		if (!code.includes('static')) {
			checks.push({ found: true, problem: 'Pas de variable static', why: 'get_next_line a besoin de conserver l\'état entre les appels (buffer, index).', impact: 'Les données entre appels sont perdues → seulement la première ligne fonctionne.', fix: 'Déclare le buffer et les index comme static.', test: 'Appelle get_next_line en boucle sur un fichier multi-lignes.' });
		}
		if (!code.includes('BUFFER_SIZE') && !code.includes('buffer_size')) {
			checks.push({ found: true, problem: 'BUFFER_SIZE non utilisé', why: 'Le sujet impose de lire par blocs de BUFFER_SIZE.', impact: 'Comportement incorrect ou non-compilation avec -D BUFFER_SIZE=42.', fix: 'Utilise BUFFER_SIZE dans ton read().', test: 'Compile avec -D BUFFER_SIZE=42.' });
		}
		if (!code.includes('read(') && !code.includes('read (')) {
			checks.push({ found: true, problem: 'Pas d\'appel à read()', why: 'get_next_line doit lire depuis un fd avec read().', impact: 'Le programme ne lit rien.', fix: 'Ajoute read(fd, buf, BUFFER_SIZE) dans ta boucle.', test: 'Test basique avec un fichier.' });
		}
	}

	if (exId === 'filter') {
		if (!code.includes('argc') && !code.includes('ac')) {
			checks.push({ found: true, problem: 'Pas de vérification d\'argc', why: 'Le sujet demande exactement 1 argument. 0 ou 2+ → return 1.', impact: 'Segfault si argv[1] n\'existe pas.', fix: 'Ajoute if (ac != 2) return 1; au début du main.', test: './filter (sans arg), ./filter a b (deux args).' });
		}
		if (!code.includes('*') || (!code.includes('write') && !code.includes('printf'))) {
			checks.push({ found: true, problem: 'Pas de remplacement par * visible', why: 'Le programme doit remplacer chaque occurrence par des *.', impact: 'Sortie incorrecte.', fix: 'Pour chaque match, écris strlen(pattern) étoiles.', test: 'echo "abcabc" | ./filter abc → "******".' });
		}
	}

	if (exId === 'n_queens') {
		if (!code.includes('abs') && !code.match(/\b\w+\s*-\s*\w+\b.*==.*\b\w+\s*-\s*\w+\b/)) {
			checks.push({ found: true, problem: 'Pas de vérification de diagonale visible', why: 'Les N-queens nécessitent une vérification de conflit diagonal (abs(row_i - row_j) == abs(col_i - col_j)).', impact: 'Trop de solutions affichées (pas de filtrage diagonal).', fix: 'Ajoute la vérification abs(board[i] - row) == abs(i - col).', test: 'N=4 doit donner exactement 2 solutions.' });
		}
	}

	if (exId === 'permutations') {
		if (code.includes('sort') || code.includes('tri') || code.includes('bubble')) {
			// Good - they're sorting
		} else if (!lower.includes('sort') && !code.includes('s[i] > s[i + 1]') && !code.includes('s[i] > s[i+1]')) {
			checks.push({ found: true, problem: 'Pas de tri initial visible', why: 'L\'algorithme next_permutation nécessite que la chaîne soit triée au départ.', impact: 'Des permutations seront manquantes (le début sera sauté).', fix: 'Trie la chaîne par ordre croissant avant de commencer.', test: '"test" doit donner 12 permutations, pas moins.' });
		}
	}

	if (exId === 'rip') {
		if (!code.includes('puts')) {
			checks.push({ found: true, problem: 'puts() non utilisé', why: 'Le sujet autorise uniquement puts et write. puts ajoute automatiquement un \\n.', impact: 'Format de sortie potentiellement incorrect.', fix: 'Utilise puts(s) pour afficher chaque solution.', test: 'Vérifie avec cat -e que chaque ligne se termine par $.' });
		}
		if (!code.includes(' ') || !code.includes("' '")) {
			checks.push({ found: true, problem: 'Remplacement par espace non visible', why: 'Les parenthèses supprimées sont remplacées par des espaces, pas supprimées.', impact: 'Le format de sortie sera incorrect.', fix: 'Remplace s[i] = \' \' (espace), pas suppression.', test: './rip "( ( )" → "  ( )" et "(   )".' });
		}
	}

	return checks;
}
