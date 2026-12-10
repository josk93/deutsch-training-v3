import { mkdtempSync, readFileSync, renameSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { classes, html } from "./coeur.mjs";
import { pageAtelier } from "./pages.mjs";
import { scriptPalette, scriptPaletteServeur } from "./palette.mjs";
import { styleBoutonsDeuxColonnes } from "./disposition.mjs";

const [fichierCode, fichierAccueil, destination, fichierSecurite, format, argumentSupplementaire] = process.argv.slice(2);
const accueilSeul = fichierCode === "--accueil-seul";
if (!fichierCode || !fichierAccueil || !destination || argumentSupplementaire ||
    (accueilSeul ? fichierSecurite : !fichierSecurite) || (format && format !== "--script-unique")) {
  console.error("Usage : node apps/admin-sheets/listes/preparer.mjs Code.gs Index.html dossier-candidat Security.gs [--script-unique]");
  console.error("        node apps/admin-sheets/listes/preparer.mjs --accueil-seul Index.html dossier-candidat");
  process.exit(2);
}

function modifier(texte, original, changement) {
  if (texte.split(original).length !== 2) throw Error(`Source à vérifier. Repère attendu : ${original}`);
  return texte.replace(original, () => changement);
}

let accueil = readFileSync(fichierAccueil, "utf8");
const selectClasse = accueil.match(/(<select id="classe" required>\s*<option value="">Choisis ta classe<\/option>)[\s\S]*?(?=<\/select>)/);
if (!selectClasse) throw Error("Source à vérifier : choix de la classe à la connexion.");
const optionsClasse = classes.map(classe => `      <option>${html(classe)}</option>`).join("\n");
accueil = modifier(accueil, selectClasse[0], `${selectClasse[1]}\n${optionsClasse}\n    `);
accueil = modifier(accueil, '<script src="/api.js"></script>',
  '<script src="/listes-eleve.js"></script>\n<script src="/api.js"></script>\n<script>dtChargerPaletteEleve();</script>');
const niveauPanel = accueil.match(/<section id="niveauPanel" hidden>[\s\S]*?<\/section>/)?.[0];
const veganes = niveauPanel?.match(/<button id="veganesButton"[\s\S]*?<\/button>/)?.[0];
const niveaux = accueil.match(/<nav id="niveaux"[^>]*>[\s\S]*?<\/nav>/)?.[0];
const afficherNiveau = accueil.match(/function afficherNiveau\(classe\) \{[\s\S]*?\n\}/)?.[0];
const retourAccueil = accueil.match(/async function retourAccueil\(\) \{[\s\S]*?\n\}/)?.[0];
if (!veganes || !niveaux || !afficherNiveau || !retourAccueil) throw Error("Source à vérifier : navigation des modules par classe.");
accueil = modifier(accueil, niveaux, "");
accueil = modifier(accueil, niveauPanel, `<section id="listesPubliees" aria-labelledby="titreListesPubliees" hidden>
  <h2 id="titreListesPubliees">Listes de ma classe</h2>
  <div id="boutonsListes">
    ${modifier(veganes, "50 mots et expressions · 3 parties", '<span data-module-detail>50 mots et expressions · 3 parties</span>')}
  </div>
</section>`);
accueil = modifier(accueil, "156 mots · 10 semaines", '<span data-module-detail>156 mots · 10 semaines</span>');
accueil = modifier(accueil, "'terminale 2': 'terminale'", `'terminale 2': 'terminale',
    'prepa 1': 'prepa',
    'prepa 2': 'prepa',
    'cpge 1': 'prepa',
    'cpge 2': 'prepa'`);
accueil = modifier(accueil, afficherNiveau, `function afficherNiveau(classe, conserver) {
  dtAfficherListes(session, niveauClasse(classe), conserver);
}`);
const commandesAccueil = ["#accueil", "#pinForm", "#installDialog[open]"];
accueil = modifier(accueil, "</style>", `
${styleBoutonsDeuxColonnes([...commandesAccueil, "#boutonsListes"], commandesAccueil)}
#accueil .module :is(h2,strong){display:block;font-size:1.05rem}
#accueil .module :is(p,span){font-size:.875rem}
#accueil .module p{margin:.3rem 0 0}
</style>`);
accueil = modifier(accueil, "function effacerSession() {", "function effacerSession() {\n  dtMasquerListes();");
accueil = modifier(accueil, "function accueil(r) {\n\n  classeConnectee = r.classe;\n\n  afficherNiveau(classeConnectee);", `function accueil(r, actualiser = false) {
  const conserver = actualiser && classeConnectee === r.classe;
  classeConnectee = r.classe;
  afficherNiveau(classeConnectee, conserver);`);
accueil = modifier(accueil, "function afficherConnexion(message) {", "function afficherConnexion(message) {\n  fermerModule();");
accueil = modifier(accueil, "let moduleEnCours = false;", "let moduleEnCours = false;\nlet positionAccueil = 0;");
accueil = modifier(accueil, retourAccueil, `function fermerModule() {
  const frame = el('moduleFrame');
  if (frame) {
    frame.removeAttribute('id');
    frame.hidden = true;
    const retirer = () => frame.remove();
    Promise.resolve().then(() => frame.contentWindow?.dtTerminerModule?.()).then(retirer, retirer);
  }

  el('moduleView').hidden = true;
  el('principal').hidden = false;
  moduleEnCours = false;
  el('moduleButton').disabled = false;
  el('veganesButton').disabled = false;
}

async function retourAccueil() {
  if (!el('moduleFrame')) return;
  const sessionRetour = session;
  fermerModule();
  window.scrollTo(0, positionAccueil);

  try {
    const r = await dtApi('verifierSession', {session: sessionRetour});
    if (session !== sessionRetour) return;
    if (r.ok) accueil(r, true);
    else afficherConnexion(r.message || 'Session expirée.');
  } catch(e) {
    if (session === sessionRetour) el('moduleMessage').textContent = 'Connexion momentanément indisponible.';
  }
}`);
accueil = modifier(accueil, "  if (typeof pending !== 'undefined') {\n    await pending;",
  `  if (typeof stopBlast === 'function') stopBlast();
  if (typeof panel !== 'undefined') panel.replaceChildren();

  if (typeof pending !== 'undefined') {
    await pending;`);
accueil = modifier(accueil, "module !== 'VeganesLeben'\n  )", "module !== 'VeganesLeben' && !module.startsWith('liste:')\n  )");
accueil = modifier(accueil, "  moduleEnCours = true;", "  const sessionModule = session;\n  moduleEnCours = true;");
accueil = modifier(accueil, "const r = await dtApi('ouvrirModule', {\n      session,\n      module\n    });", `const liste = module.startsWith('liste:') ? module.slice(6) : '';
    const r = liste ? await dtApi('dtOuvrirListe', {session: sessionModule, liste}) : await dtApi('ouvrirModule', {session: sessionModule, module});
    if (session !== sessionModule) return;`);
accueil = modifier(accueil, "  } catch(e) {\n\n    moduleEnCours = false;",
  "  } catch(e) {\n\n    if (session !== sessionModule) return;\n    moduleEnCours = false;");
accueil = modifier(accueil, "    el('frameHost').replaceChildren(frame);",
  "    positionAccueil = window.scrollY;\n    el('frameHost').append(frame);");
accueil = modifier(accueil, "balise => BRIDGE + balise", "balise => (liste ? dtPontPourListe(BRIDGE, liste, r.versionMots) : BRIDGE) + balise");

const lire = nom => readFileSync(new URL(nom, import.meta.url), "utf8");
const fichiers = [
  ["hosting/index.html", accueil],
  ["hosting/listes-eleve.js", `${scriptPalette}\n${lire("./listes-eleve.js")}`],
];

if (!accueilSeul) {
  let securite = readFileSync(fichierSecurite, "utf8");
  const filtreClasses = "if (!p || !DT_LISTES.classes.some(niveau => dtNormaliserClasse_(niveau) === c)) return refus;";
  const classeSaisie = "const c = dtNormaliserClasse_(classe);";
  const classeClasseur = "dtNormaliserClasse_(ligne[2]) === c &&";
  if (![filtreClasses, classeSaisie, classeClasseur].every(repere => securite.includes(repere))) {
    securite = modifier(securite, "const c = normaliser_(classe);", classeSaisie);
    securite = modifier(securite, "normaliser_(ligne[2]) === c &&", classeClasseur);
    securite = modifier(securite,
      "if (!p || ![\n    'seconde',\n    'premiere 1',\n    'premiere 2',\n    'terminale 1',\n    'terminale 2'\n  ].includes(c)) return refus;",
      filtreClasses);
  }
  fichiers.push(["apps-script/Security.gs", securite]);

  let code = readFileSync(fichierCode, "utf8");
  code = modifier(code, "function doGet() {", 'function doGet(e) {\n  if (e?.parameter?.atelier === "1") return dtAtelierListes_();');
  code = modifier(code, "  const page = HtmlService.createTemplateFromFile(fichier);", `  const etat = dtControleModuleHistorique_(fichier, eleve);
  const page = HtmlService.createTemplateFromFile(fichier);`);
  code = modifier(code, "return page.evaluate().getContent();",
    "return dtAppliquerPalettePage_(DT_LISTES.rendreModuleHistorique(page.evaluate().getContent(), etat ?? {}), fichier);");
  code = modifier(code, "    if (d.action === 'connexion') {", `    if (DT_ACTIONS_LISTES.includes(d.action)) {
      return reponseJSON_(dtTraiterActionListes_(d));
    }

    if (d.action === 'connexion') {`);

  const coeur = ["./disposition.mjs", "./impression.mjs", "./coeur.mjs"].map(nom =>
    lire(nom).replace(/^import .*\r?\n/gm, "").replace(/^export /gm, "")).join("\n");
  const socle = `const DT_LISTES = (() => {
${coeur}
${scriptPaletteServeur}
return { classes, classesPrepa, lireListe, rendreListe, taillesParties, lireSourceHistorique, lireEditionParties, lireEditionHistorique, rendreModuleHistorique, normaliserCouleur, normaliserApparence, cssPalette, repererActiviteDansModule };
})();\n`;
  const scriptAtelier = `<script>
${lire("./atelier.js")}
${lire("./palette-atelier.js")}
brancherPaletteAtelier(
  () => new Promise((resoudre, rejeter) => google.script.run.withSuccessHandler(resoudre)
    .withFailureHandler(rejeter).dtTransportPalette()),
  palette => new Promise((resoudre, rejeter) => google.script.run.withSuccessHandler(resoudre)
    .withFailureHandler(rejeter).dtEnregistrerPalette(palette))
);
brancherAtelier((url, saisie) => new Promise((resoudre, rejeter) => {
  const inventaire = url.endsWith("/catalogue");
  const googleApps = google.script.run
    .withSuccessHandler(resultat => resoudre(inventaire ? { listes: resultat } : { liste: resultat }))
    .withFailureHandler(rejeter);
  if (inventaire) googleApps.dtInventaireListes();
  else if (url.endsWith("/charger")) googleApps.dtChargerListe(saisie);
  else if (url.endsWith("/visibilite")) googleApps.dtChangerVisibiliteListe(saisie);
  else if (url.endsWith("/supprimer")) googleApps.dtSupprimerListe(saisie);
  else if (url.endsWith("/apercu")) googleApps.dtPrevisualiserListe(saisie);
  else googleApps.dtPublierListe(saisie);
}));
</script>`;
  const atelier = pageAtelier({ production: true, script: scriptAtelier, accueil: "https://dt-7k4m9x2q8v6n3r5w.web.app/" });
  const fonctionsListes = socle + [lire("./IntegrationListes.gs"), lire("./SuiviListes.gs"), lire("./SuiviClasses.gs")].join("\n");
  fichiers.push(["apps-script/TableauDeBord.gs", lire("./TableauDeBord.gs")]);
  if (format === "--script-unique") {
    const fonctionsAvecAtelier = modifier(fonctionsListes,
      'HtmlService.createHtmlOutputFromFile("AtelierListes")',
      `HtmlService.createHtmlOutput(${JSON.stringify(atelier)})`);
    fichiers.push(["apps-script/Code.gs", code + "\n" + fonctionsAvecAtelier]);
  } else {
    fichiers.push(
      ["apps-script/Code.gs", code],
      ["apps-script/ListesAjoutees.gs", fonctionsListes],
      ["apps-script/AtelierListes.html", atelier],
    );
  }
}

const sortie = resolve(destination);
if (existsSync(sortie)) throw Error("Choisis un dossier de sortie neuf.");
const staging = mkdtempSync(join(dirname(sortie), `.${basename(sortie)}-`));
if (!accueilSeul) mkdirSync(join(staging, "apps-script"));
mkdirSync(join(staging, "hosting"));
for (const [chemin, contenu] of fichiers) {
  writeFileSync(join(staging, chemin), contenu, { mode: 0o600 });
}
renameSync(staging, sortie);
console.log(`Fichiers préparés dans ${sortie}`);
