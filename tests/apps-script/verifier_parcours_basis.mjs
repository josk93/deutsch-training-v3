import assert from "node:assert/strict";
import { creerSimulation } from "./simulation.mjs";

const fichiers = process.argv.slice(2);
if (fichiers.length !== 3) {
  console.error("Usage : node tests/apps-script/verifier_parcours_basis.mjs Code.gs Security.gs Suivi.gs");
  process.exit(2);
}

const { envoyer, eleves, feuilles } = creerSimulation(fichiers);
const post = donnees => envoyer(JSON.stringify(donnees));

function connexion(prenom, classe, pin) {
  const resultat = post({ action: "connexion", prenom, classe, pin });
  assert.equal(resultat.ok, true, resultat.message);
  return resultat.session;
}
const session = connexion("Camille", "Seconde", "0257");
const module = post({ action: "ouvrirModule", session, module: "Basisvokabeln" });
assert.deepEqual(module, { ok: true, html: "<p>Basisvokabeln · eleve-a</p>" });
console.log("Connexion et ouverture de Basisvokabeln : OK");

const activite = {
  id: "hebdo-test-1", seq: 1, start: Date.now() - 60_000, week: 1,
  label: "Test hebdomadaire semaine 1", status: "En cours",
  done: 1, total: 4, first: 1, score: 1, actions: 1, known: 0, seconds: 10, activeTiming: true,
};
const sauvegarder = activity => post({ action: "saveActivity", session, activity });
const enCours = sauvegarder(activite);
assert.equal(enCours.ok, true, enCours.message);
assert.equal(enCours.progress.done, 0);

const terminee = { ...activite, seq: 2, status: "Terminé", done: 4, first: 2, score: 3, actions: 5, seconds: 40 };
const sauvegarde = sauvegarder(terminee);
assert.equal(sauvegarde.ok, true, sauvegarde.message);
assert.equal(sauvegarde.progress.weeks[0].first, 50);
assert.equal(sauvegarde.progress.weeks[0].score, 75);
assert.equal(sauvegarde.progress.done, 1);
assert.equal(sauvegarde.progress.testing, 40);
assert.equal(feuilles.get("Suivi").lignes.length, 2);
console.log("Enregistrement du test et relecture des scores et de la durée : OK");

assert.deepEqual(sauvegarder(terminee), sauvegarde);
assert.deepEqual(sauvegarder(activite), sauvegarde);
const suivi = feuilles.get("Suivi").lignes;
assert.equal(suivi.length, 2);
assert.equal(suivi[1][0], "eleve-a:hebdo-test-1");
assert.equal(suivi[1][16], 2);
assert.equal(suivi[1][18], "eleve-a");
console.log("Rejeu sans doublon et ancienne version ignorée : OK");

const autreSession = connexion("Camille", "Première 1", "0348");
const autre = post({ action: "getProgress", session: autreSession });
assert.equal(autre.ok, true, autre.message);
assert.equal(autre.progress.done, 0);
assert.equal(autre.progress.testing, 0);
assert.deepEqual(post({ action: "deconnexion", session }), { ok: true });
eleves.lignes[1][1] = "Alex";
const nouvelleSession = connexion("Alex", "Seconde", "0257");
assert.deepEqual(post({ action: "getProgress", session: nouvelleSession }), sauvegarde);
console.log("Progression individuelle et résultat retrouvé après renommage et reconnexion : OK");
