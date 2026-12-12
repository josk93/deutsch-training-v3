export const couleursPalette = [
  { cle: "fond", libelle: "Fond des pages", origine: "#f0f2dc" },
  { cle: "panneaux", libelle: "Panneaux et formulaires", origine: "#ffffff" },
  { cle: "entetes", libelle: "Bandeaux et titres", origine: "#e5ed83" },
  { cle: "listes", libelle: "Cartes des listes", origine: "#b4c36e" },
  { cle: "activites", libelle: "Boutons et exercices", origine: "#648b51" },
  { cle: "jeux", libelle: "Jeux", origine: "#9bb9d5" },
  { cle: "tests", libelle: "Tests et révisions", origine: "#244f7b" },
];

export const nuancierOrigine = [
  "#e3e9d8", "#ffffff", "#f5df9b", "#a8c8a0", "#d5dfad", "#c4d5ba", "#9bb9d5", "#b8cce8",
  "#ad4932", "#304da6", "#e8e8dc", "#397eab", "#38723b", "#648b51", "#a5b653", "#60b9ad",
  "#bed35e", "#86c5e5", "#8fbd61", "#72c6cd", "#69a978", "#70a9d1", "#79b99c", "#648eae",
  "#d5a28c", "#e4bd91", "#b7c8a9", "#9cabbc", "#76944c", "#c8daa6", "#fbf5db", "#ffd21f",
  "#c0b6ac", "#f1dc99", "#9fdfe0", "#6a951f", "#91b472", "#c0d1c7", "#407178", "#d3e458", "#a6b1e7",
];

// Pour ajouter une activité, utiliser sa clé dans data-dt-activite ou renseigner les sélecteurs du gabarit historique.
export const activitesPalette = [
  { cle: "vocabulaire", libelle: "Liste de vocabulaire", famille: "activites", ancien: ['nav button[onclick="list()"]'], suivi: "^Liste des mots" },
  { cle: "cartes", libelle: "Cartes mémoire", famille: "activites", ancien: ['nav button[onclick="cards()"]'], suivi: "^Cartes mémoire" },
  { cle: "phrases", libelle: "Former des phrases", famille: "activites", ancien: [], suivi: "^Former des phrases" },
  { cle: "dire-ecrire", libelle: "Dire ou écrire en allemand", famille: "activites", ancien: ['nav button[onclick="start(\'de\',false)"]'], suivi: "^Exercices.* · de$" },
  { cle: "exercices", libelle: "Révision variée", famille: "activites", ancien: ['nav button[onclick="start(\'mix\',false)"]'], suivi: "^Exercices" },
  { cle: "conjugaison", libelle: "Conjuguer les verbes", famille: "activites", ancien: ["#conjugate"], suivi: "^Conjuguer les verbes" },
  { cle: "jeux", libelle: "Menu des jeux", famille: "jeux", ancien: ["#dtOuvrirJeux", "#gamesMenu"] },
  { cle: "course", libelle: "Jeu de course", famille: "jeux", ancien: ['#gamesMenu button[onclick="blast()"]', "#blastArena button"], suivi: "^Jeu de course" },
  { cle: "intrus", libelle: "Trouve l’intrus", famille: "jeux", ancien: ['#gamesMenu button[onclick="intruder()"]'], suivi: "^Trouve l’intrus" },
  { cle: "paires", libelle: "Jeu de paires", famille: "jeux", ancien: ['#gamesMenu button[onclick="pairs()"]'], suivi: "^Jeu de paires" },
  { cle: "lettres", libelle: "Lettres mélangées", famille: "jeux", ancien: ['#gamesMenu button[onclick="letters()"]'], suivi: "^Lettres mélangées" },
  { cle: "erreurs", libelle: "Revoir mes erreurs", famille: "activites", ancien: ['button[onclick="review()"]'], suivi: "^(Révision des erreurs|Nouvel essai)" },
  { cle: "test-liste", libelle: "Test de cette liste", famille: "tests", ancien: ['button[onclick="weekly()"]', 'button[onclick="testerPartie()"]'], suivi: "^Test (de cette liste|de vocabulaire|hebdomadaire)" },
  { cle: "test-final", libelle: "Test final", famille: "tests", ancien: ['button[onclick="finalTest()"]'], suivi: "^Test final" },
  { cle: "revision-cumulative", libelle: "Révision cumulative", famille: "tests", ancien: [], suivi: "^Révision : mélanger les mots" },
  { cle: "test-cumulatif", libelle: "Révision Basisvokabeln et Veganes Leben", famille: "tests", ancien: [], suivi: "^Révision : mélanger les listes" },
];

export function normaliserCouleur(valeur) {
  if (typeof valeur !== "string" || !/^#[a-f0-9]{6}$/i.test(valeur)) {
    throw Error("Renseigne chaque couleur avec un code hexadécimal à six caractères.");
  }
  return valeur.toLowerCase();
}

export function normaliserPalette(palette) {
  if (palette === null) return null;
  return Object.fromEntries(couleursPalette.map(({ cle }) => [cle, normaliserCouleur(palette?.[cle])]));
}

export function normaliserApparence({ palette = null, activites = {}, nuancier = [] } = {}) {
  return {
    palette: normaliserPalette(palette),
    activites: Object.fromEntries(activitesPalette.flatMap(({ cle }) =>
      activites[cle] == null ? [] : [[cle, normaliserCouleur(activites[cle])]])),
    nuancier: [...new Set(nuancier.map(normaliserCouleur))].filter(couleur => !nuancierOrigine.includes(couleur)),
  };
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
  :root body :is(section,.panel,dialog,#atelier,#apercu,#paletteAtelier,#cumWarning,#blastArena,#blastPrompt,.weekprogress) {
    background: var(--dt-panneaux) !important;
    color: var(--dt-texte-panneaux) !important;
    border-color: color-mix(in srgb,var(--dt-texte-panneaux) 35%,transparent) !important;
  }
  :root body :where(header,#weekHeading,#panel h2) {
    background: var(--dt-entetes) !important;
    color: var(--dt-texte-entetes) !important;
  }
  :root body :where(button,#installLink,#progressStudent summary) {
    background: var(--dt-activites) !important;
    color: var(--dt-texte-activites) !important;
    border-color: color-mix(in srgb,var(--dt-texte-activites) 35%,transparent) !important;
    box-shadow: none !important;
  }
  :root body :is(.module,#homeWeeks button) {
    background: var(--dt-listes) !important;
    color: var(--dt-texte-listes) !important;
    border-color: color-mix(in srgb,var(--dt-texte-listes) 35%,transparent) !important;
  }
  :root body :is(#dtOuvrirJeux,#gamesMenu,#gamesMenu .gamegrid button,#blastArena button) {
    background: var(--dt-jeux) !important;
    color: var(--dt-texte-jeux) !important;
    border-color: color-mix(in srgb,var(--dt-texte-jeux) 35%,transparent) !important;
  }
  :root body #gamesMenu .gamegrid button { border: 1px solid currentColor !important; }
  :root body :is(#homeFinal,#teilTest,#homeCumulative,#cumulative,#cumStart,button[onclick="weekly()"],button[onclick="finalTest()"],button[onclick="testerPartie()"]) {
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

export function cssPalette(palette, activites = {}, couleurListe = null) {
  const declarations = Object.entries(normaliserPalette(palette) ?? {}).map(([cle, valeur]) =>
    `--dt-${cle}:${valeur};--dt-texte-${cle}:${texteContraste(valeur)};`).join("");
  const couleurCSS = (selecteurs, couleur) => {
    const fond = normaliserCouleur(couleur);
    const cible = `:root body :is(${selecteurs.join(",")})`;
    return `${cible}{background:${fond}!important;color:${texteContraste(fond)}!important}\n${cible} small{color:inherit!important}`;
  };
  const personnalisation = activitesPalette.flatMap(({ cle, ancien }) => activites[cle] ? [
    couleurCSS([`[data-dt-activite="${cle}"]`, `#panel[data-dt-activite-active="${cle}"] h2`, ...ancien], activites[cle]),
  ] : []);
  if (couleurListe) personnalisation.push(couleurCSS(["#weekHeading", "main > header"], couleurListe));
  return (declarations ? `:root{${declarations}}\n${stylePalette}` : "") +
    (personnalisation.length ? `\n@media screen{\n${personnalisation.join("\n")}\n}` : "");
}

function afficherPalette(palette, activites) {
  const regles = document.getElementById("dt-palette") ?? document.createElement("style");
  regles.id = "dt-palette";
  regles.textContent = cssPalette(palette, activites);
  document.head.append(regles);
  const barre = document.querySelector('meta[name="theme-color"]');
  if (barre) {
    barre.dataset.origine ??= barre.content;
    barre.content = palette?.fond ?? barre.dataset.origine;
  }
}

function colorerElement(element, couleur) {
  if (couleur) {
    const fond = normaliserCouleur(couleur);
    element.style.setProperty("background-color", fond, "important");
    element.style.setProperty("color", texteContraste(fond), "important");
  } else {
    element.style.removeProperty("background-color");
    element.style.removeProperty("color");
  }
}

export function repererActiviteDansModule(page) {
  const suivi = activitesPalette.filter(activite => activite.suivi).map(({ cle, suivi }) => [cle, suivi]);
  return page.replace("function beginActivity(label,total){", `
const dtSuiviActivitesPalette = ${JSON.stringify(suivi)}.map(([cle, motif]) => [cle, new RegExp(motif)]);
function beginActivity(label,total){
  const activitePalette = dtSuiviActivitesPalette.find(([, motif]) => motif.test(label));
  if (activitePalette) panel.dataset.dtActiviteActive = activitePalette[0];
  else delete panel.dataset.dtActiviteActive;
`);
}

export const scriptPaletteServeur = `const couleursPalette = ${JSON.stringify(couleursPalette)};
const activitesPalette = ${JSON.stringify(activitesPalette)};
const nuancierOrigine = ${JSON.stringify(nuancierOrigine)};
const stylePalette = ${JSON.stringify(stylePalette)};
${[normaliserCouleur, normaliserPalette, normaliserApparence, texteContraste, cssPalette, repererActiviteDansModule].join("\n")}`;

export const scriptPalette = `${scriptPaletteServeur}\n${afficherPalette}\n${colorerElement}`;
