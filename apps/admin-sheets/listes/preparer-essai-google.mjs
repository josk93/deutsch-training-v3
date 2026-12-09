import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [candidat, destination] = process.argv.slice(2);
if (!candidat || !destination) {
  console.error("Usage : node preparer-essai-google.mjs dossier-candidat fichier-Code.gs");
  process.exit(2);
}

const lire = nom => readFileSync(join(candidat, "apps-script", nom), "utf8");
const sheetId = lire("Code.gs").match(/^const SHEET_ID = '([\w-]{25,})';$/m)?.[1];
if (!sheetId) throw Error("Renseigner l’identifiant du classeur d’essai dans la copie locale.");

const integration = lire("ListesAjoutees.gs");
const debutParcoursEleve = integration.indexOf("function dtListesPourEleve_(");
const origineAtelier = 'HtmlService.createHtmlOutputFromFile("AtelierListes")';
if (debutParcoursEleve < 0 || !integration.slice(0, debutParcoursEleve).includes(origineAtelier)) {
  throw Error("L’assemblage du candidat doit être vérifié.");
}

const atelier = lire("AtelierListes.html");
const codeAtelier = integration.slice(0, debutParcoursEleve)
  .replace(/^const DT_MODULES_HISTORIQUES = \[[\s\S]*?\n\];/m, "const DT_MODULES_HISTORIQUES = [];")
  .replace(origineAtelier, () => `HtmlService.createHtmlOutput(${JSON.stringify(atelier)})`);

writeFileSync(destination, `const SHEET_ID = ${JSON.stringify(sheetId)};

function dtActiverEssai() {
  const feuille = SpreadsheetApp.openById(SHEET_ID).getSheetByName("Eleves");
  const attendus = [
    ["eleve-a", "Camille", "Seconde", "oui", "0257"],
    ["eleve-b", "Camille", "Première 1", "oui", "0348"],
  ];
  const profils = feuille?.getDataRange().getDisplayValues().slice(1);
  if (JSON.stringify(profils) !== JSON.stringify(attendus)) {
    throw Error("Vérifier l’onglet Eleves du classeur d’essai et les deux PIN avec zéro initial.");
  }
  const email = Session.getActiveUser().getEmail();
  if (!email) throw Error("Google ne transmet pas le compte qui exécute ce script.");
  const proprietes = PropertiesService.getScriptProperties();
  const compte = proprietes.getProperty("DT_EMAIL_ENSEIGNANT");
  if (compte && compte !== email) throw Error("Le compte d’essai est déjà configuré.");
  proprietes.setProperty("DT_EMAIL_ENSEIGNANT", email);
  console.log("Atelier prêt. Les deux comptes fictifs ont été vérifiés.");
}

function doGet() {
  return dtAtelierListes_();
}

${codeAtelier}`, { mode: 0o600, flag: "wx" });
