import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { creerSimulation } from "./simulation.mjs";

const [dossier, securite, suivi, interfaceModule, suiviVeganes, interfaceVeganes] = process.argv.slice(2);
if (!dossier || !securite || !suivi || !interfaceModule || Boolean(suiviVeganes) !== Boolean(interfaceVeganes)) {
  console.error("Usage : node tests/apps-script/verifier_candidat_listes.mjs dossier-candidat Security.gs Suivi.gs Basisvokabeln.html [SuiviVeganesLeben.gs VeganesLeben.html]");
  process.exit(2);
}
const integration = join(dossier, "apps-script/ListesAjoutees.gs");
const fichiers = [join(dossier, "apps-script/Code.gs"), securite, suivi];
if (existsSync(integration)) fichiers.push(integration);
const gabarit = readFileSync(interfaceModule, "utf8");
const gabaritVeganes = interfaceVeganes ? readFileSync(interfaceVeganes, "utf8") : null;
if (suiviVeganes) fichiers.push(suiviVeganes);
const rendre = fichier => fichier === "VeganesLeben" ? gabaritVeganes : gabarit;
let adresseActive = "";
const simulation = creerSimulation(fichiers, rendre, { email: () => adresseActive, lireModule: rendre });
simulation.proprietes.set("DT_EMAIL_ENSEIGNANT", "prof@example.test");

function transmettre(contexte, action, parametres = {}) {
  return contexte.envoyer(JSON.stringify({ action, ...parametres }));
}
function connecter(contexte, classe, pin) {
  const resultat = transmettre(contexte, "connexion", { prenom: "Camille", classe, pin });
  assert.equal(resultat.ok, true, resultat.message);
  return resultat.session;
}

const seconde = connecter(simulation, "Seconde", "0257");
const premiere = connecter(simulation, "Première 1", "0348");
const saisie = { titre: "En classe", niveaux: ["Seconde"], vocabulaire: "das Heft\tle cahier\nder Stift\tle stylo" };

assert.match(simulation.executer("doGet", { parameter: { atelier: "1" } }).getContent(), /compte Google autorisé/);
assert.throws(() => simulation.executer("dtPublierListe", saisie), /enseignant/);
assert.throws(() => simulation.executer("dtOrganisationAccueil"), /enseignant/);
assert.throws(() => simulation.executer("dtModifierOrganisationAccueil", { action: "creer", titre: "Exercices" }), /enseignant/);
assert.equal(transmettre(simulation, "dtPublierListe", { session: seconde, ...saisie }).ok, false);
assert.equal(simulation.feuilles.has("DT_Listes_V3"), false);
adresseActive = "prof@example.test";
assert.match(simulation.executer("doGet", { parameter: { atelier: "1" } }).getContent(), /^(AtelierListes$|<!doctype html>[\s\S]*Atelier de listes)/);
assert.ok(simulation.executer("dtChargerListe", "Basisvokabeln").mots.length > 0);
if (interfaceVeganes) assert.equal(simulation.executer("dtChargerListe", "VeganesLeben").tailles.length, 3);
assert.equal(simulation.executer("dtPrevisualiserListe", saisie).mots.length, 2);
assert.equal(simulation.feuilles.has("DT_Listes_V3"), false);
const publiee = simulation.executer("dtPublierListe", saisie);
assert.equal(simulation.executer("dtPublierListe", saisie).id, publiee.id);
assert.equal(simulation.feuilles.get("DT_Listes_V3").lignes.length, 2);
console.log("Publication enseignant, aperçu en lecture seule et rejeu : OK");

const catalogue = transmettre(simulation, "dtCatalogueListes", { session: seconde });
assert.deepEqual(catalogue.listes, [{
  id: publiee.id, titre: "En classe", parties: 1, revision: 1, module: "", sousListes: [{ titre: "", mots: 2 }],
}]);
assert.deepEqual(transmettre(simulation, "dtCatalogueListes", { session: premiere }).listes, []);
assert.equal(transmettre(simulation, "dtOuvrirListe", { session: premiere, liste: publiee.id }).ok, false);
const ouverture = transmettre(simulation, "dtOuvrirListe", { session: seconde, liste: publiee.id });
assert.equal(ouverture.ok, true, ouverture.message);
assert.match(ouverture.html, /<h1>En classe<\/h1>/);
assert.match(ouverture.html, /const sizes=\[2\]/);
assert.match(ouverture.html, /le cahier/);
console.log("Ouverture du module pour la classe choisie : OK");

const activite = {
  id: "test-liste-1", seq: 2, week: 1, start: Date.now() - 15000,
  label: "Test hebdomadaire semaine 1", status: "Terminé",
  total: 2, done: 2, first: 1, score: 2, seconds: 15, activeTiming: true,
};
const sauvegarde = transmettre(simulation, "dtEnregistrerListe", { session: seconde, liste: publiee.id, activite });
assert.equal(sauvegarde.ok, true, sauvegarde.message);
assert.equal(sauvegarde.progress.weeks[0].first, 50);
assert.equal(sauvegarde.progress.weeks[0].score, 100);
assert.equal(sauvegarde.progress.testing, 15);
assert.deepEqual(transmettre(simulation, "dtEnregistrerListe", {
  session: seconde, liste: publiee.id, activite: { ...activite, seq: 1, first: 0 },
}), sauvegarde);
assert.equal(simulation.feuilles.get("DT_SuiviListes_V3").lignes.length, 2);
assert.equal(transmettre(simulation, "dtProgressionListe", { session: premiere, liste: publiee.id }).ok, false);
assert.equal(simulation.feuilles.has("Suivi"), false);

const redemarrage = creerSimulation(fichiers, rendre, { feuilles: simulation.feuilles, lireModule: rendre });
const nouvelleSession = connecter(redemarrage, "Seconde", "0257");
assert.deepEqual(transmettre(redemarrage, "dtCatalogueListes", { session: nouvelleSession }), catalogue);
assert.deepEqual(transmettre(redemarrage, "dtProgressionListe", { session: nouvelleSession, liste: publiee.id }), sauvegarde);
assert.equal(transmettre(redemarrage, "getProgress", { session: nouvelleSession }).progress.done, 0);
assert.equal(transmettre(redemarrage, "ouvrirModule", { session: nouvelleSession, module: "Basisvokabeln" }).ok, true);
console.log("Catalogue et scores relus depuis le classeur simulé, suivi historique préservé : OK");

const organiser = saisieOrganisation => simulation.executer("dtModifierOrganisationAccueil", saisieOrganisation);
const moduleA = organiser({ action: "creer", titre: "Thèmes" }).modules[0].id;
const moduleB = organiser({ action: "creer", titre: "Annexes" }).modules.find(module => module.titre === "Annexes").id;
organiser({ action: "deplacer", id: publiee.id, module: moduleA });
organiser({ action: "deplacer", id: "Basisvokabeln", module: moduleA });
organiser({ action: "renommer", id: moduleA, titre: "Vocabulaire de base" });
organiser({ action: "deplacer", id: publiee.id, module: moduleB });
const catalogueRange = transmettre(simulation, "dtCatalogueListes", { session: seconde });
assert.deepEqual(catalogueRange.modules, [
  { id: moduleB, titre: "Annexes" }, { id: moduleA, titre: "Vocabulaire de base" },
]);
assert.equal(catalogueRange.historiques.find(module => module.id === "Basisvokabeln").module, moduleA);
assert.equal(catalogueRange.listes[0].module, moduleB);
assert.deepEqual(transmettre(simulation, "dtCatalogueListes", { session: premiere }).modules,
  [{ id: moduleA, titre: "Vocabulaire de base" }]);
assert.deepEqual(transmettre(simulation, "dtProgressionListe", { session: seconde, liste: publiee.id }), sauvegarde);
const sousModule = organiser({ action: "creer", titre: "Médias", parent: moduleB }).modules.find(module => module.titre === "Médias");
const niveauSuivant = organiser({ action: "creer", titre: "Radio", parent: sousModule.id }).modules.find(module => module.titre === "Radio");
assert.equal(sousModule.parent, moduleB);
assert.equal(niveauSuivant.parent, sousModule.id);
assert.throws(() => organiser({ action: "creer", titre: "Orphelin", parent: "introuvable" }), /destination introuvable/u);
organiser({ action: "deplacer", id: publiee.id, module: niveauSuivant.id });
const connexionCatalogue = session => transmettre(simulation, "dtCatalogueListes", { session });
assert.deepEqual(connexionCatalogue(seconde).modules.filter(module => module.parent), structuredClone([sousModule, niveauSuivant]));
assert.equal(connexionCatalogue(seconde).listes[0].module, niveauSuivant.id);
assert.deepEqual(connexionCatalogue(premiere).modules, [{ id: moduleA, titre: "Vocabulaire de base" }]);
assert.throws(() => organiser({ action: "deplacerModule", id: moduleB, parent: niveauSuivant.id }), /en dehors/u);
assert.throws(() => organiser({ action: "deplacerModule", id: moduleB, parent: moduleB }), /en dehors/u);
assert.throws(() => organiser({ action: "deplacerModule", id: moduleB, parent: "introuvable" }), /destination introuvable/u);
assert.ok(!connexionCatalogue(seconde).modules.find(module => module.id === moduleB).parent);
organiser({ action: "deplacerModule", id: moduleB, parent: moduleA });
assert.equal(connexionCatalogue(seconde).modules.find(module => module.id === moduleB).parent, moduleA);
assert.equal(connexionCatalogue(seconde).listes[0].module, niveauSuivant.id);
assert.deepEqual(connexionCatalogue(premiere).modules, [{ id: moduleA, titre: "Vocabulaire de base" }]);
assert.deepEqual(transmettre(simulation, "dtProgressionListe", { session: seconde, liste: publiee.id }), sauvegarde);
organiser({ action: "deplacerModule", id: moduleB, parent: "" });
assert.ok(!connexionCatalogue(seconde).modules.find(module => module.id === moduleB).parent);
organiser({ action: "deplacer", id: "Basisvokabeln", module: sousModule.id });
const supprimer = (id, parent, confirmee = true) => organiser({ action: "supprimerModule", id, parent, confirmee });
assert.throws(() => supprimer(sousModule.id, moduleB, false), /Confirme/u);
assert.throws(() => supprimer(sousModule.id, ""), /a été déplacé/u);
assert.equal(connexionCatalogue(seconde).modules.find(module => module.id === sousModule.id).parent, moduleB);
supprimer(sousModule.id, moduleB);
const apresSuppressionSousModule = connexionCatalogue(seconde);
assert.ok(!apresSuppressionSousModule.modules.some(module => module.id === sousModule.id));
assert.equal(apresSuppressionSousModule.modules.find(module => module.id === niveauSuivant.id).parent, moduleB);
assert.equal(apresSuppressionSousModule.historiques.find(liste => liste.id === "Basisvokabeln").module, moduleB);
assert.equal(apresSuppressionSousModule.listes[0].module, niveauSuivant.id);
supprimer(moduleB, "");
const apresSuppressionRacine = connexionCatalogue(seconde);
assert.deepEqual(apresSuppressionRacine.modules, [{ id: niveauSuivant.id, titre: "Radio" }]);
assert.equal(apresSuppressionRacine.historiques.find(liste => liste.id === "Basisvokabeln").module, "");
assert.equal(apresSuppressionRacine.listes[0].module, niveauSuivant.id);
assert.deepEqual(transmettre(simulation, "dtProgressionListe", { session: seconde, liste: publiee.id }), sauvegarde);
organiser({ action: "deplacer", id: publiee.id, module: "" });
organiser({ action: "deplacer", id: "Basisvokabeln", module: "" });
assert.deepEqual(connexionCatalogue(seconde).modules, []);
console.log("Modules d’accueil : imbrication, déplacement, suppression, résultats et visibilité par classe : OK");

if (suiviVeganes) {
  const module = "VeganesLeben";
  const ouverture = transmettre(simulation, "ouvrirModule", { session: seconde, module });
  assert.equal(ouverture.ok, true, ouverture.message);
  assert.match(ouverture.html, /<h1>Veganes Leben<\/h1>/);
  assert.equal(transmettre(simulation, "ouvrirModule", { session: premiere, module }).ok, false);

  const activiteVeganes = {
    ...activite,
    id: "test-veganes-1",
    label: "Test de vocabulaire partie 1",
    actions: 3,
    known: 0,
  };
  const sauvegardeVeganes = transmettre(simulation, "saveVeganesActivity", { session: seconde, activity: activiteVeganes });
  assert.equal(sauvegardeVeganes.ok, true, sauvegardeVeganes.message);
  assert.equal(sauvegardeVeganes.progress.weeks[0].first, 50);
  assert.equal(sauvegardeVeganes.progress.weeks[0].score, 100);
  assert.equal(sauvegardeVeganes.progress.testing, 15);
  assert.deepEqual(transmettre(simulation, "saveVeganesActivity", {
    session: seconde, activity: { ...activiteVeganes, seq: 1, first: 0 },
  }), sauvegardeVeganes);
  const suiviHistorique = simulation.feuilles.get("Suivi_VeganesLeben");
  assert.equal(suiviHistorique.isSheetHidden(), true);
  assert.equal(suiviHistorique.lignes.length, 2);
  assert.equal(suiviHistorique.lignes[1][18], "eleve-a");
  assert.equal(transmettre(simulation, "getVeganesProgress", { session: premiere }).ok, false);
  transmettre(simulation, "deconnexion", { session: seconde });
  const apresReconnexion = connecter(simulation, "Seconde", "0257");
  assert.deepEqual(transmettre(simulation, "getVeganesProgress", { session: apresReconnexion }), sauvegardeVeganes);
  assert.deepEqual(transmettre(simulation, "dtProgressionListe", {
    session: apresReconnexion, liste: publiee.id,
  }), sauvegarde);
  assert.equal(simulation.feuilles.has("Suivi"), false);
  console.log("Veganes Leben : accès par classe, résultat relu après reconnexion et suivis séparés : OK");
}

simulation.eleves.lignes.push(["prepa-a", "Camille", "Prépa 1", "oui", "0561"], ["prepa-b", "Camille", "CPGE 2", "oui", "0562"]);
const prepas = [connecter(simulation, "Prépa 1", "0561"), connecter(simulation, "Prépa 2", "0562")];
const basis = "Basisvokabeln";
for (const session of prepas) {
  const module = transmettre(simulation, "dtCatalogueListes", { session }).historiques.find(item => item.id === basis);
  assert.equal(module.visible, false);
  const acces = transmettre(simulation, "ouvrirModule", { session, module: basis });
  assert.equal(acces.ok, false);
  assert.match(acces.message, /pas disponible pour ta classe/);
}
assert.equal(transmettre(simulation, "ouvrirModule", { session: premiere, module: basis }).ok, true);

const original = simulation.executer("dtChargerListe", basis);
let debut = 0;
const parties = Array.from(original.tailles, (taille, index) => {
  const vocabulaire = Array.from(original.mots.slice(debut, debut + taille), mot => mot.join("\t")).join("\n");
  debut += taille;
  return { titre: original.titresParties[index], vocabulaire };
});
parties[0].vocabulaire += "\nder Briefumschlag\tl’enveloppe";
const edition = simulation.executer("dtPublierListe", { id: basis, titre: original.titre, revision: original.revision, parties });
assert.equal(edition.versionMots, 2);
assert.equal(transmettre(simulation, "dtOuvrirListe", { session: premiere, liste: basis }).ok, true);
for (const session of prepas) {
  const module = transmettre(simulation, "dtCatalogueListes", { session }).historiques.find(item => item.id === basis);
  assert.equal(module.visible, false);
  assert.equal(transmettre(simulation, "dtOuvrirListe", { session, liste: basis }).ok, false);
}
console.log("Basisvokabeln : catalogue et ouverture refusés aux deux Prépas, y compris après édition du module.");
