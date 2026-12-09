function brancherAtelier(appeler, contexte = "") {
  const atelier = document.getElementById("atelier");
  const statut = document.getElementById("statut");
  const message = texte => { statut.textContent = texte; };
  const apercu = document.getElementById("apercu");
  const publier = document.getElementById("publier");
  let aPublier = null;
  function lireFormulaire() {
    const valeurs = new FormData(atelier);
    return { titre: valeurs.get("titre"), niveaux: valeurs.getAll("niveaux"), vocabulaire: valeurs.get("vocabulaire") };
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
      document.getElementById("apercuTitre").textContent = `${liste.titre} · ${liste.mots.length} entrées`;
      const lignes = liste.mots.map(mot => {
        const ligne = document.createElement("tr");
        for (const valeur of mot) ligne.insertCell().textContent = valeur;
        return ligne;
      });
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
      const { liste } = await appeler("/api/atelier/publier", aPublier);
      message(`${liste.titre} est disponible${contexte} pour ${liste.niveaux.join(", ")}.`);
    } catch (erreur) {
      message(erreur.message);
      publier.disabled = false;
    }
  });
}
