function brancherAtelier(appeler, contexte = "") {
  const atelier = document.getElementById("atelier");
  const statut = document.getElementById("statut");
  const message = texte => { statut.textContent = texte; };
  const apercu = document.getElementById("apercu");
  const publier = document.getElementById("publier");
  let aPublier = null;
  function lireFormulaire() {
    const valeurs = new FormData(atelier);
    return {
      titre: valeurs.get("titre"),
      niveaux: valeurs.getAll("niveaux"),
      vocabulaire: valeurs.get("vocabulaire"),
      motsParPartie: valeurs.get("motsParPartie"),
    };
  }
  atelier.addEventListener("input", () => {
    apercu.hidden = true;
    publier.disabled = true;
    aPublier = null;
    message("");
  });
  atelier.addEventListener("submit", async evenement => {
    evenement.preventDefault();
    const saisie = lireFormulaire();
    publier.disabled = true;
    try {
      const { liste } = await appeler("/api/atelier/apercu", saisie);
      if (JSON.stringify(saisie) !== JSON.stringify(lireFormulaire())) return;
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
      publier.disabled = false;
      message(`Vérifie les deux colonnes avant de publier pour ${liste.niveaux.join(", ")}.`);
    } catch (erreur) {
      message(erreur.message);
    }
  });
  publier.addEventListener("click", async () => {
    if (!aPublier) return;
    publier.disabled = true;
    try {
      const titresParties = Array.from(apercu.querySelectorAll("[data-titre-partie]"), champ => champ.value);
      const { liste } = await appeler("/api/atelier/publier", { ...aPublier, titresParties });
      message(`${liste.titre} est disponible${contexte} pour ${liste.niveaux.join(", ")}.`);
    } catch (erreur) {
      message(erreur.message);
      publier.disabled = false;
    }
  });
}
