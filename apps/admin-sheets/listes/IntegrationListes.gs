const DT_ONGLET_LISTES = "DT_Listes_V3";
const DT_ENTETES_LISTES = ["ID liste", "Contenu publié", "Date de publication"];
const DT_SUITE_CONTENU = "suite:";
const DT_ACTIONS_LISTES = ["dtPalette", "dtCatalogueListes", "dtOuvrirListe", "dtEnregistrerListe", "dtProgressionListe", "dtVocabulairePhrases"];
const DT_PROPRIETE_PALETTE = "DT_PALETTE_APP";
const DT_PREFIXE_COULEUR_LISTE = "DT_COULEUR_LISTE_";
const DT_PREFIXE_MODULE_ACCUEIL = "DT_MODULE_ACCUEIL_";
const DT_PREFIXE_PARENT_MODULE = "DT_PARENT_MODULE_ACCUEIL_";
const DT_PREFIXE_RANGEMENT_LISTE = "DT_RANGEMENT_LISTE_";
const DT_MODULES_HISTORIQUES = [
  { id: "Basisvokabeln", titre: "Basisvokabeln", niveaux: DT_LISTES.classes.filter(classe => !DT_LISTES.classesPrepa.includes(classe)),
    nombreParties: 10, historique: true },
  { id: "VeganesLeben", titre: "Veganes Leben", niveaux: ["Seconde"], nombreParties: 3, historique: true },
];

function dtDefinitionHistorique_(id) {
  return DT_MODULES_HISTORIQUES.find(module => module.id === id);
}

function dtEtatListe_(catalogue, id) {
  const etat = catalogue.find(liste => liste.id === id);
  const module = dtDefinitionHistorique_(id);
  return module ? { revision: 1, versionMots: 1, archivee: false, ...module, ...etat, niveaux: module.niveaux } : etat;
}

function dtChargerVocabulaireHistorique_(module) {
  if (module.mots) return module;
  const gabarit = HtmlService.createTemplateFromFile(module.id).getRawContent();
  const { vocabulaire, tailles, titresParties } = DT_LISTES.lireSourceHistorique(gabarit);
  return { ...module, mots: vocabulaire.map(([allemand, francais]) => [allemand, francais]), tailles, titresParties };
}

function dtAccesEnseignant_() {
  const attendu = PropertiesService.getScriptProperties().getProperty("DT_EMAIL_ENSEIGNANT");
  const actif = Session.getActiveUser().getEmail();
  return Boolean(attendu && actif && attendu.trim().toLowerCase() === actif.trim().toLowerCase());
}

function dtLireApparence_() {
  const texte = PropertiesService.getScriptProperties().getProperty(DT_PROPRIETE_PALETTE);
  if (!texte) return DT_LISTES.normaliserApparence();
  try {
    const valeur = JSON.parse(texte);
    return DT_LISTES.normaliserApparence(valeur?.fond ? { palette: valeur } : valeur);
  } catch {
    return DT_LISTES.normaliserApparence();
  }
}

function dtTransportPalette() {
  if (!dtAccesEnseignant_()) throw Error("Accès enseignant requis.");
  return dtLireApparence_();
}

function dtEnregistrerPalette(saisie) {
  if (!dtAccesEnseignant_()) throw Error("Accès enseignant requis.");
  const apparence = DT_LISTES.normaliserApparence(saisie);
  const texte = JSON.stringify(apparence);
  if (texte.length > 9000) throw Error("Le nuancier a atteint la taille maximale. Retire quelques teintes ajoutées.");
  const demandes = Object.entries(saisie.listes ?? {});
  const modifications = { [DT_PROPRIETE_PALETTE]: texte };
  const verrou = LockService.getScriptLock();
  if (!verrou.tryLock(5000)) throw Error("Serveur occupé. Réessaie dans quelques instants.");
  try {
    if (demandes.length) {
      const catalogue = dtLireCatalogue_(SpreadsheetApp.openById(SHEET_ID));
      const autorisees = new Map(DT_MODULES_HISTORIQUES.map(({ id }) => [id, true]));
      for (const liste of catalogue) autorisees.set(liste.id, !liste.supprimee);
      for (const [id, couleur] of demandes) {
        if (!autorisees.get(id)) throw Error("Une liste a été supprimée. Recharge l’atelier avant d’enregistrer ses couleurs.");
        modifications[DT_PREFIXE_COULEUR_LISTE + id] = couleur === null ? "" : DT_LISTES.normaliserCouleur(couleur);
      }
    }
    PropertiesService.getScriptProperties().setProperties(modifications);
    return apparence;
  } finally {
    verrou.releaseLock();
  }
}

function dtCouleurListe_(id, proprietes) {
  const cle = DT_PREFIXE_COULEUR_LISTE + id;
  const couleur = proprietes ? proprietes[cle] : PropertiesService.getScriptProperties().getProperty(cle);
  return /^#[a-f0-9]{6}$/.test(couleur ?? "") ? couleur : null;
}

function dtModulesAccueil_(proprietes) {
  const modules = Object.entries(proprietes).flatMap(([cle, titre]) =>
    cle.startsWith(DT_PREFIXE_MODULE_ACCUEIL) ? [{ id: cle.slice(DT_PREFIXE_MODULE_ACCUEIL.length), titre }] : []
  ).sort((a, b) => a.titre.localeCompare(b.titre, "fr") || a.id.localeCompare(b.id));
  const ids = new Set(modules.map(module => module.id));
  for (const module of modules) {
    const parent = proprietes[DT_PREFIXE_PARENT_MODULE + module.id];
    if (parent !== module.id && ids.has(parent)) module.parent = parent;
  }
  return modules;
}

function dtAscendanceModules_(modules, id) {
  const chemin = new Set();
  for (let module = modules.get(id); module && !chemin.has(module.id); module = modules.get(module.parent)) {
    chemin.add(module.id);
  }
  return chemin;
}

function dtVerifierParentModule_(proprietes, id, parent) {
  if (parent === "") return;
  const modules = new Map(dtModulesAccueil_(proprietes.getProperties()).map(module => [module.id, module]));
  if (!modules.has(parent)) throw Error("Module de destination introuvable.");
  if (dtAscendanceModules_(modules, parent).has(id)) {
    throw Error("Choisis un emplacement en dehors de ce module et de ses sous-modules.");
  }
}

function dtOrganisationAccueil() {
  if (!dtAccesEnseignant_()) throw Error("Accès enseignant requis.");
  const proprietes = PropertiesService.getScriptProperties().getProperties();
  const modules = dtModulesAccueil_(proprietes);
  const modulesExistants = new Set(modules.map(module => module.id));
  const listes = dtInventaireListes().map(({ id, titre, niveaux, archivee }) => {
    const module = proprietes[DT_PREFIXE_RANGEMENT_LISTE + id];
    return { id, titre, niveaux, archivee, module: modulesExistants.has(module) ? module : "" };
  });
  return { modules, listes };
}

function dtSupprimerModuleAccueil_(proprietes, id, parentAttendu) {
  const valeurs = proprietes.getProperties();
  const cible = dtModulesAccueil_(valeurs).find(module => module.id === id);
  if (!cible) throw Error("Module introuvable.");
  const parent = cible.parent ?? "";
  if (parent !== parentAttendu) throw Error("Ce module a été déplacé. Rouvre « Organiser l’accueil » avant de le supprimer.");
  const rattachements = Object.fromEntries(Object.entries(valeurs)
    .filter(([cle, valeur]) => valeur === id &&
      (cle.startsWith(DT_PREFIXE_PARENT_MODULE) || cle.startsWith(DT_PREFIXE_RANGEMENT_LISTE)))
    .map(([cle]) => [cle, parent]));
  if (Object.keys(rattachements).length) proprietes.setProperties(rattachements);
  proprietes.deleteProperty(DT_PREFIXE_MODULE_ACCUEIL + id);
  proprietes.deleteProperty(DT_PREFIXE_PARENT_MODULE + id);
}

function dtModifierOrganisationAccueil({ action, id, titre, module, parent, confirmee } = {}) {
  if (!dtAccesEnseignant_()) throw Error("Accès enseignant requis.");
  const proprietes = PropertiesService.getScriptProperties();
  const verrou = LockService.getScriptLock();
  if (!verrou.tryLock(5000)) throw Error("Serveur occupé. Réessaie dans quelques instants.");
  try {
    if (action === "creer" || action === "renommer") {
      if (typeof titre !== "string" || !titre.trim() || titre.trim().length > 100) {
        throw Error("Indique un nom de module de 100 caractères au maximum.");
      }
      if (action === "creer") {
        const nouveau = Utilities.getUuid();
        const destination = parent === undefined ? "" : parent;
        dtVerifierParentModule_(proprietes, nouveau, destination);
        const valeurs = { [DT_PREFIXE_MODULE_ACCUEIL + nouveau]: titre.trim() };
        if (destination) valeurs[DT_PREFIXE_PARENT_MODULE + nouveau] = destination;
        proprietes.setProperties(valeurs);
      } else {
        const cle = DT_PREFIXE_MODULE_ACCUEIL + id;
        if (!proprietes.getProperty(cle)) throw Error("Module introuvable.");
        proprietes.setProperty(cle, titre.trim());
      }
    } else if (action === "deplacerModule") {
      if (typeof id !== "string" || !proprietes.getProperty(DT_PREFIXE_MODULE_ACCUEIL + id)) throw Error("Module introuvable.");
      dtVerifierParentModule_(proprietes, id, parent);
      const cle = DT_PREFIXE_PARENT_MODULE + id;
      if (parent) proprietes.setProperty(cle, parent);
      else proprietes.deleteProperty(cle);
    } else if (action === "supprimerModule") {
      if (confirmee !== true) throw Error("Confirme la suppression du module.");
      dtSupprimerModuleAccueil_(proprietes, id, parent);
    } else if (action === "deplacer") {
      const liste = dtEtatListe_(dtLireCatalogue_(SpreadsheetApp.openById(SHEET_ID)), id);
      if (!liste || liste.supprimee) throw Error("Liste introuvable.");
      if (module === "") proprietes.deleteProperty(DT_PREFIXE_RANGEMENT_LISTE + id);
      else {
        if (typeof module !== "string" || !proprietes.getProperty(DT_PREFIXE_MODULE_ACCUEIL + module)) {
          throw Error("Module introuvable.");
        }
        proprietes.setProperty(DT_PREFIXE_RANGEMENT_LISTE + id, module);
      }
    } else throw Error("Action inconnue.");
    return dtOrganisationAccueil();
  } finally {
    verrou.releaseLock();
  }
}

function dtAppliquerPalettePage_(page, id) {
  const { palette, activites } = dtLireApparence_();
  const css = DT_LISTES.cssPalette(palette, activites, dtCouleurListe_(id));
  return css ? DT_LISTES.repererActiviteDansModule(page).replace("</style>", `</style><style id="dt-palette">${css}</style>`) : page;
}

function dtAtelierListes_() {
  if (!dtAccesEnseignant_()) {
    return HtmlService.createHtmlOutput("Connecte-toi au compte Google autorisé pour ouvrir l’atelier.");
  }
  return HtmlService.createHtmlOutputFromFile("AtelierListes").setTitle("Ajouter une liste · Deutsch-Training");
}

function dtPrevisualiserListe(saisie) {
  if (!dtAccesEnseignant_()) throw Error("Accès enseignant requis.");
  const module = dtDefinitionHistorique_(saisie.id);
  if (module) return DT_LISTES.lireEditionHistorique(saisie, module, module.nombreParties);
  return saisie.parties == null ? DT_LISTES.lireListe(saisie) : DT_LISTES.lireEditionParties(saisie);
}

function dtTraduireListeAllemande(mots) {
  if (!dtAccesEnseignant_()) throw Error("Accès enseignant requis.");
  if (!Array.isArray(mots) || !mots.length || mots.length > 24 ||
      mots.some(mot => typeof mot !== "string" || !mot.trim())) throw Error("Lot de traduction invalide.");
  return mots.map(mot => {
    if (mot.length > 1000) return null;
    const allemand = DT_LISTES.sansIndicationsPluriel(mot)
      .replace(/\s*\+\s*(?:akkusativ|accusatif|dativ|datif|genitiv|génitif|akk\.?|a\s*\/\s*d|d\s*\/\s*a|[adg])$/iu, "")
      .replace(/\b(?:jm|jdm)\.?\s+(?=\S)/giu, "jemandem ")
      .replace(/\b(?:jn|jdn)\.?\s+(?=\S)/giu, "jemanden ")
      .trim();
    if (!allemand) return null;
    try {
      return LanguageApp.translate(allemand, "de", "fr").replace(/\s+/gu, " ").trim() || null;
    } catch {
      return null;
    }
  });
}

function dtInventaireListes() {
  if (!dtAccesEnseignant_()) throw Error("Accès enseignant requis.");
  const catalogue = dtLireCatalogue_(SpreadsheetApp.openById(SHEET_ID));
  const historiques = DT_MODULES_HISTORIQUES.map(({ id }) => dtEtatListe_(catalogue, id));
  const listes = catalogue.filter(liste => !dtDefinitionHistorique_(liste.id));
  const proprietes = PropertiesService.getScriptProperties().getProperties();
  return [...historiques, ...listes].filter(liste => !liste.supprimee)
    .map(({ id, titre, niveaux, archivee, historique }) => {
      const couleur = dtCouleurListe_(id, proprietes);
      return { id, titre, niveaux, archivee, historique: Boolean(historique), ...(couleur ? { couleur } : {}) };
    });
}

function dtChargerListe(id) {
  if (!dtAccesEnseignant_()) throw Error("Accès enseignant requis.");
  const liste = dtEtatListe_(dtLireCatalogue_(SpreadsheetApp.openById(SHEET_ID)), id);
  if (!liste || liste.supprimee) throw Error("Liste introuvable.");
  return liste.historique ? dtChargerVocabulaireHistorique_(liste) : liste;
}

function dtLireLignes_(classeur, nom, entetes) {
  const feuille = classeur.getSheetByName(nom);
  if (!feuille || feuille.getLastRow() === 0) return [];
  const lignes = feuille.getDataRange().getValues();
  const cellules = entetes.flatMap((titre, index) =>
    normaliser_(lignes[0][index]) === normaliser_(titre) ? [] : [`${String.fromCharCode(65 + index)}1 (${titre})`]);
  if (cellules.length) {
    throw Error(`Vérifie les titres de la ligne 1 dans « ${nom} ». En-têtes attendus en ${cellules.join(", ")}.`);
  }
  return lignes.slice(1);
}

function* dtLireRevisionsListes_(classeur) {
  const lignes = dtLireLignes_(classeur, DT_ONGLET_LISTES, DT_ENTETES_LISTES);
  for (const [index, [id, contenu, publieeLe, ...colonnes]] of lignes.entries()) {
    if ((!/^[a-f0-9-]{36}$/i.test(id) && !dtDefinitionHistorique_(id)) || !contenu) continue;
    const suite = colonnes.filter(cellule => typeof cellule === "string" && cellule.startsWith(DT_SUITE_CONTENU))
      .map(cellule => cellule.slice(DT_SUITE_CONTENU.length)).join("");
    const { revision = 1, versionMots = 1, archivee = false, ...liste } = JSON.parse(contenu + suite);
    yield { numero: index + 2, publieeLe, liste: { ...liste, id, revision, versionMots, archivee } };
  }
}

function dtLireCatalogue_(classeur) {
  const listes = new Map();
  for (const { liste } of dtLireRevisionsListes_(classeur)) {
    if ((listes.get(liste.id)?.revision ?? 0) <= liste.revision) listes.set(liste.id, liste);
  }
  return [...listes.values()];
}

function dtContenuListe_({ id, revision, versionMots, archivee, historique, nombreParties, ...contenu }) {
  return contenu;
}

function dtComparerContenuListe_(liste) {
  const { motsParPartie, tailles, titresParties, ...contenu } = dtContenuListe_(liste);
  const repartition = DT_LISTES.taillesParties(liste);
  return JSON.stringify({ ...contenu, tailles: repartition, titresParties: repartition.map((_, i) => titresParties?.[i] ?? "") });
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
  const comparaison = dtComparerContenuListe_(contenu);
  const identique = liste => dtComparerContenuListe_(liste) === comparaison;
  const modification = saisie.id != null;
  const verrou = LockService.getScriptLock();
  if (!verrou.tryLock(5000)) throw Error("Serveur occupé. Réessaie dans quelques instants.");
  try {
    const classeur = SpreadsheetApp.openById(SHEET_ID);
    const listes = dtLireCatalogue_(classeur);
    const etat = modification ? dtEtatListe_(listes, saisie.id) :
      listes.find(liste => !liste.archivee && !liste.supprimee && identique(liste));
    if (modification && (!etat || etat.supprimee)) throw Error("Liste introuvable.");
    const existante = etat?.historique ? dtChargerVocabulaireHistorique_(etat) : etat;
    if (existante && identique(existante)) return dtResumePublication_(existante);
    if (existante && existante.revision !== saisie.revision) {
      throw Error("Cette liste a changé depuis son ouverture. Recharge-la avant d’enregistrer.");
    }
    const memesMots = existante &&
      JSON.stringify(existante.mots) === JSON.stringify(contenu.mots) &&
      JSON.stringify(DT_LISTES.taillesParties(existante)) === JSON.stringify(DT_LISTES.taillesParties(contenu));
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
    const liste = dtEtatListe_(dtLireCatalogue_(classeur), id);
    if (!liste || liste.supprimee) throw Error("Liste introuvable.");
    if (liste.archivee === archivee) return dtResumePublication_(liste);
    if (liste.revision !== revision) throw Error("Cette liste a changé. Recharge-la avant de modifier sa visibilité.");
    return dtAjouterRevisionListe_(classeur, { ...dtContenuListe_(liste), id, revision: revision + 1, versionMots: liste.versionMots, archivee });
  } finally {
    verrou.releaseLock();
  }
}

function dtSupprimerListe({ id, revision, confirmee } = {}) {
  if (!dtAccesEnseignant_()) throw Error("Accès enseignant requis.");
  const module = dtDefinitionHistorique_(id);
  if (confirmee !== true || typeof id !== "string" || (!module && !/^[a-f0-9-]{36}$/i.test(id))) {
    throw Error("Confirme la suppression de la liste.");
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
    if (!courante && !module) return { id };
    const revisionCourante = courante?.liste.revision ?? 1;
    const dejaSupprimee = courante?.liste.supprimee;
    if (!dejaSupprimee && revisionCourante !== revision) throw Error("Cette liste a changé. Recharge-la avant de la supprimer.");
    if (module && !dejaSupprimee) {
      // L’absence d’une ligne signifie que le module d’origine est disponible.
      dtAjouterRevisionListe_(classeur, { id, revision: revisionCourante + 1, supprimee: true });
    }
    const feuille = classeur.getSheetByName(DT_ONGLET_LISTES);
    const largeur = feuille.getLastColumn();
    const anciennes = lignes.filter(numero => numero !== courante?.numero || (module && !dejaSupprimee));
    if (anciennes.length) {
      const plages = anciennes.map(numero => feuille.getRange(numero, 1, 1, largeur).getA1Notation());
      feuille.getRangeList(plages).clearContent();
      SpreadsheetApp.flush();
    }
    if (!module) {
      // Garder la version courante jusqu’à l’effacement complet des anciennes versions.
      feuille.getRange(courante.numero, 1, 1, largeur).clearContent();
      SpreadsheetApp.flush();
    }
    const proprietes = PropertiesService.getScriptProperties();
    proprietes.deleteProperty(DT_PREFIXE_COULEUR_LISTE + id);
    proprietes.deleteProperty(DT_PREFIXE_RANGEMENT_LISTE + id);
    return { id };
  } finally {
    verrou.releaseLock();
  }
}

function dtNormaliserClasse_(classe) {
  return normaliser_(classe).replace(/^cpge ([12])$/, "prepa $1");
}

function dtListeVisible_(liste, eleve) {
  if (liste.archivee || liste.supprimee) return false;
  const classe = dtNormaliserClasse_(eleve.classe);
  if (liste.id === "Basisvokabeln") return !DT_LISTES.classesPrepa.some(niveau => dtNormaliserClasse_(niveau) === classe);
  return liste.niveaux.some(niveau => dtNormaliserClasse_(niveau) === classe);
}

function dtListesPourEleve_(eleve, catalogue) {
  return catalogue.filter(liste => dtListeVisible_(liste, eleve) &&
    (!dtDefinitionHistorique_(liste.id) || liste.versionMots > 1));
}

function dtListeVerbesForts_(liste) {
  return /^(?:les )?verbes forts\b/.test(normaliser_(liste.titre));
}

function dtVocabulairePhrasesClasse_(eleve, catalogue, niveau) {
  const mots = new Map();
  for (const { id } of DT_MODULES_HISTORIQUES) {
    const liste = dtEtatListe_(catalogue, id);
    if (!dtListeVisible_(liste, eleve)) continue;
    for (const [de, fr] of dtChargerVocabulaireHistorique_(liste).mots) mots.set(de, fr);
  }
  for (const liste of catalogue) {
    if (!dtListeVisible_(liste, eleve) || (niveau && dtListeVerbesForts_(liste))) continue;
    for (const [de, fr] of liste.mots ?? []) mots.set(de, fr);
  }
  return [...mots];
}

function dtControleModuleHistorique_(id, eleve) {
  if (!dtDefinitionHistorique_(id)) return;
  const etat = dtEtatListe_(dtLireCatalogue_(SpreadsheetApp.openById(SHEET_ID)), id);
  if (etat.archivee || etat.supprimee) throw Error("Ce module a été retiré de l’accueil.");
  if (!dtListeVisible_(etat, eleve)) throw Error("Ce module n’est pas disponible pour ta classe.");
  if (etat.versionMots > 1) throw Error("Ce module a été modifié. Recharge la page Deutsch-Training pour l’ouvrir.");
  return etat;
}

function dtApercuParties_(liste) {
  const tailles = DT_LISTES.taillesParties(liste);
  return tailles.map((mots, index) => ({ mots, titre: liste.titresParties?.[index] ?? "" }));
}

function dtApercuHistorique_(liste) {
  try {
    const contenu = dtChargerVocabulaireHistorique_(liste);
    return { mots: contenu.mots.length, parties: contenu.tailles.length, sousListes: dtApercuParties_(contenu) };
  } catch {
    // Un aperçu indisponible ne doit pas bloquer les autres listes de la classe.
    return { mots: null, parties: liste.nombreParties, sousListes: [] };
  }
}

function dtTraiterActionListes_(demande) {
  if (demande.action === "dtPalette") return { ok: true, palette: dtLireApparence_().palette };
  const eleve = obtenirEleve_(demande.session);
  if (!eleve) return { ok: false, message: "Session expirée." };
  if (demande.action === "dtEnregistrerListe") return dtSauvegarderSuiviListe_(eleve, demande);
  const catalogue = dtLireCatalogue_(SpreadsheetApp.openById(SHEET_ID));
  if (demande.action === "dtVocabulairePhrases") {
    const active = demande.liste && dtEtatListe_(catalogue, demande.liste);
    if (demande.liste && (!active || !dtListeVisible_(active, eleve))) {
      return { ok: false, message: "Cette liste n’est plus disponible pour ta classe." };
    }
    const classe = dtNormaliserClasse_(eleve.classe);
    const niveau = /^seconde(?: |$)/.test(classe) ? "A1" : /^premiere(?: |$)/.test(classe) ? "A2" : "";
    const proprietes = PropertiesService.getScriptProperties().getProperties();
    const rangement = active && proprietes[DT_PREFIXE_RANGEMENT_LISTE + active.id];
    const modules = new Map(rangement ? dtModulesAccueil_(proprietes).map(module => [module.id, module]) : []);
    const thematique = [...dtAscendanceModules_(modules, rangement)].some(id => normaliser_(modules.get(id).titre) === "themen");
    return { ok: true, niveau, listeExclue: Boolean(niveau && active && dtListeVerbesForts_(active)),
      thematique, mots: dtVocabulairePhrasesClasse_(eleve, catalogue, niveau) };
  }
  const listes = dtListesPourEleve_(eleve, catalogue);
  if (demande.action === "dtCatalogueListes") {
    const proprietes = PropertiesService.getScriptProperties().getProperties();
    const rangement = id => proprietes[DT_PREFIXE_RANGEMENT_LISTE + id] ?? "";
    const historiques = DT_MODULES_HISTORIQUES.map(({ id }) => {
      const etat = dtEtatListe_(catalogue, id);
      const { titre, versionMots, revision } = etat;
      const visible = dtListeVisible_(etat, eleve);
      const apercu = visible ? dtApercuHistorique_(etat) : { mots: null, parties: null, sousListes: [] };
      const couleur = visible ? dtCouleurListe_(id, proprietes) : null;
      return { id, titre, visible, modifie: versionMots > 1,
        ...apercu, revision, module: rangement(id),
        ...(couleur ? { couleur } : {}) };
    });
    const importees = listes.filter(liste => !dtDefinitionHistorique_(liste.id)).map(liste => {
      const { id, titre, revision } = liste;
      const couleur = dtCouleurListe_(id, proprietes);
      const sousListes = dtApercuParties_(liste);
      return { id, titre, parties: sousListes.length, sousListes, revision, module: rangement(id),
        ...(couleur ? { couleur } : {}) };
    });
    const dossiers = dtModulesAccueil_(proprietes);
    const parId = new Map(dossiers.map(module => [module.id, module]));
    const dossiersVisibles = new Set();
    for (const liste of [...historiques.filter(liste => liste.visible), ...importees]) {
      for (const id of dtAscendanceModules_(parId, liste.module)) dossiersVisibles.add(id);
    }
    const modules = dossiers.filter(module => dossiersVisibles.has(module.id));
    return { ok: true, historiques, listes: importees, modules };
  }
  const liste = listes.find(item => item.id === demande.liste);
  if (!liste) return { ok: false, message: "Cette liste n’est pas disponible pour ta classe." };
  if (demande.action === "dtOuvrirListe") {
    const historique = dtDefinitionHistorique_(liste.id);
    const modele = historique ? HtmlService.createTemplateFromFile(historique.id) : HtmlService.createTemplateFromFile("Basisvokabeln");
    modele.eleve = eleve;
    modele.session = demande.session;
    const gabarit = modele.evaluate().getContent();
    const html = historique ? DT_LISTES.rendreModuleHistorique(gabarit, liste) :
      DT_LISTES.rendreListe(gabarit, "", liste, eleve, demande.session);
    return { ok: true, html: dtAppliquerPalettePage_(html, liste.id), versionMots: liste.versionMots };
  }
  if ((demande.versionMots ?? 1) !== liste.versionMots) {
    return { ok: false, message: "Cette liste a été modifiée. Ferme-la puis ouvre-la de nouveau." };
  }
  return { ok: true, progress: dtLireSuiviListe_(eleve, liste) };
}
