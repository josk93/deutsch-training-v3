# Worker de test E04

Ce répertoire configure uniquement `deutsch-training-e04-dev-2ab89ee`. Il utilise un Worker, des secrets et un Durable Object SQLite Free. Le prototype est décrit dans le [rapport d'essai](../../docs/ESSAI_CLOUDFLARE_E04.md).

## Exécution locale

Créer un fichier JSON privé hors du dépôt avec quatre variables :

| Variable | Valeur de test |
| --- | --- |
| `DEV_ACCESS_KEY` | 32 octets aléatoires encodés en 64 caractères hexadécimaux |
| `DEV_ANSWER` | Réponse synthétique non vide de 160 caractères maximum |
| `DEV_TRANSCRIPT` | Transcription synthétique non vide de 1 024 caractères maximum |
| `DEV_EXPIRES_AT` | Date d'expiration ISO 8601, avec fuseau explicite |

Créer un fichier dotenv privé avec les mêmes variables pour l'émulateur. Depuis la racine :

```sh
npx wrangler@4.171.1 dev --local --config infra/worker/wrangler.jsonc \
  --ip 127.0.0.1 --port 8787 --env-file "$DT_E04_DOTENV" --persist-to "$DT_E04_STATE"

python tests/e04/verifier_essai.py http://127.0.0.1:8787 "$DT_E04_JSON"
```

## Essai en ligne

Après connexion au compte DEV Free et vérification de l'absence de moyen de paiement, exécuter `wrangler deploy` avec ce fichier de configuration et `--secrets-file "$DT_E04_JSON"`. Le nom du Worker doit être réservé au projet de test et vérifié dans ce compte. Passer son URL `workers.dev` au script de contrôle. Le script limite sa destination à localhost ou au nom exact du Worker DEV sur `workers.dev` et suit zéro redirection.

L'accès est fermé à l'expiration des secrets. Régénérer la clé et renouveler le corpus fictif pour une nouvelle campagne. Les métriques GraphQL Cloudflare du Worker donnent les quantiles CPU en microsecondes.
