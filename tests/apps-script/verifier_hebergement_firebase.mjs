import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";
import { heberger } from "../../apps/admin-sheets/listes/hebergement-firebase.mjs";

const site = "exemple-test";
const identifiantCourant = "f0123456781b696f";
const courante = `sites/${site}/versions/${identifiantCourant}`;
const prochaine = `sites/${site}/versions/abcd0000`;
const config = { rewrites: [{ glob: "**", path: "/index.html" }] };
const dossier = mkdtempSync(join(tmpdir(), "dt-hebergement-"));
const appels = [];
const envoyes = [];
let enLigne = courante;
let finalisee = false;
let fichierParHash;

const json = contenu => Response.json(contenu);
async function requete(adresse, { method, headers, body }, projetQuotaAttendu = site) {
  const url = new URL(adresse);
  const chemin = url.pathname;
  assert.equal(headers.Authorization, "Bearer essai");
  assert.equal(headers["x-goog-user-project"], projetQuotaAttendu);
  appels.push(method);
  if (method === "GET" && chemin.endsWith("/channels/live/releases")) return json({ releases: [{ version: { name: enLigne } }] });
  if (method === "GET" && chemin.endsWith(`/${courante}/files`)) {
    if (url.searchParams.get("pageToken")) return json({ files: [{ path: "/robots.txt", hash: "robots" }] });
    return json({ files: [{ path: "/index.html", hash: "ancien" }, { path: "api.js", hash: "api" }], nextPageToken: "page2" });
  }
  if (method === "GET" && chemin.endsWith(`/${courante}`)) return json({ config });
  if (method === "POST" && chemin.endsWith(`/sites/${site}/versions`)) {
    assert.deepEqual(JSON.parse(body), { config, labels: { "deutsch-training-base": identifiantCourant } });
    return json({ name: prochaine });
  }
  if (method === "POST" && chemin.endsWith(":populateFiles")) {
    const { files } = JSON.parse(body);
    assert.equal(files["/api.js"], "api");
    assert.equal(files["/robots.txt"], "robots");
    assert.notEqual(files["/index.html"], "ancien");
    assert.equal(Object.keys(files).length, 4);
    fichierParHash = [files["/index.html"], files["/listes-eleve.js"]];
    return json({ uploadUrl: "https://upload-firebasehosting.googleapis.com/fichiers", uploadRequiredHashes: fichierParHash });
  }
  if (url.host === "upload-firebasehosting.googleapis.com") {
    assert.ok(fichierParHash.includes(chemin.split("/").at(-1)));
    envoyes.push(gunzipSync(body).toString());
    return new Response("");
  }
  if (method === "PATCH" && chemin.endsWith(`/${prochaine}`)) {
    assert.equal(JSON.parse(body).status, "FINALIZED");
    finalisee = true;
    return json({ name: prochaine });
  }
  if (method === "GET" && chemin.endsWith(`/${prochaine}`)) {
    return json({ status: finalisee ? "FINALIZED" : "CREATED", labels: { "deutsch-training-base": identifiantCourant } });
  }
  if (method === "POST" && chemin.endsWith("/channels/live/releases")) {
    enLigne = url.searchParams.get("versionName");
    return json({ version: { name: enLigne } });
  }
  throw Error(`Requête inattendue : ${method} ${chemin}`);
}

try {
  writeFileSync(join(dossier, "index.html"), "Nouvel accueil");
  writeFileSync(join(dossier, "listes-eleve.js"), "Nouveau catalogue");
  const options = { site, base: identifiantCourant, jeton: "essai", requete };
  await assert.rejects(heberger({ ...options, base: "1b696f", action: "preparer", argument: dossier }), /version Firebase en ligne a changé/);
  const lecture = await heberger({ ...options, action: "inspecter" });
  assert.deepEqual(lecture.fichiers, ["/index.html", "/api.js", "/robots.txt"]);
  assert.ok(appels.every(methode => methode === "GET"));
  await heberger({
    ...options, action: "inspecter", projetQuota: "projet-consommateur",
    requete: (adresse, choix) => requete(adresse, choix, "projet-consommateur"),
  });
  const candidat = await heberger({ ...options, action: "preparer", argument: dossier });
  assert.equal(candidat.preparee, prochaine);
  assert.deepEqual(envoyes, ["Nouvel accueil", "Nouveau catalogue"]);
  assert.equal(enLigne, courante);
  const resultat = await heberger({ ...options, action: "publier", argument: "abcd0000" });
  assert.equal(resultat.publiee, prochaine);
  await assert.rejects(heberger({ ...options, action: "publier", argument: "abcd0000" }), /version Firebase en ligne a changé/);
  console.log("Hosting : projet de quota, inspection seule, conservation des fichiers et réglages, préparation puis publication explicite vérifiés.");
} finally {
  rmSync(dossier, { recursive: true, force: true });
}
