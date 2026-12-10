function brancherPaletteAtelier(lire, enregistrer) {
  const formulaire = document.getElementById("reglagePalette");
  const commandes = formulaire.querySelector("fieldset");
  const statut = document.getElementById("statutPalette");
  const champs = couleursPalette.map(({ cle, origine }) => ({
    cle, origine, couleur: document.getElementById(`couleur-${cle}`), code: formulaire.elements[cle],
  }));
  let brouillon = null;

  function montrer(palette) {
    brouillon = normaliserPalette(palette);
    for (const { cle, origine, couleur, code } of champs) {
      couleur.value = code.value = brouillon?.[cle] ?? origine;
    }
    afficherPalette(brouillon);
  }

  function previsualiser() {
    if (champs.some(({ code }) => !code.validity.valid)) return;
    brouillon = normaliserPalette(Object.fromEntries(champs.map(({ cle, code }) =>
      [cle, code.value.startsWith("#") ? code.value : `#${code.value}`])));
    afficherPalette(brouillon);
    statut.textContent = "Aperçu. Enregistre la palette pour l’appliquer aux élèves.";
  }

  for (const { couleur, code } of champs) {
    couleur.addEventListener("input", () => {
      code.value = couleur.value;
      previsualiser();
    });
    code.addEventListener("input", () => {
      if (code.validity.valid) couleur.value = code.value.startsWith("#") ? code.value : `#${code.value}`;
      previsualiser();
    });
  }
  document.getElementById("paletteOrigine").addEventListener("click", () => {
    montrer(null);
    statut.textContent = "Couleurs d’origine prévisualisées. Enregistre pour les rétablir.";
  });
  formulaire.addEventListener("submit", async evenement => {
    evenement.preventDefault();
    if (commandes.disabled) return;
    commandes.disabled = true;
    try {
      montrer(await enregistrer(brouillon));
      statut.textContent = brouillon ? "Palette enregistrée." : "Couleurs d’origine rétablies.";
    } catch (erreur) {
      statut.textContent = erreur.message || "Impossible d’enregistrer la palette. Réessaie.";
    } finally {
      commandes.disabled = false;
    }
  });
  lire().then(palette => {
    montrer(palette);
    commandes.disabled = false;
  }).catch(() => { statut.textContent = "Palette indisponible. Recharge l’atelier pour réessayer."; });
}
