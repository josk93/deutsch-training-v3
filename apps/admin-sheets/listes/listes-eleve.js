let dtChargementListes = 0;

async function dtChargerPaletteEleve() {
  try {
    const resultat = await dtApi("dtPalette");
    if (resultat.ok) afficherPalette(resultat.palette);
  } catch {
    // L’accueil reste utilisable avec les couleurs d’origine.
  }
}

function dtViderListesImportees() {
  for (const bouton of document.querySelectorAll("#boutonsListes > button:not(#veganesButton)")) bouton.remove();
}

function dtMasquerListes() {
  dtChargementListes++;
  document.getElementById("listesPubliees").hidden = true;
  dtViderListesImportees();
}

function dtConfigurerModuleHistorique(bouton, module) {
  bouton.hidden = !module.visible;
  colorerElement(bouton, module.couleur);
  bouton.querySelector("h2").textContent = module.titre;
  const detail = bouton.querySelector("[data-module-detail]");
  detail.dataset.origine ??= detail.textContent;
  detail.textContent = module.mots == null ? detail.dataset.origine : `${module.mots} mots · ${module.parties} parties`;
  bouton.onclick = () => lancerModule(module.modifie ? `liste:${module.id}` : module.id);
}

async function dtAfficherListes(sessionCourante, niveau, conserver = false) {
  if (!conserver) dtMasquerListes();
  if (!sessionCourante) return;
  const requete = ++dtChargementListes;
  const basis = document.getElementById("moduleButton");
  const veganes = document.getElementById("veganesButton");
  const afficheBasis = niveau !== "prepa";
  if (!conserver || !afficheBasis) basis.hidden = true;
  if (!conserver) veganes.hidden = true;
  const modules = [
    { id: "Basisvokabeln", titre: "Basisvokabeln", visible: afficheBasis },
    { id: "VeganesLeben", titre: "Veganes Leben", visible: niveau === "seconde" },
  ];
  const section = document.getElementById("listesPubliees");
  try {
    const resultat = await dtApi("dtCatalogueListes", { session: sessionCourante });
    if (session !== sessionCourante || requete !== dtChargementListes) return;
    if (!resultat.ok && conserver) return;
    const historiques = resultat.ok ? resultat.historiques ?? modules : modules;
    if (afficheBasis) dtConfigurerModuleHistorique(basis, historiques.find(module => module.id === "Basisvokabeln") ?? modules[0]);
    dtConfigurerModuleHistorique(veganes, historiques.find(module => module.id === "VeganesLeben") ?? modules[1]);
    section.hidden = veganes.hidden && (!resultat.ok || !resultat.listes.length);
    if (!resultat.ok) return;
    const boutons = resultat.listes.map(liste => {
      const bouton = document.createElement("button");
      bouton.type = "button";
      bouton.className = "module";
      colorerElement(bouton, liste.couleur);
      const titre = document.createElement("strong");
      titre.textContent = liste.titre;
      bouton.append(titre);
      if (liste.parties > 1) {
        const resume = document.createElement("span");
        resume.textContent = `${liste.parties} sous-listes`;
        bouton.append(resume);
      }
      bouton.addEventListener("click", () => lancerModule(`liste:${liste.id}`));
      return bouton;
    });
    dtViderListesImportees();
    document.getElementById("boutonsListes").append(...boutons);
  } catch {
    if (!conserver && session === sessionCourante && requete === dtChargementListes) {
      dtConfigurerModuleHistorique(basis, modules[0]);
      dtConfigurerModuleHistorique(veganes, modules[1]);
      section.hidden = veganes.hidden;
    }
  }
}

function dtPontPourListe(pont, id, versionMots) {
  const identifiant = JSON.stringify(id).replaceAll("<", "\\u003c");
  const liste = `liste:${identifiant}, versionMots:${Number.isSafeInteger(versionMots) ? versionMots : 1}`;
  return pont.replace(/'(?:saveActivity|saveVeganesActivity)',\s*\{session, activity\}/g,
    `'dtEnregistrerListe', {session, activite:activity, ${liste}}`)
    .replace(/'(?:getProgress|getVeganesProgress)',\s*\{session\}/g, `'dtProgressionListe', {session, ${liste}}`);
}
