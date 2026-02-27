# 🎯 Exam Rank 03 — Coach

Site de coaching technique pour réussir l'Exam Rank 03 de 42.

## 📦 Installation locale

```bash
# Cloner le repo
git clone <url-du-repo>
cd training_exam03/site

# Lancer un serveur local
python3 -m http.server 8080
# OU
npx serve .
```

Ouvrir `http://localhost:8080` dans un navigateur.

## 🚀 Déploiement GitHub Pages

### Option 1 : Déploiement depuis le dossier `site/`

1. Push le projet sur GitHub
2. Aller dans **Settings → Pages**
3. Source : **Deploy from a branch**
4. Branch : `main`, dossier : `/site` (ou déplacer le contenu de `site/` à la racine)
5. Sauvegarder → le site sera accessible en ~2 minutes

### Option 2 : Déploiement à la racine

Si GitHub ne propose pas `/site` comme dossier :

```bash
# Copier le contenu de site/ à la racine du repo
cp -r site/* .
git add .
git commit -m "Deploy to root"
git push
```

Puis Settings → Pages → Branch `main`, dossier `/`.

### Option 3 : GitHub Actions (automatique)

Créer `.github/workflows/deploy.yml` :

```yaml
name: Deploy to Pages
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    permissions:
      pages: write
      id-token: write
    steps:
      - uses: actions/checkout@v4
      - uses: actions/upload-pages-artifact@v3
        with:
          path: site
      - uses: actions/deploy-pages@v4
```

## 📱 Installation PWA (mobile)

### Android (Chrome)
1. Ouvrir le site dans Chrome
2. Menu ⋮ → **Installer l'application** (ou banner automatique)
3. L'app apparaît sur l'écran d'accueil

### iOS (Safari)
1. Ouvrir le site dans Safari
2. **Partager** → **Sur l'écran d'accueil**
3. L'app apparaît comme une app native

### Desktop (Chrome/Edge)
1. Icône d'installation dans la barre d'adresse
2. Cliquer → **Installer**

## 🏗️ Structure du projet

```
site/
├── index.html              # Point d'entrée SPA
├── manifest.webmanifest    # PWA manifest
├── sw.js                   # Service worker (offline)
├── css/style.css           # Design system complet
├── js/
│   ├── app.js              # Entry point
│   ├── router.js           # Hash-based router
│   ├── storage.js          # localStorage manager
│   ├── theme.js            # Dark/light toggle
│   ├── timer.js            # Timer countdown
│   ├── progress.js         # Exercise progress
│   └── pages/
│       ├── dashboard.js    # Accueil
│       ├── comprendre.js   # Méthode d'exam
│       ├── exercise.js     # Fiche exercice
│       ├── revue.js        # Revue de code
│       ├── simulation.js   # Simulation d'exam
│       └── jourj.js        # Checklist jour J
├── data/exercises.js       # Données des exercices
└── icons/                  # Icônes PWA
```

## ⚠️ Hypothèses et incertitudes

| Exercice | Hypothèse |
|---|---|
| **broken_GNL** | Sujet corrompu. Contrat déduit du test harness. Prototype `char *get_next_line(int fd)` confirmé. BUFFER_SIZE=42 confirmé. |
| **permutations** | Sujet vide. Contrat déduit de la ref impl et des tests. Gestion doublons confirmée ("test" → 12 perms). Fonctions autorisées inconnues. |
| **filter** | Sujet complet. Aucune incertitude. |
| **n_queens** | Sujet complet. Note sur fonctions autorisées modifiées. |
| **powerset** | Sujet complet. Aucune incertitude. |
| **rip** | Sujet complet. Aucune incertitude. |

## ✅ Validation

- [x] Navigation hash-based fonctionnelle
- [x] Responsive mobile + desktop
- [x] Dark/light toggle
- [x] localStorage persistence (progression, checklists, notes)
- [x] PWA installable (manifest + service worker)
- [x] Mode offline
- [x] Aucune solution complète exposée
- [x] Contenu aligné avec les sujets/tests locaux
- [x] Sources de confiance clairement indiquées
