const DT_LIGNE_SUIVI_CLASSE = 3;

function dtChoixListesClasse_(catalogue, classe) {
  const historiques = DT_MODULES_HISTORIQUES.map(({ id }) => dtEtatListe_(catalogue, id));
  const importees = catalogue.filter(liste => !dtDefinitionHistorique_(liste.id));
  return [...historiques, ...importees].filter(liste => dtListeVisible_(liste, { classe }));
}

function dtLireActivitesHistoriquesClasse_(classeur, liste) {
  const nom = liste.id === "Basisvokabeln" ? "Suivi" : "Suivi_VeganesLeben";
  const feuille = classeur.getSheetByName(nom);
  if (!feuille || !feuille.getLastRow()) return [];
  const [entetes, ...lignes] = feuille.getDataRange().getValues();
  const titres = entetes.map(normaliser_);
  const lire = (ligne, titre) => ligne[titres.indexOf(normaliser_(titre))];
  return lignes.flatMap(ligne => {
    const cle = lire(ligne, "ID activité");
    if (!cle) return [];
    return [{
      eleve: String(lire(ligne, "ID élève") || String(cle).split(":")[0]),
      activite: String(lire(ligne, "Activité") || ""),
      statut: lire(ligne, "Statut"),
      total: lire(ligne, "Total"),
      score: lire(ligne, "Correct / cartes connues"),
      secondes: lire(ligne, "Durée (secondes)"),
      chrono: lire(ligne, "Chronométrage actif"),
      date: lire(ligne, "Dernière mise à jour") || lire(ligne, "Début"),
      partie: Number(lire(ligne, liste.id === "Basisvokabeln" ? "Semaine" : "Partie")) || 1,
    }];
  });
}

function dtLireActivitesListeClasse_(classeur, liste, table) {
  const anciennes = liste.historique && liste.versionMots === 1 ?
    dtLireActivitesHistoriquesClasse_(classeur, liste) : [];
  if (!table) return anciennes;
  const miseAJour = table.entetes.map(normaliser_).indexOf(normaliser_("Dernière mise à jour"));
  const activites = table.lignes.flatMap((ligne, index) => {
    const [cle, id, eleve, , activite, statut, total, , score, secondes, chrono, debut, partie, , version] = ligne;
    if (!cle || id !== liste.id || (Number(version) || 1) !== liste.versionMots) return [];
    return [{
      eleve: String(eleve).replace(/^eleve:/, ""),
      activite: String(activite),
      statut, total, score, secondes, chrono,
      date: table.brutes[index][miseAJour] || debut,
      partie: Number(partie) || 1,
    }];
  });
  return [...anciennes, ...activites];
}

function dtCalculerSuiviClasse_(eleves, liste, activites) {
  const nombreParties = DT_LISTES.taillesParties(liste).length;
  const suivi = new Map(eleves.map(({ id, prenom }) => [id, {
    id, prenom, secondes: 0, entrainement: 0, test: null,
    parties: Array.from({ length: nombreParties }, () => ({ secondes: 0, test: null })),
  }]));
  for (const { eleve, activite, statut, total, score, secondes, chrono, date, partie } of activites) {
    const bilan = suivi.get(eleve);
    if (!bilan) continue;
    const parPartie = bilan.parties[partie - 1];
    const duree = chrono === true ? Math.max(0, Number(secondes) || 0) : 0;
    const estTest = /^Test(?:\s|$)/i.test(activite);
    const plusieursParties = /^(?:Test (?:final|cumulatif)\b|Révision (?:cumulative|: mélanger))/i.test(activite);
    bilan.secondes += duree;
    if (!estTest) bilan.entrainement += duree;
    if (parPartie && !plusieursParties) parPartie.secondes += duree;

    if (!estTest || statut !== "Terminé" || !(Number(total) > 0) ||
        score === "" || score == null || !date) continue;
    const horodatage = Number(new Date(date));
    const taux = Number(score) / Number(total);
    if (!(taux >= 0 && taux <= 1) || !Number.isFinite(horodatage)) continue;
    const resultat = { taux, horodatage };
    if (!bilan.test || horodatage >= bilan.test.horodatage) bilan.test = resultat;
    if (parPartie && !plusieursParties &&
        (!parPartie.test || horodatage >= parPartie.test.horodatage)) parPartie.test = resultat;
  }
  return [...suivi.values()];
}

function dtContexteSuiviClasse_(classeur) {
  const feuille = classeur.getSheetByName("Eleves");
  const nombre = (feuille?.getLastRow() || 0) - 1;
  const profils = nombre > 0 ? feuille.getRange(2, 1, nombre, 4).getDisplayValues() : [];
  const contexte = { catalogue: dtLireCatalogue_(classeur), profils, listes: new Map() };
  try {
    contexte.table = dtLireTableSuiviListes_(classeur.getSheetByName(DT_ONGLET_SUIVI_LISTES));
  } catch (erreur) {
    contexte.avertissement = erreur.message;
  }
  return contexte;
}

function dtConstruireSuiviClasse_(classeur, classe, choix, contexte = dtContexteSuiviClasse_(classeur)) {
  const options = dtChoixListesClasse_(contexte.catalogue, classe);
  const parId = options.find(liste => liste.id === choix);
  const correspondances = parId ? [parId] : options.filter(liste => liste.titre === choix);
  if (correspondances.length !== 1) return {
    message: correspondances.length > 1 ? "Ce titre est utilisé par plusieurs listes de la classe." :
      (choix ? "Cette liste n’est pas disponible pour la classe." : "Choisis une liste en B1."),
  };
  const selection = correspondances[0];
  if (!contexte.listes.has(selection.id)) {
    const liste = selection.historique ? dtChargerVocabulaireHistorique_(selection) : selection;
    const activites = dtLireActivitesListeClasse_(classeur, liste, contexte.table);
    contexte.listes.set(selection.id, { liste, activites });
  }
  const { liste, activites } = contexte.listes.get(selection.id);
  const nombreParties = DT_LISTES.taillesParties(liste).length;
  const cleClasse = dtNormaliserClasse_(classe);
  const eleves = contexte.profils.filter(([id, prenom, niveau, actif]) =>
    id && prenom && dtNormaliserClasse_(niveau) === cleClasse && normaliser_(actif) === "oui")
    .map(([id, prenom]) => ({ id: String(id), prenom }))
    .sort((a, b) => a.prenom.localeCompare(b.prenom, "fr"));
  const parties = nombreParties > 1 ? Array.from({ length: nombreParties }, (_, index) => {
    const numero = (liste.id === "Basisvokabeln" ? "Semaine " : "Teil ") + (index + 1);
    const titre = liste.titresParties?.[index]?.trim();
    return titre && titre !== numero ? numero + "\n" + titre : numero;
  }) : [];
  if (contexte.avertissement && !(liste.historique && liste.versionMots === 1)) {
    return { parties, bilans: eleves, avertissement: contexte.avertissement };
  }
  return { parties, liste, table: contexte.table, bilans: dtCalculerSuiviClasse_(eleves, liste, activites) };
}

function dtPlageTempsClasse_(nom, position) {
  if (position == null || position < 0) return "";
  let colonne = "";
  for (let reste = position + 1; reste; reste = Math.floor((reste - 1) / 26)) {
    colonne = String.fromCharCode(65 + (reste - 1) % 26) + colonne;
  }
  return `'${nom.replaceAll("'", "''")}'!$${colonne}$2:$${colonne}`;
}

function dtSourcesTempsClasse_(classeur, { liste, table }) {
  const sources = [];
  if (!liste) return sources;
  if (table?.positions?.length) {
    const p = i => dtPlageTempsClasse_(DT_ONGLET_SUIVI_LISTES, table.positions[i]);
    sources.push({ cle: p(0), liste: p(1), eleve: p(2), activite: p(4), duree: p(9),
      actif: p(10), partie: p(12), version: p(14), prefixe: "eleve:" });
  }
  if (liste.historique && liste.versionMots === 1) {
    const basis = liste.id === "Basisvokabeln";
    const historique = basis ? "Suivi" : "Suivi_VeganesLeben";
    const feuille = classeur.getSheetByName(historique);
    if (feuille?.getLastRow()) {
      const titres = feuille.getRange(1, 1, 1, feuille.getLastColumn()).getDisplayValues()[0].map(normaliser_);
      const h = titre => dtPlageTempsClasse_(historique, titres.indexOf(normaliser_(titre)));
      const eleve = h("ID élève");
      const source = { cle: h("ID activité"), duree: h("Durée (secondes)"), actif: h("Chronométrage actif"),
        activite: h("Activité"), partie: h(basis ? "Semaine" : "Partie") };
      if (source.cle && source.duree && source.actif) {
        if (eleve) sources.push({ ...source, eleve });
        sources.push({ ...source, eleve: source.cle, cleHistorique: true, eleveVide: eleve });
      }
    }
  }
  return sources;
}

function dtFormuleTempsClasse_(sources, liste, id, type, partie, separateur) {
  const critere = texte => `"${String(texte).replaceAll('"', '""')}"`;
  const exact = texte => "=" + String(texte).replace(/[~*?]/g, "~$&");
  const expressions = sources.flatMap(source => {
    const identifiant = exact((source.prefixe ?? "") + id) + (source.cleHistorique ? ":*" : "");
    const couples = [source.eleve, critere(identifiant), source.actif, "TRUE", source.duree, '">0"'];
    if (!source.cleHistorique) couples.push(source.cle, '"<>"');
    if (source.eleveVide) couples.push(source.eleveVide, '""');
    if (source.liste) couples.push(source.liste, critere(exact(liste.id)));
    if (source.activite && type === "entrainement") {
      couples.push(source.activite, '"<>Test"', source.activite, '"<>Test *"');
    }
    if (source.activite && partie) {
      for (const exclusion of ["Test final*", "Test cumulatif*", "Révision cumulative*", "Révision : mélanger*"]) {
        couples.push(source.activite, critere("<>" + exclusion));
      }
    }
    const versions = source.version ? (liste.versionMots === 1 ? [1, '""'] : [liste.versionMots]) : [null];
    const parties = !partie ? [null] : source.partie ? (partie === 1 ? [1, '""'] : [partie]) : partie === 1 ? [null] : [];
    return versions.flatMap(version => parties.map(numero => {
      const criteres = [...couples];
      if (version !== null) criteres.push(source.version, version);
      if (numero !== null) criteres.push(source.partie, numero);
      return `SUMIFS(${[source.duree, ...criteres].join(separateur)})`;
    }));
  });
  return expressions.length ? `=(${expressions.join("+")})/86400` : 0;
}

// Le tableau de bord appelle cette fonction après une édition de B1 ou lors de son actualisation.
// L'emprise précédente désigne seulement le tableau produit à partir de la ligne 3.
function dtAfficherSuiviClasse_(classeur, feuille, emprisePrecedente = { lignes: 0, colonnes: 0 }, contexte) {
  const classe = DT_LISTES.classes.find(niveau => dtNormaliserClasse_(niveau) === dtNormaliserClasse_(feuille.getName()));
  if (!classe) return emprisePrecedente;
  const selection = feuille.getRange(1, 2);
  const choix = selection.getDisplayValue();
  const rapport = dtConstruireSuiviClasse_(classeur, classe, choix, contexte);
  const texte = valeur => valeur.replace(/^\s*[=+@-]/, "'$&");
  const entetes = ["Prénom", "Temps passé", "Entraînement", "Dernier test", ...(rapport.parties ?? []).flatMap(titre => [texte(titre), ""])];
  const legende = ["", "h:mm:ss", "h:mm:ss", "%", ...(rapport.parties ?? []).flatMap(() => ["Temps", "Test"])];
  const sources = rapport.avertissement ? [] : dtSourcesTempsClasse_(classeur, rapport);
  const langue = (classeur.getSpreadsheetLocale?.() ?? "en_US").replace("_", "-");
  const separateur = new Intl.NumberFormat(langue).format(1.5).includes(",") ? ";" : ",";
  const temps = (bilan, type, partie) => sources.length
    ? dtFormuleTempsClasse_(sources, rapport.liste, bilan.id, type, partie, separateur)
    : (partie ? bilan.parties[partie - 1].secondes : type === "entrainement" ? bilan.entrainement : bilan.secondes) / 86400;
  const valeurs = rapport.message ? [[rapport.message]] : [entetes, legende, ...rapport.bilans.map(bilan =>
    rapport.avertissement ? [texte(bilan.prenom), ...Array(entetes.length - 1).fill("")] : [
      texte(bilan.prenom), temps(bilan), temps(bilan, "entrainement"), bilan.test?.taux ?? "",
      ...bilan.parties.slice(0, rapport.parties.length).flatMap((partie, index) => [temps(bilan, "partie", index + 1), partie.test?.taux ?? ""]),
    ])];
  if (selection.getDisplayValue() !== choix) return emprisePrecedente;

  const hauteur = valeurs.length;
  const largeur = valeurs[0].length;
  const colonnes = feuille.getMaxColumns();
  const lignes = feuille.getMaxRows();
  const derniereLigne = DT_LIGNE_SUIVI_CLASSE + hauteur - 1;
  const hauteurExistante = Math.min(hauteur, Math.max(lignes - DT_LIGNE_SUIVI_CLASSE + 1, 0));
  const largeurExistante = Math.min(largeur, colonnes);
  const hauteurAgrandie = hauteurExistante - emprisePrecedente.lignes;
  const largeurAgrandie = largeurExistante - emprisePrecedente.colonnes;
  const hauteurCommune = Math.min(hauteurExistante, emprisePrecedente.lignes);
  if ((hauteurAgrandie > 0 && !feuille.getRange(DT_LIGNE_SUIVI_CLASSE + emprisePrecedente.lignes,
    1, hauteurAgrandie, largeurExistante).isBlank()) ||
    (hauteurCommune > 0 && largeurAgrandie > 0 && !feuille.getRange(DT_LIGNE_SUIVI_CLASSE,
      emprisePrecedente.colonnes + 1, hauteurCommune, largeurAgrandie).isBlank())) {
    throw Error("Des cellules sont déjà utilisées dans la zone de résultats de la classe.");
  }
  if (largeur > colonnes) feuille.insertColumnsAfter(colonnes, largeur - colonnes);
  if (derniereLigne > lignes) feuille.insertRowsAfter(lignes, derniereLigne - lignes);
  if (emprisePrecedente.lignes && emprisePrecedente.colonnes) {
    const precedente = feuille.getRange(DT_LIGNE_SUIVI_CLASSE, 1, emprisePrecedente.lignes, emprisePrecedente.colonnes);
    precedente.breakApart();
    precedente.clearContent();
    precedente.clearFormat();
    precedente.clearNote();
  }
  feuille.getRange(DT_LIGNE_SUIVI_CLASSE, 1, hauteur, largeur).setValues(valeurs);
  if (rapport.message) return { lignes: hauteur, colonnes: largeur };

  feuille.getRange(DT_LIGNE_SUIVI_CLASSE, 1, 2, largeur)
    .setNumberFormat("General").setBackground("#e3e9d8").setFontColor("#27382c").setFontWeight("bold").setWrap(true);
  feuille.getRange(DT_LIGNE_SUIVI_CLASSE, 2).setNote(rapport.avertissement || (sources.length
    ? "Durée cumulée des activités. Le total se recalcule à chaque envoi du temps par l’application, environ toutes les 30 secondes pendant une activité." : ""));
  feuille.showColumns(1, largeur);
  feuille.setFrozenRows(DT_LIGNE_SUIVI_CLASSE + 1);
  feuille.setFrozenColumns(2);
  feuille.setRowHeight(DT_LIGNE_SUIVI_CLASSE, 37);
  feuille.setRowHeight(DT_LIGNE_SUIVI_CLASSE + 1, 23);
  feuille.setColumnWidth(1, 132);
  feuille.setColumnWidth(2, 120);
  feuille.setColumnWidth(3, 106);
  feuille.setColumnWidth(4, 83);
  for (let index = 0; index < rapport.parties.length; index++) {
    const debut = 5 + index * 2;
    feuille.getRange(DT_LIGNE_SUIVI_CLASSE, debut, 1, 2).merge();
    feuille.setColumnWidths(debut, 2, 62);
  }
  if (rapport.bilans.length) {
    const nombre = rapport.bilans.length;
    const fonds = Array.from({ length: nombre }, (_, index) => Array(largeur).fill(index % 2 ? "#fbf5db" : "#ffffff"));
    const donnees = feuille.getRange(DT_LIGNE_SUIVI_CLASSE + 2, 1, nombre, largeur);
    donnees.setBackgrounds(fonds);
    const formats = ["@", "[h]:mm:ss", "[h]:mm:ss", "0%", ...rapport.parties.flatMap(() => ["[h]:mm:ss", "0%"])];
    donnees.setNumberFormats(Array.from({ length: nombre }, () => formats));
  }
  return { lignes: hauteur, colonnes: largeur };
}
