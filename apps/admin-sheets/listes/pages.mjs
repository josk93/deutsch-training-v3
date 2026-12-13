import { classes, taillePartieParDefaut } from "./coeur.mjs";
import { boutonImprimer, imprimerVocabulaire, partiesImprimables, styleImpression, titreImprimable } from "./impression.mjs";
import { activitesPalette, couleursPalette, scriptPalette } from "./palette.mjs";
import { styleBoutonsDeuxColonnes } from "./disposition.mjs";

const style = `
body{margin:0;background:#f8faee;color:#293520;font:1rem system-ui,sans-serif}
main{max-width:48rem;margin:auto;padding:1.25rem 1rem}a{color:#1e5632}h1{font-size:clamp(1.7rem,5vw,2.4rem)}
form,article{background:white;border:1px solid #dfe5cd;border-radius:1rem;padding:1rem;margin:1rem 0}
label,legend{font-weight:600}fieldset{min-inline-size:0;margin:1rem 0;border:1px solid #dfe5cd;border-radius:.5rem}
fieldset label{display:inline-block;margin:.35rem .7rem .35rem 0;font-weight:400}
input[type=text],textarea{display:block;box-sizing:border-box;width:100%;margin:.35rem 0 1rem;padding:.7rem;border:1px solid #8b977b;border-radius:.45rem;font:inherit}
textarea{min-height:10rem}button{font:inherit;font-weight:650;color:#fff;background:#335a3b;border:0;border-radius:.55rem;padding:.7rem 1rem;cursor:pointer;margin:.25rem .4rem .25rem 0}
input[type=number]{font:inherit;width:6rem;margin:.5rem 0;padding:.4rem;border:1px solid #8b977b;border-radius:.4rem}
select{display:block;max-width:100%;margin:.35rem 0 .85rem;padding:.5rem;border:1px solid #8b977b;border-radius:.4rem;font:inherit}
button:disabled{opacity:.55}button:focus-visible,a:focus-visible{outline:2px solid #1e5632;outline-offset:3px}
table{width:100%;border-collapse:collapse;text-align:left}th,td{border-bottom:1px solid #dfe5cd;padding:.45rem;overflow-wrap:anywhere}
#changerVisibilite{background:#e8e8dc;color:#293520;margin-bottom:1rem}
#supprimerListe{background:#953f30;margin-bottom:1rem}
#supprimerModule button{background:#953f30}
dialog{box-sizing:border-box;width:min(28rem,calc(100% - 2rem));padding:1.25rem;border:1px solid #dfe5cd;border-radius:1rem;color:#293520}
dialog h2{margin-top:0;font-size:1.2rem}dialog::backdrop{background:#19241599}
#annulerConfirmation{background:#e8e8dc;color:#293520}#validerConfirmation.danger{background:#953f30}
#partiesListe details{margin:.5rem 0;padding:.6rem;border:1px solid #dfe5cd;border-radius:.45rem}
#partiesListe summary{cursor:pointer;font-weight:600}
#importAllemand{margin:.2rem 0 1rem;border:1px solid #879a76;border-radius:.45rem}
#importAllemand summary{padding:.7rem;cursor:pointer;font-weight:700;background:#e2ead6;color:#293520;border-radius:.4rem}
#importAllemand[open]{padding-bottom:.65rem}
#importAllemand[open]>:not(summary){margin-inline:.7rem}
#importAllemand label{display:block;margin-top:.65rem}
#importAllemand textarea{min-height:6rem;width:calc(100% - 1.4rem)}
#statutImportAllemand{margin:.4rem 0 0}
#statutImportAllemand:empty{display:none}
#aideImportAllemand code{padding:.1rem .35rem;border:1px solid #879a76;border-radius:.3rem;background:#e2ead6;color:#243b22;font-weight:700;white-space:nowrap}
.actions-partie[hidden]{display:none}
.actions-partie select{margin:0}
:is(#organiserAccueil,#paletteAtelier){border:1px solid #dfe5cd;border-radius:1rem;padding:1rem}
#organiserAccueil{margin-block:0 .65rem}
:is(#organiserAccueil,#paletteAtelier)>summary{cursor:pointer;font-weight:650}
#organiserAccueil>summary small{margin-inline-start:.55rem;font-size:.8rem}
.creation-modules{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr));gap:.75rem}
.creation-modules form{margin:0}
#statutOrganisation:empty{display:none}
#reglagePalette{padding:0;border:0;background:transparent;margin-bottom:0}
#reglagePalette fieldset{margin:0;padding:0;border:0}
.champ-couleur>div{display:flex;align-items:center;gap:.45rem;margin-top:.3rem}
.champ-couleur input[type=color]{width:3.3rem;height:2.55rem;padding:.2rem;cursor:pointer}
.champ-couleur input[type=text]{margin:0;width:9rem}
#apercuCouleur{display:inline-block;max-width:100%;margin:.65rem 0;padding:.6rem 1rem;border-radius:.5rem;overflow-wrap:anywhere}
.teintes-palette{margin:.5rem 0}
.teintes-palette[hidden]{display:none}
.teintes-palette button{margin:0;padding:.5rem .3rem;border:1px solid currentColor;font-variant-numeric:tabular-nums}
.teintes-palette button[aria-pressed=true]{outline:2px solid currentColor;outline-offset:-4px}
#nuancierOrigine{max-height:17rem;overflow:auto;padding:.2rem}
#reglagePalette h3{margin-bottom:.4rem;font-size:1.05rem}
iframe{background:#fff;border:1px solid #dfe5cd;border-radius:.5rem;width:100%;height:78vh}.statut{min-height:1.5rem}`;

const groupesAtelier = ["#choisirListe", ".actions-partie", "#catalogue"];
const dispositionAtelier = styleBoutonsDeuxColonnes([
  ...groupesAtelier, ".grille-commandes", ".actions-confirmation", ".teintes-palette",
], groupesAtelier);

function page(titre, contenu, script = '<script src="/listes-dev.js" defer></script>', accueil = "/") {
  return `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${titre} · Deutsch-Training DEV</title><style>${dispositionAtelier}\n${style}</style><main><a href="${accueil}" target="_top">← Accueil Deutsch-Training</a><h1>${titre}</h1>
${contenu}<p id="statut" class="statut" role="status" aria-live="polite"></p></main>${script}</html>`;
}

function reglagePalette() {
  const options = (groupe, elements) => elements.map(({ cle, libelle }) =>
    `<option value="${groupe}:${cle}">${libelle}</option>`).join("");
  return `<details id="paletteAtelier">
    <summary>Couleurs de l’application</summary>
    <form id="reglagePalette">
      <p>Choisis un élément, puis clique sur une teinte du nuancier ou crée ta couleur. Enregistre pour l’appliquer aux élèves.</p>
      <fieldset disabled>
        <label for="ciblePalette">Élément à colorer</label>
        <select id="ciblePalette">
          <option value="libre">Créer une teinte libre</option>
          <optgroup label="Application">${options("application", couleursPalette)}</optgroup>
          <optgroup label="Activités">${options("activite", activitesPalette)}</optgroup>
          <optgroup label="Listes" id="listesPalette"></optgroup>
        </select>
        <div class="champ-couleur">
          <label for="teintePalette">Couleur</label>
          <div><input id="teintePalette" type="color" value="#f0f2dc">
          <input id="codePalette" aria-label="Code hexadécimal" type="text" value="#f0f2dc" maxlength="7"
            pattern="#?[a-fA-F0-9]{6}" required spellcheck="false"></div>
        </div>
        <span id="apercuCouleur" aria-label="Aperçu de la couleur"></span>
        <div class="grille-commandes">
          <button type="button" id="ajouterNuance">Ajouter au nuancier</button>
          <button type="button" id="retirerNuance" hidden>Retirer cette teinte ajoutée</button>
          <button type="button" id="defautCouleur">Rétablir la couleur de cet élément</button>
        </div>
        <h3>Mon nuancier</h3>
        <div id="nuancierOrigine" class="teintes-palette" role="group" aria-label="Nuancier d’origine"></div>
        <h3 id="titreTeintesPersonnelles" hidden>Mes teintes ajoutées</h3>
        <div id="nuancierPersonnel" class="teintes-palette" role="group" aria-label="Mes teintes ajoutées" hidden></div>
        <div class="grille-commandes">
          <button type="submit">Enregistrer la palette</button>
          <button type="button" id="paletteOrigine">Rétablir les couleurs générales et des activités</button>
        </div>
      </fieldset>
      <p id="statutPalette" role="status"></p>
    </form>
  </details><script>${scriptPalette}</script>`;
}

export function pageAtelier({ production = false, script, accueil } = {}) {
  return page(production ? "Atelier de listes" : "Ajouter une liste", `<style>${styleImpression}</style>
  ${production ? `<details id="organiserAccueil">
  <summary><span>Organiser l’accueil</span><small>Modules et sous-modules</small></summary>
  <p>Un module apparaît pour les élèves quand il contient une liste accessible à leur classe.</p>
  <div class="creation-modules">
  <form id="creerModule">
    <label for="nomModule">Nom du module à l’accueil</label>
    <input id="nomModule" name="titre" type="text" maxlength="100" required>
    <button type="submit">Créer le module</button>
  </form>
  <form id="creerSousModule">
    <label for="parentNouveauModule">Module parent</label>
    <select id="parentNouveauModule" name="parent" required><option value="">Chargement des modules…</option></select>
    <label for="nomSousModule">Nom du sous-module</label>
    <input id="nomSousModule" name="titre" type="text" maxlength="100" required>
    <button type="submit">Créer un sous-module</button>
  </form>
  </div>
  <p id="statutOrganisation" role="status"></p>
  <form id="renommerModule" hidden>
    <label for="moduleARenommer">Module à renommer</label>
    <select id="moduleARenommer" name="id" required></select>
    <label for="nouveauNomModule">Nouveau nom</label>
    <input id="nouveauNomModule" name="titre" maxlength="100" required>
    <button type="submit">Renommer</button>
  </form>
  <form id="deplacerModule" hidden>
    <label for="moduleADeplacer">Module à déplacer</label>
    <select id="moduleADeplacer" name="id" required></select>
    <label for="parentModuleDestination">Destination du module</label>
    <select id="parentModuleDestination" name="parent"></select>
    <button type="submit">Déplacer le module</button>
  </form>
  <form id="deplacerListe" hidden>
    <label for="listeADeplacer">Liste à déplacer</label>
    <select id="listeADeplacer" name="id" required></select>
    <label for="moduleDestination">Destination</label>
    <select id="moduleDestination" name="module"></select>
    <button type="submit">Déplacer la liste</button>
  </form>
  <form id="supprimerModule" hidden>
    <label for="moduleASupprimer">Module ou sous-module à supprimer</label>
    <select id="moduleASupprimer" name="id" required></select>
    <button type="submit">Supprimer le module</button>
  </form>
  </details>` : ""}
  ${production ? reglagePalette() : ""}
  <form id="atelier">
  ${production ? `<div id="choisirListe">
  <label for="listeAModifier">Mes listes</label>
  <select id="listeAModifier"><option value="">Nouvelle liste</option></select>
  <p id="catalogueVide" hidden>Aucune liste importée dans cet atelier.</p>
  <button type="button" id="changerVisibilite" hidden>Retirer de l’accueil</button>
  <button type="button" id="supprimerListe" hidden>Supprimer définitivement</button>
  </div>` : ""}
  <div id="editionListe">
  <details id="importAllemand">
  <summary>Importer une liste en allemand</summary>
  <label for="saisieAllemande">Colle la colonne allemande depuis Google Docs ou Pages</label>
  <p id="aideImportAllemand">Les lignes en gras ou soulignées donnent les titres et les coupures. Sans titre, seuls les plus grands espaces séparent les sous-listes. Écris <code># Titre</code> pour nommer une sous-liste ou <code>---</code> pour marquer une séparation.</p>
  <textarea id="saisieAllemande" aria-describedby="aideImportAllemand" spellcheck="false" lang="de"></textarea>
  <div class="grille-commandes">
    <button type="button" id="importerAllemand" disabled>Importer et traduire</button>
    <button type="button" id="completerTraductions" hidden>Compléter les traductions manquantes</button>
  </div>
  <p id="statutImportAllemand" role="status"></p>
  </details>
  <p id="importNouvelleListe" hidden>Pour importer une liste en allemand, sélectionne « Nouvelle liste » dans Mes listes.</p>
  ${titreImprimable('<label for="titre">Titre de la liste</label>',
    production ? boutonImprimer("Imprimer la liste enregistrée", 'id="imprimerListeEnregistree" hidden') : "")}
  <input id="titre" name="titre" type="text" maxlength="100" required>
  <fieldset id="classesListe"><legend>Classes</legend>${classes.map(classe => `<label><input name="niveaux" type="checkbox" value="${classe}"> ${classe}</label>`).join("")}</fieldset>
  <div id="editionImportee">
  <label for="vocabulaire">Liste allemand–français</label><p>Colle deux colonnes depuis Sheets ou Excel, avec l’allemand à gauche.</p>
  <textarea id="vocabulaire" name="vocabulaire" required spellcheck="false" placeholder="das Heft&#9;le cahier&#10;lesen&#9;lire"></textarea>
  <div><label for="motsParPartie">Mots par sous-liste</label>
  <input id="motsParPartie" name="motsParPartie" type="number" min="1" step="1" value="${taillePartieParDefaut}" required></div>
  </div>
  <div id="editionParties" hidden>
  <button type="button" id="regrouperListe" hidden>Regrouper en une seule liste</button>
  <p id="aideDeplacement">Sélectionne les lignes à déplacer, puis choisis leur destination.</p>
  <div id="partiesListe"></div>
  <div id="actionsParties" class="grille-commandes">
  <button type="button" id="ajouterPartie">Ajouter une sous-liste</button>
  <button type="button" id="redecouperListe">Redécouper automatiquement</button>
  </div>
  </div>
  <div class="grille-commandes"><button type="submit">Prévisualiser</button><button type="button" id="publier" disabled>${production ? "Publier" : "Publier en DEV"}</button></div>
  </div>
  </form><article id="apercu" hidden>
  ${titreImprimable('<h2 id="apercuTitre"></h2>', boutonImprimer("Imprimer l’aperçu", 'id="imprimerApercu"'))}
  <table><thead><tr><th>Allemand</th><th>Français</th></tr></thead><tbody id="mots"></tbody></table></article>
  ${production ? `<dialog id="confirmationListe" aria-labelledby="titreConfirmation" aria-describedby="texteConfirmation">
  <h2 id="titreConfirmation"></h2><p id="texteConfirmation"></p>
  <div class="actions-confirmation"><button type="button" id="annulerConfirmation" autofocus>Annuler</button>
  <button type="button" id="validerConfirmation"></button></div>
  </dialog>` : ""}
  ${production ? "" : '<p><a href="/listes">Voir les listes côté élève</a></p>'}
  <script>${partiesImprimables}\n${imprimerVocabulaire}</script>`, script, accueil);
}

export function pageListes() {
  return page("Listes de ma classe", `<div id="catalogue"></div><button id="fermerModule" hidden>Retour aux listes</button><div id="activites"></div>`);
}
