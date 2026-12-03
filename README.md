# Linux Admin-EAM

**Réviser l’administration Linux sous RHEL 10 — en français.**
Un site de révision statique qui rassemble cours, labs, QCM, examens blancs et outils dans une interface unique.

`11 chapitres` · `11 labs` · `139 QCM` · `21 examens blancs` · `34 flashcards`

Pas de framework, pas de backend, pas d’installation : HTML, CSS et JavaScript natifs.

---

## Aperçu

Linux Admin-EAM est une application web monopage (SPA) pensée comme un carnet de révision. La navigation se fait par ancres (`#/...`), sans rechargement de page. Toutes les données pédagogiques sont chargées localement depuis des fichiers JavaScript, puis rendues par `app.js` et `app-quiz.js`.

Le projet fonctionne entièrement dans le navigateur :

- aucun compte ni base de données ;
- aucune requête vers un serveur applicatif ;
- progression et thème sauvegardés dans `localStorage` ;
- interface responsive, thème clair et thème sombre ;
- contenu et libellés intégralement en français.

## Fonctionnalités

| Module | Contenu |
|---|---|
| **Cours** | 11 chapitres progressifs avec sections, commandes copiables, encadrés et sources. |
| **Labs** | 11 travaux pratiques corrigés, avec étapes, commandes et vérifications. |
| **Entraînement QCM** | 139 questions réparties sur les 11 chapitres, correction et explication après réponse. |
| **Examens blancs** | 21 sujets prédéfinis de 25 questions, plus un mode aléatoire. Durée : 30 minutes. Seuil de réussite : 60 %. |
| **Sujet type** | Une épreuve de 20 questions mise en page pour l’impression, avec en-tête, consignes et correction. |
| **Mémo** | Commandes classées par thème, chiffres utiles, tableaux comparatifs et glossaire de 32 entrées. |
| **Calculateurs** | Outils interactifs pour `chmod`, `umask`, le load average et le calcul CIDR. |
| **Progression** | Suivi des chapitres et labs terminés, statistiques QCM par chapitre et historique des examens. |
| **Recherche globale** | Recherche dans les commandes, chapitres, labs, questions et glossaire. Raccourci : `Ctrl+K`. |
| **Confort** | Thème sombre, design responsive, boutons de copie et respect de `prefers-reduced-motion`. |

### Examens blancs

Chaque sujet contient 25 questions distinctes, couvre les 11 chapitres et dure 30 minutes. Après remise :

- score global et pourcentage ;
- détail par chapitre ;
- correction question par question ;
- enregistrement dans l’historique local avec le numéro du sujet.

Le bouton **Sujet aléatoire** compose un nouveau mélange à partir de la banque QCM.

## Démarrage rapide

### Prérequis

- Un navigateur moderne (Chrome, Edge, Firefox ou Safari) ;
- Node.js pour lancer le petit serveur local, ou tout autre serveur statique.

### Lancement

```bash
cd Linux-Admin-EAM
node serve.js
```

Ouvrir ensuite : **http://127.0.0.1:8123/**

`serve.js` écoute uniquement sur `127.0.0.1`, au port `8123`. Aucune dépendance npm n’est nécessaire.

### Alternative sans Node.js

```bash
python -m http.server 8123
```

Puis ouvrir **http://localhost:8123/**. Un serveur local est recommandé : certains navigateurs limitent `localStorage` quand `index.html` est ouvert directement en `file://`.

## Routes

Le routeur utilise le hash de l’URL ; aucun réglage de réécriture n’est nécessaire côté serveur.

| Route | Vue |
|---|---|
| `#/home` | Accueil, plan de révision et flashcards |
| `#/chapters` | Liste des 11 chapitres |
| `#/chapter/:id` | Cours d’un chapitre, par exemple `#/chapter/ch1` |
| `#/labs` | Liste des labs |
| `#/lab/:id` | Lab corrigé, par exemple `#/lab/lab01` |
| `#/qcm` | Entraînement QCM |
| `#/exam` | Bibliothèque des 21 examens blancs |
| `#/example` | Sujet type imprimable |
| `#/memo` | Mémo, chiffres utiles, comparatifs et glossaire |
| `#/tools` | Calculateurs |
| `#/progress` | Progression et historique |

## Structure du projet

```text
Linux-Admin-EAM/
├── index.html          # coquille HTML, navigation et ordre de chargement
├── styles.css          # thème, composants, responsive et styles d’impression
├── app.js              # routeur, vues principales, recherche, mémo, outils, progression
├── app-quiz.js         # entraînement QCM, examens blancs et sujet type
├── data-course.js      # chapitres 1 à 3
├── data-course2.js     # chapitres 4 à 6
├── data-course3.js     # chapitres 7 et 8
├── data-course4.js     # chapitres 9 à 11
├── data-labs.js        # 11 labs corrigés
├── data-quiz.js        # première partie de la banque QCM
├── data-quiz2.js       # deuxième partie de la banque QCM
├── data-quiz3.js       # troisième partie de la banque QCM
├── data-extra.js       # mémo, chiffres, comparatifs, flashcards, plan, glossaire, sujet type
├── data-exams.js       # 21 examens blancs prédéfinis
└── serve.js            # serveur statique local sur le port 8123
```

### Rôles des fichiers

- **`index.html`** charge les données avant `app.js` et `app-quiz.js`. L’ordre des balises `<script>` est important.
- **`app.js`** expose l’espace de noms `window.LRA`, construit la navigation, le fil d’Ariane, la recherche et les vues hors QCM.
- **`app-quiz.js`** étend `LRA` avec les vues `qcm`, `exam` et `example`.
- **`data-*.js`** ne contiennent que des données : aucun script de rendu.
- **`serve.js`** est volontairement minimal et ne sert que pour le développement local.

## Contenus et données

| Donnée | Variable globale | Quantité |
|---|---|---|
| Chapitres | `window.CHAPTERS` | 11 |
| Labs | `window.LABS` | 11 |
| Questions QCM | `window.QUIZ` | 139 |
| Examens prédéfinis | `window.EXAMS` | 21 |
| Glossaire | `window.GLOSSARY` | 32 entrées |
| Plan de révision | `window.STUDY_PLAN` | 7 jours |
| Flashcards | `window.FLASHCARDS` | 34 |
| Questions du sujet type | `window.EXAMPLE_IDS` | 20 |

Les autres variables disponibles sont `window.MEMO`, `window.NUMBERS` et `window.COMPARE`.

### Format d’une question

```js
{
  id: 'q140',
  ch: 'ch1',
  q: 'Quelle commande affiche le répertoire courant ?',
  opts: ['pwd', 'cd', 'ls', 'path'],
  ans: 0,
  exp: 'La commande <code>pwd</code> affiche le chemin du répertoire courant.'
}
```

- `id` : identifiant unique, utilisé par les examens et le sujet type ;
- `ch` : identifiant du chapitre (`ch1` à `ch11`) ;
- `opts` : quatre propositions ;
- `ans` : index de la bonne réponse, de `0` à `3` ;
- `exp` : explication, peut contenir du HTML simple (`<code>`, `<strong>`).

### Format d’un examen

```js
{
  id: 'exam01',
  title: 'Examen 1 — Fondamentaux shell',
  desc: 'Bases du shell, fichiers, redirections et aide.',
  duration: 30,
  questions: ['q029', 'q123', 'q083' /* ... 25 identifiants au total */]
}
```

Les examens ne recopient pas les questions : ils référencent des identifiants de `window.QUIZ`. Chaque sujet comporte 25 questions distinctes et doit rester cohérent avec la banque QCM.

## Ajouter ou modifier du contenu

### Ajouter une question

1. Ajouter l’objet dans l’un des fichiers `data-quiz*.js`.
2. Vérifier que l’`id` est unique et que `ch` correspond à un chapitre existant.
3. Vérifier que `ans` pointe vers la bonne proposition.
4. Contrôler la syntaxe : `node --check data-quiz.js`.

### Ajouter un examen

1. Ajouter un objet dans `window.EXAMS` (`data-exams.js`).
2. Utiliser 25 identifiants de questions existants et distincts.
3. Définir `duration` en minutes.
4. Mettre à jour les libellés fixes si le nombre total change : les textes **21 examens** et **21 sujets** sont présents dans `app.js` et `app-quiz.js`.
5. Vérifier avec `node --check data-exams.js`.

### Ajouter un chapitre

Un chapitre suit la structure `id`, `num`, `title`, `sub`, `source`, `color`, `minutes`, `icon` et `sections` (chaque section contient `id`, `title` et `html`). Il faut également lui associer des questions pour que les examens restent équilibrés.

## Progression et stockage local

Deux clés sont utilisées :

- `linuxRevision.progress.v1` : progression ;
- `linuxRevision.theme` : thème choisi (`light` ou `dark`).

Structure simplifiée de la progression :

```json
{
  "chapters": { "ch1": true },
  "labs": { "lab01": true },
  "quiz": { "ch1": { "seen": 12, "correct": 9 } },
  "exams": [
    {
      "date": "02/12/2026 23:19",
      "score": 7,
      "total": 25,
      "pct": 28,
      "paper": 21,
      "paperId": "exam21",
      "paperTitle": "Examen 21 — Préparation finale C"
    }
  ]
}
```

Les données restent dans le navigateur. Elles ne sont ni synchronisées ni envoyées à un serveur. Vider le stockage local, utiliser une fenêtre de navigation privée ou changer d’appareil remet la progression à zéro.

## Design et accessibilité

- Palette « papier et encre » avec accents colorés ; polices Baloo 2, Nunito, Caveat et Fira Code.
- Variables CSS centralisées dans `:root` ; thème sombre activé via `data-theme="dark"`.
- Points de rupture principaux : `1150px`, `900px` et `620px`.
- Navigation clavier, focus visible, libellés ARIA, fermeture de la recherche avec `Échap`.
- Animations réduites automatiquement si `prefers-reduced-motion` est activé.
- Styles d’impression dédiés au sujet type.

Les polices sont chargées depuis Google Fonts. Sans connexion, le navigateur utilise les polices de secours définies dans la feuille de style.

## Déploiement

Le site est entièrement statique et peut être hébergé sur GitHub Pages, Netlify, Vercel ou un simple serveur web.

1. Uploader tous les fichiers du dossier, sans modifier les noms ;
2. conserver `data-exams.js` chargé avant `app-quiz.js` ;
3. ouvrir la racine du site.

Les routes utilisent le hash : aucune règle de réécriture n’est nécessaire. GitHub Pages peut servir le projet directement depuis la branche publiée.

## Vérifications

Avant de publier une modification :

```bash
node --check app.js
node --check app-quiz.js
node --check data-exams.js
```

Répéter `node --check` pour chaque fichier `data-*.js` modifié. Tester ensuite :

- la navigation vers chaque module ;
- le démarrage d’un examen prédéfini et d’un examen aléatoire ;
- la remise, le résultat et l’historique ;
- la recherche (`Ctrl+K`) et le thème sombre ;
- l’affichage mobile et l’impression du sujet type.

## Limites connues

- Pas de compte utilisateur ni de synchronisation entre appareils.
- La progression dépend du stockage local du navigateur.
- Les compteurs d’examens sont statiques dans certains libellés ; ils doivent être mis à jour manuellement si la banque change.
- Le contenu est un support de révision, pas une documentation officielle Red Hat.

## Licence et marques

Projet pédagogique indépendant. **RHEL** et **Red Hat** sont des marques de Red Hat, Inc. ; ce projet n’est ni affilié ni approuvé par Red Hat.

Avant toute diffusion publique, ajoutez une licence adaptée à votre usage (par exemple MIT pour le code, ou une licence Creative Commons pour les contenus).