export const couleursPalette = [
  { cle: "fond", libelle: "Fond des pages", origine: "#f0f2dc" },
  { cle: "panneaux", libelle: "Panneaux et formulaires", origine: "#ffffff" },
  { cle: "entetes", libelle: "Bandeaux et titres", origine: "#e5ed83" },
  { cle: "listes", libelle: "Cartes des listes", origine: "#b4c36e" },
  { cle: "activites", libelle: "Boutons et exercices", origine: "#648b51" },
  { cle: "jeux", libelle: "Jeux", origine: "#9bb9d5" },
  { cle: "tests", libelle: "Tests et révisions", origine: "#244f7b" },
];

export function normaliserPalette(palette) {
  if (palette === null) return null;
  return Object.fromEntries(couleursPalette.map(({ cle }) => {
    const valeur = palette?.[cle];
    if (typeof valeur !== "string" || !/^#[a-f0-9]{6}$/i.test(valeur)) {
      throw Error("Renseigne chaque couleur avec un code hexadécimal à six caractères.");
    }
    return [cle, valeur.toLowerCase()];
  }));
}

function texteContraste(couleur) {
  const canaux = [1, 3, 5].map(position => {
    const canal = parseInt(couleur.slice(position, position + 2), 16) / 255;
    return canal <= 0.04045 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * canaux[0] + 0.7152 * canaux[1] + 0.0722 * canaux[2];
  return (luminance + 0.05) / 0.05 >= 1.05 / (luminance + 0.05) ? "#000000" : "#ffffff";
}

export const stylePalette = `
@media screen {
  :root body {
    background: var(--dt-fond) !important;
    color: var(--dt-texte-fond) !important;
  }
  :root body :is(section,.panel,dialog,#atelier,#apercu,#paletteAtelier,#cumWarning,#blastArena,#blastPrompt,.weekprogress,.exemple-palette) {
    background: var(--dt-panneaux) !important;
    color: var(--dt-texte-panneaux) !important;
    border-color: color-mix(in srgb,var(--dt-texte-panneaux) 35%,transparent) !important;
  }
  :root body :is(header,#weekHeading,#panel h2,.exemple-entete) {
    background: var(--dt-entetes) !important;
    color: var(--dt-texte-entetes) !important;
  }
  :root body :where(button,#installLink,#progressStudent summary,.exemple-activite) {
    background: var(--dt-activites) !important;
    color: var(--dt-texte-activites) !important;
    border-color: color-mix(in srgb,var(--dt-texte-activites) 35%,transparent) !important;
    box-shadow: none !important;
  }
  :root body :is(.module,#homeWeeks button,.exemple-liste) {
    background: var(--dt-listes) !important;
    color: var(--dt-texte-listes) !important;
    border-color: color-mix(in srgb,var(--dt-texte-listes) 35%,transparent) !important;
  }
  :root body :is(#gamesMenu,#gamesMenu .gamegrid button,#blastArena button,.exemple-jeu) {
    background: var(--dt-jeux) !important;
    color: var(--dt-texte-jeux) !important;
    border-color: color-mix(in srgb,var(--dt-texte-jeux) 35%,transparent) !important;
  }
  :root body #gamesMenu .gamegrid button { border: 1px solid currentColor !important; }
  :root body :is(#homeFinal,#teilTest,#homeCumulative,#cumulative,button[onclick="weekly()"],button[onclick="finalTest()"],button[onclick="testerPartie()"],.exemple-test) {
    background: var(--dt-tests) !important;
    color: var(--dt-texte-tests) !important;
    border-color: color-mix(in srgb,var(--dt-texte-tests) 35%,transparent) !important;
  }
  :root body :is(input:not([type=color],[type=checkbox],[type=radio]),select,select option,textarea) {
    background: var(--dt-panneaux) !important;
    color: var(--dt-texte-panneaux) !important;
    border-color: color-mix(in srgb,var(--dt-texte-panneaux) 55%,transparent) !important;
  }
  :root body :is(a,small,#weekHeading small,#gamesMenu small) { color: inherit !important; }
  :root body :is(#supprimerListe,#validerConfirmation.danger) { background: #953f30 !important; color: white !important; }
  :root body :is(.bad,#message:not(:empty),#pinMessage:not(:empty),#moduleMessage:not(:empty)) {
    background: #fff0ec !important; color: #84291e !important;
  }
  :root body .good { background: #e8f7ea !important; color: #1e522d !important; }
  :root body progress { background: var(--dt-listes); accent-color: var(--dt-tests); }
  :root body progress::-webkit-progress-bar { background: var(--dt-listes); }
  :root body progress::-webkit-progress-value { background: var(--dt-tests); }
  :root body progress::-moz-progress-bar { background: var(--dt-tests); }
  :root body :is(button,a,input,select,textarea,summary):focus-visible {
    outline: 2px solid #fff;
    outline-offset: 2px;
    box-shadow: 0 0 0 4px #000 !important;
  }
}
`;

export function cssPalette(palette) {
  if (!palette) return "";
  const couleurs = normaliserPalette(palette);
  const declarations = Object.entries(couleurs).map(([cle, valeur]) =>
    `--dt-${cle}:${valeur};--dt-texte-${cle}:${texteContraste(valeur)};`).join("");
  return `:root{${declarations}}\n${stylePalette}`;
}

function afficherPalette(palette) {
  const regles = document.getElementById("dt-palette") ?? document.createElement("style");
  regles.id = "dt-palette";
  regles.textContent = cssPalette(palette);
  document.head.append(regles);
  const barre = document.querySelector('meta[name="theme-color"]');
  if (barre) {
    barre.dataset.origine ??= barre.content;
    barre.content = palette?.fond ?? barre.dataset.origine;
  }
}

export const scriptPaletteServeur = `const couleursPalette = ${JSON.stringify(couleursPalette)};
const stylePalette = ${JSON.stringify(stylePalette)};
${[normaliserPalette, texteContraste, cssPalette].join("\n")}`;

export const scriptPalette = `${scriptPaletteServeur}\n${afficherPalette}`;
