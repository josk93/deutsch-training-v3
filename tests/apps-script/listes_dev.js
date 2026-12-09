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

if (document.getElementById("atelier")) brancherAtelier(appeler, " en DEV");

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
