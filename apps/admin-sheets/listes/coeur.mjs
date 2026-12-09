export const classes = ["Seconde", "Première 1", "Première 2", "Terminale 1", "Terminale 2"];
const normaliser = valeur => valeur.normalize("NFC").toLocaleLowerCase("fr");

export function lireListe({ titre, niveaux, vocabulaire }) {
  if (typeof titre !== "string" || !titre.trim() || titre.trim().length > 100) throw Error("Indique un titre de liste.");
  if (!Array.isArray(niveaux) || !niveaux.length || !niveaux.every(niveau => classes.includes(niveau))) {
    throw Error("Choisis au moins une classe.");
  }
  if (typeof vocabulaire !== "string" || !vocabulaire.trim()) throw Error("Colle ta liste allemand–français.");
  const lignes = vocabulaire.split(/\r?\n/);
  const separateur = vocabulaire.includes("\t") ? "\t" : ";";
  const mots = [];
  const paires = new Set();
  for (const [index, ligne] of lignes.entries()) {
    if (!ligne.trim()) continue;
    const colonnes = ligne.split(separateur).map(valeur => valeur.trim());
    const [allemand, francais] = colonnes;
    if (paires.size === 0 && /^(allemand|deutsch)$/i.test(allemand) && /^fran[çc]ais$/i.test(francais ?? "")) continue;
    if (colonnes.length !== 2 || !allemand || !francais) throw Error(`Ligne ${index + 1} : complète les deux colonnes.`);
    const cle = JSON.stringify([normaliser(allemand), normaliser(francais)]);
    if (paires.has(cle)) continue;
    paires.add(cle);
    mots.push([allemand, francais]);
  }
  if (!mots.length) throw Error("Ajoute au moins un mot et sa traduction.");
  return { titre: titre.trim(), niveaux: classes.filter(niveau => niveaux.includes(niveau)), mots };
}

export const html = valeur => String(valeur).replace(/[&<>"']/g,
  caractere => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[caractere]);
const js = valeur => JSON.stringify(valeur).replaceAll("<", "\\u003c");

function remplacer(texte, motif, valeur) {
  if (!motif.test(texte)) throw Error("Le gabarit Basisvokabeln ne correspond pas à la version testée.");
  return texte.replace(motif, () => valeur);
}

export function rendreListe(gabarit, pont, liste, eleve, session) {
  const titre = html(liste.titre);
  const allemandFrancais = liste.mots.map(([allemand, francais]) => [allemand, francais, "", ""]);
  let page = remplacer(gabarit, /\bconst data=\[[^\r\n]*?\];/, `const data=${js(allemandFrancais)};`);
  page = remplacer(page, /\bconst sizes=\[[^\r\n]*?\];/, `const sizes=[${liste.mots.length}];`);
  page = remplacer(page, /\bconst titles=\[[^\r\n]*?\];/, `const titles=[${js(liste.titre)}];`);
  page = remplacer(page, /\bconst cases=\{[^\r\n]*?\};/, "const cases={};");
  page = remplacer(page, /\bconst gapPrompts=\{[^\r\n]*?\};/, "const gapPrompts={};");
  page = remplacer(page, /for\(let i=1;i<=10;i\+\+\)week\.add/, "for(let i=1;i<=sizes.length;i++)week.add");
  page = remplacer(page, /<h1>Deutsch - Basisvokabeln<\/h1><p>[^<]+<\/p>/,
    `<h1>${titre}</h1><p>${liste.mots.length} entrées · ${html(liste.niveaux.join(", "))}</p>`);
  page = page.replaceAll("deutsch-training-v1:", `deutsch-training-liste-${liste.id}:`);
  const masques = ["#homeFinal", "#cumulative", "#conjugate", 'button[onclick="intruder()"]'];
  if (liste.mots.length < 2) masques.push('button[onclick="pairs()"]', 'button[onclick="blast()"]');
  page = page.replace("</style>", `${masques.join(",")}{display:none!important}</style>`);
  const valeurs = { "eleve.id": eleve.id, "eleve.prenom": eleve.prenom, "eleve.classe": eleve.classe, session };
  page = page.replace(/<\?=\s*(eleve\.(?:id|prenom|classe)|session)\s*\?>/g, (_, cle) => html(valeurs[cle]));
  const pontListe = pont.replace('/api.js', `/api.js?liste=${liste.id}`);
  return page.replace(/<script(?:\s[^>]*)?>/i, balise => pontListe + balise);
}
