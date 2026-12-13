function texteLigneImport(texte) {
  return texte.replace(/\u200b/g, "").replace(/\s+/gu, " ").trim();
}

function mesurerEspacementsImport(lignes) {
  const ecarts = [];
  let vides = 0;
  let margeVide = 0;
  let apres = 0;
  for (const ligne of lignes) {
    if (!ligne.texte) {
      vides++;
      margeVide = Math.max(margeVide, ligne.avant ?? 0, ligne.apres ?? 0, ligne.hauteur ?? 0);
      continue;
    }
    ecarts.push({ vides, marge: Math.max(apres, margeVide, ligne.avant ?? 0) });
    vides = 0;
    margeVide = 0;
    apres = ligne.apres ?? 0;
  }
  // La médiane donne le pas courant sans suivre les écarts isolés.
  const habituel = cle => {
    const valeurs = ecarts.slice(1).map(ecart => ecart[cle]).sort((a, b) => a - b);
    return valeurs.length > 1 ? valeurs[Math.floor(valeurs.length / 2)] : 0;
  };
  const videsHabituels = habituel("vides");
  const margeHabituelle = habituel("marge");
  return ecarts.map(({ vides, marge }, index) => index === 0 ? 0 : Math.max(
    vides >= videsHabituels + Math.max(2, videsHabituels) ? (vides - videsHabituels) * 16 : 0,
    marge >= margeHabituelle + Math.max(24, margeHabituelle) ? marge - margeHabituelle : 0,
  ));
}

function formaterLignesImport(lignes, espacements = mesurerEspacementsImport(lignes)) {
  const utiles = lignes.filter(ligne => ligne.texte);
  const estTitreManuel = texte => texte.startsWith("# ");
  const estVocabulaire = ({ texte, titre }) => texte !== "---" && !estTitreManuel(texte) && !titre;
  const distinguerTitres = utiles.some(estVocabulaire);
  const titres = utiles.map(({ texte, titre }, index) => estTitreManuel(texte) ||
    (distinguerTitres && titre && !utiles[index - 1]?.titre && index < utiles.length - 1 &&
      !estTitreManuel(utiles[index + 1].texte) && utiles[index + 1].texte !== "---"));
  const titresPresents = titres.some(Boolean);
  const maximum = espacements.reduce((plusGrand, ecart) => Math.max(plusGrand, ecart), 0);
  const seuil = maximum - Math.max(16, maximum / 4);
  return utiles.flatMap(({ texte }, index) => {
    if (titres[index]) return [estTitreManuel(texte) ? texte : "# " + texte];
    if (!titresPresents && espacements[index] > 0 && espacements[index] >= seuil &&
        texte !== "---" && utiles[index - 1]?.texte !== "---") return ["---", texte];
    return [texte];
  });
}

function lignesDepuisPressePapiers(pressePapiers) {
  const texteBrut = pressePapiers.getData("text/plain");
  const texteSimple = texteBrut.split(/\r\n?|\n|\u2028|\u2029/u).map(texte => ({ texte: texteLigneImport(texte) }));
  const html = pressePapiers.getData("text/html");
  if (!html) return formaterLignesImport(texteSimple).join("\n");

  const fragment = document.createElement("template");
  fragment.innerHTML = html;
  let regles = [];
  const styles = [...fragment.content.querySelectorAll("style")];
  if (styles.length && typeof CSSStyleSheet === "function" && CSSStyleSheet.prototype.replaceSync) {
    const feuille = new CSSStyleSheet();
    feuille.replaceSync(styles.map(style => style.textContent).join("\n"));
    regles = [...feuille.cssRules].filter(regle => regle.selectorText && regle.style);
  }
  const taille = valeur => {
    const mesure = valeur?.trim().match(/^([\d.]+)(px|pt|em|rem|cm|mm|in)$/u);
    return mesure ? Number(mesure[1]) * { px: 1, pt: 4 / 3, em: 16, rem: 16, cm: 96 / 2.54, mm: 96 / 25.4, in: 96 }[mesure[2]] : 0;
  };
  const blocs = new Set("BLOCKQUOTE DIV H1 H2 H3 H4 H5 H6 LI P TD TH TR".split(" "));
  const ignorer = new Set(["HEAD", "META", "SCRIPT", "STYLE", "TITLE", "TEMPLATE"]);
  const lignes = [];
  let texte = "";
  let enTitre = false;
  let enNormal = false;
  const terminer = () => {
    lignes.push({ texte: texteLigneImport(texte), titre: enTitre && !enNormal });
    texte = "";
    enTitre = false;
    enNormal = false;
  };
  function lire(noeud, dansGras = false, dansSoulignement = false) {
    if (noeud.nodeType === Node.TEXT_NODE) {
      texte += noeud.textContent;
      if (/[\p{L}\p{N}]/u.test(noeud.textContent)) {
        enTitre ||= dansGras || dansSoulignement;
        enNormal ||= !(dansGras || dansSoulignement);
      }
      return;
    }
    if (noeud.nodeType !== Node.ELEMENT_NODE || ignorer.has(noeud.tagName)) return;
    if (noeud.tagName === "BR") { terminer(); return; }
    const bloc = blocs.has(noeud.tagName);
    if (bloc && texteLigneImport(texte)) terminer();
    const debut = lignes.length;
    const stylesApplicables = regles.filter(regle => {
      try { return noeud.matches(regle.selectorText); } catch { return false; }
    }).map(regle => regle.style).reverse();
    if (noeud.style) stylesApplicables.unshift(noeud.style);
    const style = cle => stylesApplicables.find(style => style[cle])?.[cle] ?? "";
    const graisse = style("fontWeight");
    const baliseGrasse = /^(?:STRONG|H[1-6])$/u.test(noeud.tagName) ||
      noeud.tagName === "B" && !noeud.id.startsWith("docs-internal-guid");
    const gras = /^(?:bold|bolder)$/i.test(graisse) || Number(graisse) >= 600 ||
      (!graisse || graisse === "inherit") && (dansGras || baliseGrasse);
    const souligne = dansSoulignement || noeud.tagName === "U" ||
      /\bunderline\b/iu.test(style("textDecorationLine") || style("textDecoration"));
    for (const enfant of noeud.childNodes) lire(enfant, gras, souligne);
    if (bloc) {
      if (texteLigneImport(texte) || debut === lignes.length) terminer();
      const premiere = lignes[debut];
      const derniere = lignes.at(-1);
      premiere.avant = Math.max(premiere.avant ?? 0, taille(style("marginTop")) + taille(style("paddingTop")));
      derniere.apres = Math.max(derniere.apres ?? 0, taille(style("marginBottom")) + taille(style("paddingBottom")));
      if (premiere === derniere && !premiere.texte) {
        premiere.hauteur = Math.max(premiere.hauteur ?? 0, taille(style("height")), taille(style("lineHeight")));
      }
    }
  }
  for (const noeud of fragment.content.childNodes) lire(noeud);
  if (texteLigneImport(texte)) terminer();

  const motsHtml = lignes.filter(ligne => ligne.texte);
  if (!motsHtml.length) return formaterLignesImport(texteSimple).join("\n");
  const motsSimples = texteSimple.filter(ligne => ligne.texte);
  const ecartsHtml = mesurerEspacementsImport(lignes);
  if (motsHtml.length === motsSimples.length && motsHtml.every((ligne, index) => ligne.texte === motsSimples[index].texte)) {
    const ecartsSimples = mesurerEspacementsImport(texteSimple);
    return formaterLignesImport(lignes, ecartsHtml.map((ecart, index) => Math.max(ecart, ecartsSimples[index]))).join("\n");
  }
  if (!motsSimples.length || motsHtml.some(ligne => ligne.titre) || ecartsHtml.some(ecart => ecart > 0)) {
    return formaterLignesImport(lignes, ecartsHtml).join("\n");
  }
  return formaterLignesImport(texteSimple).join("\n");
}

function partiesImporteesEnAllemand(texte) {
  const parties = [];
  let titre = "";
  let vocabulaire = [];
  function terminer() {
    if (!vocabulaire.length) return;
    parties.push({ titre, vocabulaire: vocabulaire.join("\n") });
    titre = "";
    vocabulaire = [];
  }
  for (const ligne of formaterLignesImport(texte.split(/\r\n?|\n/u).map(texte => ({ texte: texteLigneImport(texte) })))) {
    if (ligne === "---" || ligne.startsWith("# ")) {
      terminer();
      if (ligne.startsWith("# ")) titre = ligne.slice(2);
    } else {
      vocabulaire.push(ligne + "\t");
    }
  }
  terminer();
  return parties;
}

function confirmerActionAtelier(titre, description, libelle, danger = false) {
  const confirmation = document.getElementById("confirmationListe");
  if (confirmation.open) return Promise.resolve(false);
  const valider = document.getElementById("validerConfirmation");
  document.getElementById("titreConfirmation").textContent = titre;
  document.getElementById("texteConfirmation").textContent = description;
  valider.textContent = libelle;
  valider.classList.toggle("danger", danger);
  confirmation.returnValue = "";
  confirmation.showModal();
  return new Promise(resoudre => {
    confirmation.addEventListener("close", () => resoudre(confirmation.returnValue === "confirmee"), { once: true });
  });
}

function brancherAtelier(appeler, contexte = "") {
  const atelier = document.getElementById("atelier");
  const statut = document.getElementById("statut");
  const message = texte => { statut.textContent = texte; };
  const apercu = document.getElementById("apercu");
  const publier = document.getElementById("publier");
  const choisir = document.getElementById("listeAModifier");
  const visibilite = document.getElementById("changerVisibilite");
  const supprimer = document.getElementById("supprimerListe");
  const imprimer = document.getElementById("imprimerListeEnregistree");
  const confirmation = document.getElementById("confirmationListe");
  const validerConfirmation = document.getElementById("validerConfirmation");
  const edition = document.getElementById("editionListe");
  const editionImportee = document.getElementById("editionImportee");
  const editionParties = document.getElementById("editionParties");
  const regrouperListe = document.getElementById("regrouperListe");
  const classesListe = document.getElementById("classesListe");
  const partiesListe = document.getElementById("partiesListe");
  const importAllemand = document.getElementById("importAllemand");
  const saisieAllemande = document.getElementById("saisieAllemande");
  const importerAllemand = document.getElementById("importerAllemand");
  const completerTraductions = document.getElementById("completerTraductions");
  const statutImport = document.getElementById("statutImportAllemand");
  const libellePublication = publier.textContent;
  let aPublier = null;
  let listeApercue = null;
  let courante = null;
  let chargement = 0;
  let mutationEnCours = false;
  let traductionEnCours = false;
  let conserverRepetitions = false;
  let titres = [];

  const titresSaisis = () => Array.from(apercu.querySelectorAll("[data-titre-partie]"), champ => champ.value);
  const lireParties = () => Array.from(partiesListe.children, section => ({
    titre: section.querySelector("input").value,
    vocabulaire: section.querySelector("textarea").value,
  }));
  function lireFormulaire() {
    const valeurs = new FormData(atelier);
    const liste = {
      titre: valeurs.get("titre"),
      niveaux: courante?.historique ? courante.niveaux : valeurs.getAll("niveaux"),
      ...(courante ? { id: courante.id, revision: courante.revision } : {}),
      ...(conserverRepetitions ? { conserverRepetitions: true } : {}),
    };
    if (!editionParties.hidden) return { ...liste, parties: lireParties() };
    return { ...liste, vocabulaire: valeurs.get("vocabulaire"), motsParPartie: valeurs.get("motsParPartie") };
  }
  const cleBrouillon = id => "dt-atelier-brouillon:" + contexte + ":" + (id || "nouvelle");
  function conserverBrouillon() {
    if (edition.hidden) return false;
    const saisie = lireFormulaire();
    const noms = titresSaisis();
    try {
      localStorage.setItem(cleBrouillon(saisie.id), JSON.stringify({ saisie, titres: noms.length ? noms : titres,
        texteAllemand: saisieAllemande.value }));
      return true;
    } catch { return false; }
  }
  function restaurerBrouillon() {
    let brouillon;
    try { brouillon = JSON.parse(localStorage.getItem(cleBrouillon(courante?.id))); } catch { return; }
    const saisie = brouillon?.saisie;
    if (!saisie) return;
    if (courante && courante.revision !== saisie.revision) {
      message("La liste a changé depuis ce brouillon. Le brouillon de l’ancienne version est conservé sur cet appareil.");
      return;
    }
    conserverRepetitions ||= saisie.conserverRepetitions === true;
    atelier.elements.titre.value = saisie.titre;
    saisieAllemande.value = brouillon.texteAllemand ?? "";
    atelier.querySelectorAll('[name="niveaux"]').forEach(champ => { champ.checked = saisie.niveaux.includes(champ.value); });
    titres = brouillon.titres ?? [];
    basculerEdition(Boolean(saisie.parties));
    if (saisie.parties) {
      partiesListe.replaceChildren();
      saisie.parties.forEach((partie, index) => ajouterSection(partie.titre, partie.vocabulaire, index === 0));
      actualiserParties();
    } else {
      atelier.elements.vocabulaire.value = saisie.vocabulaire;
      atelier.elements.motsParPartie.value = saisie.motsParPartie;
    }
    actualiserCommandesImport();
    if (saisieAllemande.value.trim() || !completerTraductions.hidden) importAllemand.open = true;
    message("Brouillon restauré sur cet appareil.");
  }
  function masquerApercu() {
    apercu.hidden = true;
    publier.disabled = true;
    aPublier = null;
    listeApercue = null;
  }
  function afficherActions() {
    if (!visibilite) return;
    visibilite.hidden = !courante;
    supprimer.hidden = !courante;
    imprimer.hidden = !courante;
    visibilite.textContent = courante?.archivee ? "Remettre en ligne" : "Retirer de l’accueil";
  }
  function verrouillerActions(verrouillees) {
    mutationEnCours = verrouillees;
    for (const commande of [choisir, visibilite, supprimer, imprimer]) {
      if (commande) commande.disabled = verrouillees;
    }
  }
  document.getElementById("annulerConfirmation")?.addEventListener("click", () => confirmation.close());
  validerConfirmation?.addEventListener("click", () => confirmation.close("confirmee"));
  async function catalogue() {
    if (!choisir) return;
    try {
      const { listes } = await appeler("/api/atelier/catalogue");
      const selection = choisir.value;
      choisir.replaceChildren(new Option("Nouvelle liste", ""), ...listes.map(liste =>
        new Option(`${liste.titre} · ${liste.niveaux.join(", ")}${liste.archivee ? " · Retirée" : ""}`, liste.id)));
      choisir.value = courante?.id ?? selection;
      document.getElementById("catalogueVide").hidden = listes.some(liste => !liste.historique);
      document.dispatchEvent(new CustomEvent("dt:catalogue-atelier", { detail: listes }));
    } catch (erreur) {
      message(erreur.message);
    }
  }
  function taillesDeLaListe(liste) {
    const taille = liste.motsParPartie ?? liste.mots.length;
    return liste.tailles ?? Array.from({ length: Math.ceil(liste.mots.length / taille) },
      (_, index) => Math.min(taille, liste.mots.length - index * taille));
  }
  function imprimerListe(liste, titresParties) {
    const prefixe = (liste.id ?? courante?.id) === "Basisvokabeln" ? "Semaine" : "Teil";
    imprimerVocabulaire(liste.titre, partiesImprimables(liste.mots, taillesDeLaListe(liste), titresParties, prefixe));
  }
  imprimer?.addEventListener("click", () => {
    if (courante && !mutationEnCours) imprimerListe(courante, courante.titresParties ?? []);
  });
  document.getElementById("imprimerApercu").addEventListener("click", () => {
    if (!listeApercue) return;
    imprimerListe(listeApercue, aPublier.parties ? listeApercue.titresParties ?? [] : titresSaisis());
  });
  function nomPartie(index) {
    return `${courante?.id === "Basisvokabeln" ? "Semaine" : "Teil"} ${index + 1}`;
  }
  function actualiserParties() {
    const sections = Array.from(partiesListe.children);
    sections.forEach((section, index) => {
      const nom = nomPartie(index);
      const titre = section.querySelector("input");
      section.querySelector("summary").textContent = titre.value.trim() ? `${nom} · ${titre.value.trim()}` : nom;
      titre.setAttribute("aria-label", `Titre de ${nom}`);
      section.querySelector("textarea").setAttribute("aria-label", `Vocabulaire de ${nom}`);
      const actions = section.querySelector(".actions-partie");
      if (actions) {
        actions.hidden = sections.length < 2;
        actions.querySelector("select").setAttribute("aria-label", `Déplacer des lignes depuis ${nom} vers`);
      }
    });
    const plusieursPartiesModifiables = !courante?.historique && sections.length > 1;
    regrouperListe.hidden = !plusieursPartiesModifiables;
    document.getElementById("aideDeplacement").hidden = !plusieursPartiesModifiables;
    actualiserCommandesImport();
  }
  function ajouterSection(titreInitial, vocabulaire, ouverte) {
    const section = document.createElement("details");
    section.open = ouverte;
    const resume = document.createElement("summary");
    const titre = document.createElement("input");
    titre.type = "text";
    titre.maxLength = 100;
    titre.placeholder = "Titre facultatif";
    titre.value = titreInitial;
    titre.addEventListener("input", actualiserParties);
    const mots = document.createElement("textarea");
    mots.spellcheck = false;
    mots.value = vocabulaire;
    section.append(resume, titre, mots);
    if (!courante?.historique) {
      const actions = document.createElement("div");
      actions.className = "actions-partie";
      const destination = document.createElement("select");
      destination.add(new Option("Déplacer vers…", "", true, true));
      destination.addEventListener("focus", () => {
        destination.replaceChildren(new Option("Déplacer vers…", "", true, true));
        Array.from(partiesListe.children).forEach((autre, index) => {
          if (autre !== section) destination.add(new Option(autre.querySelector("summary").textContent, index));
        });
      });
      const deplacer = document.createElement("button");
      deplacer.type = "button";
      deplacer.textContent = "Déplacer les lignes";
      deplacer.addEventListener("click", () => {
        if (mutationEnCours) return;
        if (destination.value === "") return message("Choisis la sous-liste de destination.");
        const cible = partiesListe.children[Number(destination.value)];
        if (!cible || cible === section) return;
        const lignes = mots.value.split("\n");
        const premiere = mots.value.slice(0, mots.selectionStart).split("\n").length - 1;
        const dernierCaractere = Math.max(mots.selectionStart, mots.selectionEnd - 1);
        const derniere = mots.value.slice(0, dernierCaractere).split("\n").length - 1;
        const selection = lignes.splice(premiere, derniere - premiere + 1);
        if (!selection.some(ligne => ligne.trim())) return message("Place le curseur sur un mot ou sélectionne plusieurs lignes.");
        mots.value = lignes.join("\n");
        const autre = cible.querySelector("textarea");
        const avant = autre.value.trimEnd();
        autre.value = [avant, selection.join("\n")].filter(Boolean).join("\n");
        cible.open = true;
        autre.focus();
        autre.setSelectionRange(avant ? avant.length + 1 : 0, autre.value.length);
        conserverBrouillon();
        masquerApercu();
        message(`Déplacement vers ${cible.querySelector("summary").textContent}.`);
      });
      const enlever = document.createElement("button");
      enlever.type = "button";
      enlever.textContent = "Supprimer cette sous-liste";
      enlever.addEventListener("click", async () => {
        if (mutationEnCours || partiesListe.children.length < 2) return;
        if (mots.value.trim() && !await confirmerActionAtelier("Supprimer cette sous-liste ?",
          "Ses mots seront retirés de la liste quand tu enregistreras les modifications.", "Supprimer la sous-liste", true)) return;
        section.remove();
        actualiserParties();
        conserverBrouillon();
        masquerApercu();
        message("");
      });
      actions.append(destination, deplacer, enlever);
      section.append(actions);
    }
    partiesListe.append(section);
    return titre;
  }
  function afficherEditionParties(liste, tailles) {
    let position = 0;
    tailles.forEach((taille, index) => {
      const vocabulaire = liste.mots.slice(position, position + taille).map(mot => mot.join("\t")).join("\n");
      ajouterSection(liste.titresParties?.[index] ?? "", vocabulaire, index === 0);
      position += taille;
    });
    actualiserParties();
  }
  function basculerEdition(parParties) {
    classesListe.disabled = Boolean(courante?.historique);
    importAllemand.hidden = Boolean(courante?.historique);
    document.getElementById("importNouvelleListe").hidden = !courante?.historique;
    editionImportee.hidden = parParties;
    editionImportee.querySelectorAll("input, textarea").forEach(champ => { champ.disabled = parParties; });
    editionParties.hidden = !parParties;
    document.getElementById("actionsParties").hidden = Boolean(courante?.historique);
  }

  function traductionsManquantes(champs) {
    return [...new Set(champs.flatMap(champ => champ.value.split("\n").flatMap(ligne => {
      const [allemand, francais, ...suite] = ligne.split("\t");
      return allemand.trim() && francais !== undefined && !francais.trim() && !suite.length ? [allemand.trim()] : [];
    })))];
  }
  const champsDeVocabulaire = () => editionParties.hidden ? [atelier.elements.vocabulaire] :
    Array.from(partiesListe.querySelectorAll("textarea"));
  function actualiserCommandesImport() {
    importerAllemand.disabled = traductionEnCours || !saisieAllemande.value.trim();
    completerTraductions.disabled = traductionEnCours;
    completerTraductions.hidden = !traductionsManquantes(champsDeVocabulaire()).length;
  }
  async function traduire(champs) {
    if (traductionEnCours) return;
    const mots = traductionsManquantes(champs);
    if (!mots.length) return;
    traductionEnCours = true;
    actualiserCommandesImport();
    const selection = chargement;
    const tailleLot = 24;
    try {
      for (let debut = 0; debut < mots.length && selection === chargement; debut += tailleLot) {
        statutImport.textContent = `Traduction en cours · ${debut} / ${mots.length}`;
        const lot = mots.slice(debut, debut + tailleLot);
        const { traductions } = await appeler("/api/atelier/traduire", lot);
        if (selection !== chargement) return;
        const traduites = new Map(lot.map((mot, index) => [mot, traductions[index]]));
        for (const champ of champsDeVocabulaire()) {
          champ.value = champ.value.split("\n").map(ligne => {
            const colonnes = ligne.split("\t");
            const traduction = traduites.get(colonnes[0].trim());
            return colonnes.length === 2 && !colonnes[1].trim() && traduction
              ? colonnes[0] + "\t" + traduction : ligne;
          }).join("\n");
        }
        conserverBrouillon();
        masquerApercu();
      }
    } catch {
      if (selection !== chargement) return;
    } finally {
      traductionEnCours = false;
      actualiserCommandesImport();
    }
    if (selection !== chargement) return;
    const reste = traductionsManquantes(champsDeVocabulaire()).length;
    statutImport.textContent = reste
      ? `${reste} traduction${reste > 1 ? "s" : ""} à compléter. Réessaie ou saisis le français dans le brouillon.`
      : "Traductions ajoutées au brouillon. Relis-les avant de publier.";
  }

  saisieAllemande.addEventListener("paste", evenement => {
    if (!evenement.clipboardData) return;
    const texte = lignesDepuisPressePapiers(evenement.clipboardData);
    if (!texte.trim()) return;
    evenement.preventDefault();
    saisieAllemande.setRangeText(texte, saisieAllemande.selectionStart, saisieAllemande.selectionEnd, "end");
    saisieAllemande.dispatchEvent(new Event("input", { bubbles: true }));
  });
  importerAllemand.addEventListener("click", () => {
    if (traductionEnCours || mutationEnCours || courante?.historique) return;
    const parties = partiesImporteesEnAllemand(saisieAllemande.value);
    if (!parties.length) { statutImport.textContent = "Colle au moins un mot allemand."; return; }
    if (editionParties.hidden) {
      const lignes = atelier.elements.vocabulaire.value.trim().split(/\r?\n/).filter(ligne => ligne.trim());
      const taille = Math.max(1, Math.floor(Number(atelier.elements.motsParPartie.value)) || lignes.length);
      const noms = titresSaisis();
      partiesListe.replaceChildren();
      for (let debut = 0; debut < lignes.length; debut += taille) {
        const i = Math.floor(debut / taille);
        ajouterSection(noms[i] ?? titres[i] ?? "", lignes.slice(debut, debut + taille).join("\n"), false);
      }
      basculerEdition(true);
    }
    const champs = parties.map(({ titre, vocabulaire }, index) =>
      ajouterSection(titre, vocabulaire, index === 0).closest("details").querySelector("textarea"));
    saisieAllemande.value = "";
    actualiserParties();
    conserverBrouillon();
    masquerApercu();
    traduire(champs);
  });
  completerTraductions.addEventListener("click", () => {
    if (!mutationEnCours && !courante?.historique) traduire(champsDeVocabulaire());
  });

  async function choisirListe() {
    const id = choisir.value;
    const requete = ++chargement;
    courante = null;
    conserverRepetitions = false;
    afficherActions();
    titres = [];
    document.getElementById("mots").replaceChildren();
    masquerApercu();
    atelier.reset();
    statutImport.textContent = "";
    basculerEdition(false);
    partiesListe.replaceChildren();
    actualiserCommandesImport();
    choisir.value = id;
    edition.hidden = Boolean(id);
    publier.textContent = id ? "Enregistrer les modifications" : libellePublication;
    const previsualiser = atelier.querySelector('[type="submit"]');
    previsualiser.disabled = Boolean(id);
    message(id ? "Chargement de la liste…" : "");
    if (!id) { restaurerBrouillon(); return; }
    try {
      const { liste } = await appeler("/api/atelier/charger", id);
      if (requete !== chargement) return;
      courante = liste;
      const paires = liste.mots.map(mot => JSON.stringify(mot.map(terme => terme.normalize("NFC").toLocaleLowerCase("fr"))));
      conserverRepetitions = new Set(paires).size < paires.length;
      afficherActions();
      titres = liste.titresParties ?? [];
      atelier.elements.titre.value = liste.titre;
      atelier.querySelectorAll('[name="niveaux"]').forEach(champ => { champ.checked = liste.niveaux.includes(champ.value); });
      const tailles = taillesDeLaListe(liste);
      if (liste.historique || tailles.length > 1 || liste.tailles) {
        basculerEdition(true);
        afficherEditionParties(liste, tailles);
      } else {
        atelier.elements.vocabulaire.value = liste.mots.map(mot => mot.join("\t")).join("\n");
        const motsParPartie = atelier.elements.motsParPartie;
        motsParPartie.value = liste.motsParPartie ?? Math.max(Number(motsParPartie.defaultValue), liste.mots.length);
      }
      edition.hidden = false;
      previsualiser.disabled = false;
      message("");
      restaurerBrouillon();
    } catch (erreur) {
      if (requete === chargement) message(erreur.message);
    }
  }
  document.getElementById("ajouterPartie").addEventListener("click", () => {
    if (mutationEnCours || editionParties.hidden || courante?.historique) return;
    const titre = ajouterSection("", "", true);
    actualiserParties();
    conserverBrouillon();
    masquerApercu();
    titre.focus();
  });
  function reprendreVocabulaire(regrouper) {
    if (mutationEnCours || traductionEnCours || editionParties.hidden || courante?.historique) return;
    const parties = lireParties();
    const lignesParPartie = parties.map(partie => partie.vocabulaire.split(/\r?\n/).filter(ligne => ligne.trim()));
    const lignes = lignesParPartie.flat();
    conserverRepetitions ||= regrouper;
    titres = regrouper ? [] : parties.map(partie => partie.titre);
    atelier.elements.vocabulaire.value = lignes.join("\n");
    atelier.elements.motsParPartie.value = regrouper ? Math.max(1, lignes.length) :
      courante?.motsParPartie ?? Math.max(1, ...lignesParPartie.map(partie => partie.length));
    basculerEdition(false);
    actualiserCommandesImport();
    conserverBrouillon();
    masquerApercu();
    if (regrouper) {
      atelier.querySelector('[type="submit"]').focus();
      message("Vocabulaire regroupé dans le brouillon. Prévisualise la liste avant de l’enregistrer.");
    } else {
      atelier.elements.motsParPartie.focus();
      message("Choisis la taille des sous-listes, puis prévisualise le nouveau découpage.");
    }
  }
  regrouperListe.addEventListener("click", () => reprendreVocabulaire(true));
  document.getElementById("redecouperListe").addEventListener("click", () => reprendreVocabulaire(false));
  choisir?.addEventListener("change", choisirListe);
  visibilite?.addEventListener("click", async () => {
    if (!courante || mutationEnCours || confirmation.open) return;
    const { id, revision, archivee, titre } = courante;
    const selection = chargement;
    if (!archivee && !await confirmerActionAtelier(`Retirer « ${titre} » de l’accueil ?`,
      "Les élèves ne verront plus cette liste. Tu pourras la remettre en ligne.", "Retirer de l’accueil")) return;
    if (selection !== chargement) return;
    verrouillerActions(true);
    masquerApercu();
    try {
      const { liste } = await appeler("/api/atelier/visibilite", { id, revision, archivee: !archivee });
      if (selection === chargement) {
        courante = { ...courante, ...liste };
        afficherActions();
        message(liste.archivee ? `${liste.titre} est retirée de l’accueil.` : `${liste.titre} est de nouveau en ligne.`);
      }
      catalogue();
    } catch (erreur) {
      if (selection === chargement) message(erreur.message);
    } finally {
      verrouillerActions(false);
    }
  });
  supprimer?.addEventListener("click", async () => {
    if (!courante || mutationEnCours || confirmation.open) return;
    const { titre, id, revision } = courante;
    const selection = chargement;
    if (!await confirmerActionAtelier(`Supprimer définitivement « ${titre} » ?`,
      "Les versions du vocabulaire seront effacées du catalogue. Les résultats déjà enregistrés seront conservés.",
      "Supprimer définitivement", true)) return;
    if (selection !== chargement) return;
    verrouillerActions(true);
    masquerApercu();
    try {
      await appeler("/api/atelier/supprimer", { id, revision, confirmee: true });
      choisir.value = "";
      await choisirListe();
      await catalogue();
      message(`« ${titre} » a été supprimée définitivement.`);
    } catch (erreur) {
      message(erreur.message);
    } finally {
      verrouillerActions(false);
    }
  });
  catalogue();
  if (!choisir?.value) restaurerBrouillon();
  actualiserCommandesImport();
  atelier.addEventListener("input", evenement => {
    if (evenement.target === choisir) return;
    conserverBrouillon();
    actualiserCommandesImport();
    masquerApercu();
    message("");
  });
  apercu.addEventListener("input", evenement => {
    if (evenement.target.matches("[data-titre-partie]")) conserverBrouillon();
  });
  atelier.addEventListener("submit", async evenement => {
    evenement.preventDefault();
    if (mutationEnCours || (choisir?.value && !courante)) return;
    if (traductionEnCours) return message("Attends la fin de la traduction avant de prévisualiser.");
    if (!importAllemand.hidden && saisieAllemande.value.trim()) {
      importAllemand.open = true;
      importerAllemand.focus();
      return message("Clique sur « Importer et traduire » pour ajouter le texte allemand au brouillon.");
    }
    const saisie = lireFormulaire();
    publier.disabled = true;
    try {
      const { liste } = await appeler("/api/atelier/apercu", saisie);
      if (JSON.stringify(saisie) !== JSON.stringify(lireFormulaire())) return;
      const avant = titresSaisis();
      if (avant.length) titres = avant;
      aPublier = saisie;
      listeApercue = liste;
      const tailles = taillesDeLaListe(liste);
      const nombreParties = tailles.length;
      const parties = nombreParties > 1 ? ` · ${nombreParties} sous-listes` : "";
      document.getElementById("apercuTitre").textContent = `${liste.titre} · ${liste.mots.length} entrées${parties}`;
      const lignes = [];
      let debut = 0;
      tailles.forEach((nombre, index) => {
        if (nombreParties > 1 || saisie.parties && liste.titresParties?.[index]) {
          const enTete = document.createElement("tr");
          const cellule = enTete.insertCell();
          cellule.colSpan = 2;
          if (saisie.parties) {
            const titre = liste.titresParties?.[index];
            cellule.textContent = titre ? `${nomPartie(index)} · ${titre}` : nomPartie(index);
          } else {
            const label = document.createElement("label");
            label.textContent = `Teil ${index + 1}`;
            const titre = document.createElement("input");
            titre.type = "text";
            titre.maxLength = 100;
            titre.placeholder = "Titre facultatif";
            titre.dataset.titrePartie = "";
            titre.value = titres[index] ?? "";
            label.append(titre);
            cellule.append(label);
          }
          lignes.push(enTete);
        }
        for (const mot of liste.mots.slice(debut, debut + nombre)) {
          const ligne = document.createElement("tr");
          for (const valeur of mot) ligne.insertCell().textContent = valeur;
          lignes.push(ligne);
        }
        debut += nombre;
      });
      document.getElementById("mots").replaceChildren(...lignes);
      apercu.hidden = false;
      publier.disabled = mutationEnCours;
      message(saisie.id ? "Vérifie les deux colonnes avant d’enregistrer les modifications." :
        `Vérifie les deux colonnes avant de publier pour ${liste.niveaux.join(", ")}.`);
    } catch (erreur) {
      message(erreur.message);
    }
  });
  publier.addEventListener("click", async () => {
    if (!aPublier || mutationEnCours) return;
    const saisie = aPublier;
    const brouillonConserve = conserverBrouillon();
    const donneesPubliees = JSON.stringify(lireFormulaire());
    publier.disabled = true;
    verrouillerActions(true);
    const selection = chargement;
    try {
      const titresParties = titresSaisis();
      const { liste } = await appeler("/api/atelier/publier", { ...saisie, titresParties });
      if (selection === chargement) {
        if (donneesPubliees === JSON.stringify(lireFormulaire())) {
          try { localStorage.removeItem(cleBrouillon(saisie.id)); } catch {}
        }
        const reouvrir = choisir && JSON.stringify(saisie) === JSON.stringify(lireFormulaire());
        if (saisie.id || reouvrir) courante = { ...courante, ...liste };
        await catalogue();
        if (reouvrir && choisir.value === liste.id) await choisirListe();
        message(saisie.id ? `Modifications enregistrées pour ${liste.titre}.` :
          `${liste.titre} est disponible${contexte} pour ${liste.niveaux.join(", ")}.`);
      }
    } catch (erreur) {
      if (selection === chargement) {
        message(`${erreur.message}${brouillonConserve ? " Ton brouillon est conservé sur cet appareil." : ""}`);
        publier.disabled = !aPublier;
      }
    } finally {
      verrouillerActions(false);
    }
  });
}
