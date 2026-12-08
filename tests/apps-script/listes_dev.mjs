import { randomUUID } from "node:crypto";
import { readFileSync, renameSync, writeFileSync } from "node:fs";

const classes = ["Seconde", "Première 1", "Première 2", "Terminale 1", "Terminale 2"];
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

export function creerCatalogue(fichier) {
  let listes = [];
  try {
    listes = JSON.parse(readFileSync(fichier, "utf8"));
  } catch (erreur) {
    if (erreur.code !== "ENOENT") throw erreur;
  }
  return {
    pourClasse: classe => listes.filter(liste => liste.niveaux.includes(classe)),
    chercher: id => listes.find(liste => liste.id === id),
    ajouter(saisie) {
      const contenu = lireListe(saisie);
      const existante = listes.find(({ id, ...liste }) => JSON.stringify(liste) === JSON.stringify(contenu));
      if (existante) return existante;
      const liste = { id: randomUUID(), ...contenu };
      const nouveaux = [...listes, liste];
      const temporaire = `${fichier}.tmp`;
      writeFileSync(temporaire, JSON.stringify(nouveaux), { mode: 0o600 });
      renameSync(temporaire, fichier);
      listes = nouveaux;
      return liste;
    },
  };
}

const html = valeur => String(valeur).replace(/[&<>"']/g,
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

const style = `
body{margin:0;background:#f8faee;color:#293520;font:1rem system-ui,sans-serif}
main{max-width:48rem;margin:auto;padding:1.25rem 1rem}a{color:#1e5632}h1{font-size:clamp(1.7rem,5vw,2.4rem)}
form,article{background:white;border:1px solid #dfe5cd;border-radius:1rem;padding:1rem;margin:1rem 0}
label,legend{font-weight:600}fieldset{margin:1rem 0;border:1px solid #dfe5cd;border-radius:.5rem}
fieldset label{display:inline-block;margin:.35rem .7rem .35rem 0;font-weight:400}
input[type=text],textarea{display:block;box-sizing:border-box;width:100%;margin:.35rem 0 1rem;padding:.7rem;border:1px solid #8b977b;border-radius:.45rem;font:inherit}
textarea{min-height:10rem}button{font:inherit;font-weight:650;color:#fff;background:#335a3b;border:0;border-radius:.55rem;padding:.7rem 1rem;cursor:pointer;margin:.25rem .4rem .25rem 0}
button:disabled{opacity:.55}button:focus-visible,a:focus-visible{outline:2px solid #1e5632;outline-offset:3px}
table{width:100%;border-collapse:collapse;text-align:left}th,td{border-bottom:1px solid #dfe5cd;padding:.45rem;overflow-wrap:anywhere}
iframe{background:#fff;border:1px solid #dfe5cd;border-radius:.5rem;width:100%;height:78vh}.statut{min-height:1.5rem}`;

function page(titre, contenu) {
  return `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${titre} · Deutsch-Training DEV</title><style>${style}</style><main><a href="/">← Accueil Deutsch-Training</a><h1>${titre}</h1>
${contenu}<p id="statut" class="statut" role="status" aria-live="polite"></p></main><script src="/listes-dev.js" defer></script></html>`;
}

export function pageAtelier() {
  return page("Ajouter une liste", `<form id="atelier">
  <label for="titre">Titre de la liste</label><input id="titre" name="titre" type="text" maxlength="100" required>
  <fieldset><legend>Classes</legend>${classes.map(classe => `<label><input name="niveaux" type="checkbox" value="${classe}"> ${classe}</label>`).join("")}</fieldset>
  <label for="vocabulaire">Liste allemand–français</label><p>Colle deux colonnes depuis Sheets ou Excel, avec l’allemand à gauche.</p>
  <textarea id="vocabulaire" name="vocabulaire" required spellcheck="false" placeholder="das Heft&#9;le cahier&#10;lesen&#9;lire"></textarea>
  <button type="submit">Prévisualiser</button><button type="button" id="publier" disabled>Publier en DEV</button>
  </form><article id="apercu" hidden><h2 id="apercuTitre"></h2><table><thead><tr><th>Allemand</th><th>Français</th></tr></thead><tbody id="mots"></tbody></table></article>
  <p><a href="/listes">Voir les listes côté élève</a></p>`);
}

export function pageListes() {
  return page("Listes de ma classe", `<div id="catalogue"></div><button id="fermerModule" hidden>Retour aux listes</button><div id="activites"></div>`);
}
