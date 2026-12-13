let dtChargementListes = 0;
let dtCatalogue = { modules: [], listes: [] };
let dtGroupeOuvert = "";
let dtModuleCourant = null;
const dtModulesCharges = new Map();
const dtCleIdentite = "dt-identite-memorisee";
const dtCleJeton = "dt-retour-session";

async function dtChargerPaletteEleve() {
  try {
    const resultat = await dtApi("dtPalette");
    if (resultat.ok) afficherPalette(resultat.palette);
  } catch {
    // L’accueil reste utilisable avec les couleurs d’origine.
  }
}

function dtPrefillConnexion() {
  try {
    const identite = JSON.parse(localStorage.getItem(dtCleIdentite));
    if (!identite) return;
    el("prenom").value = identite.prenom;
    el("classe").value = identite.classe;
    el("memoireConnexion").checked = true;
  } catch {}
}

function dtLireJetonConnexion() {
  try {
    return sessionStorage.getItem(dtCleJeton) || localStorage.getItem(dtCleJeton);
  } catch {
    return null;
  }
}

function dtEffacerJetonConnexion() {
  try { sessionStorage.removeItem(dtCleJeton); } catch {}
  try { localStorage.removeItem(dtCleJeton); } catch {}
}

function dtMemoriserConnexion(resultat) {
  try { sessionStorage.setItem(dtCleJeton, resultat.session); } catch {}
  const prenom = el("prenom").value.trim();
  const classe = el("classe").value;
  if (!el("memoireConnexion").checked) {
    try {
      localStorage.removeItem(dtCleIdentite);
      localStorage.removeItem(dtCleJeton);
    } catch {}
    return;
  }
  try {
    localStorage.setItem(dtCleIdentite, JSON.stringify({ prenom, classe }));
    localStorage.setItem(dtCleJeton, resultat.session);
  } catch {}
  if (typeof PasswordCredential === "function" && navigator.credentials?.store) {
    try {
      const identifiant = new PasswordCredential({ id: prenom, password: el("pin").value });
      navigator.credentials.store(identifiant).catch(() => {});
    } catch {}
  }
}

function dtRelierAtelier() {
  if (typeof DT_URL !== "string") return;
  const cible = new URL(DT_URL, location.href);
  if (cible.origin !== location.origin) cible.searchParams.set("atelier", "1");
  const lien = el("organisationEnseignant");
  lien.href = cible;
  lien.hidden = false;
}

function dtMasquerListes() {
  dtChargementListes++;
  dtCatalogue = { modules: [], listes: [] };
  dtGroupeOuvert = "";
  dtModulesCharges.clear();
  el("listesPubliees").hidden = true;
  el("boutonsListes").replaceChildren();
}

function dtCarteCatalogue(titre, detail) {
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.className = "module";
  const nom = document.createElement("strong");
  nom.textContent = titre;
  bouton.append(nom);
  if (detail) {
    const resume = document.createElement("span");
    resume.textContent = detail;
    bouton.append(" ", resume);
  }
  return bouton;
}

function dtAfficherCatalogue() {
  const groupes = new Map(dtCatalogue.modules.map(module => [module.id, module]));
  const groupe = groupes.get(dtGroupeOuvert);
  const parent = groupes.get(groupe?.parent);
  dtGroupeOuvert = groupe?.id ?? "";
  el("groupeEntete").hidden = !groupe;
  el("titreGroupe").textContent = groupe?.titre ?? "";
  const retour = el("retourGroupes");
  retour.textContent = parent ? "← Retour" : "← Accueil";
  if (parent) retour.setAttribute("aria-label", `Retour à ${parent.titre}`);
  else retour.removeAttribute("aria-label");
  retour.onclick = () => dtOuvrirGroupe(parent?.id ?? "", groupe?.id);
  const emplacement = id => groupes.has(id) ? id : "";
  const cartes = dtCatalogue.modules.filter(module => emplacement(module.parent) === dtGroupeOuvert).map(module => {
    const listes = dtCatalogue.listes.filter(liste => liste.module === module.id).length;
    const sousModules = dtCatalogue.modules.filter(enfant => enfant.parent === module.id).length;
    const detail = [
      sousModules && `${sousModules} sous-module${sousModules > 1 ? "s" : ""}`,
      listes && `${listes} liste${listes > 1 ? "s" : ""}`,
    ].filter(Boolean).join(" · ");
    const carte = dtCarteCatalogue(module.titre, detail);
    carte.dataset.groupe = module.id;
    carte.addEventListener("click", () => dtOuvrirGroupe(module.id));
    return carte;
  });
  for (const liste of dtCatalogue.listes) {
    if (emplacement(liste.module) !== dtGroupeOuvert) continue;
    const parties = liste.parties > 1 ? `${liste.parties} ${liste.id === "Basisvokabeln" ? "semaines" : "sous-listes"}` : "";
    const mots = liste.mots == null ? "" : `${liste.mots} mots`;
    const carte = dtCarteCatalogue(liste.titre, [mots, parties].filter(Boolean).join(" · "));
    if (liste.id === "Basisvokabeln") carte.id = "moduleButton";
    if (liste.id === "VeganesLeben") carte.id = "veganesButton";
    colorerElement(carte, liste.couleur);
    carte.addEventListener("click", () => lancerModule(liste.route));
    let attente;
    carte.addEventListener("pointerenter", evenement => {
      if (evenement.pointerType === "mouse") attente = setTimeout(() => dtAnticiperModule(liste), 130);
    });
    carte.addEventListener("pointerleave", () => clearTimeout(attente));
    cartes.push(carte);
  }
  el("boutonsListes").replaceChildren(...cartes);
  el("listesPubliees").hidden = !cartes.length && !groupe;
}

function dtOuvrirGroupe(id, idRetour) {
  dtGroupeOuvert = id;
  dtAfficherCatalogue();
  window.scrollTo(0, 0);
  const carte = [...el("boutonsListes").querySelectorAll("[data-groupe]")].find(bouton => bouton.dataset.groupe === idRetour);
  (carte ?? (dtGroupeOuvert ? el("retourGroupes") : null))?.focus();
}

async function dtAfficherListes(sessionCourante, niveau, conserver = false) {
  if (!conserver) dtMasquerListes();
  if (!sessionCourante) return;
  const requete = ++dtChargementListes;
  const historiques = [
    { id: "Basisvokabeln", titre: "Basisvokabeln", mots: 156, parties: 10, visible: niveau !== "prepa" },
    { id: "VeganesLeben", titre: "Veganes Leben", mots: 50, parties: 3, visible: niveau === "seconde" },
  ];
  try {
    const resultat = await dtApi("dtCatalogueListes", { session: sessionCourante });
    if (session !== sessionCourante || requete !== dtChargementListes || (!resultat.ok && conserver)) return;
    const bases = (resultat.historiques ?? historiques)
      .filter(module => module.visible && (module.id !== "Basisvokabeln" || niveau !== "prepa"))
      .map(module => ({ ...module, route: module.modifie ? `liste:${module.id}` : module.id }));
    const listes = (resultat.listes ?? []).map(liste => ({ ...liste, route: `liste:${liste.id}` }));
    dtCatalogue = { modules: resultat.modules ?? [], listes: [...bases, ...listes] };
  } catch {
    if (session !== sessionCourante || requete !== dtChargementListes || conserver) return;
    dtCatalogue = {
      modules: [],
      listes: historiques.filter(module => module.visible).map(module => ({ ...module, route: module.id })),
    };
  }
  dtAfficherCatalogue();
}

let dtAnticipationEnCours = false;
function dtAnticiperModule(liste) {
  if (dtAnticipationEnCours || dtModuleCourant || !session) return;
  dtAnticipationEnCours = true;
  dtChargerModule(liste, session).catch(() => {}).finally(() => { dtAnticipationEnCours = false; });
}

function dtChargerModule(liste, sessionModule) {
  const module = liste.route;
  const signature = JSON.stringify([sessionModule, liste.revision, liste.couleur]);
  const precedent = dtModulesCharges.get(module);
  if (precedent?.signature === signature && Date.now() < precedent.expiration) return precedent.reponse;
  const entree = { signature, expiration: Date.now() + 45000 };
  const id = module.startsWith("liste:") ? module.slice(6) : "";
  entree.reponse = (id ? dtApi("dtOuvrirListe", { session: sessionModule, liste: id }) :
    dtApi("ouvrirModule", { session: sessionModule, module })).then(resultat => {
    if (!resultat.ok || !resultat.html || !/<script(?:\s[^>]*)?>/i.test(resultat.html)) {
      throw Error(resultat.message || "Module indisponible.");
    }
    return resultat;
  }).catch(erreur => {
    if (dtModulesCharges.get(module) === entree) dtModulesCharges.delete(module);
    throw erreur;
  });
  dtModulesCharges.delete(module);
  dtModulesCharges.set(module, entree);
  if (dtModulesCharges.size > 4) dtModulesCharges.delete(dtModulesCharges.keys().next().value);
  return entree.reponse;
}

function dtAfficherSousListes(liste, ouverture) {
  const attente = el("sousListesEnAttente");
  colorerElement(attente.querySelector("header"), liste.couleur);
  const parties = liste.sousListes ?? [];
  const prefixe = liste.id === "Basisvokabeln" ? "Semaine" : "Teil";
  el("titreListeEnAttente").textContent = liste.id === "Basisvokabeln" && liste.titre === "Basisvokabeln"
    ? "Deutsch - Basisvokabeln" : liste.titre;
  const mots = liste.mots ?? parties.reduce((somme, partie) => somme + partie.mots, 0);
  const repartition = parties.length > 1 ? ` · ${parties.length} ${prefixe === "Semaine" ? "semaines" : "parties"}` : "";
  el("resumeListeEnAttente").textContent = mots ? `${mots} entrées${repartition}` : "\u00a0";
  el("identiteListeEnAttente").textContent = `${el("bienvenue").textContent} · ${classeConnectee}`;
  const historique = liste.id === "Basisvokabeln" || liste.id === "VeganesLeben";
  const boutons = parties.length < 2 ? [] : parties.map((partie, index) => {
    const taille = `${partie.mots} ${partie.mots === 1 ? "mot" : "mots"}`;
    const detail = historique && partie.titre ? partie.titre : [partie.titre, taille].filter(Boolean).join(" · ");
    const bouton = dtCarteCatalogue(`${prefixe} ${index + 1}`, detail);
    if (historique) {
      const ligneProgression = document.createElement("small");
      ligneProgression.textContent = "\u00a0";
      ligneProgression.setAttribute("aria-hidden", "true");
      bouton.append(ligneProgression);
    }
    bouton.addEventListener("click", () => {
      ouverture.partie = index + 1;
      el("statutListeEnAttente").textContent = `Ouverture de ${prefixe} ${index + 1}…`;
    });
    return bouton;
  });
  el("boutonsEnAttente").replaceChildren(...boutons);
  el("statutListeEnAttente").textContent = boutons.length ? "" : "Ouverture de la liste…";
  attente.hidden = false;
  attente.scrollTop = 0;
}

async function lancerModule(module) {
  if (dtModuleCourant) return;
  if (!session) return afficherConnexion("Reconnecte-toi.");
  const liste = dtCatalogue.listes.find(liste => liste.route === module);
  if (!liste) return;
  const debutTransition = performance.now();
  const sessionModule = session;
  const ouverture = { partie: null };
  dtModuleCourant = ouverture;
  positionAccueil = window.scrollY;
  dtAfficherSousListes(liste, ouverture);
  el("moduleMessage").textContent = "";
  el("principal").hidden = true;
  el("moduleView").hidden = false;
  window.scrollTo(0, 0);
  const dureeTransition = performance.now() - debutTransition;
  try {
    const resultat = await dtChargerModule(liste, sessionModule);
    if (dtModuleCourant !== ouverture || session !== sessionModule) return;
    const id = module.startsWith("liste:") ? module.slice(6) : "";
    const pont = id ? dtPontPourListe(BRIDGE, id, resultat.versionMots) : BRIDGE;
    const frame = document.createElement("iframe");
    frame.id = "moduleFrame";
    frame.title = liste.titre;
    frame.hidden = true;
    frame.addEventListener("load", () => {
      if (dtModuleCourant !== ouverture) return;
      const debutAffichage = performance.now();
      const attente = el("sousListesEnAttente");
      const defilement = attente.scrollTop;
      if (ouverture.partie !== null) {
        const choisir = frame.contentWindow?.dtChoisirPartie;
        if (typeof choisir === "function") choisir(ouverture.partie);
        else frame.contentDocument?.querySelectorAll("#homeWeeks button")[ouverture.partie - 1]?.click();
      }
      attente.hidden = true;
      frame.hidden = false;
      if (ouverture.partie === null && defilement) frame.contentWindow?.scrollTo(0, defilement);
      frame.contentWindow?.dtCompterTransition?.(dureeTransition + performance.now() - debutAffichage);
    }, { once: true });
    frame.srcdoc = resultat.html.replace(/<script(?:\s[^>]*)?>/i, balise => pont + balise);
    el("frameHost").append(frame);
  } catch (erreur) {
    if (dtModuleCourant !== ouverture || session !== sessionModule) return;
    fermerModule();
    window.scrollTo(0, positionAccueil);
    el("moduleMessage").textContent = erreur.message || "Impossible de charger la liste.";
  }
}

function fermerModule() {
  const frame = el("moduleFrame");
  if (frame) {
    frame.contentWindow?.dtCloreChronometrage?.();
    frame.removeAttribute("id");
    frame.hidden = true;
    const retirer = () => frame.remove();
    Promise.resolve().then(() => frame.contentWindow?.dtTerminerModule?.()).then(retirer, retirer);
  }
  dtModuleCourant = null;
  el("sousListesEnAttente").hidden = true;
  el("moduleView").classList.remove("dt-module-activite");
  el("moduleView").hidden = true;
  el("principal").hidden = false;
}

async function retourAccueil() {
  if (!dtModuleCourant) return;
  const sessionRetour = session;
  fermerModule();
  if (dtGroupeOuvert) dtOuvrirGroupe("");
  else window.scrollTo(0, positionAccueil);
  try {
    const r = await dtApi("verifierSession", { session: sessionRetour });
    if (session !== sessionRetour) return;
    if (r.ok) accueil(r, true);
    else afficherConnexion(r.message || "Session expirée.");
  } catch {
    if (session === sessionRetour) el("moduleMessage").textContent = "Connexion momentanément indisponible.";
  }
}

function dtPontPourListe(pont, id, versionMots) {
  const identifiant = JSON.stringify(id).replaceAll("<", "\\u003c");
  const liste = `liste:${identifiant}, versionMots:${Number.isSafeInteger(versionMots) ? versionMots : 1}`;
  return pont.replace(/'(?:saveActivity|saveVeganesActivity)',\s*\{session, activity\}/g,
    `'dtEnregistrerListe', {session, activite:activity, ${liste}}`)
    .replace(/'(?:getProgress|getVeganesProgress)',\s*\{session\}/g, `'dtProgressionListe', {session, ${liste}}`);
}
function dtServeurConnexionOccupe(message) {
  return /^Réessaie dans quelques instants\.$|serveur occupé|server error|storage.*internal/i.test(message ?? "");
}

async function dtConnexionAvecReprise(identite) {
  const resultat = await dtApi("connexion", identite);
  if (resultat.ok || !/^Réessaie dans quelques instants\.$|^Serveur occupé\./i.test(resultat.message ?? "")) return resultat;
  await new Promise(resoudre => setTimeout(resoudre, 800));
  return dtApi("connexion", identite);
}
