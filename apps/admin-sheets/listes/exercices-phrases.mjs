import { sansIndicationsPluriel } from "./pluriels.mjs";

export function dtSansPoint(texte) { return texte.trimEnd().replace(/[.!?]+$/, "").trim(); }
export function dtMinusculeInitiale(texte) { return texte.charAt(0).toLowerCase() + texte.slice(1); }
export function dtMajusculeInitiale(texte) { return texte.charAt(0).toUpperCase() + texte.slice(1); }

const dtTempsPhrases = [["present", "Présent"], ["passe", "Passé composé"], ["imparfait", "Imparfait"]];
const dtConnecteursPhrases = [
  ["zuerst", "d’abord"], ["dann", "ensuite"], ["danach", "après cela"], ["deshalb", "c’est pourquoi"],
  ["außerdem", "en plus"], ["am Ende", "à la fin"], ["zum Schluss", "pour finir"], ["also", "donc"],
  ["allerdings", "cependant"], ["denn", "car"], ["aber", "mais"], ["einerseits", "d’un côté"], ["andererseits", "de l’autre"],
];

// Infinitif, présent, Präteritum, participe, auxiliaire pour « ich », formes françaises et objet usuel.
const dtActionsPhrases = {
  lernen: ["lerne", "lernte", "gelernt", "habe", "apprendre", "j’apprends", "j’ai appris", "j’apprenais", "Deutsch", "l’allemand"],
  vergessen: ["vergesse", "vergaß", "vergessen", "habe", "oublier", "j’oublie", "j’ai oublié", "j’oubliais", "den Schlüssel", "la clé"],
  verlieren: ["verliere", "verlor", "verloren", "habe", "perdre", "je perds", "j’ai perdu", "je perdais", "den Schlüssel", "la clé"],
  verstehen: ["verstehe", "verstand", "verstanden", "habe", "comprendre", "je comprends", "j’ai compris", "je comprenais", "die Frage", "la question"],
  wachsen: ["wachse", "wuchs", "gewachsen", "bin", "grandir", "je grandis", "j’ai grandi", "je grandissais", "", ""],
  wissen: ["weiß", "wusste", "gewusst", "habe", "savoir", "je sais", "j’ai su", "je savais", "die Antwort", "la réponse"],
  essen: ["esse", "aß", "gegessen", "habe", "manger", "je mange", "j’ai mangé", "je mangeais", "Brot", "du pain"],
  trinken: ["trinke", "trank", "getrunken", "habe", "boire", "je bois", "j’ai bu", "je buvais", "Wasser", "de l’eau"],
  lesen: ["lese", "las", "gelesen", "habe", "lire", "je lis", "j’ai lu", "je lisais", "das Buch", "le livre"],
  schreiben: ["schreibe", "schrieb", "geschrieben", "habe", "écrire", "j’écris", "j’ai écrit", "j’écrivais", "den Brief", "la lettre"],
  sehen: ["sehe", "sah", "gesehen", "habe", "voir", "je vois", "j’ai vu", "je voyais", "den Bus", "le bus"],
  nehmen: ["nehme", "nahm", "genommen", "habe", "prendre", "je prends", "j’ai pris", "je prenais", "den Bus", "le bus"],
  kaufen: ["kaufe", "kaufte", "gekauft", "habe", "acheter", "j’achète", "j’ai acheté", "j’achetais", "Brot", "du pain"],
  spielen: ["spiele", "spielte", "gespielt", "habe", "jouer", "je joue", "j’ai joué", "je jouais", "Fußball", "au foot"],
  finden: ["finde", "fand", "gefunden", "habe", "trouver", "je trouve", "j’ai trouvé", "je trouvais", "den Schlüssel", "la clé"],
  helfen: ["helfe", "half", "geholfen", "habe", "aider", "j’aide", "j’ai aidé", "j’aidais", "dem Kind", "l’enfant"],
  anrufen: ["rufe", "rief", "angerufen", "habe", "appeler", "j’appelle", "j’ai appelé", "j’appelais", "meine Mutter", "ma mère", "an"],
  zuhören: ["höre", "hörte", "zugehört", "habe", "écouter", "j’écoute", "j’ai écouté", "j’écoutais", "dem Lehrer", "le professeur", "zu"],
  sprechen: ["spreche", "sprach", "gesprochen", "habe", "parler", "je parle", "j’ai parlé", "je parlais", "mit Tom", "avec Tom"],
  fahren: ["fahre", "fuhr", "gefahren", "bin", "aller", "je vais", "je suis allé", "j’allais", "mit dem Bus", "en bus"],
  gehen: ["gehe", "ging", "gegangen", "bin", "aller", "je vais", "je suis allé", "j’allais", "nach Hause", "à la maison"],
  kommen: ["komme", "kam", "gekommen", "bin", "venir", "je viens", "je suis venu", "je venais", "nach Hause", "à la maison"],
  schlafen: ["schlafe", "schlief", "geschlafen", "habe", "dormir", "je dors", "j’ai dormi", "je dormais", "gut", "bien"],
  warten: ["warte", "wartete", "gewartet", "habe", "attendre", "j’attends", "j’ai attendu", "j’attendais", "auf den Bus", "le bus"],
  haben: ["habe", "hatte", "gehabt", "habe", "avoir", "j’ai", "j’ai eu", "j’avais", "Zeit", "du temps"],
  sein: ["bin", "war", "gewesen", "bin", "être", "je suis", "j’ai été", "j’étais", "zu Hause", "à la maison"],
};

const dtObjetsPhrases = {
  sehen: [["der Bus", "den Bus", "le bus"], ["das Auto", "das Auto", "la voiture"], ["die Schule", "die Schule", "l’école"],
    ["der Hund", "den Hund", "le chien"], ["das Haus", "das Haus", "la maison"], ["das Baby", "das Baby", "le bébé"]],
  lesen: [["das Buch", "das Buch", "le livre"], ["der Brief", "den Brief", "la lettre"], ["die Zeitung", "die Zeitung", "le journal"]],
  essen: [["das Brot", "Brot", "du pain"], ["die Pizza", "Pizza", "de la pizza"], ["die Nudeln", "Nudeln", "des pâtes"]],
  trinken: [["das Wasser", "Wasser", "de l’eau"], ["die Milch", "Milch", "du lait"], ["der Tee", "Tee", "du thé"]],
  helfen: [["das Kind", "dem Kind", "l’enfant"], ["die Frau", "der Frau", "la femme"], ["der Mann", "dem Mann", "l’homme"]],
  vergessen: [["der Schlüssel", "den Schlüssel", "la clé"], ["die Tasche", "die Tasche", "le sac"]],
};

const dtLocutionsPhrases = {
  "jm helfen": "helfen", "jemandem helfen": "helfen", "jn anrufen": "anrufen", "jm zuhören": "zuhören",
  "mit jm sprechen": "sprechen", "auf jn warten": "warten",
  "er vergisst": "vergessen", "er hat vergessen": "vergessen", "sie vergaß": "vergessen",
  "sie verlor": "verlieren", "er hat verloren": "verlieren", "sie verstand": "verstehen",
  "sie hat verstanden": "verstehen", "sie wächst": "wachsen", "er wuchs": "wachsen", "sie ist gewachsen": "wachsen", "er weiß": "wissen",
};

const dtAdjectifsPhrases = {
  glücklich: "heureux", müde: "fatigué", krank: "malade", froh: "content", groß: "grand", klein: "petit",
  jung: "jeune", alt: "vieux", stark: "fort", schnell: "rapide", leise: "discret", ruhig: "calme", nett: "gentil",
};

const dtSuitesAvecWeil = {
  lernen: ["frage ich den Lehrer", "je pose une question au professeur"],
  vergessen: ["frage ich Tom", "je demande à Tom"],
  verlieren: ["suche ich weiter", "je continue de chercher"],
  verstehen: ["bin ich froh", "je suis content"],
  wissen: ["melde ich mich", "je lève la main"],
  essen: ["bin ich satt", "je n’ai plus faim"],
  trinken: ["habe ich keinen Durst", "je n’ai plus soif"],
  lesen: ["bin ich zu Hause", "je suis à la maison"],
  sehen: ["warte ich", "j’attends"],
  nehmen: ["gehe ich zur Haltestelle", "je vais à l’arrêt de bus"],
  spielen: ["bin ich im Park", "je suis au parc"],
  fahren: ["gehe ich zur Haltestelle", "je vais à l’arrêt de bus"],
  sein: ["bleibe ich zu Hause", "je reste à la maison"],
};

const dtFormesFrequentes = "bin bist ist sind seid war warst waren wart habe hast hat haben habt hatte hattest hatten hattet kann kannst können könnt konnte konntest konnten konntet muss musst müssen müsst musste mussten will willst wollen wollt wollte wollten darf darfst dürfen dürft durfte durften soll sollst sollen sollte sollen mag magst mögen mochte möchten möchte weiß weiss weißt wisst wissen wusste wussten sage sagst sagt sagten sagte komme kommst kommt kamen komm kommst gehe gehst geht ging gingst gingen mache machst macht machte machten lerne lernst lernt lernte lernten übe übst übt fragte frage fragst fragt weißt heißt heiße heißest heissen wohne wohnst wohnt wohnte esse isst esst essen aß aßen saß sitzt sitzt sitze saßen sehe siehst sieht seht sah sahen spreche sprichst spricht sprachen spricht spiele spielst spielt spielte schlafe schläfst schläft schlief wächst wuchs vergesse vergisst verlor verliert verstehe versteht verstand gibst gibt gebe gab nehme nimmst nimmt nahm bleibe bleibt blieb arbeitet arbeite arbeitest arbeitete lachen lacht regnet regnete stehe stehst steht stand standest steh ruf ruft rufe hörst hört höre passe passt passtest mögen wartest wartet fahre fährst fährt fuhr fuhrst werden werde wirst wird wurden wurde repariert schützt schütze verzichte verzichtet ändere ändert sensibilisieren sensibilisiert retten rette rettet ernähre ernährt entscheide entscheidet wünsche wünscht freut freue betrüge betrügt";

const dtLexiqueCommunPhrases = {
  ich: "je", du: "tu", er: "il", sie: "elle / ils / elles", es: "il / ce", wir: "nous", ihr: "vous",
  man: "on", mich: "me", mir: "à moi", dich: "te", dir: "à toi", sich: "se", ihn: "le", ihm: "lui",
  dieser: "ce", diesem: "ce (datif)", meine: "ma", mein: "mon", den: "le (accusatif)", dem: "au (datif)",
  der: "le / pronom relatif", die: "la / les / pronom relatif", das: "le / ce / pronom relatif", des: "du (génitif)",
  ein: "un", eine: "une", einem: "à un (datif)", einer: "à une (datif)", wem: "à qui", wen: "qui (accusatif)",
  was: "ce que / quoi", wo: "où", wer: "qui", an: "à / préverbe", auf: "sur / préverbe", in: "dans", im: "dans le",
  mit: "avec", für: "pour", zu: "à / préverbe", nach: "vers / après", von: "de", und: "et", dass: "que", weil: "parce que",
  wenn: "quand / si", heute: "aujourd’hui", gestern: "hier", früher: "avant", jetzt: "maintenant", hier: "ici",
  müde: "fatigué", glücklich: "heureux", klein: "petit", schön: "beau", gut: "bien / bon", froh: "content",
  gegensatz: "contraste", mädchen: "fille", junge: "garçon", frage: "question", antwort: "réponse", tom: "Tom",
  paul: "Paul", anna: "Anna", tag: "jour", wort: "mot", deutsch: "allemand", schlüssel: "clé", kind: "enfant",
  mutter: "mère", lehrer: "professeur", hause: "maison", zeit: "temps", pause: "pause", brief: "lettre",
  buch: "livre", brot: "pain", wasser: "eau", bus: "bus", fußball: "foot", plan: "plan", projekt: "projet",
  schwester: "sœur", stadt: "ville", park: "parc", schule: "école", auto: "voiture", pizza: "pizza", hund: "chien",
  mann: "homme", frau: "femme", leute: "gens", baby: "bébé", ort: "lieu", restaurant: "restaurant", klar: "clair",
  bin: "suis", bist: "es", ist: "est", sind: "sommes / sont", sein: "être", war: "étais / était", gewesen: "été",
  habe: "ai", hast: "as", hat: "a", haben: "avoir", hatte: "avais / avait", gehabt: "eu",
  kann: "peux / peut", kannst: "peux", konnte: "pouvais / pouvait", können: "pouvoir", übe: "m’exerce",
  anfang: "début", ende: "fin", schluss: "fin", am: "à la / au", zum: "au / pour le",
};

function dtLexiqueEnContexte(phrase, sources) {
  const traductions = new Map(Object.entries(dtLexiqueCommunPhrases));
  for (const [mot, sens] of sources) {
    const propre = dtCleMotPhrase(mot);
    traductions.set(propre, sens);
    const nom = propre.match(/^(?:der|die|das) (\p{L}+)$/u)?.[1];
    if (nom && !traductions.has(nom)) traductions.set(nom, sens);
  }
  for (const [lemme, [present, imparfait, participe, , sens, sensPresent, , sensImparfait]] of Object.entries(dtActionsPhrases)) {
    if (!traductions.has(lemme)) traductions.set(lemme, sens);
    if (!traductions.has(participe)) traductions.set(participe, sens + " (participe passé)");
    if (!traductions.has(present)) traductions.set(present, sensPresent);
    if (!traductions.has(imparfait)) traductions.set(imparfait, sensImparfait);
  }
  const groupes = new Map(dtConnecteursPhrases.filter(([mot]) => mot.includes(" ")).map(([mot, fr]) => [mot.toLowerCase(), fr]));
  groupes.set("im gegensatz zu", "contrairement à");
  groupes.set("zu hause", "à la maison");
  for (const [mot, fr] of dtConnecteursPhrases) traductions.set(mot.toLowerCase(), fr);
  const segmente = phrase.match(/„[^“]+“|\b(?:im Gegensatz zu|am Ende|zum Schluss|zu Hause)\b|[\p{L}\p{M}\d]+(?:[-’'][\p{L}\p{M}\d]+)*/giu) ?? [];
  const dejaVus = new Set();
  return segmente.flatMap(mot => {
    const cle = mot.replace(/[„“]/g, "").toLowerCase();
    if (dejaVus.has(cle)) return [];
    dejaVus.add(cle);
    return [[mot, groupes.get(cle) ?? traductions.get(cle) ?? "Mot de la phrase"]];
  }).sort((a, b) => a[1].localeCompare(b[1], "fr"));
}

export function dtRepererVerbes(texte) {
  const finies = new Set(dtFormesFrequentes.split(/\s+/));
  for (const [present, imparfait] of Object.values(dtActionsPhrases)) { finies.add(present); finies.add(imparfait); }
  for (const forme of "aufstehe aufstehst aufsteht einsteige einsteigst einsteigt anrufe anrufst anruft zuhöre zuhörst zuhört versuche versucht versuchen versuchte".split(" ")) finies.add(forme);
  const infinitifs = new Set([...Object.keys(dtActionsPhrases), "aufstehen", "einsteigen", "bleiben", "mögen", "müssen", "wollen", "dürfen", "sollen", "können"]);
  const participes = new Set(Object.values(dtActionsPhrases).map(action => action[2]));
  const aux = /^(?:habe|hast|hat|haben|habt|hatte|hattest|hatten|bin|bist|ist|sind|seid|war|warst|waren)$/;
  const modal = /^(?:kann(?:st)?|könn(?:en|t)|konnt(?:e|est|en|et)|muss(?:t)?|müss(?:en|t)|musst(?:e|est|en|et)|will(?:st)?|woll(?:en|t|te|ten)|möcht(?:e|est|en|et)|darf(?:st)?|dürf(?:en|t)|durft(?:e|en)|soll(?:st|en|t|te|ten))$/;
  const roles = new Map();
  let debut = 0;
  const coupures = Array.from(texte.matchAll(/[,.!?;]+|\b(?:und|denn|aber|weil|wenn|dass)\s+(?=(?:ich|du|er|sie|es|wir|ihr|man|der|die|das)\b)/gi));
  for (const coupure of [...coupures, { 0: "", index: texte.length }]) {
    const proposition = texte.slice(debut, coupure.index);
    const positionDebut = debut;
    debut = coupure.index + coupure[0].length;
    const mots = Array.from(proposition.matchAll(/„[^“]+“|\p{L}+/gu)).map(mot => ({
      cle: mot[0].toLowerCase().replace(/^wei(?:ss|b)(t?)$/, "weiß$1"), chaine: mot[0], position: positionDebut + mot.index,
    }));
    if (mots.length < 2) continue;
    const auxPresent = mots.some(({ cle }) => aux.test(cle));
    const modalPresent = mots.some(({ cle }) => modal.test(cle));
    const doubleInfinitif = auxPresent && mots.some(({ cle }) => /^(?:können|wollen|müssen|dürfen|sollen)$/.test(cle));
    const ouverts = [...mots].reverse().filter(({ chaine }) => !/^\p{Lu}/u.test(chaine));
    const verbe = (doubleInfinitif ? null : ouverts.find(({ cle }) => modal.test(cle))) ??
      ouverts.find(({ cle }) => aux.test(cle)) ?? ouverts.find(({ cle }) => finies.has(cle));
    if (!verbe) continue;
    roles.set(verbe.position, "conjugue");
    for (const [index, { cle, chaine, position }] of mots.entries()) {
      if (position === verbe.position || /^\p{Lu}/u.test(chaine)) continue;
      if (auxPresent && !doubleInfinitif && (participes.has(cle) || /^(?:(?:\p{Ll}*ge|be|emp|ent|er|ver|zer)\p{Ll}*(?:t|en)|\p{Ll}+iert)$/u.test(cle))) {
        roles.set(position, "participe");
      } else if ((infinitifs.has(cle) && (modalPresent || doubleInfinitif || mots[index - 1]?.cle === "zu")) ||
          /^(?:aufzustehen|anzurufen|einzusteigen|zuzuhören)$/.test(cle)) {
        roles.set(position, "infinitif");
      }
    }
  }
  return roles;
}

function dtAfficherVerbes(texte, souligner = false) {
  const roles = dtRepererVerbes(texte);
  return Array.from(texte.matchAll(/\p{L}+|[^\p{L}]+/gu), mot => {
    const role = roles.get(mot.index);
    if (!role) return esc(mot[0]);
    return souligner ? `<u>${esc(mot[0])}</u>` : `<mark class="dt-verbe-${role}">${esc(mot[0])}</mark>`;
  }).join("");
}

function dtReponseVerbes(champ, sortie) {
  const texte = champ.value.trim();
  const complete = dtRepererVerbes(texte).size > 0;
  sortie.hidden = !complete;
  sortie.innerHTML = complete ? dtAfficherVerbes(texte) : "";
}

function dtCleMotPhrase(texte) {
  return sansIndicationsPluriel(texte).replace(/\s*\+\s*(?:akkusativ|accusatif|dativ|datif|akk\.?|[adg])$/iu, "")
    .trim().toLowerCase().replace(/\s+/g, " ");
}

function dtJoindrePhrase(...parties) {
  return parties.filter(Boolean).join(" ");
}

function dtPhraseBilingue(allemand, francais, index, regle, variantes = [], sujet = "") {
  return { phrase: dtMajusculeInitiale(allemand), francais: dtMajusculeInitiale(francais), index, regle,
    variantes: variantes.map(dtMajusculeInitiale), sujet };
}

function dtActionPourMot(data, index, vocabulaire, rang) {
  const [allemand, francais] = data[index];
  const cle = dtCleMotPhrase(allemand);
  const connecteur = dtConnecteursPhrases.find(([mot]) => dtCleMotPhrase(mot) === cle);
  const objet = Object.entries(dtObjetsPhrases).find(([, objets]) => objets.some(([nom]) => dtCleMotPhrase(nom) === cle));
  const lesNoms = objet?.[1].find(([nom]) => dtCleMotPhrase(nom) === cle);
  if (Object.hasOwn(dtAdjectifsPhrases, cle)) {
    return { verbe: "sein", action: dtActionsPhrases.sein, complement: cle, traduction: dtAdjectifsPhrases[cle] };
  }
  const lexeme = dtLocutionsPhrases[cle] ?? cle;
  const verbe = objet?.[0] ?? (Object.hasOwn(dtActionsPhrases, lexeme) ? lexeme : "lernen");
  const action = dtActionsPhrases[verbe];
  const dejaVus = (dtObjetsPhrases[verbe] ?? []).filter(([nom]) => vocabulaire.has(dtCleMotPhrase(nom)));
  const objetDeClasse = dejaVus.length ? dejaVus[rang % dejaVus.length] : null;
  let complement = lesNoms?.[1] ?? objetDeClasse?.[1] ?? action[8];
  let traduction = lesNoms?.[2] ?? objetDeClasse?.[2] ?? action[9];
  if (!connecteur && !objet && !Object.hasOwn(dtActionsPhrases, lexeme)) {
    complement = `das Wort „${sansIndicationsPluriel(allemand).trim()}“`;
    traduction = `le mot « ${dtSansPoint(francais)} »`;
  }
  return { verbe, action, complement, traduction, connecteur, nom: lesNoms ?? objetDeClasse };
}

function dtFormesDeLaPhrase(scene, temps, infinitif) {
  const { verbe, action, complement, traduction } = scene;
  const [present, imparfait, participe, auxiliaire, infinitifFr, presentFr, passeFr, imparfaitFr, , , preverbe] = action;
  if (infinitif) {
    if (verbe === "vergessen") {
      const objet = dtJoindrePhrase(complement, "nicht vergessen");
      if (temps === "passe") return ["habe", objet + " dürfen", "je n’ai pas eu le droit d’oublier " + traduction];
      return [temps === "imparfait" ? "durfte" : "darf", objet,
        (temps === "imparfait" ? "je ne devais pas oublier " : "je ne dois pas oublier ") + traduction];
    }
    if (temps === "passe") return ["habe", dtJoindrePhrase(complement, verbe, "können"), dtJoindrePhrase("j’ai pu", infinitifFr, traduction)];
    const conjugue = temps === "imparfait" ? "konnte" : "kann";
    return [conjugue, dtJoindrePhrase(complement, verbe), dtJoindrePhrase(temps === "imparfait" ? "je pouvais" : "je peux", infinitifFr, traduction)];
  }
  if (temps === "passe") return [auxiliaire, dtJoindrePhrase(complement, participe), dtJoindrePhrase(passeFr, traduction)];
  return [temps === "imparfait" ? imparfait : present, dtJoindrePhrase(complement, preverbe),
    dtJoindrePhrase(temps === "imparfait" ? imparfaitFr : presentFr, traduction)];
}

function dtPhraseAvecConnecteur(scene, noyau, traduction, index, regle) {
  const [liaison, sens] = scene.connecteur;
  if (liaison === "denn") return dtPhraseBilingue(`ich übe, denn ${noyau}`, `je m’exerce, car ${traduction}`, index, regle);
  if (liaison === "aber") return dtPhraseBilingue(`ich bin müde, aber ${noyau}`, `je suis fatigué, mais ${traduction}`, index, regle);
  return dtPhraseBilingue(`${liaison} ${noyau}`, `${sens}, ${traduction}`, index, regle);
}

export function dtNouvellePhrase(data, index, temps, exercice, rang, motsDisponibles = [], modele = null) {
  const [allemand] = data[index];
  const cle = dtCleMotPhrase(allemand);
  const infinitif = exercice === "infinitif" || exercice === "modal";
  const vocabulaire = motsDisponibles instanceof Set ? motsDisponibles : new Set(motsDisponibles.map(([mot]) => dtCleMotPhrase(mot)));
  const scene = dtActionPourMot(data, index, vocabulaire, rang);
  const [conjugue, suite, traduction] = dtFormesDeLaPhrase(scene, temps, infinitif);
  const sujet = "ich";
  const noyau = dtJoindrePhrase(sujet, conjugue, suite);
  const partieFinale = scene.action[10] && !infinitif && temps !== "passe" ? scene.action[10] : "";
  const dependante = partieFinale
    ? dtJoindrePhrase(sujet, scene.complement, partieFinale + conjugue)
    : dtJoindrePhrase(sujet, suite, conjugue);
  const tempsFr = temps === "present" ? "Aujourd’hui" : temps === "passe" ? "Hier" : "Avant";
  const tempsDe = temps === "present" ? "heute" : temps === "passe" ? "gestern" : "früher";
  const principale = temps === "passe" ? (infinitif ? "principaleDoubleInfinitif" : "principaleParticipe")
    : infinitif ? "principaleModal" : "principale";
  const subordonnee = infinitif ? "modal" : temps === "passe" ? "participe" : "connecteurs";
  const inversion = dtJoindrePhrase(conjugue, sujet, suite);

  if (exercice === "simple" && temps === "present") {
    if (cle.startsWith("im gegensatz zu")) {
      return dtPhraseBilingue("Im Gegensatz zu diesem Mädchen ist dieser Junge glücklich",
        "Contrairement à cette fille, ce garçon est heureux", index, "principale", [], "dieser Junge");
    }
    if (modele) return { ...modele, index };
  }

  if (exercice === "simple" || exercice === "infinitif") {
    if (scene.connecteur) {
      const [liaison, sens] = scene.connecteur;
      if (liaison === "einerseits" || liaison === "andererseits") {
        return dtPhraseBilingue(`einerseits ${inversion}, andererseits bin ich müde`,
          `d’un côté, ${traduction}, de l’autre, je suis fatigué`, index, principale, [], sujet);
      }
      const coordination = liaison === "denn" || liaison === "aber";
      const resultat = dtPhraseAvecConnecteur(scene, coordination ? noyau : inversion, traduction, index, principale);
      return { ...resultat, sujet: coordination ? "" : sujet };
    }
    return dtPhraseBilingue(`${tempsDe} ${inversion}`, `${tempsFr}, ${traduction}`, index, principale, [], sujet);
  }

  const liaison = scene.connecteur?.[0];
  const ajout = liaison === "denn" || liaison === "aber" ? "" : scene.connecteur?.[0] ?? "";
  const ajoutFr = scene.connecteur && ajout ? `${scene.connecteur[1]}, ` : "";
  const clause = ajout ? dtJoindrePhrase(sujet, ajout, dependante.slice(sujet.length).trim()) : dependante;
  const avecLiaison = (phrase, francais, regle, variantes = [], sujet = "") => {
    if (liaison === "denn" || liaison === "aber") {
      const amorce = liaison === "denn" ? "Ich frage" : "Ich bin müde";
      const amorceFr = liaison === "denn" ? "Je demande, car " : "Je suis fatigué, mais ";
      return dtPhraseBilingue(`${amorce}, ${liaison} ${dtMinusculeInitiale(phrase)}`, amorceFr + dtMinusculeInitiale(francais), index, regle);
    }
    return dtPhraseBilingue(phrase, francais, index, regle, variantes, sujet);
  };
  if (exercice === "relatives") {
    const former = temps === "imparfait" ? "das war" : "das ist";
    const montrer = temps === "imparfait" ? "c’était" : "c’est";
    if (scene.nom && !scene.connecteur) {
      const [nom, objet, nomFr] = scene.nom;
      const article = nom.split(" ")[0];
      const pronom = scene.verbe === "helfen" ? (article === "die" ? "der" : "dem") : (article === "der" ? "den" : article);
      const restes = suite.startsWith(objet) ? suite.slice(objet.length).trim() : suite;
      const actionFr = traduction.endsWith(scene.traduction) ? traduction.slice(0, -scene.traduction.length).trimEnd() : traduction;
      const relatifFr = /^[aeiouyàâéèêëîïôùû]/i.test(actionFr) ? "qu’" : "que ";
      const nomDefini = nomFr.replace(/^du /, "le ").replace(/^de la /, "la ").replace(/^des /, "les ").replace(/^de l’/, "l’");
      return dtPhraseBilingue(`${former} ${nom}, ${dtJoindrePhrase(pronom, sujet, restes, conjugue)}`,
        `${montrer} ${nomDefini} ${relatifFr}${actionFr}`, index, "relative");
    }
    return avecLiaison(`${former} der Tag, an dem ${clause}`, `${montrer} le jour où ${ajoutFr}${traduction}`, "relative");
  }
  if (exercice === "chaine") {
    if (temps === "imparfait") return avecLiaison(`Tom sagte, dass er wusste, dass ${clause}`,
      `Tom disait qu’il savait que ${ajoutFr}${traduction}`, "chaine", [`Dass er wusste, dass ${clause}, sagte Tom`]);
    return avecLiaison(`Tom sagt, dass er weiß, dass ${clause}`, `Tom dit qu’il sait que ${ajoutFr}${traduction}`, "chaine",
      [`Dass er weiß, dass ${clause}, sagt Tom`]);
  }
  if (rang % 3 === 0) {
    const conclusion = temps === "imparfait" ? "machte ich eine Pause" : "mache ich eine Pause";
    return avecLiaison(`wenn ${clause}, ${conclusion}`, `quand ${ajoutFr}${traduction}, je ${temps === "imparfait" ? "faisais" : "fais"} une pause`,
      ["subordonneeEnTete", subordonnee], [], "ich");
  }
  if (rang % 3 === 1) {
    if (temps === "imparfait") return avecLiaison(`weil ${clause}, erzählte ich es Tom`,
      `parce que ${ajoutFr}${traduction}, j’en parlais à Tom`, ["subordonneeEnTete", subordonnee], [], "ich");
    const [conclusion, sens] = dtSuitesAvecWeil[scene.verbe] ?? ["erzähle ich es Tom", "je le raconte à Tom"];
    return avecLiaison(`weil ${clause}, ${conclusion}`, `parce que ${ajoutFr}${traduction}, ${sens}`,
      ["subordonneeEnTete", subordonnee], [], "ich");
  }
  return avecLiaison(`ich sage, dass ${clause}`, `je dis que ${ajoutFr}${traduction}`, subordonnee,
    [`Dass ${clause}, sage ich`]);
}

export const scriptExercicesPhrases = `
const dtTempsPhrases = ${JSON.stringify(dtTempsPhrases)};
const dtConnecteursPhrases = ${JSON.stringify(dtConnecteursPhrases)};
const dtActionsPhrases = ${JSON.stringify(dtActionsPhrases)};
const dtObjetsPhrases = ${JSON.stringify(dtObjetsPhrases)};
const dtLocutionsPhrases = ${JSON.stringify(dtLocutionsPhrases)};
const dtAdjectifsPhrases = ${JSON.stringify(dtAdjectifsPhrases)};
const dtSuitesAvecWeil = ${JSON.stringify(dtSuitesAvecWeil)};
const dtFormesFrequentes = ${JSON.stringify(dtFormesFrequentes)};
const dtLexiqueCommunPhrases = ${JSON.stringify(dtLexiqueCommunPhrases)};
${[dtSansPoint, dtMinusculeInitiale, dtMajusculeInitiale, dtCleMotPhrase, dtJoindrePhrase, dtPhraseBilingue,
    dtActionPourMot, dtFormesDeLaPhrase, dtPhraseAvecConnecteur, dtNouvellePhrase, dtLexiqueEnContexte,
    dtRepererVerbes, dtAfficherVerbes, dtReponseVerbes].join("\n")}
`;
