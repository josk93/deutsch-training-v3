import assert from "node:assert/strict";
import { creerSimulation } from "./simulation.mjs";
import { questionsIntrus, reponseCorrespond } from "../../apps/admin-sheets/listes/coeur.mjs";
import { dtAideLexicale, dtConseilsCas, dtConstructionsPourPhrase, dtErreursDePhrase, dtIndicationsCas, dtLibelleLocution, dtLimiterCitations, dtMotsDePhrase, dtMotsPourFormer, dtNomsAuCas, dtPhrasePourEntree, dtReglesVerbes, dtReponsePhraseCorrecte, dtSubordonneePourEntree, dtVerbeSeparable, dtVirguleApresGroupeInitial } from "../../apps/admin-sheets/listes/phrases.mjs";
import { dtContexteThemen, dtLexiqueEnContexte, dtNouvellePhrase, dtRepererVerbes } from "../../apps/admin-sheets/listes/exercices-phrases.mjs";
import { couleursPalette } from "../../apps/admin-sheets/listes/palette.mjs";

const [assemblage] = process.argv.slice(2);
if (!assemblage) {
  console.error("Usage : node tests/apps-script/verifier_parcours_google.mjs fichier-Code.gs");
  process.exit(2);
}

let email = "";
const simulation = creerSimulation([assemblage], (html, eleve, session) => html.replace(
  /<\?=\s*(eleve\.(?:id|prenom|classe)|session)\s*\?>/g,
  (_, nom) => nom === "session" ? session : eleve[nom.slice(6)],
), { email: () => email, traduire(texte, source, cible) {
  assert.equal(source + "-" + cible, "de-fr");
  if (texte === "jemanden anrufen") return "appeler quelqu’un";
  if (texte === "das Heft") return "le cahier";
  throw Error("Traduction momentanément indisponible");
} });
const { executer, feuilles, proprietes } = simulation;
proprietes.set("DT_EMAIL_ENSEIGNANT", "prof@example.test");
const appeler = (action, args = {}) => executer("dtTransportEssai", JSON.stringify({ action, ...args }));
assert.throws(() => appeler("connexion"), /Accès au projet de test requis/);
assert.throws(() => executer("dtInventaireListes"), /Accès enseignant requis/);
assert.throws(() => executer("dtChargerListe", "inconnue"), /Accès enseignant requis/);
assert.throws(() => executer("dtTraduireListeAllemande", ["das Heft"]), /Accès enseignant requis/);
assert.throws(() => executer("dtChangerVisibiliteListe", { id: "inconnue", revision: 1, archivee: true }), /Accès enseignant requis/);
assert.throws(() => executer("dtSupprimerListe", { id: "inconnue", revision: 1, confirmee: true }), /Accès enseignant requis/);
assert.throws(() => executer("afficherNomsListesSuivi"), /Accès enseignant requis/);
const palette = Object.fromEntries(couleursPalette.map(({ cle, origine }) => [cle, origine]));
palette.fond = "#1A2334";
palette.tests = "#e7b6af";
assert.throws(() => executer("dtEnregistrerPalette", { palette }), /Accès enseignant requis/);
assert.throws(() => executer("dtTransportPalette"), /Accès enseignant requis/);

email = "prof@example.test";
assert.deepEqual(Array.from(executer("dtTraduireListeAllemande", ["das Heft (e)", "jn anrufen", "unbekannt"])),
  ["le cahier", "appeler quelqu’un", null]);
assert.throws(() => executer("dtTraduireListeAllemande", Array(25).fill("das Heft")), /Lot de traduction invalide/);
assert.equal(executer("dtTransportPalette").palette, null);
const htmlAtelier = executer("doGet").getContent();
assert.match(htmlAtelier, /Atelier de listes/);
assert.match(htmlAtelier, /Couleurs de l’application/);
assert.match(htmlAtelier, /Mon nuancier/);
assert.match(htmlAtelier, /Importer et traduire/);
assert.match(htmlAtelier, /option value="activite:cartes"/);
assert.match(htmlAtelier, /<h2 id="apercuTitre"><\/h2><button[^>]+aria-label="Imprimer l’aperçu"/);
const accueilEleve = executer("doGet", { parameter: { eleve: "1" } }).getContent();
assert.match(accueilEleve, /id="boutonsListes"/);
assert.doesNotMatch(accueilEleve, />Listes de ma classe</);
const modules = executer("dtInventaireListes");
assert.deepEqual(Array.from(modules, module => module.titre), ["Basisvokabeln", "Veganes Leben"]);
for (const module of modules) {
  assert.equal(module.historique, true);
  const contenu = executer("dtChargerListe", module.id);
  assert.ok(contenu.mots.length > 0);
  assert.equal(contenu.tailles.reduce((somme, taille) => somme + taille, 0), contenu.mots.length);
  assert.equal(contenu.titresParties.length, contenu.tailles.length);
  assert.throws(() => executer("dtSupprimerListe", { id: module.id, revision: 1, confirmee: false }), /Confirme la suppression/);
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
const listeCourte = appeler("dtOuvrirListe", { session: seconde, liste: liste.id }).html;
assert.match(listeCourte, /<h1>Au collège<\/h1>/);
assert.match(listeCourte, /id="teilTest"[^>]*onclick="testerPartie\(\)">Test de cette liste<\/button>/);
assert.doesNotMatch(listeCourte, /id="homeFinal"/);
assert.match(listeCourte, /<button onclick="start\('de',false\)">Dire ou écrire en allemand<\/button>/);
const passerDansFormulaire = String.raw`<button type="button" onclick="check(\'\')">Je ne sais pas</button></form>`;
assert.ok(listeCourte.includes(passerDansFormulaire));
assert.ok(!listeCourte.includes(String.raw`</form><button onclick="check(\'\')">Je ne sais pas</button>`));
assert.match(listeCourte, /id="cumulative"[^>]*>Révision : mélanger les mots<\/button>/);
assert.doesNotMatch(listeCourte, /id="homeCumulative"/);
assert.doesNotMatch(listeCourte, /Test hebdomadaire/);
assert.match(listeCourte, /<h1>Au collège<\/h1><button[^>]+aria-label="Imprimer la liste"/);
assert.doesNotMatch(listeCourte, /Imprimer toute la liste|<style id="dt-palette">/);
proprietes.set("DT_PALETTE_APP", JSON.stringify(palette));
assert.equal(executer("dtTransportPalette").palette.fond, "#1a2334");
const personnalisation = {
  palette, activites: { cartes: "#a6b1e7", "revision-cumulative": "#70a9d1" },
  nuancier: ["#DEB1A1", "#deb1a1", "#304da6"],
  listes: { [liste.id]: "#407178", VeganesLeben: "#C8DAA6" },
};
const enregistree = executer("dtEnregistrerPalette", personnalisation);
assert.equal(enregistree.palette.fond, "#1a2334");
assert.deepEqual(Array.from(enregistree.nuancier), ["#deb1a1"]);
assert.throws(() => executer("dtEnregistrerPalette", { palette: { ...palette, fond: "transparent" } }), /hexadécimal/);
assert.throws(() => executer("dtEnregistrerPalette", { listes: { introuvable: "#123456" } }), /supprimée/);
const paletteLue = appeler("dtPalette");
assert.equal(paletteLue.ok, true);
assert.equal(paletteLue.palette.fond, "#1a2334");
assert.equal(paletteLue.activites, undefined);
assert.equal(paletteLue.nuancier, undefined);
const catalogueColore = appeler("dtCatalogueListes", { session: seconde });
assert.equal(catalogueColore.listes.find(item => item.id === liste.id).couleur, "#407178");
assert.equal(catalogueColore.historiques.find(item => item.id === "VeganesLeben").couleur, "#c8daa6");
assert.equal(appeler("dtCatalogueListes", { session: premiere }).historiques.find(item => item.id === "VeganesLeben").couleur, undefined);
const listeAvecPalette = appeler("dtOuvrirListe", { session: seconde, liste: liste.id }).html;
assert.match(listeAvecPalette, /<style id="dt-palette">:root\{--dt-fond:#1a2334;--dt-texte-fond:#ffffff/);
assert.match(listeAvecPalette, /--dt-tests:#e7b6af;--dt-texte-tests:#000000/);
assert.match(listeAvecPalette, /main > header\)\{background:#407178!important;color:#ffffff/);
assert.match(listeAvecPalette, /\[data-dt-activite="cartes"\][^\n]+background:#a6b1e7!important/);
for (const module of ["Basisvokabeln", "VeganesLeben"]) {
  const resultat = appeler("ouvrirModule", { session: seconde, module });
  assert.equal(resultat.ok, true, resultat.message);
  assert.match(resultat.html, /<style id="dt-palette">/);
  assert.match(resultat.html, /<\/h1><button[^>]+aria-label="Imprimer toute la liste"/);
  assert.match(resultat.html, /id="titreTeilCourant"><\/span><button[^>]+aria-label="Imprimer cette (?:semaine|sous-liste)"/);
  assert.match(resultat.html, /id="homeFinal"[^>]*>Test final<small[^>]*>Tu peux faire ce test plusieurs fois<\/small><\/button>/);
  if (module === "VeganesLeben") assert.match(resultat.html, /<button onclick="weekly\(\)">Test de cette liste<\/button>/);
  assert.match(resultat.html, /<button onclick="start\('de',false\)">Dire ou écrire en allemand<\/button>/);
  assert.match(resultat.html, /if\(!test&&mode==='de'\)brancherReponseOrale\(\);/);
  const interfaceModule = resultat.html.split("<script>")[0];
  assert.match(interfaceModule, /class="actions-revision"[^>]*>\s*<button id="cumulative"[^>]*>Révision : mélanger les listes<\/button>\s*<button onclick="review\(\)">Revoir mes erreurs<\/button>\s*<button onclick="weekly\(\)">/);
  assert.match(interfaceModule, /class="actions-revision"[^>]*>\s*<button id="homeCumulative"[^>]*>Révision : mélanger les listes<\/button>\s*<button id="homeReview"[^>]*>Revoir mes erreurs<\/button>\s*<button id="homeFinal"/);
  assert.doesNotMatch(interfaceModule, /Test cumulatif/);
}
assert.equal(executer("dtEnregistrerPalette", { nuancier: Array.from(enregistree.nuancier) }).palette, null);
assert.equal(appeler("dtPalette").palette, null);
assert.deepEqual(Array.from(executer("dtTransportPalette").nuancier), ["#deb1a1"]);
assert.match(appeler("dtOuvrirListe", { session: seconde, liste: liste.id }).html, /main > header\)\{background:#407178/);
const activite = {
  id: "essai-google-1", seq: 1, week: 1, start: Date.now(),
  label: "Test hebdomadaire semaine 1", status: "Terminé", activeTiming: true,
  seconds: 11, first: 1, done: 2, total: 2, score: 2,
};
const note = appeler("dtEnregistrerListe", { session: seconde, liste: liste.id, activite });
assert.equal(note.progress.weeks[0].score, 100);
const feuilleSuivi = feuilles.get("DT_SuiviListes_V3");
const suivi = feuilleSuivi.lignes;
assert.equal(suivi[0][16], "Liste / sous-liste");
assert.equal(suivi[1][16], "Au collège");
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
assert.equal(executer("dtInventaireListes").find(item => item.id === liste.id).couleur, "#407178");
assert.deepEqual(appeler("dtProgressionListe", { session: seconde, liste: liste.id }), note);
assert.deepEqual(executer("dtPublierListe", memeVocabulaire), renommee);
assert.throws(() => executer("dtPublierListe", { ...memeVocabulaire, titre: "Autre titre" }), /Recharge-la/);

catalogue[1][2] = new Date(activite.start - 1000);
catalogue[2][2] = new Date(activite.start + 1000);
suivi[0][15] = "Prénom";
suivi[1][15] = "Camille";
suivi[0][16] = "Note enseignant";
suivi[1][16] = "À vérifier";
while (suivi.length < 6) suivi.push([]);
suivi[5][15] = "Projection d’une formule";
suivi[0][1] = " identifiant personnalisé ";
assert.throws(() => executer("afficherNomsListesSuivi"), /DT_SuiviListes_V3.*B1 \(ID liste\)/);
const suiviBloque = appeler("dtEnregistrerListe", { session: seconde, liste: liste.id, activite: { ...activite, seq: 2 } });
assert.equal(suiviBloque.ok, false);
assert.match(suiviBloque.message, /DT_SuiviListes_V3.*B1 \(ID liste\)/);
assert.equal(suivi[1][1], liste.id);
assert.equal(feuilleSuivi.isColumnHiddenByUser(2), false);
suivi[0][1] = " id LISTE ";
suivi[0][2] = "ID eleve";
executer("afficherNomsListesSuivi");
const indiceLibelle = suivi[0].indexOf("Liste / sous-liste");
assert.equal(indiceLibelle, 17);
assert.equal(suivi[1][indiceLibelle], "Au collège");
assert.equal(suivi[1][1], liste.id);
assert.equal(suivi[1][15], "Camille");
assert.equal(suivi[1][16], "À vérifier");
assert.equal(suivi[5][indiceLibelle], undefined);
assert.equal(feuilleSuivi.isColumnHiddenByUser(1), true);
assert.equal(feuilleSuivi.isColumnHiddenByUser(2), true);
executer("afficherNomsListesSuivi");
assert.equal(suivi[1][indiceLibelle], "Au collège");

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
  activite: { ...activite, id: "essai-partie-2", label: "Test de cette liste · de", week: 2, tentatives: [1, 1] },
});
assert.equal(scorePartie.progress.done, 1);
assert.equal(scorePartie.progress.weeks[0].score, null);
assert.equal(scorePartie.progress.weeks[1].score, 100);
assert.deepEqual(Array.from(scorePartie.progress.weeks[1].tauxEssais), [50, 100]);
assert.equal(scorePartie.progress.weeks[2].score, null);
assert.equal(scorePartie.progress.cumulativeTotal, 0);
assert.deepEqual(appeler("dtProgressionListe", { session: seconde, liste: liste.id }), note);
assert.equal(suivi[2][1], longue.id);
assert.equal(suivi[2][indiceLibelle], "Liste longue · Teil 2");
assert.equal(suivi[5][15], "Projection d’une formule");
const partieNommee = { ...activite, id: "essai-partie-3", label: "Test hebdomadaire partie 3", week: 3 };
assert.equal(appeler("dtEnregistrerListe", { session: seconde, liste: longue.id, activite: partieNommee }).ok, true);
const lignePartieNommee = suivi.find(ligne => String(ligne[0]).endsWith("essai-partie-3"));
assert.equal(lignePartieNommee[indiceLibelle], "Liste longue · Révision");
lignePartieNommee[indiceLibelle] = "";
assert.equal(appeler("dtEnregistrerListe", { session: seconde, liste: longue.id, activite: partieNommee }).ok, true);
assert.equal(lignePartieNommee[indiceLibelle], "Liste longue · Révision");

const verbes = executer("dtPublierListe", {
  titre: "Verbes forts", niveaux: ["Seconde"], motsParPartie: 2, titresParties: ["Oublier", "Perdre", "Savoir"],
  vocabulaire: "vergessen\toublier\ner vergisst\til oublie\nverlieren\tperdre\nsie verlor\telle perdait\nwissen\tsavoir\ner weiß\til sait",
});
const baseSupplementaire = executer("dtPublierListe", {
  titre: "Basis maison", niveaux: ["Seconde"], motsParPartie: 20, vocabulaire: "das Auto\tla voiture\nder Apfel\tla pomme",
});
const theModule = executer("dtModifierOrganisationAccueil", { action: "creer", titre: "Themen" }).modules.find(module => module.titre === "Themen");
assert.equal(appeler("dtVocabulairePhrases", { session: seconde, liste: baseSupplementaire.id }).thematique, false);
executer("dtModifierOrganisationAccueil", { action: "deplacer", id: baseSupplementaire.id, module: theModule.id });
assert.equal(appeler("dtVocabulairePhrases", { session: seconde, liste: baseSupplementaire.id }).thematique, true);
assert.equal(appeler("dtVocabulairePhrases", { session: premiere, liste: baseSupplementaire.id }).ok, false);
const monde = executer("dtModifierOrganisationAccueil", { action: "creer", titre: "Voyages", parent: theModule.id })
  .modules.find(module => module.titre === "Voyages");
executer("dtModifierOrganisationAccueil", { action: "deplacer", id: baseSupplementaire.id, module: monde.id });
assert.equal(appeler("dtVocabulairePhrases", { session: seconde, liste: baseSupplementaire.id }).thematique, true);
executer("dtModifierOrganisationAccueil", { action: "deplacerModule", id: monde.id, parent: "" });
assert.equal(appeler("dtVocabulairePhrases", { session: seconde, liste: baseSupplementaire.id }).thematique, false);
executer("dtModifierOrganisationAccueil", { action: "deplacer", id: baseSupplementaire.id, module: "" });
assert.equal(appeler("dtVocabulairePhrases", { session: seconde, liste: baseSupplementaire.id }).thematique, false);
const vocabulaireAccessible = () => appeler("dtVocabulairePhrases", { session: seconde, liste: verbes.id }).mots;
assert.equal(appeler("dtVocabulairePhrases", { session: seconde, liste: verbes.id }).listeExclue, true);
assert.equal(appeler("dtVocabulairePhrases", { session: seconde, liste: baseSupplementaire.id }).niveau, "A1");
assert.equal(appeler("dtVocabulairePhrases", { session: premiere }).niveau, "A2");
assert.ok(vocabulaireAccessible().some(([mot]) => mot === "das Auto"));
assert.ok(!vocabulaireAccessible().some(([mot]) => mot === "sie verlor"));
assert.equal(appeler("dtVocabulairePhrases", { session: premiere }).mots.some(([mot]) => mot === "das Auto"), false);
assert.equal(dtNouvellePhrase([["sehen", "voir"]], 0, "present", "simple", 0, vocabulaireAccessible()).phrase,
  "Heute sehe ich das Auto");
const pommes = [["essen", "manger"]];
assert.equal(dtNouvellePhrase(pommes, 0, "present", "simple", 0, [["der Apfel", "la pomme"]]).phrase,
  "Heute esse ich den Apfel");
const menuThematique = [["bestellen", "commander"], ["die Suppe", "la soupe"], ["der Salat (e)", "la salade"],
  ["das Eis", "la glace"], ["schwierig", "difficile"]];
const contexteMenu = dtContexteThemen(menuThematique, [0, 1, 2]);
assert.equal(dtNouvellePhrase(menuThematique, 0, "present", "simple", 0, [], null, "A1", contexteMenu).phrase,
  "Heute bestelle ich die Suppe und den Salat");
assert.equal(dtNouvellePhrase(menuThematique, 0, "present", "modal", 0, [], null, "A1", contexteMenu).phrase,
  "Wenn ich die Suppe und den Salat bestellen kann, warte ich kurz");
assert.equal(dtNouvellePhrase(menuThematique, 1, "passe", "chaine", 0, [], null, "A2", contexteMenu).phrase,
  "Tom hat gesagt, dass er gewusst hat, dass ich die Suppe bestellt habe");
assert.deepEqual(dtNouvellePhrase(menuThematique, 4, "present", "simple", 0, [], null, "A1", contexteMenu),
  dtNouvellePhrase(menuThematique, 4, "present", "simple", 0, [], null, "A1"));
const transports = [["fahren", "aller"], ["die Straßenbahn", "le tramway"]];
assert.equal(dtNouvellePhrase(transports, 0, "present", "simple", 0, [], null, "A1", dtContexteThemen(transports, [0, 1])).phrase,
  "Heute fahre ich mit der Straßenbahn");
assert.ok(vocabulaireAccessible().some(([mot]) => mot === "der Apfel"));
executer("dtChangerVisibiliteListe", { id: baseSupplementaire.id, revision: baseSupplementaire.revision, archivee: true });
assert.equal(dtNouvellePhrase([["sehen", "voir"]], 0, "present", "simple", 0, vocabulaireAccessible()).phrase,
  "Heute sehe ich das Haus");
assert.equal(appeler("dtVocabulairePhrases", { session: seconde, liste: baseSupplementaire.id }).ok, false);
assert.ok(!vocabulaireAccessible().some(([mot]) => mot === "der Apfel"));
assert.equal(dtNouvellePhrase([["vergessen", "oublier"]], 0, "imparfait", "simple", 0).phrase, "Früher vergaß ich den Schlüssel");
assert.equal(dtNouvellePhrase([["oubliable", "oubliable"]], 0, "passe", "simple", 0).phrase, "Gestern habe ich das Wort „oubliable“ gelernt");
assert.equal(dtNouvellePhrase([["glücklich", "heureux"]], 0, "present", "simple", 0).phrase, "Heute bin ich glücklich");
assert.equal(dtNouvellePhrase([["vergessen", "oublier"]], 0, "present", "simple", 0, [], null, "A1").phrase,
  "Heute lerne ich das Wort „vergessen“");
assert.equal(dtNouvellePhrase([["vergessen", "oublier"]], 0, "present", "simple", 0, [], null, "A2").phrase,
  "Heute vergesse ich den Schlüssel");
assert.equal(dtNouvellePhrase([["fahren", "aller"]], 0, "present", "simple", 0, [], null, "A1").phrase,
  "Heute fahre ich mit dem Bus");
assert.deepEqual([...dtRepererVerbes("Gestern habe ich das Buch gelesen")], [[8, "conjugue"], [26, "participe"]]);
assert.deepEqual([...dtRepererVerbes("Ich möchte ein Buch lesen")], [[4, "conjugue"], [20, "infinitif"]]);
assert.equal(dtReponsePhraseCorrecte("Heute lerne ich", ["Heute lerne ich."], "ecrire"), true);
assert.equal(dtReponsePhraseCorrecte("Heute, lerne ich", ["Heute lerne ich."], "ecrire"), false);
assert.equal(dtVirguleApresGroupeInitial("Heute, lerne ich", ["Heute lerne ich."], "ich"), true);
assert.equal(dtVirguleApresGroupeInitial("Im Gegensatz zu dem Mädchen, ist der Junge froh", [], "der Junge"), true);
assert.equal(dtVirguleApresGroupeInitial("Wenn ich Zeit habe, lese ich", []), false);
assert.equal(dtVirguleApresGroupeInitial("Das ist der Mann, den ich sehe", []), false);
const phraseEnBus = "Ich fahre mit dem Bus.";
assert.deepEqual(dtLexiqueEnContexte(phraseEnBus, [], {
  constructions: dtConstructionsPourPhrase(phraseEnBus), casPrepositions: { datif: "mit" },
}), [["fahren · ich fahre · du fährst · er/sie/es fährt", "aller", { type: "verbe fort", preverbe: "" }], ["mit + datif", "avec"], ["der Bus", "le bus"]]);
const aideVoir = phrase => dtLexiqueEnContexte(phrase, []).find(([, sens]) => sens === "voir")?.[0];
assert.equal(aideVoir("Ich sehe den Bus."), "sehen · ich sehe · du siehst · er/sie/es sieht");
assert.equal(aideVoir("Ich sah den Bus."), "sehen / sah / gesehen");
assert.equal(aideVoir("Ich habe den Bus gesehen."), "sehen / sah / gesehen");
assert.equal(aideVoir("Ich kann den Bus sehen."), "sehen");
const aidePronoms = dtLexiqueEnContexte("Sie spricht mit ihm, weil ich ihr helfe und sie mich versteht.", []);
for (const [mot, sens] of [["mit + datif", "avec"], ["ihm", "lui (datif)"], ["ihr", "lui (datif)"], ["mich", "me (accusatif)"]]) {
  assert.ok(aidePronoms.some(([allemand, francais]) => allemand === mot && francais === sens));
}
assert.ok(!aidePronoms.some(([mot]) => /^(?:sie|ich|siehst)$/u.test(mot)));
assert.ok(dtLexiqueEnContexte("Ich sehe sie.", []).some(([mot, sens]) => mot === "sie" && sens.includes("accusatif")));
assert.ok(dtLexiqueEnContexte("Das ist für ihr Kind.", []).some(([mot]) => mot === "für + accusatif"));
assert.ok(!dtLexiqueEnContexte("Ihr seht ihr Kind.", []).some(([mot]) => mot === "ihr"));
const relativeBus = dtNouvellePhrase([["der Bus", "le bus"]], 0, "present", "relatives", 0);
assert.equal(relativeBus.indiceRelatif.texte, "der · accusatif");
assert.deepEqual(dtLexiqueEnContexte(relativeBus.phrase, [], { relative: relativeBus.indiceRelatif }),
  [["sein", "être", { type: "verbe irrégulier", preverbe: "" }], ["der Bus", "le bus"],
    ["sehen · ich sehe · du siehst · er/sie/es sieht", "voir", { type: "verbe fort", preverbe: "" }]]);
assert.deepEqual(dtLexiqueEnContexte("Heute lerne ich das Wort „der Streich“.", [["der Streich (e)", "la farce"]]),
  [["lernen", "apprendre", { type: "verbe faible", preverbe: "" }], ["Heute", "aujourd’hui"], ["der Streich", "la farce"], ["das Wort", "le mot"]]);
assert.equal(dtLexiqueEnContexte("Ich kann lesen.", []).find(([mot]) => mot.startsWith("können"))[2].type, "verbe de modalité");
const appel = dtPhrasePourEntree([["jn anrufen", "appeler quelqu’un"]], 0);
assert.equal(appel.francais, "J’appelle l’homme");
assert.equal(dtReponsePhraseCorrecte("Ich rufe den Mann an.", [appel.phrase, ...appel.variantes], "ecrire"), true);
assert.deepEqual(dtIndicationsCas("anrufen", "accusatif (COD en allemand)"), [["Appeler qui ou quoi ?", "COD", "Accusatif"]]);
assert.deepEqual(dtIndicationsCas("helfen", "datif (COI en allemand)"), [["À qui apporter son aide ?", "COI", "Datif"]]);
assert.deepEqual(dtIndicationsCas("sagen", "datif pour le destinataire (COI) et accusatif pour la chose dite (COD)"),
  [["Dire à qui ?", "COI", "Datif"], ["Dire quoi ?", "COD", "Accusatif"]]);
assert.deepEqual(dtConseilsCas(dtConstructionsPourPhrase(appel.phrase)), ["Attention COD (Acc) !"]);
assert.deepEqual(dtConseilsCas(dtConstructionsPourPhrase("Ich helfe der Frau und spreche mit dem Mann.")),
  ["Attention, la préposition « mit » demande le datif.", "Attention COI (Dat) !"]);
const phraseALaMaison = "Heute lese ich das Buch zu Hause.";
const constructionsALaMaison = dtConstructionsPourPhrase(phraseALaMaison);
const lexiqueALaMaison = dtLexiqueEnContexte(phraseALaMaison, [], {
  constructions: constructionsALaMaison, casPrepositions: { datif: "zu" },
});
assert.deepEqual(constructionsALaMaison, [["lesen", "accusatif (COD en allemand)"]]);
assert.deepEqual(lexiqueALaMaison.filter(([mot]) => mot.startsWith("zu")), [["zu Hause", "à la maison"]]);
assert.deepEqual(dtConstructionsPourPhrase("Ich gehe zu Fuß."), []);
assert.ok(dtLexiqueEnContexte("Ich gehe zu Fuß.", []).some(([mot]) => mot === "zu Fuß"));
assert.deepEqual(dtErreursDePhrase("Heute lese ich dem Buch zu Hause.", [phraseALaMaison], { lexique: lexiqueALaMaison }),
  ["Attention COD (Acc) !"]);
for (const [phrase, reponse, conseil] of [
  ["Das ist für den Mann.", "Das ist für dem Mann.", "Attention, la préposition « für » demande l’accusatif."],
  ["Ich bin bei dem Mann.", "Ich bin bei den Mann.", "Attention, la préposition « bei » demande le datif."],
  ["Ich komme aus der Stadt.", "Ich komme aus die Stadt.", "Attention, la préposition « aus » demande le datif."],
  ["Ich spreche mit ihm.", "Ich spreche mit ihn.", "Attention, la préposition « mit » demande le datif."],
  ["Ich warte auf den Bus.", "Ich warte auf dem Bus.", "Attention, ici la préposition « auf » demande l’accusatif."],
  ["Ich helfe der Frau und spreche mit dem Mann.", "Ich helfe der Frau und spreche mit den Mann.",
    "Attention, la préposition « mit » demande le datif."],
]) {
  const lexique = dtLexiqueEnContexte(phrase, []);
  assert.deepEqual(dtErreursDePhrase(reponse, [phrase], { lexique }), [conseil]);
}
const phraseALire = "Heute lese ich das Buch.";
assert.deepEqual(dtErreursDePhrase("Heute, ich liest dem buch.", [phraseALire], {
  lexique: dtLexiqueEnContexte(phraseALire, []),
}), ["Vérifie la place du verbe.", "Pense à bien conjuguer les verbes.", "Attention COD (Acc) !",
  "Vérifie les majuscules et les minuscules.", "Pas de virgule après le premier mot ou groupe, sauf si tu commences par une subordonnée."]);
assert.deepEqual(dtErreursDePhrase("Heute lese ich das buch.", [phraseALire]), ["Vérifie les majuscules et les minuscules."]);
assert.deepEqual(dtErreursDePhrase("Ich weiß dass ich Zeit habe.", ["Ich weiß, dass ich Zeit habe."]), ["Vérifie la place de la virgule."]);
const pauseALaMaison = ["Wenn ich zu Hause bleiben kann, mache ich eine Pause."];
for (const reponse of [
  "Wenn ich zu Hause bleibe, mache ich ch mache eine Pause",
  "Wenn ich zu Hause bleibe, ich ch mache eine Pause",
  "Wenn ich zu Hause kann bleiben, ich mache eine Pause",
]) {
  const erreurs = dtErreursDePhrase(reponse, pauseALaMaison);
  assert.ok(erreurs.some(message => /verbe|infinitif/u.test(message)), erreurs.join(" "));
  assert.ok(erreurs.every(message => !message.includes("virgule")), erreurs.join(" "));
}
for (const reponse of [
  "Wenn ich zu Hause bleiben, kann mache ich eine Pause",
  "Wenn ich zu Hause bleiben kann mache, ich eine Pause",
  "Wenn ich zu Hause bleiben kann mache ich eine Pause",
  "Wenn ich zu Hause bleiben kann,, mache ich eine Pause",
]) {
  assert.deepEqual(dtErreursDePhrase(reponse, pauseALaMaison), ["Vérifie la place de la virgule."]);
  assert.equal(dtReponsePhraseCorrecte(reponse, pauseALaMaison, "ecrire"), false);
}
const cibleCitee = [["Ich stehe früh auf", "Je me lève tôt"]];
const debutChaine = "Tom hat gesagt, dass er wusste, dass ich";
const corrigeChaine = `${debutChaine} den Ausdruck "Ich stehe früh auf" gelernt habe.`;
const solutionsChaine = [corrigeChaine.replace('"Ich stehe früh auf"', "„Ich stehe früh auf“")];
const lexiqueChaine = dtLexiqueEnContexte(solutionsChaine[0], cibleCitee);
assert.equal(dtReponsePhraseCorrecte(corrigeChaine, solutionsChaine, "ecrire"), true);
assert.deepEqual(dtErreursDePhrase(`${debutChaine} der Ausdruck "Ich stehe früh auf" habe lernen`, solutionsChaine, {
  lexique: lexiqueChaine,
}), ["Vérifie la place du verbe.", "Attention COD (Acc) !", "Attention au participe passé !"]);
assert.deepEqual(dtErreursDePhrase(corrigeChaine.replace("gelernt", "lernen"), solutionsChaine, { lexique: lexiqueChaine }),
  ["Attention au participe passé !"]);
assert.deepEqual(dtErreursDePhrase(corrigeChaine.replace("habe.", "hast."), solutionsChaine, { lexique: lexiqueChaine }),
  ["Pense à bien conjuguer les verbes."]);
assert.deepEqual(dtErreursDePhrase(corrigeChaine.replace("wusste,", "wusste"), solutionsChaine, { lexique: lexiqueChaine }),
  ["Vérifie la place de la virgule."]);
const relativeReveil = dtNouvellePhrase(cibleCitee, 0, "passe", "relatives", 0, [], null, "A1");
assert.equal(relativeReveil.phrase, "Das ist der Junge, der früh aufgestanden ist");
assert.equal(relativeReveil.francais, "C’est le garçon qui s’est levé tôt");
assert.deepEqual(dtLexiqueEnContexte(relativeReveil.phrase, cibleCitee, { relative: relativeReveil.indiceRelatif })
  .find(([mot]) => mot.startsWith("aufstehen")), ["aufstehen / stand auf / aufgestanden", "se lever", { type: "verbe fort", preverbe: "préverbe séparable" }]);
assert.equal(dtNouvellePhrase(cibleCitee, 0, "present", "simple", 0, [], null, "A1").phrase, "Heute stehe ich früh auf");
assert.equal(dtNouvellePhrase(cibleCitee, 0, "present", "connecteurs", 0, [], null, "A1").phrase,
  "Wenn ich früh aufstehe, habe ich Zeit");
assert.deepEqual(dtErreursDePhrase('Das ist der Junge, die den Ausdruck "ich aufstehe früh" gesagt hat.',
  ["Das ist der Junge, der den Ausdruck „Ich stehe früh auf“ gelernt hat."], { relative: relativeReveil.indiceRelatif }),
  ["Attention au préverbe séparable de « aufstehen ».", "Attention au pronom relatif.", "Vérifie le verbe au participe passé."]);
assert.deepEqual(dtErreursDePhrase("Das ist der Junge, die früh gestanden auf ist.", [relativeReveil.phrase], { relative: relativeReveil.indiceRelatif }),
  ["Attention au préverbe séparable de « aufstehen ».", "Attention au pronom relatif."]);
assert.deepEqual(dtErreursDePhrase("Das ist der Junge, der er früh aufgestanden ist.", [relativeReveil.phrase], { relative: relativeReveil.indiceRelatif }),
  ["Le pronom relatif fait déjà fonction de sujet."]);
assert.deepEqual(dtErreursDePhrase("Ich habe früh aufgestanden.", ["Ich bin früh aufgestanden."]),
  ["Vérifie le verbe conjugué qui accompagne le participe passé."]);
assert.deepEqual(dtErreursDePhrase("Das ist die Frau, für der ich spreche.", ["Das ist die Frau, mit der ich spreche."],
  { relative: { texte: "die · datif", preposition: true } }), ["Vérifie la préposition devant le pronom relatif."]);
assert.deepEqual(dtLimiterCitations([{ phrase: "Ich lerne das Wort „rot“" }, relativeReveil,
  { phrase: "Ich lerne den Ausdruck „bis morgen“" }]), [{ phrase: "Ich lerne das Wort „rot“" }, relativeReveil]);
const lectureChaine = dtNouvellePhrase([["das Buch", "le livre"]], 0, "passe", "chaine", 0, [], null, "A1");
const solutionsLecture = [lectureChaine.phrase, ...lectureChaine.variantes];
assert.equal(lectureChaine.francais, "Tom a dit qu’il savait que j’ai lu le livre");
assert.deepEqual(dtErreursDePhrase("Tom hat gesagt, dass er weiss, dass ich das Buch habe gelesen.", solutionsLecture),
  ["Vérifie la place du verbe.", "Vérifie le temps de « wissen »."]);
assert.deepEqual(dtErreursDePhrase("Tom hat gesagt, dass er weiß, dass ich das Buch gelesen habe.", solutionsLecture),
  ["Vérifie le temps de « wissen »."]);
assert.deepEqual(dtErreursDePhrase("Tom hat gesagt, dass er wusste, dass ich das Buch habe gelesen.", solutionsLecture),
  ["Vérifie la place du verbe."]);
const cibleGelernt = "Tom hat gesagt, dass er wusste, dass ich den Ausdruck „mit jemandem sprechen“ gelernt habe.";
const fauteDePlaceEtCoquille = cibleGelernt.replace("gelernt habe", "hebe gelernt");
assert.deepEqual(dtErreursDePhrase(fauteDePlaceEtCoquille, [cibleGelernt]),
  ["Vérifie la place du verbe.", "Vérifie l’orthographe de « hebe »."]);
assert.deepEqual(dtErreursDePhrase(cibleGelernt.replace("gelernt habe", "gelernt hebe"), [cibleGelernt]),
  ["Vérifie l’orthographe de « hebe »."]);
assert.deepEqual(dtErreursDePhrase(fauteDePlaceEtCoquille.replace("gesagt", "sagt"), [cibleGelernt]),
  ["Vérifie la place du verbe.", "« sagt » doit être au participe passé.", "Vérifie l’orthographe de « hebe »."]);
assert.equal(dtRepererVerbes(fauteDePlaceEtCoquille).get(fauteDePlaceEtCoquille.indexOf("gelernt")), "participe");
assert.equal(dtReponsePhraseCorrecte("Tom hat gesagt, dass er wusste, dass ich das Buch gelesen habe.", solutionsLecture, "ecrire"), true);
assert.equal(dtReponsePhraseCorrecte("Er weiss es.", ["Er weiß es."], "ecrire"), true);
const phraseDeContraste = "Im Gegensatz zu diesem Mädchen ist dieser Junge glücklich.";
assert.deepEqual(dtConstructionsPourPhrase(phraseDeContraste), [["im Gegensatz zu", "datif"]]);
assert.deepEqual(dtIndicationsCas("im Gegensatz zu", "datif"), [["", "zu", "Datif"]]);
assert.deepEqual(dtNomsAuCas(phraseDeContraste, dtLexiqueEnContexte(phraseDeContraste, []), "im Gegensatz zu", "Datif"), ["das Mädchen"]);
assert.deepEqual(dtNomsAuCas(appel.phrase, dtLexiqueEnContexte(appel.phrase, []), "anrufen", "Accusatif"), ["der Mann"]);
const aideAvecLieu = "Ich helfe dem Mann im Park.";
assert.deepEqual(dtNomsAuCas(aideAvecLieu, dtLexiqueEnContexte(aideAvecLieu, []), "helfen", "Datif"), ["der Mann"]);
const phraseAvecDeuxComplements = "Ich gebe der netten Frau den Brief.";
const lexiqueAvecDeuxComplements = dtLexiqueEnContexte(phraseAvecDeuxComplements, []);
assert.deepEqual(dtNomsAuCas(phraseAvecDeuxComplements, lexiqueAvecDeuxComplements, "geben", "Datif"), ["die Frau"]);
assert.deepEqual(dtNomsAuCas(phraseAvecDeuxComplements, lexiqueAvecDeuxComplements, "geben", "Accusatif"), ["der Brief"]);
assert.deepEqual(dtErreursDePhrase("Ich gebe die netten Frau den Brief.", [phraseAvecDeuxComplements], {
  lexique: lexiqueAvecDeuxComplements,
}), ["Attention COI (Dat) !"]);
assert.deepEqual(dtLexiqueEnContexte(phraseDeContraste, []).filter(([, fr]) => fr === "ce / cette"),
  [["dieser / dieses / diese → mettre au datif", "ce / cette"]]);
assert.deepEqual(dtLexiqueEnContexte("Diese Frau ist glücklich.", []).filter(([, fr]) => fr === "ce / cette"),
  [["dieser / dieses / diese", "ce / cette"]]);
assert.deepEqual(dtLexiqueEnContexte(appel.phrase, [], { preverbs: ["an"] })[0],
  ["anrufen · ich rufe an · du rufst an · er/sie/es ruft an", "appeler", { type: "verbe fort", preverbe: "préverbe séparable" }]);
assert.ok(dtLexiqueEnContexte("Ich verstehe die Frage.", []).some(([, , fiche]) => fiche?.preverbe === "préverbe inséparable"));
assert.equal(dtNouvellePhrase([["die Nudeln", "les pâtes"]], 0, "present", "relatives", 0).phrase,
  "Das sind die Nudeln, die ich esse");
assert.equal(dtNouvellePhrase([["jm helfen", "aider quelqu’un"]], 0, "present", "relatives", 0).phrase,
  "Das ist der Junge, der dem Kind hilft");
assert.equal(dtNouvellePhrase([["lesen", "lire"]], 0, "passe", "relatives", 1).phrase, "Das ist das, was ich gelesen habe");
assert.equal(dtNouvellePhrase([["mit jm sprechen", "parler avec quelqu’un"]], 0, "present", "relatives", 1).phrase,
  "Das ist Tom, mit dem ich spreche");
assert.equal(dtNouvellePhrase([["schuld sein an + D", "être responsable de"]], 0, "imparfait", "connecteurs", 0).phrase,
  "Wenn ich an dem Streich schuld war, machte ich eine Pause");
assert.equal(dtNouvellePhrase([["jn betrügen", "tromper quelqu’un"]], 0, "passe", "simple", 0).phrase,
  "Gestern habe ich den Mann betrogen");
assert.equal(dtNouvellePhrase([["denn", "car"]], 0, "passe", "chaine", 0).phrase,
  "Ich frage, denn Tom hat gesagt, dass er gewusst hat, dass ich Deutsch gelernt habe");
assert.equal(dtNouvellePhrase([["also", "donc"]], 0, "present", "connecteurs", 1).francais,
  "Je pose donc une question au professeur parce que j’apprends l’allemand");
assert.equal(dtNouvellePhrase([["das Buch", "le livre"]], 0, "present", "simple", 0).variantes[0],
  "Das Buch lese ich heute");
const partiesVerbes = [
  { titre: "Oublier", vocabulaire: "vergessen\toublier\ner vergisst\til oublie" },
  { titre: "Perdre", vocabulaire: "verlieren\tperdre\nsie verlor\telle perdait" },
  { titre: "Savoir", vocabulaire: "wissen\tsavoir\ner weiß\til sait" },
];
const editionVerbes = { ...verbes, parties: partiesVerbes };
assert.equal(executer("dtPublierListe", editionVerbes).revision, verbes.revision);
assert.equal(appeler("dtEnregistrerListe", { session: seconde, liste: verbes.id, activite }).progress.done, 1);
partiesVerbes[0].titre = "Oublier et se souvenir";
const verbesRenommes = executer("dtPublierListe", editionVerbes);
assert.equal(verbesRenommes.versionMots, 1);
assert.equal(appeler("dtProgressionListe", { session: seconde, liste: verbes.id }).progress.done, 1);
partiesVerbes[0].vocabulaire = "vergessen\toublier";
partiesVerbes[1].vocabulaire += "\ner vergisst\til oublie";
partiesVerbes[2].vocabulaire = "wissen\tsavoir\ner weiß\til le sait";
const nouvelleEdition = { ...verbesRenommes, parties: partiesVerbes };
assert.throws(() => executer("dtPublierListe", editionVerbes), /Recharge-la/);
const verbesModifies = executer("dtPublierListe", nouvelleEdition);
assert.equal(verbesModifies.id, verbes.id);
assert.equal(verbesModifies.versionMots, 2);
const relus = executer("dtChargerListe", verbesModifies.id);
assert.deepEqual(Array.from(relus.tailles), [1, 3, 2]);
assert.deepEqual(Array.from(relus.titresParties), ["Oublier et se souvenir", "Perdre", "Savoir"]);
assert.equal(relus.mots[3][0], "er vergisst");
assert.equal(relus.mots[5][1], "il le sait");
const nouveauxVerbes = appeler("dtOuvrirListe", { session: seconde, liste: verbes.id });
assert.match(nouveauxVerbes.html, /const sizes=\[1,3,2\]/);
assert.match(nouveauxVerbes.html, /Perdre · 3 mots/);
assert.equal(appeler("dtProgressionListe", { session: seconde, liste: verbes.id, versionMots: 2 }).progress.done, 0);
assert.ok(suivi.find(ligne => ligne[1] === verbes.id && ligne[14] === 1));
assert.match(nouveauxVerbes.html, /id="homeCumulative"[^>]*>Révision : mélanger les mots de plusieurs listes/);
assert.match(nouveauxVerbes.html, /class="actions-revision"[^>]*>\s*<button id="cumulative"[^>]*>[^<]+<\/button>\s*<button onclick="review\(\)">Revoir mes erreurs<\/button>\s*<button id="teilTest"/);
assert.match(nouveauxVerbes.html, /<button onclick="start\('de',false\)">Dire ou écrire en allemand<\/button>/);
assert.match(nouveauxVerbes.html, /id="homeFinal"[^>]*onclick="finalTest\(\)">Test final<small[^>]*>Tu peux faire ce test plusieurs fois<\/small><\/button>/);
assert.match(nouveauxVerbes.html, /id="teilTest"[^>]*onclick="testerPartie\(\)">Test de cette liste<\/button>/);
assert.match(nouveauxVerbes.html, /<\/h1><button[^>]+aria-label="Imprimer toute la liste"/);
assert.match(nouveauxVerbes.html, /<h2>Les mots de la partie<\/h2><button[^>]+aria-label="Imprimer cette sous-liste"/);
assert.doesNotMatch(nouveauxVerbes.html, /Test hebdomadaire|Test non effectué/);
assert.match(nouveauxVerbes.html, /Dire la réponse/);
assert.doesNotMatch(nouveauxVerbes.html, /Transmettre le résultat|Transmission non confirmée/);
const final = { ...activite, id: "test-final-1", label: "Test final · de", total: 6, done: 6, first: 5, score: 5 };
const transmettreActivite = activite => appeler("dtEnregistrerListe", { session: seconde, liste: verbes.id, versionMots: 2, activite });
assert.equal(transmettreActivite({ ...final, label: "Révision cumulative · mix" }).progress.cumulativeTotal, 0);
assert.equal(transmettreActivite({ ...final, id: "test-final-2" }).progress.cumulativeTotal, 1);
const finalRejoue = transmettreActivite({ ...final, id: "test-final-3", week: 2, first: 6, score: 6, start: final.start + 1 });
assert.equal(finalRejoue.progress.cumulativeTotal, 2);
assert.equal(finalRejoue.progress.done, 0);
assert.equal(finalRejoue.progress.finalResult.score, 6);

for (const [correcte, sansMajuscule] of [["das Haus", "das haus"], ["viel Geld", "viel geld"], ["nach Deutschland", "nach deutschland"]]) {
  assert.equal(reponseCorrespond(correcte, correcte, true), true);
  assert.equal(reponseCorrespond(sansMajuscule, correcte, true), false);
  assert.equal(reponseCorrespond(sansMajuscule, correcte, false), true);
}
for (const [terme, marque] of [
  ["der Streich", "(e)"], ["die Strafe", "(n)"], ["der Mensch", "(en)"], ["das Kind", "(er)"],
  ["das Auto", "(s)"], ["der Baum", "(¨e)"], ["die Folgen", "(Pl.)"],
]) {
  const attendu = `${terme} ${marque}`;
  assert.equal(reponseCorrespond(terme, attendu, true), true);
  assert.equal(reponseCorrespond(attendu, attendu, true), true);
  assert.equal(reponseCorrespond(terme.slice(4), attendu, true), false);
  assert.equal(reponseCorrespond(terme.toLowerCase(), attendu, true), false);
}
assert.equal(reponseCorrespond("der Streich (en)", "der Streich (e)", true), false);
assert.equal(reponseCorrespond("das Kind (er) und die Strafe", "das Kind (er) und die Strafe (n)", true), true);
assert.equal(reponseCorrespond("gehen", "gehen (umgangssprachlich)", true), false);
assert.equal(reponseCorrespond("un mot", "un mot (s)", false, false), false);
for (const saisie of ["die Straße (n)", "die Strasse (n)", "die StraBe (n)", "die Strasse", "die StraBe"]) {
  assert.equal(reponseCorrespond(saisie, "die Straße (n)", true), true);
}
assert.equal(reponseCorrespond("die StraBe (en)", "die Straße (n)", true), false);
assert.equal(reponseCorrespond("die straBe", "die Straße", true), false);
assert.equal(reponseCorrespond("die Strabe", "die Straße", true), false);
assert.equal(reponseCorrespond("daB", "dass", true), false);
assert.equal(reponseCorrespond("StraBe", "Straße", false, false), false);

const locutions = [
  ["schuld sein an + D", "être responsable de"], ["jm helfen", "aider quelqu’un"],
  ["jn betrügen", "tromper quelqu’un"], ["helfen + Datif", "aider"],
  ["sie ist gewachsen", "elle a grandi"], ["Gute Reise und viel Spaß", "Bon voyage et amuse-toi bien !"],
  ["die Strafe (n)", "la punition"],
];
const responsabilite = dtPhrasePourEntree([["die Verantwortung", "la responsabilité"]], 0);
assert.equal(responsabilite.francais, "Je suis responsable du projet");
assert.deepEqual(dtMotsPourFormer(responsabilite.phrase), ["bin", "das", "für", "Ich", "Projekt", "verantwortlich"]);
assert.deepEqual(dtConstructionsPourPhrase(responsabilite.phrase, "die Verantwortung"), [["verantwortlich sein für", "accusatif"]]);
assert.deepEqual(dtConstructionsPourPhrase(dtPhrasePourEntree([["stolz auf + A", "fier de"]], 0).phrase), [["stolz sein auf", "accusatif"]]);
assert.deepEqual(dtConstructionsPourPhrase(dtPhrasePourEntree([["zufrieden sein mit + D", "être satisfait de"]], 0).phrase), [["zufrieden sein mit", "datif"]]);
assert.deepEqual(dtConstructionsPourPhrase("Mit dem Bus fahre ich"), [["mit", "datif"]]);
assert.deepEqual(dtConstructionsPourPhrase("Wir gehen ins Kino"), [["ins (in das)", "accusatif"]]);
assert.deepEqual(dtConstructionsPourPhrase("Ich warte auf dem Bahnsteig"), [["auf", "datif"]]);
assert.deepEqual(dtConstructionsPourPhrase("Ich helfe dem Mann"), [["helfen", "datif (COI en allemand)"]]);
assert.deepEqual(dtConstructionsPourPhrase("Ich rufe den Mann an"), [["anrufen", "accusatif (COD en allemand)"]]);
assert.deepEqual(dtConstructionsPourPhrase("Weil du dem Mann zuhörst, freut er sich"), [["zuhören", "datif (COI en allemand)"]]);
assert.deepEqual(locutions.map((_, index) => dtPhrasePourEntree(locutions, index)?.phrase), [
  "Du bist schuld an dem Streich", "Ich helfe dem Mann", "Ihr betrügt den Mann", "Ich helfe dem Mann",
  "Sie wächst schnell", "Ich wünsche dir eine gute Reise und viel Spaß", undefined,
]);
assert.match(dtPhrasePourEntree(locutions, 1).aide, /helfen \+ datif/);
assert.match(dtPhrasePourEntree(locutions, 2).aide, /betrügen \+ accusatif/);
assert.deepEqual(locutions.map((_, index) => dtPhrasePourEntree(locutions, index)?.francais), [
  "Tu es responsable de la farce", "J’aide l’homme", "Vous trompez l’homme", "J’aide l’homme",
  "Elle grandit vite", "Je te souhaite un bon voyage et de bien t’amuser", undefined,
]);
assert.equal(dtPhrasePourEntree([["Er hat es verstanden", "Il l’a compris"]], 0).subordonneeSeulement, true);
const vocabulaireAvecBus = [["der Bus", "le bus"], ["eine gute Note", "une bonne note"]];
assert.deepEqual(dtPhrasePourEntree(vocabulaireAvecBus, 1), { phrase: "Der Bus kommt", francais: "Le bus arrive", modeleDeBase: true });
const aideFemme = dtPhrasePourEntree([...locutions, ["die Frau (en)", "la femme"]], 1);
assert.equal(aideFemme.phrase, "Ich helfe der Frau");
assert.equal(aideFemme.francais, "J’aide la femme");
const ordreAide = [aideFemme.phrase, ...aideFemme.variantes];
assert.equal(dtReponsePhraseCorrecte("Der Frau helfe ich", ordreAide, "ecrire"), true);
assert.equal(dtReponsePhraseCorrecte("der frau helfe ich", ordreAide, "dire"), true);
assert.equal(dtReponsePhraseCorrecte("Der frau helfe ich", ordreAide, "ecrire"), false);
assert.equal(dtReponsePhraseCorrecte("Der Frau ich helfe", ordreAide, "cartes"), false);
assert.equal(dtReponsePhraseCorrecte("Die Frau helfe ich", ordreAide, "ecrire"), false);
const parler = dtPhrasePourEntree([["mit jm sprechen", "parler à quelqu’un"]], 0);
assert.deepEqual(parler.variantes, ["Mit dem Mann sprichst du"]);
const contraste = ["im Gegesatz zu heute", "contrairement à aujourd’hui"];
assert.equal(dtLibelleLocution(contraste[0]), "im Gegensatz zu heute");
const contrasteSimple = dtPhrasePourEntree([contraste], 0);
assert.equal(contrasteSimple.phrase, "Im Gegensatz zu heute ist es hier sonst ruhig");
assert.equal(contrasteSimple.francais, "D’habitude, c’est calme ici, contrairement à aujourd’hui");
const ordreContraste = [contrasteSimple.phrase, ...contrasteSimple.variantes];
assert.equal(dtReponsePhraseCorrecte("Sonst ist es hier im Gegensatz zu heute ruhig", ordreContraste, "ecrire"), true);
assert.equal(dtReponsePhraseCorrecte("Sonst es ist hier im Gegensatz zu heute ruhig", ordreContraste, "ecrire"), false);
for (const [allemand, francais, variante] of [
  ["sich vegan ernähren", "avoir une alimentation végane", "Vegan ernähre ich mich"],
  ["gut für die Umwelt", "bon pour l’environnement", "Für die Umwelt ist das gut"],
  ["das Buch lesen", "lire le livre", "Das Buch kann man lesen"],
  ["im Park Fußball spielen", "jouer au football au parc", "Im Park kann man Fußball spielen"],
]) {
  const question = dtPhrasePourEntree([[allemand, francais]], 0);
  const solutions = [question.phrase, ...question.variantes];
  for (const mode of ["ecrire", "cartes", "dire"]) {
    assert.equal(dtReponsePhraseCorrecte(variante, solutions, mode), true, `${mode} : ${variante}`);
  }
}
assert.deepEqual(dtAideLexicale(contrasteSimple.phrase, contraste[0]), [
  ["ruhig", "calme"], ["sonst", "d’habitude"], ["hier", "ici"], ["sein", "être"],
]);
assert.deepEqual(dtAideLexicale("Wir sprechen mit dem Mann", "mit jm sprechen"), [["der Mann", "l’homme"]]);
const connecteursContraste = [0, 1, 2].map(rang => dtSubordonneePourEntree([contraste],
  { index: 0, ...contrasteSimple }, "connecteurs", rang));
assert.deepEqual(connecteursContraste.map(question => question.phrase), [
  "Wenn der Bus kommt, steige ich ein", "Ich esse Pizza, weil ich Hunger habe", "Ich weiß, dass du Zeit hast",
]);
assert.deepEqual(connecteursContraste.map(question => question.francais), [
  "Quand le bus arrive, je monte", "Je mange de la pizza parce que j’ai faim", "Je sais que tu as le temps",
]);
assert.ok(connecteursContraste.every(question => question.modeleDeBase));
const vocabulaireAvecPates = [contraste, ["die Nudeln", "les pâtes"]];
assert.equal(dtSubordonneePourEntree(vocabulaireAvecPates, { index: 0, ...contrasteSimple }, "connecteurs", 0).phrase,
  "Wenn die Nudeln fertig sind, essen wir");
assert.deepEqual(dtMotsDePhrase("Ich weiß, dass du Zeit hast."), ["Ich", "weiß", ",", "dass", "du", "Zeit", "hast"]);
const wennBus = connecteursContraste[0];
const bonnesPhrases = [wennBus.phrase, ...wennBus.variantes];
const weilPizza = connecteursContraste[1];
const ordrePizza = [weilPizza.phrase, ...weilPizza.variantes];
assert.equal(dtReponsePhraseCorrecte("Pizza esse ich, weil ich Hunger habe.", ordrePizza, "ecrire"), true);
assert.equal(dtReponsePhraseCorrecte("Pizza ich esse, weil ich Hunger habe.", ordrePizza, "ecrire"), false);
assert.equal(dtReponsePhraseCorrecte("Wenn der Bus kommt , steige ich ein.", bonnesPhrases, "ecrire"), true);
assert.equal(dtReponsePhraseCorrecte("Ich steige ein, wenn der Bus kommt", bonnesPhrases, "ecrire"), true);
assert.equal(dtReponsePhraseCorrecte("Wenn der Bus kommt steige ich ein.", bonnesPhrases, "ecrire"), false);
assert.equal(dtReponsePhraseCorrecte("Wenn der bus kommt, steige ich ein.", bonnesPhrases, "ecrire"), false);
assert.equal(dtReponsePhraseCorrecte("wenn der bus kommt steige ich ein", bonnesPhrases, "dire"), true);
assert.equal(dtReponsePhraseCorrecte("wenn der bus kommt ich steige ein", bonnesPhrases, "dire"), false);
assert.equal(dtVerbeSeparable(wennBus.phrase), true);
assert.equal(dtVerbeSeparable(wennBus.variantes[0]), true);
assert.equal(dtVerbeSeparable("mit dem Mann sprechen"), false);
assert.equal(dtVerbeSeparable("Ich gehe zu Fuß"), false);
assert.equal(dtVerbeSeparable("Sie konnte früher aufstehen"), true);
assert.equal(dtVerbeSeparable("Ich bin früh aufgestanden"), true);
assert.equal(dtVerbeSeparable("zusammenbauen (trennbar)"), true);
const reveil = [["Ich stehe früh auf", "Je me lève tôt"]];
const reveilSubordonne = dtSubordonneePourEntree(reveil, { index: 0, ...dtPhrasePourEntree(reveil, 0) }, "connecteurs", 2);
assert.equal(reveilSubordonne.phrase, "Ich weiß, dass ich früh aufstehe");
assert.equal(reveilSubordonne.regle, "subordonneeSeparable");
assert.equal(dtVerbeSeparable(reveilSubordonne.phrase), true);
assert.equal(dtReponsePhraseCorrecte("Ich weiss, dass ich früh aufstehe.", [reveilSubordonne.phrase], "ecrire"), true);
assert.equal(dtReponsePhraseCorrecte("Ich weiB, dass ich früh aufstehe.", [reveilSubordonne.phrase], "ecrire"), true);
assert.equal(dtReponsePhraseCorrecte("Ich weib, dass ich früh aufstehe.", [reveilSubordonne.phrase], "ecrire"), false);
assert.equal(dtReponsePhraseCorrecte("Ich weiss, daB ich früh aufstehe.", [reveilSubordonne.phrase], "ecrire"), false);
assert.equal(dtReponsePhraseCorrecte("ich weiss daß ich früh aufstehe", [reveilSubordonne.phrase], "dire"), true);
const aideDatif = { ...dtPhrasePourEntree(locutions, 1), index: 1 };
assert.equal(dtSubordonneePourEntree(locutions, aideDatif, "connecteurs", 0).phrase, "Wenn du mir hilfst, bin ich froh");
assert.deepEqual(dtSubordonneePourEntree(locutions, aideDatif, "connecteurs", 0).variantes, ["Ich bin froh, wenn du mir hilfst"]);
const exempleModal = dtSubordonneePourEntree(locutions, aideDatif, "modal", 0);
assert.equal(exempleModal.phrase, "Ich weiß, dass du dem Mann helfen kannst");
assert.equal(dtReponsePhraseCorrecte("Dass du dem Mann helfen kannst, weiß ich", [exempleModal.phrase, ...exempleModal.variantes], "ecrire"), true);
assert.equal(dtSubordonneePourEntree(locutions, aideDatif, "participe", 0).phrase, "Ich weiß, dass du dem Mann geholfen hast");
assert.equal(dtSubordonneePourEntree(locutions, aideDatif, "modalParticipe", 0).phrase, "Ich weiß, dass das Auto repariert werden muss");
assert.equal(dtSubordonneePourEntree(locutions, aideDatif, "chaine", 0).phrase, "Tom sagt, dass er weiß, dass ich dem Mann helfe");
assert.equal(dtSubordonneePourEntree(locutions, aideDatif, "relatives", 0).phrase, "Das ist der Mann, der dem Kind hilft");
assert.match(dtSubordonneePourEntree(locutions, aideDatif, "relatives", 2).phrase, /mit dem ich spiele$/);
assert.match(dtSubordonneePourEntree(locutions, aideDatif, "relatives", 5).phrase, /mit wem du spielst$/);
for (const [type, index, francais] of [
  ["connecteurs", 0, "Quand tu m’aides, je suis content"],
  ["modal", 0, "Je sais que tu peux aider l’homme"],
  ["participe", 0, "Je sais que tu as aidé l’homme"],
  ["modalParticipe", 0, "Je sais que la voiture doit être réparée"],
  ["chaine", 0, "Tom dit qu’il sait que j’aide l’homme"],
  ["relatives", 0, "C’est l’homme qui aide l’enfant"],
  ["relatives", 2, "C’est Tom, avec qui je joue"],
  ["relatives", 5, "Je sais avec qui tu joues"],
]) {
  assert.equal(dtSubordonneePourEntree(locutions, aideDatif, type, index).francais, francais);
}
for (const [type, index, regle, attendu] of [
  ["connecteurs", 0, "subordonneeEnTete", /Après la virgule vient le verbe conjugué/],
  ["connecteurs", 1, "connecteurs", /à la fin de la subordonnée/],
  ["modal", 0, "modal", /le verbe conjugué occupe la toute dernière position\. L’infinitif se place juste avant\./],
  ["participe", 0, "participe", /le verbe conjugué occupe la toute dernière position\. Le participe passé se place juste avant\./],
  ["modalParticipe", 0, "modalParticipe", /participe passé, puis « werden »/],
  ["chaine", 0, "chaine", /avant la virgule qui introduit la seconde/],
  ["relatives", 2, "relative", /Le pronom relatif/],
  ["relatives", 5, "questionIndirecte", /Le mot interrogatif/],
]) {
  const question = dtSubordonneePourEntree(locutions, aideDatif, type, index);
  assert.equal(question.regle, regle);
  assert.match(dtReglesVerbes[regle].texte, attendu);
}
assert.equal(dtPhrasePourEntree([["jm zuhören", "écouter quelqu’un"]], 0).regle, "principaleSeparable");
assert.match(nouveauxVerbes.html, /data-dt-activite="phrases"[^>]*hidden>Former des phrases/);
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
assert.equal(suivi.find(ligne => ligne[1] === longue.id)[indiceLibelle], "Liste longue · Teil 2");
assert.deepEqual(appeler("dtProgressionListe", { session: nouvelleSession, liste: restauree.id, versionMots: 2 }), nouveauScore);

const catalogueEleve = session => appeler("dtCatalogueListes", { session }).historiques;
assert.equal(catalogueEleve(premiere).find(module => module.id === "VeganesLeben").visible, false);

for (const module of modules) {
  const { id } = module;
  const veganes = id === "VeganesLeben";
  const historique = veganes ? "Suivi_VeganesLeben" : "Suivi";
  const actionProgression = veganes ? "getVeganesProgress" : "getProgress";
  const actionSuivi = veganes ? "saveVeganesActivity" : "saveActivity";
  const resultatInitial = { ...activite, id: "histo-avant-edition", actions: 2, known: 0,
    label: veganes ? "Test de vocabulaire partie 1" : "Test hebdomadaire semaine 1" };
  assert.equal(appeler(actionSuivi, { session: nouvelleSession, activity: resultatInitial }).ok, true);
  const notesInitiales = appeler(actionProgression, { session: nouvelleSession });
  assert.equal(notesInitiales.progress.weeks[0].score, 100);
  const anciennesLignes = JSON.stringify(feuilles.get(historique).lignes);

  const retire = executer("dtChangerVisibiliteListe", { id, revision: 1, archivee: true });
  assert.equal(catalogueEleve(nouvelleSession).find(item => item.id === id).visible, false);
  assert.equal(appeler("ouvrirModule", { session: nouvelleSession, module: id }).ok, false);
  const restaure = executer("dtChangerVisibiliteListe", { id, revision: retire.revision, archivee: false });
  assert.equal(appeler("ouvrirModule", { session: nouvelleSession, module: id }).ok, true);
  assert.deepEqual(appeler(actionProgression, { session: nouvelleSession }), notesInitiales);

  const original = executer("dtChargerListe", id);
  let debut = 0;
  const parties = Array.from(original.tailles, (taille, index) => {
    const vocabulaire = original.mots.slice(debut, debut + taille).map(mot => mot.join("\t")).join("\n");
    debut += taille;
    return { titre: original.titresParties[index], vocabulaire };
  });
  const edition = { id, titre: original.titre, revision: restaure.revision, parties };
  assert.equal(executer("dtPublierListe", edition).versionMots, 1);
  parties[0].vocabulaire = `der Bleistift\tle crayon\n${parties[0].vocabulaire}`;
  const modifie = executer("dtPublierListe", edition);
  assert.equal(modifie.id, id);
  assert.equal(modifie.versionMots, 2);
  assert.equal(catalogueEleve(nouvelleSession).find(item => item.id === id).modifie, true);
  assert.equal(appeler("ouvrirModule", { session: nouvelleSession, module: id }).ok, false);
  if (veganes) assert.equal(appeler("dtOuvrirListe", { session: premiere, liste: id }).ok, false);
  const affichage = appeler("dtOuvrirListe", { session: nouvelleSession, liste: id });
  assert.equal(affichage.ok, true, affichage.message);
  assert.match(affichage.html, /der Bleistift/);
  assert.match(affichage.html, /function finalTest/);
  assert.match(affichage.html, /const gapPrompts=\{"[1-9]/);
  assert.deepEqual(appeler(actionProgression, { session: nouvelleSession }), notesInitiales);

  function noter(activite) {
    const resultat = appeler("dtEnregistrerListe", { session: nouvelleSession, liste: id, versionMots: 2, activite });
    assert.equal(resultat.ok, true, resultat.message);
    return resultat.progress;
  }
  assert.equal(noter({ ...resultatInitial, id: "module-modifie" }).weeks[0].score, 100);
  const cumul = noter({ ...resultatInitial, id: "module-cumulatif", label: "Test cumulatif listes 1, 2 – 2 mots" });
  assert.deepEqual(Array.from(cumul.cumulativeResults[0].lists), [1, 2]);
  assert.equal(noter({ ...resultatInitial, id: "module-final", label: "Test final – 2 questions" }).finalResult.score, 2);
  assert.equal(suivi.find(ligne => ligne[1] === id && String(ligne[0]).includes("module-cumulatif"))[indiceLibelle], module.titre);
  assert.throws(() => executer("dtSupprimerListe", { id, revision: restaure.revision, confirmee: true }), /Recharge-la/);
  if (veganes) {
    feuilleCatalogue.getRangeList = () => ({ clearContent() { throw Error("interruption après le retrait définitif"); } });
    assert.throws(() => executer("dtSupprimerListe", { id, revision: modifie.revision, confirmee: true }), /interruption/);
    assert.equal(catalogueEleve(nouvelleSession).find(item => item.id === id).visible, false);
    feuilleCatalogue.getRangeList = getRangeList;
  }
  assert.equal(executer("dtSupprimerListe", { id, revision: modifie.revision, confirmee: true }).id, id);
  assert.equal(executer("dtSupprimerListe", { id, revision: modifie.revision, confirmee: true }).id, id);
  assert.equal(executer("dtInventaireListes").some(item => item.id === id), false);
  assert.equal(catalogueEleve(nouvelleSession).find(item => item.id === id).visible, false);
  assert.equal(appeler("ouvrirModule", { session: nouvelleSession, module: id }).ok, false);
  assert.equal(appeler("dtOuvrirListe", { session: nouvelleSession, liste: id }).ok, false);
  const traces = catalogue.filter(ligne => ligne[0] === id);
  assert.equal(traces.length, 1);
  assert.deepEqual(Object.keys(JSON.parse(traces[0][1])).sort(), ["revision", "supprimee"]);
  assert.equal(JSON.stringify(feuilles.get(historique).lignes), anciennesLignes);
  assert.equal(suivi.some(ligne => ligne[1] === id && ligne[8] === 2), true);
}

const vierge = creerSimulation([assemblage], undefined, { email: () => email });
vierge.proprietes.set("DT_EMAIL_ENSEIGNANT", email);
assert.equal(vierge.executer("dtSupprimerListe", { id: "Basisvokabeln", revision: 1, confirmee: true }).id, "Basisvokabeln");
assert.equal(vierge.executer("dtInventaireListes").some(item => item.id === "Basisvokabeln"), false);
assert.equal(vierge.executer("dtInventaireListes").some(item => item.id === "VeganesLeben"), true);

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

eleves.lignes.push(
  ["prepa-a", "Camille", "Prépa 1", "oui", "0561"],
  ["prepa-b", "Camille", "Prépa 2", "oui", "0562"],
  ["cpge-b", "Alix", "CPGE 2", "oui", "0563"],
);
const prepa1 = connecter("Prépa 1", "0561");
const prepa2 = connecter("Prépa 2", "0562");
const ancienneClasse = appeler("connexion", { prenom: "Alix", classe: "Prépa 2", pin: "0563" });
assert.equal(ancienneClasse.ok, true, ancienneClasse.message);
const termes = "die Prüfung\tl’examen";
const listePrepa1 = executer("dtPublierListe", { titre: "Prépa 1 seule", niveaux: ["Prépa 1"], vocabulaire: termes });
const listePrepa2 = executer("dtPublierListe", { titre: "Prépa 2 seule", niveaux: ["Prépa 2"], vocabulaire: termes });
const listeCommune = executer("dtPublierListe", { titre: "Prépas", niveaux: ["Prépa 2", "Prépa 1"], vocabulaire: termes });
assert.deepEqual(Array.from(listeCommune.niveaux), ["Prépa 1", "Prépa 2"]);
for (const [session, liste, autreListe] of [
  [prepa1, listePrepa1, listePrepa2], [prepa2, listePrepa2, listePrepa1], [ancienneClasse.session, listePrepa2, listePrepa1],
]) {
  assert.deepEqual(Array.from(appeler("dtCatalogueListes", { session }).listes, item => item.id).sort(), [liste.id, listeCommune.id].sort());
  assert.equal(appeler("dtOuvrirListe", { session, liste: liste.id }).ok, true);
  assert.equal(appeler("dtOuvrirListe", { session, liste: autreListe.id }).ok, false);
}
assert.equal(appeler("dtOuvrirListe", { session: nouvelleSession, liste: listeCommune.id }).ok, false);

const classeur = { getSheetByName: nom => feuilles.get(nom) };
const tableau = executer("dtAfficherSuiviClasse_", classeur, { getName: () => "Eleves" });
assert.deepEqual({ ...tableau }, { lignes: 0, colonnes: 0 });
const etat = creerSimulation([assemblage], undefined, { email: () => email });
etat.proprietes.set("DT_EMAIL_ENSEIGNANT", email);
const suiviClasse = etat.executer("dtPublierListe", {
  titre: "Verbes forts", niveaux: ["Première 1"], motsParPartie: "2", titresParties: ["A", "B"],
  vocabulaire: "sehen\tvoir\nlesen\tlire\nfahren\tconduire\ngeben\tdonner",
});
const simple = etat.executer("dtPublierListe", {
  titre: "Au collège", niveaux: ["Première 1"], vocabulaire: "das Heft\tle cahier",
});
const connexionClasse = etat.executer("connexion", "Camille", "Première 1", "0348");
assert.equal(connexionClasse.ok, true, connexionClasse.message);
etat.eleves.lignes.push(["autre", "Camille", "Première 1", "oui", "0549"]);
const transporter = (liste, entree) => etat.executer("dtTransportEssai", JSON.stringify({
  action: "dtEnregistrerListe", session: connexionClasse.session, liste: liste.id, activite: entree,
}));
const enregistrer = (id, label, options = {}) => transporter(suiviClasse, {
  ...activite, id, label, first: 1, total: 2, done: 2, score: 2, seconds: 13, ...options,
});
assert.equal(enregistrer("jeu-de-classe", "Jeu de paires", { week: 2, seconds: 70 }).ok, true);
const journalClasse = etat.feuilles.get("DT_SuiviListes_V3").lignes;
for (const ligne of journalClasse) [ligne[1], ligne[9]] = [ligne[9], ligne[1]];
journalClasse[0][15] = "Note enseignant";
journalClasse[1][15] = "Conservée";
assert.equal(enregistrer("jeu-de-classe", "Jeu de paires", { week: 2, seconds: 75, seq: 2 }).ok, true);
assert.equal(enregistrer("jeu-de-classe", "Jeu de paires", { week: 2, seconds: 88 }).ok, true);
assert.equal(journalClasse[1][1], 75);
assert.equal(journalClasse[1][9], suiviClasse.id);
assert.equal(journalClasse[1][15], "Conservée");
assert.equal(enregistrer("exercice-classe", "Exercices partie 1", { seconds: 3 }).ok, true);
assert.equal(enregistrer("revision-classe", "Révision : mélanger les mots de plusieurs listes", { week: 2, seconds: 41 }).ok, true);
assert.equal(enregistrer("teste-teil", "Test hebdomadaire partie 2", { week: 2, start: activite.start - 4000, seconds: 15, score: 1 }).ok, true);
assert.equal(enregistrer("teste-ancien", "Test final", { start: activite.start - 3000 }).ok, true);
assert.equal(enregistrer("teste-recent", "Test final", { start: activite.start - 2000, score: 1 }).ok, true);
assert.equal(enregistrer("teste-inacheve", "Test final", { status: "Interrompu", start: activite.start - 1000, score: 2 }).ok, true);

const feuilleClasse = etat.insererFeuille("Première 1");
const vueListes = etat.insererFeuille("Listes");
vueListes.appendRow(["ID de la liste", "Nom de la liste", "Classes", "", "Seconde", "Première 1"]);
vueListes.appendRow(["", "", "", "", "", "Verbes forts"]);
feuilleClasse.appendRow(["Module", "Verbes forts"]);
feuilleClasse.appendRow(["Note en ligne 2"]);
feuilleClasse.appendRow(["Prénom", "Dernière liste", "Temps total (min)"]);
feuilleClasse.appendRow(["Camille", "S1", 10]);
feuilleClasse.getRange(5, 25).setValue("À conserver");
feuilleClasse.hideColumns(5, 10);
const celluleB1 = feuilleClasse.getRange(1, 2);
celluleB1.setDataValidation({
  getCriteriaType: () => "VALUE_IN_LIST",
  getCriteriaValues: () => [["Basisvokabeln"], true],
  getAllowInvalid: () => false,
});
const evenement = { source: etat.classeur, range: celluleB1 };
const actualiserClasse = () => etat.executer("editionTableau_", evenement);
const cleStructure = `structureTableau_${feuilleClasse.getSheetId()}`;
actualiserClasse();
assert.deepEqual(JSON.parse(etat.proprietes.get(cleStructure)), { version: 4, lignes: 4, colonnes: 8 });
assert.equal(feuilleClasse.lignes[0][1], "Verbes forts");
assert.equal(feuilleClasse.lignes[1][0], "Note en ligne 2");
assert.equal(feuilleClasse.lignes[4][24], "À conserver");
assert.equal(feuilleClasse.lignes[2][1], "Temps passé");
assert.equal(feuilleClasse.lignes[2][2], "Entraînement");
assert.equal(feuilleClasse.lignes[3][1], "h:mm:ss");
assert.equal(feuilleClasse.lignes[2][4], "Teil 1\nA");
assert.equal(feuilleClasse.lignes[2][6], "Teil 2\nB");
assert.equal(feuilleClasse.isColumnHiddenByUser(7), false);
const [bilanClasse, bilanHomonyme] = etat.executer("dtConstruireSuiviClasse_", etat.classeur, "Première 1", "Verbes forts").bilans;
assert.deepEqual(
  [bilanClasse.secondes, bilanClasse.entrainement, ...Array.from(bilanClasse.parties, partie => partie.secondes)],
  [173, 119, 3, 90],
);
assert.equal(bilanHomonyme.secondes, 0);
const [prenomClasse, tempsClasse, tempsEntrainement, testClasse, tempsPartie1, testPartie1, tempsPartie2, testPartie2] = feuilleClasse.lignes[4];
assert.deepEqual([prenomClasse, testClasse, testPartie1, testPartie2], ["Camille", .5, "", .5]);
assert.match(tempsClasse, /^=\(SUMIFS\('DT_SuiviListes_V3'!\$B\$2:\$B,/);
assert.ok(tempsClasse.includes(`"=eleve:${bilanClasse.id}"`));
assert.ok(tempsClasse.includes(`'DT_SuiviListes_V3'!$J$2:$J,"=${suiviClasse.id}"`));
assert.match(tempsClasse, /\)\/86400$/);
assert.match(tempsEntrainement, /"<>Test \*"/);
assert.match(tempsPartie1, /\$M\$2:\$M,1\)/);
assert.match(tempsPartie2, /\$M\$2:\$M,2\)/);
assert.match(tempsPartie2, /"<>Test final\*"/);
assert.match(feuilleClasse.lignes[5][1], /"=eleve:autre"/);
assert.equal(enregistrer("lecture-en-direct", "Liste des mots", { status: "En cours", seconds: 30.25 }).ok, true);
assert.equal(feuilleClasse.lignes[4][1], tempsClasse);
assert.equal(etat.executer("dtConstruireSuiviClasse_", etat.classeur, "Première 1", "Verbes forts").bilans[0].secondes, 203.25);
assert.deepEqual(Array.from(feuilleClasse.styles.get("L5C1:2x8").couleurs, ligne => ligne[0]), ["#ffffff", "#fbf5db"]);
assert.equal(feuilleClasse.styles.get("L5C1:2x8").formats[0][3], "0%");
assert.equal(feuilleClasse.largeurs.get(6), 62);
const regle = celluleB1.getDataValidation();
assert.equal(regle.getCriteriaType(), "VALUE_IN_RANGE");
const [plage] = regle.getCriteriaValues();
assert.equal(plage.getSheet(), vueListes);
assert.equal(plage.getColumn(), 6);
assert.equal(plage.getRow(), 2);
assert.equal(plage.getA1Notation(), "F2:F");

celluleB1.setValue(simple.titre);
actualiserClasse();
assert.deepEqual(JSON.parse(etat.proprietes.get(cleStructure)), { version: 4, lignes: 4, colonnes: 4 });
assert.equal(feuilleClasse.lignes[0][1], "Au collège");
assert.equal(feuilleClasse.getRange(3, 5).getValue(), "");
assert.equal(feuilleClasse.lignes[4][24], "À conserver");
assert.equal(feuilleClasse.lignes[4][3], "");
assert.equal(celluleB1.getDataValidation(), regle);

celluleB1.setValue("Basisvokabeln");
actualiserClasse();
assert.equal(JSON.parse(etat.proprietes.get(cleStructure)).colonnes, 24);
assert.equal(feuilleClasse.lignes[0][1], "Basisvokabeln");
assert.match(feuilleClasse.lignes[2][22], /^Semaine 10(?:\n|$)/);

celluleB1.setValue("Verbes forts");
etat.classeur.getSpreadsheetLocale = () => "fr_FR";
etat.insererFeuille("CPGE 1");
etat.executer("actualiserTableau_");
assert.equal(celluleB1.getValue(), "Verbes forts");
assert.equal(celluleB1.getDataValidation(), regle);
assert.match(feuilleClasse.lignes[4][1], /\$B\$2:\$B;/);
assert.equal(etat.feuilles.has("Prépa 1"), false);
const tableauGeneral = etat.feuilles.get("Tableau de bord").lignes;
assert.ok(tableauGeneral.some(([classe, liste, actifs, tests, temps]) =>
  classe === "Première 1" && liste === "Verbes forts" && actifs === 2 && tests === 1 && temps === 3.4));

celluleB1.setValue("Choix retiré");
etat.executer("editionTableau_", { ...evenement, source: { getId: () => "autre-classeur" } });
assert.equal(feuilleClasse.lignes[2][4], "Teil 1\nA");
actualiserClasse();
assert.equal(celluleB1.getValue(), "Choix retiré");
assert.match(feuilleClasse.lignes[2][0], /disponible/);

celluleB1.setValue("Verbes forts");
journalClasse[0][9] = "En-tête inconnu";
actualiserClasse();
assert.equal(feuilleClasse.lignes[0][1], "Verbes forts");
assert.equal(feuilleClasse.lignes[2][4], "Teil 1\nA");
assert.equal(feuilleClasse.lignes[4][1], "");
assert.match(feuilleClasse.styles.get("L3C2:1x1").note, /ID liste/);

feuilleClasse.getRange(4, 9).setValue("Note hors du tableau");
celluleB1.setValue("Basisvokabeln");
assert.throws(actualiserClasse, /cellules sont déjà utilisées/);
assert.equal(feuilleClasse.getRange(4, 9).getValue(), "Note hors du tableau");
console.log("Déclencheurs de classe : sélection B1 préservée, parties immédiates, score et durée, migration et données annexes vérifiés.");
console.log("Atelier, modules historiques, suppression définitive, accès par classe et suivi : OK sur profils simulés.");
