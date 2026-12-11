import { sansIndicationsPluriel } from "./pluriels.mjs";

const dtPersonnesPourPhrases = {
  "der Mann": ["dem Mann", "den Mann", "l’homme"],
  "die Frau": ["der Frau", "die Frau", "la femme"],
  "das Kind": ["dem Kind", "das Kind", "l’enfant"],
  "der Freund": ["dem Freund", "den Freund", "l’ami"],
  "die Freundin": ["der Freundin", "die Freundin", "l’amie"],
  "der Lehrer": ["dem Lehrer", "den Lehrer", "le professeur"],
  "die Lehrerin": ["der Lehrerin", "die Lehrerin", "la professeure"],
  "der Vater": ["dem Vater", "den Vater", "le père"],
  "die Mutter": ["der Mutter", "die Mutter", "la mère"],
};

const dtVerbesAvecCas = {
  "jm helfen": { debut: "Ich helfe", francais: "J’aide", datif: true, aide: "helfen + datif" },
  "jm danken": { debut: "Ich danke", francais: "Je remercie", datif: true, aide: "danken + datif" },
  "jm folgen": { debut: "Sie folgt", francais: "Elle suit", datif: true, aide: "folgen + datif" },
  "jm vertrauen": { debut: "Wir vertrauen", francais: "Nous faisons confiance à", datif: true, aide: "vertrauen + datif" },
  "jm zuhören": { debut: "Ich höre", francais: "J’écoute", fin: "zu", datif: true, aide: "zuhören + datif · « zu » à la fin." },
  "jn betrügen": { debut: "Ihr betrügt", francais: "Vous trompez", aide: "betrügen + accusatif" },
  "jn fragen": { debut: "Ich frage", francais: "J’interroge", aide: "fragen + accusatif" },
  "jn besuchen": { debut: "Wir besuchen", francais: "Nous rendons visite à", aide: "besuchen + accusatif" },
  "jn kennen": { debut: "Ich kenne", francais: "Je connais", aide: "kennen + accusatif" },
  "jn anrufen": { debut: "Ich rufe", francais: "J’appelle", fin: "an", aide: "anrufen + accusatif · « an » à la fin." },
  "auf jn warten": { debut: "Wir warten auf", francais: "Nous attendons", aide: "warten auf + accusatif" },
  "mit jm sprechen": { debut: "Du sprichst mit", francais: "Tu parles avec", datif: true, aide: "sprechen mit + datif" },
  "von jm abhängig sein": { debut: "Sie ist abhängig von", francais: "Elle dépend de", datif: true, aide: "abhängig sein von + datif" },
  "abhängig sein von": { debut: "Sie ist abhängig von", francais: "Elle dépend de", datif: true, aide: "abhängig sein von + datif" },
};

const dtPhrasesCourtes = {
  "schuld sein an": {
    phrase: "Du bist schuld an dem Streich", francais: "Tu es responsable de la farce",
    variantes: ["An dem Streich bist du schuld"], aide: "schuld sein an + datif.", intrus: "den",
  },
  "im gegensatz zu heute": {
    phrase: "Im Gegensatz zu heute ist der Laden montags offen",
    francais: "Contrairement à aujourd’hui, le magasin est ouvert le lundi",
    variantes: ["Montags ist der Laden im Gegensatz zu heute offen", "Der Laden ist montags im Gegensatz zu heute offen"],
    aide: "Garde ensemble les mots qui expriment la comparaison.",
    intrus: "sind",
    choix: "la bonne forme du verbe",
    subordonnee: "es gestern im Gegensatz zu heute kalt war",
    subordonneeFrancaise: "il faisait froid hier, contrairement à aujourd’hui",
  },
  "sie ist gewachsen": {
    phrase: "Sie wächst schnell", francais: "Elle grandit vite", variantes: ["Schnell wächst sie"],
    subordonnee: "sie gewachsen ist", subordonneeFrancaise: "elle a grandi",
    regleSubordonnee: "participe",
  },
  "sich vegan ernähren": { phrase: "Ich ernähre mich vegan", francais: "J’ai une alimentation végane", aide: "sich ernähren · Avec « ich », on dit « mich »." },
  "die ernährung ändern": {
    phrase: "Ich ändere die Ernährung", francais: "Je change mon alimentation",
    variantes: ["Die Ernährung ändere ich"], aide: "ändern + accusatif.", intrus: "der",
  },
  "sich für eine vegane ernährung entscheiden": {
    phrase: "Ich entscheide mich für eine vegane Ernährung", francais: "J’opte pour une alimentation végane",
    aide: "sich entscheiden für + accusatif.", intrus: "einer",
  },
  "auf tierische produkte verzichten": {
    phrase: "Ich verzichte auf tierische Produkte", francais: "Je renonce aux produits d’origine animale",
    variantes: ["Auf tierische Produkte verzichte ich"],
    aide: "auf etwas verzichten + accusatif.",
  },
  "die leute für das tiersterben sensibilisieren": {
    phrase: "Wir sensibilisieren die Leute für das Tiersterben", francais: "Nous sensibilisons les gens à la mortalité animale",
    aide: "jemanden für etwas sensibilisieren · Deux groupes à l’accusatif.",
  },
  "in gefahr sein": { phrase: "Sie ist in Gefahr", francais: "Elle est en danger", aide: "Avec « sie » au singulier, « sein » se conjugue « ist »." },
  "schädlich für die umwelt": { phrase: "Das ist schädlich für die Umwelt", francais: "C’est nuisible à l’environnement", aide: "schädlich für + accusatif.", intrus: "der" },
  "die umwelt schützen": {
    phrase: "Wir schützen die Umwelt", francais: "Nous protégeons l’environnement",
    variantes: ["Die Umwelt schützen wir"], aide: "schützen + accusatif.", intrus: "der",
  },
  "gut für die umwelt": { phrase: "Das ist gut für die Umwelt", francais: "C’est bon pour l’environnement", aide: "gut für + accusatif.", intrus: "der" },
  "die erde retten": {
    phrase: "Wir retten die Erde", francais: "Nous sauvons la planète",
    variantes: ["Die Erde retten wir"], aide: "retten + accusatif.", intrus: "der",
  },
};

const dtLexiquePhrases = [
  ["der Streich", "la farce", "streich"],
  ["der Laden", "le magasin", "laden"],
  ["montags", "le lundi", "montags"],
  ["offen", "ouvert", "offen"],
  ["gestern", "hier", "gestern"],
  ["kalt", "froid", "kalt"],
  ["schnell", "vite", "schnell"],
  ["sein", "être", "bin bist ist sind seid war"],
  ["vorlesen", "lire à voix haute", "lese vorlese vorlesen vorgelesen"],
  ["sagen", "dire", "sagt sagst sagen gesagt"],
  ["fragen", "demander / interroger", "frage fragst"],
  ["sprechen", "parler", "spreche sprichst"],
  ["zuhören", "écouter", "höre"],
  ["wissen", "savoir", "weiß weißt"],
  ["glauben", "croire", "glaube"],
  ["üben", "s’exercer", "geübt"],
  ["können", "pouvoir", "kann kannst"],
  ["müssen", "devoir", "muss"],
  ["wichtig", "important", "wichtig"],
  ["wenn", "quand / si", "wenn"],
  ["weil", "parce que", "weil"],
  ["dass", "que", "dass"],
  ["man", "on", "man"],
  ["ihr", "vous (pluriel)", "ihr"],
  ...Object.entries(dtPersonnesPourPhrases).map(([terme, [, , traduction]]) => [terme, traduction, terme.split(" ")[1].toLowerCase()]),
];

const dtInfinitifsCourants = new Set([
  "anfangen", "ankommen", "arbeiten", "aufhören", "bleiben", "bringen", "denken", "essen", "fahren", "finden",
  "fragen", "geben", "gehen", "glauben", "haben", "helfen", "heißen", "hören", "kommen", "kaufen", "kennen",
  "lernen", "lesen", "machen", "nehmen", "sagen", "schlafen", "schreiben", "sehen", "sein", "sitzen", "spielen",
  "sprechen", "stehen", "suchen", "tragen", "trinken", "tun", "verstehen", "warten", "werden", "wohnen",
]);

const dtTypesSubordonnees = [
  ["connecteurs", "Wenn, weil et dass"],
  ["modal", "Verbe de modalité et infinitif"],
  ["participe", "Participe passé et auxiliaire"],
  ["modalParticipe", "Participe et verbe modal (passif)"],
  ["chaine", "Deux subordonnées qui s’enchaînent"],
  ["relatives", "Relatives et questions indirectes"],
];

export const dtReglesVerbes = {
  principale: {
    texte: "Dans une phrase déclarative, le verbe conjugué occupe la deuxième position. Un groupe de plusieurs mots peut occuper la première position. Dans ce cas, le sujet vient après le verbe.",
    exemple: "Heute lerne ich.",
  },
  principaleSeparable: {
    texte: "La partie conjuguée occupe la deuxième position. La particule du verbe séparable se place à la fin de la proposition.",
    exemple: "Ich rufe dich an.",
  },
  principaleModal: {
    texte: "Le verbe modal conjugué occupe la deuxième position. L’autre verbe se place à la fin, à l’infinitif.",
    exemple: "Heute kann ich kommen.",
  },
  principaleParticipe: {
    texte: "L’auxiliaire conjugué « haben » ou « sein » occupe la deuxième position. Le participe passé se place à la fin.",
    exemple: "Gestern habe ich gelernt.",
  },
  connecteurs: {
    texte: "Après « wenn », « weil » ou « dass », le verbe conjugué se place à la fin de la subordonnée.",
    exemple: "Ich weiß, dass er kommt.",
  },
  subordonneeEnTete: {
    texte: "Le verbe conjugué termine la subordonnée. Quand celle-ci ouvre la phrase, elle occupe la première position. Après la virgule vient le verbe conjugué de la principale, puis son sujet.",
    exemple: "Wenn ich Zeit habe, komme ich.",
  },
  subordonneeSeparable: {
    texte: "Dans la principale, la partie conjuguée est en deuxième position et la particule à la fin. Dans la subordonnée, la particule reste attachée au verbe conjugué et le verbe entier se place à la fin.",
    exemple: "Ich weiß, dass er anruft.",
  },
  modal: {
    texte: "Dans la subordonnée, place l’infinitif puis le verbe modal conjugué. Le modal occupe la dernière position.",
    exemple: "Ich weiß, dass du kommen kannst.",
  },
  participe: {
    texte: "Dans la subordonnée, place le participe passé puis l’auxiliaire conjugué « haben » ou « sein ». L’auxiliaire occupe la dernière position.",
    exemple: "Ich weiß, dass du gelernt hast.",
  },
  modalParticipe: {
    texte: "Dans une subordonnée au passif avec un modal, les trois formes se suivent à la fin. Place le participe passé, puis « werden » à l’infinitif, puis le verbe modal conjugué.",
    exemple: "Ich weiß, dass die Tür geöffnet werden muss.",
  },
  chaine: {
    texte: "Chaque « dass » ouvre une subordonnée. Dans cet enchaînement, le verbe de la première subordonnée vient avant la virgule qui introduit la seconde. Le verbe de la seconde vient à la fin.",
    exemple: "Ich glaube, dass er weiß, dass du kommst.",
  },
  relative: {
    texte: "Le pronom relatif ouvre la relative, avec sa préposition s’il en a une. Le verbe conjugué de la relative se place à la fin.",
    exemple: "Das ist der Mann, mit dem ich spreche.",
  },
  questionIndirecte: {
    texte: "Le mot interrogatif ouvre la question indirecte, avec sa préposition s’il en a une. Le verbe conjugué se place à la fin.",
    exemple: "Ich weiß, mit wem du sprichst.",
  },
};

function dtReglePhraseSimple(phrase) {
  const [, verbe = ""] = phrase.toLowerCase().trim().split(/\s+/, 2);
  const dernier = phrase.trim().replace(/[.!?]$/, "").split(/\s+/).at(-1);
  if (/^\p{Ll}+n$/u.test(dernier) &&
      /^(kann|kannst|können|könnt|will|willst|wollen|wollt|muss|musst|müssen|müsst|darf|darfst|dürfen|dürft|soll(?:st|en|t)?|möchte(?:st|n|t)?)$/.test(verbe)) {
    return "principaleModal";
  }
  if (/^(habe|hast|hat|haben|habt|bin|bist|ist|sind|seid)$/.test(verbe) &&
      /^(?:(?:\p{Ll}*ge|be|emp|ent|er|miss|ver|zer)\p{Ll}*(?:t|en)|\p{Ll}+iert)$/u.test(dernier)) {
    return "principaleParticipe";
  }
  return "principale";
}

export function dtLibelleLocution(terme) {
  return terme.replace(/\bim\s+gegesatz(?=\s+zu\s+heute\b)/gi, groupe => groupe.replace(/gegesatz$/i, "Gegensatz"));
}

function dtAnalyserLocution(terme) {
  const notation = /\s*\+\s*(A\s*\/\s*D|D\s*\/\s*A|Akk(?:usativ)?\.?|Accusatif|Dat(?:iv|if)?\.?|Gen(?:itiv|itif)?\.?|[ADG])(?=$|\s)/gi;
  const variantes = sansIndicationsPluriel(dtLibelleLocution(terme)).replace(notation, "").split(/\s+\/\s+/);
  const expression = variantes.find(variante => variante.trim().split(/\s+/).length > 2)?.trim() ?? variantes[0].trim();
  const marquesCas = [...terme.matchAll(notation)];
  const marque = marquesCas[0]?.[1].toUpperCase();
  const cas = marque?.includes("/") ? "accusatif ou datif" : { A: "accusatif", D: "datif", G: "génitif" }[marque?.[0]];
  let canonique = expression.toLowerCase().replace(/\s+/g, " ")
    .replace(/\b(?:jm|jdm|jemandem)\.?(?=\s|$)/g, "jm")
    .replace(/\b(?:jn|jdn|jemanden)\.?(?=\s|$)/g, "jn");
  if (canonique === "helfen" && cas === "datif") canonique = "jm helfen";
  if (canonique === "betrügen" && cas === "accusatif") canonique = "jn betrügen";
  return { expression, canonique, cas, eligibilite: expression.split(/\s+/).length > 2 || Object.hasOwn(dtVerbesAvecCas, canonique) };
}

function dtSansPoint(texte) {
  return texte.trimEnd().replace(/[.!?]+$/, "").trim();
}

function dtMinusculeInitiale(texte) {
  return texte[0].toLowerCase() + texte.slice(1);
}

function dtMajusculeInitiale(texte) {
  return texte[0].toUpperCase() + texte.slice(1);
}

function dtIntroduireParQue(proposition) {
  return /^[aeiouyàâäéèêëîïôöùûüœ]/i.test(proposition) ? "qu’" + proposition : "que " + proposition;
}

export function dtPhrasePourEntree(mots, index) {
  const [allemand, equivalent] = mots[index];
  const { expression, canonique, cas, eligibilite } = dtAnalyserLocution(allemand);
  if (!eligibilite) return null;
  const francais = dtSansPoint(equivalent);
  if (Object.hasOwn(dtPhrasesCourtes, canonique)) return dtPhrasesCourtes[canonique];
  if (Object.hasOwn(dtVerbesAvecCas, canonique)) {
    const construction = dtVerbesAvecCas[canonique];
    const personnes = [...new Set(mots.map(mot => sansIndicationsPluriel(mot[0]))
      .filter(mot => Object.hasOwn(dtPersonnesPourPhrases, mot)))];
    const personne = personnes.length ? personnes[index % personnes.length] : "der Mann";
    const [datif, accusatif, personneFrancaise] = dtPersonnesPourPhrases[personne];
    const complement = construction.datif ? datif : accusatif;
    const autreArticle = (construction.datif ? accusatif : datif).split(" ")[0];
    const [sujet, verbe, ...reste] = construction.debut.split(" ");
    const preposition = reste.pop() ?? "";
    const initial = [preposition, complement].filter(Boolean).join(" ");
    return {
      phrase: [construction.debut, complement, construction.fin].filter(Boolean).join(" "),
      variantes: [[dtMajusculeInitiale(initial), verbe, sujet.toLowerCase(), ...reste, construction.fin].filter(Boolean).join(" ")],
      francais: `${construction.francais} ${personneFrancaise}`.replace(/ à le /, " au ").replace(/ de le /, " du "),
      aide: construction.aide,
      regle: construction.fin ? "principaleSeparable" : "principale",
      intrus: autreArticle,
      aideCas: true,
      ...(canonique === "jm helfen" ? {
        infinitif: complement + " helfen", participe: complement + " geholfen",
        infinitifFrancais: "aider " + personneFrancaise, participeFrancais: "aidé " + personneFrancaise,
      } : {}),
      ...(canonique === "jn betrügen" ? {
        infinitif: complement + " betrügen", participe: complement + " betrogen",
        infinitifFrancais: "tromper " + personneFrancaise, participeFrancais: "trompé " + personneFrancaise,
      } : {}),
      ...(construction.fin ? {
        subordonnee: `${sujet.toLowerCase()} ${complement} ${construction.fin}${verbe}`,
      } : {}),
    };
  }
  const aideCas = cas ? `Cas indiqué dans la liste : ${cas}.` : "";
  if (/^(ich|du|er|sie|es|wir|ihr|man)\s+\p{L}/iu.test(expression) &&
      /^(?:(?:je|tu|il|elle|on|nous|vous|ils|elles)\s+|j['’])/i.test(francais)) {
    return { phrase: dtMajusculeInitiale(expression), francais: dtMajusculeInitiale(francais),
      subordonneeSeulement: true, aide: aideCas };
  }
  const dernierMot = canonique.split(" ").at(-1);
  if (dtInfinitifsCourants.has(dernierMot) && !/\b(?:jm|jn|etw|etwas)\b|[+()\/]/i.test(canonique) &&
      /^(?:se\s+|s['’])?\p{L}+(?:er|ir|re)\b/iu.test(francais)) {
    return { phrase: "Man kann " + expression, francais: "On peut " + dtMinusculeInitiale(francais),
      regle: "principaleModal", aide: aideCas };
  }
  return {
    phrase: `Ich lese „${expression}“ vor`,
    francais: `Je lis « ${francais} » à voix haute`,
    subordonnee: `ich „${expression}“ vorlese`,
    infinitif: `„${expression}“ vorlesen`,
    participe: `„${expression}“ vorgelesen`,
    infinitifFrancais: `lire « ${francais} » à voix haute`,
    participeFrancais: `lu « ${francais} » à voix haute`,
    regle: "principaleSeparable",
    aide: aideCas,
  };
}

export function dtSubordonneePourEntree(mots, question, type, rang) {
  const { expression, canonique } = dtAnalyserLocution(mots[question.index][0]);
  const terme = `„${canonique === "im gegensatz zu heute" ? "Im Gegensatz zu heute" : expression}“`;
  const termeFrancais = `« ${dtSansPoint(mots[question.index][1])} »`;
  const clause = question.phrase.match(/^(Ich|Du|Er|Sie|Es|Wir|Ihr|Man|Das) (\p{L}+) ([^,;:!?.]+)\.?$/u);
  let noyau = question.subordonnee;
  if (!noyau && clause) {
    const [, sujet, verbe, reste] = clause;
    const particule = reste.match(/\s(ab|an|auf|aus|ein|fest|los|mit|nach|vor|weg|zu|zurück)$/u)?.[0];
    noyau = particule
      ? `${sujet.toLowerCase()} ${reste.slice(0, -particule.length)} ${particule.trim()}${verbe}`
      : `${sujet.toLowerCase()} ${reste} ${verbe}`;
  }
  const noyauFrancais = noyau
    ? dtMinusculeInitiale(question.subordonneeFrancaise ?? question.francais)
    : `tu dis ${termeFrancais}`;
  const que = dtIntroduireParQue(noyauFrancais);
  noyau ??= `du ${terme} sagst`;
  const resultat = (phrase, francais, aide, intrus) => ({
    index: question.index, phrase, francais, aide, intrus, regle: type,
    choix: type === "relatives" ? "le bon pronom" : "la bonne forme du verbe",
    aideCas: type === "relatives",
  });
  const avecSavoir = (contenu, francais, aide, intrus) => ({
    ...resultat(`Ich weiß, dass ${contenu}`, francais, aide, intrus),
    variantes: [`Dass ${contenu}, weiß ich`],
  });
  if (type === "relatives") {
    const exemples = [
      [canonique === "jm helfen" ? "Das ist der Mann, der dem Kind hilft" : `Das ist der Mann, der ${terme} sagt`,
        canonique === "jm helfen" ? "C’est l’homme qui aide l’enfant" : `C’est l’homme qui dit ${termeFrancais}`,
        "Relative · « der » est le sujet, au nominatif.", "den"],
      [canonique === "jn betrügen" ? "Das ist der Mann, den ihr betrügt" : `Das ist der Mann, den ich zu ${terme} frage`,
        canonique === "jn betrügen" ? "C’est l’homme que vous trompez" : `C’est l’homme que j’interroge sur ${termeFrancais}`,
        "Relative · « den » est complément à l’accusatif.", "der"],
      [canonique === "mit jm sprechen" ? "Das ist der Mann, mit dem ich spreche" : `Das ist der Mann, mit dem ich über ${terme} spreche`,
        canonique === "mit jm sprechen" ? "C’est l’homme avec qui je parle" : `C’est l’homme avec qui je parle de ${termeFrancais}`,
        "Relative avec préposition · mit + datif, donc « mit dem ».", "den"],
      [canonique === "jm helfen" ? "Ich weiß, wer dem Kind hilft" : `Ich weiß, wer ${terme} sagt`,
        canonique === "jm helfen" ? "Je sais qui aide l’enfant" : `Je sais qui dit ${termeFrancais}`,
        "Question indirecte · « wer » est le sujet, au nominatif.", "wen"],
      [canonique === "jn betrügen" ? "Ich weiß, wen du betrügst" : `Ich weiß, wen du zu ${terme} fragst`,
        canonique === "jn betrügen" ? "Je sais qui tu trompes" : `Je sais qui tu interroges sur ${termeFrancais}`,
        "Question indirecte · « wen » est à l’accusatif.", "wer"],
      [canonique === "mit jm sprechen" ? "Ich weiß, mit wem du sprichst" : `Ich weiß, mit wem du über ${terme} sprichst`,
        canonique === "mit jm sprechen" ? "Je sais avec qui tu parles" : `Je sais avec qui tu parles de ${termeFrancais}`,
        "Question indirecte · mit + datif, donc « mit wem ».", "wen"],
    ];
    const exemple = exemples[rang % exemples.length];
    return { ...resultat(...exemple), regle: rang % exemples.length < 3 ? "relative" : "questionIndirecte" };
  }
  if (type === "modal") {
    return avecSavoir(`du ${question.infinitif ?? terme + " sagen"} kannst`,
      `Je sais que tu peux ${question.infinitifFrancais ?? "dire " + termeFrancais}`,
      "Avec « du », le modal « können » se conjugue « kannst ».", "kann");
  }
  if (type === "participe") {
    return avecSavoir(`du ${question.participe ?? terme + " gesagt"} hast`,
      `Je sais que tu as ${question.participeFrancais ?? "dit " + termeFrancais}`,
      "Avec « du », l’auxiliaire « haben » se conjugue « hast ».", "hat");
  }
  if (type === "modalParticipe") {
    return avecSavoir(`${terme} geübt werden muss`,
      `Je sais qu’il faut s’exercer à dire ${termeFrancais}`,
      "Le participe passé de « üben » est « geübt ».", "müssen");
  }
  if (type === "chaine") {
    return resultat(`Ich glaube, dass du weißt, dass ${noyau}`,
      `Je crois que tu sais ${que}`,
      "Ici, « weißt » introduit la deuxième subordonnée.");
  }
  const contraste = canonique === "im gegensatz zu heute";
  if (contraste && rang % 3 === 0) {
    return {
      ...resultat(`Dass ${noyau}, weiß ich`,
        `Je sais ${que}`,
        "Dans cet exercice, place « weiß » avant « ich » juste après la virgule."),
      regle: "subordonneeEnTete",
      variantes: [`Ich weiß, dass ${noyau}`],
    };
  }
  const connecteur = contraste && rang % 3 === 2 ? 0 : rang % 3;
  const connecteurs = [
    [`Wenn ${noyau}, ist das wichtig`, `Quand ${noyauFrancais}, c’est important`, "« Wenn » introduit ici la condition.", `Das ist wichtig, wenn ${noyau}`],
    [`Ich höre zu, weil ${noyau}`, `J’écoute parce ${que}`, "« Weil » introduit la cause.", `Weil ${noyau}, höre ich zu`],
    [`Ich weiß, dass ${noyau}`, `Je sais ${que}`, "", `Dass ${noyau}, weiß ich`],
  ];
  const originale = question.regle ?? dtReglePhraseSimple(question.phrase);
  const regles = { principaleSeparable: "subordonneeSeparable", principaleModal: "modal", principaleParticipe: "participe" };
  const conjugaison = question.regleSubordonnee ?? regles[originale];
  let regle = conjugaison ?? "connecteurs";
  if (connecteur === 0) regle = conjugaison ? ["subordonneeEnTete", conjugaison] : "subordonneeEnTete";
  const [phrase, traduction, aide, variante] = connecteurs[connecteur];
  return { ...resultat(phrase, traduction, aide), regle, variantes: [variante] };
}

function dtFormerPhrases() {
  const questions = ids().flatMap(index => {
    const question = dtPhrasePourEntree(data, index);
    return question ? [{ ...question, index }] : [];
  });
  if (!questions.length) return;
  const simples = questions.filter(question => !question.subordonneeSeulement);
  let actifs = ["connecteurs"];
  const cle = "dt-types-phrases:" + $("studentId").value;
  try {
    const memorises = JSON.parse(localStorage.getItem(cle));
    if (Array.isArray(memorises)) actifs = memorises;
  } catch {}
  panel.innerHTML = `
    <h2>Former des phrases</h2>
    ${simples.length ? '<button id="dtPhrasesSimples" type="button">Phrases simples</button>' : ""}
    <fieldset id="dtChoixSubordonnees">
      <legend>Phrases avec subordonnées</legend>
      ${dtTypesSubordonnees.map(([cle, libelle]) =>
        `<label><input type="checkbox" value="${cle}" ${actifs.includes(cle) ? "checked" : ""}> ${libelle}</label>`).join("")}
      <button id="dtPhrasesSubordonnees" type="button">Commencer les subordonnées</button>
    </fieldset>`;
  function lancer(items) {
    const jeu = gameStart("Former des phrases", shuffle(items));
    if (jeu) dtTourPhrase(jeu);
  }
  const choix = $("dtChoixSubordonnees");
  const commencer = $("dtPhrasesSubordonnees");
  const selection = () => [...choix.querySelectorAll("input:checked")].map(caseType => caseType.value);
  commencer.disabled = !selection().length;
  choix.onchange = () => {
    const types = selection();
    commencer.disabled = !types.length;
    try { localStorage.setItem(cle, JSON.stringify(types)); } catch {}
  };
  const boutonSimples = $("dtPhrasesSimples");
  if (boutonSimples) boutonSimples.onclick = () => lancer(simples);
  commencer.onclick = () => {
    const sousQuestions = selection().flatMap(type => {
      const minimum = type === "relatives" ? 6 : type === "connecteurs" ? 3 : 1;
      return Array.from({ length: Math.max(minimum, questions.length) }, (_, index) =>
        dtSubordonneePourEntree(data, questions[index % questions.length], type, index));
    });
    lancer(sousQuestions);
  };
}

function dtRevenirAuxPhrases() {
  if (activity && !activity.finished) report(false, true);
  dtFormerPhrases();
  window.scrollTo(0, 0);
  ($("dtPhrasesSimples") ?? panel.querySelector("#dtChoixSubordonnees input"))?.focus({ preventScroll: true });
}

export function dtMotsDePhrase(phrase) {
  return phrase.trim().replace(/[.!?]$/, "").match(/[^\s,]+|,/g) ?? [];
}

export function dtAideLexicale(phrase, cible) {
  const motsDe = texte => new Set(texte.toLowerCase().match(/\p{L}+/gu));
  const mots = motsDe(phrase);
  const cibleMots = motsDe(dtAnalyserLocution(cible).expression);
  return dtLexiquePhrases.filter(([terme, , variantes]) => {
    const formes = variantes.split(" ");
    return formes.some(mot => mots.has(mot)) &&
      ![...formes, terme.toLowerCase()].some(mot => cibleMots.has(mot));
  }).map(([terme, francais]) => [terme, francais]);
}

export function dtReponsePhraseCorrecte(reponse, solutions, mode) {
  const normaliser = valeur => {
    let texte = valeur.normalize("NFC").trim().replace(/[’‘]/g, "'");
    if (mode === "dire") {
      texte = texte.toLocaleLowerCase("de").replaceAll("ß", "ss").replace(/[,;:.!?]/g, " ");
    } else {
      texte = texte.replace(/[.!?]$/, "").replace(/\s*,\s*/g, ", ");
      if (mode === "cartes") texte = texte.toLocaleLowerCase("de");
    }
    return texte.replace(/["„“»«]/g, "").replace(/\s+/g, " ").trim();
  };
  const saisie = normaliser(reponse);
  return solutions.some(solution => normaliser(solution) === saisie);
}

function dtInstallerTuiles(tuiles, longueur, minuscules, surChangement) {
  const reponse = $("dtPhraseReponse");
  const banque = $("dtPhraseMots");
  const effacer = $("dtPhraseEffacer");
  const outils = $("dtPhraseEditionMots");
  const gauche = $("dtPhraseGauche");
  const droite = $("dtPhraseDroite");
  const retirer = $("dtPhraseRetirer");
  let selection = null;
  let avantInsertion = null;
  let verrouille = false;
  const complete = () => reponse.childElementCount === longueur;

  function actualiser() {
    outils.hidden = !selection;
    gauche.disabled = verrouille || !selection?.previousElementSibling;
    droite.disabled = verrouille || !selection?.nextElementSibling;
    retirer.disabled = verrouille || !selection;
    effacer.disabled = verrouille || !reponse.childElementCount;
    for (const bouton of banque.children) {
      bouton.disabled = verrouille || complete();
      bouton.textContent = bouton.dataset.mot;
      bouton.removeAttribute("aria-pressed");
    }
    Array.from(reponse.children).forEach((bouton, index) => {
      const mot = bouton.dataset.mot;
      const minuscule = dtMinusculeInitiale(mot);
      bouton.textContent = index === 0 ? dtMajusculeInitiale(mot) : minuscules.has(minuscule) ? minuscule : mot;
      bouton.setAttribute("aria-pressed", String(bouton === selection));
      bouton.disabled = verrouille;
    });
    surChangement();
  }
  const boutons = tuiles.map(mot => {
    const bouton = document.createElement("button");
    bouton.type = "button";
    bouton.dataset.mot = mot;
    bouton.textContent = mot;
    if (mot === ",") bouton.setAttribute("aria-label", "Virgule");
    bouton.onclick = () => {
      if (bouton.parentElement === banque) {
        const inserer = selection || avantInsertion;
        reponse.insertBefore(bouton, selection ? selection.nextElementSibling : avantInsertion);
        selection = inserer ? bouton : null;
        avantInsertion = null;
      } else {
        selection = selection === bouton ? null : bouton;
        avantInsertion = null;
      }
      actualiser();
      bouton.focus({ preventScroll: true });
    };
    bouton.onkeydown = evenement => {
      if (bouton.parentElement !== reponse || !["ArrowLeft", "ArrowRight"].includes(evenement.key)) return;
      evenement.preventDefault();
      selection = bouton;
      deplacer(evenement.key === "ArrowLeft" ? -1 : 1);
    };
    return bouton;
  });
  banque.append(...boutons);
  function deplacer(sens) {
    if (!selection || verrouille) return;
    const voisin = sens < 0 ? selection.previousElementSibling : selection.nextElementSibling;
    if (voisin) reponse.insertBefore(selection, sens < 0 ? voisin : voisin.nextElementSibling);
    actualiser();
    selection.focus({ preventScroll: true });
  }
  gauche.onclick = () => deplacer(-1);
  droite.onclick = () => deplacer(1);
  retirer.onclick = () => {
    const aRetirer = selection;
    avantInsertion = aRetirer.nextElementSibling;
    selection = aRetirer.previousElementSibling;
    banque.append(aRetirer);
    actualiser();
    aRetirer.focus({ preventScroll: true });
  };
  effacer.onclick = () => {
    banque.append(...boutons);
    selection = avantInsertion = null;
    actualiser();
  };
  return {
    actualiser, complete,
    valeur: () => Array.from(reponse.children, b => b.dataset.mot).join(" "),
    bloquer() { verrouille = true; actualiser(); },
  };
}

function dtTourPhrase(jeu) {
  if (jeu.pos >= jeu.items.length) return gameEnd(jeu, "dtFormerPhrases");
  const question = jeu.items[jeu.pos];
  const regles = [question.regle ?? dtReglePhraseSimple(question.phrase)].flat();
  const ponctuer = texte => /[.!?]$/.test(texte) ? texte : texte + ".";
  const phrase = ponctuer(question.phrase);
  const solutions = [phrase, ...(question.variantes ?? [])];
  const mots = dtMotsDePhrase(phrase);
  const minuscules = new Set(solutions.flatMap(solution => dtMotsDePhrase(solution).slice(1))
    .filter(mot => /^\p{Ll}/u.test(mot)));
  const lexique = dtAideLexicale(phrase, data[question.index][0]);
  const tuiles = shuffle(question.intrus ? [...mots, question.intrus] : mots);
  if (tuiles.join(" ") === mots.join(" ")) tuiles.push(tuiles.shift());
  panel.innerHTML = `
    <h2>Former des phrases</h2>
    <p id="dtPhraseFrancaise" lang="fr">Traduis : ${esc(ponctuer(question.francais))}</p>
    <small>Phrase ${jeu.pos + 1} / ${jeu.items.length}</small>
    <div class="dt-formats-phrase" role="group" aria-label="Mode de réponse">
      <button type="button" data-phrase-mode="ecrire">Écrire</button>
      <button type="button" data-phrase-mode="dire">Dire</button>
      <button type="button" data-phrase-mode="cartes">Cartes-mots</button>
    </div>
    <div id="dtZonePhraseCartes">
      <small>Remets les mots dans l’ordre${question.intrus ?
        ` et choisis ${question.choix ?? "le bon article"}` : ""}. Sélectionne un mot placé pour le déplacer ou insérer un mot après.</small>
      <div id="dtPhraseReponse" class="dt-tuiles-phrase dt-phrase-reponse" role="group" aria-label="Ta phrase"></div>
      <div id="dtPhraseEditionMots" class="dt-formats-phrase" hidden>
        <button id="dtPhraseGauche" type="button" aria-label="Déplacer à gauche">←</button>
        <button id="dtPhraseDroite" type="button" aria-label="Déplacer à droite">→</button>
        <button id="dtPhraseRetirer" type="button">Retirer</button>
      </div>
      <div id="dtPhraseMots" class="dt-tuiles-phrase" role="group" aria-label="Mots à placer"></div>
      <button id="dtPhraseEffacer" type="button" disabled>Effacer</button>
    </div>
    <div id="dtZonePhraseSaisie" hidden>
      <div id="dtPhraseDictee" class="dt-formats-phrase" hidden></div>
      <label id="dtPhraseEtiquette" for="dtPhraseSaisie">Ta phrase</label>
      <textarea id="dtPhraseSaisie" rows="2" lang="de" spellcheck="false" autocomplete="off"></textarea>
    </div>
    <button id="dtPhraseAide" type="button" aria-controls="dtPhraseIndice" aria-expanded="false">Aide</button>
    <button id="dtPhraseValider" type="button" disabled>Valider</button>
    <div id="dtPhraseIndice" hidden>
      <h3>Place du verbe</h3>
      ${regles.map(cle => {
        const regle = dtReglesVerbes[cle];
        return `<p>${esc(regle.texte)} <em lang="de">${esc(regle.exemple)}</em></p>`;
      }).join("")}
      ${question.aide ? `<p>${esc(question.aide)}</p>` : ""}
      ${lexique.length ? `<h3>Aide lexicale</h3><dl>${lexique.map(([allemand, francais]) =>
        `<div><dt lang="de">${esc(allemand)}</dt><dd>${esc(francais)}</dd></div>`).join("")}</dl>` : ""}
    </div>
    <p id="dtPhraseRetour" role="status"></p>`;
  const valider = $("dtPhraseValider");
  const feedback = $("dtPhraseRetour");
  const entree = $("dtPhraseSaisie");
  const commandes = $("dtPhraseDictee");
  const modes = [...panel.querySelectorAll("[data-phrase-mode]")];
  let mode = jeu.modePhrase ?? "cartes";
  let essais = 0;
  let termine = false;
  const textes = { ecrire: "", dire: "" };
  const cartes = dtInstallerTuiles(tuiles, mots.length, minuscules, actualiser);
  function actualiser() {
    valider.disabled = termine || (mode === "cartes" ? !cartes.complete() : !entree.value.trim());
  }
  const arreterDictee = brancherReponseOrale({
    entree, commandes, langue: "de-DE", surTexte: actualiser, bloque: () => termine || mode !== "dire",
  });
  if (!arreterDictee) {
    commandes.textContent = "Utilise la touche micro de ton clavier si la dictée du navigateur est indisponible.";
  }
  function afficherMode(suivant) {
    if (mode !== "cartes") textes[mode] = entree.value;
    if (mode === "dire" && suivant !== "dire") arreterDictee?.();
    jeu.modePhrase = mode = suivant;
    $("dtZonePhraseCartes").hidden = mode !== "cartes";
    $("dtZonePhraseSaisie").hidden = mode === "cartes";
    commandes.hidden = mode !== "dire";
    $("dtPhraseEtiquette").textContent = mode === "dire" ? "Phrase dictée" : "Ta phrase";
    entree.value = textes[mode] ?? "";
    for (const bouton of modes) bouton.setAttribute("aria-pressed", String(bouton.dataset.phraseMode === mode));
    actualiser();
  }
  for (const bouton of modes) bouton.onclick = () => afficherMode(bouton.dataset.phraseMode);
  entree.oninput = actualiser;
  $("dtPhraseAide").onclick = evenement => {
    const indice = $("dtPhraseIndice");
    indice.hidden = !indice.hidden;
    evenement.currentTarget.setAttribute("aria-expanded", String(!indice.hidden));
  };
  valider.onclick = () => {
    arreterDictee?.();
    const reponse = mode === "cartes" ? cartes.valeur() : entree.value;
    const solution = solutions.find(possible => dtReponsePhraseCorrecte(reponse, [possible], mode));
    const correcte = Boolean(solution);
    const conseil = "Attention à la place du verbe et à la conjugaison. " +
      "À l’écrit, vérifie aussi l’orthographe, les majuscules et les minuscules." +
      (question.aideCas ? " Vérifie aussi le cas." : "");
    if (!correcte) {
      essais++;
      gameError(question.index);
      if (essais < 3) {
        feedback.className = "bad";
        feedback.textContent = conseil;
        return;
      }
    }
    termine = true;
    cartes.bloquer();
    entree.readOnly = true;
    for (const bouton of [...modes, ...commandes.querySelectorAll("button"), valider]) bouton.disabled = true;
    feedback.className = correcte ? "good" : "bad";
    feedback.textContent = correcte ? ponctuer(solution) : conseil + " Phrase attendue : " + phrase;
    setTimeout(() => {
      if (feedback.isConnected) gameNext(jeu, correcte, dtTourPhrase);
    }, correcte ? 1000 : 4000);
  };
  afficherMode(mode);
}

export const scriptPhrases = `
const dtPersonnesPourPhrases = ${JSON.stringify(dtPersonnesPourPhrases)};
const dtVerbesAvecCas = ${JSON.stringify(dtVerbesAvecCas)};
const dtPhrasesCourtes = ${JSON.stringify(dtPhrasesCourtes)};
const dtLexiquePhrases = ${JSON.stringify(dtLexiquePhrases)};
const dtInfinitifsCourants = new Set(${JSON.stringify([...dtInfinitifsCourants])});
const dtTypesSubordonnees = ${JSON.stringify(dtTypesSubordonnees)};
const dtReglesVerbes = ${JSON.stringify(dtReglesVerbes)};
${[dtReglePhraseSimple, dtLibelleLocution, dtAnalyserLocution, dtSansPoint, dtMinusculeInitiale, dtMajusculeInitiale,
    dtIntroduireParQue, dtPhrasePourEntree, dtSubordonneePourEntree, dtFormerPhrases, dtRevenirAuxPhrases,
    dtMotsDePhrase, dtAideLexicale, dtReponsePhraseCorrecte, dtInstallerTuiles, dtTourPhrase].join("\n")}
`;

export const stylePhrases = `
.dt-tuiles-phrase {display:flex;flex-wrap:wrap;gap:.45rem;align-content:flex-start}
.dt-tuiles-phrase > button {inline-size:auto;min-block-size:44px;margin:0;padding:.45rem .7rem}
.dt-phrase-reponse {min-block-size:3.6rem;padding:.4rem;border:1px dashed currentColor;border-radius:.5rem}
#dtZonePhraseCartes > :not(:first-child) {margin-block-start:.45rem}
.dt-formats-phrase {display:flex;flex-wrap:wrap;gap:.4rem;align-items:center}
.dt-formats-phrase[hidden] {display:none!important}
.dt-formats-phrase > button,#dtPhraseEffacer {width:auto;min-height:44px;margin:0;padding:.45rem .65rem}
.dt-formats-phrase > [aria-pressed="true"],.dt-phrase-reponse > [aria-pressed="true"] {outline:2px solid currentColor;outline-offset:-4px}
#dtPhraseSaisie {display:block;box-sizing:border-box;width:100%;margin-top:.35rem;padding:.55rem;font:inherit}
#dtPhraseDictee {margin-bottom:.55rem}
#dtPhraseFrancaise {font-size:1.05rem;font-weight:650}
#dtPhraseIndice {padding:.6rem .75rem;border:1px solid currentColor;border-radius:.5rem}
#dtPhraseIndice :is(h3,p) {margin:.3rem 0}
#dtPhraseIndice dl {margin:.3rem 0}
#dtPhraseIndice dl > div {display:flex;flex-wrap:wrap;column-gap:.6rem}
#dtPhraseIndice dt {font-weight:600}
#dtPhraseIndice dd {margin:0}
#dtChoixSubordonnees {min-inline-size:0;border:1px solid currentColor;border-radius:.55rem;padding:.55rem .7rem}
#dtChoixSubordonnees label {display:block;margin:.35rem 0}
#dtChoixSubordonnees button {width:auto;min-block-size:44px}
`;
