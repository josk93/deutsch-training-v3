const DT_ONGLET_SUIVI_LISTES = "DT_SuiviListes_V3";
const DT_ENTETES_SUIVI_LISTES = [
  "Clé activité", "ID liste", "ID élève", "Version", "Activité", "Statut", "Total",
  "Premier essai", "Score", "Durée (secondes)", "Chronométrage actif", "Début",
];

function dtProgressionDepuisLignes_(lignes, eleve, liste) {
  const semaine = { first: null, score: null, training: 0, testing: 0, date: 0 };
  for (const ligne of lignes) {
    const [, idListe, idEleve, , libelle, statut, total, premier, score, secondes, actif, debut] = ligne;
    if (idListe !== liste.id || idEleve !== `eleve:${eleve.id}`) continue;
    const duree = actif === true ? Math.max(0, Number(secondes) || 0) : 0;
    if (/^Test /.test(libelle)) semaine.testing += duree;
    else semaine.training += duree;

    if (!String(libelle).startsWith("Test hebdomadaire") || statut !== "Terminé" || !total) continue;
    const date = +new Date(debut);
    if (date < semaine.date) continue;
    semaine.date = date;
    semaine.first = Math.round(100 * premier / total);
    semaine.score = Math.round(100 * score / total);
  }
  const termine = semaine.score !== null;
  return {
    weeks: [semaine], done: termine ? 1 : 0, average: semaine.first, order: termine ? [1] : [],
    training: semaine.training, testing: semaine.testing,
    cumulative: [], cumulativeDone: 0, cumulativeTotal: 0, cumulativeResults: [], finalResult: null,
  };
}

function dtLireSuiviListe_(eleve, liste) {
  const classeur = SpreadsheetApp.openById(SHEET_ID);
  return dtProgressionDepuisLignes_(dtLireLignes_(classeur, DT_ONGLET_SUIVI_LISTES, DT_ENTETES_SUIVI_LISTES), eleve, liste);
}

function dtSauvegarderSuiviListe_(eleve, liste, activite) {
  if (!activite || typeof activite.id !== "string" || !/^[a-z0-9-]{5,80}$/.test(activite.id) ||
      !Number.isInteger(activite.seq) || activite.seq < 1 || activite.seq > 1000000 || activite.week !== 1 ||
      typeof activite.label !== "string" || !activite.label.trim() || activite.label.length > 200 ||
      !["En cours", "Terminé", "Interrompu"].includes(activite.status)) throw Error("Activité invalide.");
  const { total, done, first, score, seconds, start, activeTiming } = activite;
  if (![total, done, first, score].every(x => Number.isInteger(x) && x >= 0 && x <= 100000) ||
      done > total || score > done || first > score || !Number.isFinite(seconds) || seconds < 0 || seconds > 86400 ||
      !Number.isFinite(start) || start < 0 || start > Date.now() + 300000) throw Error("Valeur d’activité invalide.");
  const idEleve = `eleve:${eleve.id}`;
  const cle = `${liste.id}:${idEleve}:${activite.id}`;
  const libelle = activite.label.replace(/^\s*[=+@-]/, "'$&");
  const verrou = LockService.getScriptLock();
  if (!verrou.tryLock(5000)) throw Error("Serveur occupé. Réessaie dans quelques instants.");
  try {
    const classeur = SpreadsheetApp.openById(SHEET_ID);
    const lignes = dtLireLignes_(classeur, DT_ONGLET_SUIVI_LISTES, DT_ENTETES_SUIVI_LISTES);
    const index = lignes.findIndex(ligne => ligne[0] === cle);
    if (index >= 0 && Number(lignes[index][3]) >= activite.seq) {
      return { ok: true, progress: dtProgressionDepuisLignes_(lignes, eleve, liste) };
    }
    const feuille = classeur.getSheetByName(DT_ONGLET_SUIVI_LISTES) || classeur.insertSheet(DT_ONGLET_SUIVI_LISTES);
    if (feuille.getLastRow() === 0) feuille.appendRow(DT_ENTETES_SUIVI_LISTES);
    const ligne = [cle, liste.id, idEleve, activite.seq, libelle, activite.status, total,
      first, score, Math.round(seconds), activeTiming === true, new Date(start)];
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
