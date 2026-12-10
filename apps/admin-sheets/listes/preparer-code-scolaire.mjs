import { readFileSync, writeFileSync } from "node:fs";
import { assemblerListesAppsScript } from "./assemblage-apps-script.mjs";

const [classeur, destination, revision, supplement] = process.argv.slice(2);
if (!/^[\w-]{25,}$/.test(classeur ?? "") || !destination || !/^[a-f0-9]{7,40}$/.test(revision ?? "") || supplement) {
  throw Error("Usage : node preparer-code-scolaire.mjs ID_CLASSEUR Code.gs.txt REVISION");
}

const modele = readFileSync(new URL("./Code.scolaire.gs", import.meta.url), "utf8");
const prefixe = modele.replace("IDENTIFIANT_CLASSEUR", classeur);
if (prefixe === modele) throw Error("Identifiant de classeur introuvable dans le modèle scolaire.");

const { fonctionsAvecAtelier } = assemblerListesAppsScript();
const repere = 'if (demande.action === "dtPalette") return { ok: true, palette: dtLireApparence_().palette };';
if (fonctionsAvecAtelier.split(repere).length !== 2) throw Error("Source à vérifier : réponse publique de la palette.");
const code = prefixe + "\n" + fonctionsAvecAtelier.replace(repere,
  `if (demande.action === "dtPalette") return { ok: true, palette: dtLireApparence_().palette, revision: "${revision}" };`);

writeFileSync(destination, code, { encoding: "utf8", mode: 0o600, flag: "wx" });
