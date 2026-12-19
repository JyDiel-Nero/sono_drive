# Sonorisation d'une salle de culte — arbre de décision

Site statique interactif : installation, maintenance et conformité de la sonorisation d'une salle de culte
(deux salles connexes, balustrade, sol surélevé). Chaque donnée affichée porte une étiquette de fiabilité :

| Étiquette | Sens |
|---|---|
| VÉRIFIÉ | source consultée, lien obligatoire (contrôlé par `scripts/validate.mjs`) |
| CALCUL | physique ou arithmétique reproductible |
| ESTIMATION | résultat de la simulation acoustique du projet, à confirmer par mesure |
| PRATIQUE | usage de métier, non normatif |

## Cours sono (`/cahier.html`)
Transcription ordonnée du cahier de formation « Cahier de SONO » : contenu dans `public/cahier-data.js` (généré), illustrations dans `public/cahier/`. Contenu PRATIQUE, points de vigilance sourcés par chapitre.

## Cours (`/cours.html`)
31 leçons en 7 modules (fondamentaux du son, phase, acoustique, édition audio, niveaux, signal flow, psycho-acoustique),
7 outils intégrés, **58 exercices** (calcul vérifiable ou terrain, avec indice, solution dépliable et justification),
un **quiz par module** (explication sourcée), un **glossaire** et une **recherche plein texte** locale (accents ignorés).
Raccourcis : `/` recherche, `n` / `p` leçon suivante / précédente. Chaque leçon a un sommaire et des renvois vers l'arbre.

## Outils (`/outils.html`) et bilan (`/bilan.html`)
Convertisseur dB et niveaux, SPL à distance et addition de sources, retard et température, T60 par bandes (Sabine et Eyring,
table de matériaux sourcée et modifiable), bruit rose / blanc et balayage exponentiel (lecture ou WAV), ligne 100 V.
Chaque outil affiche sa formule, ses hypothèses et ses sources ; les formules sont dans `public/calc.js` et testées.
La progression (leçons, exercices, quiz) est mémorisée dans le navigateur (`localStorage`, aucune donnée personnelle).

## Structure
- `public/data.js` : **tout le contenu de l'arbre** ; `public/cours-data.js` : **tout le contenu du cours**
  (leçons, `EXOS`, `QUIZ`, `GLOSS`, `MATERIAUX`, `SALLE`). Le contenu ne se modifie qu'ici.
- `public/calc.js` : formules (pures, sans DOM) ; `common.js` : utilitaires, thème, progression, service worker
- `public/app.js`, `cours.js`, `outils.js`, `bilan.js` : rendu des pages ; `style.css` (mode sombre, impression)
- `public/sw.js` + `manifest.webmanifest` : consultation hors ligne (PWA) ; `_headers` : CSP stricte
- `scripts/validate.mjs` : contenu (liens entre nœuds, étiquettes, sources, exercices, quiz, glossaire, matériaux, versions)
- `scripts/lint.mjs` : syntaxe, règles CSP, accessibilité et SEO de base ; `tests/` : tests Node + jsdom
- `scripts/check-links.mjs` : contrôle HTTP des sources (rapport `link-report.md`, non bloquant)
- `scripts/sitemap.mjs` : écrit `sitemap.xml` et `robots.txt` une fois le domaine renseigné

## Règles d'un exercice (contrôlées par `npm run validate`)
Énoncé, solution et justification obligatoires. Exercice de terrain : protocole, valeurs de référence **sourcées**, jamais de
« valeur attendue » chiffrée. Exercice de calcul : contrôles `chk` recalculés avec `calc.js` à chaque validation.

## Version
Version dans `package.json`, `public/sw.js` (`VERSION`) et le pied de page des pages : `npm run validate` vérifie qu'elles
concordent. Historique : `CHANGELOG.md`.

## Essayer en local
    npm ci                  # installe jsdom (tests uniquement ; le site n'a aucune dépendance)
    npm run check           # validate + lint + tests
    npx wrangler pages dev public   # ou : python3 -m http.server -d public

## Référencement
Renseignez `"config": { "siteUrl": "https://votre-domaine" }` dans `package.json`, puis `npm run sitemap`.

## Déployer sur Cloudflare Pages (https://sono-drive.pages.dev)
Le site est un dossier statique (`public/`) sans étape de build. Nom du projet Pages supposé : `sono-drive`
(sous-domaine de l'adresse) ; s'il diffère, remplacez-le dans `.github/workflows/deploy.yml` et `package.json`.

**Option A, intégration Git de Pages (configuration en place)**
1. Tableau de bord Cloudflare : *Workers & Pages* → projet `sono-drive` → *Settings* → *Builds* : reliez le dépôt GitHub.
2. Commande de build : aucune (laisser vide) ; répertoire de sortie : `public`.
3. Chaque push sur `main` redéploie. Le workflow GitHub `.github/workflows/deploy.yml` ne déploie pas : il valide et teste seulement.

**Option B, GitHub Actions (envoi direct, non utilisée)** : ajouter au workflow un job utilisant `cloudflare/wrangler-action@v4` avec la commande ci-dessous.
1. Créez un jeton d'API de compte : *Account API tokens* → *Custom token* → permission *Account* / *Cloudflare Pages* / *Edit*.
2. Dans GitHub : *Settings* → *Secrets and variables* → *Actions* : `CLOUDFLARE_API_TOKEN` et `CLOUDFLARE_ACCOUNT_ID`.
3. Une PR lance validation, lint et tests ; un push sur `main` les relance puis exécute
   `wrangler pages deploy public --project-name=sono-drive --branch=main`.
   Le contrôle des liens tourne aussi chaque lundi ; il produit un rapport et ne bloque jamais le déploiement.
   Un projet Pages créé par l'intégration Git ne peut pas recevoir d'envoi direct : choisissez l'une des deux options.

**Option C, ligne de commande** : `npx wrangler login` puis `npm run deploy`.

`public/_headers` (CSP, en-têtes de sécurité) est appliqué par Pages comme par Workers.
`wrangler.jsonc` est conservé tel quel (configuration Workers) : sans `pages_build_output_dir`, Pages ne s'en sert pas pour la
production. Si vous abandonnez Workers, vous pouvez le remplacer par `{"name":"sono-drive","pages_build_output_dir":"./public","compatibility_date":"2026-11-26"}`.
Source : https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration et
https://developers.cloudflare.com/pages/functions/wrangler-configuration/ (consultées le 14 décembre 2026).

## Références principales
- Décret 2017-1244 du 7 août 2017 et arrêté du 17 avril 2023 (niveaux sonores)
- IEC 60268-16 (STI), NF EN 60118-4 (boucle à induction), tableau national de répartition des bandes de fréquences (ANFR)
Les liens exacts figurent dans `public/data.js`.

Ce contenu est une aide à la décision : vérifiez votre cas auprès de l'installateur, de la mairie et de la commission de sécurité.
