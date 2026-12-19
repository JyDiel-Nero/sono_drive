# Rapport : audit et évolution (v2.0.0, 14 décembre 2026)

## 1. Audit initial (avant modification), classé par impact

| # | Impact | Domaine | Constat | Suite donnée |
|---|---|---|---|---|
| 1 | Fort | Plugin, temps réel | `loadImpulseResponse` appelé depuis le fil de calcul alors que la doc JUCE interdit d'entrelacer les appels entre fils ; risque de plantage ou de corruption pendant la lecture | Corrigé (transfert atomique vers le fil audio) |
| 2 | Fort | Plugin, temps réel | `processBlock` construit des `juce::String` (`sid()`) et cherche les paramètres par nom à chaque bloc : allocations sur le fil audio ; tampons réalloués si l'hôte dépasse la taille annoncée | Corrigé |
| 3 | Fort | Contenu | Écart non signalé entre l'estimation du projet (0,96 s à 500 Hz) et Sabine avec des coefficients publiés (≈ 0,61 s) | Signalé dans la leçon, l'outil T60 et l'exercice `aco-1` ; aucune valeur changée |
| 4 | Fort | Contenu, cohérence | Arbre : écho distinct « au-delà de ~30 ms » (PRATIQUE) contre 40–50 ms dans le cours | Aligné sur la source (30–50 ms, VÉRIFIÉ) |
| 5 | Moyen | Contenu | Arbre : « seules les dalles 60×60 absorbent » (le placo absorbe 0,29 à 125 Hz) | Reformulé, sourcé |
| 6 | Moyen | Contenu | Marge d'amplificateur 25 % non sourcée ; MC2 conseille ≈ 50 % | Conflit affiché, marge réglable |
| 7 | Moyen | Contenu | SNR « ≈ 15 dB » non sourcé | Remplacé par NTi (≥ 6 dB, mieux 10–18 dB) |
| 8 | Moyen | Réglementaire | Pas de date de consultation ; Arcep (823–832) et ANFR (821,5–832) divergent ; obligations ERP pour la boucle absentes | Dates, conflit signalé, arrêté du 20 avril 2017 ajouté |
| 9 | Moyen | Plugin | Coefficients des dalles 60×60, du public et de l'air sans source dans le code | Documenté (ESTIMATION) ; valeurs non changées |
| 10 | Moyen | Leçons sans source | `editing`, `flow`, `flow-daw`, `flow-rec`, `flow-lecture` ; diffraction, bruit blanc/rose, 20 Hz–20 kHz, masquage | Sources trouvées pour 9 points sur 11 (voir § 3) |
| 11 | Moyen | Pédagogie | Ni exercices, ni évaluation, ni glossaire ; aucun lien arbre ↔ cours | 58 exercices, 7 quiz, 24 termes, renvois |
| 12 | Moyen | Accessibilité | `<a><button>` imbriqués ; graphiques sans alternative ; résultats non annoncés ; focus non géré dans l'arbre ; blanc sur orange ≈ 2,2:1 en mode sombre | Corrigé (contrastes recalculés ≥ 4,5:1) |
| 13 | Faible | Sécurité | `esc()` n'échappait pas les guillemets (données internes, risque faible) | Corrigé ; CSP conservée stricte |
| 14 | Faible | Liens | URL Wikipédia atypiques (`wikipedia.com`, `Www.Wikipedia.org`) | Normalisées |
| 15 | Faible | Déploiement | Pas de lint ni de tests, validation limitée, pas de contrôle de liens | Ajoutés |
| 16 | Faible | SEO | Pas de meta description, robots, sitemap | Ajoutés (sitemap en attente du domaine) |

Aucune décision de fond n'a demandé votre arbitrage : j'ai enchaîné sur le plan demandé.

## 2. Ce qui a été fait
- **A. Exercices** : 58 exercices sur les 31 leçons (46 de calcul, 12 de terrain), chacun avec énoncé, indice, solution dépliable et justification. Les 66 contrôles `chk` sont recalculés avec `calc.js` à chaque `npm run validate` ; une erreur de calcul fait échouer la validation. Les exercices de terrain donnent un protocole, la méthode de calcul et des valeurs de référence sourcées, jamais une « valeur attendue ».
- **B. Évaluation** : quiz de fin de module (26 questions, explication et source), progression locale (`localStorage`, seulement des identifiants et des scores), page Bilan avec export JSON et remise à zéro.
- **C. Outils** : convertisseur dB et niveaux, SPL à distance et addition, retard et température, T60 par bandes (Sabine et Eyring, table Sengpiel modifiable, préréglage de la salle), bruit rose ou blanc et balayage exponentiel (lecture ou WAV), ligne 100 V. Chaque outil affiche formule, hypothèses et sources.
- **D. Contenu** : 14 sources ajoutées, glossaire, renvois croisés arbre ↔ leçons, cohérence vérifiée sur STI, boucle, HF et décret son.
- **E. Interface** : recherche plein texte locale, raccourcis clavier, sommaire par leçon, CSS d'impression, formules mises en forme, mode hors ligne (service worker compatible CSP), thème mémorisé.
- **F. Ingénierie** : validation étendue, lint, 19 tests (Node + jsdom), contrôle des liens non bloquant, workflow CI, SEO de base, CHANGELOG, version 2.0.0.
- **Plugin** : correctifs temps réel et fils d'exécution, tests du moteur (comparaison à Sabine et Eyring), documentation.

## 3. Ce qui reste non sourcé (et pourquoi)
| Élément | Étiquette | Raison |
|---|---|---|
| Durée des fondus anti-clic (5 à 20 ms), coupe aux passages par zéro, tons de pièce | PRATIQUE | L'article Sound On Sound consulté ne les mentionne pas |
| Ordre de la chaîne type, pré/post-fader, ordre des insertions (`flow`, `flow-daw`) | PRATIQUE | Aucune source primaire trouvée ; organisation de métier |
| Latence ajoutée par les convertisseurs, écoute directe (`flow-rec`), chaîne de lecture (`flow-lecture`) | PRATIQUE | Idem |
| Coefficients des dalles 60×60, du public et de l'air dans le plugin et la simulation | ESTIMATION | Origine inconnue ; ISO 9613-1 non consultée |
| Unité « m² par personne » de la table Sengpiel | Déduite | La table ne la précise pas |
| « Durée d'intégration 0,125 ms » du certificat de boucle | PRATIQUE | Valeur non recoupée avec le texte de la norme |
| ERP existants (boucle) | — | Arrêté applicable non consulté |
| Norme ISO 3382 | — | Citée, non consultée (payante) |
| Battements = \|f1 − f2\|, résultats de Fourier, 6 dB par doublement | CALCUL | Résultats mathématiques, pas de source nécessaire |

## 4. Ce qui n'a pas été testé, et comment le tester
| Élément | État | Comment tester |
|---|---|---|
| Liens HTTP des 52 sources | Le script tourne, mais le réseau de cette session bloque ces sites : 52 échecs « ENOTFOUND », sans valeur probante. Les pages citées ont été lues via la recherche web | Lancer `npm run links` en local ou attendre le job `links` de la CI, puis lire `link-report.md` |
| Rendu réel dans les navigateurs | Captures Chrome sans interface des pages Cours et Outils seulement ; aucun essai Safari, Firefox, mobile ou lecteur d'écran | Tester au clavier, avec NVDA ou VoiceOver, sur un téléphone |
| Service worker et mode hors ligne | Non testés (en local il demande https) | Après déploiement : DevTools > Application, puis passer hors ligne et recharger |
| Lecture audio du générateur | Non écoutée ; le WAV et le signal sont testés par calcul (pente du bruit rose, fréquence du balayage) | Écouter à bas niveau, contrôler au RTA |
| Impression | Non imprimée | Aperçu avant impression d'une leçon |
| Sitemap | Généré pour https://sono-drive.pages.dev ; non soumis aux moteurs | Search Console : soumettre `/sitemap.xml` |
| Déploiement Cloudflare Pages | Non exécuté ; nom de projet `sono-drive` supposé d'après l'adresse | Push sur `main` avec les secrets (jeton Pages : Edit), ou `npm run deploy` |
| Plugin | Compilé sous Linux (VST3 et Standalone, JUCE 8.0.4, aucun avertissement sur nos sources). `ctest` réussi. pluginval 1.0.4, niveau 5, tests d'interface sautés : SUCCESS. **Jamais chargé dans un vrai logiciel audio.** Windows et macOS non compilés ici ; rien n'est signé, aucun installateur | CI GitHub (3 OS), pluginval avec interface, essai dans un hôte, `auval` sur macOS, signature et notarisation (README du plugin) |

## 5. Recommandations suivantes
1. Mesurer le T60 par bandes et le STI de la salle (exercices `aco-2` et `lsti`), puis remplacer les ESTIMATIONS par les mesures dans `data.js`, `cours-data.js` et le plugin.
2. Récupérer les fiches techniques réelles (dalles, parquet) et les saisir dans `MATERIAUX`.
3. Faire vérifier les points réglementaires par l'ANFR (bandes 821,5 ou 823 MHz), la commission d'accessibilité (boucle, ERP existant) et l'ARS ou la mairie (décret son).
4. Confirmer le nom du projet Pages et choisir entre intégration Git et envoi direct.
5. Plugin : passer pluginval avec interface et un essai dans un hôte, puis mesurer la charge processeur ; si besoin, convolution non uniforme.
6. Ajouter des exercices sourcés pour l'arbre (boucle, HF) quand les normes auront été consultées.

## 6. Version 2.1.0 : intégration du « Cahier de SONO » (19 décembre 2026)
- 121 photos transcrites à la main (lecture visuelle, pas d'OCR) ; 110 pages retenues, 11 écartées (doublons, page blanche, couvertures). Mots illisibles signalés entre crochets.
- Ordre : thématique en 10 chapitres (le cahier n'a pas de numérotation continue ; dates relevées : 31.10.17 à 07.12.17).
- Non-régression : les compteurs du site sont inchangés (23 nœuds, 31 leçons, 58 exercices, 66 contrôles, 26 questions, 24 termes, 41 sources) ; contenus et scripts existants identiques ; mêmes 110 photos dans le PDF et sur le site (contrôle automatique).
- Non vérifié : le contenu du cahier lui-même (PRATIQUE) ; références de matériel (modèles, puissances) ; seuil camerounais ; rendements des classes d'amplis. Les illustrations de documents tiers ne sont pas publiées sur le site (droits).
- À tester : rendu sur un vrai téléphone et lecteur d'écran ; poids des images en 4G (≈ 1,1 Mo au total, chargement différé).
