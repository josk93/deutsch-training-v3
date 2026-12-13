import { styleSommaireListe } from "./disposition.mjs";

const stylesAccueil = `
#principal {padding:clamp(.65rem,3vw,1.25rem)}
#principal > header {display:flex;align-items:center;gap:.55rem;padding:.45rem .65rem;text-align:left;border-radius:.65rem}
#principal > header img {width:clamp(34px,8vw,48px);aspect-ratio:1;border-radius:.4rem}
#principal > header h1 {margin:0;font-size:clamp(1.05rem,4.5vw,1.5rem)}
#principal:has(#login:not([hidden])) > header {position:sticky;top:env(safe-area-inset-top,0px);z-index:5}
#principal > header #bouton {margin:0 0 0 auto;padding:.4rem .65rem;min-height:44px;width:auto;white-space:nowrap;font-size:.95rem}
#login {margin-block-start:.7rem;padding:.9rem 1rem}
#login h2 {margin-top:0;font-size:1.15rem}
#connexionForm > :is(input,select) {margin:.3rem 0 .65rem;padding:.6rem;min-height:44px}
#connexionForm label[for="memoireConnexion"] {display:flex;align-items:center;gap:.5rem;font-size:.9rem}
#memoireConnexion {width:1.15rem;height:1.15rem;margin:0}
#bienvenue {margin:.65rem 0 .1rem;font-size:1.15rem}
#listesPubliees {min-width:0}
#boutonsListes > .module {margin:0;min-height:52px;padding:.5rem .65rem;text-align:left;background:#b4c36e;color:#34451d}
:is(#boutonsListes,#boutonsEnAttente) > .module :is(strong,span) {display:block}
:is(#boutonsListes,#boutonsEnAttente) > .module span {margin-top:.15rem;font-size:.875rem}
#groupeEntete:not([hidden]) {display:flex;gap:.5rem;align-items:center;margin-bottom:.5rem}
#groupeEntete h3 {margin:0;overflow-wrap:anywhere}
#groupeEntete button,#retour {width:auto;min-height:44px;padding:.4rem .65rem;margin:0}
#accueil #commandesCompte:not([hidden]) {display:flex;flex-wrap:wrap;align-items:center;gap:.3rem .6rem;margin-top:.25rem}
#commandesCompte :is(button,#installLink) {min-height:38px;width:auto;margin:0;padding:.3rem .55rem;font-size:.85rem;font-weight:600}
#organisationEnseignant {padding:.3rem;font-size:.85rem;color:inherit}
#moduleView:not([hidden]) {display:flex;flex-direction:column;height:100dvh;overflow:hidden}
#moduleView.dt-module-activite #retour {display:none}
#retour {align-self:flex-start;margin:.25rem .4rem}
#frameHost {flex:1;min-height:0}
#moduleFrame {height:100%}
#sousListesEnAttente {overflow:auto;height:100%}
#boutonsEnAttente > button {background:var(--dt-listes,#a5b653);color:var(--dt-texte-listes,#172b22);border:0}
#statutListeEnAttente:empty {display:none}
${styleSommaireListe}
`;

export function adapterAccueilEleve(page) {
  function modifier(repere, contenu) {
    if (!repere.test(page)) throw Error(`Source de l’accueil à vérifier : ${repere}`);
    page = page.replace(repere, () => contenu);
  }
  modifier(/<header>\s*<img[\s\S]*?<\/header>/, `<header>
    <img alt="" src="/icon-192.png" width="48" height="48">
    <h1>Deutsch-Training</h1>
    <button id="bouton" type="submit" form="connexionForm">Se connecter</button>
  </header>`);
  modifier(/<form onsubmit="connecter\(event\)">/, '<form id="connexionForm" onsubmit="connecter(event)">');
  modifier(/<input id="prenom"/, '<input id="prenom" name="username" autocomplete="username"');
  const reperePIN = /<label for="pin">Code personnel<\/label>[\s\S]*?(?=<p id="message")/;
  modifier(reperePIN, `<label for="pin">Code personnel</label>
    <input id="pin" name="password" type="password" inputmode="numeric" pattern="[0-9]{4}"
           minlength="4" maxlength="4" autocomplete="current-password" placeholder="Ton code à 4 chiffres" required>
    <label for="memoireConnexion"><input id="memoireConnexion" type="checkbox"> Se souvenir de moi sur cet appareil</label>
  </form>

  `);
  modifier(/<button id="moduleButton"[\s\S]*?(?=<button id="installLink")/, `<section id="listesPubliees" aria-label="Vocabulaire" hidden>
    <div id="groupeEntete" hidden>
      <button id="retourGroupes" type="button">← Accueil</button>
      <h3 id="titreGroupe"></h3>
    </div>
    <div id="boutonsListes"></div>
  </section>
  <div id="commandesCompte">
  `);
  modifier(/<p id="moduleMessage"/, '<a id="organisationEnseignant" hidden>Espace enseignant</a>\n  </div>\n  <p id="moduleMessage"');
  modifier(/<button id="retour"[^>]*>\s*← Retour à Deutsch-Training\s*<\/button>/,
    '<button id="retour" type="button" onclick="retourAccueil()">← Retour à la page d’accueil</button>');
  modifier(/<div id="frameHost"><\/div>/, `<div id="frameHost">
    <section id="sousListesEnAttente" class="dt-sommaire" hidden>
      <header>
        <div class="titre-imprimable"><h2 id="titreListeEnAttente"></h2></div>
        <p id="resumeListeEnAttente"></p>
      </header>
      <div class="dt-contexte-liste">
        <strong id="identiteListeEnAttente" class="dt-identite-liste"></strong>
        <div class="dt-progression-liste" aria-hidden="true"></div>
        <div id="boutonsEnAttente" class="dt-grille-parties"></div>
        <p id="statutListeEnAttente" role="status"></p>
      </div>
    </section>
  </div>`);
  modifier(/  el\('login'\)\.hidden = true;/, "  el('login').hidden = true;\n  el('bouton').hidden = true;");
  modifier(/  el\('login'\)\.hidden = false;/, "  el('login').hidden = false;\n  el('bouton').hidden = false;");
  modifier(/  sessionStorage\.removeItem\(\s*'dt-retour-session'\s*\);/, "  dtEffacerJetonConnexion();");
  modifier(/    sessionStorage\.setItem\(\s*'dt-retour-session',\s*session\s*\);/, "    dtMemoriserConnexion(r);");
  modifier(/  el\('bouton'\)\.disabled = true;(?=\s+el\('message'\)\.textContent =\s*'Vérification en cours…';)/,
    "  el('bouton').disabled = true;\n  let conserverPIN = false;");
  modifier(/await dtApi\('connexion', \{/, "await dtConnexionAvecReprise({");
  modifier(/r\.message \|\| 'Connexion impossible\.'/,
    "(conserverPIN = dtServeurConnexionOccupe(r.message)) ? 'Serveur occupé. Ton code est toujours saisi. Réessaie dans quelques instants.' : (r.message || 'Connexion impossible.')");
  modifier(/'Erreur de connexion\. Réessaie\.';/,
    "'Connexion momentanément indisponible. Ton code est toujours saisi.';\n    conserverPIN = true;");
  modifier(/  \} finally \{\s+el\('pin'\)\.value = '';/, "  } finally {\n    if (!conserverPIN) el('pin').value = '';");
  modifier(/    const t = sessionStorage\.getItem\(\s*'dt-retour-session'\s*\);/, "    dtPrefillConnexion();\n    const t = dtLireJetonConnexion();");
  modifier(/\nrestaurerSession\(\);/, "\ndtRelierAtelier();\nrestaurerSession();");
  modifier(/let moduleEnCours = false;\s*/, "");
  modifier(/async function lancerModule\(module\) \{[\s\S]*?async function retourAccueil\(\) \{[\s\S]*?\n\}/, "");
  modifier(/\nconst android =[\s\S]*?(?=const standalone)/, "\n");
  modifier(/\nfunction memoriserInstallation\(\) \{[\s\S]*?\n\}/, "");
  page = page.replaceAll(/\n +memoriserInstallation\(\);/g, "");
  modifier(/\nel\('installDialog'\)\.addEventListener\([\s\S]*?\);(?=\s+el\('installLink'\))/, "");
  modifier(/\nif \(!standalone\) \{[\s\S]*?\n\}(?=\s+async function restaurerSession)/, "");
  modifier(/<\/style>/, `${stylesAccueil}</style>`);
  return page;
}
