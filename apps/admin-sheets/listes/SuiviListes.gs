const DT_ONGLET_SUIVI_LISTES = "DT_SuiviListes_V3";
const DT_ENTETES_SUIVI_LISTES = [
  "Clé activité", "ID liste", "ID élève", "Version", "Activité", "Statut", "Total",
  "Premier essai", "Score", "Durée (secondes)", "Chronométrage actif", "Début",
];
const DT_COLONNES_SUITE_SUIVI = ["Partie", "Bons par essai", "Version mots"];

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
    if (historique && label.startsWith("Test final") && (!finalResult || date >= finalResult.date)) {
      finalResult = { date, total: Number(total), first: Number(premier), score: Number(score) };
    }
    if (historique && label.startsWith("Test cumulatif")) {
      const ancien = label.match(/^Test cumulatif (?:n°|semaine )(\d+)/);
      if (ancien) numerosCumulatifs.add(Number(ancien[1]));
      const selection = label.match(/(?:listes|parties)\s+([\d,\s]+)/i);
      const lists = selection ? [...new Set(selection[1].split(",").map(Number).filter(n => n >= 1 && n <= semaines.length))] : [];
      cumulatifs.push({ date, label, lists, total: Number(total), first: Number(premier), score: Number(score), seconds: duree });
    }
    if (!label.startsWith("Test hebdomadaire") && !(historique && label.startsWith("Test de vocabulaire"))) continue;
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
  return dtProgressionDepuisLignes_(dtLireLignes_(classeur, DT_ONGLET_SUIVI_LISTES, DT_ENTETES_SUIVI_LISTES), eleve, liste);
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
    const lignes = dtLireLignes_(classeur, DT_ONGLET_SUIVI_LISTES, DT_ENTETES_SUIVI_LISTES);
    const index = lignes.findIndex(ligne => ligne[0] === cle);
    if (index >= 0 && Number(lignes[index][3]) >= activite.seq) {
      return { ok: true, progress: dtProgressionDepuisLignes_(lignes, eleve, liste) };
    }
    const feuille = classeur.getSheetByName(DT_ONGLET_SUIVI_LISTES) || classeur.insertSheet(DT_ONGLET_SUIVI_LISTES);
    if (feuille.getLastRow() === 0) feuille.appendRow([...DT_ENTETES_SUIVI_LISTES, ...DT_COLONNES_SUITE_SUIVI]);
    else {
      const zone = feuille.getRange(1, DT_ENTETES_SUIVI_LISTES.length + 1, 1, DT_COLONNES_SUITE_SUIVI.length);
      const [entetes] = zone.getValues();
      if (DT_COLONNES_SUITE_SUIVI.some((titre, index) => entetes[index] && entetes[index] !== titre)) {
        throw Error("Structure de l’onglet de suivi à vérifier.");
      }
      if (DT_COLONNES_SUITE_SUIVI.some((_, index) => !entetes[index])) zone.setValues([DT_COLONNES_SUITE_SUIVI]);
    }
    const ligne = [cle, liste.id, idEleve, activite.seq, libelle, activite.status, total,
      first, score, Math.round(seconds), activeTiming === true, new Date(start), activite.week,
      tentatives ? JSON.stringify(tentatives) : "", liste.versionMots];
    if (index < 0) {
      feuille.appendRow(ligne);
      lignes.push(ligne);
    } else {
      feuille.getRange(index + 2, 1, 1, ligne.length).setValues([ligne]);
      lignes[index] = ligne;
    }
    SpreadsheetApp.flush();
    return { ok: true, progress: dtProgressionDepuisLignes_(lignes, eleve, liste) };
  } finally {
    verrou.releaseLock();
  }
}
