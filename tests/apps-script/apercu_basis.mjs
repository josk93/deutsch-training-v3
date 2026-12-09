import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { join } from "node:path";
import { lireListe, rendreListe } from "../../apps/admin-sheets/listes/coeur.mjs";
import { pageAtelier, pageListes } from "../../apps/admin-sheets/listes/pages.mjs";
import { creerCatalogue } from "./listes_dev.mjs";
import { creerSimulation } from "./simulation.mjs";

const [dossier, ...scripts] = process.argv.slice(2);
if (!dossier || scripts.length !== 3) {
  console.error("Usage : node tests/apps-script/apercu_basis.mjs dossier-interface Code.gs Security.gs Suivi.gs");
  process.exit(2);
}

const accueil = readFileSync(join(dossier, "Index.html"), "utf8");
const module = readFileSync(join(dossier, "Basisvokabeln.html"), "utf8");
const catalogue = creerCatalogue(process.env.BASIS_PREVIEW_LISTES || join(dossier, "listes-dev.json"));
const pont = accueil.match(/const BRIDGE = `([\s\S]*?)`;/)?.[1]?.replaceAll("\\/", "/");
if (!pont) throw Error("Pont du module introuvable dans l’accueil transmis.");
const bandeau = `<style>#veganesButton{display:none!important}.dev-info{margin:0;padding:.6rem 1rem;background:#fff2cf;color:#32280e;font-size:1rem;text-align:center}#lienListesClasse:not([hidden]){display:block;margin:.75rem 0}</style>
<p class="dev-info">Aperçu DEV · Compte fictif Camille · Seconde · PIN 0257<br>
<a href="/atelier">Ajouter une liste</a></p>`;
const lienListes = '<a id="lienListesClasse" href="/listes" hidden>Listes de ma classe</a>';
const index = accueil.replace(/<body\b[^>]*>/i, ouverture => ouverture + bandeau)
  .replace('<section id="niveauPanel" hidden>', `${lienListes}\n<section id="niveauPanel" hidden>`)
  .replace("function accueil(r) {", "function accueil(r) {\n  el('lienListesClasse').hidden = !r.listesDisponibles;")
  .replace("function effacerSession() {", "function effacerSession() {\n  el('lienListesClasse').hidden = true;");
const api = chemin => `async function dtApi(action, args = {}) {
  const reponse = await fetch(${JSON.stringify(chemin)}, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, ...args }), cache: 'no-store' });
  if (!reponse.ok) throw Error('Aperçu indisponible.');
  return reponse.json();
}`;
const scriptsServeur = new Map([
  ["/", ["text/html; charset=utf-8", index]],
  ["/atelier", ["text/html; charset=utf-8", pageAtelier()]],
  ["/listes", ["text/html; charset=utf-8", pageListes()]],
  ["/listes-dev.js", ["text/javascript; charset=utf-8", Buffer.concat([
    readFileSync(new URL("../../apps/admin-sheets/listes/atelier.js", import.meta.url)),
    readFileSync(new URL("./listes_dev.js", import.meta.url)),
  ])]],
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
const { envoyer, identifier } = creerSimulation(scripts, (fichier, eleve, session) => {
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

function traiter(chemin, corps) {
  if (chemin === "/api") {
    const resultat = envoyer(corps);
    if (resultat?.ok && typeof resultat.classe === "string") {
      resultat.listesDisponibles = catalogue.pourClasse(resultat.classe).length > 0;
    }
    return [200, resultat];
  }
  const demande = JSON.parse(corps);
  if (chemin.startsWith("/api/atelier/")) {
    try {
      const liste = chemin.endsWith("/apercu") ? lireListe(demande) : catalogue.ajouter(demande);
      return [200, { ok: true, liste }];
    } catch (erreur) {
      if (erreur.code) throw erreur;
      return [400, { ok: false, message: erreur.message }];
    }
  }

  const eleve = identifier(demande.session);
  if (!eleve) return [401, { ok: false, message: "Session expirée. Reconnecte-toi depuis l’accueil." }];
  if (chemin === "/api/listes") {
    const listes = catalogue.pourClasse(eleve.classe).map(({ id, titre, mots }) => ({ id, titre, entrees: mots.length }));
    return [200, { ok: true, listes }];
  }

  const liste = catalogue.chercher(chemin.slice("/api/listes/".length));
  if (!liste || !liste.niveaux.includes(eleve.classe)) {
    return [403, { ok: false, message: "Cette liste n’est pas disponible pour ta classe." }];
  }
  if (demande.action === "ouvrir") {
    return [200, { ok: true, html: rendreListe(module, pont, liste, eleve, demande.session) }];
  }
  if (!["saveActivity", "getProgress"].includes(demande.action)) {
    return [400, { ok: false, message: "Action inconnue." }];
  }
  const resultat = envoyer(corps, liste.id);
  if (resultat.progress?.weeks) resultat.progress.weeks = resultat.progress.weeks.slice(0, 1);
  return [200, resultat];
}

const serveur = createServer(async (requete, reponse) => {
  const url = new URL(requete.url, "http://127.0.0.1");
  const chemin = url.pathname;
  if (requete.method === "GET" && chemin === "/api.js") {
    const liste = url.searchParams.get("liste");
    if (liste && !catalogue.chercher(liste)) return terminer(reponse, 404, "text/plain", "Liste introuvable.");
    terminer(reponse, 200, "text/javascript; charset=utf-8", api(liste ? `/api/listes/${liste}` : "/api"));
    return;
  }
  const ressource = scriptsServeur.get(chemin);
  if (requete.method === "GET" && ressource) {
    terminer(reponse, 200, ...ressource);
    return;
  }
  const routeApi = /^(?:\/api|\/api\/atelier\/(?:apercu|publier)|\/api\/listes(?:\/[a-f0-9-]{36})?)$/.test(chemin);
  if (requete.method !== "POST" || !routeApi) {
    terminer(reponse, 404, "text/plain; charset=utf-8", "Page introuvable.");
    return;
  }
  if (chemin !== "/api" && requete.headers["content-type"]?.split(";")[0] !== "application/json") {
    terminer(reponse, 415, "application/json", JSON.stringify({ ok: false, message: "Format attendu : JSON." }));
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
    const [statut, resultat] = traiter(chemin, corps);
    terminer(reponse, statut, "application/json", JSON.stringify(resultat));
  } catch {
    terminer(reponse, 400, "application/json", JSON.stringify({ ok: false, message: "Requête invalide." }));
  }
});

const port = Number(process.env.BASIS_PREVIEW_PORT || 3000);
const adresse = process.env.BASIS_PREVIEW_HOST || "127.0.0.1";
serveur.listen(port, adresse, () => console.log(`Aperçu DEV Basisvokabeln disponible sur ${adresse}:${port}`));
