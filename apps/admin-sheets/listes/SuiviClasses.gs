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

function dtLireActivitesListeClasse_(classeur, liste) {
  const feuille = classeur.getSheetByName(DT_ONGLET_SUIVI_LISTES);
  const table = dtLireTableSuiviListes_(feuille);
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
  return liste.historique && liste.versionMots === 1 ?
    [...dtLireActivitesHistoriquesClasse_(classeur, liste), ...activites] : activites;
}

function dtCalculerSuiviClasse_(eleves, liste, activites) {
  const nombreParties = DT_LISTES.taillesParties(liste).length;
  const suivi = new Map(eleves.map(({ id, prenom }) => [id, {
    prenom, secondes: 0, test: null, parties: Array.from({ length: nombreParties }, () => ({ secondes: 0, test: null })),
  }]));
  for (const { eleve, activite, statut, total, score, secondes, chrono, date, partie } of activites) {
    const bilan = suivi.get(eleve);
    if (!bilan) continue;
    const parPartie = bilan.parties[partie - 1];
    if (/^Test(?:\s|$)/i.test(activite)) {
      const horodatage = Number(new Date(date));
      const taux = Number(score) / Number(total);
      if (statut !== "Terminé" || !(Number(total) > 0) || score === "" || score == null ||
          !(taux >= 0 && taux <= 1) || !date || !Number.isFinite(horodatage)) continue;
      const resultat = { taux, horodatage };
      if (!bilan.test || horodatage >= bilan.test.horodatage) bilan.test = resultat;
      if (parPartie && !/^Test (?:final|cumulatif)\b/i.test(activite) &&
          (!parPartie.test || horodatage >= parPartie.test.horodatage)) parPartie.test = resultat;
    } else if (chrono === true) {
      const duree = Math.max(0, Number(secondes) || 0);
      bilan.secondes += duree;
      if (parPartie && !/^Révision (?:cumulative|: mélanger)/i.test(activite)) parPartie.secondes += duree;
    }
  }
  return [...suivi.values()];
}

function dtConstruireSuiviClasse_(classeur, classe, choix) {
  const catalogue = dtLireCatalogue_(classeur);
  const options = dtChoixListesClasse_(catalogue, classe);
  const correspondances = options.filter(liste => liste.titre === choix || liste.id === choix);
  if (correspondances.length !== 1) return {
    message: correspondances.length > 1 ? "Ce titre est utilisé par plusieurs listes de la classe." :
      (choix ? "Cette liste n’est pas disponible pour la classe." : "Choisis une liste en B1."),
  };
  const selection = correspondances[0];
  const liste = selection.historique ? dtChargerVocabulaireHistorique_(selection) : selection;
  const nombreParties = DT_LISTES.taillesParties(liste).length;
  const feuilleEleves = classeur.getSheetByName("Eleves");
  const nombreEleves = (feuilleEleves?.getLastRow() || 0) - 1;
  const profils = nombreEleves > 0 ? feuilleEleves.getRange(2, 1, nombreEleves, 4).getDisplayValues() : [];
  const cleClasse = dtNormaliserClasse_(classe);
  const eleves = profils.filter(([id, prenom, niveau, actif]) =>
    id && prenom && dtNormaliserClasse_(niveau) === cleClasse && normaliser_(actif) === "oui")
    .map(([id, prenom]) => ({ id: String(id), prenom }))
    .sort((a, b) => a.prenom.localeCompare(b.prenom, "fr"));
  const parties = nombreParties > 1 ? Array.from({ length: nombreParties }, (_, index) => {
    const numero = (liste.id === "Basisvokabeln" ? "Semaine " : "Teil ") + (index + 1);
    const titre = liste.titresParties?.[index]?.trim();
    return titre && titre !== numero ? numero + "\n" + titre : numero;
  }) : [];
  let activites;
  try {
    activites = dtLireActivitesListeClasse_(classeur, liste);
  } catch (erreur) {
    return { parties, bilans: eleves, avertissement: erreur.message };
  }
  return { parties, bilans: dtCalculerSuiviClasse_(eleves, liste, activites) };
}

// Le tableau de bord appelle cette fonction après une édition de B1 ou lors de son actualisation.
// L'emprise précédente désigne seulement le tableau produit à partir de la ligne 2.
function dtAfficherSuiviClasse_(classeur, feuille, emprisePrecedente = { lignes: 0, colonnes: 0 }) {
  const classe = DT_LISTES.classes.find(niveau => dtNormaliserClasse_(niveau) === dtNormaliserClasse_(feuille.getName()));
  if (!classe) return emprisePrecedente;
  const selection = feuille.getRange(1, 2);
  const choix = selection.getDisplayValue();
  const rapport = dtConstruireSuiviClasse_(classeur, classe, choix);
  const texte = valeur => valeur.replace(/^\s*[=+@-]/, "'$&");
  const entetes = ["Prénom", "Entraînement", "Dernier test", ...(rapport.parties ?? []).flatMap(titre => [texte(titre), ""])];
  const legende = ["", "Temps total", "%", ...(rapport.parties ?? []).flatMap(() => ["Temps", "Test"])];
  const valeurs = rapport.message ? [[rapport.message]] : [entetes, legende, ...rapport.bilans.map(bilan =>
    rapport.avertissement ? [texte(bilan.prenom), ...Array(entetes.length - 1).fill("")] : [
      texte(bilan.prenom), bilan.secondes / 86400, bilan.test?.taux ?? "",
      ...bilan.parties.slice(0, rapport.parties.length).flatMap(partie => [partie.secondes / 86400, partie.test?.taux ?? ""]),
    ])];
  if (selection.getDisplayValue() !== choix) return emprisePrecedente;

  const hauteur = valeurs.length;
  const largeur = valeurs[0].length;
  const colonnes = feuille.getMaxColumns();
  const lignes = feuille.getMaxRows();
  if (largeur > colonnes) feuille.insertColumnsAfter(colonnes, largeur - colonnes);
  if (hauteur + 1 > lignes) feuille.insertRowsAfter(lignes, hauteur + 1 - lignes);
  if (emprisePrecedente.lignes && emprisePrecedente.colonnes) {
    const precedente = feuille.getRange(2, 1, emprisePrecedente.lignes, emprisePrecedente.colonnes);
    precedente.breakApart();
    precedente.clearContent();
    precedente.clearFormat();
  }
  feuille.getRange(2, 1, hauteur, largeur).setValues(valeurs);
  if (rapport.message) return { lignes: hauteur, colonnes: largeur };

  feuille.getRange(2, 1, 2, largeur).setBackground("#e3e9d8").setFontColor("#27382c").setFontWeight("bold").setWrap(true);
  feuille.getRange(2, 2).setNote(rapport.avertissement || "");
  feuille.setColumnWidth(1, 132);
  feuille.setColumnWidth(2, 100);
  feuille.setColumnWidth(3, 83);
  for (let index = 0; index < rapport.parties.length; index++) {
    const debut = 4 + index * 2;
    feuille.getRange(2, debut, 1, 2).merge();
    feuille.setColumnWidths(debut, 2, 62);
  }
  if (rapport.bilans.length) {
    const nombre = rapport.bilans.length;
    const fonds = Array.from({ length: nombre }, (_, index) => Array(largeur).fill(index % 2 ? "#fbf5db" : "#ffffff"));
    feuille.getRange(4, 1, nombre, largeur).setBackgrounds(fonds);
    const formats = ["@", "[h]:mm:ss", "0%", ...rapport.parties.flatMap(() => ["[h]:mm:ss", "0%"])];
    feuille.getRange(4, 1, nombre, largeur).setNumberFormats(Array.from({ length: nombre }, () => formats));
  }
  return { lignes: hauteur, colonnes: largeur };
}
