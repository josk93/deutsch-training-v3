# Suivi par liste dans les onglets de classe

Le menu B1 sélectionne une liste de la classe. L’affichage réutilise le catalogue de l’atelier pour présenter les **Teil** et leurs titres. **Basisvokabeln** garde ses semaines. Une liste sans découpage affiche le récapitulatif sans colonnes de parties. La structure du tableau vient de la liste publiée et s’affiche dès la sélection, y compris avant le premier résultat.

Chaque ligne correspond à un élève actif de la classe. **Temps passé** additionne la durée active de toutes les activités de la liste, y compris les tests. **Entraînement** donne le cumul des exercices, jeux, cartes, lectures et révisions. Les deux durées sont affichées en heures, minutes et secondes. La durée d’une activité portant sur plusieurs parties compte une seule fois dans le total général. Le temps d’un Teil cumule les activités propres à ce Teil, y compris son éventuel test. **Dernier test** affiche le pourcentage du dernier test terminé, y compris si le score baisse. Les données de la version de vocabulaire en cours déterminent les résultats affichés, comme dans la progression élève.

Les résultats sont comparés selon l’heure de dernière mise à jour si elle est enregistrée, et selon l’heure de début pour les lignes qui ne portent que cette date. Les tests précédents restent dans les onglets de suivi. Une cellule vide indique un test absent et **0 %** un test terminé avec zéro bonne réponse.

Le tableau est compact. Les deux colonnes d’une partie partagent son titre et les lignes des élèves alternent blanc et crème `#fbf5db`. Les sources de suivi restent accessibles au script quand leurs onglets sont masqués.

## Code d’essai et intégration

`SuiviClasses.gs` prépare et affiche la vue d’une classe en réutilisant les règles de visibilité et les profils du classeur. Il lit le choix en B1 et écrit à partir de la ligne 3, comme le tableau d’origine. `dtAfficherSuiviClasse_(classeur, feuille, emprisePrecedente)` reçoit les dimensions du bloc précédent. Le tableau de bord les conserve dans la propriété de script de l’onglet. La transition reconnaît les en-têtes du tableau historique et conserve les données extérieures à son emprise. Si un agrandissement recouvre des cellules occupées, la mise à jour s’arrête avec un diagnostic.

`SuiviListes.gs` retrouve les colonnes d’activité par leurs en-têtes et conserve les colonnes de formules et de notes. Une colonne requise renommée ou dupliquée produit un diagnostic. Dans ce cas, les noms des sous-listes restent visibles et une note sur l’en-tête **Temps passé** explique pourquoi les mesures sont vides.

L’ancien `TableauDeBord.gs` filtrait les choix avec un catalogue limité à **Basisvokabeln** et **Veganes Leben**. Pour un choix inconnu de ce catalogue, il sélectionnait le premier module et pouvait réécrire B1. Il reconfigurait aussi la validation avec les deux intitulés fixes.

Le candidat conserve les fonctions des déclencheurs `editionTableau_` et `actualiserTableau_`. La première met à jour la classe lorsqu’on édite B1. La seconde rafraîchit les classes et la synthèse **Tableau de bord**, y compris les listes importées. B1 garde son choix et sa validation s’appuie sur [la vue Listes](MENUS_LISTES_SHEETS.md). Les classes nommées **CPGE 1** ou **CPGE 2** sont reconnues comme **Prépa 1** ou **Prépa 2**.

L’assemblage `preparer.mjs` produit le fichier `TableauDeBord.gs` avec le suivi intégré à `Code.gs` en mode `--script-unique`. Le candidat scolaire est également construit sur le `Code.gs` de la mise en ligne des Prépas en reprenant à l’identique le préfixe qui précède le bloc de suivi. Tester ensemble les deux fichiers dans une copie Apps Script qui cible un classeur fictif. La première validation consiste à sélectionner **Verbes forts**, une liste simple puis **Basisvokabeln**, et à relancer l’actualisation. Vérifier ensuite une nouvelle soumission élève pour chaque source concernée. La mise en service des écritures élève nécessite une version Apps Script sur le déploiement scolaire existant.

## Vérifications

Les vérificateurs Apps Script ont réussi sur un classeur fictif. Ils couvrent les deux déclencheurs, le passage de **Verbes forts** à **Au collège** puis à **Basisvokabeln**, les titres des parties, la validation B1, la migration du tableau historique, le temps d’entraînement, le dernier test terminé, les deux prénoms identiques, les écritures avec des colonnes déplacées, la protection des cellules annexes et les couleurs de lignes. Les deux fichiers Hosting du candidat correspondent à ceux de la version Prépas.

La propriétaire confirme la sélection de **Verbes forts – essai** en B1 de **Première 1** et l’affichage des deux Teil dans le classeur Google Sheets TEST. Lors de l’installation des déclencheurs, le manifeste Apps Script TEST déclare `https://www.googleapis.com/auth/spreadsheets`, `https://www.googleapis.com/auth/userinfo.email` et `https://www.googleapis.com/auth/script.scriptapp`. La capture du journal confirme l’écriture du test terminé à **75 %** et de **3 secondes d’entraînement actif**. La vue **Première 1** affiche les mêmes valeurs, avec **0:00:03** dans le total et **Teil 1**. La mise en service scolaire reste à vérifier.

Après cette vérification, la propriétaire demande de voir le cumul de toutes les activités et de garder le temps consacré aux exercices et aux jeux. Le candidat affiche donc les deux colonnes. La simulation rejoue les durées du journal TEST et vérifie **0:00:24** en **Temps passé**, **0:00:03** en **Entraînement**, **75 %** au **Dernier test** et **0:00:03** en **Teil 1**. Le nouveau fichier d’essai lit les activités déjà enregistrées. Les déclencheurs existants s’exécutent à partir du code enregistré.

La propriétaire a aussi validé l’affichage actualisé dans le classeur Google TEST. Les deux fichiers scolaires sont disponibles sur la page de mise en service. Les déclencheurs existants de **Deutsch-Training – Entwicklung** conservent leurs noms. La publication des écritures de suivi se fait sur ce même déploiement Apps Script. [Préparer la mise en service](https://d104ad8806c08191b3cfe6988d981d2f--3000--preview.chatgpt.site/mise-en-service-suivi-classes)
