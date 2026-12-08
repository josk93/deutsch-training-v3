import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const fichiers = process.argv.slice(2);
if (fichiers.length !== 3) {
  console.error("Usage : node tests/apps-script/verifier_parcours_basis.mjs Code.gs Security.gs Suivi.gs");
  process.exit(2);
}

function feuille(lignes = []) {
  return {
    lignes,
    getLastRow: () => lignes.length,
    appendRow: ligne => lignes.push([...ligne]),
    setFrozenRows() {},
    getDataRange() {
      const valeurs = () => lignes.map(ligne => [...ligne]);
      return { getValues: valeurs, getDisplayValues: valeurs };
    },
    getRange(debut, colonne, hauteur = 1, largeur = 1) {
      return {
        getValue: () => lignes[debut - 1][colonne - 1],
        setValues(valeurs) {
          assert.equal(valeurs.length, hauteur);
          for (const [index, valeur] of valeurs.entries()) {
            assert.equal(valeur.length, largeur);
            const ligne = lignes[debut - 1 + index] ??= [];
            ligne.splice(colonne - 1, largeur, ...valeur);
          }
        },
        createTextFinder(texte) {
          return {
            matchEntireCell(entier) {
              assert.equal(entier, true);
              return {
                findNext() {
                  const index = lignes.slice(debut - 1, debut - 1 + hauteur)
                    .findIndex(ligne => String(ligne[colonne - 1]) === texte);
                  return index < 0 ? null : { getRow: () => debut + index };
                },
              };
            },
          };
        },
      };
    },
  };
}

const eleves = feuille([
  ["ID", "Prénom", "Classe", "Actif", "PIN"],
  ["eleve-a", "Camille", "Seconde", "oui", "0257"],
  ["eleve-b", "Camille", "Première 1", "oui", "0348"],
]);
const feuilles = new Map([["Eleves", eleves]]);
const cache = new Map();
const proprietes = new Map();
const classeur = {
  getSheetByName: nom => feuilles.get(nom) ?? null,
  insertSheet(nom) {
    const nouvelle = feuille();
    feuilles.set(nom, nouvelle);
    return nouvelle;
  },
};

// Les scripts transmis s'exécutent avec des élèves fictifs et des services simulés.
const env = {
  SpreadsheetApp: { openById: () => classeur },
  CacheService: { getScriptCache: () => ({
    get: cle => cache.get(cle) ?? null,
    put: (cle, valeur) => cache.set(cle, valeur),
    remove: cle => cache.delete(cle),
  }) },
  PropertiesService: { getScriptProperties: () => ({
    getProperty: cle => proprietes.get(cle) ?? null,
    setProperty: (cle, valeur) => proprietes.set(cle, valeur),
    deleteProperty: cle => proprietes.delete(cle),
  }) },
  LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
  Utilities: {
    getUuid: randomUUID,
    DigestAlgorithm: { SHA_256: "sha256" },
    computeDigest: (algorithme, valeur) => createHash(algorithme).update(valeur).digest(),
    base64EncodeWebSafe: valeur => valeur.toString("base64url"),
  },
  HtmlService: {
    createTemplateFromFile(fichier) {
      const page = { evaluate: () => ({ getContent: () => `<p>${fichier} · ${page.eleve.id}</p>` }) };
      return page;
    },
  },
  ContentService: {
    createTextOutput: texte => ({ setMimeType: () => JSON.parse(texte) }),
    MimeType: { JSON: "application/json" },
  },
  console,
};

runInNewContext(fichiers.map(fichier => readFileSync(fichier, "utf8")).join("\n"), env);

const post = donnees => env.doPost({ postData: { contents: JSON.stringify(donnees) } });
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
