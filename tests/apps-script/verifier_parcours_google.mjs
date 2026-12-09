import assert from "node:assert/strict";
import { creerSimulation } from "./simulation.mjs";
import { questionsIntrus, reponseCorrespond } from "../../apps/admin-sheets/listes/coeur.mjs";

const [assemblage] = process.argv.slice(2);
if (!assemblage) {
  console.error("Usage : node tests/apps-script/verifier_parcours_google.mjs fichier-Code.gs");
  process.exit(2);
}

let email = "";
const simulation = creerSimulation([assemblage], (html, eleve, session) => html.replace(
  /<\?=\s*(eleve\.(?:id|prenom|classe)|session)\s*\?>/g,
  (_, nom) => nom === "session" ? session : eleve[nom.slice(6)],
), { email: () => email });
const { executer, feuilles, proprietes } = simulation;
proprietes.set("DT_EMAIL_ENSEIGNANT", "prof@example.test");
const appeler = (action, args = {}) => executer("dtTransportEssai", JSON.stringify({ action, ...args }));
assert.throws(() => appeler("connexion"), /Accès au projet de test requis/);
assert.throws(() => executer("dtInventaireListes"), /Accès enseignant requis/);
assert.throws(() => executer("dtChargerListe", "inconnue"), /Accès enseignant requis/);
assert.throws(() => executer("dtChangerVisibiliteListe", { id: "inconnue", revision: 1, archivee: true }), /Accès enseignant requis/);
assert.throws(() => executer("dtSupprimerListe", { id: "inconnue", revision: 1, confirmee: true }), /Accès enseignant requis/);

email = "prof@example.test";
assert.match(executer("doGet").getContent(), /Atelier de listes/);
assert.match(executer("doGet", { parameter: { eleve: "1" } }).getContent(), /Listes de ma classe/);
const modules = executer("dtInventaireListes");
assert.deepEqual(Array.from(modules, module => module.titre), ["Basisvokabeln", "Veganes Leben"]);
for (const module of modules) {
  assert.equal(module.historique, true);
  const contenu = executer("dtChargerListe", module.id);
  assert.ok(contenu.mots.length > 0);
  assert.equal(contenu.tailles.reduce((somme, taille) => somme + taille, 0), contenu.mots.length);
  assert.equal(contenu.titresParties.length, contenu.tailles.length);
  assert.throws(() => executer("dtSupprimerListe", { id: module.id, revision: 1, confirmee: true }), /liste importée/);
}
const liste = executer("dtPublierListe", {
  titre: "Au collège", niveaux: ["Seconde"], vocabulaire: "das Heft\tle cahier\nder Stift\tle stylo",
});

function connecter(classe, pin) {
  const reponse = appeler("connexion", { prenom: "Camille", classe, pin });
  assert.equal(reponse.ok, true, reponse.message);
  return reponse.session;
}

const seconde = connecter("Seconde", "0257");
const premiere = connecter("Première 1", "0348");
assert.equal(appeler("dtCatalogueListes", { session: premiere }).listes.length, 0);
assert.match(appeler("dtOuvrirListe", { session: seconde, liste: liste.id }).html, /<h1>Au collège<\/h1>/);
const activite = {
  id: "essai-google-1", seq: 1, week: 1, start: Date.now(),
  label: "Test hebdomadaire semaine 1", status: "Terminé", activeTiming: true,
  seconds: 11, first: 1, done: 2, total: 2, score: 2,
};
const note = appeler("dtEnregistrerListe", { session: seconde, liste: liste.id, activite });
assert.equal(note.progress.weeks[0].score, 100);
const suivi = feuilles.get("DT_SuiviListes_V3").lignes;
// Relire une écriture produite avec le format antérieur à la colonne « Partie ».
suivi[0].splice(12);
suivi[1].splice(12);
assert.deepEqual(appeler("dtProgressionListe", { session: seconde, liste: liste.id }), note);

const catalogue = feuilles.get("DT_Listes_V3").lignes;
const origine = JSON.parse(catalogue[1][1]);
delete origine.revision;
delete origine.versionMots;
catalogue[1][1] = JSON.stringify(origine);
const aModifier = executer("dtChargerListe", liste.id);
assert.equal(aModifier.revision, 1);
const memeVocabulaire = { ...aModifier, titre: "Matériel", vocabulaire: "das Heft\tle cahier\nder Stift\tle stylo" };
const renommee = executer("dtPublierListe", memeVocabulaire);
assert.equal(renommee.id, liste.id);
assert.equal(renommee.versionMots, 1);
assert.equal(renommee.revision, 2);
assert.deepEqual(appeler("dtProgressionListe", { session: seconde, liste: liste.id }), note);
assert.deepEqual(executer("dtPublierListe", memeVocabulaire), renommee);
assert.throws(() => executer("dtPublierListe", { ...memeVocabulaire, titre: "Autre titre" }), /Recharge-la/);

const vocabulaire = Array.from({ length: 350 }, (_, index) => `Wort ${index}\t${"é".repeat(165)} ${index}`).join("\n");
const saisieLongue = {
  titre: "Liste longue", niveaux: ["Seconde"], vocabulaire, motsParPartie: "120",
  titresParties: ["Objets", "", "Révision"],
};
const longue = executer("dtPublierListe", saisieLongue);
assert.equal(executer("dtPublierListe", saisieLongue).id, longue.id);
assert.ok(feuilles.get("DT_Listes_V3").lignes.at(-1).length > 3);
const htmlLong = appeler("dtOuvrirListe", { session: seconde, liste: longue.id }).html;
assert.match(htmlLong, /const sizes=\[120,120,110\]/);
assert.match(htmlLong, /Objets · 120 mots/);
assert.match(htmlLong, /Révision · 110 mots/);
const scorePartie = appeler("dtEnregistrerListe", {
  session: seconde, liste: longue.id,
  activite: { ...activite, id: "essai-partie-2", label: "Test hebdomadaire partie 2", week: 2, tentatives: [1, 1] },
});
assert.equal(scorePartie.progress.done, 1);
assert.equal(scorePartie.progress.weeks[0].score, null);
assert.equal(scorePartie.progress.weeks[1].score, 100);
assert.deepEqual(Array.from(scorePartie.progress.weeks[1].tauxEssais), [50, 100]);
assert.equal(scorePartie.progress.weeks[2].score, null);
assert.deepEqual(appeler("dtProgressionListe", { session: seconde, liste: liste.id }), note);

for (const [correcte, sansMajuscule] of [["das Haus", "das haus"], ["viel Geld", "viel geld"], ["nach Deutschland", "nach deutschland"]]) {
  assert.equal(reponseCorrespond(correcte, correcte, true), true);
  assert.equal(reponseCorrespond(sansMajuscule, correcte, true), false);
  assert.equal(reponseCorrespond(sansMajuscule, correcte, false), true);
}
const exemplesIntrus = [["der Stift"], ["der Tisch"], ["der Schrank"], ["die Tasche"]];
assert.equal(questionsIntrus(exemplesIntrus, [0, 3]).length, 0);
assert.deepEqual(questionsIntrus(exemplesIntrus, [0, 1, 2, 3]).map(question => question.a), [[0, 1, 2, 3]]);

const changer = appeler("modifierPIN", { session: seconde, ancienPIN: "0257", nouveauPIN: "0429", confirmation: "0429" });
assert.equal(changer.ok, true, changer.message);
assert.equal(appeler("verifierSession", { session: seconde }).ok, false);
assert.equal(appeler("connexion", { prenom: "Camille", classe: "Seconde", pin: "0257" }).ok, false);
const nouvelleSession = connecter("Seconde", "0429");
assert.deepEqual(appeler("dtProgressionListe", { session: nouvelleSession, liste: liste.id }), note);

const modification = executer("dtPublierListe", {
  ...renommee, vocabulaire: "das Buch\tle livre\nder Stift\tle stylo",
});
assert.equal(modification.id, liste.id);
assert.equal(modification.versionMots, 2);
assert.equal(executer("dtInventaireListes").filter(entree => entree.id === liste.id).length, 1);
const ouverture = appeler("dtOuvrirListe", { session: nouvelleSession, liste: liste.id });
assert.equal(ouverture.versionMots, 2);
assert.match(ouverture.html, /le livre/);
assert.match(ouverture.html, /-mots-2:/);
assert.equal(appeler("dtEnregistrerListe", {
  session: nouvelleSession, liste: liste.id, versionMots: 1, activite,
}).ok, false);
assert.equal(appeler("dtProgressionListe", { session: nouvelleSession, liste: liste.id, versionMots: 2 }).progress.done, 0);
const nouveauScore = appeler("dtEnregistrerListe", {
  session: nouvelleSession, liste: liste.id, versionMots: 2, activite: { ...activite, score: 1 },
});
assert.equal(nouveauScore.progress.weeks[0].score, 50);
assert.equal(suivi.find(ligne => ligne[1] === liste.id && !ligne[14])[8], 2);

const retirer = { id: modification.id, revision: modification.revision, archivee: true };
const retiree = executer("dtChangerVisibiliteListe", retirer);
assert.equal(retiree.archivee, true);
assert.deepEqual(executer("dtChangerVisibiliteListe", retirer), retiree);
assert.equal(executer("dtInventaireListes").find(item => item.id === retiree.id).archivee, true);
assert.equal(appeler("dtCatalogueListes", { session: nouvelleSession }).listes.some(item => item.id === retiree.id), false);
assert.equal(appeler("dtOuvrirListe", { session: nouvelleSession, liste: retiree.id }).ok, false);
assert.throws(() => executer("dtChangerVisibiliteListe", { ...retirer, archivee: false }), /Recharge-la/);
const restauree = executer("dtChangerVisibiliteListe", { id: retiree.id, revision: retiree.revision, archivee: false });
assert.equal(restauree.versionMots, modification.versionMots);
assert.equal(appeler("dtCatalogueListes", { session: nouvelleSession }).listes.some(item => item.id === restauree.id), true);
assert.deepEqual(appeler("dtProgressionListe", { session: nouvelleSession, liste: restauree.id, versionMots: 2 }), nouveauScore);

const longueRetiree = executer("dtChangerVisibiliteListe", { ...longue, archivee: true });
const suppression = { id: longue.id, revision: longueRetiree.revision, confirmee: true };
assert.throws(() => executer("dtSupprimerListe", { ...suppression, confirmee: false }), /Confirme la suppression/);
assert.throws(() => executer("dtSupprimerListe", { ...suppression, revision: longue.revision }), /Recharge-la/);
const feuilleCatalogue = feuilles.get("DT_Listes_V3");
const getRangeList = feuilleCatalogue.getRangeList;
feuilleCatalogue.getRangeList = adresses => ({
  clearContent() {
    getRangeList(adresses.slice(0, 1)).clearContent();
    throw Error("échec simulé après le début du nettoyage");
  },
});
assert.throws(() => executer("dtSupprimerListe", suppression), /échec simulé/);
assert.equal(executer("dtChargerListe", longue.id).revision, longueRetiree.revision);
feuilleCatalogue.getRangeList = getRangeList;
assert.equal(executer("dtSupprimerListe", suppression).id, longue.id);
assert.equal(executer("dtSupprimerListe", suppression).id, longue.id);
assert.equal(catalogue.some(ligne => ligne[0] === longue.id || ligne.some(cellule => String(cellule).includes("Wort 349"))), false);
assert.equal(executer("dtInventaireListes").some(item => item.id === longue.id), false);
assert.throws(() => executer("dtChargerListe", longue.id), /Liste introuvable/);
assert.equal(appeler("dtOuvrirListe", { session: nouvelleSession, liste: longue.id }).ok, false);
assert.equal(appeler("dtEnregistrerListe", { session: nouvelleSession, liste: longue.id, activite }).ok, false);
assert.equal(suivi.find(ligne => ligne[1] === longue.id)[8], 2);
assert.deepEqual(appeler("dtProgressionListe", { session: nouvelleSession, liste: restauree.id, versionMots: 2 }), nouveauScore);

const eleves = feuilles.get("Eleves");
assert.equal(eleves.lignes[2][4], "0348");
eleves.lignes.push(["1", "Alex", "Seconde", "oui", ""]);
executer("genererPINManquants_");
const nouveau = eleves.lignes[3][4];
assert.match(nouveau, /^\d{4}$/);
assert.equal(eleves.lignes[1][4], "0429");
executer("reinitialiserPIN_");
assert.notEqual(eleves.lignes[3][4], nouveau);
proprietes.set("echecs_pin_1", "{}");
executer("debloquerEleve_");
assert.equal(proprietes.get("echecs_pin_1"), undefined);
console.log("Atelier, modules historiques, suppression définitive, accès par classe et suivi : OK sur profils simulés.");
