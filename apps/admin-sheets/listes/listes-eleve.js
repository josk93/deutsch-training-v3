function dtMasquerListes() {
  document.getElementById("listesPubliees").hidden = true;
  document.getElementById("boutonsListes").replaceChildren();
}

async function dtAfficherListes(sessionCourante, afficheVeganes) {
  dtMasquerListes();
  if (!sessionCourante) return;
  document.getElementById("listesPubliees").hidden = !afficheVeganes;
  try {
    const resultat = await dtApi("dtCatalogueListes", { session: sessionCourante });
    if (session !== sessionCourante || !resultat.ok || !resultat.listes.length) return;
    const boutons = resultat.listes.map(liste => {
      const bouton = document.createElement("button");
      bouton.type = "button";
      bouton.className = "module";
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
    document.getElementById("boutonsListes").replaceChildren(...boutons);
    document.getElementById("listesPubliees").hidden = false;
  } catch {
    // L’accueil et ses modules historiques restent utilisables si le catalogue est indisponible.
  }
}

function dtPontPourListe(pont, id, versionMots) {
  const identifiant = JSON.stringify(id).replaceAll("<", "\\u003c");
  const liste = `liste:${identifiant}, versionMots:${Number.isSafeInteger(versionMots) ? versionMots : 1}`;
  return pont.replace("'saveActivity'", "'dtEnregistrerListe'")
    .replace("{session, activity}", `{session, activite:activity, ${liste}}`)
    .replace("'getProgress'", "'dtProgressionListe'")
    .replace("{session},", `{session, ${liste}},`);
}
