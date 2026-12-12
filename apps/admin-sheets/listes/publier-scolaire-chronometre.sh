#!/usr/bin/env bash
set -euo pipefail

usage() {
  printf '%s\n' 'Usage : bash deployer-chronometre.sh preparer ID_CLASSEUR | publier'
}

mode=${1:-}
case "$mode" in
  preparer) [[ $# == 2 && $2 =~ ^[[:alnum:]_-]{25,}$ ]] || { usage >&2; exit 2; } ;;
  publier) [[ $# == 1 ]] || { usage >&2; exit 2; } ;;
  *) usage >&2; exit 2 ;;
esac

revision=7e7fc34586d7a7c6e51ee396b4819a5a04eb4566
revision_courte=${revision:0:7}
site=dt-7k4m9x2q8v6n3r5w
base=9bc11c93045e4861
url="https://$site.web.app"
repertoire_initial=$PWD
dossier=$(mktemp -d)
trap 'rm -rf -- "$dossier"' EXIT
code="$dossier/code"

telecharger_code() {
  git init -q "$code"
  git -C "$code" fetch -q --depth=1 https://github.com/josk93/deutsch-training-v3.git "$revision"
  git -C "$code" -c advice.detachedHead=false checkout -q --detach FETCH_HEAD
}

if [[ "$mode" == preparer ]]; then
  telecharger_code
  sortie=$(mktemp -d "$repertoire_initial/Deutsch-Training-chronometre.XXXXXX")
  node "$code/apps/admin-sheets/listes/preparer-code-scolaire.mjs" "$2" "$sortie/Code.gs.txt" "$revision_courte"
  cp "$code/apps/admin-sheets/listes/TableauDeBord.gs" "$sortie/TableauDeBord.gs.txt"
  node --check < "$sortie/Code.gs.txt"
  printf 'Fichiers Apps Script prêts dans %s\n' "$sortie"
  exit
fi

cd "$dossier"
curl -fsS --max-time 20 "$url/api.js" -o api.js
script=$(node --input-type=module -e '
  import { readFileSync } from "node:fs";
  const url = readFileSync("api.js", "utf8").match(/https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec/)?.[0];
  if (!url?.endsWith("r65YXO_KfR_P/exec")) throw Error("Le déploiement Apps Script ne correspond pas au site scolaire attendu.");
  console.log(url);
')
curl -fsSL --max-time 40 -H 'Content-Type: text/plain; charset=utf-8' --data '{"action":"dtPalette"}' "$script" -o apps-script.json
if ! node -e 'const r = require("./apps-script.json"); process.exit(r.ok === true && r.revision === process.argv[1] ? 0 : 1)' "$revision_courte"; then
  printf '%s\n' "Le site utilise encore l’ancienne version Apps Script. Déploie d’abord la révision $revision_courte dans le déploiement existant." >&2
  exit 1
fi

empreintes_nouvelles() {
  printf '%s\n' \
    "2824d6da495bfdf8a9def44f1ebe7badea507b3cd1fe5e5d5f13a9be8539c0c9  $1" \
    "2170e9b94e8730f9390b548f9a8cede052223c8390c15225747f78d0526716b0  $2" | sha256sum --check --status
}

curl -fsS --max-time 20 "$url/index.html" -o index.html
curl -fsS --max-time 20 "$url/listes-eleve.js" -o listes-eleve.js
if empreintes_nouvelles index.html listes-eleve.js; then
  printf '%s\n' 'Mise en ligne déjà vérifiée.'
  exit 0
fi
if ! printf '%s\n' \
  '8f0e5324f69f6b8d1d29a49cdfd289af70859b0c2cbc2e8dd59de71fe9eb23ed  index.html' \
  '86e2b935cd7b248abd28b2219d31761797c7a17c028e7a0aefdf8bfd84476066  listes-eleve.js' | sha256sum --check --status; then
  printf '%s\n' 'Les fichiers scolaires ont changé depuis la préparation. Publication annulée.' >&2
  exit 1
fi
if ! gcloud auth print-access-token --quiet >/dev/null; then
  printf '%s\n' 'Cloud Shell doit être connecté à un compte autorisé à publier sur Firebase.' >&2
  exit 1
fi

telecharger_code
outils="$code/apps/admin-sheets/listes"
node "$outils/preparer.mjs" --actualiser-accueil index.html candidat
empreintes_nouvelles candidat/hosting/index.html candidat/hosting/listes-eleve.js
node "$outils/hebergement-firebase.mjs" preparer "$site" "$base" candidat/hosting > version-firebase.json
version=$(node -p 'require("./version-firebase.json").preparee.split("/").at(-1)')
node "$outils/hebergement-firebase.mjs" publier "$site" "$base" "$version"
for essai in 1 2 3 4 5; do
  if curl -fsS --max-time 12 "$url/?verification=$version-$essai" -o accueil-public.html &&
     curl -fsS --max-time 12 "$url/listes-eleve.js?verification=$version-$essai" -o listes-publiques.js &&
     empreintes_nouvelles accueil-public.html listes-publiques.js; then
    printf 'Mise en ligne vérifiée sur le QR scolaire. Version Firebase %s.\n' "$version"
    exit 0
  fi
  sleep 2
done
printf 'Firebase a activé la version %s. La vérification publique reste à effectuer.\n' "$version" >&2
exit 1
