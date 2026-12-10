function brancherOrganisationAccueil(lire, enregistrer) {
  const section = document.getElementById("organiserAccueil");
  if (!section) return;
  const statut = document.getElementById("statutOrganisation");
  const creer = document.getElementById("creerModule");
  const renommer = document.getElementById("renommerModule");
  const deplacer = document.getElementById("deplacerListe");
  const moduleARenommer = renommer.elements.id;
  const listeADeplacer = deplacer.elements.id;
  const destination = deplacer.elements.module;
  let listes = [];
  let modules = [];
  let occupe = false;

  function choisirDestination() {
    destination.value = listes.find(liste => liste.id === listeADeplacer.value)?.module ?? "";
  }
  function choisirNom() {
    renommer.elements.titre.value = modules.find(module => module.id === moduleARenommer.value)?.titre ?? "";
  }
  function remplir(select, options) {
    const selection = select.value;
    select.replaceChildren(...options);
    if ([...select.options].some(option => option.value === selection)) select.value = selection;
  }
  function afficher(organisation) {
    ({ listes, modules } = organisation);
    const options = () => modules.map(({ titre, id }) => new Option(titre, id));
    remplir(moduleARenommer, options());
    remplir(destination, [new Option("Accueil · hors module", ""), ...options()]);
    remplir(listeADeplacer, listes.map(({ titre, id, niveaux, archivee }) =>
      new Option(`${titre} · ${niveaux.join(", ")}${archivee ? " · Retirée" : ""}`, id)));
    choisirDestination();
    choisirNom();
    renommer.hidden = !modules.length;
    deplacer.hidden = !listes.length || !modules.length;
  }
  async function executer(operation, message) {
    if (occupe) return;
    occupe = true;
    const boutons = [...section.querySelectorAll('button[type="submit"]')];
    boutons.forEach(bouton => { bouton.disabled = true; });
    statut.textContent = "";
    try {
      afficher(await operation());
      statut.textContent = message;
    } catch (erreur) {
      statut.textContent = erreur.message || "Impossible d’organiser l’accueil.";
    } finally {
      occupe = false;
      boutons.forEach(bouton => { bouton.disabled = false; });
    }
  }
  section.addEventListener("toggle", () => { if (section.open) executer(lire, ""); });
  document.addEventListener("dt:catalogue-atelier", () => { if (section.open) executer(lire, ""); });
  moduleARenommer.addEventListener("change", choisirNom);
  listeADeplacer.addEventListener("change", choisirDestination);
  for (const [formulaire, action, message] of [
    [creer, "creer", "Module créé."],
    [renommer, "renommer", "Module renommé."],
    [deplacer, "deplacer", "Liste déplacée."],
  ]) {
    formulaire.addEventListener("submit", evenement => {
      evenement.preventDefault();
      const saisie = Object.fromEntries(new FormData(formulaire));
      executer(async () => {
        const resultat = await enregistrer({ action, ...saisie });
        if (formulaire === creer) formulaire.reset();
        return resultat;
      }, message);
    });
  }
}
