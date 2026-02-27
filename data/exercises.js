// exercises.js — Structured data for all 6 exercises
// Source: workspace files (subjects, tests, ref implementations)
// NO complete solutions — only pedagogical content

export const EXERCISES = {
	broken_gnl: {
		id: 'broken_gnl',
		name: 'broken_GNL',
		displayName: 'broken_GNL (get_next_line)',
		level: 1,
		difficulty: 1,
		icon: '📖',
		files: ['get_next_line.c', 'get_next_line.h'],
		allowedFn: ['atoi', 'printf', 'read', 'write', 'malloc'],
		compilationNote: 'Compilé avec -D BUFFER_SIZE=42',
		trustSource: {
			subject: 'corrupted',
			prototype: 'confirmed',
			behavior: 'inferred_from_tests',
			notes: 'Le sujet est corrompu (données illisibles). Le prototype et le comportement sont déduits du test harness.'
		},
		trustDetails: [
			{ icon: '✅', text: 'Prototype : char *get_next_line(int fd) (visible dans le sujet)' },
			{ icon: '✅', text: 'Fonctions autorisées : atoi, printf, read, write, malloc' },
			{ icon: '✅', text: 'Compilation avec -D BUFFER_SIZE=42 (dans test.sh)' },
			{ icon: '✅', text: 'Retourne une ligne malloc\'d incluant le \\n' },
			{ icon: '✅', text: 'Retourne NULL quand il n\'y a plus rien à lire' },
			{ icon: '⚠️', text: 'Le corps du sujet est corrompu — comportement détaillé inféré du test harness' },
			{ icon: '❓', text: 'Gestion de fd < 0 et erreurs read : probablement retourner NULL' }
		],
		contract: {
			what: 'Implémenter une fonction qui lit un fichier descripteur ligne par ligne. Chaque appel retourne la ligne suivante (incluant le \\n final s\'il existe). Retourne NULL quand il n\'y a plus rien à lire ou en cas d\'erreur.',
			input: 'Un file descriptor (int fd) ouvert en lecture',
			output: 'Un pointeur vers une chaîne malloc\'d contenant la ligne lue (avec \\n), ou NULL',
			format: 'La chaîne retournée doit être terminée par \\0 et inclure le \\n s\'il y en a un',
			errors: 'Retourner NULL si fd < 0, si read échoue, ou si malloc échoue',
		},
		skillTested: 'Lecture par blocs depuis un file descriptor, gestion d\'un buffer statique persistant entre les appels, accumulation de données, découpage à \\n, gestion de fin de fichier.',
		invariants: [
			'Chaque appel retourne exactement une ligne (jusqu\'au prochain \\n ou EOF)',
			'Le buffer statique conserve les données non consommées entre les appels',
			'La mémoire retournée est allouée dynamiquement et doit être free\'d par l\'appelant',
			'Après la dernière ligne, tous les appels suivants retournent NULL',
			'BUFFER_SIZE est défini à la compilation, pas hardcodé'
		],
		pitfalls: [
			'Oublier de conserver le reste du buffer entre deux appels (variable statique obligatoire)',
			'Lire au-delà du buffer, provoquer un buffer overflow dans la ligne construite',
			'Ne pas gérer le cas où read retourne 0 (EOF) mais qu\'il reste des données dans le buffer statique',
			'Oublier le \\0 terminal',
			'Ne pas inclure le \\n dans la ligne retournée',
			'Ne pas gérer le cas d\'un fichier vide (premier read retourne 0)',
			'Fuites mémoire : ne pas free la ligne dans le main de test',
			'Utiliser un buffer local trop petit (le test harness utilise 70000 octets)',
			'Ne pas réinitialiser le compteur du buffer statique quand read refill'
		],
		strategy: {
			overview: 'Lire par blocs de BUFFER_SIZE dans un buffer statique. Copier caractère par caractère dans une ligne locale. Quand on rencontre \\n ou que le buffer est vide (et read retourne 0), retourner la ligne dupliquée.',
			subproblems: [
				'Maintenir un index de lecture dans le buffer statique (persistant entre appels)',
				'Savoir quand refill le buffer (index >= dernier read)',
				'Détecter la fin avec \\n ou read == 0',
				'Dupliquer la ligne construite avec malloc'
			],
			structures: 'Buffer statique char[BUFFER_SIZE], index statique, compteur de read statique',
			stopCondition: 'Quand on trouve \\n → retourner la ligne. Quand read == 0 et rien dans le buffer → retourner NULL.'
		},
		snippets: [
			{
				title: 'Pattern de refill du buffer',
				code: 'if (idx >= bytes_read) {\n    bytes_read = read(fd, buf, BUFFER_SIZE);\n    idx = 0;\n    if (bytes_read <= 0)\n        break;\n}',
				explanation: 'Quand l\'index dépasse les octets lus, on refill. Si read retourne 0 ou -1, on sort de la boucle.'
			},
			{
				title: 'Condition de coupure à \\n',
				code: 'line[y++] = buf[idx++];\nif (buf[idx - 1] == \'\\n\')\n    break;',
				explanation: 'On copie le caractère PUIS on vérifie si c\'était un \\n. Le \\n est inclus dans la ligne.'
			}
		],
		tests: [
			{ input: 'Fichier avec plusieurs lignes terminées par \\n', expected: 'Chaque appel retourne une ligne avec \\n' },
			{ input: 'Fichier sans \\n final (dernière ligne)', expected: 'Dernière ligne retournée sans \\n, puis NULL au prochain appel' },
			{ input: 'Fichier vide', expected: 'Premier appel retourne NULL' },
			{ input: 'Fichier avec une seule ligne très longue (> BUFFER_SIZE)', expected: 'La ligne entière est retournée correctement' },
			{ input: 'Lignes avec espaces et tabs', expected: 'Caractères whitespace préservés' },
			{ input: 'fd < 0', expected: 'Retourne NULL' },
			{ input: 'Fichier avec des données binaires (comme le test.txt du workspace)', expected: 'Chaque "ligne" est retournée fidèlement' }
		],
		debugGuide: [
			{ symptom: 'Première ligne correcte, mais les suivantes sont vides ou décalées', hypothesis: 'L\'index du buffer statique n\'est pas correctement maintenu entre les appels', fix: 'Vérifier que idx et bytes_read sont bien static' },
			{ symptom: 'La dernière ligne du fichier est perdue', hypothesis: 'Quand read retourne 0, on ne regarde pas si des caractères restent dans le buffer local', fix: 'Après la boucle, vérifier si y > 0 avant de retourner NULL' },
			{ symptom: 'Segfault après plusieurs appels', hypothesis: 'Buffer overflow dans la ligne locale ou accès hors limites du buffer statique', fix: 'Vérifier les bornes : idx < bytes_read et y < taille_ligne' },
			{ symptom: 'Output identique à cat mais diff échoue', hypothesis: 'Caractère \\n manquant ou en trop, ou \\0 mal placé', fix: 'Afficher les octets avec hexdump pour comparer' }
		],
		complexity: 'O(n) où n = taille totale du fichier. Chaque caractère est lu exactement une fois depuis le fd et copié une fois dans la ligne.',
		readyChecklist: [
			'Mon buffer statique et mes index sont bien static',
			'Je gère le refill quand idx >= bytes_read',
			'Je gère read retournant 0 avec des données restantes',
			'Le \\n est inclus dans la ligne retournée',
			'Je retourne NULL si rien n\'a été lu (y == 0)',
			'Ma mémoire est correctement allouée et terminée par \\0',
			'Je compile avec -D BUFFER_SIZE=42 sans warning'
		]
	},

	filter: {
		id: 'filter',
		name: 'filter',
		displayName: 'filter',
		level: 1,
		difficulty: 1,
		icon: '🔍',
		files: ['filter.c'],
		allowedFn: ['read', 'strlen', 'malloc', 'calloc', 'realloc', 'free', 'printf', 'perror'],
		trustSource: { subject: 'complete', behavior: 'confirmed_by_tests' },
		trustDetails: [
			{ icon: '✅', text: 'Sujet complet et lisible' },
			{ icon: '✅', text: 'Comportement confirmé par les tests : remplacement par * de même longueur' },
			{ icon: '✅', text: 'Gestion d\'erreur read/malloc → stderr "Error: " + message, return 1' },
			{ icon: '✅', text: '0 args, 2+ args, arg vide → return 1' }
		],
		contract: {
			what: 'Programme qui prend un seul argument s. Lit stdin et écrit stdout en remplaçant chaque occurrence de s par des * (même nombre de * que la longueur de s).',
			input: 'argv[1] = pattern à remplacer. stdin = texte à filtrer',
			output: 'stdout = texte avec pattern remplacé par des *',
			format: 'Chaque caractère du pattern est remplacé par un *. Ex: "abc" (len 3) → "***"',
			errors: 'Erreur read/malloc → "Error: " + message sur stderr, return 1. Pas d\'argument / arg vide / multiples args → return 1.'
		},
		skillTested: 'Lecture stdin, recherche de sous-chaîne, remplacement in-place ou on-the-fly, gestion d\'erreurs, parsing d\'arguments.',
		invariants: [
			'Chaque occurrence du pattern est remplacée par exactement strlen(pattern) étoiles',
			'Les caractères non matchés sont écrits tels quels',
			'Le matching est non-overlapping (après un match, on avance de strlen(pattern))',
			'Le programme ne produit aucune sortie supplémentaire (pas de \\n ajouté)'
		],
		pitfalls: [
			'Remplacer par un seul * au lieu d\'autant de * que la longueur du pattern',
			'Oublier de gérer le cas arg vide (strlen == 0 → return 1)',
			'Ne pas avancer correctement après un match (avancer de 1 au lieu de strlen)',
			'Buffer overflow si on lit tout stdin d\'un coup sans vérifier la taille',
			'Oublier le \\0 terminal après la lecture',
			'Ne pas écrire "Error: " avec le format exact sur stderr',
			'Oublier de free la mémoire allouée'
		],
		strategy: {
			overview: 'Lire tout stdin dans un buffer. Parcourir le buffer : à chaque position, tester si le pattern matche. Si oui, écrire strlen(pattern) étoiles et avancer de strlen(pattern). Sinon, écrire le caractère et avancer de 1.',
			subproblems: [
				'Lire tout stdin (boucle read)',
				'Comparer une sous-chaîne avec le pattern (strncmp maison)',
				'Écrire le résultat sur stdout'
			],
			structures: 'Un buffer pour stdin, le pattern en argv[1]',
			stopCondition: 'Fin du buffer stdin atteinte.'
		},
		snippets: [
			{
				title: 'Pattern de comparaison locale',
				code: 'int match(char *s, char *p, int len) {\n    int i = 0;\n    while (i < len && s[i] == p[i])\n        i++;\n    return (i == len);\n}',
				explanation: 'Compare len caractères. Retourne 1 si tous matchent. Utilisé à chaque position du buffer.'
			}
		],
		tests: [
			{ input: 'echo "abcdefgaaaabcdefabc" | ./filter abc', expected: '***defgaaa***def***' },
			{ input: 'echo "Salut lululul ca va ici" | ./filter lu', expected: 'Sa**t ******l ca va ici' },
			{ input: 'echo "hello world" | ./filter l', expected: 'he**o wor*d' },
			{ input: 'echo "test" | ./filter x', expected: 'test (aucun remplacement)' },
			{ input: 'echo "" | ./filter test', expected: '(sortie vide)' },
			{ input: './filter (sans argument)', expected: 'return 1, rien sur stdout' },
			{ input: './filter "" (argument vide)', expected: 'return 1' },
			{ input: './filter a b (deux arguments)', expected: 'return 1' }
		],
		debugGuide: [
			{ symptom: 'Un seul * au lieu de plusieurs', hypothesis: 'Tu écris 1 étoile par match au lieu de strlen(pattern) étoiles', fix: 'Boucle de 0 à strlen(pattern) pour écrire les *' },
			{ symptom: 'Des caractères manquent ou sont décalés', hypothesis: 'Après un match tu avances de 1 au lieu de strlen(pattern)', fix: 'Après match : index += strlen(pattern)' },
			{ symptom: 'Segfault avec arg vide', hypothesis: 'strlen("") retourne 0, boucle infinie ou division par zéro', fix: 'Vérifier strlen(av[1]) > 0 au début' }
		],
		complexity: 'O(n × m) où n = longueur stdin, m = longueur du pattern. Pour chaque position, on compare m caractères.',
		readyChecklist: [
			'Je vérifie argc == 2 et argv[1] non vide',
			'Je lis tout stdin correctement',
			'Mon strncmp maison fonctionne',
			'Je remplace par strlen(pattern) étoiles, pas 1',
			'J\'avance de strlen après un match',
			'Je gère les erreurs read/malloc avec "Error: " sur stderr',
			'Mon programme return 0 en cas de succès'
		]
	},

	n_queens: {
		id: 'n_queens',
		name: 'n_queens',
		displayName: 'n_queens',
		level: 2,
		difficulty: 3,
		icon: '♛',
		files: ['*.c', '*.h'],
		allowedFn: ['atoi', 'fprintf', 'write'],
		compilationNote: 'Sujet modifié : fonctions autorisées ajustées',
		trustSource: { subject: 'complete', behavior: 'confirmed_by_tests' },
		trustDetails: [
			{ icon: '✅', text: 'Sujet complet avec exemples N=2, N=4, N=7' },
			{ icon: '✅', text: 'Format confirmé : "p1 p2 p3 ... \\n" (indices de ligne par colonne, base 0)' },
			{ icon: '✅', text: 'Ordre des solutions non important (tests trient avant de comparer)' },
			{ icon: '⚠️', text: 'Note dans le sujet : "subject has been changed a bit (allowed functions)"' }
		],
		contract: {
			what: 'Programme qui affiche toutes les solutions au problème des N reines pour un N donné en argument.',
			input: 'argv[1] = N (entier). Pas de test avec des valeurs négatives.',
			output: 'Toutes les solutions, une par ligne',
			format: 'Chaque solution : "p0 p1 p2 ... pN-1\\n" où pi = indice de ligne de la reine dans la colonne i (base 0). Espaces entre les nombres.',
			errors: 'N trop petit (ex: N=2, N=3) → aucune solution → rien affiché'
		},
		skillTested: 'Backtracking, vérification de conflits (lignes, diagonales), pruning, représentation d\'état efficace.',
		invariants: [
			'Chaque colonne contient exactement 1 reine (on place colonne par colonne)',
			'Aucune reine sur la même ligne : toutes les valeurs dans le tableau sont distinctes',
			'Aucun conflit diagonal : pour tout i ≠ j, |col[i] - col[j]| ≠ |i - j|',
			'Le nombre de solutions pour N=4 est 2, pour N=7 est 40, pour N=8 est 92'
		],
		pitfalls: [
			'Oublier la vérification des diagonales (ne vérifier que les lignes)',
			'Vérifier les conflits seulement avec la reine précédente au lieu de toutes les reines déjà placées',
			'Off-by-one dans l\'indice de colonne ou de ligne',
			'Mauvais format de sortie : oublier les espaces entre les nombres, ajouter un espace trailing',
			'Ne pas gérer le cas N=1 (une seule solution : "0")',
			'Utiliser printf au lieu de write/fprintf (vérifier les fonctions autorisées)',
			'Backtracking sans nettoyage de l\'état'
		],
		strategy: {
			overview: 'Placer les reines colonne par colonne. Pour chaque colonne, essayer chaque ligne. Vérifier les conflits avec les reines déjà placées. Si pas de conflit, passer à la colonne suivante. Quand toutes les colonnes sont remplies, afficher la solution.',
			subproblems: [
				'Fonction de vérification de conflit : ligne déjà prise + diagonales',
				'Boucle récursive : une ligne de profondeur par colonne',
				'Affichage du résultat quand profondeur == N'
			],
			structures: 'Tableau int[N] où tab[col] = ligne de la reine dans cette colonne',
			stopCondition: 'profondeur == N → solution trouvée, afficher',
			pruning: 'Dès qu\'une ligne est en conflit, ne pas explorer cette branche. On peut aussi utiliser des tableaux de booléens pour les lignes et diagonales occupées.'
		},
		snippets: [
			{
				title: 'Vérification de conflit diagonal',
				code: 'int conflict = 0;\nfor (int i = 0; i < col; i++) {\n    if (board[i] == row)\n        conflict = 1;\n    if (abs(board[i] - row) == abs(i - col))\n        conflict = 1;\n}',
				explanation: 'On vérifie pour chaque reine déjà placée si elle est sur la même ligne OU sur la même diagonale (distance en ligne == distance en colonne).'
			}
		],
		tests: [
			{ input: './n_queens 1', expected: '0' },
			{ input: './n_queens 2', expected: '(rien)' },
			{ input: './n_queens 3', expected: '(rien)' },
			{ input: './n_queens 4', expected: '2 solutions : "1 3 0 2" et "2 0 3 1"' },
			{ input: './n_queens 7', expected: '40 solutions (voir sujet)' },
			{ input: './n_queens 8', expected: '92 solutions (vérifier le count)' }
		],
		debugGuide: [
			{ symptom: 'Trop de solutions affichées', hypothesis: 'Vérification de conflit incomplète (diagonales manquantes)', fix: 'Ajouter abs(board[i] - row) == abs(i - col)' },
			{ symptom: 'Pas assez de solutions', hypothesis: 'Le pruning est trop agressif ou la boucle ne teste pas toutes les lignes', fix: 'Vérifier que la boucle va de 0 à N-1 pour chaque colonne' },
			{ symptom: 'Format incorrect', hypothesis: 'Espace en trop ou manquant entre les nombres', fix: 'Espace entre les nombres, pas d\'espace avant \\n' },
			{ symptom: 'Segfault', hypothesis: 'Dépassement du tableau board', fix: 'Vérifier que col < N avant d\'accéder à board[col]' }
		],
		complexity: 'Pire cas : O(N!). En pratique, le pruning réduit considérablement l\'arbre. N ≤ 15 est traitable en temps raisonnable.',
		readyChecklist: [
			'Je vérifie les conflits de ligne ET de diagonale',
			'Je teste avec N=4 (2 solutions) et N=7 (40 solutions)',
			'Mon format est correct : espaces entre nombres, \\n en fin de ligne',
			'Je gère N=1 (affiche "0") et N=2/3 (rien)',
			'J\'utilise atoi pour parser l\'argument',
			'Pas de fuite mémoire (allocation statique si possible)'
		]
	},

	permutations: {
		id: 'permutations',
		name: 'permutations',
		displayName: 'permutations',
		level: 2,
		difficulty: 2,
		icon: '🔀',
		files: ['permutations.c'],
		allowedFn: ['puts', 'write', 'printf (inféré)'],
		trustSource: { subject: 'missing', behavior: 'inferred_from_tests_and_ref' },
		trustDetails: [
			{ icon: '⚠️', text: 'Le fichier subject.txt est vide (0 bytes)' },
			{ icon: '✅', text: 'Contrat déduit du test script : 1 arg = chaîne, affiche toutes les permutations uniques' },
			{ icon: '✅', text: 'Test confirmé : "test" → 12 permutations (pas 24, gestion des doublons pour le double t)' },
			{ icon: '✅', text: 'Test confirmé : "abc" → 6 permutations standard' },
			{ icon: '✅', text: 'Test confirmé : 0 args → rien affiché, return 1' },
			{ icon: '⚠️', text: 'Ref impl utilise l\'algorithme next_permutation (lexicographique)' },
			{ icon: '❓', text: 'Fonctions autorisées non connues avec certitude' }
		],
		contract: {
			what: 'Programme qui prend un argument (chaîne de caractères) et affiche toutes les permutations uniques de ses caractères, une par ligne.',
			input: 'argv[1] = chaîne à permuter',
			output: 'Toutes les permutations uniques, une par ligne',
			format: 'Une permutation par ligne, terminée par \\n. Pas d\'espace entre les caractères.',
			errors: 'argc != 2 → return 1, pas d\'affichage'
		},
		skillTested: 'Génération de permutations, gestion des doublons, tri, algorithme next_permutation ou swap récursif avec skip.',
		invariants: [
			'Le nombre de permutations uniques = n! / (k1! × k2! × ...) où ki = occurrences de chaque caractère',
			'Aucun doublon dans la sortie',
			'Pour "abc" → 6 perms, pour "test" → 12 perms (2 lettres t)',
			'L\'ordre des sorties n\'est pas important (les tests trient avant de comparer)'
		],
		pitfalls: [
			'Générer 24 permutations pour "test" au lieu de 12 (ne pas gérer les doublons)',
			'Approche swap récursive naïve : produit des doublons si lettres répétées',
			'Oublier de trier la chaîne au début si on utilise next_permutation',
			'Off-by-one dans l\'algorithme de reverse',
			'Ne pas gérer le cas argc != 2',
			'Boucle infinie dans next_permutation si la condition d\'arrêt est fausse'
		],
		strategy: {
			overview: 'Deux approches principales : (1) Trier la chaîne puis utiliser l\'algorithme "next permutation" en boucle. (2) Swap récursif avec skip des caractères identiques. L\'approche (1) est plus propre et évite nativement les doublons.',
			subproblems: [
				'Trier la chaîne en ordre croissant (bubble sort suffit)',
				'Implémenter next_permutation : trouver le plus grand i tel que s[i] < s[i+1], puis le plus grand j > i tel que s[j] > s[i], swap, reverse le suffixe',
				'Boucler tant que next_permutation retourne vrai'
			],
			structures: 'La chaîne elle-même (modifiée en place)',
			stopCondition: 'next_permutation retourne 0 quand la chaîne est en ordre décroissant (plus de permutation suivante)',
			pruning: 'L\'algorithme next_permutation est intrinsèquement sans doublon si la chaîne initiale est triée.'
		},
		snippets: [
			{
				title: 'Swap basique',
				code: 'void swap(char *a, char *b) {\n    char tmp = *a;\n    *a = *b;\n    *b = tmp;\n}',
				explanation: 'Échange deux caractères en place. Utilisé par next_permutation et le tri.'
			},
			{
				title: 'Reverse d\'un suffixe',
				code: 'void reverse(char *s, int l, int r) {\n    while (l < r) {\n        swap(&s[l], &s[r]);\n        l++; r--;\n    }\n}',
				explanation: 'Inverse la portion s[l..r]. Étape clé de next_permutation.'
			}
		],
		tests: [
			{ input: './permutations abc', expected: '6 lignes : abc, acb, bac, bca, cab, cba' },
			{ input: './permutations test', expected: '12 lignes (pas 24, car 2 lettres t)' },
			{ input: './permutations (sans arg)', expected: 'return 1, rien affiché' },
			{ input: './permutations a', expected: '1 ligne : "a"' },
			{ input: './permutations aa', expected: '1 ligne : "aa"' },
			{ input: './permutations aab', expected: '3 lignes : aab, aba, baa' }
		],
		debugGuide: [
			{ symptom: 'Doublons dans la sortie', hypothesis: 'Utilisation d\'un swap récursif naïf sans skip des caractères identiques', fix: 'Passer à l\'algorithme next_permutation, ou ajouter un skip dans la boucle de swap' },
			{ symptom: 'Boucle infinie', hypothesis: 'La condition d\'arrêt de next_permutation est incorrecte', fix: 'Vérifier : i descend tant que s[i] >= s[i+1], si i < 0 → terminé' },
			{ symptom: 'Première permutation manquante', hypothesis: 'On affiche seulement les permutations suivantes sans afficher la première', fix: 'Afficher la chaîne triée AVANT la boucle' },
			{ symptom: 'Permutations incomplètes', hypothesis: 'La chaîne n\'est pas triée au départ', fix: 'Trier la chaîne avant de commencer (bubble sort)' }
		],
		complexity: 'O(n! / (k1! × k2! × ...)) permutations générées, chaque step de next_permutation est O(n). Total : O(n × perms).',
		readyChecklist: [
			'Je trie la chaîne au début',
			'Mon next_permutation gère correctement les doublons',
			'Je gère argc != 2',
			'"test" produit exactement 12 lignes, "abc" produit 6',
			'"aa" produit 1 seule ligne',
			'Chaque permutation est terminée par \\n'
		]
	},

	powerset: {
		id: 'powerset',
		name: 'powerset',
		displayName: 'powerset',
		level: 2,
		difficulty: 2,
		icon: '🎯',
		files: ['*.c', '*.h'],
		allowedFn: ['atoi', 'printf', 'malloc', 'calloc', 'realloc', 'free'],
		trustSource: { subject: 'complete', behavior: 'confirmed_by_tests' },
		trustDetails: [
			{ icon: '✅', text: 'Sujet complet avec exemples et contre-exemples' },
			{ icon: '✅', text: 'L\'ensemble vide est un sous-ensemble de tout ensemble (hint du sujet)' },
			{ icon: '✅', text: 'Ordre des lignes libre, ordre des éléments dans un sous-ensemble = ordre d\'apparition dans l\'input' },
			{ icon: '✅', text: 'Entiers négatifs supportés (test: "0 1 -1" → "1 -1")' },
			{ icon: '✅', text: 'Tests confirment les résultats attendus' }
		],
		contract: {
			what: 'Programme : arg1 = somme cible (int), args suivants = ensemble d\'entiers. Affiche tous les sous-ensembles dont la somme == cible.',
			input: 'argv[1] = somme cible, argv[2..n] = ensemble d\'entiers',
			output: 'Tous les sous-ensembles correspondants, un par ligne',
			format: 'Éléments séparés par des espaces, dans l\'ordre d\'apparition dans l\'input. Pas d\'espace trailing confirmé. Pas de ligne vide même si l\'ensemble vide est une solution (somme cible = 0 avec des éléments).',
			errors: 'Erreur malloc → exit(1). Pas de test avec entrées invalides (ex: "1 1 2").'
		},
		skillTested: 'Exploration combinatoire (sous-ensembles), récursion, distinction sous-ensemble vs permutation, respect de l\'ordre d\'apparition.',
		invariants: [
			'Chaque élément est soit inclus soit exclu (2^n combinaisons possibles)',
			'L\'ordre des éléments dans chaque sous-ensemble suit l\'ordre d\'apparition dans argv',
			'Un sous-ensemble n\'est listé qu\'une seule fois',
			'La somme cible peut être 0 ou négative',
			'L\'ensemble vide (somme = 0) est un sous-ensemble valide si la cible est 0'
		],
		pitfalls: [
			'Confondre sous-ensemble et permutation (l\'ordre dans le sous-ensemble est fixé par l\'input)',
			'Dupliquer des sous-ensembles (ex: {1,2} et {2,1} sont le même sous-ensemble)',
			'Oublier le cas somme cible = 0 (l\'ensemble vide est valide, mais le sujet ne montre pas ce cas)',
			'Ne pas gérer les entiers négatifs',
			'Oublier qu\'un élément peut valoir 0 (il peut être inclus ou non sans changer la somme)',
			'Afficher les éléments dans le mauvais ordre (doit suivre l\'ordre de l\'input)'
		],
		strategy: {
			overview: 'Parcourir les éléments de gauche à droite. Pour chaque élément, deux choix : l\'inclure ou non. Quand on a parcouru tous les éléments, si la somme accumulée == cible, afficher le sous-ensemble.',
			subproblems: [
				'Parser argv en tableau d\'entiers',
				'Récursion : index courant, somme partielle, tableau des éléments sélectionnés',
				'Affichage quand index == n et somme == cible'
			],
			structures: 'Tableau d\'entiers (argv parsé), tableau temporaire pour le sous-ensemble courant',
			stopCondition: 'Index == nombre d\'éléments + somme partielle == cible → afficher',
			pruning: 'Optionnel : si tous les éléments restants sont positifs et la somme partielle dépasse déjà la cible, couper.'
		},
		snippets: [
			{
				title: 'Squelette de la récursion include/exclude',
				code: '// Inclure l\'élément courant\nsubset[depth] = arr[i];\nsolve(arr, n, target, i + 1,\n      sum + arr[i], subset, depth + 1);\n// Ne pas l\'inclure\nsolve(arr, n, target, i + 1,\n      sum, subset, depth);',
				explanation: 'Deux branches récursives : avec et sans l\'élément courant. L\'arbre binaire explore tous les 2^n sous-ensembles.'
			}
		],
		tests: [
			{ input: './powerset 3 1 0 2 4 5 3', expected: '4 lignes : "3", "0 3", "1 2", "1 0 2"' },
			{ input: './powerset 12 5 2 1 8 4 3 7 11', expected: '8 lignes (voir sujet)' },
			{ input: './powerset 7 3 8 2', expected: '(rien — aucun sous-ensemble ne somme à 7)' },
			{ input: './powerset 0 1 -1', expected: '"1 -1"' },
			{ input: './powerset 5 1 2 3 4 5', expected: '3 lignes : "1 4", "2 3", "5"' },
			{ input: './powerset 0', expected: '(ensemble vide → afficher une ligne vide ? À confirmer)' }
		],
		debugGuide: [
			{ symptom: 'Doublons dans la sortie', hypothesis: 'On génère des permutations au lieu de sous-ensembles', fix: 'S\'assurer qu\'on parcourt toujours de gauche à droite (start = i + 1, pas 0)' },
			{ symptom: 'Éléments dans le mauvais ordre', hypothesis: 'Le tableau est trié au lieu de garder l\'ordre original', fix: 'Ne pas trier le tableau, parcourir dans l\'ordre de argv' },
			{ symptom: 'Manque des solutions', hypothesis: 'On s\'arrête à la première solution trouvée ou on oublie la branche "exclure"', fix: 'Les deux branches (inclure/exclure) doivent être explorées' },
			{ symptom: 'Segfault avec beaucoup d\'éléments', hypothesis: 'Stack overflow due à une récursion trop profonde ou dépassement du tableau subset', fix: 'Vérifier la taille du tableau temporaire (au max n éléments)' }
		],
		complexity: 'O(2^n) sous-ensembles explorés. Pour chaque feuille valide, O(k) pour l\'affichage (k = taille du sous-ensemble).',
		readyChecklist: [
			'Je comprends la différence entre sous-ensemble et permutation',
			'Mon algo parcourt les éléments de gauche à droite sans retour',
			'L\'ordre d\'affichage suit l\'ordre de argv',
			'Je gère les entiers négatifs et le 0',
			'Je gère le cas "aucun sous-ensemble trouvé" (rien affiché)',
			'malloc error → exit(1)',
			'Pas de doublons dans la sortie'
		]
	},

	rip: {
		id: 'rip',
		name: 'rip',
		displayName: 'rip',
		level: 2,
		difficulty: 3,
		icon: '🧩',
		files: ['*.c', '*.h'],
		allowedFn: ['puts', 'write'],
		trustSource: { subject: 'complete', behavior: 'confirmed_by_tests' },
		trustDetails: [
			{ icon: '✅', text: 'Sujet complet avec exemples clairs' },
			{ icon: '✅', text: 'Suppression minimale = remplacement par des espaces' },
			{ icon: '✅', text: 'L\'input contient des parenthèses séparées par des espaces' },
			{ icon: '✅', text: 'Tests confirment les résultats pour 4 cas différents' },
			{ icon: '✅', text: 'Un fichier rip.c existant dans le workspace (solution partielle)' }
		],
		contract: {
			what: 'Programme : prend une chaîne de parenthèses (avec espaces entre elles). Supprime le minimum de parenthèses (en les remplaçant par des espaces) pour rendre l\'expression équilibrée. Affiche toutes les solutions.',
			input: 'argv[1] = chaîne contenant (, ) et des espaces. Chaque parenthèse est séparée par un espace.',
			output: 'Toutes les solutions minimales, une par ligne',
			format: 'Les parenthèses supprimées sont remplacées par des espaces. Le format d\'espacement global est préservé. Utiliser puts() pour l\'affichage.',
			errors: 'argc != 2 → return 1'
		},
		skillTested: 'Backtracking avec contrainte de minimalité, comptage de parenthèses invalides, vérification d\'équilibre, génération de toutes les solutions uniques.',
		invariants: [
			'Le nombre de parenthèses supprimées est minimal (calculé au préalable)',
			'Après suppression, l\'expression est équilibrée : à tout préfixe, count(\\\'(\\\') >= count(\\\')\\\')',
			'Le nombre de ( supprimées + nombre de ) supprimées = "invalides" calculé par un premier parcours',
			'Pas de doublons dans les solutions'
		],
		pitfalls: [
			'Supprimer trop de parenthèses (non minimal)',
			'Oublier de compter correctement les parenthèses invalides au départ',
			'Ne pas vérifier l\'équilibre de la solution finale',
			'Générer des doublons (supprimer deux ( différentes peut donner le même résultat)',
			'Oublier que les parenthèses sont remplacées par des espaces, pas simplement supprimées',
			'Ne pas explorer toutes les combinaisons possibles de suppression',
			'Confusion sur le format : les espacements de la chaîne originale sont préservés'
		],
		strategy: {
			overview: 'Étape 1 : Compter le nombre de parenthèses invalides (combien de ( et ) en trop). Étape 2 : Backtracking — parcourir la chaîne, pour chaque parenthèse, deux choix : la garder ou la remplacer par un espace. Quand le nombre de remplacements == nombre d\'invalides, vérifier si le résultat est équilibré.',
			subproblems: [
				'Comptage des invalides : parcourir la chaîne, compter les ( non fermées et les ) non ouvertes',
				'Fonction de validation : une expression est équilibrée si à tout moment count >= 0 et à la fin count == 0',
				'Backtracking : essayer de remplacer chaque parenthèse, ne pas dépasser le nombre de remplacements requis'
			],
			structures: 'La chaîne elle-même (modifiée en place, backtracking avec restauration)',
			stopCondition: 'filled == must_filled ET la chaîne est équilibrée → puts(s)',
			pruning: 'Si filled == must_filled avant la fin de la chaîne, on ne peut plus supprimer → vérifier directement si le résultat est valide.'
		},
		snippets: [
			{
				title: 'Comptage des parenthèses invalides',
				code: 'int opened = 0, closed = 0;\nfor (int i = 0; s[i]; i++) {\n    if (s[i] == \'(\')\n        opened++;\n    else if (s[i] == \')\') {\n        if (opened > 0) opened--;\n        else closed++;\n    }\n}\nreturn opened + closed;',
				explanation: 'opened compte les ( sans ) correspondante. closed compte les ) sans ( correspondante. La somme = suppressions minimales requises.'
			}
		],
		tests: [
			{ input: './rip "( ( )"', expected: '2 solutions : "  ( )" et "(   )"' },
			{ input: './rip "( ( ( ) ( ) ( ) ) ( ) )"', expected: '1 solution : la chaîne elle-même (déjà équilibrée)' },
			{ input: './rip "( ) ( ) ) ( )"', expected: '3 solutions' },
			{ input: './rip "( ( ) ( ( ) ("', expected: '5 solutions' }
		],
		debugGuide: [
			{ symptom: 'Trop de solutions (non minimales)', hypothesis: 'Le nombre d\'invalides est mal calculé ou on ne vérifie pas filled == must_filled', fix: 'Recalculer les invalides avec le bon compteur et vérifier avant d\'afficher' },
			{ symptom: 'Des doublons dans la sortie', hypothesis: 'On remplace deux positions équivalentes qui donnent le même résultat', fix: 'Avancer la position de départ pour éviter les combinaisons redondantes' },
			{ symptom: 'Solutions manquantes', hypothesis: 'On ne fait le backtracking que sur un type de parenthèse ou on s\'arrête trop tôt', fix: 'Les deux branches (garder/supprimer) doivent être explorées pour ( et )' },
			{ symptom: 'Expression affichée non équilibrée', hypothesis: 'La fonction de validation est incorrecte', fix: 'Vérifier : à chaque (, count++. À chaque ), count--. Si count < 0 à n\'importe quel moment → invalide. À la fin, count doit == 0.' }
		],
		complexity: 'Pire cas : C(n, k) combinaisons où k = invalides et n = nombre de parenthèses. Pour chaque combinaison, O(n) pour la validation. Total : O(n × C(n,k)).',
		readyChecklist: [
			'Mon comptage d\'invalides est correct',
			'Mon backtracking explore les deux branches (garder/supprimer)',
			'Je ne supprime que le nombre exact de parenthèses requises',
			'Je vérifie l\'équilibre de la solution finale',
			'Les parenthèses supprimées sont remplacées par des espaces et je n\'ai pas de doublons',
			'Les tests "( ( )" et "( ) ( ) ) ( )" passent correctement'
		]
	}
};

export const EXERCISE_ORDER = ['broken_gnl', 'filter', 'permutations', 'powerset', 'n_queens', 'rip'];

export const REVISION_TIMELINE = [
	{ id: 'broken_gnl', reason: 'Fondamental : lecture fd, gestion mémoire', priority: 1 },
	{ id: 'filter', reason: 'Pattern simple stdin → stdout, bon warm-up', priority: 2 },
	{ id: 'permutations', reason: 'Introduction au backtracking / next_permutation', priority: 3 },
	{ id: 'powerset', reason: 'Exploration combinatoire : include/exclude', priority: 4 },
	{ id: 'n_queens', reason: 'Backtracking avancé avec pruning', priority: 5 },
	{ id: 'rip', reason: 'Le plus complexe : minimalité + backtracking + validation', priority: 6 }
];
