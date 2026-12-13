function brancherOrganisationAccueil(lire, enregistrer) {
  const section = document.getElementById("organiserAccueil");
  if (!section) return;
  const statut = document.getElementById("statutOrganisation");
  const creer = document.getElementById("creerModule");
  const creerSousModule = document.getElementById("creerSousModule");
  const renommer = document.getElementById("renommerModule");
  const deplacerModule = document.getElementById("deplacerModule");
  const deplacerListe = document.getElementById("deplacerListe");
  const supprimerModule = document.getElementById("supprimerModule");
  const moduleARenommer = renommer.elements.id;
  const moduleADeplacer = deplacerModule.elements.id;
  const listeADeplacer = deplacerListe.elements.id;
  const destinationListe = deplacerListe.elements.module;
  let listes = [];
  let modules = new Map();
  let chemins = [];
  let occupe = false;

  function choisirDestinationListe() {
    destinationListe.value = listes.find(liste => liste.id === listeADeplacer.value)?.module ?? "";
  }
  function choisirDestinationModule() {
    const id = moduleADeplacer.value;
    const destination = deplacerModule.elements.parent;
    remplir(destination, [new Option("Accueil", ""), ...optionsModules(chemin => !chemin.ascendance.has(id))]);
    destination.value = modules.get(id)?.parent ?? "";
  }
  function choisirNom() {
    renommer.elements.titre.value = modules.get(moduleARenommer.value)?.titre ?? "";
  }
  function optionsModules(autorise = () => true) {
    return chemins.filter(autorise).map(({ id, libelle }) => new Option(libelle, id));
  }
  function remplir(select, options) {
    const selection = select.value;
    select.replaceChildren(...options);
    if ([...select.options].some(option => option.value === selection)) select.value = selection;
  }
  function afficher(organisation) {
    listes = organisation.listes;
    modules = new Map(organisation.modules.map(module => [module.id, module]));
    chemins = organisation.modules.map(module => {
      const ascendance = new Set();
      const titres = [];
      for (let groupe = module; groupe && !ascendance.has(groupe.id); groupe = modules.get(groupe.parent)) {
        ascendance.add(groupe.id);
        titres.push(groupe.titre);
      }
      return { id: module.id, libelle: titres.reverse().join(" › "), ascendance };
    }).sort((a, b) => a.libelle.localeCompare(b.libelle, "fr"));
    remplir(creerSousModule.elements.parent,
      [new Option(modules.size ? "Choisis le module parent" : "Crée d’abord un module à l’accueil", ""), ...optionsModules()]);
    remplir(moduleARenommer, optionsModules());
    remplir(moduleADeplacer, optionsModules());
    remplir(supprimerModule.elements.id, optionsModules());
    remplir(destinationListe, [new Option("Accueil · hors module", ""), ...optionsModules()]);
    remplir(listeADeplacer, listes.map(({ titre, id, niveaux, archivee }) =>
      new Option(`${titre} · ${niveaux.join(", ")}${archivee ? " · Retirée" : ""}`, id)));
    choisirDestinationListe();
    choisirDestinationModule();
    choisirNom();
    renommer.hidden = !modules.size;
    deplacerModule.hidden = modules.size < 2;
    deplacerListe.hidden = !listes.length || !modules.size;
    supprimerModule.hidden = !modules.size;
  }
  async function executer(operation, message) {
    if (occupe) return;
    occupe = true;
    const boutons = [...section.querySelectorAll('button[type="submit"]')];
    boutons.forEach(bouton => { bouton.disabled = true; });
    if (message) statut.textContent = "";
    try {
      afficher(await operation());
      if (message) statut.textContent = message;
    } catch (erreur) {
      statut.textContent = erreur.message || "Impossible d’organiser l’accueil.";
    } finally {
      occupe = false;
      boutons.forEach(bouton => { bouton.disabled = false; });
    }
  }
  const cleOuverture = "dt-organisation-accueil:" + location.pathname;
  section.addEventListener("toggle", () => {
    try { localStorage.setItem(cleOuverture, section.open ? "ouverte" : "fermee"); } catch {}
    if (section.open) executer(lire, "");
  });
  try { section.open ||= localStorage.getItem(cleOuverture) === "ouverte"; } catch {}
  if (section.open) executer(lire, "");
  document.addEventListener("dt:catalogue-atelier", () => { if (section.open) executer(lire, ""); });
  moduleARenommer.addEventListener("change", choisirNom);
  moduleADeplacer.addEventListener("change", choisirDestinationModule);
  listeADeplacer.addEventListener("change", choisirDestinationListe);
  supprimerModule.addEventListener("submit", async evenement => {
    evenement.preventDefault();
    const cible = modules.get(supprimerModule.elements.id.value);
    if (!cible || occupe) return;
    const parent = cible.parent ?? "";
    const destination = modules.get(parent);
    const lieu = destination ? `dans « ${destination.titre} »` : "à l’accueil";
    if (!await confirmerActionAtelier(`Supprimer « ${cible.titre} » ?`,
      `Ses listes et ses sous-modules seront déplacés ${lieu}. Les résultats des élèves sont conservés.`,
      "Confirmer la suppression", true)) return;
    executer(() => enregistrer({ action: "supprimerModule", id: cible.id, parent, confirmee: true }), "Module supprimé.");
  });
  for (const [formulaire, action, message] of [
    [creer, "creer", "Module créé."],
    [creerSousModule, "creer", ""],
    [renommer, "renommer", "Module renommé."],
    [deplacerModule, "deplacerModule", "Module déplacé."],
    [deplacerListe, "deplacer", "Liste déplacée."],
  ]) {
    formulaire.addEventListener("submit", evenement => {
      evenement.preventDefault();
      const saisie = Object.fromEntries(new FormData(formulaire));
      const sousModule = formulaire === creerSousModule;
      if (sousModule && !modules.has(saisie.parent)) {
        statut.textContent = "Choisis le module parent du sous-module.";
        return;
      }
      const confirmation = sousModule
        ? `Le sous-module « ${creerSousModule.elements.parent.selectedOptions[0].textContent} › ${saisie.titre.trim()} » a été créé. Tu peux y déplacer une liste.`
        : message;
      executer(async () => {
        const resultat = await enregistrer({ action, ...saisie });
        if (action === "creer") formulaire.elements.titre.value = "";
        return resultat;
      }, confirmation);
    });
  }
}
