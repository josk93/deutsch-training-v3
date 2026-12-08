# Inventaire des sources · A02–A03

Base Git `5cbe1cd82928fe7fb8b18442e9f7376e119f8e85`. Le cahier des charges du dépôt s'appelle `Deutsch-Training-Cahier-des-charges-Codex-V3.pdf`. Le nom avec suffixe `_os-eSs` n'existe pas dans l'historique accessible. Le PDF de 19 pages contient le cahier consolidé, les compléments et l'annexe Codex.

| Source | Constat | Suite |
| --- | --- | --- |
| [CSV DEV](../Deutsch%20Training%20-%20REFONTE%20DEV%20%20-%20Vocabulaire.csv) | 206 entrées, 19 colonnes, ID mot uniques et statut publié pour les 206. Les compteurs correspondent aux totaux attendus du PDF. | Comparer avec les deux sources pédagogiques sur l'ordre, les listes, allemand, français, articles, cas, variantes et réponses, puis vérifier les autres champs. |
| Sources pédagogiques de référence | PDF Basisvokabeln et source Veganes Leben absents des fichiers du dépôt examiné. | Obtenir les originaux pour la comparaison A03. |
| Logo, icônes, captures et sources PROD | Absents des fichiers du dépôt examiné. | Relever la version effective, les écrans validés, le manifeste PWA, les routes, le QR et les déploiements. |
| Données et configuration de production | Export non fourni. | Préparer sauvegarde autorisée, chiffrée et restaurable hors du dépôt. |

| Module | Liste DEV | Entrées CSV |
| --- | --- | ---: |
| Basisvokabeln | basis-1-L1 | 15 |
| Basisvokabeln | basis-1-L2 | 15 |
| Basisvokabeln | basis-1-L3 | 15 |
| Basisvokabeln | basis-1-L4 | 15 |
| Basisvokabeln | basis-1-L5 | 16 |
| Basisvokabeln | basis-1-L6 | 19 |
| Basisvokabeln | basis-1-L7 | 16 |
| Basisvokabeln | basis-1-L8 | 20 |
| Basisvokabeln | basis-1-L9 | 14 |
| Basisvokabeln | basis-1-L10 | 11 |
| **Basisvokabeln** | **10 listes** | **156** |
| Veganes Leben | vegan-1-L1 | 17 |
| Veganes Leben | vegan-1-L2 | 15 |
| Veganes Leben | vegan-1-L3 | 18 |
| **Veganes Leben** | **3 listes** | **50** |

Différences entre sources pédagogiques et CSV : comparaison en attente. L'accord entre les totaux ne suffit pas à valider la migration.
