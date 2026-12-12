import { readFileSync } from "node:fs";
import { pageAtelier } from "./pages.mjs";
import { scriptPaletteServeur } from "./palette.mjs";

const lire = nom => readFileSync(new URL(nom, import.meta.url), "utf8");

export function assemblerListesAppsScript() {
  const coeur = ["./disposition.mjs", "./impression.mjs", "./pluriels.mjs", "./exercices-phrases.mjs", "./phrases.mjs", "./coeur.mjs"].map(nom =>
    lire(nom).replace(/^(?:import .*|export \{[^}]+\};)\r?\n/gm, "").replace(/^export /gm, "")).join("\n");
  const socle = `const DT_LISTES = (() => {
${coeur}
${scriptPaletteServeur}
return { classes, classesPrepa, lireListe, rendreListe, taillesParties, lireSourceHistorique, lireEditionParties, lireEditionHistorique, rendreModuleHistorique, normaliserCouleur, normaliserApparence, cssPalette, repererActiviteDansModule, sansIndicationsPluriel };
})();\n`;
  const scriptAtelier = `<script>
${lire("./atelier.js")}
${lire("./palette-atelier.js")}
${lire("./organisation-atelier.js")}
brancherOrganisationAccueil(
  () => new Promise((resoudre, rejeter) => google.script.run.withSuccessHandler(resoudre)
    .withFailureHandler(rejeter).dtOrganisationAccueil()),
  saisie => new Promise((resoudre, rejeter) => google.script.run.withSuccessHandler(resoudre)
    .withFailureHandler(rejeter).dtModifierOrganisationAccueil(saisie))
);
brancherPaletteAtelier(
  () => new Promise((resoudre, rejeter) => google.script.run.withSuccessHandler(resoudre)
    .withFailureHandler(rejeter).dtTransportPalette()),
  palette => new Promise((resoudre, rejeter) => google.script.run.withSuccessHandler(resoudre)
    .withFailureHandler(rejeter).dtEnregistrerPalette(palette))
);
brancherAtelier((url, saisie) => new Promise((resoudre, rejeter) => {
  const inventaire = url.endsWith("/catalogue");
  const traduction = url.endsWith("/traduire");
  const googleApps = google.script.run
    .withSuccessHandler(resultat => resoudre(inventaire ? { listes: resultat } : traduction ? { traductions: resultat } : { liste: resultat }))
    .withFailureHandler(rejeter);
  if (inventaire) googleApps.dtInventaireListes();
  else if (url.endsWith("/charger")) googleApps.dtChargerListe(saisie);
  else if (url.endsWith("/visibilite")) googleApps.dtChangerVisibiliteListe(saisie);
  else if (url.endsWith("/supprimer")) googleApps.dtSupprimerListe(saisie);
  else if (url.endsWith("/apercu")) googleApps.dtPrevisualiserListe(saisie);
  else if (traduction) googleApps.dtTraduireListeAllemande(saisie);
  else googleApps.dtPublierListe(saisie);
}));
</script>`;
  const atelier = pageAtelier({ production: true, script: scriptAtelier, accueil: "https://dt-7k4m9x2q8v6n3r5w.web.app/" });
  const fonctionsListes = socle + [lire("./IntegrationListes.gs"), lire("./SuiviListes.gs"), lire("./SuiviClasses.gs")].join("\n");
  const repereAtelier = 'HtmlService.createHtmlOutputFromFile("AtelierListes")';
  if (fonctionsListes.split(repereAtelier).length !== 2) throw Error("Source à vérifier : chargement de l’atelier.");
  const fonctionsAvecAtelier = fonctionsListes.replace(repereAtelier, () => `HtmlService.createHtmlOutput(${JSON.stringify(atelier)})`);
  return { fonctionsListes, atelier, fonctionsAvecAtelier };
}
