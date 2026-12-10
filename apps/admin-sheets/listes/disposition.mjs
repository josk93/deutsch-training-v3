export function styleBoutonsDeuxColonnes(selecteurs, contenusEnPleineLargeur = []) {
  const groupes = `:is(${selecteurs.join(",")})`;
  const contenus = contenusEnPleineLargeur.length ? `
:is(${contenusEnPleineLargeur.join(",")}) > :not(button) {
  grid-column: 1 / -1;
  min-inline-size: 0;
}` : "";
  return `
${groupes}:not([hidden]) {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: .5rem;
  min-inline-size: 0;
}
${groupes} > button {
  box-sizing: border-box;
  inline-size: 100%;
  min-inline-size: 0;
  min-block-size: 44px;
  margin: 0;
  padding: .55rem .65rem;
  white-space: normal;
  overflow-wrap: anywhere;
}
${groupes} > button[hidden] { display: none; }
${contenus}`;
}

export function styleBoutonsModule() {
  const contenus = ["body:not(.in-week) #homeActions", "#panel:not(:empty)", "#options", "#answer", "#back", "#cumWarning"];
  return styleBoutonsDeuxColonnes([
    ...contenus,
    "body.in-week nav", "#homeWeeks", ".actions-revision", ".gamegrid", "#speedButtons",
  ], contenus) + `
.actions-revision {
  grid-column: 1 / -1;
  margin-block-start: .25rem;
  padding-block-start: .35rem;
  border-top: 1px solid color-mix(in srgb, currentColor 25%, transparent);
}
body.in-week nav #gamesMenu {
  min-inline-size: 0;
  overflow-wrap: anywhere;
}
body.in-week nav #gamesMenu[open] { grid-column: 1 / -1; }
#speedButtons { inline-size: 100%; }
#answer input:not([type="radio"]), #answer fieldset {
  box-sizing: border-box;
  inline-size: 100%;
  min-inline-size: 0;
}
.gamegrid > div { min-inline-size: 0; }
.gamegrid :is(#left,#right) button {
  box-sizing: border-box;
  inline-size: 100%;
  margin: .25rem 0;
  white-space: normal;
  overflow-wrap: anywhere;
}
#panel:not(:empty) { row-gap: .35rem; }
#panel > :is(h2,h3,p) { margin-block: .35rem; }
#panel > p:empty, #answer > small:empty { display: none; }
#panel > table { max-inline-size: 100%; overflow-wrap: anywhere; }
#panel > :is(progress, #exerciseBack) { grid-column: 1 / -1; }
#panel > #exerciseBack { margin: 0; }
`;
}
