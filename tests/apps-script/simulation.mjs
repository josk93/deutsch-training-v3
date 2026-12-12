import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

function feuille(lignes = [], nom = "", identifiant = 0) {
  let masquee = false;
  let colonnes = 26;
  let capacite = 1000;
  const colonnesMasquees = new Set();
  const plages = new Map();
  const styles = new Map();
  const largeurs = new Map();
  const instance = {
    lignes, styles, largeurs,
    getName: () => nom,
    getSheetId: () => identifiant,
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
    setFrozenColumns() {},
    setRowHeight() {},
    isSheetHidden: () => masquee,
    hideSheet() { masquee = true; },
    hideColumns(debut, nombre) {
      for (let index = debut; index < debut + nombre; index++) colonnesMasquees.add(index);
    },
    showColumns(debut, nombre) {
      for (let index = debut; index < debut + nombre; index++) colonnesMasquees.delete(index);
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
      const a1 = typeof debut === "string" ? debut : null;
      if (a1) {
        const plageOuverte = /^([A-Z]+)([1-9][0-9]*):\1$/.exec(a1);
        assert.ok(plageOuverte, a1);
        colonne = [...plageOuverte[1]].reduce((numero, lettre) => numero * 26 + lettre.charCodeAt(0) - 64, 0);
        debut = Number(plageOuverte[2]);
        hauteur = capacite - debut + 1;
      }
      const style = () => {
        const cle = `L${debut}C${colonne}:${hauteur}x${largeur}`;
        if (!styles.has(cle)) styles.set(cle, {});
        return styles.get(cle);
      };
      const plage = {
        getSheet: () => instance,
        getRow: () => debut,
        getColumn: () => colonne,
        getNumRows: () => hauteur,
        getNumColumns: () => largeur,
        getA1Notation() {
          const adresse = `L${debut}C${colonne}:${hauteur}x${largeur}`;
          plages.set(adresse, plage);
          return a1 || adresse;
        },
        clearContent() {
          for (const ligne of lignes.slice(debut - 1, debut - 1 + hauteur)) {
            ligne?.fill("", colonne - 1, colonne - 1 + largeur);
          }
        },
        clearFormat() { Object.keys(style()).forEach(cle => delete style()[cle]); },
        clearNote() { delete style().note; },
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
        getDataValidation: () => style().validation ?? null,
        setDataValidation(regle) { style().validation = regle; },
        clearDataValidations() { delete style().validation; },
        setBackgrounds(couleurs) { style().couleurs = couleurs; },
        setNumberFormats(formats) { style().formats = formats; },
        breakApart() {},
        merge() {},
        setValue(valeur) {
          const ligne = lignes[debut - 1] ??= [];
          ligne[colonne - 1] = valeur;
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
  return instance;
}

export function creerSimulation(fichiers, rendreModule = (fichier, eleve) => `<p>${fichier} · ${eleve.id}</p>`,
  { feuilles = new Map(), email = () => "", lireModule = fichier => fichier, traduire } = {}) {
  const eleves = feuilles.get("Eleves") ?? feuille([
    ["ID", "Prénom", "Classe", "Actif", "PIN"],
    ["eleve-a", "Camille", "Seconde", "oui", "0257"],
    ["eleve-b", "Camille", "Première 1", "oui", "0348"],
  ], "Eleves", 1);
  feuilles.set("Eleves", eleves);
  const suivis = new Map();
  let suiviActif = feuilles;
  const cache = new Map();
  const proprietes = new Map();
  let prochainId = 2;
  let identifiantClasseur;
  const classeur = {
    getId: () => identifiantClasseur,
    getSheets: () => [...feuilles.values()],
    getSheetByName: nom => nom === "Suivi" ? suiviActif.get(nom) ?? null : feuilles.get(nom) ?? null,
    insertSheet(nom) {
      const nouvelle = feuille([], nom, prochainId++);
      (nom === "Suivi" ? suiviActif : feuilles).set(nom, nouvelle);
      return nouvelle;
    },
  };

  // Les scripts transmis s'exécutent avec des élèves fictifs et des services simulés.
  const env = {
    LanguageApp: { translate: traduire },
    SpreadsheetApp: {
      openById: () => classeur,
      flush() {},
      newDataValidation() {
        let type;
        let valeur;
        let autorisee = true;
        return {
          requireValueInRange(plage) { type = "VALUE_IN_RANGE"; valeur = plage; return this; },
          requireValueInList(choix) { type = "VALUE_IN_LIST"; valeur = choix; return this; },
          setAllowInvalid(indicateur) { autorisee = indicateur; return this; },
          build: () => ({ getCriteriaType: () => type, getCriteriaValues: () => [valeur], getAllowInvalid: () => autorisee }),
        };
      },
    },
    Session: { getActiveUser: () => ({ getEmail: email }) },
    CacheService: { getScriptCache: () => ({
      get: cle => cache.get(cle) ?? null,
      put: (cle, valeur) => cache.set(cle, valeur),
      remove: cle => cache.delete(cle),
    }) },
    PropertiesService: { getScriptProperties: () => ({
      getProperty: cle => proprietes.get(cle) ?? null,
      getProperties: () => Object.fromEntries(proprietes),
      setProperty: (cle, valeur) => proprietes.set(cle, valeur),
      setProperties: valeurs => Object.entries(valeurs).forEach(([cle, valeur]) => proprietes.set(cle, valeur)),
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

  const code = fichiers.map(fichier => readFileSync(fichier, "utf8")).join("\n");
  identifiantClasseur = runInNewContext(code + '\n;typeof SHEET_ID === "undefined" ? "" : SHEET_ID;', env);

  return {
    eleves,
    feuilles,
    proprietes,
    classeur,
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
