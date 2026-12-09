const DT_ONGLET_LISTES = "DT_Listes_V3";
const DT_ENTETES_LISTES = ["ID liste", "Contenu publié", "Date de publication"];
const DT_ACTIONS_LISTES = ["dtCatalogueListes", "dtOuvrirListe", "dtEnregistrerListe", "dtProgressionListe"];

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

function dtLireLignes_(classeur, nom, entetes) {
  const feuille = classeur.getSheetByName(nom);
  if (!feuille || feuille.getLastRow() === 0) return [];
  const lignes = feuille.getDataRange().getValues();
  if (!entetes.every((titre, index) => lignes[0][index] === titre)) {
    throw Error("Structure de l’onglet à vérifier.");
  }
  return lignes.slice(1);
}

function dtLireCatalogue_(classeur) {
  return dtLireLignes_(classeur, DT_ONGLET_LISTES, DT_ENTETES_LISTES)
    .filter(([id, contenu]) => /^[a-f0-9-]{36}$/i.test(id) && contenu)
    .map(([id, contenu]) => ({ ...JSON.parse(contenu), id: String(id) }));
}

function dtPublierListe(saisie) {
  const contenu = dtPrevisualiserListe(saisie);
  const encodage = JSON.stringify(contenu);
  if (encodage.length > 50000) throw Error("Cette liste dépasse la capacité d’une cellule Sheets. Scinde-la en deux.");
  const verrou = LockService.getScriptLock();
  if (!verrou.tryLock(5000)) throw Error("Serveur occupé. Réessaie dans quelques instants.");
  try {
    const classeur = SpreadsheetApp.openById(SHEET_ID);
    const existante = dtLireCatalogue_(classeur).find(({ id, ...liste }) => JSON.stringify(liste) === encodage);
    if (existante) return { id: existante.id, titre: existante.titre, niveaux: existante.niveaux };
    const id = Utilities.getUuid();
    const feuille = classeur.getSheetByName(DT_ONGLET_LISTES) || classeur.insertSheet(DT_ONGLET_LISTES);
    if (feuille.getLastRow() === 0) feuille.appendRow(DT_ENTETES_LISTES);
    feuille.appendRow([id, encodage, new Date()]);
    SpreadsheetApp.flush();
    return { id, titre: contenu.titre, niveaux: contenu.niveaux };
  } finally {
    verrou.releaseLock();
  }
}

function dtListesPourEleve_(eleve) {
  const classe = normaliser_(eleve.classe);
  return dtLireCatalogue_(SpreadsheetApp.openById(SHEET_ID))
    .filter(liste => liste.niveaux.some(niveau => normaliser_(niveau) === classe));
}

function dtTraiterActionListes_(demande) {
  const eleve = obtenirEleve_(demande.session);
  if (!eleve) return { ok: false, message: "Session expirée." };
  const listes = dtListesPourEleve_(eleve);
  if (demande.action === "dtCatalogueListes") {
    return { ok: true, listes: listes.map(({ id, titre }) => ({ id, titre })) };
  }
  const liste = listes.find(item => item.id === demande.liste);
  if (!liste) return { ok: false, message: "Cette liste n’est pas disponible pour ta classe." };
  if (demande.action === "dtOuvrirListe") {
    const modele = HtmlService.createTemplateFromFile("Basisvokabeln");
    modele.eleve = eleve;
    modele.session = demande.session;
    const gabarit = modele.evaluate().getContent();
    return { ok: true, html: DT_LISTES.rendreListe(gabarit, "", liste, eleve, demande.session) };
  }
  if (demande.action === "dtEnregistrerListe") {
    return dtSauvegarderSuiviListe_(eleve, liste, demande.activite);
  }
  return { ok: true, progress: dtLireSuiviListe_(eleve, liste) };
}
