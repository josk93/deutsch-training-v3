function brancherAtelier(appeler, contexte = "") {
  const atelier = document.getElementById("atelier");
  const statut = document.getElementById("statut");
  const message = texte => { statut.textContent = texte; };
  const apercu = document.getElementById("apercu");
  const publier = document.getElementById("publier");
  const choisir = document.getElementById("listeAModifier");
  const visibilite = document.getElementById("changerVisibilite");
  const supprimer = document.getElementById("supprimerListe");
  const confirmation = document.getElementById("confirmationListe");
  const validerConfirmation = document.getElementById("validerConfirmation");
  const edition = document.getElementById("editionListe");
  const editionImportee = document.getElementById("editionImportee");
  const classesListe = document.getElementById("classesListe");
  const partiesHistoriques = document.getElementById("partiesHistoriques");
  const libellePublication = publier.textContent;
  let aPublier = null;
  let courante = null;
  let chargement = 0;
  let mutationEnCours = false;
  let titres = [];

  const titresSaisis = () => Array.from(apercu.querySelectorAll("[data-titre-partie]"), champ => champ.value);
  function lireFormulaire() {
    const valeurs = new FormData(atelier);
    if (courante?.historique) {
      const parties = Array.from(partiesHistoriques.querySelectorAll("details"), section => ({
        titre: section.querySelector("input").value,
        vocabulaire: section.querySelector("textarea").value,
      }));
      return { titre: valeurs.get("titre"), id: courante.id, revision: courante.revision, parties };
    }
    return {
      titre: valeurs.get("titre"),
      niveaux: valeurs.getAll("niveaux"),
      vocabulaire: valeurs.get("vocabulaire"),
      motsParPartie: valeurs.get("motsParPartie"),
      ...(courante ? { id: courante.id, revision: courante.revision } : {}),
    };
  }
  function masquerApercu() {
    apercu.hidden = true;
    publier.disabled = true;
    aPublier = null;
  }
  function afficherActions() {
    if (!visibilite) return;
    visibilite.hidden = !courante;
    supprimer.hidden = !courante;
    visibilite.textContent = courante?.archivee ? "Remettre en ligne" : "Retirer de l’accueil";
  }
  function verrouillerActions(verrouillees) {
    mutationEnCours = verrouillees;
    for (const commande of [choisir, visibilite, supprimer]) {
      if (commande) commande.disabled = verrouillees;
    }
  }
  document.getElementById("annulerConfirmation")?.addEventListener("click", () => confirmation.close());
  validerConfirmation?.addEventListener("click", () => confirmation.close("confirmee"));
  function confirmerAction(titre, description, libelle, danger = false) {
    document.getElementById("titreConfirmation").textContent = titre;
    document.getElementById("texteConfirmation").textContent = description;
    validerConfirmation.textContent = libelle;
    validerConfirmation.classList.toggle("danger", danger);
    confirmation.returnValue = "";
    confirmation.showModal();
    return new Promise(resoudre => {
      confirmation.addEventListener("close", () => resoudre(confirmation.returnValue === "confirmee"), { once: true });
    });
  }
  async function catalogue() {
    if (!choisir) return;
    try {
      const { listes } = await appeler("/api/atelier/catalogue");
      const selection = choisir.value;
      choisir.replaceChildren(new Option("Nouvelle liste", ""), ...listes.map(liste =>
        new Option(`${liste.titre} · ${liste.niveaux.join(", ")}${liste.archivee ? " · Retirée" : ""}`, liste.id)));
      choisir.value = courante?.id ?? selection;
      document.getElementById("catalogueVide").hidden = listes.some(liste => !liste.historique);
    } catch (erreur) {
      message(erreur.message);
    }
  }
  function afficherEditionHistorique(liste) {
    let position = 0;
    liste.tailles.forEach((taille, index) => {
      const nom = `${liste.id === "Basisvokabeln" ? "Semaine" : "Teil"} ${index + 1}`;
      const section = document.createElement("details");
      section.open = index === 0;
      const resume = document.createElement("summary");
      resume.textContent = `${nom} · ${liste.titresParties[index]}`;
      const titre = document.createElement("input");
      titre.type = "text";
      titre.maxLength = 100;
      titre.setAttribute("aria-label", `Titre de ${nom}`);
      titre.value = liste.titresParties[index];
      const mots = document.createElement("textarea");
      mots.setAttribute("aria-label", `Vocabulaire de ${nom}`);
      mots.spellcheck = false;
      mots.value = liste.mots.slice(position, position + taille).map(mot => mot.join("\t")).join("\n");
      position += taille;
      section.append(resume, titre, mots);
      partiesHistoriques.append(section);
    });
  }
  function basculerEdition(historique) {
    classesListe.disabled = historique;
    editionImportee.hidden = historique;
    editionImportee.querySelectorAll("input, textarea").forEach(champ => { champ.disabled = historique; });
    partiesHistoriques.hidden = !historique;
  }
  async function choisirListe() {
    const id = choisir.value;
    const requete = ++chargement;
    courante = null;
    afficherActions();
    titres = [];
    document.getElementById("mots").replaceChildren();
    masquerApercu();
    atelier.reset();
    basculerEdition(false);
    partiesHistoriques.replaceChildren();
    choisir.value = id;
    edition.hidden = Boolean(id);
    publier.textContent = id ? "Enregistrer les modifications" : libellePublication;
    const previsualiser = atelier.querySelector('[type="submit"]');
    previsualiser.disabled = Boolean(id);
    message(id ? "Chargement de la liste…" : "");
    if (!id) return;
    try {
      const { liste } = await appeler("/api/atelier/charger", id);
      if (requete !== chargement) return;
      courante = liste;
      afficherActions();
      titres = liste.titresParties ?? [];
      atelier.elements.titre.value = liste.titre;
      atelier.querySelectorAll('[name="niveaux"]').forEach(champ => { champ.checked = liste.niveaux.includes(champ.value); });
      if (liste.historique) {
        basculerEdition(true);
        afficherEditionHistorique(liste);
      } else {
        atelier.elements.vocabulaire.value = liste.mots.map(mot => mot.join("\t")).join("\n");
        const motsParPartie = atelier.elements.motsParPartie;
        motsParPartie.value = liste.motsParPartie ?? Math.max(Number(motsParPartie.defaultValue), liste.mots.length);
      }
      edition.hidden = false;
      previsualiser.disabled = false;
      message("");
    } catch (erreur) {
      if (requete === chargement) message(erreur.message);
    }
  }
  choisir?.addEventListener("change", choisirListe);
  visibilite?.addEventListener("click", async () => {
    if (!courante || mutationEnCours || confirmation.open) return;
    const { id, revision, archivee, titre } = courante;
    const selection = chargement;
    if (!archivee && !await confirmerAction(`Retirer « ${titre} » de l’accueil ?`,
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
    if (!await confirmerAction(`Supprimer définitivement « ${titre} » ?`,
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
  atelier.addEventListener("input", evenement => {
    if (evenement.target === choisir) return;
    masquerApercu();
    message("");
  });
  atelier.addEventListener("submit", async evenement => {
    evenement.preventDefault();
    if (mutationEnCours || (choisir?.value && !courante)) return;
    const saisie = lireFormulaire();
    publier.disabled = true;
    try {
      const { liste } = await appeler("/api/atelier/apercu", saisie);
      if (JSON.stringify(saisie) !== JSON.stringify(lireFormulaire())) return;
      const avant = titresSaisis();
      if (avant.length) titres = avant;
      aPublier = saisie;
      const taille = liste.motsParPartie ?? liste.mots.length;
      const tailles = liste.tailles ?? Array.from({ length: Math.ceil(liste.mots.length / taille) },
        (_, index) => Math.min(taille, liste.mots.length - index * taille));
      const nombreParties = tailles.length;
      const parties = nombreParties > 1 ? ` · ${nombreParties} sous-listes` : "";
      document.getElementById("apercuTitre").textContent = `${liste.titre} · ${liste.mots.length} entrées${parties}`;
      const lignes = [];
      let debut = 0;
      tailles.forEach((nombre, index) => {
        if (nombreParties > 1) {
          const enTete = document.createElement("tr");
          const cellule = enTete.insertCell();
          cellule.colSpan = 2;
          if (saisie.parties) {
            cellule.textContent = liste.titresParties[index];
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
    publier.disabled = true;
    verrouillerActions(true);
    const selection = chargement;
    try {
      const titresParties = titresSaisis();
      const { liste } = await appeler("/api/atelier/publier", { ...saisie, titresParties });
      if (selection === chargement) {
        if (saisie.id) courante = { ...courante, ...liste };
        message(saisie.id ? `Modifications enregistrées pour ${liste.titre}.` :
          `${liste.titre} est disponible${contexte} pour ${liste.niveaux.join(", ")}.`);
      }
      catalogue();
    } catch (erreur) {
      if (selection === chargement) {
        message(erreur.message);
        publier.disabled = !aPublier;
      }
    } finally {
      verrouillerActions(false);
    }
  });
}
