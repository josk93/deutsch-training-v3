# Essai Cloudflare Workers Free · E04

8 décembre 2026. Worker `deutsch-training-e04-dev-2ab89ee`, version Cloudflare `54ae8de1-99a8-441d-9234-c0cda98f7928`. Déployé sur un compte temporaire sans carte, pour cet essai seulement, avec une clé d'accès, un corrigé et une transcription générés pour l'essai. Le code ne référence aucun service Firebase, site ou identifiant de production. Le Worker utilise un Durable Object SQLite par élève fictif pour enregistrer une tentative de façon atomique. Aucun R2 ni service payant activé. Le compte n'est pas revendiqué, conformément à la décision d'utiliser ensuite un compte Free créé par la propriétaire du projet.

## Confidentialité et intégrité

Le sujet et le verdict transitent séparément. Un jeton signé, propre à chaque dossier d'essai, donne accès au sujet et à une seule soumission. Le renvoi du même identifiant de requête restitue le premier verdict, même avec une réponse modifiée. Une seconde tentative avec un autre identifiant est refusée. La transcription et le corrigé ne sont rendus qu'après une autorisation explicite signée pour ce même dossier. Les données confidentielles sont injectées comme secrets serveur. Les réponses de l'API portent `Cache-Control: no-store`.

| Vérification HTTP | Résultat observé sur le Worker temporaire |
| --- | --- |
| Sujet et correction sans autorisation | 401 pour l'accès anonyme, énoncé seul avec jeton, verdict booléen seul à la soumission |
| Corrigé et transcription par URL directe | 404 aux URL directes testées, 403 sur la route de restitution tant qu'elle est verrouillée |
| Autorisation de restitution absente ou liée à un autre dossier | 403, aucun corrigé transmis |
| Autorisation valable avant tentative | 409, données verrouillées |
| Après autorisation, même dossier puis autre élève | Corrigé et transcription synthétiques disponibles dans le dossier autorisé, 403 pour l'autre élève |
| Réponse malformée et dépassement de longueur | 400, essai valide toujours disponible après rejet |
| Rejeu et concurrence | Verdict d'origine au rejeu. Sur huit soumissions concurrentes du même dossier, une seule acceptée |
| En-têtes et contenu | `Cache-Control: no-store` sur les réponses testées. Absence des deux secrets dans les corps HTTP avant autorisation |

L'essai utilise un jeton DEV. L'identification par PIN, les comptes et droits Firebase, la PWA, le suivi Sheets et la sécurité d'un navigateur doté de la future PWA restent à tester.

## Charge et CPU

Le [script de contrôle](../tests/e04/verifier_essai.py) envoie 452 requêtes HTTP, dont 141 soumissions de correction aux quatre paliers. Chaque groupe charge son énoncé, puis déclenche les soumissions ensemble. La latence ci-dessous mesure le trajet complet côté client en millisecondes.

| Élèves simultanés | Corrections réussies en ligne | p50 en ligne | p95 en ligne | p95 émulateur |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 1/1 | 274,0 | 274,0 | 9,9 |
| 10 | 10/10 | 326,9 | 373,4 | 84,8 |
| 30 | 30/30 | 511,2 | 672,6 | 175,0 |
| 100 | 100/100 | 1 270,0 | 1 556,3 | 617,8 |

Lors d'un essai complémentaire à 100, un client HTTP persistant par élève a réutilisé la connexion ouverte pour charger l'énoncé avant de synchroniser les soumissions. Les 100 corrections ont réussi avec p50 **710,0 ms** et p95 **986,4 ms**, sur 200 requêtes. Le seuil indicatif de 1 s est donc dépassé avec la série qui ne réutilise pas les connexions et approché de près avec leur réutilisation. Le parcours F02 complet sur les appareils cibles, à froid et à chaud, reste à mesurer.

La métrique Cloudflare GraphQL `workersInvocationsAdaptive` porte sur le Worker isolé. L'unité microseconde des champs CPU a été vérifiée sur le schéma. Relevé consolidé : 670 requêtes prises en compte, zéro erreur d'invocation, CPU médian **0,600 ms**, p99 **2,041 ms**, maximum observé **6,463 ms**. Le maximum concerne les requêtes observées dans cet échantillon. Le décompte principal et complémentaire totalise **652 requêtes HTTP de test**, hors quelques diagnostics et appels internes aux objets SQLite. La mesure de trafic reste très en dessous du quota Workers Free de 100 000 requêtes/jour. Le plafond CPU publié du plan est de 10 ms/requête. [Limites Workers](https://developers.cloudflare.com/workers/platform/limits/) · [Tarifs et limites Durable Objects](https://developers.cloudflare.com/durable-objects/platform/pricing/)

## Point de reprise

Le périmètre E04 testé passe en ligne. L'architecture pourra être réessayée sur le compte Cloudflare Free de la propriétaire, avec des secrets et données fictives régénérés, avant tout test d'intégration Firestore Spark. La bascule vers ce compte concerne l'environnement de développement. La phase de production demeure soumise aux validations de sécurité, charge, migration et retour arrière. [Compte temporaire Cloudflare](https://developers.cloudflare.com/workers/platform/claim-deployments/)
