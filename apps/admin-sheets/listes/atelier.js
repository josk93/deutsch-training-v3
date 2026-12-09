function brancherAtelier(appeler, contexte = "") {
  const atelier = document.getElementById("atelier");
  const statut = document.getElementById("statut");
  const message = texte => { statut.textContent = texte; };
  const apercu = document.getElementById("apercu");
  const publier = document.getElementById("publier");
  const choisir = document.getElementById("listeAModifier");
  const visibilite = document.getElementById("changerVisibilite");
  const supprimer = document.getElementById("supprimerListe");
  const edition = document.getElementById("editionListe");
  const libellePublication = publier.textContent;
  let aPublier = null;
  let courante = null;
  let chargement = 0;
  let mutationEnCours = false;
  let titres = [];

  const titresSaisis = () => Array.from(apercu.querySelectorAll("[data-titre-partie]"), champ => champ.value);
  function lireFormulaire() {
    const valeurs = new FormData(atelier);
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
  function afficherModule(liste) {
    document.getElementById("apercuTitre").textContent = `${liste.titre} · ${liste.mots.length} entrées`;
    const tableau = document.getElementById("mots");
    let position = 0;
    liste.tailles.forEach((taille, index) => {
      const cellule = tableau.insertRow().insertCell();
      cellule.colSpan = 2;
      const titre = document.createElement("strong");
      titre.textContent = liste.titresParties[index];
      cellule.append(titre);
      for (const mot of liste.mots.slice(position, position + taille)) {
        const ligne = tableau.insertRow();
        for (const valeur of mot) ligne.insertCell().textContent = valeur;
      }
      position += taille;
    });
    apercu.hidden = false;
    message("Module historique en consultation.");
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
      if (liste.historique) {
        afficherModule(liste);
        return;
      }
      courante = liste;
      afficherActions();
      titres = liste.titresParties ?? [];
      atelier.elements.titre.value = liste.titre;
      atelier.elements.vocabulaire.value = liste.mots.map(mot => mot.join("\t")).join("\n");
      const motsParPartie = atelier.elements.motsParPartie;
      motsParPartie.value = liste.motsParPartie ?? Math.max(Number(motsParPartie.defaultValue), liste.mots.length);
      atelier.querySelectorAll('[name="niveaux"]').forEach(champ => { champ.checked = liste.niveaux.includes(champ.value); });
      edition.hidden = false;
      previsualiser.disabled = false;
      message("");
    } catch (erreur) {
      if (requete === chargement) message(erreur.message);
    }
  }
  choisir?.addEventListener("change", choisirListe);
  visibilite?.addEventListener("click", async () => {
    if (!courante) return;
    const { id, revision, archivee } = courante;
    const selection = chargement;
    if (!archivee && !window.confirm(`Retirer « ${courante.titre} » de l’accueil des élèves ?`)) return;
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
    if (!courante) return;
    const { titre, id, revision } = courante;
    if (!window.confirm(`Supprimer définitivement « ${titre} » et toutes les versions de son vocabulaire ? Les résultats déjà enregistrés seront conservés.`)) return;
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
      const nombreParties = Math.ceil(liste.mots.length / taille);
      const parties = nombreParties > 1 ? ` · ${nombreParties} sous-listes` : "";
      document.getElementById("apercuTitre").textContent = `${liste.titre} · ${liste.mots.length} entrées${parties}`;
      const lignes = [];
      for (const [index, mot] of liste.mots.entries()) {
        if (nombreParties > 1 && index % taille === 0) {
          const nom = `Teil ${index / taille + 1}`;
          const enTete = document.createElement("tr");
          const cellule = enTete.insertCell();
          cellule.colSpan = 2;
          const label = document.createElement("label");
          label.textContent = nom;
          const titre = document.createElement("input");
          titre.type = "text";
          titre.maxLength = 100;
          titre.placeholder = "Titre facultatif";
          titre.dataset.titrePartie = "";
          titre.value = titres[index / taille] ?? "";
          label.append(titre);
          cellule.append(label);
          lignes.push(enTete);
        }
        const ligne = document.createElement("tr");
        for (const valeur of mot) ligne.insertCell().textContent = valeur;
        lignes.push(ligne);
      }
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
