function classesSuivi_() {
  return DT_LISTES.classes;
}

function dtPlageMenuClasse_(classeur, classe) {
  for (const nom of ["Listes", "Menus listes"]) {
    const feuille = classeur.getSheetByName(nom);
    if (!feuille || feuille.getLastColumn() < 5 || feuille.getMaxRows() < 2) continue;
    const [entetes] = feuille.getRange(1, 1, 1, feuille.getLastColumn()).getDisplayValues();
    if (normaliser_(entetes[1]) !== "nom de la liste") continue;
    const index = entetes.slice(4, 11).findIndex(titre => dtNormaliserClasse_(titre) === dtNormaliserClasse_(classe));
    if (index >= 0) {
      const colonne = "EFGHIJK"[index];
      return feuille.getRange(colonne + "2:" + colonne);
    }
  }
  return null;
}

function dtConfigurerMenuClasse_(classeur, feuille, classe, catalogue) {
  const cellule = feuille.getRange(1, 2);
  const regle = cellule.getDataValidation();
  const plage = dtPlageMenuClasse_(classeur, classe);
  const type = String(regle?.getCriteriaType() || "");
  const [source] = regle?.getCriteriaValues() || [];
  if (plage) {
    if (type === "VALUE_IN_RANGE" && source.getSheet().getSheetId() === plage.getSheet().getSheetId() &&
        source.getA1Notation() === plage.getA1Notation() && !regle.getAllowInvalid()) return;
    cellule.setDataValidation(SpreadsheetApp.newDataValidation().requireValueInRange(plage, true).setAllowInvalid(false).build());
    return;
  }
  const titres = [...new Set(dtChoixListesClasse_(catalogue, classe).map(liste => liste.titre))];
  if (!titres.length) {
    if (regle) cellule.clearDataValidations();
    return;
  }
  if (type === "VALUE_IN_LIST" && !regle.getAllowInvalid() && JSON.stringify(source) === JSON.stringify(titres)) return;
  cellule.setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(titres, true).setAllowInvalid(false).build());
}

function dtEmpriseTableauClasse_(feuille, structure) {
  if (structure?.version === 4) return { lignes: structure.lignes, colonnes: structure.colonnes };
  const hauteur = feuille.getLastRow() - DT_LIGNE_SUIVI_CLASSE + 1;
  if (hauteur < 1 || feuille.getLastColumn() < 2) return { lignes: 0, colonnes: 0 };
  const [entetes] = feuille.getRange(DT_LIGNE_SUIVI_CLASSE, 1, 1, feuille.getLastColumn()).getDisplayValues();
  const fin = entetes.indexOf("Temps total (min)");
  if (entetes[0] !== "Prénom" || entetes[1] !== "Dernière liste" || fin < 2) return { lignes: 0, colonnes: 0 };
  const noms = feuille.getRange(DT_LIGNE_SUIVI_CLASSE, 1, hauteur, 1).getDisplayValues();
  const vide = noms.findIndex(([nom]) => !nom);
  return { lignes: vide < 0 ? hauteur : vide, colonnes: fin + 1 };
}

function ecrireClasse_(classeur, classe, contexte = dtContexteSuiviClasse_(classeur), feuille) {
  const cleClasse = dtNormaliserClasse_(classe);
  feuille = feuille || classeur.getSheets().find(sh => dtNormaliserClasse_(sh.getName()) === cleClasse) ||
    classeur.insertSheet(classe);
  const proprietes = PropertiesService.getScriptProperties();
  const cle = "structureTableau_" + feuille.getSheetId();
  const emprise = dtEmpriseTableauClasse_(feuille, JSON.parse(proprietes.getProperty(cle) || "null"));
  const resultat = dtAfficherSuiviClasse_(classeur, feuille, emprise, contexte);
  proprietes.setProperty(cle, JSON.stringify({ version: 4, ...resultat }));
  dtConfigurerMenuClasse_(classeur, feuille, classe, contexte.catalogue);
  const etiquette = feuille.getRange(1, 1);
  if (!etiquette.getValue()) etiquette.setValue("Liste").setFontWeight("bold");
}

function actualiserTableau_() {
  const classeur = SpreadsheetApp.openById(SHEET_ID);
  const contexte = dtContexteSuiviClasse_(classeur);
  const valeurs = [["Classe", "Module", "Élèves actifs", "Élèves ayant fait un test", "Temps total (min)"]];
  const erreurs = [];
  for (const classe of classesSuivi_()) {
    const verrou = LockService.getScriptLock();
    verrou.waitLock(30000);
    try {
      ecrireClasse_(classeur, classe, contexte);
      SpreadsheetApp.flush();
    } catch (erreur) {
      erreurs.push(classe + " : " + erreur.message);
    } finally {
      verrou.releaseLock();
    }
    for (const liste of dtChoixListesClasse_(contexte.catalogue, classe)) {
      const { bilans, avertissement } = dtConstruireSuiviClasse_(classeur, classe, liste.id, contexte);
      const temps = avertissement ? 0 : bilans.reduce((total, bilan) => total + bilan.secondes + bilan.secondesTests, 0);
      valeurs.push([classe, liste.titre.replace(/^\s*[=+@-]/, "'$&"), bilans.length,
        avertissement ? "" : bilans.filter(bilan => bilan.test).length, avertissement ? "" : Math.round(temps / 6) / 10]);
    }
  }

  const verrou = LockService.getScriptLock();
  verrou.waitLock(30000);
  try {
    const feuille = classeur.getSheetByName("Tableau de bord") || classeur.insertSheet("Tableau de bord");
    const anciennesLignes = feuille.getLastRow();
    const capacite = feuille.getMaxRows();
    const largeur = feuille.getMaxColumns();
    if (capacite < valeurs.length) feuille.insertRowsAfter(capacite, valeurs.length - capacite);
    if (largeur < 5) feuille.insertColumnsAfter(largeur, 5 - largeur);
    feuille.getRange(1, 1, valeurs.length, 5).setValues(valeurs);
    if (anciennesLignes > valeurs.length) feuille.getRange(valeurs.length + 1, 1, anciennesLignes - valeurs.length, 5).clearContent();
    feuille.getRange(1, 1, 1, 5).setBackground("#e3e9d8").setFontColor("#27382c").setFontWeight("bold").setWrap(true);
    feuille.setFrozenRows(1);
    if (valeurs.length > 1) feuille.getRange(2, 5, valeurs.length - 1, 1).setNumberFormat("0.0");
    for (const nom of ["Suivi", "Suivi_VeganesLeben", "Seconde – Veganes Leben"]) {
      const source = classeur.getSheetByName(nom);
      if (source && !source.isSheetHidden()) source.hideSheet();
    }
    SpreadsheetApp.flush();
  } finally {
    verrou.releaseLock();
  }
  if (erreurs.length) throw Error(erreurs.join("\n"));
}

function editionTableau_(e) {
  if (!e?.range || e.source?.getId() !== SHEET_ID || e.range.getRow() !== 1 || e.range.getColumn() !== 2 ||
      e.range.getNumRows() !== 1 || e.range.getNumColumns() !== 1) return;
  const feuille = e.range.getSheet();
  const classe = classesSuivi_().find(nom => dtNormaliserClasse_(nom) === dtNormaliserClasse_(feuille.getName()));
  if (!classe) return;
  const verrou = LockService.getScriptLock();
  verrou.waitLock(30000);
  try {
    ecrireClasse_(e.source, classe, undefined, feuille);
    SpreadsheetApp.flush();
  } finally {
    verrou.releaseLock();
  }
}

function installerTableau_() {
  actualiserTableau_();
  for (const declencheur of ScriptApp.getProjectTriggers()) {
    if (["editionTableau_", "actualiserTableau_"].includes(declencheur.getHandlerFunction())) {
      ScriptApp.deleteTrigger(declencheur);
    }
  }
  ScriptApp.newTrigger("editionTableau_").forSpreadsheet(SHEET_ID).onEdit().create();
  ScriptApp.newTrigger("actualiserTableau_").timeBased().everyMinutes(5).create();
}
