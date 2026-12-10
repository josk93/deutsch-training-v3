#!/usr/bin/env bash
# Publication sur le site scolaire du candidat c025164, validé pour Apps Script 17.

set -euo pipefail
dt_site=dt-7k4m9x2q8v6n3r5w
dt_base=0e2eeda198a47c67
dt_url="https://$dt_site.web.app"
dt_tmp=$(mktemp -d)
trap 'rm -rf -- "$dt_tmp"' EXIT
cd "$dt_tmp"
curl -fsS --retry 2 "$dt_url/api.js" -o api.js
dt_script=$(node --input-type=module -e 'import { readFileSync } from "node:fs"; const m=readFileSync("api.js","utf8").match(/https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec/); if(!m || !m[0].includes("r65YXO_KfR_P/exec")) process.exit(1); console.log(m[0]);')
if ! curl -fsSL --max-time 40 -H 'Content-Type: text/plain; charset=utf-8' --data '{"action":"dtPalette"}' "$dt_script" -o version-script.json || ! node -e 'let r; try { r = require("./version-script.json"); } catch { process.exit(1); } if (r?.ok !== true || r.revision !== "c025164") process.exit(1);'; then
  printf '%s\n' "Publie d’abord le nouveau Code.gs sur le déploiement Apps Script existant, puis relance cette commande." >&2
  exit 1
fi
if ! gcloud auth print-access-token --quiet >/dev/null; then
  printf '%s\n' "Connecte ton compte dans Cloud Shell avec gcloud auth login, puis relance cette commande." >&2
  exit 1
fi
mkdir hosting
curl -fsS --retry 2 "$dt_url/index.html" -o hosting/index.html
curl -fsS --retry 2 "$dt_url/listes-eleve.js" -o listes-actuelles.js
if printf '%s\n' '8f0e5324f69f6b8d1d29a49cdfd289af70859b0c2cbc2e8dd59de71fe9eb23ed  hosting/index.html' '86e2b935cd7b248abd28b2219d31761797c7a17c028e7a0aefdf8bfd84476066  listes-actuelles.js' | sha256sum --check --status; then
  printf '%s\n' "La mise à jour est déjà en ligne et les deux fichiers publics correspondent."
  exit 0
fi
if ! printf '%s\n' '41fd6a502c3986f085b62f933aa2f793e211be8d8a5a300755c77f9a0f927312  hosting/index.html' '6cf462ef81008238a0d30edb279cfcf1d39341357d4761c988d900b2353ded82  listes-actuelles.js' | sha256sum --check --status; then
  printf '%s\n' "Le site a changé depuis la préparation. Il faut ajuster la mise en ligne à la version actuelle." >&2
  exit 1
fi
git init -q code
git -C code fetch -q --depth=1 https://github.com/josk93/deutsch-training-v3.git c0251649cfb30359e5f5a19e42d1bc3cfd78ecf4
git -C code -c advice.detachedHead=false checkout -q --detach FETCH_HEAD
printf '%s\n' '41fd6a502c3986f085b62f933aa2f793e211be8d8a5a300755c77f9a0f927312  hosting/index.html' '6cf462ef81008238a0d30edb279cfcf1d39341357d4761c988d900b2353ded82  listes-actuelles.js' | sha256sum --check --status
patch --batch --fuzz=0 --silent -d hosting -p1 <<'DT_DELTA'
--- a/index.html
+++ b/index.html
@@ -205,9 +205,33 @@
   color: white;
   font-weight: 600;
 }
-#listesPubliees #veganesButton{margin:0 0 .75rem}
-#boutonsListes .module{display:block;width:100%;margin-bottom:.75rem}
-#boutonsListes .module strong{display:block;font-size:1.15rem}
+
+
+:is(#accueil,#pinForm,#installDialog[open],#boutonsListes):not([hidden]) {
+  display: grid;
+  grid-template-columns: repeat(2, minmax(0, 1fr));
+  gap: .5rem;
+  min-inline-size: 0;
+}
+:is(#accueil,#pinForm,#installDialog[open],#boutonsListes) > button {
+  box-sizing: border-box;
+  inline-size: 100%;
+  min-inline-size: 0;
+  min-block-size: 44px;
+  margin: 0;
+  padding: .55rem .65rem;
+  white-space: normal;
+  overflow-wrap: anywhere;
+}
+:is(#accueil,#pinForm,#installDialog[open],#boutonsListes) > button[hidden] { display: none; }
+
+:is(#accueil,#pinForm,#installDialog[open]) > :not(button) {
+  grid-column: 1 / -1;
+  min-inline-size: 0;
+}
+#accueil .module :is(h2,strong){display:block;font-size:1.05rem}
+#accueil .module :is(p,span){font-size:.875rem}
+#accueil .module p{margin:.3rem 0 0}
 </style>
 </head>

@@ -284,7 +308,8 @@

   <section id="listesPubliees" aria-labelledby="titreListesPubliees" hidden>
   <h2 id="titreListesPubliees">Listes de ma classe</h2>
-  <button id="veganesButton"
+  <div id="boutonsListes">
+    <button id="veganesButton"
             class="module"
             onclick="lancerModule('VeganesLeben')"
             hidden>
@@ -294,7 +319,7 @@
       <p>Vocabulaire, exercices, jeux et tests</p>

     </button>
-  <div id="boutonsListes"></div>
+  </div>
 </section>

   <button id="installLink"
@@ -417,6 +442,7 @@

 <script src="/listes-eleve.js"></script>
 <script src="/api.js"></script>
+<script>dtChargerPaletteEleve();</script>

 <script>

DT_DELTA
node --input-type=module <<'DT_CLIENT'
import { readFileSync, writeFileSync } from 'node:fs';
import { scriptPalette } from './code/apps/admin-sheets/listes/palette.mjs';
const client = readFileSync('code/apps/admin-sheets/listes/listes-eleve.js', 'utf8');
writeFileSync('hosting/listes-eleve.js', scriptPalette + '\n' + client);
DT_CLIENT
printf '%s\n' '8f0e5324f69f6b8d1d29a49cdfd289af70859b0c2cbc2e8dd59de71fe9eb23ed  hosting/index.html' '86e2b935cd7b248abd28b2219d31761797c7a17c028e7a0aefdf8bfd84476066  hosting/listes-eleve.js' | sha256sum --check --status
dt_outil=code/apps/admin-sheets/listes/hebergement-firebase.mjs
node "$dt_outil" inspecter "$dt_site" "$dt_base" >/dev/null
node "$dt_outil" preparer "$dt_site" "$dt_base" hosting > version-firebase.json
dt_version=$(node -p 'require("./version-firebase.json").preparee.split("/").pop()')
node "$dt_outil" publier "$dt_site" "$dt_base" "$dt_version"
for dt_tentative in $(seq 1 8); do
  if curl -fsS --max-time 10 "$dt_url/?controle=$dt_version-$dt_tentative" -o accueil-public.html &&
     curl -fsS --max-time 10 "$dt_url/index.html?controle=$dt_version-$dt_tentative" -o index-public.html &&
     curl -fsS --max-time 10 "$dt_url/listes-eleve.js?controle=$dt_version-$dt_tentative" -o client-public.js &&
     cmp -s accueil-public.html hosting/index.html && cmp -s index-public.html hosting/index.html &&
     cmp -s client-public.js hosting/listes-eleve.js; then
    printf 'Mise en ligne et fichiers publics vérifiés (%s).\n' "$dt_version"
    exit 0
  fi
  sleep 3
done
printf 'Version Firebase activée (%s). La vérification publique reste à faire.\n' "$dt_version" >&2
exit 1
