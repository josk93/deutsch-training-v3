import { classes, taillePartieParDefaut } from "./coeur.mjs";

const style = `
body{margin:0;background:#f8faee;color:#293520;font:1rem system-ui,sans-serif}
main{max-width:48rem;margin:auto;padding:1.25rem 1rem}a{color:#1e5632}h1{font-size:clamp(1.7rem,5vw,2.4rem)}
form,article{background:white;border:1px solid #dfe5cd;border-radius:1rem;padding:1rem;margin:1rem 0}
label,legend{font-weight:600}fieldset{margin:1rem 0;border:1px solid #dfe5cd;border-radius:.5rem}
fieldset label{display:inline-block;margin:.35rem .7rem .35rem 0;font-weight:400}
input[type=text],textarea{display:block;box-sizing:border-box;width:100%;margin:.35rem 0 1rem;padding:.7rem;border:1px solid #8b977b;border-radius:.45rem;font:inherit}
textarea{min-height:10rem}button{font:inherit;font-weight:650;color:#fff;background:#335a3b;border:0;border-radius:.55rem;padding:.7rem 1rem;cursor:pointer;margin:.25rem .4rem .25rem 0}
input[type=number]{font:inherit;width:6rem;margin:.5rem 0;padding:.4rem;border:1px solid #8b977b;border-radius:.4rem}
select{display:block;max-width:100%;margin:.35rem 0 .85rem;padding:.5rem;border:1px solid #8b977b;border-radius:.4rem;font:inherit}
button:disabled{opacity:.55}button:focus-visible,a:focus-visible{outline:2px solid #1e5632;outline-offset:3px}
table{width:100%;border-collapse:collapse;text-align:left}th,td{border-bottom:1px solid #dfe5cd;padding:.45rem;overflow-wrap:anywhere}
#changerVisibilite{background:#e8e8dc;color:#293520;margin-bottom:1rem}
#supprimerListe{background:#953f30;margin-bottom:1rem}
dialog{box-sizing:border-box;width:min(28rem,calc(100% - 2rem));padding:1.25rem;border:1px solid #dfe5cd;border-radius:1rem;color:#293520}
dialog h2{margin-top:0;font-size:1.2rem}dialog::backdrop{background:#19241599}
.actions-confirmation{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:.45rem}
.actions-confirmation button{margin:0}#annulerConfirmation{background:#e8e8dc;color:#293520}#validerConfirmation.danger{background:#953f30}
#partiesListe details{margin:.5rem 0;padding:.6rem;border:1px solid #dfe5cd;border-radius:.45rem}
#partiesListe summary{cursor:pointer;font-weight:600}
.actions-partie{display:flex;flex-wrap:wrap;align-items:center;gap:.45rem}
.actions-partie[hidden]{display:none}
.actions-partie select,.actions-partie button{margin:0}
iframe{background:#fff;border:1px solid #dfe5cd;border-radius:.5rem;width:100%;height:78vh}.statut{min-height:1.5rem}`;

function page(titre, contenu, script = '<script src="/listes-dev.js" defer></script>', accueil = "/") {
  return `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${titre} · Deutsch-Training DEV</title><style>${style}</style><main><a href="${accueil}" target="_top">← Accueil Deutsch-Training</a><h1>${titre}</h1>
${contenu}<p id="statut" class="statut" role="status" aria-live="polite"></p></main>${script}</html>`;
}

export function pageAtelier({ production = false, script, accueil } = {}) {
  return page(production ? "Atelier de listes" : "Ajouter une liste", `<form id="atelier">
  ${production ? `<div id="choisirListe">
  <label for="listeAModifier">Mes listes</label>
  <select id="listeAModifier"><option value="">Nouvelle liste</option></select>
  <p id="catalogueVide" hidden>Aucune liste importée dans cet atelier.</p>
  <button type="button" id="changerVisibilite" hidden>Retirer de l’accueil</button>
  <button type="button" id="supprimerListe" hidden>Supprimer définitivement</button>
  </div>` : ""}
  <div id="editionListe">
  <label for="titre">Titre de la liste</label><input id="titre" name="titre" type="text" maxlength="100" required>
  <fieldset id="classesListe"><legend>Classes</legend>${classes.map(classe => `<label><input name="niveaux" type="checkbox" value="${classe}"> ${classe}</label>`).join("")}</fieldset>
  <div id="editionImportee">
  <label for="vocabulaire">Liste allemand–français</label><p>Colle deux colonnes depuis Sheets ou Excel, avec l’allemand à gauche.</p>
  <textarea id="vocabulaire" name="vocabulaire" required spellcheck="false" placeholder="das Heft&#9;le cahier&#10;lesen&#9;lire"></textarea>
  <div><label for="motsParPartie">Mots par sous-liste</label>
  <input id="motsParPartie" name="motsParPartie" type="number" min="1" step="1" value="${taillePartieParDefaut}" required></div>
  </div>
  <div id="editionParties" hidden>
  <p id="aideDeplacement">Sélectionne les lignes à déplacer, puis choisis leur destination.</p>
  <div id="partiesListe"></div>
  <div id="actionsParties">
  <button type="button" id="ajouterPartie">Ajouter une sous-liste</button>
  <button type="button" id="redecouperListe">Redécouper automatiquement</button>
  </div>
  </div>
  <button type="submit">Prévisualiser</button><button type="button" id="publier" disabled>${production ? "Publier" : "Publier en DEV"}</button>
  </div>
  </form><article id="apercu" hidden><h2 id="apercuTitre"></h2><table><thead><tr><th>Allemand</th><th>Français</th></tr></thead><tbody id="mots"></tbody></table></article>
  ${production ? `<dialog id="confirmationListe" aria-labelledby="titreConfirmation" aria-describedby="texteConfirmation">
  <h2 id="titreConfirmation"></h2><p id="texteConfirmation"></p>
  <div class="actions-confirmation"><button type="button" id="annulerConfirmation" autofocus>Annuler</button>
  <button type="button" id="validerConfirmation"></button></div>
  </dialog>` : ""}
  ${production ? "" : '<p><a href="/listes">Voir les listes côté élève</a></p>'}`, script, accueil);
}

export function pageListes() {
  return page("Listes de ma classe", `<div id="catalogue"></div><button id="fermerModule" hidden>Retour aux listes</button><div id="activites"></div>`);
}
