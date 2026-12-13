import { ajouterImpressionModule } from "./impression.mjs";
import { styleBoutonsModule, styleSommaireListe } from "./disposition.mjs";
import { reponseCorrespond, scriptPluriels } from "./pluriels.mjs";
import { scriptPhrases, stylePhrases } from "./phrases.mjs";

export const classesPrepa = ["Prépa 1", "Prépa 2"];
export const classes = ["Seconde", "Première 1", "Première 2", "Terminale 1", "Terminale 2", ...classesPrepa];
const normaliser = valeur => valeur.normalize("NFC").toLocaleLowerCase("fr");
export const taillePartieParDefaut = 20;

export function lireListe({ titre, niveaux, vocabulaire, motsParPartie, titresParties, conserverRepetitions }) {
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
    if (paires.has(cle) && conserverRepetitions !== true) continue;
    paires.add(cle);
    mots.push([allemand, francais]);
  }
  if (!mots.length) throw Error("Ajoute au moins un mot et sa traduction.");
  const taille = motsParPartie == null || motsParPartie === "" ? taillePartieParDefaut : Number(motsParPartie);
  if (!Number.isSafeInteger(taille) || taille < 1) throw Error("Indique un nombre entier positif de mots par partie.");
  const liste = { titre: titre.trim(), niveaux: classes.filter(niveau => niveaux.includes(niveau)), mots };
  if (taille < mots.length) {
    liste.motsParPartie = taille;
    if (titresParties != null) {
      if (!Array.isArray(titresParties) || titresParties.length !== taillesParties(liste).length ||
          titresParties.some(titrePartie => typeof titrePartie !== "string" || titrePartie.trim().length > 100)) {
        throw Error("Vérifie les titres des sous-listes.");
      }
      const titres = titresParties.map(titrePartie => titrePartie.trim());
      if (titres.some(Boolean)) liste.titresParties = titres;
    }
  }
  return liste;
}

export function taillesParties(liste) {
  if (liste.tailles) return liste.tailles;
  const taille = liste.motsParPartie ?? liste.mots.length;
  return Array.from({ length: Math.ceil(liste.mots.length / taille) },
    (_, index) => Math.min(taille, liste.mots.length - index * taille));
}

export { reponseCorrespond };

export function questionsIntrus(data, indices) {
  const articles = ["der", "die", "das"];
  const groupes = new Map(articles.map(article => [article, []]));
  const dejaVus = new Set();
  for (const index of indices) {
    const mot = data[index][0].trim().normalize("NFC").toLowerCase();
    const article = mot.match(/^(der|die|das)\s+\S/)?.[1];
    if (!article || dejaVus.has(mot)) continue;
    dejaVus.add(mot);
    groupes.get(article).push(index);
  }
  const questions = [];
  for (const [article, noms] of groupes) {
    if (noms.length < 3) continue;
    for (const [autreArticle, autresNoms] of groupes) {
      if (article === autreArticle) continue;
      autresNoms.forEach((intrus, index) => {
        const ensemble = Array.from({ length: 3 }, (_, rang) => noms[(index + rang) % noms.length]);
        questions.push({
          a: [...ensemble, intrus],
          why: `Son article est « ${autreArticle} ». Les trois autres noms prennent « ${article} ».`,
        });
      });
    }
  }
  return questions;
}

export function corrigerMajuscules(page) {
  return remplacer(page, /function wordOK\(v\)\{[^\r\n]+(?=\r?\nfunction caseOK)/, texte => {
    const fonction = texte
      .replace("function wordOK(v){let n=norm(v);", "function wordOK(v, verifierMajuscules=true){let n=v.trim();")
      .replace("new RegExp('^('+pr+') ')", "new RegExp('^('+pr+')\\\\s+', 'i')")
      .replace("}return ", "}const allemand = currentType !== 'fr' && currentType !== 'grammar'; const accepte = mot => reponseCorrespond(n, mot, verifierMajuscules && allemand, allemand); return ")
      .replace("n===norm(expected)||expected.split(' / ').some(x=>norm(x)===n)", "accepte(expected)||expected.split(' / ').some(accepte)")
      .replace("norm(expected.replace(/\\s*\\([^)]*\\)/g,''))===n", "norm(expected.replace(/\\s*\\([^)]*\\)/g,''))===norm(n)")
      .replace("[norm(data[24][0]),norm(data[25][0])].includes(n)", "[data[24][0],data[25][0]].some(accepte)");
    if (!fonction.includes("accepte(expected)")) throw Error("Le moteur de correction du module doit être vérifié.");
    return scriptPluriels + "\n" + fonction;
  }).replace("fb.textContent=targetCase?", "fb.textContent=!w&&wordOK(v,false)?'Achtung! Nomen schreibt man groß.':targetCase?")
    .replace("][pos%3]:'Réponse attendue : '+expected", "][pos%3]:(!w&&wordOK(v,false)?'Achtung! Nomen schreibt man groß. ':'')+'Réponse attendue : '+expected");
}

function progressionCompacte(progression, finale = false) {
  const compteur = document.getElementById("progressStudent");
  if (!compteur) return;
  const semaines = progression.weeks ?? [];
  const actif = document.body.classList.contains("in-week") ? Number(week.value) - 1 : -1;
  let resultat = actif >= 0 ? semaines[actif] : semaines
    .filter(partie => partie.first != null).reduce((dernier, partie) => !dernier || partie.date >= dernier.date ? partie : dernier, null);
  const tests = document.createElement("div");
  if (finale && actif === -1) {
    const final = progression.finalResult;
    resultat = final?.total ? {
      first: Math.round(100 * final.first / final.total), score: Math.round(100 * final.score / final.total),
    } : null;
    tests.textContent = `Tests finaux faits : ${progression.cumulativeTotal ?? 0}`;
  } else if (finale) {
    tests.textContent = `Tests faits : ${resultat?.first == null ? 0 : 1}/1`;
  } else {
    tests.textContent = `Tests faits : ${progression.done ?? 0}/${sizes.length} · Tests cumulatifs : ${progression.cumulativeTotal ?? progression.cumulativeDone ?? 0}`;
  }
  compteur.replaceChildren(tests);
  if (resultat?.first == null) return;
  const essais = document.createElement("div");
  const taux = resultat.tauxEssais;
  if (taux?.length > 1) {
    const rangs = ["1er", "2e", "3e"];
    essais.textContent = "Essais · " + taux.map((score, index) => `${rangs[index]} : ${score} %`).join(" · ");
  } else {
    essais.textContent = `1er essai : ${resultat.first} %` +
      (resultat.score != null && resultat.score !== resultat.first ? ` · Résultat : ${resultat.score} %` : "");
  }
  compteur.append(essais);
}

export function adapterModule(gabarit, finale = false) {
  let page = corrigerMajuscules(gabarit)
    .replace('<button id="home" onclick="homeView()">Accueil</button>',
      '<button id="home" onclick="homeView()">Retour aux listes</button>')
    .replace("word=data[i][0],chars=shuffle(Array.from(word))", "word=sansIndicationsPluriel(data[i][0]),chars=shuffle(Array.from(word))")
    .replace("<p><small>Toutes les activités et leur progression sont transmises au professeur.</small></p>", "")
    .replace(/<p>\s*<small>Les résultats restent aussi dans ce navigateur\. Le suivi des activités est transmis à Google Sheets\.<\/small>\s*<\/p>/, "")
    .replaceAll("Les résultats restent aussi dans ce navigateur. Le suivi des activités est transmis à Google Sheets.", "")
    .replaceAll("$('sync').textContent='Suivi enregistré.';", "$('sync').textContent='';");
  page = remplacer(page, /function showProgress\(p\)\s*\{[\s\S]*?\n\}(?=\r?\nfunction loadProgress)/,
    `${progressionCompacte.toString()}
function showProgress(p) {
  progressData = p;
  drawHomeWeeks();
  progressionCompacte(p, ${finale});
}`);
  page = remplacer(page, /\$\('answer'\)\.onsubmit=e=>\{e\.preventDefault\(\);check\(\$\('entry'\)\.value\)\};const auto=/,
    "$('answer').onsubmit=e=>{e.preventDefault();const saisie=$('entry').value;if(saisie.trim())check(saisie)};const auto=");
  page = remplacer(page, /setTimeout\((\(\)=>\{if\(token===questionToken&&activity\.id===id&&fb\.isConnected\)\{pos\+\+;question\(\)\}\}),ok\?700:4000\)/,
    (_, avancer) => `setTimeout(${avancer},ok?1000:4000)`);
  page = page.replace("document.body.classList.add('in-week')", `document.body.classList.add('in-week');if(progressData)progressionCompacte(progressData, ${finale})`);
  page = page.replace(/(<button id="homeReview"[^>]*>[\s\S]*?<\/button>)(<div id="homeWeeks"><\/div>)/, "$2$1");
  const passer = String.raw`<button onclick="check(\'\')">Je ne sais pas</button>`;
  page = page.replaceAll(`</form>${passer}`, `${passer.replace("<button ", '<button type="button" ')}</form>`);
  page = page.replace('id="speedButtons" style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"', 'id="speedButtons"');
  return page.replace("</style>",
    `#progressStudent{margin:.35rem 0;line-height:1.3}#sync:empty{display:none}\n${styleBoutonsModule()}</style>`);
}

export function lireSourceHistorique(gabarit) {
  const donnees = gabarit.match(/\bconst data\s*=\s*(\[[^\r\n]+?\]);\s*const sizes\s*=\s*(\[[^\r\n]+?\]);\s*const titles\s*=\s*(\[[^\r\n]+?\]);/);
  if (!donnees) throw Error("Impossible de lire le vocabulaire du module.");
  const [, vocabulaire, tailles, titres] = donnees;
  return { vocabulaire: JSON.parse(vocabulaire), tailles: JSON.parse(tailles), titresParties: JSON.parse(titres) };
}

export function lireEditionParties({ titre, niveaux, parties, conserverRepetitions }) {
  if (!Array.isArray(parties) || !parties.length) throw Error("Ajoute au moins une sous-liste.");
  const listes = parties.map((partie, index) => {
    if (typeof partie?.titre !== "string" || partie.titre.trim().length > 100) throw Error(`Vérifie le titre de la partie ${index + 1}.`);
    try {
      return lireListe({ titre, niveaux, vocabulaire: partie.vocabulaire, conserverRepetitions });
    } catch (erreur) {
      throw Error(`Dans la partie ${index + 1}, ${erreur.message.charAt(0).toLowerCase()}${erreur.message.slice(1)}`);
    }
  });
  const titresParties = parties.map(partie => partie.titre.trim());
  return {
    titre: listes[0].titre, niveaux: listes[0].niveaux, mots: listes.flatMap(liste => liste.mots),
    tailles: listes.map(liste => liste.mots.length),
    ...(titresParties.some(Boolean) ? { titresParties } : {}),
  };
}

export function lireEditionHistorique(saisie, module, nombreParties) {
  if (!Array.isArray(saisie.parties) || saisie.parties.length !== nombreParties) throw Error("Vérifie les parties du module.");
  const liste = lireEditionParties({ ...saisie, niveaux: module.niveaux });
  const titresParties = liste.tailles.map((_, index) => liste.titresParties?.[index] || `Teil ${index + 1}`);
  return { ...liste, titresParties };
}

export function rendreModuleHistorique(gabarit, liste) {
  let page = afficherConsigneTestFinal(adapterReponsesOrales(adapterModule(gabarit), false));
  const prefixe = liste.id === "VeganesLeben" ? "Teil" : "Semaine";
  page = adapterRevision(page, {
    titre: "Révision : mélanger les listes", prefixe, plusieursParties: true, activite: "test-cumulatif",
  });
  page = remplacer(page, /(<p>\$\{first\/queue\.length>=0\.9[\s\S]*?<button onclick="weekly\(\)">[^<]+<\/button>)(?=<button onclick="list\(\)">Retour à la liste<\/button>)/,
    (_, conseils) => `\${label === optionsRevision.titre ? '' : \`${conseils}\`}`);
  page = page.replaceAll('<button onclick="list()">Retour à la liste</button>',
    '<button onclick="retourActiviteCumulative()">Retour à la liste</button>');
  if (liste.id === "VeganesLeben") {
    page = page.replaceAll('<button onclick="weekly()">Test de vocabulaire</button>',
      `<button onclick="weekly()">${titreTestListe}</button>`);
  }
  if (!liste.mots) return adapterEcransActivites(ajouterImpressionModule(page, prefixe), liste.id);
  page = remplacer(page, /<h1>[^<]+<\/h1>/, `<h1>${html(liste.titre)}</h1>`);
  page = remplacer(page, /\bconst titles=\[[^\r\n]*?\];/, `const titles=${js(liste.titresParties)};`);
  if (liste.versionMots === 1) return adapterEcransActivites(ajouterImpressionModule(page, prefixe), liste.id);

  const { vocabulaire } = lireSourceHistorique(gabarit);
  const originaux = new Map(vocabulaire.map(([allemand, , exemple, note], index) => [allemand, { index, exemple, note }]));
  const nouveauxIndices = new Map(liste.mots.map(([allemand], index) => [allemand, index]));
  const mots = liste.mots.map(([allemand, francais]) => {
    const ancien = originaux.get(allemand);
    return [allemand, francais, ancien?.exemple ?? "", ancien?.note ?? ""];
  });
  const texteLacunes = gabarit.match(/\bconst gapPrompts=(\{[^\r\n]*?\});/)?.[1];
  const lacunes = JSON.parse(texteLacunes);
  const nouvellesLacunes = Object.fromEntries(liste.mots.flatMap(([allemand], index) => {
    const phrase = lacunes[originaux.get(allemand)?.index];
    return phrase ? [[index, phrase]] : [];
  }));
  page = remplacer(page, /\bconst data=\[[^\r\n]*?\];/, `const data=${js(mots)};`);
  page = remplacer(page, /\bconst sizes=\[[^\r\n]*?\];/, `const sizes=${js(liste.tailles)};`);
  page = remplacer(page, /\bconst gapPrompts=\{[^\r\n]*?\};/, `const gapPrompts=${js(nouvellesLacunes)};`);
  page = remplacer(page, /(<h1>[^<]+<\/h1>)<p>[^<]+<\/p>/, (_, titre) =>
    `${titre}<p>${mots.length} entrées · ${liste.tailles.length} parties</p>`);
  page = page.replace(/(?:deutsch-training|veganes-leben)-v1:/g, `deutsch-training-${liste.id}-mots-${liste.versionMots}:`);
  if (liste.id === "VeganesLeben") {
    const groupes = JSON.parse(gabarit.match(/\bconst intruderGroups=(\[[^\r\n]*?\]);/)?.[1]);
    const reindexer = index => nouveauxIndices.get(vocabulaire[index][0]);
    const remappes = groupes.map(([indices, raison]) => [indices.map(reindexer), raison])
      .filter(([indices]) => indices.every(Number.isInteger));
    const synonymes = [24, 25].map(reindexer).filter(Number.isInteger);
    page = remplacer(page, /\bconst intruderGroups=\[[^\r\n]*?\];/, `const intruderGroups=${js(remappes)};`);
    page = remplacer(page, /\[24,25\]\.includes\(queue\[pos\]\)&&\[data\[24\]\[0\],data\[25\]\[0\]\]\.some\(accepte\)/,
      `${js(synonymes)}.includes(queue[pos])&&${js(synonymes)}.some(i=>accepte(data[i][0]))`);
  }
  return adapterEcransActivites(ajouterImpressionModule(page, prefixe), liste.id);
}

export const html = valeur => String(valeur).replace(/[&<>"']/g,
  caractere => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[caractere]);
const js = valeur => JSON.stringify(valeur).replaceAll("<", "\\u003c");

function remplacer(texte, motif, valeur) {
  if (!motif.test(texte)) throw Error("Le gabarit Basisvokabeln ne correspond pas à la version testée.");
  return texte.replace(motif, typeof valeur === "function" ? valeur : () => valeur);
}

const titreTestListe = "Test de cette liste";
const consigneTestFinal = '<small class="consigne-test-final">Tu peux faire ce test plusieurs fois</small>';

function afficherConsigneTestFinal(page) {
  return page.replace(/(<button[^>]*onclick="finalTest\(\)"[^>]*>Test final)(<\/button>)/g, `$1${consigneTestFinal}$2`)
    .replace("</style>", `.consigne-test-final{display:block;color:inherit;font-size:.8rem;font-weight:400;margin-top:.2rem}</style>`);
}

function warnCumulative() {
  const box = $("cumWarning");
  const { titre, prefixe, plusieursParties, activite } = optionsRevision;
  const partieActive = document.body.classList.contains("in-week") ? Number(week.value) - 1 : null;
  let debut = 0;
  const groupes = sizes.map((taille, partie) => {
    const coches = partieActive === null || partie === partieActive ? "checked" : "";
    const mots = Array.from({ length: taille }, (_, index) => {
      const i = debut + index;
      return `<label><input type="checkbox" name="cumMot" value="${i}" ${coches}> ${esc(data[i][0])} — ${esc(data[i][1])}</label>`;
    }).join("");
    debut += taille;
    const nom = plusieursParties ? `${prefixe} ${partie + 1} · ${esc(titles[partie])}` : "Liste de vocabulaire";
    return `<div class="cum-partie">
      <label${plusieursParties ? "" : " hidden"}><input type="checkbox" name="cumPartie" ${coches}> ${nom}</label>
      <details><summary>Choisir les mots</summary>${mots}</details>
    </div>`;
  }).join("");
  const tout = !plusieursParties ? "Tous les mots" : prefixe === "Semaine" ? "Toutes les semaines" : "Toutes les sous-listes";
  box.innerHTML = `
    <h2 tabindex="-1">${titre}</h2>
    <label><input type="checkbox" id="cumAll"> ${tout}</label>
    ${groupes}
    <p id="cumCount" role="status"></p>
    <button id="cumStart" type="button" data-dt-activite="${activite}">Commencer la révision</button>
    <button id="cumCancel" type="button">Annuler</button>`;

  const mots = [...box.querySelectorAll('input[name="cumMot"]')];
  const parties = [...box.querySelectorAll(".cum-partie")].map(groupe => ({
    casePartie: groupe.querySelector('input[name="cumPartie"]'),
    motsPartie: [...groupe.querySelectorAll('input[name="cumMot"]')],
  }));
  const caseTout = $("cumAll");
  const commencer = $("cumStart");
  const declencheur = $(partieActive === null ? "homeCumulative" : "cumulative");
  const cocher = (cases, valeur) => cases.forEach(caseMot => { caseMot.checked = valeur; });
  const actualiserCase = (caseGroupe, cases) => {
    const nombre = cases.filter(caseMot => caseMot.checked).length;
    caseGroupe.checked = nombre === cases.length;
    caseGroupe.indeterminate = nombre > 0 && nombre < cases.length;
    return nombre;
  };
  const actualiser = () => {
    parties.forEach(({ casePartie, motsPartie }) => actualiserCase(casePartie, motsPartie));
    const nombre = actualiserCase(caseTout, mots);
    commencer.disabled = nombre === 0;
    $("cumCount").textContent = `${nombre} ${nombre === 1 ? "mot sélectionné" : "mots sélectionnés"}`;
  };
  caseTout.addEventListener("change", () => cocher(mots, caseTout.checked));
  parties.forEach(({ casePartie, motsPartie }) => {
    casePartie.addEventListener("change", () => cocher(motsPartie, casePartie.checked));
  });
  box.onchange = actualiser;
  commencer.onclick = () => {
    const selection = mots.filter(caseMot => caseMot.checked).map(caseMot => Number(caseMot.value));
    if (selection.length) lancerQuestionnaire(selection, false, titre);
  };
  $("cumCancel").onclick = () => { closeWarning(); declencheur.focus(); };
  $("gamesMenu").open = false;
  box.hidden = false;
  actualiser();
  box.querySelector("h2").focus();
}

function lancerQuestionnaire(indices, estTest, titre) {
  closeWarning();
  const depuisAccueil = !document.body.classList.contains("in-week");
  if (depuisAccueil) week.value = 1;
  launch(shuffle(indices), estTest ? "de" : "mix", estTest, titre, depuisAccueil);
  panel.scrollIntoView({ block: "start" });
}

function finalTest() {
  lancerQuestionnaire(data.map((_, index) => index), true, "Test final");
}

function testerPartie() {
  lancerQuestionnaire(ids(), true, titreTestListe);
}

function retourActiviteCumulative() {
  dtRevenirAuxActivites();
}

function adapterRevision(page, options, testPartie) {
  const commandes = (idRevision, erreurs, test) => `<div class="actions-revision" role="group" aria-label="Révision et test">
    <button id="${idRevision}" type="button" data-dt-activite="${options.activite}" onclick="warnCumulative()">${options.titre}</button>
    ${erreurs}${test}
  </div>`;
  page = remplacer(page, /(<button onclick="review\(\)">Revoir mes erreurs<\/button>)\s*(<button onclick="weekly\(\)">[^<]+<\/button>)\s*<button id="cumulative"[^>]*>Test cumulatif<\/button>/,
    (_, erreurs, test) => commandes("cumulative", erreurs, testPartie ?? test));
  page = remplacer(page, /(<button id="homeReview"[^>]*>Revoir mes erreurs<\/button>)\s*(<button id="homeFinal"[^>]*>[\s\S]*?<\/button>)/,
    (_, erreurs, test) => options.plusieursParties ? commandes("homeCumulative", erreurs, test) : "");
  page = remplacer(page, /<div id="cumWarning" hidden>[\s\S]*?<\/div>(?=<\/section>)/, '<div id="cumWarning" hidden></div>');
  page = remplacer(page, /function warnCumulative\(\)\{[\s\S]*?(?=function drawHomeWeeks\()/,
    `const optionsRevision = ${js(options)};\n` + [warnCumulative, lancerQuestionnaire, retourActiviteCumulative].join("\n") + "\n");
  page = remplacer(page, /function launch\(a,m,t,l\)\{enterWeek\(\);/,
    "function launch(a,m,t,l,garderAccueil=false){if(!garderAccueil)enterWeek();");
  return page.replace("</style>", `:root body :is(#homeCumulative,#cumulative,#cumStart)[data-dt-activite]{background:#304da6;color:white}
#cumWarning label:not([hidden]){display:block;padding:.35rem 0}
.cum-partie{border-top:1px solid #b6bf92;padding:.35rem 0}
.cum-partie details{padding-left:1.35rem}
.cum-partie summary{cursor:pointer}
</style>`);
}

function adapterActivitesCumulatives(page, plusieursParties) {
  const titre = plusieursParties ? "Révision : mélanger les mots de plusieurs listes" : "Révision : mélanger les mots";
  const testPartie = `<button id="teilTest" type="button" onclick="testerPartie()">${titreTestListe}</button>`;
  page = adapterRevision(page, { titre, prefixe: "Teil", plusieursParties, activite: "revision-cumulative" }, testPartie);
  page = remplacer(page, /function weekly\(\)\{[^}]+\}\s*(?=function finalTest)/, "");
  page = remplacer(page, /function finalTest\(\)\{[\s\S]*?(?=function review\()/,
    `const titreTestListe = ${js(titreTestListe)};\n` + [finalTest, testerPartie].join("\n") + "\n");
  const retour = '<button onclick="retourActiviteCumulative()">Retour à la liste</button>';
  const refaireFinal = `<button onclick="finalTest()">Refaire le test final${consigneTestFinal}</button>`;
  const refairePartie = '<button onclick="testerPartie()">Refaire le test de cette liste</button>';
  page = remplacer(page, /<p>\$\{first\/queue\.length>=0\.9[\s\S]*?<button onclick="list\(\)">Retour à la liste<\/button>/,
    "${label === 'Test final' ? " + js(refaireFinal) + " : label === titreTestListe ? " + js(refairePartie) + " : ''}" + retour);
  page = remplacer(page, /function drawHomeWeeks\(\)\{[^\r\n]*/, `function drawHomeWeeks() {
  $("homeWeeks").innerHTML = titles.map((titre, index) => {
    const couleur = weekColors[index % weekColors.length];
    const contraste = [0,1,4,5,9].includes(index % weekColors.length) ? "#172b22" : "white";
    return \`<button style="background:\${couleur};color:\${contraste}" onclick="dtChoisirPartie(\${index + 1})">Teil \${index + 1}<small>\${esc(titre)}</small></button>\`;
  }).join("");
}`);
  return page.replaceAll('nav button[onclick="finalTest()"]', 'nav button[onclick="testerPartie()"]');
}

function brancherReponseOrale(configuration) {
  const Reconnaissance = window.SpeechRecognition ?? window.webkitSpeechRecognition;
  if (!window.isSecureContext || !Reconnaissance) return;
  const entree = configuration?.entree ?? $("entry");
  const formulaire = configuration?.commandes ?? $("answer");
  const langue = configuration?.langue ?? (currentType === "fr" ? "fr-FR" : "de-DE");
  const bloque = configuration?.bloque ?? (() => locked);
  const modeleLocal = { langs: [langue], processLocally: true };
  const priseEnChargeLocale = typeof Reconnaissance.available === "function";
  const lireModeleLocal = () => priseEnChargeLocale
    ? Reconnaissance.available(modeleLocal).catch(() => "unavailable")
    : Promise.resolve("unavailable");
  const messages = {
    "not-allowed": "Autorise le microphone dans les paramètres de ce site, puis réessaie.",
    "audio-capture": "Le navigateur ne peut pas ouvrir le micro. Vérifie le micro sélectionné et les autorisations de l’appareil.",
    "no-speech": "Aucun mot entendu. Réessaie ou écris ta réponse.",
    "network": "Le service de dictée est inaccessible. Réessaie ou écris ta réponse.",
    "service-not-allowed": "Ce navigateur bloque le service de dictée. Tu peux écrire ta réponse.",
    "language-not-supported": "La dictée est indisponible dans cette langue. Tu peux écrire ta réponse.",
  };
  let reponseDictee = null;
  let arreter = () => {};
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.textContent = "Dire la réponse";
  const message = document.createElement("small");
  message.setAttribute("role", "status");
  formulaire.append(bouton, message);
  const autoriseParLaPage = (document.permissionsPolicy ?? document.featurePolicy)?.allowsFeature("microphone") !== false;
  const installer = document.createElement("button");
  installer.type = "button";
  installer.textContent = "Activer la dictée hors connexion";
  installer.onclick = async () => {
    bouton.disabled = installer.disabled = true;
    message.textContent = "Téléchargement de la dictée dans le navigateur…";
    try {
      if (!await Reconnaissance.install(modeleLocal)) throw Error();
      installer.remove();
      message.textContent = "Dictée hors connexion prête. Clique de nouveau sur Dire la réponse.";
    } catch {
      message.textContent = "La dictée hors connexion n’a pas pu être activée. Tu peux écrire ta réponse.";
    } finally {
      installer.disabled = false;
      if (!bloque()) bouton.disabled = false;
    }
  };
  entree.addEventListener("input", () => { reponseDictee = null; });
  if (!configuration) {
    formulaire.onsubmit = evenement => {
      evenement.preventDefault();
      if (!entree.value.trim()) return;
      arreter();
      check(entree.value, entree.value !== reponseDictee);
    };
  }
  bouton.onclick = async () => {
    if (!autoriseParLaPage) {
      message.textContent = configuration
        ? "Le micro est bloqué ici. Tu peux utiliser la dictée de ton clavier dans le champ."
        : "Le micro est bloqué dans cet aperçu. Ouvre la page dans un onglet Chrome, puis réessaie.";
      return;
    }
    const reconnaissance = new Reconnaissance();
    const chronometrage = typeof dtChronometrage === "undefined" ? null : dtChronometrage;
    reconnaissance.lang = langue;
    bouton.disabled = true;
    installer.remove();
    message.textContent = "Activation du micro…";
    let active = true;
    let demarree = false;
    let flux;
    const observer = new MutationObserver(() => { if (!entree.isConnected) arreter(); });
    observer.observe(panel, { childList: true });
    const fin = () => {
      if (!active) return;
      active = false;
      chronometrage?.finParole(reconnaissance);
      flux?.getTracks().forEach(piste => piste.stop());
      observer.disconnect();
      arreter = () => {};
      if (entree.isConnected && !bloque()) bouton.disabled = false;
    };
    arreter = () => {
      fin();
      if (demarree) reconnaissance.abort();
    };
    reconnaissance.onaudiostart = () => { if (active) message.textContent = "Parle maintenant…"; };
    reconnaissance.onspeechstart = () => { if (active && !bloque()) chronometrage?.debutParole(reconnaissance); };
    reconnaissance.onspeechend = () => chronometrage?.finParole(reconnaissance);
    reconnaissance.onresult = evenement => {
      if (!active || !entree.isConnected || bloque()) return;
      const texte = evenement.results[0][0].transcript.trim();
      const garderPonctuation = Boolean(configuration) || wordOK(texte, false);
      reponseDictee = garderPonctuation ? texte : texte.replace(/[.!?]+$/, "");
      entree.value = reponseDictee;
      configuration?.surTexte?.();
      const verbes = $("dtVerbesEcrits");
      if (!configuration && verbes) dtReponseVerbes(entree, verbes);
      message.textContent = "Vérifie la réponse entendue, puis valide.";
      entree.focus();
    };
    reconnaissance.onerror = async ({ error }) => {
      if (!active || !entree.isConnected || error === "aborted") return;
      const texteErreur = messages[error] ?? "La dictée a échoué. Réessaie ou écris ta réponse.";
      message.textContent = texteErreur;
      if (["network", "service-not-allowed"].includes(error) && typeof Reconnaissance.install === "function") {
        const etat = await lireModeleLocal();
        if (entree.isConnected && !bloque() && message.textContent === texteErreur && ["downloadable", "downloading"].includes(etat)) {
          formulaire.insertBefore(installer, message);
        }
      }
    };
    reconnaissance.onend = () => {
      if (active && ["Activation du micro…", "Parle maintenant…"].includes(message.textContent)) message.textContent = messages["no-speech"];
      fin();
    };
    try {
      if (priseEnChargeLocale && navigator.mediaDevices?.getUserMedia) {
        const etat = await lireModeleLocal();
        if (!active) return;
        flux = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (!active) {
          flux.getTracks().forEach(piste => piste.stop());
          return;
        }
        reconnaissance.processLocally = etat === "available";
        reconnaissance.start(flux.getAudioTracks()[0]);
      } else {
        reconnaissance.start();
      }
      demarree = true;
    } catch (erreur) {
      if (!active) return;
      fin();
      message.textContent = ["NotAllowedError", "SecurityError"].includes(erreur.name)
        ? messages["not-allowed"] : messages["audio-capture"];
    }
  };
  return () => arreter();
}

function adapterReponsesOrales(page, toutesLesQuestions = true) {
  page = remplacer(page, /<button onclick="start\('de',false\)">Écrire en allemand<\/button>/,
    `<button onclick="start('de',false)">Dire ou écrire en allemand</button>`);
  page = remplacer(page, /function question\(\)\{/, `${brancherReponseOrale.toString()}\nfunction question(){`);
  const activer = toutesLesQuestions ? "brancherReponseOrale();" : "if(!test&&mode==='de')brancherReponseOrale();";
  page = remplacer(page, /\$\('entry'\)\.focus\(\);\}(?:\r?\n)(?=function reponseCorrespond)/,
    `$('entry').focus();${activer}
    if(currentType!=='fr') {
      const separable = dtVerbeSeparable(d[0]) || dtVerbeSeparable(expected) || (currentType==='gap' && dtVerbeSeparable(prompt));
      $('options').insertAdjacentHTML('beforeend','<p id="dtVerbesEcrits" lang="de" hidden></p>'+dtRappelDeRegle(['principale'],separable));
      $('entry').addEventListener('input',()=>dtReponseVerbes($('entry'),$('dtVerbesEcrits')));
    }
  }\n`);
  page = remplacer(page, /function check\(v\)\{if\(locked\)return;let i=queue\[pos\],w=wordOK\(v\)/,
    "function check(v,verifierMajuscules=true){if(locked)return;let i=queue[pos],w=wordOK(v,verifierMajuscules)");
  return remplacer(page, /(?<=\);)\$\('options'\)\.querySelectorAll\('button,input'\)\.forEach\(e=>e\.disabled=true\)/,
    `const affichageVerbes = $('dtVerbesEcrits');
    if (affichageVerbes && typeof expected === 'string') {
      const solutionVerbes = currentType === 'gap' && gapPrompts[i] ? gapPrompts[i].replace(/_+/u,expected) : expected;
      if (dtRepererVerbes(solutionVerbes).size) {
        affichageVerbes.hidden = false;
        affichageVerbes.innerHTML = dtAfficherVerbes(solutionVerbes);
      }
    }
    $('options').querySelectorAll('button,input').forEach(e=>e.disabled=true)`);
}

function masquerMessagesTransmission(page) {
  page = remplacer(page, /\$\{test\?'<p id="sendstatus"><\/p><button id="sendagain">Transmettre le résultat<\/button>':''\}/, "");
  page = remplacer(page, /if\(test\)\{\$\("sendagain"\)\.onclick=\(\)=>report\(true\);report\(true\)\}/, "if(test)report(true)");
  page = remplacer(page, /async function sendResult\(result\)\{[^\r\n]+?(?=let activity=null)/, "");
  page = remplacer(page, /const ENDPOINT=""; /, "");
  page = remplacer(page, /if\(\$\('sendstatus'\)\)\$\('sendstatus'\)\.textContent='Résultat transmis\.'\}catch\(e\)\{[^\r\n]+?(?=\}\}\)\})/,
    "}catch(e){if(e?.message?.startsWith('Cette liste a été modifiée.'))$('sync').textContent=e.message;");
  return remplacer(page, /\.withFailureHandler\(\(\)=>\{\$\('sync'\)\.textContent='Progression indisponible\. Réessaie\.'\}\)/,
    ".withFailureHandler(()=>{})");
}

function dtChoisirPartie(numero) {
  if (!Number.isInteger(numero) || numero < 1 || numero > sizes.length) return;
  week.value = numero;
  stopBlast();
  returnWeekMenu();
}

function dtRevenirAuxActivites() {
  closeWarning();
  stopBlast();
  if (dtDepuisPartie) returnWeekMenu();
  else homeView();
  window.scrollTo(0, 0);
}

function dtSuivreInteractions() {
  const intervalleMax = 500;
  const gestes = new Map();
  const fins = new WeakMap();
  let navigation = { activeMs: 0 };
  let edition = null;
  let saisie = null;
  let defilement = null;
  let parole = null;
  let cumul = 0;
  const enCours = () => activity && !activity.finished ? activity : null;
  const emplacement = cible => cible?.closest?.("#panel,#menuListe,#dtBarreActivite,#cumWarning");
  function compter(contexte, debut, fin) {
    if (!contexte || contexte.finished) return;
    const duree = Math.max(0, fin - Math.max(debut, fins.get(contexte) ?? 0));
    contexte.activeMs += duree;
    cumul += duree;
    fins.set(contexte, fin);
  }
  function actualiser(instant = performance.now()) {
    if (!parole) return;
    compter(parole.contexte, parole.instant, instant);
    parole.instant = instant;
  }
  function mesurer(precedent, instant) {
    actualiser(instant);
    if (precedent && instant - precedent.instant <= intervalleMax) {
      compter(precedent.contexte, precedent.instant, instant);
    }
  }
  function relever(evenement, cle, phase) {
    if (!evenement.isTrusted || document.hidden) return;
    const instant = performance.now();
    const precedent = gestes.get(cle);
    if (phase === "debut" && emplacement(evenement.target)) {
      gestes.set(cle, { contexte: enCours() ?? navigation, instant });
    } else if (precedent) {
      mesurer(precedent, instant);
      if (phase === "fin") gestes.delete(cle);
      else precedent.instant = instant;
    }
  }
  for (const [type, phase] of [["pointerdown", "debut"], ["pointermove", "suite"], ["pointerup", "fin"], ["pointercancel", "fin"]]) {
    document.addEventListener(type, evenement => {
      if (evenement.pointerType !== "touch") relever(evenement, "p" + evenement.pointerId, phase);
    }, { capture: true, passive: true });
  }
  for (const [type, phase] of [["touchstart", "debut"], ["touchmove", "suite"], ["touchend", "fin"], ["touchcancel", "fin"]]) {
    document.addEventListener(type, evenement => {
      for (const doigt of evenement.changedTouches) relever(evenement, "t" + doigt.identifier, phase);
    }, { capture: true, passive: true });
  }
  document.addEventListener("keydown", evenement =>
    relever(evenement, "k" + evenement.code, evenement.repeat ? "suite" : "debut"), true);
  document.addEventListener("keyup", evenement => relever(evenement, "k" + evenement.code, "fin"), true);
  document.addEventListener("beforeinput", evenement => {
    if (!evenement.isTrusted || document.hidden || !emplacement(evenement.target)) return;
    saisie = { cible: evenement.target, contexte: enCours() ?? navigation, instant: performance.now() };
  }, true);
  document.addEventListener("input", evenement => {
    if (!evenement.isTrusted || document.hidden || !emplacement(evenement.target)) return;
    const instant = performance.now();
    const contexte = enCours() ?? navigation;
    if (edition?.cible === evenement.target && edition.contexte === contexte) mesurer(edition, instant);
    if (saisie?.cible === evenement.target && saisie.contexte === contexte) mesurer(saisie, instant);
    edition = { cible: evenement.target, contexte, instant };
    saisie = null;
  }, true);
  document.addEventListener("wheel", evenement => {
    if (!evenement.isTrusted || document.hidden || !emplacement(evenement.target)) return;
    const contexte = enCours() ?? navigation;
    const instant = performance.now();
    if (defilement?.contexte === contexte && instant - defilement.instant <= 150) mesurer(defilement, instant);
    defilement = { contexte, instant };
  }, { capture: true, passive: true });
  function suspendre() {
    actualiser();
    parole = edition = saisie = defilement = null;
    gestes.clear();
  }
  window.addEventListener("blur", suspendre);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) return;
    suspendre();
    if (enCours()) report();
  });
  return {
    actualiser,
    ajouterTransition(duree) {
      if (document.hidden || !Number.isFinite(duree) || duree <= 0) return;
      (enCours() ?? navigation).activeMs += duree;
      cumul += duree;
    },
    commencer(contexte) {
      contexte.activeMs = navigation.activeMs;
      fins.set(contexte, fins.get(navigation) ?? 0);
      for (const geste of gestes.values()) {
        if (geste.contexte === navigation) geste.contexte = contexte;
      }
      navigation = { activeMs: 0 };
    },
    get tempsTotal() { return cumul; },
    get tempsNavigation() { return navigation.activeMs; },
    debutParole(reconnaissance) {
      const contexte = enCours();
      if (!contexte || document.hidden) return;
      actualiser();
      parole = { reconnaissance, contexte, instant: performance.now() };
    },
    finParole(reconnaissance) {
      if (parole?.reconnaissance !== reconnaissance) return;
      actualiser();
      parole = null;
    },
  };
}

function dtInstallerChronometre() {
  const module = document.querySelector("main[data-dt-essai-temps]");
  if (!module) return;
  const sortie = document.createElement("output");
  sortie.id = "dtTempsActivite";
  sortie.setAttribute("aria-live", "off");
  module.append(sortie);
  function afficher() {
    accrue();
    const duree = dtChronometrage.tempsTotal;
    const secondes = Math.floor(duree / 1000);
    const champs = [Math.floor(secondes / 3600), Math.floor(secondes / 60) % 60, secondes % 60];
    sortie.textContent = "Temps actif " + champs.map(champ => String(champ).padStart(2, "0")).join(":") +
      "," + Math.floor(duree / 100) % 10;
  }
  setInterval(afficher, 100);
  afficher();
}

function installerEcransActivites() {
  const barre = $("dtBarreActivite");
  const retourPhrases = $("dtRetourPhrases");
  const revision = $("cumWarning");
  const jeux = $("gamesMenu");
  const ouvrirJeux = $("dtOuvrirJeux");
  let boutonOrigine = null;
  function actualiser() {
    const ouverte = panel.childElementCount > 0 || !revision.hidden;
    retourPhrases.hidden = !panel.querySelector("#dtPhraseFrancaise");
    if (ouverte === !barre.hidden) return;
    barre.hidden = !ouverte;
    document.body.classList.toggle("dt-activite-ouverte", ouverte);
    const cadre = window.frameElement;
    if (cadre?.id === "moduleFrame") cadre.closest("#moduleView")?.classList.toggle("dt-module-activite", ouverte);
    if (ouverte) window.scrollTo(0, 0);
    else if (boutonOrigine?.isConnected) boutonOrigine.focus({ preventScroll: true });
  }
  document.addEventListener("click", evenement => {
    const bouton = evenement.target.closest("#menuListe button");
    if (!bouton || !barre.hidden) return;
    boutonOrigine = jeux.contains(bouton) ? ouvrirJeux : bouton;
    dtDepuisPartie = document.body.classList.contains("in-week");
  }, true);
  ouvrirJeux.onclick = () => { jeux.open = !jeux.open; };
  jeux.addEventListener("toggle", () => ouvrirJeux.setAttribute("aria-expanded", String(jeux.open)));
  $("dtRetourActivites").addEventListener("click", dtRevenirAuxActivites);
  retourPhrases.addEventListener("click", dtRevenirAuxPhrases);
  const observation = new MutationObserver(actualiser);
  observation.observe(panel, { childList: true });
  observation.observe(revision, { attributes: true, attributeFilter: ["hidden"] });
  actualiser();
}

function organiserMenuActivites(page) {
  const menu = /<nav>(<button onclick="list\(\)">[^<]+<\/button>)(<button onclick="cards\(\)">[^<]+<\/button>)(<button onclick="start\('mix',false\)">)[^<]+<\/button>(<button id="conjugate"[^>]+>[^<]+<\/button>)(<details id="gamesMenu">)<summary>[\s\S]*?<\/summary>([\s\S]*?<\/details>)(<button onclick="start\('de',false\)">[^<]+<\/button>)([\s\S]*?)<\/nav>/;
  return remplacer(page, menu, (_, vocabulaire, cartes, exercices, conjuguer, jeux, boutonsJeux, dire, revision) => `<nav class="dt-menu-activites" aria-label="Activités">
    <div class="dt-grille-activites">
      ${vocabulaire}
      ${exercices}Révision variée</button>
      ${cartes}
      <button id="dtOuvrirJeux" type="button" aria-controls="gamesMenu" aria-expanded="false">Jeux</button>
      ${dire}
      <button id="formerPhrases" type="button" data-dt-activite="phrases" onclick="dtFormerPhrases()" hidden>Former des phrases<small>simples ou complexes</small></button>
      ${conjuguer}
    </div>
    ${jeux}<summary hidden>Jeux</summary>${boutonsJeux}
    ${revision}
  </nav>`);
}

function adapterEcransActivites(page, idListe = "") {
  page = page.replace("<main>", '<main class="dt-sommaire">')
    .replace('id="identity"', 'id="identity" class="dt-identite-liste"')
    .replace('id="progressStudent"', 'id="progressStudent" class="dt-progression-liste"')
    .replace('id="homeWeeks"', 'id="homeWeeks" class="dt-grille-parties"');
  page = organiserMenuActivites(page);
  page = remplacer(page, /function updateNav\(\)\{/, `function updateNav(){
    $("formerPhrases").hidden = !ids().length;`);
  page = page.replace("<script>", `<script>\nconst dtIdListePhrases = ${js(idListe)};\nconst dtDernierSuivi = new WeakMap();\nlet dtChronometrage;\n${scriptPhrases}\n`);
  page = remplacer(page, /const a=activity;\s*accrue\(\);(?=activity\.finished=)/,
    `const a=activity; accrue();
    const maintenant = Date.now();
    if (!finished && !stopped && !document.hidden && maintenant - (dtDernierSuivi.get(a) ?? 0) < 4000) return;
    dtDernierSuivi.set(a, maintenant);
    `);
  page = remplacer(page, /function beginActivity\(label,total\)\{/,
    "function beginActivity(label,total,enregistrerDebut=true){");
  page = remplacer(page, /activeMs:0,tick:Date\.now\(\),lastInput:Date\.now\(\)\};report\(\);return true/,
    "activeMs:0};dtChronometrage?.commencer(activity);if(enregistrerDebut)report();return true");
  page = remplacer(page, /function accrue\(\)\{[^\r\n]*\}\r?\nfor\(const ev of \['pointerdown','keydown','touchstart'\]\)[^\r\n]*\r?\ndocument\.addEventListener\('visibilitychange',[\s\S]*?(?=\r?\nsetInterval\(\(\)=>\{if\(activity)/,
    "function accrue() { dtChronometrage?.actualiser(); }");
  page = page.replaceAll("Math.round(a.activeMs/1000)", "Math.min(86400,Math.round(a.activeMs)/1000)");
  page = remplacer(page, /<section>(?=<div id="identity")/, '<section id="menuListe" class="dt-contexte-liste">');
  page = remplacer(page, /<div id="cumWarning" hidden><\/div><\/section><section id="panel">/,
    '</section><div id="dtBarreActivite" hidden>' +
    '<button id="dtRetourPhrases" type="button" hidden>← Retour à « Former des phrases »</button>' +
    '<button id="dtRetourActivites" type="button">← Retour aux activités</button></div>' +
    '<section id="cumWarning" hidden></section><section id="panel">');
  page = page.replace(/week\.value=\$\{i\+1\};enterWeek\(\);panel\.innerHTML=''/g, "dtChoisirPartie(${i+1})")
    .replace("week.onchange=function(){enterWeek();list();}", "week.onchange=()=>dtChoisirPartie(Number(week.value));")
    .replaceAll('id="exerciseBack"', 'id="exerciseBack" hidden');
  page = remplacer(page, /let i=cl\[ci\];panel\.innerHTML=`<small>Carte/,
    `const i=cl[ci], allemand = esc(data[i][0]+data[i][3]), francais = esc(data[i][1]);
    panel.innerHTML=\`<button type="button" id="inverserCartes" onclick="dtAllemandEnPremier=!dtAllemandEnPremier;card();$('inverserCartes').focus()">Inverser les langues <small>\${dtAllemandEnPremier ? 'Allemand → Français' : 'Français → Allemand'}</small></button><small>Carte`);
  page = remplacer(page, /<div class="word">\$\{esc\(data\[i\]\[1\]\)\}<\/div>(?=<button class="primary" onclick="this.hidden=true)/,
    '<div class="word">${dtAllemandEnPremier ? allemand : francais}</div>');
  page = remplacer(page, /(<div id="back" hidden><div class="word">)\$\{esc\(data\[i\]\[0\]\+data\[i\]\[3\]\)\}(<\/div>)/,
    (_, debut, fin) => debut + '${dtAllemandEnPremier ? francais : allemand}' + fin);
  page = remplacer(page, /<\/script>(?=\s*<\/html>\s*$)/, `
let dtDepuisPartie = document.body.classList.contains("in-week");
let dtAllemandEnPremier = false;
${[dtChoisirPartie, dtRevenirAuxActivites, dtSuivreInteractions, dtInstallerChronometre, installerEcransActivites].join("\n")}
dtChronometrage = dtSuivreInteractions();
window.dtCompterTransition = duree => dtChronometrage.ajouterTransition(duree);
window.dtCloreChronometrage = () => {
  if ((!activity || activity.finished) && dtChronometrage.tempsNavigation > 0) {
    if (beginActivity("Navigation", 0, false)) report(true);
  }
};
installerEcransActivites();
dtInstallerChronometre();
</script>`);
  return page.replace("</style>", `@media screen {
    #dtBarreActivite[hidden], #dtRetourPhrases[hidden], #exerciseBack[hidden] {display:none!important}
    #dtBarreActivite {display:flex;flex-wrap:wrap;gap:.3rem;position:sticky;top:0;z-index:5;padding:.25rem 0;background:var(--dt-fond,#e3e9d8)}
    #dtBarreActivite > button {margin:0;min-height:44px;padding:.45rem .65rem;width:auto;font-size:.9rem}
    #dtRetourPhrases:not([hidden]), #dtRetourPhrases:not([hidden]) + #dtRetourActivites {flex:1;min-inline-size:0}
    #dtTempsActivite {position:fixed;inset:auto .4rem .4rem auto;z-index:6;pointer-events:none;white-space:nowrap;
      font-size:.81rem;font-variant-numeric:tabular-nums;padding:.25rem .4rem;border-radius:.3rem;background:#253b31;color:white}
    body.dt-activite-ouverte main > :is(header,#menuListe) {display:none!important}
    #panel > #inverserCartes {grid-column:1/-1;justify-self:start;inline-size:auto}
    #inverserCartes small {display:block}
  ${stylePhrases}
  ${styleSommaireListe}
  }</style>`);
}

export function rendreListe(gabarit, pont, liste, eleve, session) {
  const titre = html(liste.titre);
  const tailles = taillesParties(liste);
  const allemandFrancais = liste.mots.map(([allemand, francais]) => [allemand, francais, "", ""]);
  let page = remplacer(adapterModule(gabarit, true), /\bconst data=\[[^\r\n]*?\];/, `const data=${js(allemandFrancais)};`);
  page = remplacer(page, /\bconst sizes=\[[^\r\n]*?\];/, `const sizes=${js(tailles)};`);
  const titres = tailles.map((taille, index) => {
    const nombre = taille + (taille === 1 ? " mot" : " mots");
    const titrePartie = liste.titresParties?.[index];
    return titrePartie ? `${titrePartie} · ${nombre}` : nombre;
  });
  page = remplacer(page, /\bconst titles=\[[^\r\n]*?\];/, `const titles=${js(titres)};`);
  page = remplacer(page, /\bconst cases=\{[^\r\n]*?\};/, "const cases={};");
  page = remplacer(page, /\bconst gapPrompts=\{[^\r\n]*?\};/, "const gapPrompts={};");
  page = remplacer(page, /for\(let i=1;i<=10;i\+\+\)week\.add/, "for(let i=1;i<=sizes.length;i++)week.add");
  page = page.replace("weeks:Array.from({length:10}", "weeks:Array.from({length:sizes.length}");
  page = page.replaceAll("Semaine", "Teil").replaceAll("semaine", "partie");
  page = remplacer(page, /ok=w&&c;attempts\+\+;/, `ok=w&&c;attempts++;
  if (test) {
    const tentatives = activity.tentatives ??= [];
    tentatives[attempts - 1] = (tentatives[attempts - 1] ?? 0) + Number(ok);
  }`);
  page = remplacer(page, /const payload=\{\.\.\.a,activeTiming:/, "const payload={...a,tentatives:a.tentatives?.slice(),activeTiming:");
  page = remplacer(page, /<h1>Deutsch - Basisvokabeln<\/h1><p>[^<]+<\/p>/,
    `<h1>${titre}</h1><p>${liste.mots.length} entrées${tailles.length > 1 ? ` · ${tailles.length} parties` : ""} · ${html(liste.niveaux.join(", "))}</p>`);
  const versionMots = liste.versionMots ?? 1;
  const cleVocabulaire = versionMots === 1 ? liste.id : `${liste.id}-mots-${versionMots}`;
  page = page.replaceAll("deutsch-training-v1:", `deutsch-training-liste-${cleVocabulaire}:`);
  page = adapterReponsesOrales(masquerMessagesTransmission(page));
  page = afficherConsigneTestFinal(adapterActivitesCumulatives(page, tailles.length > 1));
  const masques = ["#conjugate", 'label[for="week"]', "#week"];
  if (tailles.length === 1) {
    masques.push("#homeActions", "#home");
    if (!liste.titresParties?.[0]) masques.push("#weekHeading");
    page = remplacer(page, /panel\.innerHTML='';loadProgress\(\);/, "dtChoisirPartie(1);loadProgress();");
  }
  page = page.replace("function updateNav(){", `function updateNav(){
    document.querySelectorAll('button[onclick="pairs()"],button[onclick="blast()"]').forEach(bouton => {
      bouton.hidden = ids().length < 2;
    });
    document.querySelector('button[onclick="intruder()"]').hidden = !questionsIntrus(data, ids()).length;`);
  page = remplacer(page, /function intruder\(\)\{[^\r\n]+/, `${questionsIntrus.toString()}
function intruder() {
  const items = questionsIntrus(data, ids());
  if (!items.length) return;
  const jeu = gameStart("Trouve l’intrus", shuffle(items));
  if (jeu) intruderRound(jeu);
}`);
  page = page.replace('<h2>Trouve l’intrus</h2><div id="choices"', '<h2>Trouve l’intrus</h2><p>Quel nom a un article différent ?</p><div id="choices"');
  page = page.replace("</style>", `${masques.join(",")}{display:none!important}</style>`);
  const valeurs = { "eleve.id": eleve.id, "eleve.prenom": eleve.prenom, "eleve.classe": eleve.classe, session };
  page = page.replace(/<\?=\s*(eleve\.(?:id|prenom|classe)|session)\s*\?>/g, (_, cle) => html(valeurs[cle]));
  const pontListe = pont.replace('/api.js', `/api.js?liste=${liste.id}`);
  page = adapterEcransActivites(ajouterImpressionModule(page, "Teil", tailles.length > 1), liste.id);
  return page.replace(/<script(?:\s[^>]*)?>/i, balise => pontListe + balise);
}
