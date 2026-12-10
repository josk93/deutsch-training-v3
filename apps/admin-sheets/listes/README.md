# Ajouter des listes au site scolaire

Ce candidat étend l’accueil Firebase et le projet Apps Script existants. L’enseignante colle deux colonnes de vocabulaire, choisit les classes et règle le nombre de mots par sous-liste, à 20 par défaut. L’aperçu découpe les mots dans leur ordre d’origine et permet d’ajouter un titre facultatif à **Teil 1**, **Teil 2** et aux parties suivantes avant la publication.

Dans **Mes listes**, sélectionner **Basisvokabeln**, **Veganes Leben** ou une liste importée. Pour un module historique, ouvrir la semaine ou le Teil à modifier. Corriger le vocabulaire ou le titre, cliquer sur **Prévisualiser** puis **Enregistrer les modifications**. La carte et l’identifiant de la liste sont conservés. Les modules historiques utilisent leurs activités, leurs parties et leurs règles de classe. Une modification du vocabulaire ouvre une nouvelle version de suivi pour les prochains tests. Renommer la liste ou ses parties conserve les scores affichés.

Une liste importée qui a été découpée se rouvre par **Teil**. Chaque partie a son propre titre et son propre vocabulaire. Pour déplacer un ou plusieurs mots, place le curseur sur la ligne ou sélectionne les lignes, choisis le Teil de destination et clique sur **Déplacer les lignes**. **Redécouper automatiquement** permet de repartir du vocabulaire complet. Un déplacement entre deux parties conserve les anciens résultats et démarre une nouvelle version du vocabulaire.

**Retirer de l’accueil** masque le module ou la liste pour les élèves et conserve son contenu. **Remettre en ligne** rétablit l’accès. **Supprimer définitivement** demande une confirmation, efface les révisions de vocabulaire du catalogue et fait disparaître la liste des deux interfaces. Pour un module historique, le catalogue garde la trace de la suppression pour empêcher la réapparition automatique du contenu d’origine. Les résultats déjà enregistrés restent dans le classeur de suivi.

L’accueil présente **Veganes Leben** en premier pour les Secondes, puis les listes importées dans **Listes de ma classe**. Le clic sur une liste simple ouvre les mots et les activités. Le clic sur un module découpé affiche ses parties. Les réponses allemandes doivent garder les majuscules de la référence. Dans une liste importée, **Trouve l’intrus** propose un groupe si trois noms partagent un article et qu’un quatrième prend un autre article.

Le catalogue et les résultats des listes ajoutées sont enregistrés dans `DT_Listes_V3` et `DT_SuiviListes_V3`. Une longue liste peut occuper plusieurs cellules sur la même ligne. Le suivi enregistre le numéro de partie et relit les anciens scores comme des résultats de la partie 1. Le serveur vérifie la session élève et les classes autorisées. Seule l’adresse Google configurée en propriété de script peut publier une liste.

**Prépa 1** et **Prépa 2** sont proposées à la connexion et dans l’atelier. Utiliser ces libellés dans la colonne **Classe** de l’onglet `Eleves`. Les libellés `CPGE 1` et `CPGE 2` sont également reconnus. **Basisvokabeln** est réservé aux classes hors Prépa.

Pour afficher le prénom dans le suivi, inscrire **Prénom** en `P1` si cette colonne est libre dans `DT_SuiviListes_V3`, puis coller cette formule Google Sheets en français dans `P2`. Les lignes déjà enregistrées et les nouvelles lignes restent liées à leur identifiant en colonne C.

```text
=ARRAYFORMULA(SIERREUR(RECHERCHEV(C2:C;{"eleve:"&Eleves!A2:A\Eleves!B2:B};2;0);""))
```

La colonne **Liste / sous-liste** contient le titre de la liste et, pour une activité portant sur une seule partie, le titre de cette partie. Le suivi conserve ce libellé avec le résultat. Pour compléter les anciennes lignes et masquer les deux colonnes de clés techniques, exécuter `afficherNomsListesSuivi` depuis l’éditeur Apps Script avec le compte enseignant autorisé. La colonne **Prénom** est préservée. Si les révisions d’une liste avaient déjà été effacées avant la reprise du suivi, ses lignes affichent **Titre de liste indisponible**.

## Préparer une copie de vérification

Depuis la branche DEV, utiliser le `Code.gs`, le `Security.gs` et l’accueil `index.html` de la version à reprendre. Le préparateur produit les fichiers à ajouter ou mettre à jour dans une copie Apps Script et Firebase. Si le préparateur signale un repère différent, comparer la copie et le déploiement actif avant de modifier les fichiers.

```sh
node apps/admin-sheets/listes/preparer.mjs /chemin/Code.gs /chemin/index.html /chemin/candidat-listes /chemin/Security.gs
```

| Emplacement | Fichiers préparés |
| --- | --- |
| Projet Apps Script de test | `Code.gs`, `Security.gs`, `ListesAjoutees.gs`, `AtelierListes.html` |
| Répertoire public Firebase de test | `index.html`, `listes-eleve.js` |

Importer le fichier XLSX comme nouveau classeur Google Sheets. Il fournit l’onglet `Eleves` avec deux comptes fictifs, un en Seconde et un en Première 1. Vérifier après import que les PIN de la colonne E sont toujours des textes à quatre chiffres avec leur zéro initial. Le code crée les onglets des nouvelles listes et du suivi à la première écriture correspondante. [Classeur d’essai](Deutsch-Training-classeur-essai-atelier.xlsx)

Dans la copie, `SHEET_ID` doit viser ce classeur de test et `api.js` doit viser le déploiement de test. Renseigner la propriété `DT_EMAIL_ENSEIGNANT` avec l’adresse Google autorisée. Si le manifeste définit des portées OAuth explicites, vérifier que la portée `https://www.googleapis.com/auth/userinfo.email` permet la lecture de l’identité active. L’atelier se trouve à l’adresse du déploiement Apps Script de test avec `?atelier=1`. L’accès se ferme si Google ne transmet pas l’adresse active.

### Essayer d’abord l’atelier dans un projet Apps Script vide

Créer le projet privé **Deutsch-Training – TEST** depuis **Google Drive → Nouveau → Plus → Google Apps Script**. Avec l’identifiant du classeur fictif déjà renseigné dans l’assemblage local, générer un seul fichier à coller dans le `Code.gs` du projet de test.

```sh
node apps/admin-sheets/listes/preparer-essai-google.mjs /chemin/candidat-listes /chemin/Code-test-atelier.gs
```

Enregistrer le script et exécuter `dtActiverEssai` dans l’éditeur. Cette fonction vérifie les deux comptes fictifs, configure le compte Google actif et affiche **Atelier prêt** dans le journal d’exécution. Ouvrir ensuite l’adresse **Déployer → Tester les déploiements** du projet de test pour essayer la publication. Cet assemblage contient la partie enseignant. Le parcours élève s’essaie avec le candidat complet.

### Vérifier le parcours élève dans le projet de test existant

Avec l’atelier activé et une liste fictive publiée, réunir dans l’assemblage local `Security.gs`, `GestionPIN.gs`, les deux modules historiques et leurs suivis. Générer le code complet pour **Deutsch-Training – TEST**.

```sh
node apps/admin-sheets/listes/preparer-parcours-google.mjs /chemin/candidat-listes /chemin/Code-test-parcours.gs
node tests/apps-script/verifier_parcours_google.mjs /chemin/Code-test-parcours.gs
```

Remplacer le contenu de `Code.gs` dans le projet de test et enregistrer. Si l’essai utilise l’URL `/exec`, choisir **Déployer → Gérer les déploiements → Modifier → Nouvelle version** sur le déploiement privé existant. L’ouverture habituelle affiche l’atelier et `?eleve=1` ouvre l’accueil d’essai. L’accueil passe par la session Google de l’enseignante et par le code élève fictif.

## Vérifier avant une mise en service

1. Depuis la copie Apps Script raccordée au classeur fictif, ouvrir **Déployer → Tester les déploiements** et ajouter `?atelier=1` à l’adresse de test. Avec le compte enseignant, publier une liste fictive et vérifier les lignes du catalogue dans le classeur. Cette vérification se fait directement dans Apps Script. Vérifier le refus pour un autre compte pendant l’essai du candidat déployé en test.
2. Ouvrir la liste depuis l’accueil avec une session de la classe autorisée. Effectuer un test, se reconnecter et vérifier le score. Comparer les résultats des modules historiques avant et après.
3. Vérifier une installation existante, conservation du QR, révocation, accès direct par classe et sauvegarde des données. Relever les limites de fonctionnement du premier périmètre et confirmer les versions permettant le retour arrière.

L’assemblage et le parcours ont été vérifiés avec les services Google simulés. Pour la mise en service validée, mettre à jour le déploiement Apps Script existant en conservant son identifiant, puis publier l’accueil et son script sur le site Firebase existant avec les autres ressources conservées. Garder les anciennes versions de l’accueil et du déploiement Apps Script pour un retour arrière. [Tests et point de reprise](../../../docs/JOURNAL_DE_BORD.md)

## Mettre en service l’atelier sur le site du QR scolaire

La première livraison réutilise le site Firebase, l’adresse Apps Script, le classeur des élèves et les modules Basisvokabeln et Veganes Leben. Elle ajoute l’atelier et l’accueil des listes importées. Les autres fonctions du cahier des charges restent dans la matrice de suivi. [Matrice](../../../docs/MATRICE_SUIVI_45_SECTIONS.md)

1. Depuis les comptes autorisés, relever le numéro de la version Apps Script active et l’identifiant de la version Firebase actuellement en ligne. Sauvegarder les sources exactes et la configuration active. Dans l’historique Apps Script, sélectionner la version active et afficher les modifications en surbrillance. Cette comparaison indique quels fichiers de l’éditeur actuel doivent être vérifiés avant de créer une version. Avec les sources du déploiement scolaire, exécuter `preparer.mjs Code.gs index.html dossier-candidat Security.gs --script-unique` pour produire le `Code.gs` intégré et le `Security.gs` à mettre à jour ensemble. Conserver l’identifiant du classeur scolaire et les autres scripts du projet.
2. Vérifier le paquet dans la copie Google et valider l’accès à l’atelier avec le compte enseignant. Préparer, si nécessaire, un déploiement privé de l’atelier dans le même projet Apps Script. La propriété `DT_EMAIL_ENSEIGNANT` réserve l’édition des listes à ce compte.
3. Mettre à jour la version du déploiement Apps Script scolaire en conservant son identifiant. Dans la source complète de l’hébergement existant, remplacer `index.html` et ajouter `listes-eleve.js`. Publier sur le même site avec son `api.js`, sa configuration et ses autres fichiers. Vérifier l’ouverture depuis le QR et les deux modules historiques avec une installation existante, puis l’ajout d’une liste.

Pour revenir en arrière, restaurer la version Firebase précédente et sélectionner la version Apps Script précédente sur son déploiement existant. Les onglets de listes restent dans le classeur.

Si le téléchargement privé est inaccessible, la branche permet aussi de produire le fichier scolaire dans Cloud Shell. Fournir l’identifiant du classeur déjà utilisé dans le projet et la révision attendue par la commande Firebase.

```sh
node apps/admin-sheets/listes/preparer-code-scolaire.mjs ID_CLASSEUR Code.gs.txt REVISION
cloudshell download Code.gs.txt
```

### Déployer l’accueil à partir de la version déjà hébergée

Avec un compte disposant des droits Hosting, utiliser `hebergement-firebase.mjs` depuis une session Google Cloud autorisée. L’outil met à jour `index.html` et `listes-eleve.js` en reprenant la configuration et les empreintes des autres fichiers de la version en ligne. Pour `BASE`, prendre l’identifiant complet renvoyé par l’API après `/versions/`. La référence courte affichée par la console peut correspondre à la fin de cet identifiant.

```sh
node hebergement-firebase.mjs inspecter SITE BASE
node hebergement-firebase.mjs preparer SITE BASE hosting
node hebergement-firebase.mjs publier SITE BASE VERSION_PREPAREE
```

`inspecter` effectue des lectures. `preparer` finalise une nouvelle version d’hébergement en arrière-plan. Après validation, `publier` l’active sur le canal du site scolaire. Les trois commandes vérifient la version en ligne avant d’agir.

Depuis Cloud Shell, le dépôt et une copie de l’accueil public de la version de référence suffisent à reconstruire les deux ressources. `node preparer.mjs --accueil-seul index.html dossier-candidat` les écrit dans `dossier-candidat/hosting`, à passer à la commande `preparer`.

L’outil indique le projet de quota à Firebase Hosting sur chaque requête. Pour le site par défaut, l’identifiant du site est celui du projet. Si les identifiants diffèrent, définir `GOOGLE_CLOUD_QUOTA_PROJECT` avec l’identifiant du projet Google Cloud qui dispose de l’API Firebase Hosting.
