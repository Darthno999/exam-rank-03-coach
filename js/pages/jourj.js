// jourj.js — Page "Checklist Jour J"
import { storage } from '../storage.js';

export function renderJourJ(container) {
	container.innerHTML = `
    <div class="content">
      <h1>🏁 Checklist Jour J</h1>
      <p class="text-muted">Le protocole complet pour le jour de l'exam. Rien d'oublié.</p>

      <div class="alert alert-info mb-2">
        <span class="alert-icon">ℹ️</span>
        <span>Cette checklist est persistée dans ton navigateur. Coche chaque item au fur et à mesure de ta progression.</span>
      </div>

      <div class="section">
        <h2 class="section-title"><span class="icon">📖</span> 1. Lecture du sujet</h2>
        <div class="card">
          <ul class="checklist">
            ${makeChecklist('jourj_lecture', [
		'Lire le sujet en entier (pas de skim)',
		'Identifier : programme ou fonction ?',
		'Noter le prototype / la signature exacte',
		'Lister les fonctions autorisées',
		'Comprendre le format de sortie (espaces, \\n, séparateurs)',
		'Re-lire les exemples entrée/sortie',
		'Identifier les cas d\'erreur mentionnés'
	])}
          </ul>
        </div>
      </div>

      <div class="section">
        <h2 class="section-title"><span class="icon">📋</span> 2. Extraction du contrat</h2>
        <div class="card">
          <ul class="checklist">
            ${makeChecklist('jourj_contrat', [
		'Écrire en commentaire le contrat exact (entrée → sortie)',
		'Noter le type de chaque argument',
		'Identifier le type de retour',
		'Lister les allocations nécessaires (malloc ? static ?)',
		'Identifier le critère de terminaison',
		'Repérer les contraintes implicites (pas de doublons, ordre, etc.)'
	])}
          </ul>
        </div>
      </div>

      <div class="section">
        <h2 class="section-title"><span class="icon">📐</span> 3. Squelette mental</h2>
        <div class="card">
          <ul class="checklist">
            ${makeChecklist('jourj_squelette', [
		'Identifier l\'approche : itératif ? récursif ? backtracking ?',
		'Identifier les structures de données (tableau, buffer, index)',
		'Découper en sous-fonctions logiques',
		'Écrire les signatures des sous-fonctions',
		'Identifier la boucle/récursion principale',
		'Identifier la condition d\'arrêt'
	])}
          </ul>
        </div>
      </div>

      <div class="section">
        <h2 class="section-title"><span class="icon">🧪</span> 4. Plan de tests</h2>
        <div class="card">
          <ul class="checklist">
            ${makeChecklist('jourj_tests', [
		'Tester avec les exemples du sujet',
		'Tester le cas vide (aucun argument, chaîne vide)',
		'Tester le cas trivial (1 élément)',
		'Tester un cas moyen',
		'Tester un cas avec doublons (si applicable)',
		'Tester le format de sortie avec cat -e',
		'Vérifier les cas d\'erreur (mauvais args, malloc fail)',
		'Tester un gros input (si tu as le temps)'
	])}
          </ul>
        </div>
      </div>

      <div class="section">
        <h2 class="section-title"><span class="icon">🚀</span> 5. Push & vérification finale</h2>
        <div class="card">
          <ul class="checklist">
            ${makeChecklist('jourj_push', [
		'Compiler avec -Wall -Wextra -Werror → 0 warning',
		'Relancer les tests une dernière fois',
		'Vérifier que les bons fichiers sont dans le bon dossier',
		'Vérifier le nom des fichiers (exactement ce que le sujet demande)',
		'git add / git commit / git push',
		'Vérifier sur l\'interface web que le push est visible',
		'Relire les noms de fichiers demandés une dernière fois'
	])}
          </ul>
        </div>
      </div>

      <div class="section">
        <h2 class="section-title"><span class="icon">🧘</span> 6. Erreurs de panique à éviter</h2>
        <div class="card">
          <div class="accordion" id="panic-errors">
            <div class="accordion-item">
              <div class="accordion-header" tabindex="0" role="button" aria-expanded="false">
                <span>❌ Coder sans avoir lu le sujet en entier</span>
                <span class="arrow">▼</span>
              </div>
              <div class="accordion-body">
                <div class="accordion-content text-sm">Tu vas forcément manquer une contrainte. 3 minutes de lecture en plus = 20 minutes de debug en moins.</div>
              </div>
            </div>
            <div class="accordion-item">
              <div class="accordion-header" tabindex="0" role="button" aria-expanded="false">
                <span>❌ Changer d'approche à mi-chemin</span>
                <span class="arrow">▼</span>
              </div>
              <div class="accordion-body">
                <div class="accordion-content text-sm">Si ton approche initiale est raisonnable, continue. Recommencer de zéro te coûtera 15+ minutes. Cependant, si après 40% du temps tu n'as rien qui compile, c'est le moment de simplifier.</div>
              </div>
            </div>
            <div class="accordion-item">
              <div class="accordion-header" tabindex="0" role="button" aria-expanded="false">
                <span>❌ Debug sans hypothèse</span>
                <span class="arrow">▼</span>
              </div>
              <div class="accordion-body">
                <div class="accordion-content text-sm">Ne change pas du code au hasard. Formule une hypothèse ("je pense que le problème est dans la boucle X car le symptôme Y"), ajoute un printf pour confirmer, puis corrige.</div>
              </div>
            </div>
            <div class="accordion-item">
              <div class="accordion-header" tabindex="0" role="button" aria-expanded="false">
                <span>❌ Oublier de push</span>
                <span class="arrow">▼</span>
              </div>
              <div class="accordion-body">
                <div class="accordion-content text-sm">Ton code n'existe pas tant qu'il n'est pas pushé. Push souvent, dès que quelque chose compile.</div>
              </div>
            </div>
            <div class="accordion-item">
              <div class="accordion-header" tabindex="0" role="button" aria-expanded="false">
                <span>❌ Se battre avec un edge case obscur</span>
                <span class="arrow">▼</span>
              </div>
              <div class="accordion-body">
                <div class="accordion-content text-sm">Si ton code passe 90% des tests mais échoue sur un cas limite bizarre, push d'abord ta version actuelle, puis essaie de fixer. Mieux vaut une solution presque complète pushée qu'une solution parfaite pas pushée.</div>
              </div>
            </div>
            <div class="accordion-item">
              <div class="accordion-header" tabindex="0" role="button" aria-expanded="false">
                <span>❌ Ne pas tester du tout</span>
                <span class="arrow">▼</span>
              </div>
              <div class="accordion-body">
                <div class="accordion-content text-sm">Même si tu es sûr de toi : teste. Un espace en trop, un \\n manquant, et c'est KO. 2 minutes de tests = assurance.</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick reset -->
      <div class="text-center mt-3">
        <button class="btn btn-sm btn-secondary" id="reset-jourj">🔄 Réinitialiser toutes les checklists du jour J</button>
      </div>
    </div>
  `;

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

	// Reset button
	container.querySelector('#reset-jourj').addEventListener('click', () => {
		['jourj_lecture', 'jourj_contrat', 'jourj_squelette', 'jourj_tests', 'jourj_push'].forEach(id => {
			storage.remove('checklist_' + id);
		});
		container.querySelectorAll('.checklist-item').forEach(item => {
			item.classList.remove('checked');
			item.querySelector('input[type="checkbox"]').checked = false;
		});
	});
}

function makeChecklist(id, items) {
	return items.map((item, i) => `
    <li class="checklist-item" data-checklist="${id}" data-index="${i}">
      <input type="checkbox" aria-label="${item}">
      <span class="checklist-label">${item}</span>
    </li>
  `).join('');
}
