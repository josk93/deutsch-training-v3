function brancherPaletteAtelier(lire, enregistrer) {
  const formulaire = document.getElementById("reglagePalette");
  const commandes = formulaire.querySelector("fieldset");
  const statut = document.getElementById("statutPalette");
  const cible = document.getElementById("ciblePalette");
  const optionsListes = document.getElementById("listesPalette");
  const selecteur = document.getElementById("teintePalette");
  const code = document.getElementById("codePalette");
  const apercu = document.getElementById("apercuCouleur");
  const ajouter = document.getElementById("ajouterNuance");
  const retirer = document.getElementById("retirerNuance");
  const defaut = document.getElementById("defautCouleur");
  const origine = document.getElementById("nuancierOrigine");
  const personnel = document.getElementById("nuancierPersonnel");
  const parDefaut = Object.fromEntries(couleursPalette.map(({ cle, origine }) => [cle, origine]));
  const familles = Object.fromEntries(activitesPalette.map(({ cle, famille }) => [cle, famille]));
  const couleursListes = new Map();
  let listes = new Map();
  let brouillon = normaliserApparence();
  let couleurLibre = "#76944c";

  function couleurCible() {
    const [groupe, cle] = cible.value.split(":");
    const generale = brouillon.palette ?? parDefaut;
    switch (groupe) {
      case "application": return generale[cle];
      case "activite": return brouillon.activites[cle] ?? generale[familles[cle]];
      case "liste": return (couleursListes.has(cle) ? couleursListes.get(cle) : listes.get(cle)?.couleur) ?? generale.listes;
      default: return couleurLibre;
    }
  }

  function montrerTeinte(couleur) {
    apercu.textContent = cible.value === "libre" ? couleur : cible.selectedOptions[0].textContent;
    colorerElement(apercu, couleur);
    for (const bouton of formulaire.querySelectorAll("button[data-nuance]")) {
      bouton.setAttribute("aria-pressed", String(bouton.dataset.nuance === couleur));
    }
    retirer.hidden = !brouillon.nuancier.includes(couleur);
    retirer.disabled = false;
    ajouter.disabled = nuancierOrigine.includes(couleur) || !retirer.hidden;
    defaut.hidden = cible.value === "libre";
  }

  function chargerCible() {
    const couleur = couleurCible();
    selecteur.value = code.value = couleur;
    montrerTeinte(couleur);
  }

  function memoriserCouleur(couleur) {
    const [groupe, cle] = cible.value.split(":");
    switch (groupe) {
      case "application": {
        const palette = { ...(brouillon.palette ?? parDefaut), [cle]: couleur ?? parDefaut[cle] };
        brouillon.palette = Object.keys(parDefaut).every(nom => palette[nom] === parDefaut[nom]) ? null : palette;
        break;
      }
      case "activite":
        if (couleur) brouillon.activites[cle] = couleur;
        else delete brouillon.activites[cle];
        break;
      case "liste":
        if ((listes.get(cle).couleur ?? null) === couleur) couleursListes.delete(cle);
        else couleursListes.set(cle, couleur);
        break;
      default:
        couleurLibre = couleur;
        return;
    }
    afficherPalette(brouillon.palette, brouillon.activites);
    statut.textContent = "Aperçu. Enregistre pour appliquer tes changements aux élèves.";
  }

  function remplirNuancier(groupe, teintes) {
    groupe.replaceChildren(...teintes.map(couleur => {
      const bouton = document.createElement("button");
      bouton.type = "button";
      bouton.dataset.nuance = couleur;
      bouton.textContent = couleur.toUpperCase();
      colorerElement(bouton, couleur);
      bouton.addEventListener("click", () => {
        memoriserCouleur(couleur);
        chargerCible();
      });
      return bouton;
    }));
  }

  function afficherTeintesAjoutees() {
    remplirNuancier(personnel, brouillon.nuancier);
    personnel.hidden = document.getElementById("titreTeintesPersonnelles").hidden = !brouillon.nuancier.length;
  }

  document.addEventListener("dt:catalogue-atelier", ({ detail }) => {
    const avant = cible.value;
    listes = new Map(detail.map(liste => [liste.id, liste]));
    for (const id of couleursListes.keys()) {
      if (!listes.has(id)) couleursListes.delete(id);
    }
    optionsListes.replaceChildren(...detail.map(({ id, titre, niveaux, archivee }) =>
      new Option(`${titre} · ${niveaux.join(", ")}${archivee ? " · Retirée" : ""}`, `liste:${id}`)));
    if (avant.startsWith("liste:")) {
      cible.value = listes.has(avant.slice(6)) ? avant : "application:fond";
      chargerCible();
    }
  });
  cible.value = "application:fond";
  cible.addEventListener("change", chargerCible);
  selecteur.addEventListener("input", () => {
    code.value = selecteur.value;
    memoriserCouleur(selecteur.value);
    montrerTeinte(selecteur.value);
  });
  code.addEventListener("input", () => {
    if (!code.validity.valid) {
      ajouter.disabled = true;
      retirer.disabled = true;
      return;
    }
    const couleur = normaliserCouleur(code.value.startsWith("#") ? code.value : `#${code.value}`);
    selecteur.value = couleur;
    memoriserCouleur(couleur);
    montrerTeinte(couleur);
  });
  ajouter.addEventListener("click", () => {
    brouillon.nuancier.push(selecteur.value);
    afficherTeintesAjoutees();
    montrerTeinte(selecteur.value);
    statut.textContent = "Teinte ajoutée. Enregistre pour la retrouver à la prochaine ouverture.";
  });
  retirer.addEventListener("click", () => {
    brouillon.nuancier = brouillon.nuancier.filter(couleur => couleur !== selecteur.value);
    afficherTeintesAjoutees();
    montrerTeinte(selecteur.value);
    statut.textContent = "Teinte retirée du nuancier. Enregistre pour conserver le changement.";
  });
  defaut.addEventListener("click", () => {
    memoriserCouleur(null);
    chargerCible();
  });
  document.getElementById("paletteOrigine").addEventListener("click", () => {
    brouillon.palette = null;
    brouillon.activites = {};
    afficherPalette(null);
    chargerCible();
    statut.textContent = "Couleurs générales et des activités rétablies dans l’aperçu. Enregistre pour les appliquer.";
  });
  formulaire.addEventListener("submit", async evenement => {
    evenement.preventDefault();
    if (commandes.disabled) return;
    commandes.disabled = true;
    const changements = Object.fromEntries(couleursListes);
    try {
      brouillon = normaliserApparence(await enregistrer({ ...brouillon, listes: changements }));
      for (const [id, couleur] of Object.entries(changements)) {
        if (listes.has(id)) listes.get(id).couleur = couleur;
      }
      couleursListes.clear();
      afficherTeintesAjoutees();
      afficherPalette(brouillon.palette, brouillon.activites);
      chargerCible();
      statut.textContent = "Palette enregistrée.";
    } catch (erreur) {
      statut.textContent = erreur.message || "Impossible d’enregistrer la palette. Réessaie.";
    } finally {
      commandes.disabled = false;
    }
  });
  lire().then(apparence => {
    brouillon = normaliserApparence(apparence);
    remplirNuancier(origine, nuancierOrigine);
    afficherTeintesAjoutees();
    afficherPalette(brouillon.palette, brouillon.activites);
    chargerCible();
    commandes.disabled = false;
  }).catch(() => { statut.textContent = "Palette indisponible. Recharge l’atelier pour réessayer."; });
}
