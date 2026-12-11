import { sansIndicationsPluriel } from "./pluriels.mjs";

const dtPersonnesPourPhrases = {
  "der Mann": ["dem Mann", "den Mann"],
  "die Frau": ["der Frau", "die Frau"],
  "das Kind": ["dem Kind", "das Kind"],
  "der Freund": ["dem Freund", "den Freund"],
  "die Freundin": ["der Freundin", "die Freundin"],
  "der Lehrer": ["dem Lehrer", "den Lehrer"],
  "die Lehrerin": ["der Lehrerin", "die Lehrerin"],
  "der Vater": ["dem Vater", "den Vater"],
  "die Mutter": ["der Mutter", "die Mutter"],
};

const dtVerbesAvecCas = {
  "jm helfen": { debut: "Ich helfe", datif: true, aide: "helfen + datif" },
  "jm danken": { debut: "Ich danke", datif: true, aide: "danken + datif" },
  "jm folgen": { debut: "Sie folgt", datif: true, aide: "folgen + datif" },
  "jm vertrauen": { debut: "Wir vertrauen", datif: true, aide: "vertrauen + datif" },
  "jm zuhören": { debut: "Ich höre", fin: "zu", datif: true, aide: "zuhören + datif · « zu » à la fin." },
  "jn betrügen": { debut: "Ihr betrügt", aide: "betrügen + accusatif" },
  "jn fragen": { debut: "Ich frage", aide: "fragen + accusatif" },
  "jn besuchen": { debut: "Wir besuchen", aide: "besuchen + accusatif" },
  "jn kennen": { debut: "Ich kenne", aide: "kennen + accusatif" },
  "jn anrufen": { debut: "Ich rufe", fin: "an", aide: "anrufen + accusatif · « an » à la fin." },
  "auf jn warten": { debut: "Wir warten auf", aide: "warten auf + accusatif" },
  "mit jm sprechen": { debut: "Du sprichst mit", datif: true, aide: "sprechen mit + datif" },
  "von jm abhängig sein": { debut: "Sie ist abhängig von", datif: true, aide: "abhängig sein von + datif" },
  "abhängig sein von": { debut: "Sie ist abhängig von", datif: true, aide: "abhängig sein von + datif" },
};

const dtPhrasesCourtes = {
  "schuld sein an": { phrase: "Du bist schuld an dem Streich", aide: "schuld sein an + datif · « du bist » au début.", intrus: "den" },
  "im gegensatz zu heute": {
    phrase: "Im Gegensatz zu heute war es gestern kalt",
    aide: "« Im Gegensatz zu heute » occupe la première position. Le verbe conjugué vient ensuite.",
    intrus: "waren",
    choix: "la bonne forme du verbe",
    subordonnee: "es gestern im Gegensatz zu heute kalt war",
  },
  "sich vegan ernähren": { phrase: "Ich ernähre mich vegan", aide: "sich ernähren · Avec « ich », on dit « mich »." },
  "die ernährung ändern": { phrase: "Ich ändere die Ernährung", aide: "ändern + accusatif · Le verbe conjugué est en deuxième position.", intrus: "der" },
  "sich für eine vegane ernährung entscheiden": {
    phrase: "Ich entscheide mich für eine vegane Ernährung", aide: "sich entscheiden für + accusatif.", intrus: "einer",
  },
  "auf tierische produkte verzichten": {
    phrase: "Ich verzichte auf tierische Produkte", aide: "auf etwas verzichten + accusatif.",
  },
  "die leute für das tiersterben sensibilisieren": {
    phrase: "Wir sensibilisieren die Leute für das Tiersterben", aide: "jemanden für etwas sensibilisieren · Deux groupes à l’accusatif.",
  },
  "in gefahr sein": { phrase: "Sie ist in Gefahr", aide: "in Gefahr sein · « ist » en deuxième position." },
  "schädlich für die umwelt": { phrase: "Das ist schädlich für die Umwelt", aide: "schädlich für + accusatif.", intrus: "der" },
  "die umwelt schützen": { phrase: "Wir schützen die Umwelt", aide: "schützen + accusatif.", intrus: "der" },
  "gut für die umwelt": { phrase: "Das ist gut für die Umwelt", aide: "gut für + accusatif.", intrus: "der" },
  "die erde retten": { phrase: "Wir retten die Erde", aide: "retten + accusatif.", intrus: "der" },
};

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

function dtAnalyserLocution(terme) {
  const notation = /\s*\+\s*(A\s*\/\s*D|D\s*\/\s*A|Akk(?:usativ)?\.?|Accusatif|Dat(?:iv|if)?\.?|Gen(?:itiv|itif)?\.?|[ADG])(?=$|\s)/gi;
  const variantes = sansIndicationsPluriel(terme).replace(notation, "").split(/\s+\/\s+/);
  const expression = variantes.find(variante => variante.trim().split(/\s+/).length > 2)?.trim() ?? variantes[0].trim();
  const marquesCas = [...terme.matchAll(notation)];
  const marque = marquesCas[0]?.[1].toUpperCase();
  const cas = marque?.includes("/") ? "accusatif ou datif" : { A: "accusatif", D: "datif", G: "génitif" }[marque?.[0]];
  let canonique = expression.toLowerCase().replace(/\s+/g, " ")
    .replace(/\b(?:jm|jdm|jemandem)\.?(?=\s|$)/g, "jm")
    .replace(/\b(?:jn|jdn|jemanden)\.?(?=\s|$)/g, "jn");
  if (canonique === "helfen" && cas === "datif") canonique = "jm helfen";
  if (canonique === "betrügen" && cas === "accusatif") canonique = "jn betrügen";
  if (canonique === "im gegesatz zu heute") canonique = "im gegensatz zu heute";
  return { expression, canonique, cas, eligibilite: expression.split(/\s+/).length > 2 || Object.hasOwn(dtVerbesAvecCas, canonique) };
}

export function dtPhrasePourEntree(mots, index) {
  const [allemand, , exemple] = mots[index];
  const { expression, canonique, cas, eligibilite } = dtAnalyserLocution(allemand);
  if (!eligibilite) return null;
  if (Object.hasOwn(dtPhrasesCourtes, canonique)) return dtPhrasesCourtes[canonique];
  if (Object.hasOwn(dtVerbesAvecCas, canonique)) {
    const construction = dtVerbesAvecCas[canonique];
    const personnes = [...new Set(mots.map(mot => sansIndicationsPluriel(mot[0]))
      .filter(mot => Object.hasOwn(dtPersonnesPourPhrases, mot)))];
    const personne = personnes.length ? personnes[index % personnes.length] : "der Mann";
    const [datif, accusatif] = dtPersonnesPourPhrases[personne];
    const complement = construction.datif ? datif : accusatif;
    const autreArticle = (construction.datif ? accusatif : datif).split(" ")[0];
    return {
      phrase: [construction.debut, complement, construction.fin].filter(Boolean).join(" "),
      aide: construction.aide,
      intrus: autreArticle,
      aideCas: true,
      ...(canonique === "jm helfen" ? { infinitif: complement + " helfen", participe: complement + " geholfen" } : {}),
      ...(canonique === "jn betrügen" ? { infinitif: complement + " betrügen", participe: complement + " betrogen" } : {}),
      ...(construction.fin ? {
        subordonnee: `${construction.debut.split(" ")[0].toLowerCase()} ${complement} ${construction.fin}${construction.debut.split(" ")[1]}`,
      } : {}),
    };
  }
  const aideCas = cas ? `Cas indiqué dans la liste : ${cas}.` : "";
  if (exemple && exemple.trim().split(/\s+/).length <= 9 && !/_{2}|<[^>]*>/.test(exemple)) {
    return { phrase: exemple.trim(), aide: aideCas || "Repère le sujet et le verbe conjugué." };
  }
  if (/^(ich|du|er|sie|es|wir|ihr|man)\s+\p{L}/iu.test(expression)) {
    return { phrase: expression[0].toUpperCase() + expression.slice(1), aide: "Le verbe conjugué vient après le sujet." };
  }
  const dernierMot = canonique.split(" ").at(-1);
  if (dtInfinitifsCourants.has(dernierMot) && !/\b(?:jm|jn|etw|etwas)\b|[+()\/]/i.test(canonique)) {
    return { phrase: "Man kann " + expression, aide: "« kann » en deuxième position, l’infinitif à la fin." };
  }
  return {
    phrase: `Ich lese „${expression}“ vor`,
    subordonnee: `ich „${expression}“ vorlese`,
    infinitif: `„${expression}“ vorlesen`,
    participe: `„${expression}“ vorgelesen`,
    aide: [aideCas, "« lese » en deuxième position, « vor » à la fin."].filter(Boolean).join(" "),
  };
}

export function dtSubordonneePourEntree(mots, question, type, rang) {
  const { expression, canonique } = dtAnalyserLocution(mots[question.index][0]);
  const terme = `„${canonique === "im gegensatz zu heute" ? "Im Gegensatz zu heute" : expression}“`;
  const clause = question.phrase.match(/^(Ich|Du|Er|Sie|Es|Wir|Ihr|Man|Das) (\p{L}+) ([^,;:!?.]+)\.?$/u);
  let noyau = question.subordonnee;
  if (!noyau && clause) {
    const [, sujet, verbe, reste] = clause;
    const particule = reste.match(/\s(ab|an|auf|aus|ein|fest|los|mit|nach|vor|weg|zu|zurück)$/u)?.[0];
    noyau = particule
      ? `${sujet.toLowerCase()} ${reste.slice(0, -particule.length)} ${particule.trim()}${verbe}`
      : `${sujet.toLowerCase()} ${reste} ${verbe}`;
  }
  noyau ??= `du ${terme} sagst`;
  const resultat = (phrase, aide, intrus) => ({
    index: question.index, phrase, aide, intrus,
    choix: type === "relatives" ? "le bon pronom" : "la bonne forme du verbe",
    aideCas: type === "relatives",
  });
  if (type === "relatives") {
    const exemples = [
      [canonique === "jm helfen" ? "Das ist der Mann, der dem Kind hilft" : `Das ist der Mann, der ${terme} sagt`,
        "Relative · « der » est le sujet, au nominatif.", "den"],
      [canonique === "jn betrügen" ? "Das ist der Mann, den ihr betrügt" : `Das ist der Mann, den ich zu ${terme} frage`,
        "Relative · « den » est complément à l’accusatif.", "der"],
      [canonique === "mit jm sprechen" ? "Das ist der Mann, mit dem ich spreche" : `Das ist der Mann, mit dem ich über ${terme} spreche`,
        "Relative avec préposition · mit + datif, donc « mit dem ».", "den"],
      [canonique === "jm helfen" ? "Ich weiß, wer dem Kind hilft" : `Ich weiß, wer ${terme} sagt`,
        "Question indirecte · « wer » est le sujet, au nominatif.", "wen"],
      [canonique === "jn betrügen" ? "Ich weiß, wen du betrügst" : `Ich weiß, wen du zu ${terme} fragst`,
        "Question indirecte · « wen » est à l’accusatif.", "wer"],
      [canonique === "mit jm sprechen" ? "Ich weiß, mit wem du sprichst" : `Ich weiß, mit wem du über ${terme} sprichst`,
        "Question indirecte · mit + datif, donc « mit wem ».", "wen"],
    ];
    const [phrase, aide, intrus] = exemples[rang % exemples.length];
    return resultat(phrase, aide + " Le verbe conjugué est à la fin.", intrus);
  }
  if (type === "modal") {
    return resultat(`Ich weiß, dass du ${question.infinitif ?? terme + " sagen"} kannst`,
      "Dans cette subordonnée, l’infinitif précède le verbe modal conjugué « kannst ».", "kann");
  }
  if (type === "participe") {
    return resultat(`Ich weiß, dass du ${question.participe ?? terme + " gesagt"} hast`,
      "Dans cette subordonnée, le participe passé précède l’auxiliaire conjugué « hast ».", "hat");
  }
  if (type === "modalParticipe") {
    return resultat(`Ich weiß, dass ${terme} geübt werden muss`,
      "Le participe « geübt » est suivi de l’infinitif « werden ». Le verbe modal conjugué est à la fin.", "müssen");
  }
  if (type === "chaine") {
    return resultat(`Ich glaube, dass du weißt, dass ${noyau}`,
      "« weißt » termine le premier groupe avant le second « dass ».");
  }
  const connecteurs = [
    [`Wenn ${noyau}, ist das wichtig`, "« Wenn » ouvre la subordonnée. Après la virgule, la phrase principale commence par « ist »."],
    [`Ich höre zu, weil ${noyau}`, "« Weil » introduit la cause. Le verbe conjugué est à la fin de la subordonnée."],
    [`Ich weiß, dass ${noyau}`, "« Dass » introduit la subordonnée. Le verbe conjugué vient à la fin."],
  ];
  return resultat(...connecteurs[rang % connecteurs.length]);
}

function dtFormerPhrases() {
  const questions = ids().flatMap(index => {
    const question = dtPhrasePourEntree(data, index);
    return question ? [{ ...question, index }] : [];
  });
  if (!questions.length) return;
  let actifs = ["connecteurs"];
  const cle = "dt-types-phrases:" + $("studentId").value;
  try {
    const memorises = JSON.parse(localStorage.getItem(cle));
    if (Array.isArray(memorises)) actifs = memorises;
  } catch {}
  panel.innerHTML = `
    <h2>Former des phrases</h2>
    <button id="dtPhrasesSimples" type="button">Phrases simples</button>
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
  $("dtPhrasesSimples").onclick = () => lancer(questions);
  commencer.onclick = () => {
    const sousQuestions = selection().flatMap(type => {
      const minimum = type === "relatives" ? 6 : type === "connecteurs" ? 3 : 1;
      return Array.from({ length: Math.max(minimum, questions.length) }, (_, index) =>
        dtSubordonneePourEntree(data, questions[index % questions.length], type, index));
    });
    lancer(sousQuestions);
  };
}

function dtTourPhrase(jeu) {
  if (jeu.pos >= jeu.items.length) return gameEnd(jeu, "dtFormerPhrases");
  const question = jeu.items[jeu.pos];
  const phrase = /[.!?]$/.test(question.phrase) ? question.phrase : question.phrase + ".";
  const mots = phrase.replace(/[.!?]$/, "").split(/\s+/);
  const tuiles = shuffle(question.intrus ? [...mots, question.intrus] : mots);
  if (tuiles.join(" ") === mots.join(" ")) tuiles.push(tuiles.shift());
  panel.innerHTML = `
    <h2>Former des phrases</h2>
    <p><strong>${esc(data[question.index][0])}</strong> · ${esc(data[question.index][1])}</p>
    <small>Phrase ${jeu.pos + 1} / ${jeu.items.length}. Remets les mots dans l’ordre${question.intrus ?
      ` et choisis ${question.choix ?? "le bon article"}` : ""}.</small>
    <div id="dtPhraseReponse" class="dt-tuiles-phrase dt-phrase-reponse" role="group" aria-label="Ta phrase"></div>
    <div id="dtPhraseMots" class="dt-tuiles-phrase" role="group" aria-label="Mots à placer"></div>
    <button id="dtPhraseAide" type="button" aria-controls="dtPhraseIndice" aria-expanded="false">Aide</button>
    <button id="dtPhraseEffacer" type="button" disabled>Effacer</button>
    <p id="dtPhraseIndice" hidden>${esc(question.aide)}</p>
    <button id="dtPhraseValider" type="button" disabled>Valider</button>
    <p id="dtPhraseRetour" role="status"></p>`;
  const reponse = $("dtPhraseReponse");
  const banque = $("dtPhraseMots");
  const valider = $("dtPhraseValider");
  const effacer = $("dtPhraseEffacer");
  const feedback = $("dtPhraseRetour");
  let essais = 0;
  function actualiser() {
    valider.disabled = reponse.childElementCount !== mots.length;
    effacer.disabled = !reponse.childElementCount;
    for (const bouton of banque.children) bouton.disabled = !valider.disabled;
  }
  const boutons = tuiles.map(mot => {
    const bouton = document.createElement("button");
    bouton.type = "button";
    bouton.textContent = mot;
    bouton.onclick = () => {
      (bouton.parentElement === banque ? reponse : banque).append(bouton);
      actualiser();
      bouton.focus({ preventScroll: true });
    };
    return bouton;
  });
  banque.append(...boutons);
  effacer.onclick = () => { banque.append(...boutons); actualiser(); };
  $("dtPhraseAide").onclick = evenement => {
    const indice = $("dtPhraseIndice");
    indice.hidden = !indice.hidden;
    evenement.currentTarget.setAttribute("aria-expanded", String(!indice.hidden));
  };
  valider.onclick = () => {
    const correcte = Array.from(reponse.children, b => b.textContent).join(" ") === mots.join(" ");
    if (!correcte) {
      essais++;
      gameError(question.index);
      if (essais < 3) {
        feedback.className = "bad";
        feedback.textContent = "Attention à la place du verbe et/ou à la conjugaison." +
          (question.aideCas ? " Vérifie aussi le cas." : "");
        return;
      }
    }
    for (const bouton of [...boutons, valider, effacer]) bouton.disabled = true;
    feedback.className = correcte ? "good" : "bad";
    feedback.textContent = correcte ? phrase : "Phrase attendue : " + phrase;
    setTimeout(() => {
      if (feedback.isConnected) gameNext(jeu, correcte, dtTourPhrase);
    }, correcte ? 1000 : 4000);
  };
}

export const scriptPhrases = `
const dtPersonnesPourPhrases = ${JSON.stringify(dtPersonnesPourPhrases)};
const dtVerbesAvecCas = ${JSON.stringify(dtVerbesAvecCas)};
const dtPhrasesCourtes = ${JSON.stringify(dtPhrasesCourtes)};
const dtInfinitifsCourants = new Set(${JSON.stringify([...dtInfinitifsCourants])});
const dtTypesSubordonnees = ${JSON.stringify(dtTypesSubordonnees)};
${[dtAnalyserLocution, dtPhrasePourEntree, dtSubordonneePourEntree, dtFormerPhrases, dtTourPhrase].join("\n")}
`;

export const stylePhrases = `
.dt-tuiles-phrase {display:flex;flex-wrap:wrap;gap:.45rem;align-content:flex-start}
.dt-tuiles-phrase > button {inline-size:auto;min-block-size:44px;margin:0;padding:.45rem .7rem}
.dt-phrase-reponse {min-block-size:3.6rem;padding:.4rem;border:1px dashed currentColor;border-radius:.5rem}
#dtChoixSubordonnees {min-inline-size:0;border:1px solid currentColor;border-radius:.55rem;padding:.55rem .7rem}
#dtChoixSubordonnees label {display:block;margin:.35rem 0}
#dtChoixSubordonnees button {width:auto;min-block-size:44px}
`;
