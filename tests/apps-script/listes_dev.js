const statut = document.getElementById("statut");
const message = texte => { statut.textContent = texte; };

async function appeler(url, donnees) {
  const reponse = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(donnees),
  });
  const resultat = await reponse.json();
  if (!reponse.ok || !resultat.ok) throw Error(resultat.message || "Une erreur est survenue.");
  return resultat;
}

const atelier = document.getElementById("atelier");
if (atelier) {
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
      message(`${liste.titre} est disponible en DEV pour ${liste.niveaux.join(", ")}.`);
    } catch (erreur) {
      message(erreur.message);
      publier.disabled = false;
    }
  });
}

const catalogue = document.getElementById("catalogue");
if (catalogue) {
  const session = sessionStorage.getItem("dt-retour-session");
  const activites = document.getElementById("activites");
  const fermer = document.getElementById("fermerModule");
  fermer.addEventListener("click", async () => {
    fermer.disabled = true;
    try {
      await activites.querySelector("iframe")?.contentWindow?.dtTerminerModule?.();
      activites.replaceChildren();
      catalogue.hidden = false;
      fermer.hidden = true;
    } catch (erreur) {
      message(erreur.message);
    } finally {
      fermer.disabled = false;
    }
  });
  async function chargerListes() {
    if (!session) {
      message("Connecte-toi depuis l’accueil pour ouvrir les listes de ta classe.");
      return;
    }
    try {
      const { listes } = await appeler("/api/listes", { session });
      if (!listes.length) message("Aucune nouvelle liste pour ta classe.");
      for (const liste of listes) {
        const article = document.createElement("article");
        const bouton = document.createElement("button");
        bouton.textContent = liste.titre;
        const nombre = document.createElement("span");
        nombre.textContent = `${liste.entrees} entrées`;
        article.append(bouton, nombre);
        catalogue.append(article);
        bouton.addEventListener("click", async () => {
          bouton.disabled = true;
          try {
            const { html } = await appeler(`/api/listes/${liste.id}`, { action: "ouvrir", session });
            const cadre = document.createElement("iframe");
            cadre.title = liste.titre;
            cadre.srcdoc = html;
            activites.replaceChildren(cadre);
            catalogue.hidden = true;
            fermer.hidden = false;
            message("");
          } catch (erreur) {
            message(erreur.message);
          } finally {
            bouton.disabled = false;
          }
        });
      }
    } catch (erreur) {
      message(erreur.message);
    }
  }
  chargerListes();
}
