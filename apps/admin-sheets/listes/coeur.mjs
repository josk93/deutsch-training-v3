export const classes = ["Seconde", "Première 1", "Première 2", "Terminale 1", "Terminale 2"];
const normaliser = valeur => valeur.normalize("NFC").toLocaleLowerCase("fr");
export const taillePartieParDefaut = 20;

export function lireListe({ titre, niveaux, vocabulaire, motsParPartie, titresParties }) {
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

export function reponseCorrespond(saisie, attendu, majuscules) {
  const nettoyer = texte => texte.trim().normalize("NFC").replace(/[’‘]/g, "'").replace(/\s+/g, " ");
  const reponse = nettoyer(saisie);
  const reference = nettoyer(attendu);
  if (reponse.toLowerCase() !== reference.toLowerCase()) return false;
  if (!majuscules) return true;
  const caracteres = Array.from(reponse);
  return Array.from(reference).every((caractere, index) => !/\p{Lu}/u.test(caractere) || caractere === caracteres[index]);
}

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
      .replace("}return ", "}const accepte = mot => reponseCorrespond(n, mot, verifierMajuscules && currentType !== 'fr' && currentType !== 'grammar'); return ")
      .replace("n===norm(expected)||expected.split(' / ').some(x=>norm(x)===n)", "accepte(expected)||expected.split(' / ').some(accepte)")
      .replace("norm(expected.replace(/\\s*\\([^)]*\\)/g,''))===n", "norm(expected.replace(/\\s*\\([^)]*\\)/g,''))===norm(n)")
      .replace("[norm(data[24][0]),norm(data[25][0])].includes(n)", "[data[24][0],data[25][0]].some(accepte)");
    if (!fonction.includes("accepte(expected)")) throw Error("Le moteur de correction du module doit être vérifié.");
    return reponseCorrespond.toString() + "\n" + fonction;
  }).replace("fb.textContent=targetCase?", "fb.textContent=!w&&wordOK(v,false)?'Achtung! Nomen schreibt man groß.':targetCase?")
    .replace("][pos%3]:'Réponse attendue : '+expected", "][pos%3]:(!w&&wordOK(v,false)?'Achtung! Nomen schreibt man groß. ':'')+'Réponse attendue : '+expected");
}

function progressionCompacte(progression) {
  const compteur = document.getElementById("progressStudent");
  if (!compteur) return;
  const semaines = progression.weeks ?? [];
  const actif = document.body.classList.contains("in-week") ? Number(week.value) - 1 : -1;
  const resultat = actif >= 0 ? semaines[actif] : semaines
    .filter(partie => partie.first != null).reduce((dernier, partie) => !dernier || partie.date >= dernier.date ? partie : dernier, null);
  const tests = document.createElement("div");
  tests.textContent = `Tests faits : ${progression.done ?? 0}/${sizes.length} · Tests cumulatifs : ${progression.cumulativeTotal ?? progression.cumulativeDone ?? 0}`;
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

export function adapterModule(gabarit) {
  let page = corrigerMajuscules(gabarit)
    .replace("<p><small>Toutes les activités et leur progression sont transmises au professeur.</small></p>", "")
    .replace(/<p>\s*<small>Les résultats restent aussi dans ce navigateur\. Le suivi des activités est transmis à Google Sheets\.<\/small>\s*<\/p>/, "")
    .replaceAll("Les résultats restent aussi dans ce navigateur. Le suivi des activités est transmis à Google Sheets.", "")
    .replaceAll("$('sync').textContent='Suivi enregistré.';", "$('sync').textContent='';");
  page = remplacer(page, /function showProgress\(p\)\s*\{[\s\S]*?\n\}(?=\r?\nfunction loadProgress)/,
    `${progressionCompacte.toString()}
function showProgress(p) {
  progressData = p;
  drawHomeWeeks();
  progressionCompacte(p);
}`);
  page = page.replace("document.body.classList.add('in-week')", "document.body.classList.add('in-week');if(progressData)progressionCompacte(progressData)");
  return page.replace("</style>", "#progressStudent{margin:.35rem 0;line-height:1.3}#sync:empty{display:none}</style>");
}

export function lireSourceHistorique(gabarit) {
  const donnees = gabarit.match(/\bconst data\s*=\s*(\[[^\r\n]+?\]);\s*const sizes\s*=\s*(\[[^\r\n]+?\]);\s*const titles\s*=\s*(\[[^\r\n]+?\]);/);
  if (!donnees) throw Error("Impossible de lire le vocabulaire du module.");
  const [, vocabulaire, tailles, titres] = donnees;
  return { vocabulaire: JSON.parse(vocabulaire), tailles: JSON.parse(tailles), titresParties: JSON.parse(titres) };
}

export function lireEditionParties({ titre, niveaux, parties }) {
  if (!Array.isArray(parties) || !parties.length) throw Error("Ajoute au moins une sous-liste.");
  const listes = parties.map((partie, index) => {
    if (typeof partie?.titre !== "string" || partie.titre.trim().length > 100) throw Error(`Vérifie le titre de la partie ${index + 1}.`);
    try {
      return lireListe({ titre, niveaux, vocabulaire: partie.vocabulaire });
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
  let page = adapterModule(gabarit);
  if (!liste.mots) return page;
  page = remplacer(page, /<h1>[^<]+<\/h1>/, `<h1>${html(liste.titre)}</h1>`);
  page = remplacer(page, /\bconst titles=\[[^\r\n]*?\];/, `const titles=${js(liste.titresParties)};`);
  if (liste.versionMots === 1) return page;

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
  return page;
}

export const html = valeur => String(valeur).replace(/[&<>"']/g,
  caractere => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[caractere]);
const js = valeur => JSON.stringify(valeur).replaceAll("<", "\\u003c");

function remplacer(texte, motif, valeur) {
  if (!motif.test(texte)) throw Error("Le gabarit Basisvokabeln ne correspond pas à la version testée.");
  return texte.replace(motif, typeof valeur === "function" ? valeur : () => valeur);
}

export function rendreListe(gabarit, pont, liste, eleve, session) {
  const titre = html(liste.titre);
  const tailles = taillesParties(liste);
  const allemandFrancais = liste.mots.map(([allemand, francais]) => [allemand, francais, "", ""]);
  let page = remplacer(adapterModule(gabarit), /\bconst data=\[[^\r\n]*?\];/, `const data=${js(allemandFrancais)};`);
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
  page = page.replace("weekColors[i]};color:${[0,1,4,5,9].includes(i)", "weekColors[i % weekColors.length]};color:${[0,1,4,5,9].includes(i % weekColors.length)");
  page = page.replace("week.value=${i+1};enterWeek();panel.innerHTML=''", "week.value=${i+1};list()");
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
  page = page.replace("catch(e){$('sync').textContent='Transmission non confirmée. La prochaine mise à jour réessaiera.';",
    "catch(e){$('sync').textContent=e?.message?.startsWith('Cette liste a été modifiée.') ? e.message : 'Transmission non confirmée. La prochaine mise à jour réessaiera.';");
  const masques = ["#homeFinal", "#cumulative", "#conjugate"];
  masques.push('label[for="week"]', "#week");
  if (tailles.length === 1) {
    masques.push("#home", "#homeWeeks", "#weekHeading");
    page = remplacer(page, /panel\.innerHTML='';loadProgress\(\);/, "panel.innerHTML='';list();loadProgress();");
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
  page = page.replace("</style>", `${masques.join(",")}{display:none!important} #homeWeeks{grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr))}</style>`);
  const valeurs = { "eleve.id": eleve.id, "eleve.prenom": eleve.prenom, "eleve.classe": eleve.classe, session };
  page = page.replace(/<\?=\s*(eleve\.(?:id|prenom|classe)|session)\s*\?>/g, (_, cle) => html(valeurs[cle]));
  const pontListe = pont.replace('/api.js', `/api.js?liste=${liste.id}`);
  return page.replace(/<script(?:\s[^>]*)?>/i, balise => pontListe + balise);
}
