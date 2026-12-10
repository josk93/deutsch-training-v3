import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [candidat, destination] = process.argv.slice(2);
if (!candidat || !destination) {
  console.error("Usage : node preparer-parcours-google.mjs dossier-candidat fichier-Code.gs");
  process.exit(2);
}

const serveur = nom => readFileSync(join(candidat, "apps-script", nom), "utf8");
const accueil = nom => readFileSync(join(candidat, "hosting", nom), "utf8");

function remplacer(texte, original, changement) {
  if (texte.split(original).length !== 2) throw Error(`Source à vérifier : ${original}`);
  return texte.replace(original, () => changement);
}

const clientGoogle = `function dtApi(action, args = {}) {
  return new Promise((succes, echec) => {
    google.script.run.withSuccessHandler(succes).withFailureHandler(echec)
      .dtTransportEssai(JSON.stringify({ action, ...args }));
  });
}`;

let index = accueil("index.html");
index = remplacer(index, '<script src="/listes-eleve.js"></script>', `<script>\n${accueil("listes-eleve.js")}\n</script>`);
index = remplacer(index, '<script src="/api.js"></script>', `<script>\n${clientGoogle}\n</script>`);
index = remplacer(index, '<script src="/api.js"><\\/script>', '<script>function dtApi(...args) { return window.parent.dtApi(...args); }<\\/script>');
index = remplacer(index, "  location.replace('/');", "  afficherConnexion('');");
index = index.replace(/^<link rel="(?:manifest|apple-touch-icon)"[^>]+>\n/gm, "");
index = index.replace(/\nif \('serviceWorker' in navigator\) \{[^}]+\}\n/, "\n");
const icone = readFileSync(join(candidat, "hosting", "icon-192.png")).toString("base64");
index = remplacer(index, 'src="/icon-192.png"', `src="data:image/png;base64,${icone}"`);

const pages = JSON.stringify({
  Index: index,
  AtelierListes: serveur("AtelierListes.html"),
  Basisvokabeln: serveur("Basisvokabeln.html"),
  VeganesLeben: serveur("VeganesLeben.html"),
});
let code = serveur("Code.gs");
if (!/^const SHEET_ID = '[\w-]{25,}';$/m.test(code)) {
  throw Error("Renseigner l’identifiant du classeur d’essai dans la copie locale.");
}
code = remplacer(code, "  if (e?.parameter?.atelier === \"1\") return dtAtelierListes_();",
  `  if (!dtAccesEnseignant_() || e?.parameter?.eleve !== "1") return dtAtelierListes_();`);
code = remplacer(code, "HtmlService.createHtmlOutputFromFile('Index')", "HtmlService.createHtmlOutput(DT_PAGES_ESSAI.Index)");
code = remplacer(code, "HtmlService.createTemplateFromFile(fichier)", "HtmlService.createTemplate(DT_PAGES_ESSAI[fichier])");
code = remplacer(code, "function doPost(e)", "function dtTraiterRequeteEssai_(e)");

let listes = serveur("ListesAjoutees.gs");
listes = remplacer(listes, 'HtmlService.createHtmlOutputFromFile("AtelierListes")',
  "HtmlService.createHtmlOutput(DT_PAGES_ESSAI.AtelierListes)");
listes = remplacer(listes, 'HtmlService.createTemplateFromFile("Basisvokabeln")',
  "HtmlService.createTemplate(DT_PAGES_ESSAI.Basisvokabeln)");
listes = remplacer(listes, "HtmlService.createTemplateFromFile(historique.id)", "HtmlService.createTemplate(DT_PAGES_ESSAI[historique.id])");
listes = remplacer(listes, "HtmlService.createTemplateFromFile(module.id).getRawContent()", "DT_PAGES_ESSAI[module.id]");

const passerelle = `function dtTransportEssai(contenu) {
  if (!dtAccesEnseignant_()) throw Error("Accès au projet de test requis.");
  return JSON.parse(dtTraiterRequeteEssai_({ postData: { contents: contenu } }).getContent());
}`;
const historiques = ["Security.gs", "GestionPIN.gs", "Suivi.gs", "SuiviVeganesLeben.gs"].map(serveur);
const tableau = existsSync(join(candidat, "apps-script", "TableauDeBord.gs")) ? [serveur("TableauDeBord.gs")] : [];
writeFileSync(destination, [code, passerelle, listes, ...historiques, ...tableau, `const DT_PAGES_ESSAI = ${pages};\n`].join("\n\n"),
  { mode: 0o600, flag: "wx" });
