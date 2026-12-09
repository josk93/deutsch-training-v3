# Menus B1 des classes dans Google Sheets

La vue **Listes** extrait les titres et les affectations du catalogue `DT_Listes_V3`. La colonne B affiche le nom. Les colonnes E à K fournissent les menus par classe. La vue suit les nouvelles publications et les changements de titre, d’affectation ou de visibilité. Elle inclut les modules historiques selon leurs classes.

## Régler les menus

1. Dans le classeur scolaire, crée un onglet vide **Listes**. Si un onglet du même nom est déjà utilisé, conserve-le et crée un onglet vide **Menus listes**. Utilise alors ce nom dans les plages ci-dessous.
2. Sélectionne **A1**, colle la formule ci-dessous dans la barre de formule et valide. La formule est prévue pour un classeur utilisant la syntaxe française. Vérifie que le titre **Verbes forts** apparaît dans les colonnes correspondant aux classes choisies dans l’atelier.
3. Dans chaque onglet de classe, sélectionne **B1** et ouvre **Données → Validation des données**. Modifie la règle existante de B1. Utilise **Menu déroulant (depuis une plage)** et indique la plage correspondante.

| Classe | Plage du menu B1 |
| --- | --- |
| Seconde | `Listes!E2:E` |
| Première 1 | `Listes!F2:F` |
| Première 2 | `Listes!G2:G` |
| Terminale 1 | `Listes!H2:H` |
| Terminale 2 | `Listes!I2:I` |
| Prépa 1 | `Listes!J2:J` |
| Prépa 2 | `Listes!K2:K` |

## Formule à coller dans A1

```text
=LET( sourceIds;'DT_Listes_V3'!A2:A; sourceTextes;'DT_Listes_V3'!B2:B; presentes;ARRAYFORMULA((sourceIds<>"")*(sourceTextes<>"")); ids;VSTACK("Basisvokabeln";"VeganesLeben";SI.NON.DISP(FILTER(sourceIds;presentes);"")); numeros;VSTACK(0;0;SI.NON.DISP(FILTER(ARRAYFORMULA(LIGNE(sourceIds));presentes);0)); textes;VSTACK("{""titre"":""Basisvokabeln"",""niveaux"":[""Seconde"",""Première 1"",""Première 2"",""Terminale 1"",""Terminale 2""]}";"{""titre"":""Veganes Leben"",""niveaux"":[""Seconde""]}";SI.NON.DISP(FILTER(sourceTextes;presentes);"")); fins;MAP(numeros;textes;LAMBDA(numero;texte;SI(numero=0;DROITE(texte;128); LET( colonnes;INDIRECT("'DT_Listes_V3'!"&numero&":"&numero); suites;SI.NON.DISP(FILTER(colonnes;ARRAYFORMULA(GAUCHE(colonnes&"";6)="suite:"));""); DROITE(DROITE(texte;128)&JOIN("";ARRAYFORMULA(DROITE(REGEXREPLACE(suites;"^suite:";"");128)));128) ) ))); revisions;MAP(numeros;fins;LAMBDA(numero;fin;SI(numero=0;0;SIERREUR(CNUM(REGEXEXTRACT(fin;"""revision"":([0-9]+)"));1)))); trie;SORT(HSTACK(ids;textes;fins;revisions;numeros);4;FAUX;5;FAUX); triesIds;INDEX(trie;0;1); cles;UNIQUE(FILTER(ids;ids<>"")); courants;MAP(cles;LAMBDA(cle;XLOOKUP(cle;triesIds;INDEX(trie;0;2)))); derniers;MAP(cles;LAMBDA(cle;XLOOKUP(cle;triesIds;INDEX(trie;0;3)))); titres;MAP(courants;LAMBDA(texte;SI.NON.DISP(REGEXREPLACE(REGEXEXTRACT(texte;"^.*?""titre"":""((?:[^""\\]|\\.)*)""");"\\([""\\])";"$1");""))); niveaux;MAP(courants;LAMBDA(texte;SI.NON.DISP(REGEXEXTRACT(texte;"""niveaux"":\[([^\]]*)\]");""))); visibles;ARRAYFORMULA((titres<>"")*(REGEXMATCH(derniers;"""(?:archivee|supprimee)"":true[,}]")=FAUX)); listes;SI.NON.DISP(FILTER(HSTACK(cles;titres;ARRAYFORMULA(SUBSTITUE(SUBSTITUE(niveaux;CAR(34);"");",";", ")));visibles);HSTACK("";"";"")); menu;LAMBDA(classe;SI.NON.DISP(UNIQUE(FILTER(titres;visibles;ARRAYFORMULA(ESTNUM(CHERCHE(CAR(34)&classe&CAR(34);niveaux)))));"")); VSTACK( HSTACK("ID de la liste";"Nom de la liste";"Classes";"";"Seconde";"Première 1";"Première 2";"Terminale 1";"Terminale 2";"Prépa 1";"Prépa 2"); ARRAYFORMULA(SI.NON.DISP(HSTACK(listes;"";menu("Seconde");menu("Première 1");menu("Première 2");menu("Terminale 1");menu("Terminale 2");menu("Prépa 1");menu("Prépa 2"));"")) ) )
```

La formule s’appuie sur la structure du catalogue, avec l’ID en A, le début du contenu en B et les fragments éventuels préfixés `suite:` sur la même ligne. Deux listes de même titre dans une classe partagent un libellé dans le menu.

Le traitement des révisions et des affectations a été vérifié sur un catalogue simulé, y compris les listes longues. Le calcul de la formule, la validation B1 et les formules existantes de suivi restent à vérifier dans le classeur scolaire connecté.
