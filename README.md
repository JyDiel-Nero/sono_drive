# Sonorisation d'une salle de culte — arbre de décision

Site statique interactif : installation, maintenance et conformité de la sonorisation d'une salle de culte
(deux salles connexes, balustrade, sol surélevé). Chaque donnée affichée porte une étiquette de fiabilité :

| Étiquette | Sens |
|---|---|
| VÉRIFIÉ | source consultée, lien obligatoire (contrôlé par `scripts/validate.mjs`) |
| CALCUL | physique ou arithmétique reproductible |
| ESTIMATION | résultat de la simulation acoustique du projet, à confirmer par mesure |
| PRATIQUE | usage de métier, non normatif |

## Structure
- `public/` : le site (HTML, CSS, JS, sans dépendance ni étape de build)
- `public/data.js` : **tout le contenu de l'arbre** (à modifier pour corriger ou étendre)
- `public/_headers` : en-têtes de sécurité (CSP stricte, pas de script ni de style en ligne)
- `wrangler.jsonc` : configuration Cloudflare (dossier `public` servi comme ressources statiques)
- `scripts/validate.mjs` : vérifie les liens entre nœuds, les étiquettes et les sources

## Essayer en local
    npm run validate
    npx wrangler dev        # ou : python3 -m http.server -d public

## Déployer sur Cloudflare

**Option A, intégration Git de Cloudflare (la plus simple)**
1. Poussez ce dossier sur un dépôt GitHub.
2. Tableau de bord Cloudflare : *Workers & Pages* → *Create* → importer le dépôt GitHub.
3. Commande de déploiement : `npx wrangler deploy` (aucune commande de build nécessaire).
4. Chaque push sur `main` redéploie. Supprimez alors le job `deploy` de `.github/workflows/deploy.yml`.

**Option B, GitHub Actions**
1. Créez un jeton d'API Cloudflare autorisé à modifier les Workers, et notez l'identifiant de compte.
2. Dans GitHub : *Settings* → *Secrets and variables* → *Actions* : `CLOUDFLARE_API_TOKEN` et `CLOUDFLARE_ACCOUNT_ID`.
3. Un push sur `main` valide l'arbre puis déploie (`.github/workflows/deploy.yml`).

**Option C, ligne de commande** : `npx wrangler login` puis `npm run deploy`.

Domaine personnalisé : *Workers & Pages* → votre projet → *Settings* → *Domains & Routes*.

## Références principales
- Décret 2017-1244 du 7 août 2017 et arrêté du 17 avril 2023 (niveaux sonores)
- IEC 60268-16 (STI), NF EN 60118-4 (boucle à induction), tableau national de répartition des bandes de fréquences (ANFR)
Les liens exacts figurent dans `public/data.js`.

Ce contenu est une aide à la décision : vérifiez votre cas auprès de l'installateur, de la mairie et de la commission de sécurité.
