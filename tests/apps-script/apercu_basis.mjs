import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { join } from "node:path";
import { creerSimulation } from "./simulation.mjs";

const [dossier, ...scripts] = process.argv.slice(2);
if (!dossier || scripts.length !== 3) {
  console.error("Usage : node tests/apps-script/apercu_basis.mjs dossier-interface Code.gs Security.gs Suivi.gs");
  process.exit(2);
}

const accueil = readFileSync(join(dossier, "Index.html"), "utf8");
const module = readFileSync(join(dossier, "Basisvokabeln.html"), "utf8");
const bandeau = `<style>#veganesButton{display:none!important}.dev-info{margin:0;padding:.6rem 1rem;background:#fff2cf;color:#32280e;font-size:1rem;text-align:center}</style>
<p class="dev-info">Aperçu DEV · Compte fictif Camille · Seconde · PIN 0257</p>`;
const index = accueil.replace(/<body\b[^>]*>/i, ouverture => ouverture + bandeau);
const api = `async function dtApi(action, args = {}) {
  const reponse = await fetch('/api', { method: 'POST', body: JSON.stringify({ action, ...args }), cache: 'no-store' });
  if (!reponse.ok) throw Error('Aperçu indisponible.');
  return reponse.json();
}`;
const scriptsServeur = new Map([
  ["/", ["text/html; charset=utf-8", index]],
  ["/api.js", ["text/javascript; charset=utf-8", api]],
]);
for (const [nom, mime] of [
  ["manifest.webmanifest", "application/manifest+json"],
  ["sw.js", "text/javascript"],
  ["icon-192.png", "image/png"],
  ["icon-512.png", "image/png"],
]) {
  scriptsServeur.set(`/${nom}`, [mime, readFileSync(join(dossier, nom))]);
}

const entites = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const { envoyer } = creerSimulation(scripts, (fichier, eleve, session) => {
  if (fichier !== "Basisvokabeln") throw Error("Ce module ne fait pas partie de cet aperçu.");
  const valeurs = { "eleve.id": eleve.id, "eleve.prenom": eleve.prenom, "eleve.classe": eleve.classe, session };
  return module.replace(/<\?=\s*(eleve\.(?:id|prenom|classe)|session)\s*\?>/g,
    (_, cle) => String(valeurs[cle]).replace(/[&<>"']/g, caractere => entites[caractere]));
});

const types = {
  "Cache-Control": "no-store",
  "Content-Security-Policy": "default-src 'self'; connect-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-src 'self' about:; object-src 'none'; base-uri 'none'; form-action 'self'",
  "X-Content-Type-Options": "nosniff",
};
function terminer(reponse, statut, mime, contenu) {
  reponse.writeHead(statut, { ...types, "Content-Type": mime });
  reponse.end(contenu);
}

const serveur = createServer(async (requete, reponse) => {
  const chemin = new URL(requete.url, "http://127.0.0.1").pathname;
  const ressource = scriptsServeur.get(chemin);
  if (requete.method === "GET" && ressource) {
    terminer(reponse, 200, ...ressource);
    return;
  }
  if (requete.method !== "POST" || chemin !== "/api") {
    terminer(reponse, 404, "text/plain; charset=utf-8", "Page introuvable.");
    return;
  }

  try {
    let corps = "";
    requete.setEncoding("utf8");
    for await (const bloc of requete) {
      corps += bloc;
      if (corps.length > 20000) {
        terminer(reponse, 413, "application/json", JSON.stringify({ ok: false, message: "Requête trop longue." }));
        return;
      }
    }
    terminer(reponse, 200, "application/json", JSON.stringify(envoyer(corps)));
  } catch {
    terminer(reponse, 400, "application/json", JSON.stringify({ ok: false, message: "Requête invalide." }));
  }
});

const port = Number(process.env.BASIS_PREVIEW_PORT || 3000);
const adresse = process.env.BASIS_PREVIEW_HOST || "127.0.0.1";
serveur.listen(port, adresse, () => console.log(`Aperçu DEV Basisvokabeln disponible sur ${adresse}:${port}`));
