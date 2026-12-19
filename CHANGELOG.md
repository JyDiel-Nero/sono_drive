# Journal des changements

Format : une entrée par version. Toute valeur modifiée est citée avec l'ancienne valeur, la nouvelle et la source.
Sources ajoutées consultées le 14 décembre 2026.

## 2.1.0 — 19 décembre 2026

### Ajouts
- Nouvelle page **Cours sono** (`/cahier.html`, `cahier.js`, `cahier-data.js`, `public/cahier/`) : transcription triée et ordonnée du « Cahier de SONO » (121 photos → 110 pages retenues en 10 chapitres ; 11 photos écartées : 8 doublons, 1 page blanche, 2 couvertures, chacune listée dans `CAHIER.skip`). Recherche locale, navigation clavier (« / », « n », « p »), sommaire par chapitre, impression.
- Tout le contenu du cahier est étiqueté PRATIQUE. Les pages imprimées collées dans le cahier (documents tiers) sont résumées, pas recopiées ; seules 8 illustrations (dessins manuscrits, photo de la console) sont publiées sur le site, les autres restent dans le PDF.
- Points de vigilance par chapitre, comparant le cahier à des sources ou à un calcul (consultées le 19 décembre 2026) :
  - Série « dents de scie » du cahier (½, ¼, ⅛…) incorrecte : harmoniques en 1/n. https://mathworld.wolfram.com/FourierSeriesSawtoothWave.html
  - Exposition au travail : « 8 h à 85 dB » = valeur d’action supérieure ; valeurs 80 / 85 / 87 dB(A) et 135 / 137 / 140 dB(C). https://code.travail.gouv.fr/code-du-travail/r4431-2
  - Seuil camerounais 105 / 120 dB : non vérifié ; renvoi aux limites françaises déjà sourcées dans l’arbre (102 dB(A) / 118 dB(C)).
  - « Doubler les baffles = +3 dB » : vrai pour des sources incohérentes seulement (+6 dB en cohérent) ; line array ≈ −3 dB par doublement de distance. https://sengpielaudio.com/calculator-leveladding.htm ; https://usa.yamaha.com/business/audio/resources/self-training/micro-tutorial/20180215/index.html
  - Retours d’un micro supercardioïde à 120° / 240° : cohérent avec Shure (125°). https://www.shure.com/en-US/insights/microphone-directionality-polar-pattern-basics
  - Calculs vérifiés : peigne 5 cm → 3430 / 6860 Hz ; table « 3 dB = double watt » (24 dB ≈ 251 W, 27 dB ≈ 501 W).
  - Conflit interne signalé : place de la régie à 2/3, « moitié des 2/3 » ou 3/4 de la salle selon les pages.
- `validate.mjs` : chaque photo du cahier est soit une page, soit écartée avec une raison ; images présentes ; vigilance « vérifiée » avec source https. Test jsdom de la page (20 tests).
- Navigation « Cours sono » ajoutée sur toutes les pages ; sitemap, service worker (VERSION 2.1.0).

### Valeurs existantes modifiées
Aucune : `data.js`, `cours-data.js`, `calc.js` et les scripts des autres pages sont identiques octet pour octet à la 2.0.0 (contrôle de non-régression).

## 2.0.0 — 14 décembre 2026

### Valeurs et affirmations modifiées (arbre, `public/data.js`)
| Nœud | Avant | Après | Raison et source |
|---|---|---|---|
| `ldist` | « Un retard au-delà de ~30 ms … écho distinct (effet Haas) » — PRATIQUE | « Pour la parole, seuil d’écho vers 30 à 50 ms » — VÉRIFIÉ | Incohérent avec le cours (40–50 ms). Litovsky et al. : https://www.cmu.edu/dietrich/psychology/shinn/publications/pdfs/2001/2001jasa_litovsky.pdf |
| `ldist` (étape 2) | « les murs en placo réfléchissent, seules les dalles 60×60 absorbent » | Le placo absorbe un peu les graves (α = 0,29 à 125 Hz), réfléchit médium et aigu ; carrelage réfléchit ; dalles absorbent davantage | Affirmation trop absolue. Table Sengpiel : https://sengpielaudio.com/calculator-RT60Coeff.htm |
| `mint` | « rapport signal/bruit d’environ 15 dB » — PRATIQUE | « au moins 6 dB, mieux 10 à 18 dB au-dessus du bruit de fond ; au-delà de 80 dB l’intelligibilité risque de baisser » — VÉRIFIÉ | NTi Audio : https://www.nti-audio.com/en/know-how/how-do-we-measure-speech-intelligibility-sti |
| `mline` | « marge d’environ 25 % courante » — PRATIQUE | MC2 Audio : ≈ 50 % (VÉRIFIÉ) ; 20–25 % pratiqué (PRATIQUE) ; conflit signalé | https://www.mc2-audio.co.uk/wp-content/uploads/MC2-Application-Note-100V-Line-Theory-Rev1.pdf |
| `lhf` | « 694–790 MHz ne fait plus partie des usages autorisés » | « plus utilisable depuis le 1er juillet 2019 » ; ajout des bandes 174–223 et 1 785–1 805 MHz | Arcep (page mise à jour le 9 juillet 2026) : https://www.arcep.fr/la-regulation/grands-dossiers-reseaux-mobiles/les-frequences-pour-les-professionnels-de-laudiovisuel-et-du-spectacle/les-equipements-auxiliaires-sonores-de-conception-de-programmes-et-de-radiodiffusion.html |
| Calcul rapide 100 V (`index.html`) | marge fixe 25 % | marge réglable, 50 % par défaut ; choix 70,7 V au lieu de 70 V | MC2 (ci-dessus) ; 70,7 V est la valeur de la table Biamp : https://support.biamp.com/Vocia/Miscellaneous/Constant-voltage_speaker_systems |

### Données ajoutées à l'arbre
- `ldist`, `lsingle` : coefficients publiés (VÉRIFIÉ, Sengpiel).
- `lhf` : bandes Arcep, **conflit** ANFR (821,5–832 MHz) / Arcep (823–832 MHz) signalé (PRATIQUE), date de consultation.
- `lloop` : obligations des ERP neufs, arrêté du 20 avril 2017, art. 5 et 11 (VÉRIFIÉ, https://www.drome.gouv.fr/contenu/telechargement/10291/82403/file/arrete_du_20_avril_2017_relatif_a_l_accessibilite_aux_personnes_handicapees_des_erp_lors_de_leur_construction_et_des_iop.pdf) ; doute sur la « durée d’intégration 0,125 ms » du certificat consulté (PRATIQUE, à vérifier dans la norme) ; date de consultation.
- `lsti` : écart maximal de 0,03 STI entre mesures répétées (VÉRIFIÉ, NTi).
- `decret` : textes cités par l’ARS Île-de-France (CSP R. 1336-1 et suivants, code de l’environnement R. 571-25 à 28, arrêté du 17 avril 2023), date de consultation : https://www.iledefrance.ars.sante.fr/les-lieux-diffusant-des-sons-amplifies-ldsa
- `mline` : relation Z = U²/P (table Biamp).
- Champ `c` (leçons liées) sur 10 feuilles ; champ `r` (date de consultation) sur les 3 feuilles réglementaires.

### Cours (`public/cours-data.js`)
- 14 sources ajoutées (Sengpiel ×2, HyperPhysics ×4, Sound On Sound ×2, Appalachian State, Prawda et al. 2020, Farina 2007, NTi, Biamp, MC2).
- Liens Wikipédia normalisés vers `en.wikipedia.org` (même article) : `Line-in` → `Line_level`, `Haas_effect` → `Precedence_effect`, `Www.Wikipedia.org/wiki/Comb_filter` → `en.wikipedia.org/wiki/Comb_filter`.
- Leçons complétées par une source là où elles n’en avaient pas : `editing` (fondus enchaînés), `flow` et `flow-rec` (gain staging, crêtes −18 à −12 dBFS), `lambda` et `stationnaires` (diffraction), `spectre` (bruit blanc/rose, 20 Hz–20 kHz), `psycho` (masquage, bande critique, marge sur le bruit), `champs` (carré inverse, addition de sources), `absorption` (coefficients publiés), `acou` (formules de Sabine et d’Eyring, limites).
- `acou` : **écart signalé** entre l’estimation de la simulation (0,96 s à 500 Hz) et Sabine avec la table sourcée (≈ 0,61 s). Aucune valeur existante n’a été changée.
- `spectre` : « Plage audible conventionnelle » devient « environ 20 Hz à 20 kHz » (HyperPhysics) ; formules de pente ajoutées.
- `flow-daw`, `flow-lecture` : restent non sourcées (PRATIQUE), raison indiquée.
- Nouveau : `id` des modules, champ `a` (nœuds liés de l’arbre), `EXOS` (58 exercices, 66 contrôles de calcul), `QUIZ` (26 questions), `GLOSS` (24 termes), `MATERIAUX` et `SALLE` (outil T60).

### Site
- Nouvelles pages : Outils (`outils.html`), Bilan (`bilan.html`) ; glossaire et quiz dans le cours.
- `calc.js` : toutes les formules en un seul endroit, partagées par les pages, la validation et les tests.
- Leçons : sommaire, exercices dépliables, case « exercice fait », « leçon terminée », lien vers le quiz, renvois vers l’arbre.
- Arbre : liens directs vers un nœud (`/#n=ldist`), leçons liées, focus clavier sur la question après chaque choix.
- Recherche plein texte locale (cours, glossaire, arbre), raccourcis clavier, lien d’évitement, thème clair/sombre mémorisé.
- Accessibilité : boutons au lieu de `<a><button>` imbriqués, `aria-live` sur les résultats, `role="img"` et libellé sur les graphiques,
  titres hiérarchisés (h1 > h2 > h3), contraste du bouton principal en mode sombre corrigé (blanc sur #fb923c ≈ 2,2:1 → texte sombre ≈ 7,7:1).
- Sécurité : `esc()` échappe aussi `"` et `'` ; CSP étendue à `manifest-src 'self'`, `worker-src 'self'` et `connect-src 'self'`
  (nécessaire au service worker ; aucune requête vers un tiers) ; `Cache-Control: no-cache` sur `/sw.js`.
- PWA : `manifest.webmanifest`, `sw.js` (réseau d’abord, cache en secours, compatible avec la redirection `/cours.html` → `/cours` de Cloudflare).
- Impression : CSS `@media print` (navigation masquée, solutions dépliées, URL des sources imprimées).
- Formules : exposants et indices mis en forme sans dépendance.
- SEO : meta description sur chaque page, `robots.txt`, générateur de `sitemap.xml` (domaine à renseigner, aucun domaine inventé).

### Ingénierie
- `validate.mjs` étendu (exercices, quiz, glossaire, matériaux, renvois, dates réglementaires, versions, cache hors ligne).
- `lint.mjs` (nouveau), `tests/` (19 tests Node + jsdom), `check-links.mjs` (rapport, non bloquant), `sitemap.mjs`.
- Workflow : validation + lint + tests sur PR et `main`, contrôle des liens hebdomadaire non bloquant, déploiement sur `main`.
- Déploiement adapté à **Cloudflare Pages** (https://sono-drive.pages.dev) : intégration Git de Pages (dossier de sortie `public`, sans build) ; le workflow GitHub ne fait plus que valider et tester ; scripts `dev` et `deploy`, README. `wrangler.jsonc` inchangé.
- `sitemap.xml` et `robots.txt` générés pour https://sono-drive.pages.dev.
- `package.json` : version 2.0.0, devDependency `jsdom` (tests seulement), scripts `check`, `lint`, `test`, `links`, `sitemap`.

## 1.0.0
Version reçue : arbre de 23 nœuds, cours de 31 leçons, 7 outils.
