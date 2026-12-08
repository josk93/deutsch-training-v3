# Parcours DEV Cloudflare + Firestore · E04 et F02

8 décembre 2026. La branche d'essai ajoute un Worker et une configuration Firestore réservés à une campagne synthétique. Le Worker refuse tout projet qui ne correspond pas au nom de l'émulateur ou au projet Spark dédié `deutsch-training-refonte-dev`. En mode Spark, il vérifie que la clé Google lui est affectée et appartient à ce même projet. Les règles Firestore refusent les lectures et écritures directes des clients. Deux collections réservées contiennent le sujet et sa correction synthétiques, puis le verdict et l'autorisation de chaque essai.

Le scénario couvre une connexion par PIN fictif associé à une invitation signée, la lecture du sujet, la correction serveur et la relecture du verdict enregistré. La réponse saisie ne persiste pas. Un identifiant de requête rend le rejeu idempotent et la précondition Firestore n'autorise qu'une création par élève fictif et campagne. La restitution du corrigé et de la transcription exige une autorisation signée propre au dossier. Le prototype n'autorise pas de véritable compte élève et ne contient aucune donnée ou configuration de production.

## Résultats vérifiés

Wrangler 4.171.1 en mode local et Firebase Emulator Suite 15.38.1 avec le projet local `demo-deutsch-training-e04`. Les soumissions d'un palier partent ensemble après lecture du sujet. La mesure côté client comprend l'échange Worker et les opérations sur l'émulateur.

| Élèves simultanés | Résultats relus | p50 correction | p95 correction |
| ---: | ---: | ---: | ---: |
| 1 | 1/1 | 24,8 ms | 24,8 ms |
| 10 | 10/10 | 135,7 ms | 185,8 ms |
| 30 | 30/30 | 309,2 ms | 394,0 ms |
| 100 | 100/100 | 767,0 ms | 899,1 ms |

Sur 598 requêtes de contrôle, le scénario E04 a vérifié le refus d'une lecture Firestore directe, les PIN invalides, les invitations non utilisables comme sessions, le refus d'autorisation croisée, les URLs sans corrigé, l'absence de fuite dans les réponses préautorisées et l'en-tête `no-store`. Huit soumissions concurrentes sur le même dossier ont produit une seule écriture acceptée. Une nouvelle connexion a pu relire le résultat. Les tests Node ont également vérifié la garde de projet, la signature du JWT OAuth et la portée Firestore du jeton avec un transport simulé.

## Vérification avec la base Spark réelle

Le projet `deutsch-training-refonte-dev` est une base Firestore native Standard en région `europe-west9`, sans compte de facturation associé. Le scénario a été exécuté avec une API locale Node et **la vraie base Firestore Spark**. L'API utilise `batchGet` pour séparer les lectures authentifiées du chemin d'accès direct soumis au test anonyme. Les contrôles E04, le rejeu, la concurrence sur un dossier et la relecture ont réussi.

| Élèves simultanés | Résultats relus | p50 correction | p95 correction |
| ---: | ---: | ---: | ---: |
| 1 | 1/1 | 268,4 ms | 268,4 ms |
| 10 | 10/10 | 472,8 ms | 956,3 ms |
| 30 | 30/30 | 947,1 ms | 1 204,8 ms |
| 100 | 100/100 | 2 631,9 ms | 3 402,8 ms |

597 requêtes de contrôle ont été lancées. Ces mesures incluent le trajet réseau depuis l'API locale et ne représentent pas les performances d'un Worker hébergé.

## Essai Worker hébergé et Firestore Spark

Le Worker dédié `deutsch-training-firestore-dev-e224098` a été publié sur le compte Cloudflare Workers Free de la propriétaire. Un sous-domaine `workers.dev` DEV a été enregistré pour ce compte. La version d'essai Cloudflare était `88623df9-1160-4c4b-a429-f9117304dca1`. Le site scolaire et le QR code n'ont fait l'objet d'aucune opération. Les deux campagnes ont utilisé des données fictives uniquement.

Le Worker répond en HTTPS et refuse HTTP avant de traiter une connexion. Le vérificateur a confirmé le refus de lecture Firestore directe, les droits de restitution, le rejeu sans doublon et l'écriture unique en cas de concurrence. Les résultats se relisent après une nouvelle connexion.

| Élèves simultanés | Résultats relus | p50 correction | p95 correction |
| ---: | ---: | ---: | ---: |
| 1 | 1/1 | 293,5 ms | 293,5 ms |
| 10 | 10/10 | 370,3 ms | 853,5 ms |
| 30 | 30/30 | 629,4 ms | 1 074,1 ms |
| 100 | 100/100 | 1 335,8 ms | 1 672,1 ms |

La série principale représente 597 requêtes de contrôle, avec l'accès direct anonyme à Firestore. La série complémentaire de 400 requêtes, réalisée avec un client HTTP persistant par élève, a également permis de relire **100/100** résultats. Son p50 était de **1 102,3 ms** et son p95 de **1 213,2 ms** à 100. L'objectif indicatif F02 de p95 inférieur à 1 s à 100 élèves n'est pas atteint dans ces essais de l'API. Les validations sur les appareils cibles et dans la PWA restent à faire.

Cloudflare a relevé **1 006 requêtes** pour le Worker DEV, diagnostics inclus, sans erreur d'invocation. CPU médian **0,93 ms**, p99 **3,79 ms**, maximum observé **5,27 ms**. Ces valeurs sont sous les plafonds Free de 100 000 requêtes/jour et 10 ms de CPU par requête.

La base Firestore Spark est restée sans compte de facturation associé. La clé de service de la campagne a été révoquée après le test. Aucune option payante ni R2 n'a été activée. [Limites Workers Free](https://developers.cloudflare.com/workers/platform/limits/) · [Quotas Firestore](https://firebase.google.com/docs/firestore/quotas)

## Reproduction sur l'émulateur

Préparer un fichier JSON privé avec `DEV_ACCESS_KEY` (32 octets aléatoires encodés en hexadécimal), `DEV_RUN_ID` (16 octets aléatoires encodés en hexadécimal), `DEV_EXPIRES_AT` (date ISO 8601 avec fuseau), `prompt`, `answer` et `transcript`. Les trois textes doivent être entièrement fictifs. Créer un fichier dotenv hors du dépôt avec les trois valeurs `DEV_…`, `FIRESTORE_MODE=emulator` et `FIRESTORE_PROJECT_ID=demo-deutsch-training-e04`.

```sh
npx firebase-tools@15.38.1 emulators:start --only firestore \
  --project demo-deutsch-training-e04 --config infra/firebase/firebase.json

npx wrangler@4.171.1 dev --local --config infra/worker/wrangler.firestore-dev.jsonc \
  --ip 127.0.0.1 --port 8790 --env-file "$DT_E04_DOTENV"

node --test tests/firestore/firestore_dev.test.mjs
python tests/firestore/verifier_dev.py http://127.0.0.1:8790 demo-deutsch-training-e04 \
  "$DT_E04_JSON" --seed-emulator
```

Utiliser un nouvel ID de campagne lors d'un nouvel amorçage. Le script refuse tout autre projet local et n'effectue pas d'amorçage en mode hébergé.

## Reproduction sur l’environnement hébergé

1. Vérifier les deux sessions CLI et confirmer le plan Workers Free. Vérifier le projet Firebase existant `deutsch-training-refonte-dev`, l'absence de compte de facturation associé et la base Standard en mode natif. Vérifier [les règles fermées](../infra/firebase/firestore.rules) avec ce projet explicitement sélectionné.
2. Préparer l'identité de service exclusive `dt-e04-worker` avec accès aux données Firestore du seul projet DEV. Injecter sa clé dans le secret `FIRESTORE_SERVICE_ACCOUNT_JSON` du Worker hébergé, avec les secrets temporaires de campagne, et prévoir sa révocation après l'essai. Amorcer la fiche `e04Fixtures/<DEV_RUN_ID>` par accès administrateur DEV, avec `prompt`, `answer` et `transcript` exclusivement synthétiques. Ne pas réutiliser la configuration ou les secrets d'un autre projet.
3. Déployer le [Worker Firestore DEV](../infra/worker/wrangler.firestore-dev.jsonc) sur le compte Free de la propriétaire, avec `FIRESTORE_PROJECT_ID` explicitement renseigné et l'URL `workers.dev` DEV. Exécuter le même scénario en ligne, relever les latences, les erreurs, le CPU et les opérations Firestore. Le feu vert du parcours complet reste conditionné aux mesures réelles.
