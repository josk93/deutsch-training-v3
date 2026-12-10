import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

function feuille(lignes = [], nom = "") {
  let masquee = false;
  let colonnes = 26;
  let capacite = 1000;
  const colonnesMasquees = new Set();
  const plages = new Map();
  const styles = new Map();
  const largeurs = new Map();
  return {
    lignes, styles, largeurs,
    getName: () => nom,
    getLastRow: () => lignes.length,
    getLastColumn: () => Math.max(0, ...lignes.map(ligne => ligne.length)),
    getMaxColumns: () => colonnes,
    getMaxRows: () => capacite,
    insertRowsAfter(index, nombre) {
      assert.equal(index, capacite);
      capacite += nombre;
    },
    insertColumnsAfter(index, nombre) {
      assert.equal(index, colonnes);
      colonnes += nombre;
    },
    appendRow: ligne => lignes.push([...ligne]),
    setFrozenRows() {},
    isSheetHidden: () => masquee,
    hideSheet() { masquee = true; },
    hideColumns(debut, nombre) {
      for (let index = debut; index < debut + nombre; index++) colonnesMasquees.add(index);
    },
    setColumnWidth(colonne, largeur) { largeurs.set(colonne, largeur); },
    setColumnWidths(debut, nombre, largeur) {
      for (let index = debut; index < debut + nombre; index++) largeurs.set(index, largeur);
    },
    isColumnHiddenByUser: numero => colonnesMasquees.has(numero),
    getDataRange() {
      const valeurs = () => lignes.map(ligne => [...ligne]);
      return { getValues: valeurs, getDisplayValues: valeurs };
    },
    getRangeList(adresses) {
      return {
        clearContent: () => adresses.forEach(adresse => plages.get(adresse).clearContent()),
        setValue: valeur => adresses.forEach(adresse => plages.get(adresse).setValue(valeur)),
      };
    },
    getRange(debut, colonne, hauteur = 1, largeur = 1) {
      const style = () => {
        const cle = `L${debut}C${colonne}:${hauteur}x${largeur}`;
        if (!styles.has(cle)) styles.set(cle, {});
        return styles.get(cle);
      };
      const plage = {
        getA1Notation() {
          const adresse = `L${debut}C${colonne}:${hauteur}x${largeur}`;
          plages.set(adresse, plage);
          return adresse;
        },
        clearContent() {
          for (const ligne of lignes.slice(debut - 1, debut - 1 + hauteur)) {
            ligne.fill("", colonne - 1, colonne - 1 + largeur);
          }
        },
        clearFormat() { Object.keys(style()).forEach(cle => delete style()[cle]); },
        getValue: () => lignes[debut - 1]?.[colonne - 1] ?? "",
        getDisplayValue() { return String(this.getValue()); },
        getValues: () => Array.from({ length: hauteur }, (_, i) =>
          Array.from({ length: largeur }, (_, j) => lignes[debut - 1 + i]?.[colonne - 1 + j] ?? "")),
        isBlank() { return this.getValues().every(ligne => ligne.every(valeur => valeur === "")); },
        getDisplayValues: () => lignes.slice(debut - 1, debut - 1 + hauteur)
          .map(ligne => ligne.slice(colonne - 1, colonne - 1 + largeur)),
        setNumberFormat() { return this; },
        setBackground() { return this; },
        setFontColor() { return this; },
        setFontWeight() { return this; },
        setWrap() { return this; },
        setNote(note) { style().note = note; },
        setBackgrounds(couleurs) { style().couleurs = couleurs; },
        setNumberFormats(formats) { style().formats = formats; },
        breakApart() {},
        merge() {},
        setValue(valeur) {
          lignes[debut - 1][colonne - 1] = valeur;
          return this;
        },
        setValues(valeurs) {
          assert.equal(valeurs.length, hauteur);
          for (const [index, valeur] of valeurs.entries()) {
            assert.equal(valeur.length, largeur);
            const ligne = lignes[debut - 1 + index] ??= [];
            valeur.forEach((contenu, decalage) => { ligne[colonne - 1 + decalage] = contenu; });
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
      return plage;
    },
  };
}

export function creerSimulation(fichiers, rendreModule = (fichier, eleve) => `<p>${fichier} · ${eleve.id}</p>`,
  { feuilles = new Map(), email = () => "", lireModule = fichier => fichier } = {}) {
  const eleves = feuilles.get("Eleves") ?? feuille([
    ["ID", "Prénom", "Classe", "Actif", "PIN"],
    ["eleve-a", "Camille", "Seconde", "oui", "0257"],
    ["eleve-b", "Camille", "Première 1", "oui", "0348"],
  ]);
  feuilles.set("Eleves", eleves);
  const suivis = new Map();
  let suiviActif = feuilles;
  const cache = new Map();
  const proprietes = new Map();
  const classeur = {
    getSheetByName: nom => nom === "Suivi" ? suiviActif.get(nom) ?? null : feuilles.get(nom) ?? null,
    insertSheet(nom) {
      const nouvelle = feuille([], nom);
      (nom === "Suivi" ? suiviActif : feuilles).set(nom, nouvelle);
      return nouvelle;
    },
  };

  // Les scripts transmis s'exécutent avec des élèves fictifs et des services simulés.
  const env = {
    SpreadsheetApp: { openById: () => classeur, flush() {} },
    Session: { getActiveUser: () => ({ getEmail: email }) },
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
    LockService: { getScriptLock: () => ({ tryLock: () => true, waitLock() {}, releaseLock() {} }) },
    Utilities: {
      getUuid: randomUUID,
      DigestAlgorithm: { SHA_256: "sha256" },
      computeDigest: (algorithme, valeur) => createHash(algorithme).update(valeur).digest(),
      base64EncodeWebSafe: valeur => valeur.toString("base64url"),
    },
    HtmlService: {
      createHtmlOutput: contenu => ({ getContent: () => contenu, setTitle() { return this; }, addMetaTag() { return this; } }),
      createHtmlOutputFromFile(fichier) {
        return { getContent: () => fichier, setTitle() { return this; }, addMetaTag() { return this; } };
      },
      createTemplateFromFile(fichier) {
        const page = {
          getRawContent: () => lireModule(fichier),
          evaluate: () => ({ getContent: () => rendreModule(fichier, page.eleve, page.session) }),
        };
        return page;
      },
      createTemplate(contenu) { return this.createTemplateFromFile(contenu); },
    },
    ContentService: {
      createTextOutput: texte => ({
        setMimeType() {
          const resultat = JSON.parse(texte);
          Object.defineProperty(resultat, "getContent", { value: () => texte });
          return resultat;
        },
      }),
      MimeType: { JSON: "application/json" },
    },
    console,
    Logger: console,
  };

  runInNewContext(fichiers.map(fichier => readFileSync(fichier, "utf8")).join("\n"), env);

  return {
    eleves,
    feuilles,
    proprietes,
    insererFeuille: nom => classeur.insertSheet(nom),
    executer: (fonction, ...args) => env[fonction](...args),
    identifier: session => env.obtenirEleve_(session),
    envoyer(corps, liste) {
      if (liste && !suivis.has(liste)) suivis.set(liste, new Map());
      suiviActif = liste ? suivis.get(liste) : feuilles;
      try {
        return env.doPost({ postData: { contents: corps } });
      } finally {
        suiviActif = feuilles;
      }
    },
  };
}
