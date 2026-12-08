# Matrice de suivi · 45 sections et compléments

Référence : [cahier des charges V3, 19 pages](../Deutsch-Training-Cahier-des-charges-Codex-V3.pdf). Date de suivi : 8 décembre 2026. Les attentes des §§1–45 incluent leurs renvois aux compléments ci-dessous.

Statuts F05 : **Non commencé**, **Implémenté** (artefact ou code disponible), **Test simulé**, **Test réel réussi**, **Bloqué**. **Conçu** signale un choix documenté sans implémentation. Une preuve documentaire en phase 1 ne valide aucun comportement applicatif. Dans la checklist, le feu vert exige la preuve des tests correspondants et les validations indiquées.

Preuves de phase 1 : [A · Architecture](ARCHITECTURE_PHASE_1.md), [S · Sources](INVENTAIRE_SOURCES.md), [T · Structure](STRUCTURE_PROJET.md), [M · Modèle Sheets](../apps/admin-sheets/modele/README.md), [P · Palette](../apps/eleve/src/styles/palette.css), [V · Vérification locale](../tests/phase1/verifier_livrables.py), [J · Journal](JOURNAL_DE_BORD.md).

| Réf. | Test prévu | Résultat attendu | Résultat observé | Preuve | Statut |
| --- | --- | --- | --- | --- | --- |
| §1 | Création et maintenance chronométrées | Administration autonome, fonctions validées préservées, conception durable | Principes identifiés | A | Conçu |
| §2 | Ajouter et déplacer des contenus sans redéploiement, varier droits et langue | Un moteur commun, données et droits séparés, hiérarchie extensible | Frontières et arborescence définies | A, T | Conçu |
| §3 | Scanner le QR historique, ouvrir PWA existante et comparer comptes et résultats | Même URL, QR, PIN, données, app scolaire et deux modules, production disponible pendant refonte | URL répond 200, QR et migration à vérifier | A, J | Bloqué |
| §4 | Vérifier classeur, importer et ajouter une classe | 14 onglets visibles initiaux dans l'ordre, techniques protégés et masqués, aucun onglet par module | Modèle XLSX contrôlé localement, import Google Sheets à tester | M, V | Implémenté |
| §5 | Déclencher chaque commande du menu et inspecter les écritures | Menu Deutsch-Training et fenêtres Apps Script, écriture aux bons emplacements | À mesurer | — | Non commencé |
| §6 | Coller en une fois, prévisualiser, éditer et réorganiser | Création simplifiée, options secondaires repliées, identifiants et résultats stables | Flux de publication décrit | A | Conçu |
| §7 | Comparer héritages, valeurs vides et duplication | Classes, couleurs, correction et durées héritées, paramètres préservés | Valeurs initiales documentées | M | Conçu |
| §8 | Éditer un arbre à plusieurs niveaux, rejeter cycle, vérifier version et historique | IDs stables, parents facultatifs, contenus versionnés et listes/activités à tout niveau | Modèle des colonnes et invariants proposés | A, M | Conçu |
| §9 | Ouvrir les cinq entrées sous plusieurs droits, publier puis retirer le dernier enfant | Enfants directs, ancêtres utiles, menus des modules, brouillons masqués | Index de visibilité prévu | A | Conçu |
| §10 | Identifier l'ordre de menus sur types différents | Ordre exact, conjugaison conditionnelle, retour présent | À mesurer | — | Non commencé |
| §11 | Réviser dans les deux sens et reprendre sélection et temps sur un autre appareil | Cartes exactes mélangées, connu/à revoir, sélection persistante qui épargne les tests | Stockage distinct prévu | A | Conçu |
| §12 | Corriger traductions, QCM, lacunes, conjugaison et cas | Messages attendus, trois essais, variantes, solution au moment permis et scores distincts | Correction serveur prévue | A | Conçu |
| §13 | Saisir Haus/haus, Geld/geld et Deutschland/deutschland | Majuscules exigées et erreurs enregistrées | À mesurer | — | Non commencé |
| §14 | Tester verbes réguliers, irréguliers et séparables | Présent, singulier privilégié, pas d'ambiguïté de sie | À mesurer | — | Non commencé |
| §15 | Jouer Course, Paires, Intrus, Lettres mélangées | Délais 15/10/6 s, fermeture menu 4 s, jeux non ambigus | À mesurer | — | Non commencé |
| §16 | Écrire en allemand et corriger trois fois | FR→DE, ordre aléatoire, articles, cas, majuscules | À mesurer | — | Non commencé |
| §17 | Générer, synchroniser puis maîtriser une erreur | L'erreur quitte la révision immédiate tout en restant dans l'historique, révisions et tests distincts | Invariants décrits | A | Conçu |
| §18 | Réaliser le test puis interrompre/reprendre une seconde tentative | Tous les mots, FR→DE, trois essais et scores distincts | Session serveur proposée | A | Conçu |
| §19 | Tirer 20/35/50/65/80/tous sur listes non consécutives | Au moins deux listes, sans doublons, aucun effet de la sélection personnelle ni fermeture automatique | À mesurer | — | Non commencé |
| §20 | Tenter le final avant puis après tous les tests par liste | Verrou serveur, 40/30 questions et futurs modules paramétrables, un essai | Verrou et session prévus | A | Conçu |
| §21 | Créer et corriger chaque type attendu | CE, CO, vidéo, traduction, dictée, grammaire et activités mixtes extensibles | Registre prévu, moteurs à développer | A, T | Conçu |
| §22 | Ouvrir des médias autorisés sur les appareils cibles | Lecture fiable, contrôles d'écoute, sauvegarde des originaux | Modèle préparé, capacité médias privés à qualifier | A, M | Conçu |
| §23 | Modifier échéances, recharger et changer d'appareil | Chronomètre serveur, avertissement, autosauvegarde, aménagement et traitement de retard | Flux et stockage de session prévus | A | Conçu |
| §24 | Comparer résultats, historiques et temps à la source | Vue progression complète, menu fermé après 4 s d'inactivité | Mesures du suivi modélisées | M | Conçu |
| §25 | Rejouer des tentatives et consulter ancien/meilleur/dernier | Historique daté complet, dernier prioritaire | Historique compact et séparé prévu | A | Conçu |
| §26 | Simuler répétitions et temps depuis la dernière révision | Recommandations individualisées avec intervalles configurables | Valeur des intervalles à valider | M | Conçu |
| §27 | Masquer l'onglet, attendre, reprendre une séance | Temps actif sans double compte, temps limite indépendant | Écritures par lots prévues | A | Conçu |
| §28 | Suivre ouverture/fermeture, filtres et temps réels | Une ligne par élève, colonnes et mesures dynamiques, actualisation ≤ 5 min et au changement de module | Projections et colonnes modélisées | A, M | Conçu |
| §29 | Vérifier les bornes, le gris non réalisé et l'édition | Palette §29 appliquée, seuils validés et modifiables | Couleurs proposées dans le classeur | M | Conçu |
| §30 | Promouvoir, archiver et inscrire | ID permanent, PIN et données conservés, statuts exacts | Concepts et colonnes définis, données sources absentes | A, M | Conçu |
| §31 | Comparer actuel, ancien et désactivé | Accès gratuit des anciens à leurs droits, hors classes actives, RGPD validé | Politique à arbitrer | A | Bloqué |
| §32 | Comparer CSS et captures mobiles/test clavier | Codes exacts, fonds et bordures conformes, validation visuelle | Valeurs CSS vérifiées localement, interface à construire | P, V | Implémenté |
| §33 | Modifier la charte et les paramètres, restaurer les défauts | Aperçu et contrastes, identité distincte des données, même URL/QR | Paramètres proposés, design à valider | A, M | Conçu |
| §34 | Exécuter le scénario F02 avec le cadrage de la p. 13 | 100 simultanés et cible 400 comptes/4 promotions, anciens en complément | 100 dossiers fictifs relus sur l’API DEV hébergée. Charge PWA et dimensionnement F03 à vérifier | A, [Firestore DEV](ESSAI_FIRESTORE_DEV.md) | Implémenté (essai partiel) |
| §35 | Exporter, restaurer et changer d'adaptateur sans perte | Sheets reste gestion, stockage réversible, références stables | Firestore dès V3 proposé selon mandat | A | Conçu |
| §36 | Revue des interfaces | Administration intégrée future possible | Frontières proposées | A, T | Conçu |
| §37 | Revue PWA et isolation pour le futur | Architecture compatible avec commercialisation, listes privées et boutiques | Compatibilité proposée, arbitrages futurs | A | Conçu |
| §38 | Revue des espaces et des règles de langue | Isolation des enseignants et extension linguistique possible | Séparation proposée | A, T | Conçu |
| §39 | Tester les accès et limiter les tentatives, auditer médias et brouillons | Autorisations serveur et confidentialité | Séparation des données, risque CSV public et médias documentés | A | Conçu |
| §40 | Restaurer DEV et vérifier séparation des identités | Environnements isolés, reprise des résultats et retour arrière | Branche, Worker et projet Firestore DEV utilisés avec des données fictives. Classeur et script DEV à relier dans une étape ultérieure | A, J, [Firestore DEV](ESSAI_FIRESTORE_DEV.md) | Implémenté (environnement d’essai API) |
| §41 | Revue des livrables par phase et exercice de restauration | Phase 1 documentée, sauvegardes avant migration, suite conditionnée aux preuves | Sources DEV restaurées, instantané production en attente | A, J | Implémenté |
| §42 | Reprendre un commit et ses preuves | Méthode F04 versionnée, résultats distincts et validations requises | Arborescence, matrice et journal prêts | T, J | Implémenté |
| §43 | Chronométrer opérations depuis Sheets | Temps indicatifs atteints sur contenu préparé | À mesurer | — | Non commencé |
| §44 | Réestimer après audit de la production et essai de migration | Calendrier et effort ajustés aux résultats | Audit production à faire | S | Bloqué |
| §45 | Rejouer checklist pp. 8–10 et compléments | Validation sur preuves réelles, compatibilité seule pour l'avenir | Critères suivis, aucune fonctionnalité validée | Matrice, J | Implémenté |

## Compléments des pages 11 à 13

| Réf. | Test prévu | Résultat attendu | Résultat observé | Preuve | Statut |
| --- | --- | --- | --- | --- | --- |
| p. 11 §6 | Préparer CE/CO/vidéo intermodules, importer document ou texte ChatGPT | Brouillon modifiable, prévisualisation, validation et publication sans code | Flux défini | A | Conçu |
| p. 11 §21 | Générer et éditer textes, dialogues, reportages et questions | CECRL, difficulté indépendante, variété, barème modifiable | Projection des champs dans le modèle | M | Conçu |
| p. 11 §22 | Importer MP3/WAV/M4A/MP4, synthétiser, transcrire et corriger | Voix allemande, vitesse/écoutes et transcription éditable masquée par défaut | Services et quota médias à qualifier | A | Conçu |
| p. 12 §39 | Auditer réseau, URL directes, stockage et sous-titres | Pas de corrigé ni de transcription avant habilitation, accès direct contrôlé | Flux conçu, risque médias tiers identifié | A | Conçu |
| p. 12 §§41, 45 | Tester les activités et médias, puis leurs droits, échéances et charge | Démonstration aux phases 9–11, preuves avant validation | À mesurer | — | Non commencé |
| p. 13 §§25, 30, 31 | Simuler quatre ans, archivage, purge et accès ancien | RGPD validé, quatre ans d'historiques, comptes accessibles selon droits | Âge de départ et cadence de purge à arbitrer | A | Bloqué |
| p. 13 §§34, 45 | Peupler 100 élèves/an sur quatre promotions plus anciens et mesurer volumes | Repère de 400 comptes et 100 simultanés, capacité théorique et réelle séparées | Enveloppe proposée | A | Conçu |
| p. 13 §§35, 39, 41, 45 | Auditer plans, moyens de paiement, quotas et réversibilité en DEV et PROD | 0 € avec quotas bloquants et sans carte, aucun risque de dépassement facturé | Workers Free et Firestore Spark sans compte de facturation vérifiés pour l’essai API DEV. Audit complet et réversibilité à vérifier | A, [Firestore DEV](ESSAI_FIRESTORE_DEV.md) | Implémenté (qualification partielle) |

## Annexe Codex A–F

| Réf. | Test prévu | Résultat attendu | Résultat observé | Preuve | Statut |
| --- | --- | --- | --- | --- | --- |
| A01 | Lire les 19 pages, comparer les renvois et établir la traçabilité | Mandat complet appliqué, priorité des compléments | Lecture intégrale et rapprochements consignés | A, J | Test réel réussi (documentaire) |
| A02 | Recenser les fichiers et contrôler l'accès aux sources autorisées | Sources pédagogiques et production complètes pour migration | PDF et CSV présents, autres sources à obtenir | S | Bloqué |
| A03 | Comparer CSV/originaux par liste, ID et champ | 156/10 et 50/3, écarts explicités et bloquants | 206 entrées, 13 listes, ID uniques, originaux absents | S | Bloqué |
| A04 | Comparer options et contrôler quotas, coût, latence, sauvegarde et alternatives | Option Spark validée sans facturation après essais | Comparatif et budget disponibles. Essai hébergé Free/Spark consigné, cible indicative F02 et décision d’architecture en attente | A, [Firestore DEV](ESSAI_FIRESTORE_DEV.md) | Implémenté (qualification partielle) |
| A05 | Restaurer sources DEV, puis restaurer données/projet et répétition de bascule | Aucune écriture réelle, QR intact, reprise complète du delta et retour arrière | Sources DEV restaurées au commit de départ | A, J | Test réel réussi (sources DEV uniquement) |
| B01 | Tester profils, cinq entrées et accès direct | Droits corrects pour classes et anciens | Flux conçu | A | Conçu |
| B02 | Créer, déplacer, publier puis retirer un arbre profond | Enfants directs, ancêtres utiles, cycles et doublons rejetés | Modèle des IDs proposé | A, M | Conçu |
| B03 | Importer, prévisualiser, publier et ajouter une classe | 14 onglets, protections et création sans code | Classeur validé localement, administration absente à ce stade | M, V | Implémenté |
| B04 | Comparer captures sur appareils et installation PWA | Écrans validés, palette exacte, accessibilité et logo | Palette vérifiée, captures originales à obtenir | P, S, V | Implémenté |
| B05 | Modifier, prévisualiser et restaurer paramètres et couleurs | Aperçu instantané, contrastes et héritage | Valeurs initiales modélisées | M | Conçu |
| C01 | Synchroniser sélection et tester la sélection vide | Persistance, portée correcte, tests indépendants | Flux décrit | A | Conçu |
| C02 | Inverser le sens, répéter les erreurs et reprendre | Carte et temps maintenus, répétition limitée aux non maîtrisés | À mesurer | — | Non commencé |
| C03 | Tester variantes, majuscules, cas et conjugaison | Correction exacte et trois tentatives | À mesurer | — | Non commencé |
| C04 | Effectuer les quatre jeux et mesurer les délais | Jeux cohérents, 15/10/6 s et menu 4 s | À mesurer | — | Non commencé |
| C05 | Maîtriser une erreur et reprendre des listes disjointes | Historique intact, révisions libres sans verrou | Stockage prévu | A | Conçu |
| D01 | Tout tester malgré une sélection réduite, puis reprendre | Toutes les cartes et tentatives correctement comptées | Session prévue | A | Conçu |
| D02 | Tester minimum de listes, plafonds, doublons et délais | Tirage équilibré, trois essais, menu sans fermeture | À mesurer | — | Non commencé |
| D03 | Vérifier verrou et déblocage serveur | 40/30 questions, un essai, date et résultat enregistrés | Verrou et version prévus | A | Conçu |
| D04 | Comparer scores, temps et historique | Progrès exacts, aucune validation de test en révision | Projections proposées | A, M | Conçu |
| D05 | Suivre une classe puis changer d'année | Actualisation régulière, mêmes IDs/PIN, accès des anciens | Vues modélisées, flux non testé | A, M | Conçu |
| E01 | Générer et importer CE/CO/vidéo intermodules | Brouillons éditables et publication validée | Flux d'édition conçu | A, M | Conçu |
| E02 | Vérifier niveau, variété, barème et ambiguïtés | Activités validées par l'enseignante | À mesurer | — | Non commencé |
| E03 | Lire, générer et transcrire des originaux autorisés sur appareils cibles | Qualité, vitesse, écoutes et droits validés | Dépendances à qualifier | A | Conçu |
| E04 | Inspecter trafic, API, URLs et stockage avant/après autorisation | Aucun corrigé ni transcription prématurés, accès direct refusé | Vérifié en HTTPS sur Worker Free + Firestore Spark DEV, audit PWA à faire | [Essai E04](ESSAI_CLOUDFLARE_E04.md), [Firestore DEV](ESSAI_FIRESTORE_DEV.md) | Test réel réussi (prototype API) |
| E05 | Interrompre, reprendre et modifier échéances/temps supplémentaire | Horloge et réponses persistantes, modes tardifs | Flux conçu | A | Conçu |
| F01 | Tester PIN, révocation, accès croisés et reprises concurrentes | Aucune donnée privée exposée ni écriture doublée | Invariants documentés | A | Conçu |
| F02 | Essayer 1, 10, 30 et 100 avec mesures froid/chaud | p50/p95, erreurs, quotas et intégrité, objectifs à confirmer | 100/100 résultats relus sur Worker Free + Spark DEV, p95 correction 1,67 s ou 1,21 s en connexion persistante, au-dessus de la cible < 1 s. Comparatif par étape vérifié sur l’émulateur. Parcours PWA à qualifier | [Essai E04](ESSAI_CLOUDFLARE_E04.md), [Firestore DEV](ESSAI_FIRESTORE_DEV.md) | Implémenté (essai partiel) |
| F03 | Charger 400 comptes plus anciens, 500+ modules, 50 000+ mots et 4 ans | Démonstration de la capacité sous quotas, croissance suivie à 10 ans | Estimation disponible | A | Conçu |
| F04 | Vérifier présence et reprise des artefacts, matrice et commit | Références, tests, attendus, observés, preuves et statuts traçables | Journal, matrice et vérification versionnés | J, V | Implémenté |
| F05 | Revue des preuves, rapports, captures et feu vert | Validation pédagogique, graphique, sécurité, coût, migration et restauration | Essais du prototype API documentés. Validation de l’application et feu vert en attente | J, [Firestore DEV](ESSAI_FIRESTORE_DEV.md) | Non commencé |
