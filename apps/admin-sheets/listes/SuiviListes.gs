const DT_ONGLET_SUIVI_LISTES = "DT_SuiviListes_V3";
const DT_ENTETES_SUIVI_LISTES = [
  "Clé activité", "ID liste", "ID élève", "Version", "Activité", "Statut", "Total",
  "Premier essai", "Score", "Durée (secondes)", "Chronométrage actif", "Début",
];
const DT_COLONNES_SUITE_SUIVI = ["Partie", "Bons par essai", "Version mots"];
const DT_ENTETE_LIBELLE_LISTE_SUIVI = "Liste / sous-liste";
const DT_PREMIERE_COLONNE_LIBELLE_SUIVI = 17; // P peut contenir la colonne Prénom de l’enseignant.

function dtLireTableSuiviListes_(feuille) {
  if (!feuille || !feuille.getLastRow()) return { positions: [], lignes: [], brutes: [], entetes: [] };
  const [entetes, ...brutes] = feuille.getDataRange().getValues();
  const titres = entetes.map(normaliser_);
  const positions = [...DT_ENTETES_SUIVI_LISTES, ...DT_COLONNES_SUITE_SUIVI].map((titre, index) => {
    const normalise = normaliser_(titre);
    const position = titres.indexOf(normalise);
    if (position >= 0 && titres.lastIndexOf(normalise) !== position) {
      throw Error(`La colonne « ${titre} » est présente plusieurs fois dans « ${DT_ONGLET_SUIVI_LISTES} ».`);
    }
    if (position < 0 && index < DT_ENTETES_SUIVI_LISTES.length) {
      const cellule = String.fromCharCode(65 + index) + "1";
      throw Error(`Vérifie les titres de la ligne 1 dans « ${DT_ONGLET_SUIVI_LISTES} ». En-tête d’origine : ${cellule} (${titre}).`);
    }
    return position;
  });
  const lignes = brutes.map(ligne => positions.map(position => ligne[position] ?? ""));
  return { positions, lignes, brutes, entetes };
}

function dtAjouterColonnesSuiviListes_(feuille, table) {
  DT_COLONNES_SUITE_SUIVI.forEach((titre, index) => {
    const ordre = DT_ENTETES_SUIVI_LISTES.length + index;
    if (table.positions[ordre] >= 0) return;
    const libre = ordre >= table.entetes.length || feuille.getRange(1, ordre + 1, table.brutes.length + 1, 1).isBlank();
    const position = libre ? ordre : table.entetes.length;
    const capacite = feuille.getMaxColumns();
    if (position >= capacite) feuille.insertColumnsAfter(capacite, position - capacite + 1);
    feuille.getRange(1, position + 1).setValue(titre);
    table.entetes[position] = titre;
    table.positions[ordre] = position;
  });
}

function dtEcrireActiviteSuiviListe_(feuille, numero, positions, valeurs, nouvelle) {
  if (positions.every((position, index) => position === index)) {
    feuille.getRange(numero, 1, 1, valeurs.length).setValues([valeurs]);
    return;
  }
  const cellules = positions.map((position, index) => ({ position, valeur: valeurs[index], index }))
    .filter(({ index }) => index !== 0 && index !== 3)
    .sort((a, b) => a.position - b.position);
  const groupes = [];
  for (const { position, valeur } of cellules) {
    const contigu = groupes.at(-1);
    if (contigu && position === contigu.debut + contigu.valeurs.length) contigu.valeurs.push(valeur);
    else groupes.push({ debut: position, valeurs: [valeur] });
  }
  for (const { debut, valeurs } of groupes) feuille.getRange(numero, debut + 1, 1, valeurs.length).setValues([valeurs]);
  // La version valide la mise à jour. Pour une nouvelle ligne, la clé valide son insertion.
  feuille.getRange(numero, positions[3] + 1).setValue(valeurs[3]);
  if (nouvelle) feuille.getRange(numero, positions[0] + 1).setValue(valeurs[0]);
}

function dtLibelleListeSuivi_(liste, numero, activite) {
  if (!liste?.titre) return "Titre de liste indisponible";
  const titrePartie = liste.titresParties?.[numero - 1];
  const tailles = DT_LISTES.taillesParties(liste);
  const partie = liste.id === "Basisvokabeln" ? `Semaine ${numero}` : `Teil ${numero}`;
  const pourUnePartie = tailles.length > 1 && tailles[numero - 1] && !/^Test (?:cumulatif|final)\b/.test(activite);
  const libelle = pourUnePartie ? `${liste.titre} · ${titrePartie || partie}` : liste.titre;
  return libelle.replace(/^\s*[=+@-]/, "'$&");
}

function dtColonneLibelleSuivi_(feuille) {
  const derniere = feuille.getLastColumn();
  if (derniere) {
    const [entetes] = feuille.getRange(1, 1, 1, derniere).getValues();
    const index = entetes.indexOf(DT_ENTETE_LIBELLE_LISTE_SUIVI);
    if (index >= 0) return { numero: index + 1, aCreer: false };
  }
  const numero = Math.max(DT_PREMIERE_COLONNE_LIBELLE_SUIVI, derniere + 1);
  const capacite = feuille.getMaxColumns();
  if (numero > capacite) feuille.insertColumnsAfter(capacite, numero - capacite);
  return { numero, aCreer: true };
}

function dtCompleterLibellesSuivi_(classeur, feuille, { lignes, brutes }, colonne) {
  if (colonne.aCreer) feuille.getRange(1, colonne.numero).setValue(DT_ENTETE_LIBELLE_LISTE_SUIVI);
  const manquantes = lignes.flatMap((ligne, index) => ligne[0] && !brutes[index][colonne.numero - 1] ? [index] : []);
  if (manquantes.length) {
    const revisions = new Map();
    for (const entree of dtLireRevisionsListes_(classeur)) {
      const { liste } = entree;
      if (!liste.mots?.length) continue;
      const cle = `${liste.id}:${liste.versionMots}`;
      if (!revisions.has(cle)) revisions.set(cle, []);
      revisions.get(cle).push(entree);
    }
    for (const entrees of revisions.values()) entrees.sort((a, b) => b.liste.revision - a.liste.revision);
    const plagesParLibelle = new Map();
    for (const index of manquantes) {
      const [, id, , , activite, , , , , , , debut, partie, , version] = lignes[index];
      const entrees = revisions.get(`${id}:${Number(version) || 1}`) ?? [];
      const date = +new Date(debut);
      const entree = entrees.find(item => +new Date(item.publieeLe) <= date) ?? entrees[entrees.length - 1];
      const libelle = dtLibelleListeSuivi_(entree?.liste, Number(partie) || 1, activite);
      brutes[index][colonne.numero - 1] = libelle;
      if (!plagesParLibelle.has(libelle)) plagesParLibelle.set(libelle, []);
      plagesParLibelle.get(libelle).push(feuille.getRange(index + 2, colonne.numero).getA1Notation());
    }
    for (const [libelle, plages] of plagesParLibelle) feuille.getRangeList(plages).setValue(libelle);
  }
  return manquantes.length;
}

function afficherNomsListesSuivi() {
  if (!dtAccesEnseignant_()) throw Error("Accès enseignant requis.");
  const verrou = LockService.getScriptLock();
  if (!verrou.tryLock(5000)) throw Error("Serveur occupé. Réessaie dans quelques instants.");
  try {
    const classeur = SpreadsheetApp.openById(SHEET_ID);
    const feuille = classeur.getSheetByName(DT_ONGLET_SUIVI_LISTES);
    if (!feuille || feuille.getLastRow() === 0) throw Error("Aucun résultat de liste à afficher pour l’instant.");
    const table = dtLireTableSuiviListes_(feuille);
    const colonne = dtColonneLibelleSuivi_(feuille);
    const nombre = dtCompleterLibellesSuivi_(classeur, feuille, table, colonne);
    for (const position of table.positions.slice(0, 2)) feuille.hideColumns(position + 1, 1);
    SpreadsheetApp.flush();
    console.log(`Liste / sous-liste : ${nombre} lignes complétées.`);
  } finally {
    verrou.releaseLock();
  }
}

function dtProgressionDepuisLignes_(lignes, eleve, liste) {
  const semaines = DT_LISTES.taillesParties(liste).map(() => ({ first: null, score: null, training: 0, testing: 0, date: 0 }));
  const historique = Boolean(dtDefinitionHistorique_(liste.id));
  const premiersTests = new Map();
  const cumulatifs = [];
  const numerosCumulatifs = new Set();
  let finalResult = null;
  for (const ligne of lignes) {
    const [, idListe, idEleve, , libelle, statut, total, premier, score, secondes, actif, debut, partie, parEssai, versionMots] = ligne;
    if (idListe !== liste.id || idEleve !== `eleve:${eleve.id}`) continue;
    if ((Number(versionMots) || 1) !== liste.versionMots) continue;
    const semaine = semaines[(Number(partie) || 1) - 1];
    if (!semaine) continue;
    const label = String(libelle);
    const duree = actif === true ? Math.max(0, Number(secondes) || 0) : 0;
    if (/^Test /.test(label)) semaine.testing += duree;
    else semaine.training += duree;

    if (statut !== "Terminé" || !total) continue;
    const date = +new Date(debut);
    const resultat = { date, total: Number(total), first: Number(premier), score: Number(score) };
    const estFinal = label.startsWith("Test final");
    if (estFinal) {
      if (!finalResult || date >= finalResult.date) finalResult = resultat;
      if (!historique) cumulatifs.push({ ...resultat, label, lists: semaines.map((_, index) => index + 1), seconds: duree });
    }
    if (historique && label.startsWith("Test cumulatif")) {
      const ancien = label.match(/^Test cumulatif (?:n°|semaine )(\d+)/);
      if (ancien) numerosCumulatifs.add(Number(ancien[1]));
      const selection = label.match(/(?:listes|parties)\s+([\d,\s]+)/i);
      const lists = selection ? [...new Set(selection[1].split(",").map(Number).filter(n => n >= 1 && n <= semaines.length))] : [];
      cumulatifs.push({ ...resultat, label, lists, seconds: duree });
    }
    const testPartie = label.startsWith("Test de cette liste") || label.startsWith("Test hebdomadaire") ||
      (historique && label.startsWith("Test de vocabulaire")) || (estFinal && !historique && semaines.length === 1);
    if (!testPartie) continue;
    const numero = (Number(partie) || 1);
    premiersTests.set(numero, Math.min(premiersTests.get(numero) ?? Infinity, date));
    if (date < semaine.date) continue;
    semaine.date = date;
    semaine.first = Math.round(100 * premier / total);
    semaine.score = Math.round(100 * score / total);
    if (parEssai) {
      let bons = 0;
      semaine.tauxEssais = JSON.parse(parEssai).map(nombre => Math.round(100 * (bons += nombre) / total));
    } else {
      delete semaine.tauxEssais;
    }
  }
  const ordre = semaines.flatMap((semaine, index) => semaine.score === null ? [] : [index + 1]);
  if (historique) ordre.sort((a, b) => premiersTests.get(a) - premiersTests.get(b));
  const moyenne = ordre.length ? Math.round(ordre.reduce((total, index) => total + semaines[index - 1].first, 0) / ordre.length) : null;
  return {
    weeks: semaines, done: ordre.length, average: moyenne, order: ordre,
    training: semaines.reduce((total, semaine) => total + semaine.training, 0),
    testing: semaines.reduce((total, semaine) => total + semaine.testing, 0),
    cumulative: [...numerosCumulatifs], cumulativeDone: numerosCumulatifs.size, cumulativeTotal: cumulatifs.length,
    cumulativeResults: cumulatifs.sort((a, b) => b.date - a.date), finalResult,
  };
}

function dtLireSuiviListe_(eleve, liste) {
  const classeur = SpreadsheetApp.openById(SHEET_ID);
  return dtProgressionDepuisLignes_(dtLireTableSuiviListes_(classeur.getSheetByName(DT_ONGLET_SUIVI_LISTES)).lignes, eleve, liste);
}

function dtSauvegarderSuiviListe_(eleve, { liste: idListe, versionMots = 1, activite }) {
  if (!activite || typeof activite.id !== "string" || !/^[a-z0-9-]{5,80}$/.test(activite.id) ||
      !Number.isInteger(activite.seq) || activite.seq < 1 || activite.seq > 1000000 ||
      !Number.isInteger(activite.week) || activite.week < 1 ||
      typeof activite.label !== "string" || !activite.label.trim() || activite.label.length > 200 ||
      !["En cours", "Terminé", "Interrompu"].includes(activite.status)) throw Error("Activité invalide.");
  const { total, done, first, score, seconds, start, activeTiming, tentatives } = activite;
  if (![total, done, first, score].every(x => Number.isInteger(x) && x >= 0 && x <= 100000) ||
      done > total || score > done || first > score || !Number.isFinite(seconds) || seconds < 0 || seconds > 86400 ||
      !Number.isFinite(start) || start < 0 || start > Date.now() + 300000) throw Error("Valeur d’activité invalide.");
  if (tentatives != null && (!Array.isArray(tentatives) || !tentatives.length || tentatives.length > 3 ||
      tentatives.some(nombre => !Number.isInteger(nombre) || nombre < 0) ||
      tentatives[0] !== first || tentatives.reduce((somme, nombre) => somme + nombre, 0) !== score)) {
    throw Error("Détail des essais invalide.");
  }
  const idEleve = `eleve:${eleve.id}`;
  const libelle = activite.label.replace(/^\s*[=+@-]/, "'$&");
  const verrou = LockService.getScriptLock();
  if (!verrou.tryLock(5000)) throw Error("Serveur occupé. Réessaie dans quelques instants.");
  try {
    const classeur = SpreadsheetApp.openById(SHEET_ID);
    const liste = dtListesPourEleve_(eleve, dtLireCatalogue_(classeur)).find(entree => entree.id === idListe);
    if (!liste) return { ok: false, message: "Cette liste n’est pas disponible pour ta classe." };
    if ((versionMots ?? 1) !== liste.versionMots) {
      return { ok: false, message: "Cette liste a été modifiée. Ferme-la puis ouvre-la de nouveau." };
    }
    if (activite.week > DT_LISTES.taillesParties(liste).length) throw Error("Activité invalide.");
    const cle = `${liste.id}:${idEleve}:${activite.id}` + (liste.versionMots === 1 ? "" : `:mots-${liste.versionMots}`);
    const feuille = classeur.getSheetByName(DT_ONGLET_SUIVI_LISTES) || classeur.insertSheet(DT_ONGLET_SUIVI_LISTES);
    if (feuille.getLastRow() === 0) feuille.appendRow([...DT_ENTETES_SUIVI_LISTES, ...DT_COLONNES_SUITE_SUIVI]);
    const table = dtLireTableSuiviListes_(feuille);
    const { lignes, brutes, positions } = table;
    dtAjouterColonnesSuiviListes_(feuille, table);
    const index = lignes.findIndex(ligne => ligne[0] === cle);
    const colonne = dtColonneLibelleSuivi_(feuille);
    dtCompleterLibellesSuivi_(classeur, feuille, table, colonne);
    if (index >= 0 && Number(lignes[index][3]) >= activite.seq) {
      SpreadsheetApp.flush();
      return { ok: true, progress: dtProgressionDepuisLignes_(lignes, eleve, liste) };
    }
    const ligne = [cle, liste.id, idEleve, activite.seq, libelle, activite.status, total,
      first, score, Math.round(seconds), activeTiming === true, new Date(start), activite.week,
      tentatives ? JSON.stringify(tentatives) : "", liste.versionMots];
    // Une formule d’affichage peut s’étendre après la dernière ligne d’activité.
    const derniere = lignes.reduce((numero, entree, i) => entree[0] ? i + 2 : numero, 1);
    const numero = index < 0 ? derniere + 1 : index + 2;
    const capacite = feuille.getMaxRows();
    if (numero > capacite) feuille.insertRowsAfter(capacite, numero - capacite);
    dtEcrireActiviteSuiviListe_(feuille, numero, positions, ligne, index < 0);
    const libelleExistant = brutes[index]?.[colonne.numero - 1];
    if (!libelleExistant) {
      feuille.getRange(numero, colonne.numero).setValue(dtLibelleListeSuivi_(liste, activite.week, activite.label));
    }
    lignes[numero - 2] = ligne;
    SpreadsheetApp.flush();
    return { ok: true, progress: dtProgressionDepuisLignes_(lignes, eleve, liste) };
  } finally {
    verrou.releaseLock();
  }
}
