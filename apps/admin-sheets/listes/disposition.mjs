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

export const styleSommaireListe = `
body:not(.in-week) .dt-sommaire {
  box-sizing: border-box;
  width: 100%;
  max-width: 874px;
  margin: 0 auto;
  padding: 12px;
  font-family: system-ui, sans-serif;
}
body:not(.in-week) .dt-sommaire > header {
  padding: .6rem .75rem;
  border-radius: .75rem;
  background: #dce985;
  color: #34451d;
}
body:not(.in-week) .dt-sommaire > header .titre-imprimable {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 4.75rem;
  align-items: center;
  gap: .45rem;
  min-height: 32px;
}
body:not(.in-week) .dt-sommaire > header :is(h1,h2) {
  margin: 0;
  font-size: clamp(1.1rem, 3.5vw, 1.4rem);
  line-height: 1.2;
  overflow-wrap: anywhere;
}
body:not(.in-week) .dt-sommaire > header p {
  margin: .2rem 0 0;
  font-size: .86rem;
  line-height: 1.25;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
body:not(.in-week) .dt-sommaire > .dt-contexte-liste {
  margin: .65rem 0 0;
  padding: 0 .75rem;
  border: 0;
}
body:not(.in-week) .dt-sommaire :is(.dt-identite-liste,#identity) {
  display: block;
  font-size: .75rem;
  line-height: 1.25;
}
body:not(.in-week) .dt-sommaire :is(.dt-progression-liste,#progressStudent) {
  box-sizing: border-box;
  height: 2.5rem;
  overflow: auto;
  margin: .25rem 0;
  font-size: .75rem;
  line-height: 1.25;
}
body:not(.in-week) .dt-sommaire #status:empty {display: none}
body:not(.in-week) .dt-sommaire :is(.dt-grille-parties,#homeWeeks,#boutonsEnAttente) {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: .5rem;
}
body:not(.in-week) .dt-sommaire :is(.dt-grille-parties,#homeWeeks,#boutonsEnAttente) > button {
  box-sizing: border-box;
  margin: 0;
  padding: .55rem .65rem;
  min-height: 64px;
  text-align: left;
  font: 700 1rem/1.2 system-ui, sans-serif;
  overflow-wrap: anywhere;
}
body:not(.in-week) .dt-sommaire :is(.dt-grille-parties,#homeWeeks,#boutonsEnAttente) > button :is(small,span) {
  display: block;
  margin: 0;
  font: 400 .75rem/1.25 system-ui, sans-serif;
  color: inherit;
}
body:not(.in-week) .dt-sommaire .dt-grille-parties small + small {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
`;

export function styleBoutonsModule() {
  const contenus = ["body:not(.in-week) #homeActions", "#panel:not(:empty)", "#options", "#answer", "#back", "#cumWarning"];
  return styleBoutonsDeuxColonnes([
    ...contenus,
    "body.in-week nav", ".dt-grille-activites", "#homeWeeks", ".actions-revision", ".gamegrid", "#speedButtons",
  ], contenus) + `
.actions-revision {
  grid-column: 1 / -1;
  margin-block-start: .25rem;
  padding-block-start: .35rem;
  border-top: 1px solid color-mix(in srgb, currentColor 25%, transparent);
}
.dt-menu-activites > :is(.dt-grille-activites,#gamesMenu) { grid-column: 1 / -1; }
.dt-grille-activites, .dt-menu-activites :is(.actions-revision,.gamegrid) { grid-auto-rows: 1fr; }
#menuListe .dt-menu-activites :is(.dt-grille-activites,.actions-revision,.gamegrid) > button {
  min-block-size: 44px;
  padding: .25rem .4rem;
  line-height: 1.15;
  font-size: .89rem;
}
.dt-grille-activites > button > small {
  display: block;
  margin-block-start: .12rem;
  font-size: .7rem;
  font-weight: normal;
}
body.in-week nav #gamesMenu {
  min-inline-size: 0;
  overflow-wrap: anywhere;
}
body.in-week .dt-menu-activites #gamesMenu:not([open]),
.dt-menu-activites #gamesMenu > summary { display: none; }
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
