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

email = "prof@example.test";
assert.match(executer("doGet").getContent(), /Ajouter une liste/);
assert.match(executer("doGet", { parameter: { eleve: "1" } }).getContent(), /Listes de ma classe/);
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

const vocabulaire = Array.from({ length: 350 }, (_, index) => `Wort ${index}\t${"é".repeat(165)} ${index}`).join("\n");
const saisieLongue = {
  titre: "Liste longue", niveaux: ["Seconde"], vocabulaire, motsParPartie: "120",
  titresParties: ["Objets", "", "Révision"],
};
const longue = executer("dtPublierListe", saisieLongue);
assert.equal(executer("dtPublierListe", saisieLongue).id, longue.id);
assert.ok(feuilles.get("DT_Listes_V3").lignes[2].length > 3);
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
console.log("Atelier, accès par classe, relecture après changement de PIN et fonctions d’administration : OK sur profils simulés.");
