export const styleImpression = `
@media screen {
  #feuilleVocabulaire { display: none; }
  .titre-imprimable {
    display: flex;
    align-items: center;
    gap: .45rem;
    min-inline-size: 0;
  }
  .titre-imprimable > :first-child { min-inline-size: 0; overflow-wrap: anywhere; }
  #weekHeading .titre-imprimable { justify-content: center; }
  :root body .titre-imprimable .imprimer-discret {
    display: inline-flex;
    flex: none;
    align-items: center;
    gap: .25rem;
    inline-size: auto;
    min-block-size: 32px;
    padding: .2rem .3rem;
    margin: 0;
    border: 0 !important;
    border-radius: .3rem;
    background: transparent !important;
    box-shadow: none !important;
    color: inherit !important;
    font: 600 .85rem/1.2 system-ui, sans-serif;
  }
  .imprimer-discret:hover { text-decoration: underline; text-underline-offset: .15em; }
  .imprimer-discret:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
  .imprimer-icone { font-size: .9rem; line-height: 1; }
  :root body .titre-imprimable .imprimer-discret[hidden],
  :root body.in-week:not(.compact-exercise) .titre-imprimable [data-imprimer-module-complet],
  :root body:has(#panel [data-imprimer-vocabulaire]) .titre-imprimable [data-imprimer-entete] {
    display: none;
  }
}
@media print {
  @page { margin: 15mm; }
  body.impression-vocabulaire {
    margin: 0 !important;
    background: white !important;
    color: #111 !important;
  }
  body.impression-vocabulaire > :not(#feuilleVocabulaire) { display: none !important; }
  #feuilleVocabulaire {
    display: block;
    margin: 0;
    padding: 0;
    background: white !important;
    border: 0;
    color: #111 !important;
    font: 11pt/1.35 system-ui, sans-serif;
  }
  #feuilleVocabulaire h1 { font-size: 19pt; margin: 0 0 4mm; }
  #feuilleVocabulaire h2 { font-size: 13pt; margin: 5mm 0 2mm; break-after: avoid; }
  #feuilleVocabulaire table { width: 100%; border-collapse: collapse; table-layout: fixed; }
  #feuilleVocabulaire thead { display: table-header-group; }
  #feuilleVocabulaire tr { break-inside: avoid; }
  #feuilleVocabulaire th, #feuilleVocabulaire td {
    background: white !important;
    color: #111 !important;
    text-align: left;
    border: 1px solid #aaa;
    padding: 2mm 3mm;
    overflow-wrap: anywhere;
    vertical-align: top;
  }
}
`;

export function boutonImprimer(libelle, attributs) {
  return `<button type="button" class="imprimer-discret" aria-label="${libelle}" ${attributs}><span class="imprimer-icone" aria-hidden="true">🖨︎</span><span>Imprimer</span></button>`;
}

export function titreImprimable(titre, bouton) {
  return `<div class="titre-imprimable">${titre}${bouton}</div>`;
}

export function partiesImprimables(mots, tailles, titres, prefixe) {
  let debut = 0;
  return tailles.map((taille, index) => {
    const partie = mots.slice(debut, debut + taille);
    debut += taille;
    const nom = tailles.length > 1 ? `${prefixe} ${index + 1}` : "";
    return { titre: [nom, titres[index]].filter(Boolean).join(" · "), mots: partie };
  });
}

export function imprimerVocabulaire(titre, parties) {
  const existante = document.getElementById("feuilleVocabulaire");
  const feuille = existante ?? document.createElement("article");
  feuille.id = "feuilleVocabulaire";
  const entete = document.createElement("h1");
  entete.textContent = titre;
  feuille.replaceChildren(entete);
  for (const partie of parties) {
    if (partie.titre) {
      const nom = document.createElement("h2");
      nom.textContent = partie.titre;
      feuille.append(nom);
    }
    const tableau = document.createElement("table");
    const colonnes = tableau.createTHead().insertRow();
    for (const langue of ["Allemand", "Français"]) {
      const cellule = document.createElement("th");
      cellule.scope = "col";
      cellule.textContent = langue;
      colonnes.append(cellule);
    }
    const lignes = tableau.createTBody();
    for (const [allemand, francais] of partie.mots) {
      const ligne = lignes.insertRow();
      ligne.insertCell().textContent = allemand;
      ligne.insertCell().textContent = francais;
    }
    feuille.append(tableau);
  }
  if (!existante) {
    document.body.append(feuille);
    document.body.classList.add("impression-vocabulaire");
    window.addEventListener("afterprint", () => {
      document.body.classList.remove("impression-vocabulaire");
      feuille.remove();
    }, { once: true });
  }
  window.print();
}

export function ajouterImpressionModule(page, prefixe, plusieursParties = true) {
  const libelleListe = plusieursParties ? "Imprimer toute la liste" : "Imprimer la liste";
  const libellePartie = plusieursParties
    ? (prefixe === "Semaine" ? "Imprimer cette semaine" : "Imprimer cette sous-liste")
    : libelleListe;
  const boutonListe = boutonImprimer(libelleListe,
    `onclick="imprimerModule(false)" data-imprimer-entete${plusieursParties ? " data-imprimer-module-complet" : ""}`);
  page = page.replace(/(<header>\s*)(<h1>[^<]+<\/h1>)/, (_, entete, titre) => entete + titreImprimable(titre, boutonListe));
  if (plusieursParties) {
    const boutonPartie = boutonImprimer(libellePartie, 'onclick="imprimerModule(true)" data-imprimer-entete');
    page = page.replace('<div id="weekHeading" hidden></div>',
      `<div id="weekHeading" hidden>${titreImprimable('<span id="titreTeilCourant"></span>', boutonPartie)}</div>`)
      .replaceAll('$("weekHeading").innerHTML', '$("titreTeilCourant").innerHTML');
  }
  const boutonVocabulaire = boutonImprimer(libellePartie, 'onclick="imprimerModule(true)" data-imprimer-vocabulaire');
  page = page.replace(/<h2>Les mots de la (?:semaine|partie)<\/h2>/g, titre => titreImprimable(titre, boutonVocabulaire));
  const script = `
${partiesImprimables}
${imprimerVocabulaire}
function imprimerModule(partieSeulement) {
  const parties = partiesImprimables(data, sizes, sizes.length > 1 ? titles : [], ${JSON.stringify(prefixe)});
  imprimerVocabulaire(document.querySelector("h1").textContent, partieSeulement ? [parties[Number(week.value) - 1]] : parties);
}
`;
  return page.replace("</style>", `${styleImpression}</style>`).replace("<script>", `<script>${script}`);
}
