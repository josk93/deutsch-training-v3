export const styleImpression = `
@media screen {
  #feuilleVocabulaire { display: none; }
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
  const bouton = (libelle, partie) => `<button type="button" onclick="imprimerModule(${partie})">${libelle}</button>`;
  if (plusieursParties) {
    page = page.replace('<div id="homeWeeks"></div>',
      `<div id="homeWeeks"></div>${bouton("Imprimer toute la liste", false)}`);
  }
  const libelle = plusieursParties
    ? (prefixe === "Semaine" ? "Imprimer cette semaine" : "Imprimer cette sous-liste")
    : "Imprimer la liste";
  page = page.replace("</nav>", bouton(libelle, true) + "</nav>");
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
