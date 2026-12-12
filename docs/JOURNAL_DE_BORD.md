# Journal de bord · Deutsch-Training V3

## 8 décembre 2026 · Phase 1, analyse, sauvegarde des sources DEV et structure

**Point de reprise**. Dépôt `josk93/deutsch-training-v3`, base `main` au commit `5cbe1cd82928fe7fb8b18442e9f7376e119f8e85`. Branche de travail `phase-1/analyse-architecture`.

| Travail | Résultat et preuve |
| --- | --- |
| Référence normative | Lecture intégrale des 19 pages de `Deutsch-Training-Cahier-des-charges-Codex-V3.pdf`. Le suffixe `_os-eSs` ne figure pas dans le dépôt. Empreinte SHA-256 `6a41359e5400973a62f9e6a5ff9cebbef47666f0fa39f56e06d5c5f589f7663d`. |
| Sources et écarts | [Inventaire](INVENTAIRE_SOURCES.md). 156 entrées Basisvokabeln, 50 Veganes Leben, treize listes, 206 ID mot distincts. Les deux sources pédagogiques d'autorité, le visuel d'origine, le QR et les archives de production restent à obtenir. |
| Sauvegarde des sources DEV | Bundle créé et vérifié par `git bundle verify`, puis cloné et extrait sur la branche `main` locale. Commit restauré identique à la base. Bundle de travail à part du dépôt, sur le Cloud. L'historique est aussi disponible sur GitHub. |
| Architecture | [Comparatif A04, budget et protocole F02](ARCHITECTURE_PHASE_1.md). Proposition Spark dès V3 avec API Worker Free à qualifier. Les limites de gratuité à long terme et les restrictions médias sont consignées. |
| Structure et charte | [Organisation](STRUCTURE_PROJET.md) et [palette §32](../apps/eleve/src/styles/palette.css). Modules fonctionnels prévus après présentation du plan. |
| Administration Sheets | [Schéma et XLSX](../apps/admin-sheets/modele/README.md). 14 onglets visibles, quatre onglets techniques masqués, aucun compte ni PIN. Import, protections natives et script lié à valider en DEV. |
| Pilotage | [Matrice des 45 sections, compléments et A01–F05](MATRICE_SUIVI_45_SECTIONS.md). |
| Vérifications statiques | `python tests/phase1/verifier_livrables.py -v` avec `openpyxl` : 4 contrôles réussis. Palette, inventaire CSV, numérotation de la matrice, schéma et visibilité/protections XLSX vérifiés. |
| Contrôle d'adresse | `HEAD https://dt-7k4m9x2q8v6n3r5w.web.app/` retourne HTTP 200. Le QR, les PWA existantes et l'état Spark du site nécessitent un inventaire autorisé. |
| Production | Lecture de l'adresse publique uniquement. Sauvegarde de la configuration, des données et sources PROD à organiser via un accès autorisé. Activation des projets ou comptes de service, tests applicatifs, mesures F02 et déploiement prévus à des étapes ultérieures. |

**Reprise**. Exécuter un essai d'architecture DEV après validation du plan. Qualifier l'API candidate sans carte et les accès de service sur des données fictives. Mesurer un parcours minimal connexion → lecture d'énoncé → correction protégée → sauvegarde jusqu'à 100 élèves simultanés. En parallèle, compléter l'inventaire des sources et vérifier le plan Spark et la disponibilité des sauvegardes de production avec les accès prévus. Consigner les constats et arbitrages dans la matrice avant de poursuivre.

## 8 décembre 2026 · Essai isolé Cloudflare Workers Free

La propriétaire a autorisé l'essai temporaire et l'usage des seules données fictives. Branche `dev/e04-workers-free`, issue du commit de phase 1. Prototype d'énoncé, correction, enregistrement atomique et restitution autorisée déployé sur un compte temporaire. Aucun identifiant Firebase ou réel utilisé. Le code et ses tests sont associés au [rapport d'essai E04](ESSAI_CLOUDFLARE_E04.md).

- En ligne, les contrôles HTTP de confidentialité, autorisation, rejeu et concurrence ont passé. Paliers 1/10/30/100 corrigés intégralement. CPU Cloudflare maximum observé 6,463 ms sur 670 requêtes au relevé consolidé. Au palier de 100, p95 client 1 556,3 ms avec de nouvelles connexions. Avec leur réutilisation, p95 986,4 ms.
- Le compte temporaire n'est pas revendiqué. La prochaine exécution en ligne est prévue sur le compte Free DEV créé par la propriétaire. Qualification PIN, PWA, Firestore Spark et temps de bout en bout requise avant feu vert.

## 8 décembre 2026 · Intégration Firestore DEV

Branche `dev/e04-firestore-spark`, issue du prototype E04. Parcours avec PIN fictif, Firestore à règles fermées, sauvegarde idempotente et restitution protégée. Seuls les préfixes des projets DEV dédiés et l'émulateur nommé sont acceptés. En local, 100/100 résultats relus au dernier palier et p95 de correction à 899,1 ms. Les tests Node et les contrôles de phase 1 passent. Les deux autorisations CLI sont nécessaires avant la campagne hébergée sur Workers Free et Firestore Spark. [Résultats et point de reprise](ESSAI_FIRESTORE_DEV.md)

## 8 décembre 2026 · Validation de l'accès Spark DEV

Autorisation Firebase réussie, facturation absente vérifiée sur `deutsch-training-refonte-dev`. L'identité de service exclusive a permis de relier une API locale à la base Spark réelle. Charge de 1, 10, 30 et 100 élèves fictifs, protections E04 et relecture vérifiées. À 100, p95 de correction de 3 402,8 ms, hors hébergement Cloudflare. La permission de publier le Worker sur le compte Free de la propriétaire reste attendue. [Mesures Spark](ESSAI_FIRESTORE_DEV.md)

## 8 décembre 2026 · Essai hébergé Worker Free et Firestore Spark

Autorisation Cloudflare validée et sous-domaine `workers.dev` DEV enregistré. Worker publié sur le compte Free de la propriétaire. Campagnes HTTPS sur `deutsch-training-refonte-dev` et données fictives, fermeture de HTTP vérifiée. Les contrôles E04 passent. 100/100 résultats relus aux deux paliers de 100. p95 de correction 1,67 s en série principale et 1,21 s avec connexion réutilisée. Cloudflare a relevé 1 006 requêtes, aucune erreur d'invocation et 5,27 ms de CPU maximum observé. La clé de service d'essai a été révoquée. Les temps restent au-dessus de l'objectif proposé de 1 s avant validation F02 sur les appareils cibles. [Rapport](ESSAI_FIRESTORE_DEV.md)

## 8 décembre 2026 · Reprise à partir de GitHub

La branche `dev/e04-firestore-spark` a été récupérée au commit `f3a3cc84226f3e3e7a1a2f8de339944325a70bc3`. Les 19 pages du cahier des charges et les quatre documents de suivi et d’architecture ont été relus intégralement à cette révision. La branche `main` pointe sur `5cbe1cd82928fe7fb8b18442e9f7376e119f8e85`.

- **Acquis.** La phase 1 a livré l’inventaire et la sauvegarde des sources DEV, la structure, la palette et le modèle XLSX. L’essai E04 hébergé a démontré la confidentialité et l’intégrité du prototype API sur le Worker Free de la propriétaire et la base Firestore Spark DEV existants. L’essai a utilisé des données fictives et la clé de campagne a été révoquée. Les objectifs de gratuité, d’isolation du DEV et de conservation de l’adresse, du QR et des données réelles restent les exigences de référence. [Architecture](ARCHITECTURE_PHASE_1.md) · [Essai hébergé](ESSAI_FIRESTORE_DEV.md)
- **Vérifications de reprise.** `node --test tests/firestore/firestore_dev.test.mjs` passe avec 3 tests, dont un transport Spark simulé. `python tests/phase1/verifier_livrables.py -v` passe avec les 4 contrôles statiques. Les mesures hébergées ci-dessus proviennent de la campagne consignée au commit de départ.
- **Restant.** F02 est partiel (p95 de correction de 1,67 s à 100 élèves, 1,21 s avec connexion réutilisée, objectif proposé inférieur à 1 s). L’architecture A04 et le traitement des données restent à valider avant le développement des modules. Le moteur, la PWA et le script d’administration Sheets sont à construire. Les originaux pédagogiques, les éléments visuels validés et les sources et sauvegardes autorisées de production restent à réunir avant migration. La sécurité applicative, le dimensionnement F03, les médias, les règles de conservation et le feu vert F05 restent ouverts. [Matrice](MATRICE_SUIVI_45_SECTIONS.md) · [Inventaire](INVENTAIRE_SOURCES.md)

**Prochaine action.** Rendre le scénario partiel F02 reproductible dans `tests/firestore/verifier_dev.py` en comparant connexions neuves et réutilisées aux paliers 1/10/30/100. Mesurer chaque étape du parcours synthétique, puis vérifier le scénario avec l’émulateur existant. Une mesure hébergée comparable nécessitera de nouveaux secrets de campagne sur les services DEV existants.

## 8 décembre 2026 · Comparatif F02 reproductible sur l’émulateur

Le vérificateur de la branche DEV mesure la connexion PIN, l’énoncé, la correction avec sauvegarde et la relecture aux paliers 1/10/30/100. Les modes connexion neuve et connexion persistante utilisent le même client HTTP. Le Worker et ses règles ont servi à la validation locale.

- **Résultats.** 1 162 requêtes HTTP de contrôle, avec confidentialité E04, rejeu, concurrence et intégrité réussis. À 100 élèves, 100/100 résultats relus dans chaque mode. p95 de correction avec sauvegarde de 1 871,3 ms en connexions neuves et 1 350,8 ms en connexions persistantes. Les sept contrôles Node et Python existants passent. Le vérificateur a rejeté l’URL scolaire, un projet tiers et une demande d’amorçage hébergé avant tout appel réseau. [Protocole et mesures par étape](ESSAI_FIRESTORE_DEV.md#vérification-du-comparatif-à-la-reprise)
- **Portée.** Le résultat valide le protocole de comparaison dans l’émulateur. Les preuves hébergées de la campagne précédente et le statut partiel de F02 restent la référence pour l’architecture.

**Point de reprise.** Utiliser les résultats hébergés déjà acquis pour l’arbitrage A04 et F02. E04 est validé sur le périmètre du prototype API. À 100 élèves, le p95 hébergé de correction était de 1,21 s en connexion persistante, pour un objectif proposé inférieur à 1 s. Les décisions avant la phase 2 portent sur la topologie, le traitement des données, le statut Spark du site scolaire et l’objectif de latence à retenir. Réserver la prochaine campagne de charge à un changement à évaluer, par exemple une optimisation du chemin de correction ou le parcours PWA sur les appareils cibles.

## 8 décembre 2026 · Repérage du déploiement Apps Script scolaire

La page d’accueil Firebase charge `/api.js`, qui référence un seul déploiement Apps Script `/exec`. Son identifiant se termine par `r65YXO_KfR_P`. Le repère a été relevé dans les fichiers publics du site. L’éditeur Apps Script permettra de confirmer le projet et le numéro de la version active en associant cette terminaison à l’identifiant affiché dans **Déployer → Gérer les déploiements**.

Une nouvelle lecture de l’accueil a confirmé ce déploiement. Le service worker actuellement servi transmet les requêtes GET au réseau et les ressources publiques indiquent une durée de cache HTTP d’une heure. L’adresse communiquée par la propriétaire pour le QR distribué est `https://dt-7k4m9x2q8v6n3r5w.web.app`. Elle correspond à l’accueil vérifié et relie ce QR au déploiement qui se termine par `r65YXO_KfR_P`. La propriétaire a fourni le lien de l’éditeur et relevé la **version 10 du 6 décembre 2026 à 13 h 03** pour ce déploiement.

L’examen des fichiers publics a retrouvé l’accueil élève, le formulaire de connexion et le code d’installation PWA. L’accueil charge le HTML de Basisvokabeln et Veganes Leben via l’action `ouvrirModule` de l’API Apps Script. La demande de lecture de la version 10 via l’API Google a retourné HTTP 401. Le prochain point de reprise est de lire le code de cette version, en commençant par l’entrée `doGet` ou `doPost` et le traitement d’`ouvrirModule`, pour mesurer la réutilisation possible.

## 8 décembre 2026 · Revue du point d’entrée Apps Script transmis

L’extrait transmis couvre `doGet`, `doPost`, le rendu des deux modules et l’envoi de réponses JSON. Il est cohérent avec l’appel `ouvrirModule` relevé dans l’accueil publié. La syntaxe JavaScript a été vérifiée localement après retrait des marques de copier-coller, avec un identifiant de classeur fictif et les services Apps Script simulés. L’ouverture du module fonctionne dans ce test. Elle appelle deux fois la vérification de session. Une requête JSON mal formée reçoit le message technique de l’exception.

La restriction de Veganes Leben aux Secondes est visible à l’ouverture du module. La revue des fonctions de lecture et d’écriture de progression reste nécessaire pour confirmer que ces opérations appliquent elles aussi cette restriction. Pour diagnostiquer une erreur observée dans Apps Script, relever son message, le fichier et la ligne qui y sont indiqués.

## 8 décembre 2026 · Revue de la gestion des sessions Apps Script

Le second extrait transmis contient `obtenirEleve_`. Cette fonction retrouve la session, relit l’onglet `Eleves`, contrôle l’expiration, l’état du compte et le PIN actuel par comparaison d’empreinte, puis renvoie l’identité élève. La lecture complète de l’onglet a été observée sur la vérification simulée. La double vérification déjà relevée à l’ouverture d’un module entraîne donc deux lectures complètes.

Les tests locaux du code transmis avec des comptes fictifs et des services Google simulés ont confirmé la connexion avec un PIN commençant par zéro, l’invalidation après changement de PIN ou désactivation du compte, la déconnexion, l’expiration et le blocage temporaire après des échecs. Les identifiants élève et ces comportements sont des éléments à préserver dans la reprise. Le traitement des résultats reste à examiner dans les fonctions de suivi pour préparer la migration.

## 8 décembre 2026 · Correctif DEV de l’ouverture des modules

Le [correctif Apps Script](../apps/admin-sheets/correctifs-dev/ouvrir-module-une-lecture.patch) s’applique au `Code.gs` correspondant à l’extrait transmis, dans une copie DEV. `doPost` transmet l’identité qu’il vient de vérifier à une fonction interne de rendu. L’appel direct à `ouvrirModule` vérifie toujours la session lui-même. La restriction de Veganes Leben aux élèves de seconde reste dans le rendu commun.

La comparaison locale avec le script de session transmis et un classeur fictif a vérifié le rendu des deux modules, le refus par classe, le refus d’un module inconnu, les sessions expirées ou déconnectées, le compte désactivé et l’invalidation après changement de PIN. Les réponses et l’appel direct ont été préservés. Une ouverture de module est passée de deux lectures complètes de l’onglet `Eleves` à une. Le fichier du correctif passe `git apply --check` dans le dossier contenant le `Code.gs` reconstitué. La vérification a été effectuée en local, avec les services Google simulés.

**Point de reprise.** Examiner les fonctions de suivi qui enregistrent les résultats des deux modules et préserver les identifiants historiques lors de la reprise.

## 8 décembre 2026 · Parcours Basisvokabeln avec le suivi existant

L’extrait `Suivi.gs` transmis pour la version 10 confirme que la ligne d’activité correspond au couple identifiant permanent de l’élève et identifiant d’activité. Le numéro de version de cette ligne empêche une mise à jour ancienne d’effacer un résultat plus récent.

Le [vérificateur du parcours](../tests/apps-script/verifier_parcours_basis.mjs) exécute `Code.gs`, `Security.gs` et `Suivi.gs` depuis les fichiers locaux. Il a réussi avec le `Code.gs` de la copie de test et les extraits transmis, en simulant les services Google et le rendu HTML. Connexion et ouverture de Basisvokabeln, enregistrement et relecture du score et de la durée, rejeu sans doublon, accès au seul suivi de l’élève et conservation du résultat après changement de prénom et reconnexion ont été vérifiés. Les sources Apps Script utilisées pour cet essai sont conservées hors du dépôt.

```sh
node tests/apps-script/verifier_parcours_basis.mjs /chemin/Code.gs /chemin/Security.gs /chemin/Suivi.gs
```

**Point de reprise.** Intégrer le fichier `Basisvokabeln.html` de la version 10 dans le parcours DEV pour vérifier le test hebdomadaire depuis l’interface élève. La migration des résultats réels et le suivi de Veganes Leben restent à vérifier séparément.

## 8 décembre 2026 · Aperçu DEV de l’interface Basisvokabeln

L’aperçu utilise l’accueil Firebase existant et le fichier `Basisvokabeln.html` transmis. Les deux pages et les sources Apps Script restent dans un dossier de travail privé. Le serveur DEV sert l’interface avec une API locale et le classeur fictif déjà employé par le test Apps Script. Le compte de l’aperçu est affiché sur l’accueil. Les résultats fictifs sont conservés en mémoire pendant l’exécution du serveur.

Avec Chromium à 390 × 844, le [test navigateur](../tests/apps-script/verifier_apercu_basis.py) a ouvert le module, consulté la liste de la semaine 1, terminé les 15 questions du test hebdomadaire et affiché l’accusé de réception. Après déconnexion et reconnexion dans un nouveau contexte navigateur, l’interface a retrouvé un premier essai à 93 % et un résultat final à 100 %. Le test des fonctions Apps Script sur données fictives passe également.

Pour reproduire l’aperçu, le dossier privé contient `Index.html`, `Basisvokabeln.html`, `manifest.webmanifest`, `sw.js`, `icon-192.png` et `icon-512.png`.

```sh
node tests/apps-script/apercu_basis.mjs /chemin/interface /chemin/Code.gs /chemin/Security.gs /chemin/Suivi.gs
python tests/apps-script/verifier_apercu_basis.py http://127.0.0.1:3000/
```

**Point de reprise.** Le premier parcours à l’écran est testable. Examiner `SuiviVeganesLeben.gs` et `VeganesLeben.html` pour étendre la vérification au second module. Les services Google, les résultats réels et la bascule restent à valider dans les étapes dédiées.

## 8 décembre 2026 · Première livraison par listes de vocabulaire

La propriétaire souhaite pouvoir proposer de nouvelles listes à ses classes avant la livraison complète. Dans l’aperçu privé, **Ajouter une liste** accepte le collage de deux colonnes depuis Sheets ou Excel, le titre et une ou plusieurs classes. Une prévisualisation précède la publication en DEV. Le catalogue des listes est enregistré dans le dossier de travail. Les élèves fictifs ouvrent les listes de leur classe depuis **Listes de ma classe**.

Le gabarit existant de Basisvokabeln rend les listes importées et réutilise notamment les cartes, les exercices, l’écriture et le test hebdomadaire. Les activités qui exigent des annotations propres au module ou plusieurs listes sont masquées pour cette première version. Chaque nouvelle liste dispose d’un suivi simulé isolé du suivi historique et des autres listes. Le catalogue persiste au redémarrage de l’aperçu, tandis que les résultats fictifs sont conservés en mémoire.

Le [test navigateur de l’import](../tests/apps-script/verifier_listes_dev.py) a collé et prévisualisé une liste de cinq entrées, l’a publiée pour la seconde, a vérifié son absence dans le catalogue Première 1 et a enregistré puis relu un test de la nouvelle liste. Le compteur de Basisvokabeln est resté inchangé. Le catalogue a été relu depuis le fichier. Le [parcours navigateur historique](../tests/apps-script/verifier_apercu_basis.py) a également passé le test hebdomadaire et la reconnexion.

## 8 décembre 2026 · Conservation de l’accès scolaire lors de la première livraison

La propriétaire confirme que les élèves doivent garder leur URL, le QR distribué, leur application installée, leurs PIN et leurs résultats. L’aperçu privé sert aux essais de l’enseignante. La première livraison aux élèves devra s’ajouter à leur accueil habituel après la connexion existante. Les nouvelles listes seront visibles uniquement pour les classes autorisées. Les deux modules historiques font partie de l’accès à préserver.

Le [test navigateur de l’import](../tests/apps-script/verifier_listes_dev.py) vérifie que l’entrée **Listes de ma classe** s’affiche dans l’accueil après la connexion du compte fictif autorisé, que le rechargement conserve sa session et que l’entrée disparaît à la déconnexion. Il vérifie également le filtrage par classe et la relecture du résultat de la nouvelle liste. Le parcours historique reste testable dans la même interface DEV.

**Point de reprise.** Préparer une première liste réelle dans l’atelier privé. Avant une publication aux élèves, vérifier la conservation du QR et de l’application installée, la reprise des comptes et des résultats, les droits enseignant et le retour arrière, puis présenter la bascule pour validation. L’ouverture aux classes se fera à l’adresse scolaire existante après cette validation.

## 9 décembre 2026 · Point d’arrêt et reprise

Le dernier commit de code vérifié sur GitHub est `93b431901a8556ff8d02fce9a75c52e87cad4fde`, sur `dev/e04-firestore-spark`. La branche `main` a été relevée à `5cbe1cd82928fe7fb8b18442e9f7376e119f8e85`. La sauvegarde clôt l’étape de documentation demandée et précède tout nouvel essai. [Matrice actualisée](MATRICE_SUIVI_45_SECTIONS.md)

| Révision | Résultat et preuve |
| --- | --- |
| `b0c8856` | Correctif Apps Script applicable à une copie de `Code.gs`. Une lecture d’`Eleves` au lieu de deux par ouverture, avec les mêmes contrôles de session et d’accès dans les tests simulés. [Correctif](../apps/admin-sheets/correctifs-dev/ouvrir-module-une-lecture.patch) |
| `35869f0` | Parcours Apps Script simulé avec enregistrement et relecture du score et de la durée, rejeu sans doublon et conservation par identifiant élève. [Vérificateur](../tests/apps-script/verifier_parcours_basis.mjs) |
| `9b65bd5` | Accueil et Basisvokabeln hérités raccordés à une API et un classeur fictifs. Chromium 390 × 844, 14/15 au premier essai et 15/15 au final, résultat retrouvé après reconnexion. [Test navigateur](../tests/apps-script/verifier_apercu_basis.py) |
| `13076f3` | Atelier de collage allemand–français, prévisualisation et publication DEV par classe. Catalogue relu depuis le fichier. Test d’une liste de cinq mots et relecture du résultat dans un suivi distinct. [Test import](../tests/apps-script/verifier_listes_dev.py) |
| `93b4319` | L’entrée **Listes de ma classe** s’affiche dans l’accueil habituel pour la classe autorisée. La même session fictive est reprise après rechargement. Le parcours historique reste testable. [Test d’accès](../tests/apps-script/verifier_listes_dev.py) |

### Reconstituer la copie DEV

Dans cet environnement, les ressources de l’aperçu sont dans `/workspace/work/basis-apercu`. Le sous-dossier privé `sources` contient les fichiers utilisés pour les simulations. `Code.gs` correspond à l’extrait transmis, reconstitué avec un identifiant de classeur fictif et le correctif DEV appliqué. `Security.gs` et `Suivi.gs` sont les extraits transmis. `Suivi.gs` et `Basisvokabeln.html` ont été fournis pour la version 10. Comparer les sources du déploiement complet avant une bascule réelle. Le dépôt GitHub public conserve le code DEV, le correctif et les vérificateurs avec des comptes d’exemple fictifs. Les fichiers sources privés et le catalogue de l’aperçu sont réservés au dossier de travail.

Le dossier d’interface contient `Index.html`, `Basisvokabeln.html`, `manifest.webmanifest`, `sw.js`, `icon-192.png` et `icon-512.png`. Si le dossier disparaît avec l’environnement, récupérer ces ressources auprès de la propriétaire ou du site public pour les fichiers publics, puis restaurer les sources Apps Script dans un espace privé. Les empreintes ci-dessous identifient les copies testées.

| Fichier | SHA-256 |
| --- | --- |
| `Index.html` | `bc9de3e04c23c0bf58f30319a92f10a1f4ceea3d251f21baf92b9cb376e67a2c` |
| `Basisvokabeln.html` | `99b7867ef18fd58f927eefe973115c9061262890dfbc1d8eef66dab24eee546d` |
| `sources/Code.gs` | `13906fea8396315ae3ca2fbf422d1c7119d69c9a6810d0ca9c02b0fda2ba0ded` |
| `sources/Security.gs` | `c0fc305f1e14fbc1cd9807f46758dd760faead47381f291135e2a818a0144138` |
| `sources/Suivi.gs` | `dbb0ba5eee74ea996bac05bb9122f1f571ff1371f1ad329b5d436db4e8602002` |

L’atelier répondait sur `/atelier`, au port 3000 de l’aperçu Cloud privé. Le catalogue était vide au relevé. Les nouvelles listes de l’atelier sont stockées dans `listes-dev.json` et les résultats fictifs restent en mémoire pendant l’exécution. La commande de redémarrage ci-dessous est consignée pour une reprise ultérieure. [Lanceur de l’aperçu](../tests/apps-script/apercu_basis.mjs)

```sh
DT_BASIS_APERCU=/workspace/work/basis-apercu
node tests/apps-script/apercu_basis.mjs "$DT_BASIS_APERCU" \
  "$DT_BASIS_APERCU/sources/Code.gs" "$DT_BASIS_APERCU/sources/Security.gs" \
  "$DT_BASIS_APERCU/sources/Suivi.gs"
```

### Première action à la reprise

Prendre la première liste de vocabulaire de l’enseignante, avec son titre et les classes concernées. L’importer dans `/atelier`, vérifier l’aperçu puis essayer une activité depuis **Listes de ma classe** avec le compte fictif approprié. Les fonctions manquantes pourront être ajoutées après une première livraison validée. Les vérifications restent dans l’aperçu privé tant que les autorisations et les conditions de bascule sont en attente.

Les élèves doivent conserver `https://dt-7k4m9x2q8v6n3r5w.web.app`, leur QR, leur PWA installée, leurs PIN, leurs identifiants, leurs résultats et les deux modules. Avant une ouverture à des élèves, il reste à vérifier les sources de Veganes Leben, l’accès enseignant, la reprise durable des résultats et des PIN, la sauvegarde et le retour arrière sur le site existant. Le moteur hérité normalise la casse, ce qui laisse le contrôle des majuscules à intégrer dans la V3. Les preuves E04 restent celles du prototype API hébergé. F02 reste partiel avec un p95 de correction de 1,21 s à 100 élèves fictifs en connexion réutilisée, face à la cible proposée sous 1 s. [Architecture](ARCHITECTURE_PHASE_1.md) · [Essai E04 et F02](ESSAI_FIRESTORE_DEV.md)

## 9 décembre 2026 · Candidat de déploiement pour l’atelier de listes

La propriétaire souhaite installer la capacité d’ajouter des listes, puis les publier elle-même. La première liste réelle ne conditionne plus le démarrage. Le candidat ajoute une fonction au site scolaire existant et réutilise sa connexion, son accueil et les activités de Basisvokabeln. Le choix de conserver l’architecture actuelle pour cette première livraison limite l’intégration à Apps Script, Sheets et à l’accueil Firebase. L’arbitrage d’architecture de la V3 complète reste ouvert.

Le préparateur assemble cinq fichiers à partir du `Code.gs` et de l’accueil à reprendre. L’atelier est réservé à l’identité Google configurée. Les listes et leur suivi utilisent deux onglets dédiés dans le même classeur. Les actions élèves vérifient l’accès par session et classe. Les fonctions historiques de connexion et de suivi restent utilisées par les modules déjà en place. [Procédure et fichiers](../apps/admin-sheets/listes/README.md)

Sur la copie locale, le [test Apps Script](../tests/apps-script/verifier_candidat_listes.mjs) a vérifié la publication par l’enseignante simulée, le refus sans cette identité, les droits par classe, le rejeu sans doublon et la relecture depuis le classeur simulé après redémarrage. Un essai Chromium du paquet assemblé a publié une liste de cinq mots, l’a ouverte depuis l’accueil existant, a enregistré puis relu un test de la nouvelle liste. Le suivi de Basisvokabeln est resté distinct.

**Point de reprise.** La validation sur le projet Google et le site Firebase de test demande une copie autorisée du classeur et des sources de déploiement, avec les modules historiques. Générer les fichiers depuis cette version exacte, vérifier l’identité Google active et les deux onglets avec des comptes fictifs, puis vérifier l’installation PWA, le QR, le suivi existant et le retour arrière avant de présenter la mise en service. Les services de production ont uniquement été consultés par leurs ressources publiques au cours de cette étape de développement.

## 9 décembre 2026 · Classeur d’essai pour la validation Google

La propriétaire indique que le classeur **REFONTE DEV** est postérieur au projet transmis et signale un doute sur sa fiabilité. Le déploiement Apps Script version 10 qu’elle a identifié reste la référence à vérifier pour la copie de test. Le nouveau classeur est préparé à partir du format de lecture d’`Eleves` dans le `Security.gs` transmis. Les deux comptes sont fictifs et permettent de vérifier la séparation par classe avec le même prénom. [Classeur d’essai](../apps/admin-sheets/listes/Deutsch-Training-classeur-essai-atelier.xlsx)

La réouverture du XLSX a confirmé l’onglet, ses cinq colonnes, les deux lignes et les PIN stockés comme textes avec leur zéro initial. L’import dans Google Sheets et le parcours sur les services Google restent à vérifier.

**Point de reprise.** Importer le XLSX dans un nouveau classeur de test et le relier à une copie autorisée du projet Apps Script après comparaison des sources avec la version 10. Vérifier les deux connexions, la publication par le compte enseignant, l’accès par classe et la persistance du score après reconnexion. La vérification se fait avec les comptes fictifs. [Procédure d’essai](../apps/admin-sheets/listes/README.md)

La lecture de la version 10 par l’API Apps Script a renvoyé un HTTP 401 en l’absence de session Google autorisée. L’éditeur dans le bureau partagé n’a pas pu être ouvert. Aucune copie Google n’a été créée. Reprendre dès que le compte propriétaire peut ouvrir une session de test ou fournir les sources exactes de la version 10 pour préparer la copie.

## 9 décembre 2026 · Réception et essai de Veganes Leben

Les deux fichiers fournis depuis l’historique de la version 10 sont conservés dans le dossier privé `/workspace/work/basis-apercu`. Le dépôt versionne le vérificateur et les empreintes des fichiers.

| Fichier relatif au dossier privé | SHA-256 |
| --- | --- |
| `VeganesLeben.html` | `62b33f662ee432bdeff2d856ccafd6e0741bb30709387ec90ef3b74fe5edd9ac` |
| `sources/SuiviVeganesLeben.gs` | `040cf418420285b0da1de827efe83434bca7c0635ea7b091ce5ae5265c6a376b` |

Le candidat charge le module et enregistre son suivi dans le classeur simulé avec le script transmis. Le vérificateur confirme l’ouverture pour une Seconde, le refus pour une Première, le masquage de l’onglet `Suivi_VeganesLeben`, le rejeu sans doublon et la relecture après reconnexion. Le résultat de la nouvelle liste continue d’être lu dans son suivi propre. Pour rejouer l’essai, passer `SuiviVeganesLeben.gs` et `VeganesLeben.html` après les quatre arguments d’origine. [Vérificateur du candidat](../tests/apps-script/verifier_candidat_listes.mjs)

Sur Chromium en 390 × 844, un compte fictif a ouvert Veganes Leben depuis l’accueil du candidat et terminé le test de la partie 1 avec un résultat de 17/17. Le résultat était visible dans un nouveau contexte de navigateur après reconnexion. Le serveur local émulait Apps Script et le classeur avec les fichiers transmis. Dans cet environnement, les scripts d’essai privés sont `/workspace/work/servir-candidat-veganes.mjs` et `/workspace/work/verifier-interface-veganes.py`.

**Point de reprise.** La validation dans Google reste à exécuter sur une copie de la version 10 avec le classeur fictif. Comparer les sources restantes au déploiement, puis reprendre la procédure de vérification de l’atelier, des modules historiques et de l’accès élève. [Procédure d’essai](../apps/admin-sheets/listes/README.md)

## 9 décembre 2026 · Assemblage privé pour l’essai Google

L’assemblage issu du préparateur et des extraits transmis regroupe les deux modules historiques, leur suivi, l’atelier, l’accueil et le classeur fictif. Dans cette session, le chemin du dossier est enregistré dans `/workspace/work/essai-google-v10-courant.txt`. Le `SHEET_ID` est fictif et le dossier d’hébergement attend l’`api.js` de la copie Google. Le lien de retour vers le site scolaire a été retiré du formulaire dans cet assemblage d’essai. Le vérificateur a terminé avec succès sur ces fichiers. La copie complète devra conserver les fichiers du projet d’origine, notamment `GestionPIN.gs`, `TableauDeBord.gs` et le manifeste.

**Point de reprise.** L’ouverture de l’éditeur via le bureau partagé a expiré. Sur une session Google autorisée, importer le classeur d’essai, raccorder la copie et ouvrir l’atelier depuis le déploiement de test Apps Script pour vérifier l’identité du compte enseignant et la première écriture dans Sheets. L’essai navigateur de l’accueil peut suivre une fois cette première écriture vérifiée. [Procédure d’essai](../apps/admin-sheets/listes/README.md)

La propriétaire a importé le classeur fictif et transmis son lien. L’identifiant a été renseigné dans le `Code.gs` de l’assemblage privé et le fichier obtenu passe le contrôle de syntaxe. Google a répondu HTTP 401 à la lecture hors session. Le contenu de l’onglet `Eleves` et les écritures restent à vérifier dans la session Google de la propriétaire. Prochaine action dans Google, ouvrir l’éditeur Apps Script depuis ce classeur de test et y installer le candidat pour la première vérification de l’atelier.

## 9 décembre 2026 · Projet Apps Script de test créé

La propriétaire confirme la création de **Deutsch-Training – TEST** dans Google Drive. Le préparateur produit un seul fichier `Code.gs` pour installer l’atelier dans ce projet vide. Il réutilise le formulaire, la prévisualisation et la publication du candidat. Le fichier configuré avec le classeur fictif est conservé dans l’assemblage privé et disponible via l’aperçu authentifié Code à copier.

En simulation, l’activation refuse une session Google sans adresse et un PIN importé sans son zéro. Après activation par le compte enseignant, l’aperçu laisse le catalogue vide et la publication ajoute la liste au classeur. La publication et la reprise de la configuration sont refusées à un autre compte. Le bouton de copie a été vérifié dans Chromium.

**Point de reprise.** Coller le fichier préparé dans **Deutsch-Training – TEST**, exécuter `dtActiverEssai` puis publier une liste fictive depuis le déploiement de test. La première écriture dans Google Sheets reste à vérifier. [Procédure d’essai](../apps/admin-sheets/listes/README.md)

Le premier collage manuel a déclenché une erreur de syntaxe à la ligne 1. La capture montre sept lignes de décalage entre le code collé et le fichier préparé, qui commence par `const SHEET_ID =`. La page de copie propose désormais **Afficher uniquement le code**. Le texte servi est identique au fichier vérifié localement. Reprendre à l’enregistrement de `Code.gs` dans le projet de test.

La propriétaire confirme que l’exécution de `dtActiverEssai` dans **Deutsch-Training – TEST** affiche **Atelier prêt** après autorisation Google. Cette fonction ne produit ce message qu’après lecture des deux profils fictifs dans Sheets, vérification des PIN avec leur zéro initial et configuration de l’identité Google active.

**Point de reprise.** Ouvrir l’URL `/dev` via **Déployer → Tester les déploiements** dans le projet de test. Prévisualiser puis publier la liste fictive **Au collège** pour **Seconde** et vérifier la ligne dans `DT_Listes_V3`. L’ouverture de l’atelier dans le déploiement de test et l’écriture réelle du catalogue restent à vérifier.

La propriétaire confirme la présence de `DT_Listes_V3` dans le classeur fictif après l’essai de publication depuis **Deutsch-Training – TEST**. L’activation de l’identité enseignante et la création du catalogue dans Google Sheets sont confirmées. La progression d’une nouvelle liste depuis un accueil élève raccordé à ce classeur reste à vérifier.

**Point de reprise.** Raccorder le candidat complet au projet et au classeur de test pour ouvrir la liste depuis l’accueil d’un compte fictif de Seconde. Confirmer l’absence de la liste en Première, effectuer un test et relire le résultat après reconnexion. Avant de préparer la bascule sur le site scolaire, comparer le `Code.gs` et les sources de connexion et de changement de PIN avec les fichiers exacts de la version 10 et disposer d’un instantané permettant le retour à cette version.

Les six ressources publiques du site Firebase actif ont été sauvegardées en lecture seule dans `/workspace/work/site-scolaire-sauvegarde.a4oELe`. L’accueil est identique à la base utilisée pour le candidat. Le fichier `api.js` appelle le déploiement Apps Script existant avec `credentials: 'omit'`. Pour l’essai sur le déploiement privé, l’accueil devra passer par une session Google autorisée. La sauvegarde des sources privées et de la configuration Google reste à compléter.

| Fichier public sauvegardé | SHA-256 |
| --- | --- |
| `index.html` | `bc9de3e04c23c0bf58f30319a92f10a1f4ceea3d251f21baf92b9cb376e67a2c` |
| `api.js` | `0c92a07e5db480a9a0ebb691883d8c6a3a80ce2f6accab22b6aabf0d3bb11e60` |
| `sw.js` | `9da213b83ec29bc5c40f7307ec7b694a60b49aaae068b79d9f08fa23e04dd5b3` |
| `manifest.webmanifest` | `32a2a3d2ad851bca000424b7bfa9531efe17a9b79eff0df4f9861aa08272821b` |
| `icon-192.png` | `91d9d1fec0b5d932d6097368dcb110d6d32793fd94ebf1ea3a68120ccf8e3e5a` |
| `icon-512.png` | `0c4d1f1c2ecaf86a402a116264df04cc721c9eb8028dfbf0cd48700ec7c74133` |

## 9 décembre 2026 · Assemblage du parcours élève dans le projet Google de test

La propriétaire a transmis `GestionPIN.gs` depuis la version 10. Le fichier est conservé dans le dossier privé des sources. Son SHA-256 est `baaa66ebb78b9c6421aec120bce1bc0b52b9b0a339f60bc77b77d60b5282f1e2`. Il contient la génération, la réinitialisation et le déblocage administratifs. Le changement de PIN par élève est fourni dans `Security.gs`.

Le nouvel assemblage peut être collé dans le même projet **Deutsch-Training – TEST**. Il réutilise le classeur, l’identité enseignante configurée, l’accueil Firebase et les deux modules historiques. Il fournit une passerelle `google.script.run` réservée au compte d’essai et un accès élève par `?eleve=1`. Le catalogue reste dans `DT_Listes_V3`. L’installation et le service worker du site scolaire seront vérifiés lors de l’essai Firebase.

En simulation, l’élève fictif de Seconde ouvre **Au collège**, termine le test sur Chromium mobile avec un score de 2/2 et retrouve le résultat après reconnexion. La Première ne voit pas la liste. Le vérificateur de serveur confirme la relecture du même score après changement de PIN, la conservation de l’autre PIN et les trois opérations administratives sur un profil fictif distinct. [Vérificateur](../tests/apps-script/verifier_parcours_google.mjs)

**Point de reprise.** Installer le `Code-test-parcours.gs` préparé dans **Deutsch-Training – TEST**, mettre à jour son déploiement privé et ouvrir `?eleve=1` avec Camille en Seconde. Vérifier la première écriture dans `DT_SuiviListes_V3` et le score après reconnexion. La vérification Google de ce parcours et la comparaison des sources exactes du déploiement scolaire restent à faire. [Procédure d’essai](../apps/admin-sheets/listes/README.md)

## 9 décembre 2026 · Ajustements après l’essai de l’accueil élève dans Google

L’essai de la propriétaire a affiché **Au collège** et son premier résultat. Elle a constaté l’acceptation d’une minuscule sur un nom allemand, le double menu des modules et l’entrée intermédiaire « Semaine 1 » sur une liste simple. Elle souhaite un accueil unique pour **Veganes Leben** puis les listes importées, un découpage réglable des listes longues et un affichage court des résultats.

Le candidat place les modules demandés sous **Listes de ma classe** et ouvre directement les mots d’une liste simple. L’atelier propose 20 mots par partie par défaut. L’aperçu nomme les parties **Teil 1**, **Teil 2**, etc. et permet d’ajouter un titre avant publication. Le stockage fractionne les contenus longs et conserve les publications existantes. Les scores sont relus par partie, avec la partie 1 comme valeur pour les anciennes lignes.

L’élève voit les compteurs de tests et ses pourcentages, sans temps affiché. Les nouveaux tests des listes importées enregistrent le détail par essai. Les résultats anciens gardent les pourcentages sauvegardés du premier essai et du résultat final. Les réponses allemandes qui omettent une majuscule attendue déclenchent un retour explicite. Le jeu de l’intrus se déclenche lorsqu’on peut proposer trois noms avec un même article et un quatrième avec un article différent.

Le vérificateur a publié 350 entrées sur plusieurs cellules et relu les résultats existants. Sur Chromium, l’atelier a publié trois parties nommées, **Au collège** s’est ouvert directement, une minuscule a été refusée et la correction au deuxième essai s’est affichée à 100 % après 50 % au premier. Le test a aussi confirmé le jeu de l’intrus, le score par partie après reconnexion et les trois Teil de **Veganes Leben**. [Vérificateur du serveur](../tests/apps-script/verifier_parcours_google.mjs)

**Point de reprise.** Le code actualisé pour le projet **Deutsch-Training – TEST** est dans l’assemblage référencé par `/workspace/work/essai-google-parties-courant.txt`. Le coller dans le projet de test et mettre à jour le déploiement privé existant. Rejouer au minimum une liste simple, une liste découpée et une réponse allemande sans la majuscule attendue. La validation Google des corrections reste à faire.

La propriétaire confirme dans Google TEST l’ouverture directe du vocabulaire d’**Au collège** et le refus de `das heft`. Le point de reprise est l’essai d’une liste fictive découpée, avec un titre personnalisé, depuis l’atelier jusqu’à l’accueil élève. La validation du site scolaire reste distincte.

## 9 décembre 2026 · Modification des listes publiées

La propriétaire indique que l’essai de liste dans Google TEST fonctionne et souhaite pouvoir modifier les mots après publication. L’atelier peut recharger une liste, prévisualiser son nouveau contenu puis enregistrer les modifications. Chaque enregistrement ajoute une révision du contenu au catalogue avec le même identifiant. Un changement de vocabulaire ou de découpage ouvre une nouvelle version de suivi. Un changement de titre, de titre de partie ou de classes garde la version de vocabulaire existante.

Les vérifications simulées confirment la modification dans l’atelier, le maintien d’une seule carte, la lecture du vocabulaire actualisé, le maintien des anciens résultats dans le classeur et un nouveau score séparé. Le serveur refuse l’enregistrement d’un formulaire enseignant devenu obsolète et le suivi d’une ancienne version ouverte côté élève. Une nouvelle ouverture charge la liste actualisée. [Vérificateur](../tests/apps-script/verifier_parcours_google.mjs)

**Point de reprise.** Le code de test actualisé est référencé dans `/workspace/work/essai-google-parties-courant.txt`. Mettre à jour le déploiement privé **Deutsch-Training – TEST** puis modifier un mot dans une liste fictive déjà publiée via **Modifier une liste**. Ouvrir la même carte côté élève et vérifier le mot modifié et le suivi de la nouvelle version. L’essai réel de cette édition reste à faire.

## 9 décembre 2026 · Préparation de la première mise en service sur le QR existant

La propriétaire souhaite mettre en service l’atelier d’ajout de listes pour les classes et livrer ensuite les autres fonctions du cahier des charges. La première livraison conserve le site du QR, le déploiement Apps Script existant, le classeur, les PIN et les deux modules historiques.

Le manifeste public confirme le projet Firebase du site scolaire. Les six fichiers publics sont identiques au relevé précédent, et `api.js` vise le même déploiement Apps Script. Le préparateur a assemblé les cinq fichiers à partir de cet accueil et de la référence locale de `Code.gs`. La vérification simulée du candidat est réussie. Le dossier privé est référencé dans `/workspace/work/premiere-livraison-qr-courante.txt`. Son `Code.gs` de référence utilise un identifiant fictif. La version installable en classe doit être assemblée depuis le `Code.gs` exact du projet scolaire.

Les demandes de lecture de la configuration du déploiement Apps Script et de l’historique Firebase Hosting ont toutes deux renvoyé HTTP 401. Le prochain pas est d’ouvrir les consoles des projets existants depuis les comptes autorisés pour relever les points de retour et préparer la version scolaire exacte. La publication sur l’adresse du QR est en attente. [Procédure de mise en service](../apps/admin-sheets/listes/README.md#mettre-en-service-latelier-sur-le-site-du-qr-scolaire)

La capture de la propriétaire confirme l’accès au tableau de bord Firebase **Deutsch-Training**, forfait **Spark**. La carte Hosting indique un déploiement le **6 décembre 2026 à 11 h 17**, heure affichée dans sa console. Cette date permet de repérer la version à conserver dans l’historique. La version active détaillée et la source complète de l’hébergement restent à relever avant publication.

La capture détaillée confirme la référence active **`1b696f`** du **6 décembre 2026 à 11 h 17** et le domaine `dt-7k4m9x2q8v6n3r5w.web.app`. Le point de retour Firebase est identifié. Le dossier ayant servi à publier l’hébergement complet reste à retrouver, ou son inventaire et sa configuration à relever depuis Firebase avec un accès autorisé.

L’archive `Deutsch-Training-Reprise.zip` contient des projets LAB et DEV. Deux sauvegardes de l’hébergement reproduisent exactement l’accueil, les icônes, le manifeste et le service worker du QR. Les trois sauvegardes contiennent le même `robots.txt` que le site actif. Leur `api.js` vise un autre déploiement Apps Script. Le code Apps Script de l’archive appartient au moteur DEV.

La réécriture observée publiquement est cohérente avec la configuration Hosting de l’archive. Les chemins `activites.js`, `navigation.js` et `404.html` retournent l’accueil du QR. Le dossier privé `hebergement-reconstitue`, sous le dossier de préparation déjà relevé, contient les sept ressources publiques vérifiées avec le remplacement de l’accueil et l’ajout de `listes-eleve.js`. Son `api.js` est identique à celui du site actif. L’inventaire et la configuration active de Hosting restent à confirmer par un accès autorisé.

**Point de reprise.** Récupérer `Code.gs` dans la version 10 de **Deutsch-Training – Entwicklung** et générer l’intégration depuis ce fichier exact. Le rétablissement de Firebase devra pointer vers `1b696f` et celui d’Apps Script vers la version en ligne relevée avant mise à jour. La publication sur l’adresse du QR est en attente.

La propriétaire a transmis `Code.gs` depuis la version 10. La copie privée de référence a pour SHA-256 `fb3368ecfef4358adb5b4e3c9310bd8b9788b7e8062286cdb895e5bf7df7c706`. L’option `--script-unique` du préparateur assemble l’atelier et son serveur dans un seul `Code.gs`. Ce candidat est conservé dans `version-scolaire` sous le dossier privé de préparation. L’identifiant du classeur et les huit actions historiques du routeur ont été comparés et sont identiques. Les tests simulés de l’accès, de l’ouverture des modules et du suivi passent. Les deux fichiers Firebase sont identiques à ceux de l’assemblage validé.

**Point de reprise.** Dans l’historique de **Deutsch-Training – Entwicklung**, comparer les autres fichiers de la version actuelle à ceux de la version 10 avec **Afficher les modifications en surbrillance**. Une nouvelle version Apps Script embarque l’ensemble des fichiers actuels de l’éditeur. Vérifier les écarts avant d’utiliser le candidat assemblé. La configuration active et la publication Firebase restent à confirmer dans le compte autorisé.

La propriétaire indique qu’aucun fichier n’est signalé en surbrillance dans cette comparaison. L’aperçu privé fournit maintenant le `Code.gs` scolaire assemblé, avec son identifiant de classeur d’origine. La copie servie est identique au candidat vérifié. Le prochain geste est d’enregistrer ce fichier dans l’éditeur de **Deutsch-Training – Entwicklung** pour préparer la version. Le déploiement Apps Script existant servira à la publication après configuration de `DT_EMAIL_ENSEIGNANT`. La version Firebase qui sert le QR attend toujours sa mise à jour.

La propriétaire confirme l’enregistrement du `Code.gs` dans le projet scolaire. La prochaine action dans Apps Script est d’ajouter la propriété de script `DT_EMAIL_ENSEIGNANT` avec le compte enseignant, puis de vérifier l’ouverture de l’atelier sur le brouillon.

La mise à jour Firebase peut reprendre la configuration et l’inventaire complet de la version existante à travers l’API Hosting. Le vérificateur simulé a confirmé la lecture de l’inventaire paginé, le remplacement des deux fichiers de l’accueil, la conservation de `api.js`, de `robots.txt` et des réglages, puis la publication explicite après finalisation. Le paquet qui contient l’outil et les deux ressources est conservé dans le dossier privé de préparation. L’inspection et la publication effectives restent à exécuter depuis le compte Firebase autorisé. [Procédure](../apps/admin-sheets/listes/README.md#déployer-laccueil-à-partir-de-la-version-déjà-hébergée)

## 9 décembre 2026 · Catalogue vide et retrait réversible

La capture confirme l’ouverture de l’atelier scolaire avec le compte enseignant. Le sélecteur était masqué dans l’atelier avec un catalogue vide. Les listes créées dans le projet TEST correspondent à son propre classeur. La propriétaire souhaite que l’atelier permette de retrouver les listes à modifier et de les supprimer de l’accueil.

Le sélecteur reste visible et indique lorsqu’aucune liste n’a été publiée. L’enseignante peut modifier une liste ou la retirer de l’accueil. Le retrait ajoute une révision du statut, conserve le vocabulaire et les scores, puis bloque l’ouverture élève. La remise en ligne rétablit la carte et les résultats. Les versions antérieures et les listes sans statut explicite restent lisibles. Les tests de serveur et l’essai Chromium simulé ont vérifié le catalogue vide, la modification, le retrait, la remise en ligne et la relecture du même score.

**Point de reprise.** Le fichier unique préparé dans `version-scolaire-retrait` est disponible via l’aperçu privé du code scolaire. Mettre à jour le brouillon **Deutsch-Training – Entwicklung** et vérifier le sélecteur dans `/dev?atelier=1`. Les fichiers Firebase étaient identiques avant et après cet ajustement. La publication réelle est en attente du contrôle de l’atelier et de l’accès Firebase autorisé.

La propriétaire confirme dans l’atelier scolaire le message **Modifications enregistrées** pour sa liste et le retrait de cette liste de l’accueil. Le paquet Firebase a été contrôlé. Il contient les deux fichiers de la version scolaire et l’outil d’hébergement testé. Il est disponible via l’aperçu privé.

La capture de la propriétaire confirme que le terminal Cloud Shell est ouvert sur le projet Firebase du site scolaire. La préparation peut partir du dépôt GitHub et de l’accueil en ligne, ce qui évite l’import du paquet dans l’éditeur Cloud Shell. L’option `--accueil-seul` reconstitue les deux fichiers Hosting à l’identique. La génération complète `--script-unique` produit aussi les mêmes fichiers que le candidat scolaire validé. Le vérificateur de l’API Hosting simulée passe.

**Point de reprise.** Dans Cloud Shell, récupérer la branche `dev/e04-firestore-spark` et l’accueil en ligne, puis préparer les fichiers avec `preparer.mjs --accueil-seul`. Lancer `hebergement-firebase.mjs preparer` sur le projet scolaire avec `1b696f` comme référence et relever l’identifiant `preparee`. L’atelier est validé sur le brouillon Apps Script. La préparation dans le compte Firebase autorisé et les publications Apps Script et Firebase restent à effectuer. [Procédure](../apps/admin-sheets/listes/README.md#déployer-laccueil-à-partir-de-la-version-déjà-hébergée)

La propriétaire s’est connectée à Google Cloud CLI et a exécuté la préparation. Firebase Hosting a renvoyé un HTTP 403 à la première lecture parce que le projet de quota n’était pas indiqué. L’outil ajoute désormais `x-goog-user-project` aux requêtes Hosting avec l’identifiant du projet scolaire. Le vérificateur de l’API simulée contrôle cet en-tête pour la lecture, la préparation, les envois et la publication. [Documentation Google](https://cloud.google.com/docs/authentication/rest)

**Point de reprise.** Actualiser le dépôt `code` dans le même terminal avec `git -C code pull --ff-only`. Les deux fichiers dans `candidat/hosting` sont prêts. Relancer la commande `preparer` et relever l’identifiant `preparee`. La première lecture ayant échoué, aucune version Firebase n’a été créée par cet essai.

La lecture Hosting depuis Cloud Shell réussit après mise à jour de l’outil. L’API renvoie `sites/dt-7k4m9x2q8v6n3r5w/versions/f227aa5e101b696f` pour le canal en ligne. La console affichait son suffixe `1b696f`. Le SHA-256 de l’accueil public est toujours `bc9de3e04c23c0bf58f30319a92f10a1f4ceea3d251f21baf92b9cb376e67a2c`, identique à la base utilisée pour générer les fichiers. Le vérificateur simulé couvre la préparation avec l’identifiant complet et l’arrêt en lecture avec le suffixe seul.

**Point de reprise.** Dans le même Cloud Shell et avec le même dossier `candidat/hosting`, relancer `preparer` avec l’identifiant complet `f227aa5e101b696f`. Relever la valeur `preparee` avant toute publication.

## 9 décembre 2026 · Version Firebase préparée et bascule du déploiement scolaire

Cloud Shell a confirmé la finalisation de `52ccdd599c381fbb` à partir de `f227aa5e101b696f`, avec `/index.html` et `/listes-eleve.js` comme seuls fichiers modifiés. Le SHA-256 de l’accueil public reste identique à celui de la base. Le script public `api.js` référence toujours le déploiement Apps Script qui se termine par `r65YXO_KfR_P`.

**Point de reprise.** Dans **Deutsch-Training – Entwicklung**, ouvrir **Déployer → Gérer les déploiements** et vérifier l’identifiant et la version du déploiement scolaire. La référence de départ relevée est la version 10. Choisir **Nouvelle version** dans l’éditeur de ce déploiement et conserver son adresse et ses paramètres d’accès. Relever le nouveau numéro, ouvrir `/exec?atelier=1` depuis le compte enseignant et contrôler l’accès aux modules via le QR. Après ces contrôles, activer `52ccdd599c381fbb` avec `publier` en passant `f227aa5e101b696f` comme base. Les points de retour sont la version Apps Script 10 et la version Firebase `f227aa5e101b696f`. [Procédure](../apps/admin-sheets/listes/README.md#mettre-en-service-latelier-sur-le-site-du-qr-scolaire)

La capture de **Gérer les déploiements** affiche la mise à jour réussie du déploiement scolaire `…r65YXO_KfR_P` en version **11**, le 9 décembre 2026 à 13 h 47 (heure de Paris). Après la mise à jour, les lectures publiques de `/exec` et de `/exec?atelier=1` ont renvoyé HTTP 200. La première affiche l’interface Deutsch-Training. La seconde affiche l’invitation à utiliser le compte Google autorisé pour un visiteur anonyme. L’accueil public Firebase renvoie encore l’empreinte de la version de départ.

**Point de reprise.** Vérifier l’ouverture de **Atelier de listes** sur `/exec?atelier=1` dans la session Google de la propriétaire. Si l’atelier s’ouvre, lancer `node code/apps/admin-sheets/listes/hebergement-firebase.mjs publier dt-7k4m9x2q8v6n3r5w f227aa5e101b696f 52ccdd599c381fbb` dans Cloud Shell. Vérifier ensuite les fichiers publics sur l’adresse du QR et le parcours élève avec un compte existant.

## 9 décembre 2026 · Modules historiques et suppression définitive dans l’atelier

La propriétaire souhaite retrouver **Basisvokabeln** et **Veganes Leben** dans l’atelier et pouvoir supprimer une liste importée définitivement. **Mes listes** présente les deux modules historiques avec leur vocabulaire et leurs parties d’origine en consultation, puis les listes importées. Pour une liste importée, le retrait réversible reste disponible et la suppression demande une confirmation avant d’effacer les cellules de toutes les révisions du catalogue. Le suivi existant reste dans `DT_SuiviListes_V3`.

Les tests serveur et Chromium simulés ont confirmé la consultation des deux modules, la modification et le retrait d’une liste, la remise en ligne avec son résultat, l’annulation de la confirmation et la suppression. Le test serveur couvre une révision obsolète, une suppression interrompue puis rejouée, le refus après suppression côté élève et la conservation des résultats. Les fichiers Hosting du candidat scolaire ont été comparés à ceux de la version déjà préparée et sont identiques.

**Point de reprise.** Le code complet pour **Deutsch-Training – TEST** est référencé par `/workspace/work/essai-google-parties-courant.txt`. Vérifier **Mes listes** et supprimer une liste fictive dans ce projet avant de reprendre dans le brouillon scolaire. Le dossier privé du candidat scolaire est référencé par `/workspace/work/atelier-modules-suppression-courant.txt`. La version Apps Script scolaire publiée est la 11. Firebase `52ccdd599c381fbb` est préparée à partir de `f227aa5e101b696f`. Le public servait encore l’accueil de départ lors du dernier contrôle.

La propriétaire confirme dans l’aperçu privé que les deux modules apparaissent dans **Mes listes** et qu’elle peut créer une nouvelle liste. Elle demande de pouvoir modifier, retirer et supprimer également **Basisvokabeln** et **Veganes Leben**. Leur contenu provient actuellement de leurs pages Apps Script, avec des règles d’exercice et des suivis propres à chaque module. Les listes importées passent par le catalogue `DT_Listes_V3`.

**Décision à valider.** Déterminer si les commandes doivent agir sur les modules actuellement utilisés par les élèves ou sur des copies administrables. Dans les deux cas, conserver les résultats déjà enregistrés. La vérification publique du QR renvoie toujours l’empreinte de la version de départ.

## 9 décembre 2026 · Gestion des modules utilisés par les élèves

La propriétaire confirme que l’atelier doit agir sur **Basisvokabeln** et **Veganes Leben** tels que les utilisent ses élèves. Dans **Mes listes**, elle peut éditer les titres et les mots par semaine ou par **Teil**. Les identifiants, les activités, les droits par classe et l’ordre des parties sont repris. Pour les mots qui restent présents, les exercices réutilisent leurs annotations et leurs groupes d’origine quand leurs éléments sont disponibles. Une modification du vocabulaire démarre une nouvelle progression. Les résultats existants restent dans leurs onglets de suivi. Un changement de titre, un retrait ou une remise en ligne conservent la version de vocabulaire en cours.

Une suppression confirmée ferme l’accès élève, efface les révisions de vocabulaire du catalogue et empêche le chargement automatique du module d’origine. Les deux vérificateurs serveur et le test Chromium avec un compte fictif ont vérifié les deux modules, l’affichage du mot ajouté côté élève, l’écriture des résultats dans le nouveau suivi, les accès par classe, le retrait, la remise en ligne et la suppression. Le test couvre aussi le refus d’une révision obsolète, une suppression interrompue, la reprise et la conservation des résultats historiques.

**Point de reprise.** Valider le parcours dans **Deutsch-Training – TEST** à partir de `Code-test-parcours.gs` dans le dossier privé référencé par `/workspace/work/essai-google-parties-courant.txt`. Le candidat scolaire est dans le dossier référencé par `/workspace/work/atelier-modules-administrables-courant.txt`. La version Apps Script publiée est la 11. Firebase sert toujours `f227aa5e101b696f`. La version préparée `52ccdd599c381fbb` précède la gestion des modules historiques. Générer une nouvelle version Firebase préparée à partir de la même base et des nouveaux fichiers `index.html` et `listes-eleve.js` avant la bascule coordonnée.

Depuis le Cloud Shell qui contient déjà le dossier `code` et l’accueil de départ `index.html`, actualiser le dépôt puis préparer les ressources avec la même base. Les empreintes SHA-256 attendues sont `4828e9496a37e8aabf84b34a089baa90cd6e2e65fff582170a013056cd1060d1` pour `index.html` et `335a47bc0eafcf8f2c59aed4588a562c278514e8f3ec51e6f30cad3849b54fbc` pour `listes-eleve.js`.

```sh
git -C code pull --ff-only &&
node code/apps/admin-sheets/listes/preparer.mjs --accueil-seul index.html candidat-gestion-modules &&
node code/apps/admin-sheets/listes/hebergement-firebase.mjs preparer dt-7k4m9x2q8v6n3r5w f227aa5e101b696f candidat-gestion-modules/hosting
```

## 9 décembre 2026 · Confirmations de retrait et de suppression dans l’aperçu

La propriétaire signale que **Retirer de l’accueil** et **Supprimer définitivement** restent sans effet. Chromium reproduit le problème dans un cadre sans `allow-modals`. Les deux appels à `window.confirm()` sont bloqués avant l’envoi de la commande. L’atelier demande désormais la confirmation dans une boîte de dialogue HTML. L’annulation, la touche Échap, le retrait, la remise en ligne et la suppression sont vérifiés dans ce cadre. [Test Chromium](../tests/apps-script/verifier_confirmations_atelier.py)

L’aperçu privé **Essayer la gestion des modules** sert l’atelier corrigé avec les listes de la session d’essai existante. Les assemblages Apps Script de test et scolaire ont été régénérés et vérifiés. Les deux ressources Firebase ont été comparées à celles du candidat précédent et leurs empreintes sont identiques.

**Point de reprise.** La propriétaire peut réessayer les deux confirmations dans l’aperçu privé, puis utiliser le code de test actualisé dans **Deutsch-Training – TEST**. La préparation Firebase et la mise en service scolaire restent à réaliser selon le point de reprise précédent.

La propriétaire confirme avoir enregistré le `Code.gs` actualisé dans **Deutsch-Training – TEST**. Prochain contrôle dans **Déployer → Tester les déploiements** avec l’adresse `/dev`. Sélectionner **Veganes Leben**, retirer le module de l’accueil d’essai, vérifier que le bouton **Remettre en ligne** apparaît et rétablir l’accès. La vérification Google de cette version reste à confirmer.

La propriétaire confirme le retrait et la remise en ligne de **Veganes Leben** dans Google TEST. L’empreinte publique de l’accueil du QR correspond toujours à la version de départ. Les deux ressources du candidat ont été relues et leurs empreintes sont celles documentées pour la gestion des modules historiques.

**Point de reprise.** Préparer une nouvelle version Firebase avec les ressources de la branche `dev/e04-firestore-spark` et la base complète `f227aa5e101b696f`. Relever la valeur `preparee`, puis installer le `Code.gs` scolaire dans **Deutsch-Training – Entwicklung**. Publier sur le même déploiement Apps Script et le même site Firebase après vérification de l’atelier scolaire.

## 9 décembre 2026 · Nouvelle version Firebase préparée pour les modules administrables

Cloud Shell confirme que la version `80dd1d6512bb8e90` a été finalisée à partir de `f227aa5e101b696f` avec les deux ressources `index.html` et `listes-eleve.js` du candidat. L’accueil du QR renvoie toujours le SHA-256 de la version de départ. Le candidat scolaire `Code.gs` est accessible depuis l’aperçu privé **Copier le code de l’atelier scolaire**. Son SHA-256 est `3ca98f6bbc7bf595504d13ed125398547aab36bce108111c39fcae6229e31d52`.

**Point de reprise.** Copier ce `Code.gs` dans **Deutsch-Training – Entwicklung**, enregistrer le brouillon puis ouvrir son URL `/dev?atelier=1` avec le compte enseignant. Mettre ensuite à jour le déploiement qui se termine par `r65YXO_KfR_P` en conservant ses réglages d’accès et son adresse. La version active de départ est la 11. Une fois l’atelier `/exec?atelier=1` vérifié, activer dans le même Cloud Shell `80dd1d6512bb8e90` avec `publier`, en passant `f227aa5e101b696f` comme référence. Vérifier l’adresse du QR et les deux modules côté élève.

La propriétaire confirme avoir enregistré le `Code.gs` scolaire dans **Deutsch-Training – Entwicklung**. Le contrôle du brouillon consiste à ouvrir `/dev?atelier=1`, sélectionner **Veganes Leben** et vérifier l’affichage des parties modifiables et des boutons de retrait et de suppression. Après ce contrôle, créer la nouvelle version sur le déploiement Apps Script existant. Firebase `80dd1d6512bb8e90` attend son activation.

La propriétaire indique la **version 12 du 9 décembre 2026 à 15 h 18**, heure de Paris, sur le déploiement scolaire Apps Script. Le script Firebase `api.js` référence toujours le déploiement qui se termine par `r65YXO_KfR_P`. Les lectures anonymes de `/exec` et `/exec?atelier=1` affichent respectivement l’accueil et la demande de compte Google autorisé. L’accueil public Firebase renvoie encore l’empreinte de `f227aa5e101b696f`. Le vérificateur de publication Hosting passe.

**Point de reprise.** Dans le Cloud Shell qui a préparé `80dd1d6512bb8e90`, exécuter `node code/apps/admin-sheets/listes/hebergement-firebase.mjs publier dt-7k4m9x2q8v6n3r5w f227aa5e101b696f 80dd1d6512bb8e90`. Vérifier ensuite les deux ressources publiques et ouvrir le parcours élève depuis le QR. Les versions de retour précédant cette bascule sont Apps Script 11 et Firebase `f227aa5e101b696f`.

## 9 décembre 2026 · Mise en ligne du nouvel accueil sur le QR scolaire

Cloud Shell confirme la publication de Firebase `80dd1d6512bb8e90` sur le canal en ligne du site d’origine, après `f227aa5e101b696f`. Le déploiement Apps Script associé est en version 12. Les réponses publiques de `/`, `/index.html` et `/listes-eleve.js` correspondent octet pour octet au candidat. Le script de connexion, le service worker, le manifeste PWA, les deux icônes et `robots.txt` sont identiques aux ressources sauvegardées avant la mise en ligne. L’alias Firebase sert aussi le nouveau script.

Le contrôle Chromium au format mobile affiche les champs prénom, classe et PIN, et charge le nouveau script sans erreur JavaScript. L’API Apps Script répond « Session expirée. » à la demande de catalogue sans session. Les vérifications HTTPS des ressources ont été faites avec le magasin de certificats système. Le contrôle de rendu Chromium a utilisé un contexte de test isolé pour le certificat du proxy de l’environnement.

**Point de reprise.** L’atelier scolaire est à l’adresse Apps Script `/exec?atelier=1` du déploiement `…r65YXO_KfR_P`. La propriétaire peut importer une liste depuis cet atelier. Le contrôle de la rubrique **Listes de ma classe**, de l’ouverture des deux modules et des résultats précédents avec un compte élève réel reste à effectuer sur l’adresse du QR. Les références de retour sont Firebase `f227aa5e101b696f` et Apps Script 11. [Accueil scolaire](https://dt-7k4m9x2q8v6n3r5w.web.app/)

La propriétaire confirme que la mise en service fonctionne. La base pour une prochaine reprise est le site du QR avec Firebase `80dd1d6512bb8e90`, Apps Script 12 et l’atelier `/exec?atelier=1`. Les fonctionnalités V3 et les vérifications détaillées encore à documenter figurent dans la matrice. [Matrice de suivi](MATRICE_SUIVI_45_SECTIONS.md)

La propriétaire confirme qu’un essai sur une nouvelle liste a généré des lignes dans `DT_SuiviListes_V3` du classeur scolaire. La colonne C contient la clé du profil `eleve:<ID>`. L’onglet `Eleves` associe l’ID en colonne A au prénom en colonne B. Pour faciliter la lecture, une colonne **Prénom** peut calculer cette correspondance à droite des colonnes de suivi existantes et s’appliquer aux lignes déjà présentes et futures.

## 9 décembre 2026 · Noms des listes et sous-listes dans le suivi

La propriétaire demande de voir les noms des listes et des sous-listes à la place des identifiants. Le candidat inscrit **Liste / sous-liste** en colonne Q ou après les colonnes existantes. Il enregistre le libellé avec le résultat et reprend les lignes anciennes à partir du catalogue et de leurs versions. La commande enseignant `afficherNomsListesSuivi` complète les titres existants et masque les colonnes A et B. Les identifiants, les scores et les cellules de la colonne **Prénom** sont conservés.

Les vérificateurs serveur ont confirmé la reprise d’une ligne antérieure à un renommage, l’affichage d’une sous-liste nommée et d’un **Teil** sans titre, la conservation du libellé après suppression de la liste, la reprise après un envoi rejoué et la préservation des colonnes de l’enseignante. Les ressources Firebase sont identiques, octet pour octet, à celles de la version déjà publiée.

**Point de reprise.** Le `Code.gs` scolaire est référencé par `/workspace/work/atelier-libelles-suivi-courant.txt`. Installer le code dans le brouillon de **Deutsch-Training – Entwicklung**. Exécuter `afficherNomsListesSuivi` dans l’éditeur avec le compte enseignant et contrôler le libellé de la liste dans `DT_SuiviListes_V3`. Mettre ensuite à jour le déploiement scolaire Apps Script existant pour enregistrer les titres des résultats futurs. La version Apps Script publiée est la 12 et la version Firebase reste `80dd1d6512bb8e90`.

L’exécution de `afficherNomsListesSuivi` dans le brouillon scolaire s’est arrêtée lors du contrôle de la ligne d’en-tête de `DT_SuiviListes_V3`, avant l’ajout de la colonne des titres. Les différences d’accents, de casse et d’espaces en bord de cellule sont maintenant acceptées dans le candidat. Une différence de structure indique les cellules attendues. Les tests simulés couvrent le refus d’un en-tête renommé sans toucher aux résultats et l’acceptation d’une variation de forme. Le candidat de diagnostic est référencé par `/workspace/work/atelier-diagnostic-suivi-courant.txt`. Identifier la différence réelle à partir de la ligne 1 de l’onglet scolaire avant toute correction du classeur.

**Réorganisation du suivi reportée.** La propriétaire confirme avoir modifié des colonnes et souhaite traiter une autre priorité avant de réorganiser Google Sheets. Lors de la reprise du suivi, partir des colonnes présentes et du candidat de diagnostic. Les références en service sont Apps Script 12 et Firebase `80dd1d6512bb8e90`.

## 9 décembre 2026 · Édition par sous-liste des listes importées

La propriétaire indique que sa liste de verbes forts se découpe à l’import, puis se recharge comme un seul bloc. Le candidat rouvre les listes découpées avec un titre et un champ de vocabulaire par **Teil**. La commande **Déplacer les lignes** transfère le mot de la ligne active ou les lignes sélectionnées vers le Teil choisi. L’atelier garde la possibilité de redécouper automatiquement une liste. Il enregistre les tailles de chaque partie quand une répartition personnalisée est utilisée. Le catalogue garde le même identifiant et associe les anciens résultats à leur version de vocabulaire.

Les tests serveur et Chromium mobile ont vérifié l’import, la reprise des titres, la modification et le déplacement de mots, la réouverture et l’affichage du Teil actualisé côté élève. Le candidat pour Apps Script a été assemblé à partir du code `526eb22`, base de la version 12 publiée, en appliquant les changements de `d619a45` dans `apps/admin-sheets/listes`. Il exclut les changements de suivi reportés dans `d774cdb` et `512aeed`. Les ressources Firebase produites sont identiques à celles du site actuel.

**Point de reprise.** Valider l’édition des sous-listes dans **Deutsch-Training – TEST** à partir de `Code-test-parcours.gs`, référencé par `/workspace/work/essai-google-parties-courant.txt`. Le candidat isolé pour **Deutsch-Training – Entwicklung** est référencé par `/workspace/work/atelier-edition-sous-listes-courant.txt`. La mise en service de cette correction passe par le déploiement Apps Script existant. La version publique de départ est Apps Script 12 avec Firebase `80dd1d6512bb8e90`.

La propriétaire valide le comportement présenté dans l’aperçu. Le candidat scolaire isolé est prêt à être copié dans **Deutsch-Training – Entwicklung**. Son `Code.gs` a pour SHA-256 `1d1bb9be34a44ff269c0bfed123c2de2cfcc6b1ff7f07e481e578feb4df69081`. Le contrôle du brouillon `/dev?atelier=1` consiste à sélectionner la liste de verbes forts déjà importée et à vérifier que ses Teil s’ouvrent séparément. Après ce contrôle, créer une nouvelle version sur le déploiement Apps Script qui se termine par `r65YXO_KfR_P`. La réorganisation du suivi reste reportée.

La propriétaire confirme la mise en service de la **version 13 du 9 décembre 2026 à 16 h 47**, heure de Paris. Les lectures publiques de `/exec` et de `/exec?atelier=1` affichent l’accueil et la demande de compte Google autorisé. Le site du QR sert les mêmes `index.html` et `listes-eleve.js` que le candidat et son `api.js` référence le déploiement scolaire existant. Firebase reste en version `80dd1d6512bb8e90`. Le contrôle authentifié de l’édition des verbes forts sur `/exec?atelier=1` reste à consigner séparément de la validation de l’aperçu.

**Point de reprise.** La version scolaire Apps Script 13 permet d’éditer les titres et les mots par Teil et de déplacer des lignes entre les sous-listes. Le code source de cette correction est dans `d619a45`. La référence de retour Apps Script est la version 12. Lors de la reprise du suivi, partir des en-têtes réels de `DT_SuiviListes_V3` et du diagnostic décrit plus haut. La réorganisation du suivi reste reportée. [Atelier scolaire](https://script.google.com/macros/s/AKfycbwZ-Xm6IhRr543EzLkH2O40Wol49wX9vsw32--4VjxBWenOsE2XarQvr65YXO_KfR_P/exec?atelier=1)

## 9 décembre 2026 · Révision cumulative, test final et réponse orale

La propriétaire signale l’absence de résultats dans le classeur scolaire. Dans le classeur simulé, renommer l’en-tête **ID liste** bloque aussi l’enregistrement d’un résultat élève. Le contrôle de la ligne 1 de `DT_SuiviListes_V3` reste à faire sur le classeur scolaire. La réorganisation des colonnes est reportée.

Chaque liste importée découpée affiche **Révision cumulative** et **Test final** sous les cartes des Teil et dans leurs menus. La révision permet de sélectionner des Teil entiers ou des mots précis. Elle ouvre la sélection sur tous les mots depuis la vue d’ensemble et sur le Teil actif depuis son menu. Le test final porte sur tous les mots de la liste, avec une tentative par question et la possibilité de refaire le test complet. L’écran élève des listes importées conserve l’envoi automatique des résultats et retire ses messages et boutons de transmission.

Les questions avec saisie écrite proposent **Dire la réponse** sur les navigateurs compatibles. La langue du micro suit celle de la réponse. L’élève peut relire la transcription avant de valider. La correction traite les majuscules à l’écrit et accepte la casse du texte dicté. L’app envoie les résultats selon le flux existant et traite la transcription uniquement dans la page.

Les vérificateurs serveur confirment deux résultats distincts après deux tests finaux terminés, la séparation entre révision et tests et le blocage de l’écriture quand un en-tête change. Chromium mobile a vérifié la sélection d’un Teil et d’un mot, le test sur tous les mots depuis les deux menus, le rejeu, la saisie vocale simulée, le refus simulé du micro et la poursuite du test en cas de panne du suivi. L’essai du service de reconnaissance avec un vrai micro reste à faire.

**Point de reprise.** Le candidat isolé, référencé par `/workspace/work/atelier-cumulatif-courant.txt`, est construit sur la version scolaire 13. Le SHA-256 de son `scolaire/apps-script/Code.gs` est `3295f95163239e24c025e8eb25de9ff7976d0ca9287c1fb89ec0895165004a81`. Les fichiers Firebase générés sont identiques à ceux de la version `80dd1d6512bb8e90`. Essayer **Verbes forts – essai**, confirmer le micro dans le navigateur enseignant, puis utiliser le déploiement Apps Script existant pour la mise en service. Les références en production à ce point sont Apps Script 13 et Firebase `80dd1d6512bb8e90`. [Aperçu élève](https://d104ad8806c08191b3cfe6988d981d2f--3000--preview.chatgpt.site/essayer-revision-cumulative)

La propriétaire signale qu’elle ne voit pas les verbes forts en Seconde. Le catalogue du compte fictif contient bien **Verbes forts – essai** avec trois Teil. L’aperçu propose désormais un lien direct qui ouvre cette liste fictive de Seconde sans saisie de PIN. L’ouverture et les accès à la révision et au test final ont été vérifiés en Chromium mobile. [Ouvrir directement la liste d’essai](https://d104ad8806c08191b3cfe6988d981d2f--3000--preview.chatgpt.site/verbes-forts-essai)

## 9 décembre 2026 · Test final dans les listes importées et accès au micro

Dans les listes importées existantes et futures, **Test final** est le seul test proposé. La commande porte sur l’ensemble de la liste et affiche **Tu peux faire ce test plusieurs fois** à l’intérieur du bouton dans chaque Teil, dans la vue d’ensemble et lors du rejeu. Une liste d’une seule partie ouvre directement ses mots et propose aussi ce test. La révision se nomme **Révision : mélanger les mots de plusieurs listes**. Les compteurs des listes importées reflètent les tests finaux terminés. Les tests finaux de Basisvokabeln et Veganes Leben affichent la même mention dans leur bouton et gardent leurs conditions d’accès habituelles.

La propriétaire signale un message de micro indisponible. Dans Chromium, la capture d’une piste audio autorisée fonctionnait, tandis que le démarrage implicite de la dictée renvoyait `audio-capture`. Le candidat passe la piste au service de reconnaissance sur les navigateurs compatibles et la libère à la fin de l’écoute. Il distingue le refus d’autorisation, l’absence d’audio et la panne du service. Le navigateur propose l’installation de la dictée hors connexion quand son modèle de langue est disponible au téléchargement.

Le navigateur a vérifié la capture native sur une source audio de test, la libération de la piste, le refus simulé et la reconnaissance locale simulée. La transcription native dépend encore du service du navigateur ou de la disponibilité de son modèle local. Les vérificateurs serveur et Chromium mobile ont vérifié le test final, sa mention, le rejeu, la disparition du test hebdomadaire dans les listes importées et l’ouverture d’une nouvelle liste d’une seule partie.

**Point de reprise.** Les trois changements ont été réunis dans le candidat scolaire référencé par `/workspace/work/atelier-tests-finaux-courant.txt`. Son `Code.gs` a pour SHA-256 `ae2b0e8315236cf5027d06f5625d625736fc62f9b65e98f27a11fc238bfe62e7`. Il est construit sur Apps Script 13 et ses ressources Firebase correspondent à `80dd1d6512bb8e90`. Vérifier le micro de l’appareil de l’enseignante dans l’aperçu. La mise en service passe ensuite par le déploiement Apps Script existant. Le suivi Sheets reste à traiter. [Aperçu élève actualisé](https://d104ad8806c08191b3cfe6988d981d2f--3000--preview.chatgpt.site/verbes-forts-essai)

Le bouton **Dire ou écrire en allemand** est désormais commun aux listes déjà publiées, aux futures listes importées, à Basisvokabeln et à Veganes Leben. Les deux modules historiques utilisent aussi la dictée dans cet exercice. Les vérifications serveur et Chromium mobile couvrent le libellé et le démarrage de la dictée simulée dans les trois parcours.

**Point de reprise actualisé.** Utiliser le candidat référencé par `/workspace/work/atelier-dire-ecrire-courant.txt` pour le prochain déploiement Apps Script. Le SHA-256 du `Code.gs` est `390370e27c592e2309d301cc72e0fbf54e4b339aca26109b5cbdc4db04dea98b`. La référence de production est toujours Apps Script 13 avec Firebase `80dd1d6512bb8e90`. [Aperçu élève](https://d104ad8806c08191b3cfe6988d981d2f--3000--preview.chatgpt.site/verbes-forts-essai)

## 9 décembre 2026 · Mot suivant immédiat et retour aux listes

Le site public du QR utilise le même accueil que l’application installée. Cet accueil attendait la sauvegarde du module et effaçait les cartes pendant un nouveau chargement du catalogue. Le retour montre maintenant les cartes déjà présentes à leur position sur la page. Le module masqué termine sa sauvegarde pendant que l’élève peut ouvrir une autre liste. La session et le catalogue sont vérifiés en arrière-plan. Une session expirée renvoie à la connexion.

Dans les exercices et les tests, une bonne réponse ouvre immédiatement le mot suivant ou le résultat final. La correction d’une réponse fausse garde son délai. Une validation vide au clavier est ignorée pour éviter de compter un **Entrée** résiduel sur le mot suivant. Le changement s’applique aussi aux deux modules historiques.

Les vérificateurs serveur Apps Script et Firebase ont réussi. `tests/apps-script/verifier_retour_accueil.py` a réussi sur l’accueil du candidat dans un onglet Chromium puis dans l’application installée en mode autonome. Le scénario bloque artificiellement la sauvegarde, la vérification de session et le catalogue. Il confirme l’avance synchrone après une réponse correcte, la position du catalogue au retour, la réouverture d’un module avant la fin de la sauvegarde, puis la réception de cette sauvegarde et le retour à la connexion en cas de session expirée. L’accès direct à l’aperçu partagé a aussi été vérifié sur le serveur local avec la liste fictive.

**Point de reprise.** Le candidat complet figure dans le dossier référencé par `/workspace/work/atelier-retour-rapide-courant.txt`. Son `Code.gs` a pour SHA-256 `014f56bd4d01421fbdea8df6b302a48d111c79eb51a79aa2aac52f9ac3fca9f2`. Préparer une nouvelle version Firebase à partir de `80dd1d6512bb8e90` avec `scolaire/hosting`, puis mettre en service la version Apps Script préparée sur le déploiement scolaire existant et activer la version Hosting. Le site du QR utilise à ce point Apps Script 13 et Firebase `80dd1d6512bb8e90`. [Aperçu de l’accueil](https://d104ad8806c08191b3cfe6988d981d2f--3000--preview.chatgpt.site/essayer-retour-accueil)

## 9 décembre 2026 · Publication du nouvel accueil sur le QR

La propriétaire confirme dans Cloud Shell l’activation de la version Firebase `1e1af36743204e07` sur le site scolaire, après `80dd1d6512bb8e90`. Les lectures publiques de `/`, `/index.html` et `/listes-eleve.js` correspondent octet pour octet au candidat de `c9b8b9c`. L’adresse Apps Script du script public `api.js` pointe vers le même déploiement scolaire et sa route atelier renvoie la demande de compte Google autorisé.

**Point de reprise.** Firebase `1e1af36743204e07` est en ligne sur l’adresse du QR. La version 13 est le dernier numéro Apps Script confirmé. Relever le numéro affiché dans **Gérer les déploiements** pour attester la mise à jour Apps Script et vérifier les nouveaux exercices avec une session élève autorisée. La référence Firebase de retour est `80dd1d6512bb8e90`. La correction des colonnes du suivi Sheets reste reportée. [Site du QR](https://dt-7k4m9x2q8v6n3r5w.web.app/)

La propriétaire relève **Apps Script 13 du 9 décembre 2026 à 16 h 47**, heure de Paris, après la publication Firebase. Il reste à enregistrer le `Code.gs` vérifié dans **Deutsch-Training – Entwicklung** et à choisir **Nouvelle version** sur le déploiement scolaire existant `…r65YXO_KfR_P`. Les ressources Firebase attendues sont déjà en ligne. [Copier le code Apps Script](https://d104ad8806c08191b3cfe6988d981d2f--3000--preview.chatgpt.site/mise-en-ligne-scolaire)

La propriétaire confirme ensuite **Apps Script 14 du 9 décembre 2026 à 18 h 33**, heure de Paris. Les contrôles publics après cette mise à jour confirment les fichiers Firebase du candidat, l’adresse Apps Script du QR et la demande de compte Google autorisé pour l’atelier.

**Point de reprise actuel.** Le QR scolaire utilise Apps Script **14** et Firebase **`1e1af36743204e07`**. Les références de retour sont Apps Script **13** et Firebase **`80dd1d6512bb8e90`**. Les tests fonctionnels du candidat couvrent le retour direct au catalogue, l’avance immédiate après une bonne réponse, la révision par sélection de mots, le test final rejouable et la dictée simulée. L’essai des exercices avec une session élève réelle et un micro reste à consigner. La réorganisation des colonnes du suivi Sheets reste reportée. [Site du QR](https://dt-7k4m9x2q8v6n3r5w.web.app/)

## 9 décembre 2026 · Ajout de Prépa 1 et Prépa 2

La propriétaire demande l’ajout de **Prépa 1** et **Prépa 2** avec la présentation actuelle. La liste commune des classes alimente le sélecteur de connexion, l’atelier et la validation serveur. `Security.gs` et le catalogue reconnaissent également les classes `CPGE 1` et `CPGE 2` du modèle de classeur. La vérification des PIN et le filtrage par classe suivent le parcours existant.

Les tests serveur et Chromium mobile vérifient la publication d’une liste pour une seule Prépa, la connexion des deux classes, le refus d’ouverture pour l’autre classe et l’ouverture de la liste d’exercice. L’accueil assemblé diffère du précédent uniquement par ses deux nouvelles options et `listes-eleve.js` est identique. Les aperçus et la copie des fichiers de mise en service ont aussi été vérifiés.

**Point de reprise.** Le candidat isolé est référencé dans `/workspace/work/atelier-prepas-courant.txt`. Mettre à jour ensemble `Code.gs` et `Security.gs` sur le déploiement Apps Script existant, puis publier l’accueil Firebase à partir de `1e1af36743204e07`. Les références scolaires actives à ce point sont Apps Script **14** et Firebase **`1e1af36743204e07`**. [Aperçu élève](https://d104ad8806c08191b3cfe6988d981d2f--3000--preview.chatgpt.site/essayer-prepas) · [Page de mise en ligne](https://d104ad8806c08191b3cfe6988d981d2f--3000--preview.chatgpt.site/mise-en-ligne-prepas)

La propriétaire réserve **Basisvokabeln** aux classes hors Prépa. Le catalogue et les ouvertures Apps Script appliquent cette règle aux deux Prépas, y compris avec les libellés `CPGE 1` et `CPGE 2`, avant et après édition du module. Le navigateur a vérifié la présence des listes de chaque Prépa, l’absence du module même si le catalogue est indisponible et son maintien pour Première 1. La liste fictive **Abréviations Prépa 1** a été retirée de l’aperçu.

**Point de reprise actualisé.** Le candidat à publier est référencé dans `/workspace/work/atelier-prepas-sans-basis-courant.txt`. Son `Code.gs` a pour SHA-256 `8428a32a74ef679777e0c11210b09d82ac6f375d2f3b201027b16f34545903c1`. La page de mise en ligne contient les deux fichiers Apps Script et l’archive Firebase correspondants. [Aperçu Prépas](https://d104ad8806c08191b3cfe6988d981d2f--3000--preview.chatgpt.site/essayer-prepas) · [Page de mise en ligne](https://d104ad8806c08191b3cfe6988d981d2f--3000--preview.chatgpt.site/mise-en-ligne-prepas)

## 9 décembre 2026 · Publication de l’accueil Prépas sur le QR

Cloud Shell confirme la publication de Firebase `0e2eeda198a47c67` depuis `1e1af36743204e07`. Les fichiers publics `/`, `/index.html` et `/listes-eleve.js` correspondent au candidat d’`ac2dee5`. Le sélecteur public contient les sept classes, dont **Prépa 1** et **Prépa 2**. Le script public `api.js` cible le déploiement Apps Script scolaire existant `…r65YXO_KfR_P`. La propriétaire a renseigné les profils des Prépas dans l’onglet `Eleves`. [Site du QR](https://dt-7k4m9x2q8v6n3r5w.web.app/)

**Point de reprise actuel.** Firebase `0e2eeda198a47c67` est en ligne et la référence Firebase de retour est `1e1af36743204e07`. Le dernier numéro Apps Script confirmé est **14**, avant la mise à jour des Prépas. Relever le numéro actif dans **Gérer les déploiements**, puis valider la connexion avec les comptes Test des deux Prépas, l’absence de **Basisvokabeln** et l’affectation des listes dans l’atelier scolaire. Si le déploiement Apps Script est toujours en version 14, publier ensemble `Code.gs` et `Security.gs` du candidat sur ce même déploiement. La réorganisation des colonnes du suivi Sheets reste reportée. [Fichiers Apps Script du candidat](https://d104ad8806c08191b3cfe6988d981d2f--3000--preview.chatgpt.site/mise-en-ligne-prepas)

La propriétaire voit encore cinq classes à la connexion. Les deux Prépas sont sélectionnables dans Chromium mobile sur les deux domaines publics. Firebase sert la page avec une durée de cache de 3 600 secondes. Un test local avec les fichiers HTML avant et après publication, le service worker public et la même durée de cache reproduit les cinq classes dans un profil qui avait déjà chargé l’ancienne page. L’adresse avec le numéro de version ouvre les sept classes dans ce même profil. Elle a aussi été vérifiée sur le site public. Le contrôle dans le navigateur de la propriétaire reste à confirmer. [Connexion actualisée](https://dt-7k4m9x2q8v6n3r5w.web.app/?v=0e2eeda198a47c67)

## 9 décembre 2026 · Menus de listes dans les onglets de classe

La propriétaire indique que **Verbes forts** manque dans le menu B1 des Premières et des Terminales. Chaque menu doit suivre les affectations de son propre groupe. Une formule Sheets prépare la vue **Listes** et ses sept plages de validation à partir de `DT_Listes_V3`. Le traitement a été vérifié sur un catalogue simulé pour une publication, une réaffectation, une liste longue et un retrait. Le classeur scolaire exige une session Google autorisée.

**Point de reprise.** Installer la formule dans un onglet vide du classeur, vérifier **Verbes forts** dans les colonnes des classes concernées, puis brancher et tester les règles B1 existantes. Vérifier ensuite que la sélection alimente bien les résultats des listes dans chaque onglet. La procédure utilise uniquement les fonctionnalités de Google Sheets. [Menu B1 par classe](MENUS_LISTES_SHEETS.md)

Le premier collage dans le classeur affiche les en-têtes puis `#NAME?` avec le message « fonction inconnue ». La page de copie propose une formule avec les noms de fonctions en anglais et les points-virgules reconnus par le classeur. Une variante française reste disponible. Les deux variantes utilisent une comparaison pour le tri décroissant et une valeur de repli explicite pour les recherches. Remplacer la formule en A1 et attendre l’affichage des titres avant de régler B1. [Formules de la vue Listes](MENUS_LISTES_SHEETS.md)

La propriétaire confirme que la formule collée depuis la conversation affiche **Verbes forts** dans **Listes**, puis que **Première 1** propose cette liste dans son menu **B1** après avoir relié la validation à `Listes!F2:F`.

**Point de reprise actuel.** Relier les six autres menus B1 aux plages de la vue **Listes** indiquées dans la procédure. Contrôler ensuite les scores et les durées que chaque onglet de classe affiche après sélection. [Plages B1 par classe](MENUS_LISTES_SHEETS.md#régler-les-menus)

## 10 décembre 2026 · Affichage du suivi par liste dans les classes

En sélectionnant **Verbes forts** en B1, la propriétaire voit revenir **Basisvokabeln** et ses dix semaines. Elle demande l’affichage immédiat de la liste et de ses sous-listes, le cumul des temps d’entraînement, le dernier test en pourcentage, des colonnes plus étroites et des lignes blanc crème.

Le candidat lit le catalogue et les durées et scores des suivis historiques et V3. Les en-têtes du suivi V3 sont reconnus indépendamment de la position de leurs colonnes, avec préservation des cellules de l’enseignante. Les vérificateurs serveur ont réussi dans la simulation. La sélection est préservée lorsque le tableau change de largeur. Les fichiers Hosting produits demeurent identiques à ceux de la version Prépas.

**Point de reprise actuel.** Récupérer le `TableauDeBord.gs` actif, raccorder son changement de B1 et son actualisation au tableau d’essai, puis tester le choix de **Verbes forts** et les nouvelles écritures dans une copie Google Sheets. Le candidat a été testé en DEV. Le classeur scolaire utilise encore son tableau de bord existant. [Règles, vérifications et intégration](SUIVI_CLASSES_SHEETS.md)

La propriétaire fournit `TableauDeBord.gs`. La réinitialisation vient de son catalogue fixe et de `ecrireClasse_`, qui réinstallait le menu historique puis remplaçait un choix absent de ce catalogue. Les deux déclencheurs appellent maintenant la même vue par classe, avec un menu relié au catalogue de l’atelier. L’actualisation de cinq minutes conserve le choix. L’emprise du tableau historique commence en ligne 3. La migration a été vérifiée sans écraser une cellule occupée hors tableau.

**Point de reprise actualisé.** Le candidat complet, référencé dans `/workspace/work/tableaux-classes-integres-courant.txt`, contient `Code.gs` et `TableauDeBord.gs` pour l’intégration. Les vérificateurs du parcours Google et du candidat scolaire ont réussi. La page d’essai donne un fichier unique pour **Deutsch-Training – TEST**, ciblé sur son classeur d’essai existant. La fonction `activerSuiviClassesEssai` vérifie le compte enseignant avant d’installer les déclencheurs dans ce projet. Tester le changement B1 et un nouvel enregistrement côté élève dans Google Sheets avant de mettre en service les deux fichiers sur le projet existant. Le candidat conserve les noms des déclencheurs et le même hébergement Firebase. [Copier le code de test](https://d104ad8806c08191b3cfe6988d981d2f--3000--preview.chatgpt.site/suivi-des-classes) · [Règles et vérifications](SUIVI_CLASSES_SHEETS.md)

Le premier lancement dans **Deutsch-Training – TEST** a mis à jour le tableau puis s’est arrêté faute d’autorisation pour `ScriptApp.getProjectTriggers`. Le manifeste de test déclare les portées Google Sheets, identité et gestion des déclencheurs. La propriétaire confirme ensuite l’essai sur son classeur TEST après la création de **Verbes forts – essai** pour **Première 1** avec deux mots par Teil. Le menu B1 sélectionne la liste et affiche ses deux Teil.

**Point de reprise actuel.** Vérifier qu’un test final terminé dans **Verbes forts – essai** fait remonter un pourcentage dans **Dernier test** de Première 1. Le calcul du score le plus récent est déjà vérifié en simulation. La mise en service scolaire reste à effectuer après le contrôle Google Sheets. [Détails de l’essai](SUIVI_CLASSES_SHEETS.md)

La propriétaire confirme avoir terminé le test final dans l’espace élève TEST. Elle ne voit ni score ni temps dans le tableau de classe. Le parcours Chromium local a rejoué le même script de test avec le même vocabulaire fictif. Le test terminé a été écrit dans le suivi simulé et relu à 100 %. Un exercice suivi d’un retour à l’accueil a été relu avec deux secondes d’entraînement. Le calcul additionne les durées des activités d’entraînement, hors tests.

**Point de reprise actualisé.** Dans le classeur Google TEST, relever la présence et le statut de la ligne récente **Test final** dans `DT_SuiviListes_V3`. Si elle est terminée, vérifier la sélection B1 et l’exécution du déclencheur du tableau. Si elle est absente ou incomplète, consulter l’exécution de `dtTransportEssai` qui devait enregistrer le résultat. La mise en service scolaire reste à valider.

La capture du journal Google Sheets TEST confirme un **Test final** terminé de la Première 1 à **3/4 (75 %)**, avec **21 secondes** de test. Une ligne **Nouvel essai** du même profil et de la même liste contient **3 secondes** d’entraînement actif. L’écriture des deux types d’activité est donc vérifiée dans Google Sheets.

**Point de reprise actuel.** Vérifier la vue **Première 1** avec **Verbes forts – essai** en B1. La ligne de l’élève d’essai doit afficher **75 %** dans **Dernier test** et **0:00:03** dans le temps d’entraînement à partir des activités visibles. Si ces valeurs restent absentes, diagnostiquer l’actualisation de la vue. L’onglet technique garde les identifiants de liaison. [Suivi par classe](SUIVI_CLASSES_SHEETS.md)

La capture de **Première 1** dans Google TEST confirme l’affichage du prénom, du dernier résultat à **75 %**, et du temps actif **0:00:03** dans le total et dans **Teil 1**. **Teil 2** apparaît avec son titre et un temps de **0:00:00**. Les durées sont affichées en heures, minutes et secondes.

**Point de reprise actuel.** Le changement de liste, l’affichage des sous-listes et la remontée des mesures sont validés dans Google TEST. Le candidat scolaire contient les deux fichiers Apps Script préparés. La mise en service scolaire reste à effectuer. [Validation du suivi par classe](SUIVI_CLASSES_SHEETS.md)

La propriétaire précise que le tableau doit cumuler le temps des tests et des entraînements, et garder visible le temps des exercices et des jeux. La vue présente **Temps passé** et **Entraînement** côte à côte. Le temps d’un test de Teil entre dans ce Teil. Un test ou une révision multi-Teil contribue au total de la liste. La simulation a confirmé les deux durées de l’essai précédent, **24 secondes au total** et **3 secondes d’entraînement**, avec le même score de **75 %**.

**Point de reprise actuel.** L’assemblage actualisé est référencé dans `/workspace/work/suivi-temps-cumules-courant.txt`. Enregistrer le nouveau `Code.gs` dans **Deutsch-Training – TEST** et changer la sélection B1 de **Première 1** pour vérifier les deux colonnes avec le journal existant. Les tests Apps Script ont réussi. L’assemblage scolaire contient les deux fichiers Apps Script actualisés et sa mise en service reste à faire. [Code à copier dans TEST](https://d104ad8806c08191b3cfe6988d981d2f--3000--preview.chatgpt.site/suivi-des-classes)

La propriétaire confirme la vérification des deux colonnes dans **Première 1** de Google TEST. Le récapitulatif attendu pour l’essai est **0:00:24** en **Temps passé**, **0:00:03** en **Entraînement** et **75 %** au dernier test. La page privée de mise en service a été préparée et ses deux copies ont été vérifiées dans Chromium.

**Point de reprise actuel.** Installer ensemble `Code.gs` et `TableauDeBord.gs` dans **Deutsch-Training – Entwicklung**. Vérifier la vue scolaire sur un changement de B1, puis publier une nouvelle version sur le déploiement Apps Script existant pour activer les écritures de suivi actualisées. Les fichiers Firebase correspondent à la version des Prépas. Le SHA-256 de `Code.gs` est `d9526600e9391d364c673777f9c80ce6f4154ffa5144f8ddd02711203c0fed7a`. [Fichiers préparés pour la mise en service](https://d104ad8806c08191b3cfe6988d981d2f--3000--preview.chatgpt.site/mise-en-service-suivi-classes)

La propriétaire indique avoir suivi la procédure de mise en service du suivi. Le contrôle public confirme que le QR scolaire répond, affiche toujours **Prépa 1** et **Prépa 2**, et sert les fichiers Firebase de la version `0e2eeda198a47c67`. `api.js` renvoie vers le même déploiement Apps Script `…r65YXO_KfR_P`, qui répond en HTTP 200.

La propriétaire confirme la **version 16 du 10 décembre 2026 à 14 h 17** dans Apps Script. Le contrôle authentifié du suivi scolaire reste à effectuer. [Site scolaire](https://dt-7k4m9x2q8v6n3r5w.web.app/)

## 10 décembre 2026 · Test de chaque liste

Le bouton **Test de cette liste** prend les mots de la liste ou du Teil ouvert. Dans un module importé qui contient plusieurs Teil, **Test final** reste sur la page qui les rassemble et prend tous les mots du module. Les tests de Teil alimentent leur résultat dans le suivi. L’intitulé **Test de cette liste** s’applique aussi au bouton de **Veganes Leben**. Le changement est préparé en DEV.

## 10 décembre 2026 · Impression et couleurs de l’application

L’atelier imprime la liste enregistrée ou l’aperçu en cours. Dans l’espace élève, le module permet d’imprimer le vocabulaire en entier ou d’imprimer uniquement le Teil ouvert. La fiche comporte le titre, les sous-titres et deux colonnes allemand–français. Le dialogue du navigateur permet aussi de l’enregistrer en PDF.

Dans **Couleurs de l’application**, l’enseignante choisit les couleurs du fond, des panneaux, des bandeaux, des listes, des exercices, des jeux et des tests avec un sélecteur ou un code hexadécimal. L’aperçu est immédiat dans l’atelier. L’enregistrement applique la palette à l’ouverture de l’atelier et de l’espace élève. Le texte des surfaces prend automatiquement le noir ou le blanc selon le contraste. La commande de retour aux couleurs d’origine suit le même enregistrement.

Les parcours Apps Script simulés ont vérifié l’accès enseignant à l’enregistrement et l’application aux modules importés et historiques. Le parcours Chromium a vérifié l’aperçu des couleurs, leur conservation après rechargement et le retour aux couleurs d’origine. Les PDF de la liste entière et d’un Teil ont été relus. La mise en service scolaire reste à effectuer.

## 10 décembre 2026 · Nuancier et couleurs par activité et par liste

L’atelier reprend les 41 teintes distinctes du nuancier de l’enseignante. Les teintes libres peuvent être ajoutées, réutilisées et retirées du nuancier. Le sélecteur propose les couleurs générales, les activités, la révision cumulative, le test cumulatif et les listes de l’atelier. La couleur d’une liste suit son identifiant et apparaît sur sa carte d’accueil et ses bandeaux. Un renommage conserve le choix. Toute nouvelle liste publiée dans l’atelier rejoint le sélecteur.

Les réglages par activité s’appuient sur le catalogue `activitesPalette` utilisé pour les listes importées et les modules d’origine. Une nouvelle activité enregistrée dans ce catalogue avec son identifiant de menu utilise les mêmes réglages. Le parcours Chromium a vérifié l’ajout d’une teinte puis son réemploi, le rechargement des choix, l’affichage distinct des activités et des listes, l’ajout d’une liste, la restauration de sa couleur et l’impression. Les vérifications serveur couvrent la lecture des palettes existantes et l’édition réservée à l’enseignante. Les changements sont en DEV.

## 10 décembre 2026 · Boutons sur deux colonnes

Les cartes de classe, les semaines et Teil, les menus d’activité, les commandes d’exercice et de jeu, les dialogues et les commandes de l’atelier utilisent deux colonnes. Les boutons longs reviennent à la ligne et les champs de réponse gardent la largeur du panneau. La disposition est commune aux modules historiques et aux listes importées.

Chromium a vérifié les parcours élève et atelier à 320, 390 et 1 100 pixels, ainsi que la validation d’une réponse dictée et l’accès à une liste Prépa. Les vérifications Apps Script et Hébergement ont réussi. L’aperçu utilise des comptes fictifs en DEV.

## 10 décembre 2026 · Commande d’impression à côté du titre

La commande **Imprimer** apparaît en petit avec une icône près du titre de la liste, de la semaine ou du Teil. Quand le vocabulaire est affiché, elle se place à côté de son titre. L’atelier utilise la même présentation pour la liste enregistrée et l’aperçu. Chromium a vérifié la position à 320, 390 et 1 050 pixels, la portée de l’impression et le contenu du PDF.

## 10 décembre 2026 · Révision, erreurs et test regroupés

Sur l’accueil du module et dans chaque semaine ou Teil, les commandes de révision, de reprise des erreurs et de test forment un groupe. Dans Basisvokabeln et Veganes Leben, **Révision : mélanger les listes** ouvre le choix des parties et des mots dès la première partie. Le test de la semaine ou du Teil reste associé à cette partie, et le test final garde sa place sur l’accueil du module. Les listes à une seule partie proposent le mélange de leurs mots.

Chromium a vérifié ce parcours dans les deux modules historiques, une liste importée à plusieurs parties et une liste à une partie. La révision apparaît dans le suivi comme une activité d’entraînement. Les anciens résultats de tests cumulatifs restent consultables.

## 10 décembre 2026 · Une seconde pour lire la réponse correcte

Après une bonne réponse, le texte saisi et la confirmation restent visibles une seconde avant le passage automatique à la question suivante ou au résultat. Le délai de correction des réponses fausses reste de quatre secondes.

L’horloge de Chromium a vérifié la réponse entière à 999 ms et le changement à 1 000 ms dans Basisvokabeln, Veganes Leben et une liste importée. Les vérifications du retour à l’accueil ont réussi sur le site et dans l’application installée en DEV.

## 10 décembre 2026 · Préparation de la mise en ligne scolaire

L’enseignante valide le délai et demande la mise en ligne des changements testés jusqu’à `c025164`. Le `Code.gs` scolaire reprend l’identifiant du classeur et le point d’entrée de la version 16. Le tableau de bord et le script de connexion du candidat sont identiques aux copies de référence. Le candidat a passé les vérifications Apps Script simulées.

L’accueil et le script élève publics correspondent encore à Firebase `0e2eeda198a47c67`. La commande Cloud Shell reconstruit les deux ressources, contrôle leurs empreintes et attend la réponse `c025164` du déploiement Apps Script existant avant d’activer Firebase. Les boutons de copie du fichier scolaire et de la commande ont été vérifiés dans Chromium. La publication attend une session Google autorisée. [Page privée de mise en ligne](https://d104ad8806c08191b3cfe6988d981d2f--3000--preview.chatgpt.site/publier-deutsch-training)

L’enseignante confirme Apps Script **17**, le 10 décembre 2026 à 22 h 02. La réponse publique du déploiement indique la révision `c025164`. Firebase sert encore la version précédente. Le script de publication est téléchargeable depuis une révision Git fixe pour permettre son lancement avec une seule ligne dans Cloud Shell. Le script a reproduit les deux fichiers du candidat lors d’un essai avec les écritures Firebase simulées.

## 10 décembre 2026 · Mise en ligne scolaire confirmée

Apps Script **17** et Firebase **`9bc11c93045e4861`** servent la livraison validée jusqu’à `c025164`. La version de retour est Firebase `0e2eeda198a47c67` avec Apps Script **16**. Le retour Cloud Shell confirme le changement de version Firebase.

La vérification publique compare l’accueil et `listes-eleve.js` aux fichiers du candidat sur les deux domaines Firebase. Sur l’adresse du QR, `api.js`, le service worker et le manifeste correspondent à leurs copies de référence. Le déploiement Apps Script associé répond avec la révision attendue `c025164`. [Site du QR scolaire](https://dt-7k4m9x2q8v6n3r5w.web.app/)

## 11 décembre 2026 · Organisation et navigation de l’accueil en DEV

L’accueil présente les listes dans une seule grille, avec des commandes de compte compactes. Depuis l’espace enseignant, l’atelier permet de créer et renommer des modules et d’y déplacer des listes, y compris les listes historiques. L’affectation du module est indépendante des versions de vocabulaire. Le catalogue élève présente les modules qui contiennent des listes visibles pour sa classe.

Les titres des sous-listes apparaissent dès la sélection d’une liste. Les activités s’ouvrent sur un écran dédié avec un bouton de retour fixe dans la zone de défilement. Les cartes mémoire proposent les deux sens et la révision garde sa couleur sur les deux formats. L’option de connexion mémorise le prénom, la classe et le jeton de session sur l’appareil. Le PIN est proposé au gestionnaire de mots de passe du navigateur. La fenêtre d’installation s’ouvre sur demande depuis l’accueil.

Les tests Apps Script vérifient le rangement, la visibilité par classe et la conservation des résultats. Chromium vérifie la navigation avec une réponse serveur suspendue, la reprise de session, les boutons, les cartes mémoire et l’atelier sur le site d’essai, ainsi que le retour dans l’application installée. Les vérifications utilisent les comptes fictifs de l’aperçu. [Accueil d’essai](https://d104ad8806c08191b3cfe6988d981d2f--3000--preview.chatgpt.site/essayer-accueil/) · [Atelier d’essai](https://d104ad8806c08191b3cfe6988d981d2f--3000--preview.chatgpt.site/essayer-accueil/atelier)

L’aperçu corrigé ouvre le compte fictif en un clic et accède à l’atelier dans le même onglet. La transition du sommaire de chargement à la liste utilise la même mise en page, avec reprise du défilement. Les contrôles à 320, 390 et 1 360 pixels retrouvent la première partie à la même position avant et après le chargement pour Verbes forts, Basisvokabeln et Veganes Leben. Les appels de connexion et d’atelier ont été testés derrière une restriction d’accès simulée. [Aperçu corrigé](https://d104ad8806c08191b3cfe6988d981d2f--3000--preview.chatgpt.site/essayer-accueil-corrige/)

## 11 décembre 2026 · Marques de pluriel et phrases en DEV

La correction accepte les abréviations allemandes du pluriel ou leur omission. La saisie garde les règles d’article, de majuscules et de cas. Les marques restent dans les données, le vocabulaire et les cartes mémoire. Le jeu de lettres utilise les lettres du mot sans la marque de pluriel.

Former des phrases propose des tuiles à ordonner, avec des constructions simples et des types de subordonnées cochables. Les cas, le verbe en deuxième position, les modaux, les participes, les subordonnées enchaînées et les relatives utilisent des phrases courtes. L’exercice privilégie le vocabulaire disponible et les exemples du module. Pour les autres expressions, la phrase peut citer l’expression afin de garder un modèle grammatical vérifiable.

Les essais Apps Script et Chromium couvrent le pluriel facultatif à l’écrit et dans les lettres, le contrôle des articles, « Im Gegensatz zu heute », le datif, l’infinitif avec un modal, les relatives cochables et la navigation sur mobile et PC. [Aperçu d’essai](https://d104ad8806c08191b3cfe6988d981d2f--3000--preview.chatgpt.site/essayer-phrases/)

L’activité accepte les deux ordres de « Dass es gestern im Gegensatz zu heute kalt war, weiß ich » et « Ich weiß, dass es gestern im Gegensatz zu heute kalt war ». La virgule devient une carte distincte. Un mot placé peut être déplacé ou retiré individuellement, et une carte peut être insérée à l’emplacement choisi.

Chaque phrase permet de passer entre cartes-mots, écriture et dictée. La dictée évalue les mots et leur ordre indépendamment de la ponctuation. Chromium a vérifié le déplacement et l’insertion sur mobile, les virgules à l’écrit et la dictée avec une transcription simulée. [Aperçu d’essai actualisé](https://d104ad8806c08191b3cfe6988d981d2f--3000--preview.chatgpt.site/essayer-phrases/)

Le bouton **Aide** présente la règle de placement des verbes pour la construction en cours, avec un exemple distinct en allemand et, si nécessaire, l’indice de cas. Les contrôles sur mobile couvrent les phrases simples et chaque catégorie de subordonnées de l’aperçu.

Chaque question de **Former des phrases** affiche la phrase complète en français dans les trois modes de réponse. Pour les expressions sans exemple bilingue, l’activité construit la phrase à partir de la traduction disponible dans la liste.

La consigne commence par « Traduis » et l’aide lexicale explique les mots ajoutés. Les phrases simples utilisent le présent. Certaines phrases déjà conjuguées dans une liste restent proposées dans les subordonnées. La correction accepte des ordres de mots équivalents quand la construction le permet et rappelle les règles d’orthographe et de majuscules à l’écrit. Deux boutons permettent de revenir au choix des phrases ou aux activités de la liste.

Chaque nouvel exercice s’ouvre en mode **Écrire**. Les exemples avec *wenn*, *weil* et *dass* utilisent des situations courantes et des mots connus de la liste quand ils s’y prêtent. Un exemple court de vocabulaire courant sert de remplacement lorsqu’une expression ne se prête pas à la construction choisie. Les variantes d’ordre restent acceptées. L’aperçu a été vérifié sur mobile et ordinateur, y compris les cartes à la demande et la dictée simulée.

Le bouton **Rappel de la règle** est accessible pendant les exercices de phrases et les réponses écrites en allemand, y compris dans l’entraînement de vocabulaire et les tests. Il distingue le verbe conjugué seul, l’infinitif avec un modal et le participe passé avec un auxiliaire. L’exercice signale les préverbes séparables reconnus et explique leur placement. La correction accepte **ß**, **ss** et **B** majuscule à l’emplacement du **ß** attendu, y compris devant une marque de pluriel facultative.

**Former des phrases** fournit les mots allemands nécessaires avant la réponse et indique les constructions et les cas qu’il reconnaît. Le COD et le COI renvoient à la construction allemande. Une liste qui contient *die Verantwortung* peut proposer une phrase avec *verantwortlich sein für + accusatif*, en donnant l’expression et ses mots à l’élève.

## 12 décembre 2026 · Phrases par temps et reprise après un serveur occupé en DEV

Le menu propose trois temps pour les phrases simples et avec infinitif. Les subordonnées s’ouvrent dans trois colonnes proches de la palette. L’aide lexicale masque les mots allemands individuellement, avec le français visible à l’ouverture du volet. Le rappel met en évidence la position des verbes et les relatives ouvrent leur règle illustrée. Les verbes reconnus sont colorés pendant la saisie ou la dictée et dans la correction.

Chaque exercice relit le vocabulaire autorisé pour la classe au démarrage. Il utilise un mot ou une construction de la liste étudiée. Pour un mot importé sans modèle de phrase spécifique, une phrase courte sur l’apprentissage du mot permet de le réutiliser. Le socle inclut le module Basisvokabeln quand il est accessible, les connecteurs et des modèles avec des verbes forts et des mots courants.

À la suite d’un refus de publication en classe, l’atelier conserve un brouillon local avec les titres et les mots des sous-listes. La connexion retente une fois un refus explicite de serveur occupé. Les envois intermédiaires de suivi sont espacés de quatre secondes, avec un envoi immédiat à la fin de l’activité. Les tests simulent une panne de publication et un refus transitoire de connexion. Le courriel Apps Script concerne un déclencheur d’historique DEV qui n’est pas défini dans le dépôt.
