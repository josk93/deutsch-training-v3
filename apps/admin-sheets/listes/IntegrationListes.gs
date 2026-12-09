const DT_ONGLET_LISTES = "DT_Listes_V3";
const DT_ENTETES_LISTES = ["ID liste", "Contenu publié", "Date de publication"];
const DT_SUITE_CONTENU = "suite:";
const DT_ACTIONS_LISTES = ["dtCatalogueListes", "dtOuvrirListe", "dtEnregistrerListe", "dtProgressionListe"];
const DT_MODULES_HISTORIQUES = [
  { id: "Basisvokabeln", titre: "Basisvokabeln", niveaux: DT_LISTES.classes, historique: true },
  { id: "VeganesLeben", titre: "Veganes Leben", niveaux: ["Seconde"], historique: true },
];

function dtAccesEnseignant_() {
  const attendu = PropertiesService.getScriptProperties().getProperty("DT_EMAIL_ENSEIGNANT");
  const actif = Session.getActiveUser().getEmail();
  return Boolean(attendu && actif && attendu.trim().toLowerCase() === actif.trim().toLowerCase());
}

function dtAtelierListes_() {
  if (!dtAccesEnseignant_()) {
    return HtmlService.createHtmlOutput("Connecte-toi au compte Google autorisé pour ouvrir l’atelier.");
  }
  return HtmlService.createHtmlOutputFromFile("AtelierListes").setTitle("Ajouter une liste · Deutsch-Training");
}

function dtPrevisualiserListe(saisie) {
  if (!dtAccesEnseignant_()) throw Error("Accès enseignant requis.");
  return DT_LISTES.lireListe(saisie);
}

function dtInventaireListes() {
  if (!dtAccesEnseignant_()) throw Error("Accès enseignant requis.");
  const listes = dtLireCatalogue_(SpreadsheetApp.openById(SHEET_ID))
    .map(({ id, titre, niveaux, archivee }) => ({ id, titre, niveaux, archivee }));
  return [...DT_MODULES_HISTORIQUES, ...listes];
}

function dtChargerListe(id) {
  if (!dtAccesEnseignant_()) throw Error("Accès enseignant requis.");
  const module = DT_MODULES_HISTORIQUES.find(entree => entree.id === id);
  if (module) {
    const html = HtmlService.createTemplateFromFile(module.id).getRawContent();
    const contenu = html.match(/(?:^|\n)const data\s*=\s*(\[.+?\]);\s*const sizes\s*=\s*(\[.+?\]);\s*const titles\s*=\s*(\[.+?\]);/);
    if (!contenu) throw Error(`Impossible de lire le vocabulaire de ${module.titre}.`);
    const mots = JSON.parse(contenu[1]).map(([allemand, francais]) => [allemand, francais]);
    return { ...module, mots, tailles: JSON.parse(contenu[2]), titresParties: JSON.parse(contenu[3]) };
  }
  const liste = dtLireCatalogue_(SpreadsheetApp.openById(SHEET_ID)).find(liste => liste.id === id);
  if (!liste) throw Error("Liste introuvable.");
  return liste;
}

function dtLireLignes_(classeur, nom, entetes) {
  const feuille = classeur.getSheetByName(nom);
  if (!feuille || feuille.getLastRow() === 0) return [];
  const lignes = feuille.getDataRange().getValues();
  if (!entetes.every((titre, index) => lignes[0][index] === titre)) {
    throw Error("Structure de l’onglet à vérifier.");
  }
  return lignes.slice(1);
}

function* dtLireRevisionsListes_(classeur) {
  const lignes = dtLireLignes_(classeur, DT_ONGLET_LISTES, DT_ENTETES_LISTES);
  for (const [index, [id, contenu, , ...colonnes]] of lignes.entries()) {
    if (!/^[a-f0-9-]{36}$/i.test(id) || !contenu) continue;
    const suite = colonnes.filter(cellule => typeof cellule === "string" && cellule.startsWith(DT_SUITE_CONTENU))
      .map(cellule => cellule.slice(DT_SUITE_CONTENU.length)).join("");
    const { revision = 1, versionMots = 1, archivee = false, ...liste } = JSON.parse(contenu + suite);
    yield { numero: index + 2, liste: { ...liste, id, revision, versionMots, archivee } };
  }
}

function dtLireCatalogue_(classeur) {
  const listes = new Map();
  for (const { liste } of dtLireRevisionsListes_(classeur)) {
    if ((listes.get(liste.id)?.revision ?? 0) <= liste.revision) listes.set(liste.id, liste);
  }
  return [...listes.values()];
}

function dtContenuListe_({ id, revision, versionMots, archivee, ...contenu }) {
  return contenu;
}

function dtResumePublication_({ id, titre, niveaux, revision, versionMots, archivee }) {
  return { id, titre, niveaux, revision, versionMots, archivee };
}

function dtAjouterRevisionListe_(classeur, { id, ...liste }) {
  const encodage = JSON.stringify(liste);
  const feuille = classeur.getSheetByName(DT_ONGLET_LISTES) || classeur.insertSheet(DT_ONGLET_LISTES);
  if (feuille.getLastRow() === 0) feuille.appendRow(DT_ENTETES_LISTES);
  // Un fragment de 24 000 points de code tient dans une cellule même avec des paires de surrogats.
  const [debut, ...suite] = encodage.length <= 45000 ? [encodage] : encodage.match(/[\s\S]{1,24000}/gu);
  const ligne = [id, debut, new Date(), ...suite.map(fragment => DT_SUITE_CONTENU + fragment)];
  const colonnes = feuille.getMaxColumns();
  if (ligne.length > colonnes) feuille.insertColumnsAfter(colonnes, ligne.length - colonnes);
  feuille.appendRow(ligne);
  SpreadsheetApp.flush();
  return dtResumePublication_({ id, ...liste });
}

function dtPublierListe(saisie) {
  const contenu = dtPrevisualiserListe(saisie);
  const identique = liste => JSON.stringify(dtContenuListe_(liste)) === JSON.stringify(contenu);
  const modification = saisie.id != null;
  const verrou = LockService.getScriptLock();
  if (!verrou.tryLock(5000)) throw Error("Serveur occupé. Réessaie dans quelques instants.");
  try {
    const classeur = SpreadsheetApp.openById(SHEET_ID);
    const listes = dtLireCatalogue_(classeur);
    const existante = modification ? listes.find(liste => liste.id === saisie.id) :
      listes.find(liste => !liste.archivee && identique(liste));
    if (modification && !existante) throw Error("Liste introuvable.");
    if (existante && identique(existante)) return dtResumePublication_(existante);
    if (existante && existante.revision !== saisie.revision) {
      throw Error("Cette liste a changé depuis son ouverture. Recharge-la avant d’enregistrer.");
    }
    const memesMots = existante &&
      JSON.stringify(existante.mots) === JSON.stringify(contenu.mots) &&
      existante.motsParPartie === contenu.motsParPartie;
    const id = existante?.id ?? Utilities.getUuid();
    const revision = (existante?.revision ?? 0) + 1;
    const versionMots = existante ? existante.versionMots + Number(!memesMots) : 1;
    return dtAjouterRevisionListe_(classeur, { ...contenu, id, revision, versionMots, archivee: existante?.archivee ?? false });
  } finally {
    verrou.releaseLock();
  }
}

function dtChangerVisibiliteListe({ id, revision, archivee }) {
  if (!dtAccesEnseignant_()) throw Error("Accès enseignant requis.");
  if (typeof archivee !== "boolean") throw Error("Visibilité invalide.");
  const verrou = LockService.getScriptLock();
  if (!verrou.tryLock(5000)) throw Error("Serveur occupé. Réessaie dans quelques instants.");
  try {
    const classeur = SpreadsheetApp.openById(SHEET_ID);
    const liste = dtLireCatalogue_(classeur).find(entree => entree.id === id);
    if (!liste) throw Error("Liste introuvable.");
    if (liste.archivee === archivee) return dtResumePublication_(liste);
    if (liste.revision !== revision) throw Error("Cette liste a changé. Recharge-la avant de modifier sa visibilité.");
    return dtAjouterRevisionListe_(classeur, { ...liste, revision: revision + 1, archivee });
  } finally {
    verrou.releaseLock();
  }
}

function dtSupprimerListe({ id, revision, confirmee } = {}) {
  if (!dtAccesEnseignant_()) throw Error("Accès enseignant requis.");
  if (confirmee !== true || typeof id !== "string" || !/^[a-f0-9-]{36}$/i.test(id)) {
    throw Error("Confirme la suppression d’une liste importée.");
  }
  const verrou = LockService.getScriptLock();
  if (!verrou.tryLock(5000)) throw Error("Serveur occupé. Réessaie dans quelques instants.");
  try {
    const classeur = SpreadsheetApp.openById(SHEET_ID);
    const lignes = [];
    let courante;
    for (const entree of dtLireRevisionsListes_(classeur)) {
      if (entree.liste.id !== id) continue;
      lignes.push(entree.numero);
      if (!courante || courante.liste.revision <= entree.liste.revision) courante = entree;
    }
    if (!courante) return { id };
    if (courante.liste.revision !== revision) throw Error("Cette liste a changé. Recharge-la avant de la supprimer.");
    const feuille = classeur.getSheetByName(DT_ONGLET_LISTES);
    const largeur = feuille.getLastColumn();
    const anciennes = lignes.filter(numero => numero !== courante.numero);
    if (anciennes.length) {
      const plages = anciennes.map(numero => feuille.getRange(numero, 1, 1, largeur).getA1Notation());
      feuille.getRangeList(plages).clearContent();
      SpreadsheetApp.flush();
    }
    // Garder la version courante jusqu’à l’effacement complet des anciennes versions.
    feuille.getRange(courante.numero, 1, 1, largeur).clearContent();
    SpreadsheetApp.flush();
    return { id };
  } finally {
    verrou.releaseLock();
  }
}

function dtListesPourEleve_(eleve, classeur = SpreadsheetApp.openById(SHEET_ID)) {
  const classe = normaliser_(eleve.classe);
  return dtLireCatalogue_(classeur)
    .filter(liste => !liste.archivee && liste.niveaux.some(niveau => normaliser_(niveau) === classe));
}

function dtTraiterActionListes_(demande) {
  const eleve = obtenirEleve_(demande.session);
  if (!eleve) return { ok: false, message: "Session expirée." };
  if (demande.action === "dtEnregistrerListe") return dtSauvegarderSuiviListe_(eleve, demande);
  const listes = dtListesPourEleve_(eleve);
  if (demande.action === "dtCatalogueListes") {
    return { ok: true, listes: listes.map(liste => ({
      id: liste.id, titre: liste.titre, parties: DT_LISTES.taillesParties(liste).length,
    })) };
  }
  const liste = listes.find(item => item.id === demande.liste);
  if (!liste) return { ok: false, message: "Cette liste n’est pas disponible pour ta classe." };
  if (demande.action === "dtOuvrirListe") {
    const modele = HtmlService.createTemplateFromFile("Basisvokabeln");
    modele.eleve = eleve;
    modele.session = demande.session;
    const gabarit = modele.evaluate().getContent();
    return { ok: true, html: DT_LISTES.rendreListe(gabarit, "", liste, eleve, demande.session), versionMots: liste.versionMots };
  }
  if ((demande.versionMots ?? 1) !== liste.versionMots) {
    return { ok: false, message: "Cette liste a été modifiée. Ferme-la puis ouvre-la de nouveau." };
  }
  return { ok: true, progress: dtLireSuiviListe_(eleve, liste) };
}
