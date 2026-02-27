// comprendre.js — Page "Comprendre l'exam"
import { storage } from '../storage.js';

export function renderComprendre(container) {
	container.innerHTML = `
    <div class="content">
      <h1>🧠 Comprendre l'Exam Rank 03</h1>
      <p class="text-muted">La méthode pour aborder l'exam efficacement, sans perdre de temps.</p>

      <div class="section">
        <h2 class="section-title"><span class="icon">📋</span> Méthode en 6 étapes</h2>
        <div class="card">
          <div class="method-steps">
            ${renderStep(1, 'Lire le sujet EN ENTIER', 'Ne saute pas les exemples. Lis le format de sortie exact. Note les fonctions autorisées. Repère les cas limites mentionnés.')}
            ${renderStep(2, 'Identifier la vraie difficulté', 'Ce n\'est jamais "écrire du C". C\'est comprendre le contrat exact et les edge cases. Demande-toi : qu\'est-ce qui rend cet exo différent d\'un exercice basique ?')}
            ${renderStep(3, 'Planifier avant de coder', 'Écris le squelette sur papier ou en commentaires. Identifie les sous-problèmes. Ne commence pas à taper du code sans plan.')}
            ${renderStep(4, 'Coder par petits blocs', 'Écris une fonction à la fois. Compile souvent. Teste chaque morceau avant de passer au suivant.')}
            ${renderStep(5, 'Tester systématiquement', 'Les cas simples d\'abord, puis les edge cases. Teste le cas vide, le cas 1 élément, le cas gros input. Compare avec les exemples du sujet.')}
            ${renderStep(6, 'Vérifier avant de push', 'Relis le sujet une dernière fois. Vérifie le format exact. Vérifie les fuites mémoire. Compile avec -Wall -Wextra -Werror.')}
          </div>
        </div>
      </div>

      <div class="section">
        <h2 class="section-title"><span class="icon">⚡</span> Lire un sujet rapidement</h2>
        <div class="card">
          <ul class="content">
            <li><strong>Première lecture (30s) :</strong> nom, prototype/programme, fonctions autorisées</li>
            <li><strong>Deuxième lecture (1min) :</strong> description complète, qu'est-ce que le programme fait exactement</li>
            <li><strong>Troisième lecture (1min) :</strong> exemples d'entrée/sortie → c'est ta spec technique</li>
            <li><strong>Quatrième lecture (30s) :</strong> gestion d'erreurs, cas limites mentionnés</li>
          </ul>
          <div class="alert alert-warning mt-2">
            <span class="alert-icon">⚠️</span>
            <span>Les exemples du sujet sont ta vérité. Si le texte dit une chose et l'exemple en montre une autre, suis l'exemple.</span>
          </div>
        </div>
      </div>

      <div class="section">
        <h2 class="section-title"><span class="icon">💀</span> Erreurs fatales à éviter</h2>
        <div class="card">
          <div class="accordion" id="fatal-errors">
            ${renderAccordion('malloc sans free / free sans malloc', 'En exam, les fuites mémoire ne sont pas forcément testées, mais un double free ou un use-after-free provoque un crash. Règle : chaque malloc a son free. Chaque pointeur libre est mis à NULL.')}
            ${renderAccordion('read sans vérifier le retour', 'read() retourne -1 en erreur, 0 en EOF, et le nombre d\'octets lus sinon. Ignorer le retour → comportement indéfini. Vérifie TOUJOURS.')}
            ${renderAccordion('Récursion infinie', 'Si ta condition d\'arrêt est fausse ou absente, le programme stack overflow. Toujours vérifier : est-ce que chaque appel récursif rapproche de la condition d\'arrêt ?')}
            ${renderAccordion('Doublons dans la sortie', 'Pour permutations, powerset : si tu ne gères pas les doublons, tu auras trop de lignes et le diff échouera. C\'est un KO automatique.')}
            ${renderAccordion('Mauvais format de sortie', 'Un espace en trop, un \\n manquant, un chiffre décalé → KO. Le correcteur compare byte par byte. Utilise cat -e pour vérifier.')}
            ${renderAccordion('Oublier \\0 en fin de chaîne', 'Classique. Ta chaîne a l\'air correcte à l\'affichage mais des octets parasites traînent après. Mets toujours str[len] = \'\\0\' explicitement.')}
          </div>
        </div>
      </div>

      <div class="section">
        <h2 class="section-title"><span class="icon">✅</span> Checklists essentielles</h2>

        <h3 class="mt-2">Avant de compiler</h3>
        <ul class="checklist" id="checklist-compile">
          ${renderChecklist('compile', [
		'Mon code compile avec -Wall -Wextra -Werror',
		'Je n\'utilise que les fonctions autorisées',
		'Tous mes pointeurs sont initialisés',
		'Toutes mes chaînes sont terminées par \\0',
		'Mes boucles ont une condition d\'arrêt correcte',
		'Pas de variable non initialisée',
		'Les prototypes sont corrects (types, nombre d\'arguments)'
	])}
        </ul>

        <h3 class="mt-2">Avant de push</h3>
        <ul class="checklist" id="checklist-push">
          ${renderChecklist('push', [
		'Mon programme produit la sortie exacte attendue (cat -e)',
		'J\'ai testé avec les exemples du sujet',
		'J\'ai testé les cas limites (vide, 1 élément, gros input)',
		'J\'ai testé les erreurs (mauvais arguments, fichier inexistant)',
		'Mon programme ne segfault pas',
		'Mon programme retourne le bon code (0 ou 1)',
		'J\'ai relu le sujet une dernière fois',
		'Mes fichiers sont dans le bon répertoire'
	])}
        </ul>

        <h3 class="mt-2">Quand je bloque</h3>
        <ul class="checklist" id="checklist-block">
          ${renderChecklist('block', [
		'Je relis le sujet — ai-je bien compris ce qui est demandé ?',
		'Je vérifie mes exemples manuellement à la main',
		'Je simplifie : est-ce que mon code marche pour le cas le plus simple ?',
		'J\'ajoute des printf de debug pour voir l\'état interne',
		'Je redémarre la fonction qui pose problème de zéro',
		'Je vérifie les edge cases un par un',
		'Je respire. 5 minutes de pause valent mieux que 20 minutes de frustration.'
	])}
        </ul>
      </div>

      <div class="section">
        <h2 class="section-title"><span class="icon">🎯</span> Choisir la bonne approche</h2>
        <div class="card">
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Type de problème</th>
                  <th>Approche</th>
                  <th>Piège</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Lecture / parsing (broken_GNL, filter)</td>
                  <td>Buffer + index, lecture séquentielle</td>
                  <td>Oublier le buffer statique / mauvais avancement</td>
                </tr>
                <tr>
                  <td>Permutations, combinaisons</td>
                  <td>Next permutation lexicographique OU backtracking avec skip</td>
                  <td>Doublons si lettres/éléments répétés</td>
                </tr>
                <tr>
                  <td>Sous-ensembles (powerset)</td>
                  <td>Include/Exclude récursif</td>
                  <td>Confondre sous-ensemble et permutation</td>
                </tr>
                <tr>
                  <td>Placement (n_queens)</td>
                  <td>Backtracking colonne par colonne + pruning</td>
                  <td>Oublier les diagonales</td>
                </tr>
                <tr>
                  <td>Suppression minimale (rip)</td>
                  <td>Compter les invalides + backtracking</td>
                  <td>Non-minimalité, doublons</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `;

	initAccordions(container);
	initChecklists(container);
}

function renderStep(n, title, desc) {
	return `
    <div style="display:flex;gap:1rem;align-items:flex-start;padding:1rem 0;border-bottom:1px solid var(--border-glass)">
      <span style="width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,var(--accent-purple),var(--accent-cyan));display:flex;align-items:center;justify-content:center;font-size:0.85rem;font-weight:700;color:#fff;flex-shrink:0">${n}</span>
      <div>
        <div style="font-weight:600;font-size:0.95rem;margin-bottom:0.25rem">${title}</div>
        <div class="text-muted text-sm">${desc}</div>
      </div>
    </div>
  `;
}

function renderAccordion(title, content) {
	return `
    <div class="accordion-item">
      <div class="accordion-header" tabindex="0" role="button" aria-expanded="false">
        <span>${title}</span>
        <span class="arrow">▼</span>
      </div>
      <div class="accordion-body">
        <div class="accordion-content text-sm">${content}</div>
      </div>
    </div>
  `;
}

function renderChecklist(id, items) {
	return items.map((item, i) => `
    <li class="checklist-item" data-checklist="${id}" data-index="${i}">
      <input type="checkbox" aria-label="${item}">
      <span class="checklist-label">${item}</span>
    </li>
  `).join('');
}

function initAccordions(container) {
	container.querySelectorAll('.accordion-header').forEach(header => {
		header.addEventListener('click', () => {
			const item = header.parentElement;
			item.classList.toggle('open');
			header.setAttribute('aria-expanded', item.classList.contains('open'));
		});
		header.addEventListener('keypress', (e) => {
			if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); header.click(); }
		});
	});
}

function initChecklists(container) {
	container.querySelectorAll('.checklist-item').forEach(item => {
		const id = item.dataset.checklist;
		const idx = parseInt(item.dataset.index);
		const cb = item.querySelector('input[type="checkbox"]');
		const saved = storage.getChecklist(id);
		if (saved[idx]) {
			cb.checked = true;
			item.classList.add('checked');
		}
		const toggle = () => {
			cb.checked = !cb.checked;
			item.classList.toggle('checked', cb.checked);
			storage.setChecklistItem(id, idx, cb.checked);
		};
		item.addEventListener('click', (e) => { if (e.target !== cb) toggle(); });
		cb.addEventListener('change', () => {
			item.classList.toggle('checked', cb.checked);
			storage.setChecklistItem(id, idx, cb.checked);
		});
	});
}
