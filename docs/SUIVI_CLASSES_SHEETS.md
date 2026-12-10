# Suivi par liste dans les onglets de classe

Le menu B1 sélectionne une liste de la classe. L’affichage réutilise le catalogue de l’atelier pour présenter les **Teil** et leurs titres. **Basisvokabeln** garde ses semaines. Une liste sans découpage affiche le récapitulatif sans colonnes de parties. La structure du tableau vient de la liste publiée et s’affiche dès la sélection, y compris avant le premier résultat.

Chaque ligne correspond à un élève actif de la classe. Le temps total additionne les durées actives de tous les entraînements de la liste sélectionnée. La révision mélangeant plusieurs parties compte dans le total. La colonne **Dernier test** affiche le pourcentage du dernier test terminé, y compris si le score baisse. Les tests de partie peuvent avoir leur propre résultat. Un test final portant sur la liste entière est compté une seule fois dans la colonne générale. Les données de la version de vocabulaire en cours déterminent les résultats affichés, comme dans la progression élève.

Les résultats sont comparés selon l’heure de dernière mise à jour si elle est enregistrée, et selon l’heure de début pour les lignes qui ne portent que cette date. Les tests précédents restent dans les onglets de suivi. Une cellule vide indique un test absent et **0 %** un test terminé avec zéro bonne réponse.

Le tableau est compact. Les deux colonnes d’une partie partagent son titre et les lignes des élèves alternent blanc et crème `#fbf5db`. Les sources de suivi restent accessibles au script quand leurs onglets sont masqués.

## Code d’essai et intégration

`SuiviClasses.gs` prépare et affiche la vue d’une classe en réutilisant les règles de visibilité et les profils du classeur. Il lit le choix en B1 et écrit à partir de la ligne 2. `dtAfficherSuiviClasse_(classeur, feuille, emprisePrecedente)` reçoit du tableau de bord les dimensions de son bloc précédent. Seul ce bloc est effacé avant un changement de dimensions. La fonction renvoie les dimensions du nouveau bloc pour le prochain rafraîchissement.

`SuiviListes.gs` retrouve les colonnes d’activité par leurs en-têtes et conserve les colonnes de formules et de notes. Une colonne requise renommée ou dupliquée produit un diagnostic. Dans ce cas, les noms des sous-listes restent visibles et une note sur l’en-tête **Entraînement** explique pourquoi les mesures sont vides.

Le tableau de bord scolaire rétablit **Basisvokabeln** après le choix de **Verbes forts**. Le fichier actif `TableauDeBord.gs` reste à récupérer pour identifier sa gestion de B1, son rafraîchissement périodique et l’emplacement exact de son bloc de résultats. L’intégration prévue appelle le même affichage au changement de B1 et à l’actualisation, en gardant la valeur et la validation de B1. Les menus s’appuient sur [la vue Listes](MENUS_LISTES_SHEETS.md).

## Vérifications

Les vérificateurs Apps Script ont réussi sur un classeur fictif. Ils couvrent le passage de **Verbes forts** à **Au collège** puis à **Basisvokabeln**, les titres des parties, la conservation de B1 et des cellules hors tableau, le temps d’entraînement, le dernier test terminé, les deux prénoms identiques, les écritures avec des colonnes déplacées et les couleurs de lignes. Les deux fichiers Hosting du candidat correspondent à ceux de la version Prépas. Le raccordement au tableau de bord installé et le comportement dans le classeur scolaire restent à vérifier.
