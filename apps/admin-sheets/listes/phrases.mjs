import { reponseSelonCasse, sansIndicationsPluriel } from "./pluriels.mjs";
import { dtCasPrepositions, dtContexteThemen, dtCoquilleSurForme, dtExpressionsFigeesDeLieu, dtMajusculeInitiale, dtMinusculeInitiale, dtNouvellePhrase, dtPrepositionsContractees, dtRepererVerbes, dtSansPoint, dtTexteHorsCitation, dtVerbeAvecErreurDeTemps, scriptExercicesPhrases } from "./exercices-phrases.mjs";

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
  "verantwortlich sein für": {
    phrase: "Ich bin für das Projekt verantwortlich", francais: "Je suis responsable du projet",
    variantes: ["Für das Projekt bin ich verantwortlich", "Ich bin verantwortlich für das Projekt"],
    aideCas: true,
  },
  "stolz auf": {
    phrase: "Ich bin stolz auf meine Schwester", francais: "Je suis fier de ma sœur",
    variantes: ["Auf meine Schwester bin ich stolz"], aideCas: true,
  },
  "zufrieden mit": {
    phrase: "Ich bin mit dem Plan zufrieden", francais: "Je suis satisfait du plan",
    variantes: ["Mit dem Plan bin ich zufrieden", "Ich bin zufrieden mit dem Plan"], aideCas: true,
  },
  "schuld sein an": {
    phrase: "Du bist schuld an dem Streich", francais: "Tu es responsable de la farce",
    variantes: ["An dem Streich bist du schuld"], aide: "schuld sein an + datif.", intrus: "den",
    subordonnee: "du an dem Streich schuld bist",
  },
  "im gegensatz zu heute": {
    phrase: "Im Gegensatz zu heute ist es hier sonst ruhig",
    francais: "D’habitude, c’est calme ici, contrairement à aujourd’hui",
    variantes: ["Hier ist es sonst ruhig im Gegensatz zu heute", "Sonst ist es hier im Gegensatz zu heute ruhig", "Es ist hier sonst ruhig im Gegensatz zu heute"],
    aide: "Garde ensemble les mots qui expriment la comparaison.",
    intrus: "sind",
    choix: "la bonne forme du verbe",
  },
  "gute reise und viel spaß": {
    phrase: "Ich wünsche dir eine gute Reise und viel Spaß", francais: "Je te souhaite un bon voyage et de bien t’amuser",
    variantes: ["Eine gute Reise und viel Spaß wünsche ich dir", "Dir wünsche ich eine gute Reise und viel Spaß"],
    regle: "principale",
  },
  "sie ist gewachsen": {
    phrase: "Sie wächst schnell", francais: "Elle grandit vite", variantes: ["Schnell wächst sie"],
  },
  "sich vegan ernähren": {
    phrase: "Ich ernähre mich vegan", francais: "J’ai une alimentation végane",
    variantes: ["Vegan ernähre ich mich"], aide: "sich ernähren · Avec « ich », on dit « mich »."
  },
  "die ernährung ändern": {
    phrase: "Ich ändere die Ernährung", francais: "Je change mon alimentation",
    variantes: ["Die Ernährung ändere ich"], aide: "ändern + accusatif.", intrus: "der",
  },
  "sich für eine vegane ernährung entscheiden": {
    phrase: "Ich entscheide mich für eine vegane Ernährung", francais: "J’opte pour une alimentation végane",
    variantes: ["Für eine vegane Ernährung entscheide ich mich"],
    aide: "sich entscheiden für + accusatif.", intrus: "einer",
  },
  "auf tierische produkte verzichten": {
    phrase: "Ich verzichte auf tierische Produkte", francais: "Je renonce aux produits d’origine animale",
    variantes: ["Auf tierische Produkte verzichte ich"],
    aide: "auf etwas verzichten + accusatif.",
  },
  "die leute für das tiersterben sensibilisieren": {
    phrase: "Wir sensibilisieren die Leute für das Tiersterben", francais: "Nous sensibilisons les gens à la mortalité animale",
    variantes: ["Die Leute sensibilisieren wir für das Tiersterben", "Für das Tiersterben sensibilisieren wir die Leute"],
    aide: "jemanden für etwas sensibilisieren · Deux groupes à l’accusatif.",
  },
  "in gefahr sein": {
    phrase: "Sie ist in Gefahr", francais: "Elle est en danger",
    variantes: ["In Gefahr ist sie"], aide: "Avec « sie » au singulier, « sein » se conjugue « ist »."
  },
  "schädlich für die umwelt": {
    phrase: "Das ist schädlich für die Umwelt", francais: "C’est nuisible à l’environnement",
    variantes: ["Für die Umwelt ist das schädlich", "Schädlich für die Umwelt ist das", "Schädlich ist das für die Umwelt"],
    aide: "schädlich für + accusatif.", intrus: "der",
  },
  "die umwelt schützen": {
    phrase: "Wir schützen die Umwelt", francais: "Nous protégeons l’environnement",
    variantes: ["Die Umwelt schützen wir"], aide: "schützen + accusatif.", intrus: "der",
  },
  "gut für die umwelt": {
    phrase: "Das ist gut für die Umwelt", francais: "C’est bon pour l’environnement",
    variantes: ["Für die Umwelt ist das gut", "Gut für die Umwelt ist das", "Gut ist das für die Umwelt"],
    aide: "gut für + accusatif.", intrus: "der",
  },
  "die erde retten": {
    phrase: "Wir retten die Erde", francais: "Nous sauvons la planète",
    variantes: ["Die Erde retten wir"], aide: "retten + accusatif.", intrus: "der",
  },
};

const dtSituationsPhrases = [
  {
    mots: ["der Bus"],
    simple: ["Der Bus kommt", "Le bus arrive"],
    connecteurs: [
      ["Wenn der Bus kommt, steige ich ein", "Quand le bus arrive, je monte", "Ich steige ein, wenn der Bus kommt"],
      ["Ich gehe zu Fuß, weil der Bus nicht kommt", "Je vais à pied parce que le bus ne vient pas", "Weil der Bus nicht kommt, gehe ich zu Fuß", "Zu Fuß gehe ich, weil der Bus nicht kommt"],
      ["Ich sehe, dass der Bus kommt", "Je vois que le bus arrive", "Dass der Bus kommt, sehe ich"],
    ],
  },
  {
    mots: ["die Pizza"],
    simple: ["Die Pizza ist warm", "La pizza est chaude", "Warm ist die Pizza"],
    connecteurs: [
      ["Wenn die Pizza da ist, essen wir", "Quand la pizza est là, on mange", "Wir essen, wenn die Pizza da ist"],
      ["Ich esse Pizza, weil ich Hunger habe", "Je mange de la pizza parce que j’ai faim", "Weil ich Hunger habe, esse ich Pizza", "Pizza esse ich, weil ich Hunger habe"],
      ["Ich sehe, dass die Pizza warm ist", "Je vois que la pizza est chaude", "Dass die Pizza warm ist, sehe ich"],
    ],
  },
  {
    mots: ["die Zeit"],
    simple: ["Ich habe Zeit", "J’ai le temps", "Zeit habe ich"],
    connecteurs: [
      ["Wenn ich Zeit habe, lese ich", "Quand j’ai le temps, je lis", "Ich lese, wenn ich Zeit habe"],
      ["Ich lese, weil ich Zeit habe", "Je lis parce que j’ai le temps", "Weil ich Zeit habe, lese ich"],
      ["Ich weiß, dass du Zeit hast", "Je sais que tu as le temps", "Dass du Zeit hast, weiß ich"],
    ],
  },
  {
    mots: ["die Nudeln"],
    simple: ["Die Nudeln sind fertig", "Les pâtes sont prêtes", "Fertig sind die Nudeln"],
    connecteurs: [
      ["Wenn die Nudeln fertig sind, essen wir", "Quand les pâtes sont prêtes, on mange", "Wir essen, wenn die Nudeln fertig sind"],
      ["Ich koche Nudeln, weil ich Hunger habe", "Je prépare des pâtes parce que j’ai faim", "Weil ich Hunger habe, koche ich Nudeln", "Nudeln koche ich, weil ich Hunger habe"],
      ["Ich sehe, dass die Nudeln fertig sind", "Je vois que les pâtes sont prêtes", "Dass die Nudeln fertig sind, sehe ich"],
    ],
  },
];

const dtContextesConnecteurs = {
  "jm helfen": [
    ["Wenn du mir hilfst, bin ich froh", "Quand tu m’aides, je suis content", "Ich bin froh, wenn du mir hilfst"],
    ["Ich bin froh, weil du mir hilfst", "Je suis content parce que tu m’aides", "Weil du mir hilfst, bin ich froh", "Froh bin ich, weil du mir hilfst"],
    ["Ich weiß, dass du mir hilfst", "Je sais que tu m’aides", "Dass du mir hilfst, weiß ich"],
  ],
  "jn betrügen": [
    ["Wenn du mich betrügst, werde ich sauer", "Si tu me trompes, je me fâche", "Ich werde sauer, wenn du mich betrügst"],
    ["Ich bin sauer, weil du mich betrügst", "Je suis en colère parce que tu me trompes", "Weil du mich betrügst, bin ich sauer"],
    ["Ich weiß, dass du mich betrügst", "Je sais que tu me trompes", "Dass du mich betrügst, weiß ich"],
  ],
  "sich vegan ernähren": [
    ["Wenn ich mich vegan ernähre, esse ich kein Fleisch", "Quand je mange végan, je ne mange pas de viande", "Ich esse kein Fleisch, wenn ich mich vegan ernähre"],
    ["Ich esse Tofu, weil ich mich vegan ernähre", "Je mange du tofu parce que je mange végan", "Weil ich mich vegan ernähre, esse ich Tofu", "Tofu esse ich, weil ich mich vegan ernähre"],
  ],
  "die ernährung ändern": [
    null,
    ["Ich ändere meine Ernährung, weil ich oft müde bin", "Je change mon alimentation parce que je suis souvent fatigué", "Weil ich oft müde bin, ändere ich meine Ernährung", "Meine Ernährung ändere ich, weil ich oft müde bin"],
  ],
  "die umwelt schützen": [
    ["Wenn wir Rad fahren, schützen wir die Umwelt", "Quand on fait du vélo, on protège l’environnement", "Wir schützen die Umwelt, wenn wir Rad fahren"],
    ["Ich fahre Rad, weil das die Umwelt schützt", "Je fais du vélo parce que ça protège l’environnement", "Weil das die Umwelt schützt, fahre ich Rad", "Rad fahre ich, weil das die Umwelt schützt"],
  ],
};

const dtLexiquePhrases = [
  ["der Streich", "la farce", "streich"],
  ["das Projekt", "le projet", "projekt"],
  ["der Plan", "le plan", "plan"],
  ["die Schwester", "la sœur", "schwester"],
  ["ruhig", "calme", "ruhig"],
  ["sonst", "d’habitude", "sonst"],
  ["hier", "ici", "hier"],
  ["der Bus", "le bus", "bus"],
  ["die Pizza", "la pizza", "pizza"],
  ["die Nudeln", "les pâtes", "nudeln"],
  ["das Auto", "la voiture", "auto"],
  ["der Film", "le film", "film"],
  ["Hunger haben", "avoir faim", "hunger"],
  ["Zeit haben", "avoir le temps", "zeit"],
  ["einsteigen", "monter", "steige"],
  ["da sein", "être là", "da"],
  ["essen", "manger", "esse essen"],
  ["fertig", "prêt", "fertig"],
  ["Rad fahren", "faire du vélo", "rad"],
  ["müde", "fatigué", "müde"],
  ["froh", "content", "froh"],
  ["sauer", "en colère", "sauer"],
  ["sehen", "voir", "sehe siehst"],
  ["kommen", "arriver / venir", "kommt kommst kommen"],
  ["zu Fuß", "à pied", "fuß"],
  ["lesen", "lire", "lese liest lesen"],
  ["das Fleisch", "la viande", "fleisch"],
  ["reparieren", "réparer", "repariert"],
  ["warm", "chaud", "warm"],
  ["spielen", "jouer", "spiele spielt spielen"],
  ["nehmen", "prendre", "nimmst nehmen genommen"],
  ["mögen", "aimer", "mag"],
  ["sitzen", "être assis", "sitzt"],
  ["wünschen", "souhaiter", "wünsche"],
  ["schnell", "vite", "schnell"],
  ["sein", "être", "bin bist ist sind seid war"],
  ["fragen", "demander / interroger", "frage fragst"],
  ["sprechen", "parler", "spreche sprichst"],
  ["zuhören", "écouter", "höre"],
  ["sagen", "dire", "sagt"],
  ["wissen", "savoir", "weiß weißt"],
  ["glauben", "croire", "glaube"],
  ["können", "pouvoir", "kann kannst"],
  ["müssen", "devoir", "muss"],
  ["wenn", "quand / si", "wenn"],
  ["weil", "parce que", "weil"],
  ["dass", "que", "dass"],
  ["man", "on", "man"],
  ["ihr", "vous (pluriel)", "ihr"],
  ...Object.entries(dtPersonnesPourPhrases).map(([terme, [, , traduction]]) => [terme, traduction, terme.split(" ")[1].toLowerCase()]),
];

const dtConstructionsPhrases = [
  ["verantwortlich sein für", "accusatif", "verantwortlich", "für"],
  ["abhängig sein von", "datif", "abhängig", "von"],
  ["stolz sein auf", "accusatif", "stolz", "auf"],
  ["zufrieden sein mit", "datif", "zufrieden", "mit"],
  ["schuld sein an", "datif", "schuld", "an"],
  ["schädlich sein für", "accusatif", "schädlich", "für"],
  ["gut sein für", "accusatif", "gut", "für"],
  ["in Gefahr sein", "datif", "gefahr", "in"],
  ["im Gegensatz zu", "datif", "gegensatz", "zu"],
  ["sich entscheiden für", "accusatif", "entscheide entscheidest entscheidet entscheiden entschieden", "für"],
  ["verzichten auf", "accusatif", "verzichte verzichtest verzichtet verzichten", "auf"],
  ["warten auf", "accusatif", "warte wartest wartet warten gewartet", "auf"],
  ["sprechen mit", "datif", "spreche sprichst spricht sprechen gesprochen", "mit"],
  ["helfen", "datif (COI en allemand)", "helfe hilfst hilft helfen half halfen geholfen"],
  ["danken", "datif (COI en allemand)", "danke dankst dankt danken gedankt"],
  ["folgen", "datif (COI en allemand)", "folge folgst folgt folgen gefolgt"],
  ["vertrauen", "datif (COI en allemand)", "vertraue vertraust vertraut vertrauen"],
  ["zuhören", "datif (COI en allemand)", "zuhöre zuhörst zuhört zuhören zugehört", "", "zu"],
  ["anrufen", "accusatif (COD en allemand)", "anrufe anrufst anruft anrufen angerufen", "", "an"],
  ["betrügen", "accusatif (COD en allemand)", "betrüge betrügst betrügt betrügen betrog betrogen"],
  ["fragen", "accusatif (COD en allemand)", "frage fragst fragt fragen gefragt"],
  ["besuchen", "accusatif (COD en allemand)", "besuche besuchst besucht besuchen"],
  ["kennen", "accusatif (COD en allemand)", "kenne kennst kennt kennen gekannt"],
  ["ändern", "accusatif (COD en allemand)", "ändere änderst ändert ändern geändert"],
  ["schützen", "accusatif (COD en allemand)", "schütze schützt schützen geschützt"],
  ["retten", "accusatif (COD en allemand)", "rette rettest rettet retten gerettet"],
  ["sensibilisieren", "accusatif (COD en allemand)", "sensibilisiere sensibilisierst sensibilisiert sensibilisieren"],
  ["nehmen", "accusatif (COD en allemand)", "nehme nimmst nimmt nehmen genommen"],
  ["essen", "accusatif (COD en allemand)", "esse isst essen gegessen"],
  ["sehen", "accusatif (COD en allemand)", "sehe siehst sieht seht sehen sah sahen gesehen"],
  ["lesen", "accusatif (COD en allemand)", "lese liest lest lesen las lasen gelesen"],
  ["lernen", "accusatif (COD en allemand)", "lerne lernst lernt lernen lernte lernten gelernt"],
  ["verstehen", "accusatif (COD en allemand)", "verstehe verstehst versteht verstehen verstand verstanden"],
  ["vergessen", "accusatif (COD en allemand)", "vergesse vergisst vergessen vergaß"],
  ["finden", "accusatif (COD en allemand)", "finde findest findet finden fand gefunden"],
  ["kaufen", "accusatif (COD en allemand)", "kaufe kaufst kauft kaufen kaufte gekauft"],
  ["bestellen", "accusatif (COD en allemand)", "bestelle bestellst bestellt bestellen bestellte"],
  ["kochen", "accusatif (COD en allemand)", "koche kochst kocht kochen kochte gekocht"],
  ["hören", "accusatif (COD en allemand)", "höre hörst hört hören hörte gehört"],
  ["tragen", "accusatif (COD en allemand)", "trage trägst trägt tragen trug getragen"],
  ["sammeln", "accusatif (COD en allemand)", "sammle sammelst sammelt sammeln sammelte gesammelt"],
  ["besichtigen", "accusatif (COD en allemand)", "besichtige besichtigst besichtigt besichtigen besichtigte"],
  ["suchen", "accusatif (COD en allemand)", "suche suchst sucht suchen suchte gesucht"],
  ["geben", "datif pour le destinataire (COI) et accusatif pour la chose donnée (COD)", "gebe gibst gibt geben gab gegeben"],
  ["sagen", "datif pour le destinataire (COI) et accusatif pour la chose dite (COD)", "sage sagst sagt sagen sagte gesagt"],
  ["wünschen", "datif pour le destinataire (COI) et accusatif pour la chose souhaitée (COD)", "wünsche wünschst wünscht wünschen gewünscht"],
];

const dtQuestionsDeCas = {
  "verantwortlich sein für": "Être responsable de qui ou de quoi ?",
  "abhängig sein von": "Dépendre de qui ou de quoi ?",
  "stolz sein auf": "Être fier de qui ou de quoi ?",
  "zufrieden sein mit": "Être satisfait de qui ou de quoi ?",
  "schuld sein an": "Être responsable de quoi ?",
  "schädlich sein für": "Être nuisible pour qui ou pour quoi ?",
  "gut sein für": "Être bon pour qui ou pour quoi ?",
  "in Gefahr sein": "Être dans quelle situation ?",
  "sich entscheiden für": "Opter pour qui ou pour quoi ?",
  "verzichten auf": "Renoncer à qui ou à quoi ?",
  "warten auf": "Attendre qui ou quoi ?",
  "sprechen mit": "Parler avec qui ?",
  helfen: "À qui apporter son aide ?", danken: "À qui adresser ses remerciements ?",
  folgen: "Suivre qui ou quoi ?", vertrauen: "Faire confiance à qui ?", zuhören: "Prêter l’oreille à qui ?",
  anrufen: "Appeler qui ou quoi ?", betrügen: "Tromper qui ou quoi ?", fragen: "Interroger qui ?",
  besuchen: "Rendre visite à qui ? Visiter quoi ?", kennen: "Connaître qui ou quoi ?", ändern: "Changer quoi ?",
  schützen: "Protéger qui ou quoi ?", retten: "Sauver qui ou quoi ?", sensibilisieren: "Sensibiliser qui ?",
  nehmen: "Prendre qui ou quoi ?", essen: "Manger quoi ?", sehen: "Voir qui ou quoi ?", lesen: "Lire quoi ?", lernen: "Apprendre quoi ?",
  verstehen: "Comprendre qui ou quoi ?", vergessen: "Oublier qui ou quoi ?", finden: "Trouver qui ou quoi ?", kaufen: "Acheter quoi ?",
  bestellen: "Commander quoi ?", kochen: "Cuisiner quoi ?", hören: "Écouter quoi ?", tragen: "Porter quoi ?",
  sammeln: "Ramasser quoi ?", besichtigen: "Visiter quoi ?", suchen: "Chercher qui ou quoi ?",
};

const dtInfinitifsCourants = new Set([
  "anfangen", "ankommen", "arbeiten", "aufhören", "bleiben", "bringen", "denken", "essen", "fahren", "finden",
  "fragen", "geben", "gehen", "glauben", "haben", "helfen", "heißen", "hören", "kommen", "kaufen", "kennen",
  "lernen", "lesen", "machen", "nehmen", "sagen", "schlafen", "schreiben", "sehen", "sein", "sitzen", "spielen",
  "sprechen", "stehen", "suchen", "tragen", "trinken", "tun", "verstehen", "warten", "werden", "wohnen",
]);

const dtFormesSeparables = {
  ab: "holen hole holst holt geholt|fahren fahre fährst fährt gefahren",
  an: "fangen fange fängst fängt fing fingen gefangen|kommen komme kommst kommt kam kamen gekommen|rufen rufe rufst ruft rief riefen gerufen|schauen schaue schaust schaut geschaut",
  auf: "stehen stehe stehst steht stand standest standen gestanden|hören höre hörst hört gehört|machen mache machst macht gemacht|räumen räume räumst räumt geräumt",
  aus: "gehen gehe gehst geht gegangen|sehen sehe siehst sieht gesehen|schalten schalte schaltest schaltet geschaltet",
  ein: "steigen steige steigst steigt stieg stiegen gestiegen|kaufen kaufe kaufst kauft gekauft|schalten schalte schaltest schaltet geschaltet",
  fern: "sehen sehe siehst sieht gesehen",
  mit: "kommen komme kommst kommt gekommen|bringen bringe bringst bringt gebracht|machen mache machst macht gemacht",
  vor: "lesen lese liest gelesen|stellen stelle stellst stellt gestellt|bereiten bereite bereitest bereitet",
  weg: "gehen gehe gehst geht gegangen|fahren fahre fährst fährt gefahren",
  zu: "hören höre hörst hört gehört|machen mache machst macht gemacht",
  zurück: "kommen komme kommst kommt gekommen|gehen gehe gehst geht gegangen|geben gebe gibst gibt gegeben",
};

export const dtReglesVerbes = {
  principale: {
    titre: "Phrase principale",
    texte: "Dans une phrase déclarative, le verbe conjugué occupe la deuxième position. Un groupe de plusieurs mots peut occuper la première position. Dans ce cas, le sujet vient après le verbe.",
    exemple: "Heute lerne ich.",
  },
  principaleModal: {
    titre: "Modal dans la principale",
    texte: "Le verbe conjugué occupe la deuxième position. L’infinitif se place à la fin.",
    exemple: "Heute kann ich kommen.",
  },
  principaleParticipe: {
    titre: "Participe passé dans la principale",
    texte: "Le verbe conjugué occupe la deuxième position. Le participe passé se place à la fin.",
    exemple: "Gestern habe ich gelernt.",
  },
  principaleDoubleInfinitif: {
    titre: "Modal au passé composé",
    texte: "Le verbe conjugué occupe la deuxième position. À la fin, on place l’infinitif de l’action puis celui du modal.",
    exemple: "Gestern habe ich kommen können.",
  },
  connecteurs: {
    titre: "Un seul verbe",
    texte: "Après « wenn », « weil » ou « dass », le verbe conjugué se place à la fin de la subordonnée.",
    exemple: "Ich weiß, dass er kommt.",
  },
  subordonneeEnTete: {
    titre: "Subordonnée en tête",
    texte: "Le verbe conjugué se place à la fin de la subordonnée. Quand celle-ci ouvre la phrase, elle occupe la première position. Après la virgule vient le verbe conjugué de la principale, puis son sujet.",
    exemple: "Wenn ich Zeit habe, komme ich.",
  },
  subordonneeSeparable: {
    titre: "Verbe à préverbe séparable",
    texte: "Dans la principale, quand ce verbe est conjugué seul au présent, sa partie conjuguée est en deuxième position et son préverbe se détache et va à la fin. Dans la subordonnée, le préverbe reste attaché au verbe conjugué, à la fin. À l’infinitif et au participe passé, il fait partie du même mot.",
    exemple: "Er steht früh auf. Ich weiß, dass er früh aufsteht. (aufstehen, aufgestanden)",
  },
  modal: {
    titre: "Deux verbes avec un infinitif",
    texte: "Dans la subordonnée, le verbe conjugué occupe la toute dernière position. L’infinitif se place juste avant.",
    exemple: "Ich weiß, dass du kommen kannst.",
  },
  participe: {
    titre: "Deux verbes avec un participe passé",
    texte: "Dans la subordonnée, le verbe conjugué occupe la toute dernière position. Le participe passé se place juste avant.",
    exemple: "Ich weiß, dass du gelernt hast.",
  },
  modalParticipe: {
    titre: "Passif avec un modal",
    texte: "Dans une subordonnée au passif avec un modal, les trois formes se suivent à la fin. Place le participe passé, puis « werden » à l’infinitif, puis le verbe modal conjugué.",
    exemple: "Ich weiß, dass die Tür geöffnet werden muss.",
  },
  chaine: {
    titre: "Deux subordonnées enchaînées",
    texte: "Chaque « dass » ouvre une subordonnée. Dans cet enchaînement, le verbe de la première subordonnée vient avant la virgule qui introduit la seconde. Le verbe de la seconde vient à la fin.",
    exemple: "Ich glaube, dass er weiß, dass du kommst.",
  },
  relative: {
    titre: "Relative",
    texte: "Le pronom relatif reprend le genre et le nombre du nom. Dans la relative, le verbe conjugué se place à la fin.",
    exemple: "Das ist der Mann, mit dem ich spreche.",
  },
  questionIndirecte: {
    titre: "Question indirecte",
    texte: "Le mot interrogatif ouvre la question indirecte, avec sa préposition s’il en a une. Le verbe conjugué se place à la fin.",
    exemple: "Ich weiß, mit wem du sprichst.",
  },
};

function dtPreverbeDetache(proposition) {
  const mots = proposition.toLowerCase().match(/\p{L}+/gu) ?? [];
  const preverbe = mots.pop();
  if (!Object.hasOwn(dtFormesSeparables, preverbe)) return "";
  const formes = dtFormesSeparables[preverbe].split(/[ |]/u);
  return mots.some(mot => formes.includes(mot)) ? preverbe : "";
}

export function dtVerbeSeparable(texte = "") {
  if (/\((?:trennbar|séparable)\)/iu.test(texte)) return true;
  const mots = new Set(texte.toLowerCase().match(/\p{L}+/gu));
  return texte.split(/[,;.!?\n]/).some(dtPreverbeDetache) ||
    Object.entries(dtFormesSeparables).some(([preverbe, formes]) =>
      formes.split(/[ |]/u).some(forme => mots.has(preverbe + forme) || mots.has(preverbe + "zu" + forme)));
}

function dtErreursDePreverbe(attendu, saisi) {
  const motsDe = texte => texte.toLowerCase().match(/\p{L}+/gu) ?? [];
  const attendus = motsDe(attendu);
  const saisis = motsDe(saisi);
  const erreurs = [];
  for (const [prefixe, groupes] of Object.entries(dtFormesSeparables)) {
    for (const groupe of groupes.split("|")) {
      const formes = groupe.split(" ");
      const estSoude = mot => mot.startsWith(prefixe) &&
        (formes.includes(mot.slice(prefixe.length)) || mot === prefixe + "zu" + formes[0]);
      const estDetache = mots => mots.at(-1) === prefixe && mots.some(mot => formes.includes(mot));
      const detache = estDetache(attendus);
      const soude = attendus.some(estSoude);
      if ((!detache && !soude) || (detache && estDetache(saisis)) || (soude && saisis.some(estSoude))) continue;
      if (saisis.some(estSoude) || saisis.some(mot => formes.includes(mot))) erreurs.push({ prefixe, verbe: prefixe + formes[0] });
    }
  }
  return erreurs;
}

function dtReglePhraseSimple(phrase) {
  if (dtPreverbeDetache(phrase)) return "principaleSeparable";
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

const dtTextePlaceDesVerbes = `
  <p>Dans une phrase déclarative, <strong>le verbe conjugué occupe la deuxième position</strong>.
  Un groupe de plusieurs mots peut occuper la première position. Dans ce cas, le sujet vient après le verbe.
  <em lang="de">Heute <mark class="dt-verbe-conjugue"><u>lerne</u></mark> ich.</em></p>
  <h4>Deux verbes avec un infinitif ou un participe passé</h4>
  <p>L’infinitif et le participe passé se placent <strong>à la fin</strong>.</p>
  <p lang="de"><em>Ich <mark class="dt-verbe-conjugue"><u>will</u></mark> heute Nachmittag <mark class="dt-verbe-infinitif"><u>schwimmen</u></mark>.</em><br>
  <em>Ich <mark class="dt-verbe-conjugue"><u>bin</u></mark> gestern <mark class="dt-verbe-participe"><u>geschwommen</u></mark>.</em></p>
  <h4>La subordonnée (dass, wenn, weil, ob…)</h4>
  <p>Dans la subordonnée, <strong>le verbe conjugué se place à la fin</strong>.
  Un <strong><u>infinitif</u></strong> ou un <strong><u>participe passé</u></strong> se place juste avant le verbe conjugué.</p>
  <p lang="de"><em>Ich <mark class="dt-verbe-conjugue"><u>weiß</u></mark>, dass du <mark class="dt-verbe-infinitif"><u>kommen</u></mark> <mark class="dt-verbe-conjugue"><u>kannst</u></mark>.</em><br>
  <em>Ich <mark class="dt-verbe-conjugue"><u>weiß</u></mark>, dass du <mark class="dt-verbe-participe"><u>gekommen</u></mark> <mark class="dt-verbe-conjugue"><u>bist</u></mark>.</em></p>`;

const dtTextePreverbesSeparables = `
  <p>Dans la principale, quand ce verbe est conjugué, <strong>le préverbe se place à la fin</strong>.</p>
  <p lang="de"><em>Er <mark class="dt-verbe-conjugue"><u>steht</u></mark> heute früh <mark class="dt-verbe-preverbe">auf</mark>.</em></p>
  <p>Dans la subordonnée, à l’infinitif et au participe passé, le préverbe reste attaché au verbe.</p>
  <p lang="de"><em>Ich <mark class="dt-verbe-conjugue">weiß</mark>, dass ich früh <mark class="dt-verbe-conjugue"><u>aufstehe</u></mark>.</em><br>
  <em>Ich <mark class="dt-verbe-conjugue">muss</mark> <mark class="dt-verbe-infinitif">aufstehen</mark>.</em><br>
  <em>Sie <mark class="dt-verbe-conjugue">ist</mark> <mark class="dt-verbe-participe"><u>auf<strong>ge</strong>standen</u></mark>.</em></p>`;

const dtMarqueInchangee = '<td><span role="img" aria-label="Même article que dans l’en-tête">↑</span></td>';
const dtTableauMarquesDeterminants = `<table class="dt-tableau-marques">
  <thead>
    <tr><th scope="col" rowspan="2">Cas</th><th scope="colgroup" colspan="3">Singulier</th><th scope="col" rowspan="2">Pluriel<br><span lang="de">die</span></th></tr>
    <tr><th scope="col">Masc.<br><span lang="de">der</span></th><th scope="col">Neutre<br><span lang="de">das</span></th><th scope="col">Fém.<br><span lang="de">die</span></th></tr>
  </thead>
  <tbody>
    <tr><th scope="row">Nominatif</th>${dtMarqueInchangee.repeat(4)}</tr>
    <tr><th scope="row">Accusatif</th><td data-marque="n">n</td>${dtMarqueInchangee.repeat(3)}</tr>
    <tr><th scope="row">Datif</th><td data-marque="m">m</td><td data-marque="m">m</td><td data-marque="r">r</td><td data-marque="n">n</td></tr>
    <tr><th scope="row">Génitif</th><td data-marque="s">s</td><td data-marque="s">s</td><td data-marque="r">r</td><td data-marque="r">r</td></tr>
  </tbody></table>`;

function dtBoutonFermerVolet() {
  return '<button class="dt-fermer-volet" type="button" onclick="dtFermerVolet(this)">Fermer</button>';
}

function dtBoutonRappel(id, titre) {
  return `<button type="button" aria-controls="${id}" aria-expanded="false" onclick="dtBasculerRappel(this)">${titre}</button>`;
}

function dtVoletGrammaire(id, titre, contenu) {
  return `<div id="${id}" class="dt-aide-phrase dt-volet-grammaire" hidden>
      <div class="dt-entete-volet"><h3>${titre}</h3>${dtBoutonFermerVolet()}</div>
      ${contenu}
    </div>`;
}

function dtRappelDeRegle(regles, verbeSeparable) {
  const subordonnees = ["connecteurs", "modal", "participe"];
  const rendre = cles => cles.map(cle => {
    const { titre, texte, exemple } = dtReglesVerbes[cle];
    const explication = esc(texte)
      .replace(/(le verbe conjugué (?:occupe la (?:deuxième|toute dernière) position|se place à la fin))/gi, "<strong>$1</strong>")
      .replace(/(infinitif|participe passé)/gi, "<u>$1</u>");
    const autresRoles = new Map();
    for (const proposition of exemple.matchAll(/[^,;.!?()]+/gu)) {
      const preverbe = dtPreverbeDetache(proposition[0]);
      if (preverbe) autresRoles.set(proposition.index + proposition[0].toLowerCase().lastIndexOf(preverbe), "preverbe");
    }
    if (cle === "relative") {
      const relatif = exemple.match(/,\s*(?:(?:mit|von|bei|für|über|ohne|in|an|auf)\s+)?(\p{L}+)/u);
      if (relatif) autresRoles.set(relatif.index + relatif[0].length - relatif[1].length, "relatif");
    }
    return `<p><strong>${esc(titre)}</strong><br>${explication} <em lang="de">${dtAfficherVerbes(exemple, true, autresRoles, cle !== "relative")}</em></p>`;
  }).join("");
  const specifiques = new Set(regles.filter(cle => !subordonnees.includes(cle) && cle !== "principaleSeparable"));
  if (verbeSeparable) specifiques.add("subordonneeSeparable");
  return `
    ${verbeSeparable ? '<p class="dt-signalement-preverbe">Verbe à préverbe séparable</p>' : ""}
    <button id="dtBoutonRappelRegle" type="button" aria-controls="dtRappelRegle" aria-expanded="false" onclick="dtBasculerRappel(this)">Rappel place des verbes</button>
    <div id="dtRappelRegle" class="dt-aide-phrase dt-volet-grammaire" hidden>
      ${rendre([...specifiques])}
      <h3>Place du verbe dans la subordonnée</h3>
      ${rendre(subordonnees)}
    </div>`;
}

const dtRappelRelatives = `<details id="dtRegleRelative" class="dt-aide-phrase dt-volet-grammaire">
  <summary><strong><u>Règle des relatives</u></strong></summary>
  ${dtBoutonFermerVolet()}
  <p>Le pronom relatif reprend le genre et le nombre du nom. Il ressemble souvent à l’article défini. <strong>Le verbe conjugué se place à la fin</strong> de la relative.</p>
  <p><strong>QUI = sujet → nominatif</strong><br><span lang="de">die Frau, <mark class="dt-verbe-relatif">die</mark> Anna <u>heißt</u> ·
  der Mann, <mark class="dt-verbe-relatif">der</mark> Paul <u>heißt</u> ·
  das Baby, <mark class="dt-verbe-relatif">das</mark> klein <u>ist</u> ·
  die Leute, <mark class="dt-verbe-relatif">die</mark> im Restaurant <u>essen</u></span></p>
  <p><strong>QUE = COD → accusatif</strong><br><span lang="de">die Frau, <mark class="dt-verbe-relatif">die</mark> ich <u>sehe</u> ·
  der Mann, <mark class="dt-verbe-relatif">den</mark> ich <u>sehe</u></span></p>
  <p><strong>Avec une préposition</strong><br><span lang="de">Das <u>ist</u> die Frau,
  <b>mit <mark class="dt-verbe-relatif">der</mark></b> ich <u>spreche</u>.</span> (mit + datif)</p>
  <p><strong>Avec was, wo ou d’autres mots interrogatifs</strong><br><span lang="de">Das <u>ist</u> das,
  <mark class="dt-verbe-relatif">was</mark> ich <u>sage</u>. ·
  der Ort, <mark class="dt-verbe-relatif">wo</mark> ich <u>wohne</u></span></p>
</details>`;

function dtFermerAutresRegles(regle) {
  const conteneur = regle.closest("#panel") ?? document;
  for (const autre of conteneur.querySelectorAll(".dt-volet-grammaire, .dt-aide-marques")) {
    if (autre === regle) continue;
    if (autre.tagName === "DETAILS") autre.open = false;
    else if (!autre.hidden) {
      autre.hidden = true;
      conteneur.querySelector(`button[aria-controls="${autre.id}"]`)?.setAttribute("aria-expanded", "false");
    }
  }
}

function dtBasculerRappel(bouton) {
  const rappel = $(bouton.getAttribute("aria-controls"));
  if (rappel.hidden) dtFermerAutresRegles(rappel);
  rappel.hidden = !rappel.hidden;
  bouton.setAttribute("aria-expanded", String(!rappel.hidden));
}

function dtFermerVolet(bouton) {
  const volet = bouton.closest(".dt-aide-phrase");
  if (volet.tagName === "DETAILS") {
    volet.open = false;
    volet.querySelector("summary").focus({ preventScroll: true });
    return;
  }
  volet.querySelector(".dt-aide-marques[open]")?.removeAttribute("open");
  volet.hidden = true;
  const ouverture = document.querySelector(`button[aria-controls="${volet.id}"]`);
  ouverture?.setAttribute("aria-expanded", "false");
  ouverture?.focus({ preventScroll: true });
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
  if (["die verantwortung", "verantwortung", "verantwortlich für"].includes(canonique)) canonique = "verantwortlich sein für";
  if (canonique === "stolz sein auf") canonique = "stolz auf";
  if (canonique === "zufrieden sein mit") canonique = "zufrieden mit";
  const eligibilite = expression.split(/\s+/).length > 2 ||
    Object.hasOwn(dtVerbesAvecCas, canonique) || Object.hasOwn(dtPhrasesCourtes, canonique);
  return { expression, canonique, cas, eligibilite };
}

function dtIntroduireParQue(proposition) {
  return /^[aeiouyàâäéèêëîïôöùûüœ]/i.test(proposition) ? "qu’" + proposition : "que " + proposition;
}

function dtSituationsPourListe(mots) {
  const vocabulaire = new Set(mots.map(([allemand]) => sansIndicationsPluriel(allemand).toLowerCase().trim()));
  const situations = dtSituationsPhrases.filter(situation => situation.mots.some(mot => vocabulaire.has(mot.toLowerCase())));
  return situations.length ? situations : dtSituationsPhrases;
}

export function dtPhrasePourEntree(mots, index, situations) {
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
  if (dtInfinitifsCourants.has(dernierMot) && dtMotsDePhrase(expression).length <= 5 &&
      !/\b(?:jm|jn|etw|etwas)\b|[+()\/]/i.test(canonique) &&
      /^(?:se\s+|s['’])?\p{L}+(?:er|ir|re)\b/iu.test(francais)) {
    const variantes = [`${dtMajusculeInitiale(expression)} kann man`];
    const complement = expression.slice(0, -dernierMot.length).trimEnd();
    const premierGroupe = complement.match(/^(?:heute Morgen|heute Abend|morgen früh|zu Hause|im Park|in der Schule|heute|morgen|hier|dort|jetzt|später)(?=\s|$)/u)?.[0];
    if (premierGroupe) {
      variantes.push(`${dtMajusculeInitiale(premierGroupe)} kann man ${expression.slice(premierGroupe.length).trimStart()}`);
    } else if (/^(?:(?:der|die|das|den|dem|ein|eine|einen|einem) (?:\p{Ll}+ )?)?\p{Lu}\p{L}*$/u.test(complement)) {
      variantes.push(`${dtMajusculeInitiale(complement)} kann man ${dernierMot}`);
    }
    return { phrase: "Man kann " + expression, francais: "On peut " + dtMinusculeInitiale(francais), variantes,
      regle: "principaleModal", aide: aideCas };
  }
  const contextes = situations ?? dtSituationsPourListe(mots);
  const [phrase, traduction, ...variantes] = contextes[index % contextes.length].simple;
  return { phrase, francais: traduction, modeleDeBase: true, ...(variantes.length ? { variantes } : {}) };
}

export function dtSubordonneePourEntree(mots, question, type, rang, situations) {
  const { canonique } = dtAnalyserLocution(mots[question.index][0]);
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
      ["Das ist der Mann, der dem Kind hilft", "C’est l’homme qui aide l’enfant", "nominatif", "den", "jm helfen"],
      ["Das ist der Film, den ich mag", "C’est le film que j’aime", "accusatif", "der"],
      ["Das ist Tom, mit dem ich spiele", "C’est Tom, avec qui je joue", "datif", "den"],
      ["Ich weiß, wer im Auto sitzt", "Je sais qui est dans la voiture", "nominatif", "wen", null, "Wer im Auto sitzt, weiß ich"],
      ["Ich weiß, wen du siehst", "Je sais qui tu vois", "accusatif", "wer", null, "Wen du siehst, weiß ich"],
      ["Ich weiß, mit wem du spielst", "Je sais avec qui tu joues", "datif", "wen", null, "Mit wem du spielst, weiß ich"],
    ];
    const position = rang % exemples.length;
    const [phrase, traduction, cas, intrus, cible, variante] = exemples[position];
    const aide = cas === "datif" ? "« Mit » est suivi du datif." : `Le pronom est au ${cas}.`;
    return {
      ...resultat(phrase, traduction, aide, intrus),
      regle: position < 3 ? "relative" : "questionIndirecte",
      modeleDeBase: canonique !== cible,
      ...(variante ? { variantes: [variante] } : {}),
    };
  }
  if (type === "modal") {
    return {
      ...avecSavoir(`du ${question.infinitif ?? "den Bus nehmen"} kannst`,
        `Je sais que tu peux ${question.infinitifFrancais ?? "prendre le bus"}`, "", "kann"),
      modeleDeBase: !question.infinitif,
    };
  }
  if (type === "participe") {
    return {
      ...avecSavoir(`du ${question.participe ?? "den Bus genommen"} hast`,
        `Je sais que tu as ${question.participeFrancais ?? "pris le bus"}`, "", "hat"),
      modeleDeBase: !question.participe,
    };
  }
  if (type === "modalParticipe") {
    return {
      ...avecSavoir("das Auto repariert werden muss", "Je sais que la voiture doit être réparée", "", "müssen"),
      modeleDeBase: true,
    };
  }

  const clause = question.phrase.match(/^(Ich|Du|Er|Sie|Es|Wir|Ihr|Man|Das) (\p{L}+) ([^,;:!?.]+)\.?$/u);
  let noyau = question.subordonnee;
  if (!noyau && clause && !question.modeleDeBase && dtMotsDePhrase(question.phrase).length <= 6) {
    const [, sujet, verbe, reste] = clause;
    const preverbe = dtPreverbeDetache(question.phrase);
    const complement = preverbe ? reste.slice(0, -preverbe.length).trimEnd() : reste;
    noyau = [sujet.toLowerCase(), complement, preverbe + verbe].filter(Boolean).join(" ");
  }
  const traductionNoyau = noyau ? dtMinusculeInitiale(question.francais) : "le bus arrive";
  const que = dtIntroduireParQue(traductionNoyau);
  if (type === "chaine") {
    const propos = `er weiß, dass ${noyau ?? "der Bus kommt"}`;
    return {
      ...resultat(`Tom sagt, dass ${propos}`, `Tom dit qu’il sait ${que}`),
      variantes: [`Dass ${propos}, sagt Tom`],
      modeleDeBase: !noyau,
    };
  }

  const connecteur = rang % 3;
  const contexte = Object.hasOwn(dtContextesConnecteurs, canonique) ? dtContextesConnecteurs[canonique][connecteur] : null;
  if (connecteur === 2 && !contexte && noyau) {
    const regleSimple = question.regle ?? dtReglePhraseSimple(question.phrase);
    const regles = { principaleSeparable: "subordonneeSeparable", principaleModal: "modal", principaleParticipe: "participe" };
    return { ...avecSavoir(noyau, `Je sais ${que}`), regle: regles[regleSimple] ?? "connecteurs" };
  }
  const contextes = situations ?? dtSituationsPourListe(mots);
  const [phrase, traduction, ...variantes] = contexte ?? contextes[rang % contextes.length].connecteurs[connecteur];
  return {
    ...resultat(phrase, traduction),
    regle: connecteur === 0 ? "subordonneeEnTete" : "connecteurs",
    variantes,
    modeleDeBase: !contexte,
  };
}

export function dtLimiterCitations(questions) {
  let citationGardee = false;
  return questions.filter(({ phrase }) => {
    if (!/\b(?:Wort|Ausdruck)\s+„/u.test(phrase)) return true;
    if (citationGardee) return false;
    citationGardee = true;
    return true;
  });
}

function dtFormerPhrases() {
  const indices = ids();
  if (!indices.length) return;
  const choixSubordonnes = [
    ["connecteurs", "weil / dass / wenn"],
    ["modal", "weil / dass / wenn + infinitif"],
    ["chaine", "Les subordonnées qui s’enchaînent"],
    ["relatives", "Les relatives"],
  ];
  const bouton = (temps, exercice, titre) =>
    `<button type="button" data-temps="${temps}" data-exercice="${exercice}">${esc(titre)}</button>`;
  const boutonsTemps = (exercice, libelle) => `<div class="dt-groupe-temps">
    <h3>${libelle}</h3><div class="dt-grille-temps" data-choix="${exercice}" aria-label="${libelle}">${dtTempsPhrases.map(([cle, titre]) =>
      exercice === "infinitif" && cle === "passe" ? '<span aria-hidden="true"></span>' :
        `<button type="button" data-temps="${cle}" data-exercice="${exercice}" aria-label="${libelle} : ${titre}">${titre}</button>`).join("")}</div>
  </div>`;
  panel.innerHTML = `
    <div id="dtMenuPhrases">
      <h2>Former des phrases</h2>
      <div class="dt-choix-phrases">
      <div class="dt-fonds-temps" aria-hidden="true"><span></span><span></span><span></span></div>
      <div class="dt-grille-temps dt-titres-temps">
        ${dtTempsPhrases.map(([, titre]) => `<h3>${esc(titre)}</h3>`).join("")}
      </div>
      ${boutonsTemps("simple", "Phrases simples")}
      ${boutonsTemps("infinitif", "Phrases avec infinitif")}
      <h3 class="dt-titre-subordonnees">Subordonnées</h3>
      <button id="dtOuvrirSubordonnees" type="button" aria-controls="dtChoixSubordonnees" aria-expanded="false">Les subordonnées</button>
      <div id="dtChoixSubordonnees" class="dt-grille-temps" hidden>
        ${dtTempsPhrases.map(([cle, titre]) => `<section class="dt-colonne-temps" data-colonne="${cle}" aria-label="${titre}">
          <h3>${titre}</h3>
          ${choixSubordonnes.map(([type, libelle]) => type === "modal" && cle === "passe"
            ? '<span class="dt-emplacement-temps" aria-hidden="true"></span>' : bouton(cle, type, libelle)).join("")}
        </section>`).join("")}
      </div>
      </div>
      <p id="dtStatutPhrases" role="status"></p>
    </div>`;
  $("dtOuvrirSubordonnees").onclick = evenement => {
    const grille = $("dtChoixSubordonnees");
    grille.hidden = !grille.hidden;
    evenement.currentTarget.setAttribute("aria-expanded", String(!grille.hidden));
  };
  const boutons = [...panel.querySelectorAll("button[data-exercice]")];
  const statut = $("dtStatutPhrases");
  boutons.forEach(boutonChoix => {
    boutonChoix.onclick = async () => {
      const { temps, exercice } = boutonChoix.dataset;
      boutons.forEach(b => { b.disabled = true; });
      let vocabulaire = [];
      let niveau = "";
      let thematique = false;
      try {
        if (typeof dtApi === "function") {
          statut.textContent = "Chargement du vocabulaire de ta classe…";
          const resultat = await dtApi("dtVocabulairePhrases", { session: $("sessionToken").value, liste: dtIdListePhrases });
          if (!resultat.ok) throw Error(resultat.message);
          if (resultat.listeExclue) {
            statut.textContent = "Choisis une autre liste pour former des phrases.";
            return;
          }
          vocabulaire = resultat.mots;
          niveau = resultat.niveau;
          thematique = resultat.thematique;
        }
      } catch (erreur) {
        statut.textContent = erreur.message || "Le vocabulaire est momentanément indisponible. Réessaie.";
        return;
      } finally {
        boutons.forEach(b => { b.disabled = false; });
      }
      if (!statut.isConnected) return;
      const motsDisponibles = new Set([...vocabulaire, ...data].map(([mot]) => dtCleMotPhrase(mot)));
      const indicesExercice = niveau ? indices.filter(index => {
        const { canonique } = dtAnalyserLocution(data[index][0]);
        return !/^(?:jm|jdm\.?|jemandem)\s/iu.test(canonique) &&
          !dtConstructionsPhrases.some(([terme, cas, formes]) =>
            cas.includes("COI") && (terme === canonique || formes.split(" ").includes(canonique)));
      }) : indices;
      if (!indicesExercice.length) {
        statut.textContent = "Cette partie ne contient que des entrées avec un COI. Choisis une autre partie pour former des phrases.";
        return;
      }
      const minimum = exercice === "connecteurs" || exercice === "modal" ? 3 : 1;
      const longueur = Math.max(minimum, indicesExercice.length);
      const themen = thematique ? dtContexteThemen(data, indicesExercice) : null;
      const questions = Array.from({ length: longueur }, (_, rang) => {
        const index = indicesExercice[rang % indicesExercice.length];
        const cle = dtAnalyserLocution(data[index][0]).canonique;
        const simple = exercice === "simple" && (Object.hasOwn(dtVerbesAvecCas, cle) || !niveau && Object.hasOwn(dtPhrasesCourtes, cle));
        const contexte = !niveau && exercice === "connecteurs" && Object.hasOwn(dtContextesConnecteurs, cle) && dtContextesConnecteurs[cle][rang % 3];
        let modele = null;
        if (temps === "present" && simple) {
          modele = dtPhrasePourEntree(data, index);
        } else if (temps === "present" && contexte) {
          const [phrase, francais, ...variantes] = contexte;
          modele = { phrase, francais, variantes, regle: /^wenn|^weil/i.test(phrase) ? ["subordonneeEnTete", "connecteurs"] : "connecteurs" };
        }
        return dtNouvellePhrase(data, index, temps, exercice, rang, motsDisponibles, modele, niveau, themen);
      });
      const items = [...new Map(questions.map(question => [question.phrase, question])).values()];
      const jeu = gameStart("Former des phrases", dtLimiterCitations(shuffle(items)));
      if (jeu) {
        jeu.relatives = exercice === "relatives";
        jeu.vocabulaire = vocabulaire;
        dtTourPhrase(jeu);
      }
    };
  });
}

function dtRevenirAuxPhrases() {
  if (activity && !activity.finished) report(false, true);
  dtFormerPhrases();
  window.scrollTo(0, 0);
  panel.querySelector("#dtMenuPhrases button")?.focus({ preventScroll: true });
}

export function dtMotsDePhrase(phrase) {
  return phrase.trim().replace(/[.!?]$/, "").match(/[^\s,]+|,/g) ?? [];
}

export function dtMotsPourFormer(phrase) {
  const mots = phrase.match(/[\p{L}\p{M}\d]+(?:[-’'][\p{L}\p{M}\d]+)*/gu) ?? [];
  return [...new Set(mots)].sort((a, b) => a.localeCompare(b, "de"));
}

function dtCasDuDeterminant(mot) {
  if (/^(?:dem|der|einem|einer|diesem|mir|dir|ihm|ihnen|wem)$/i.test(mot)) return "datif";
  if (/^(?:das|die|einen|ihn|mich|dich|wen)$/i.test(mot)) return "accusatif";
  if (/^(?:des|eines)$/i.test(mot)) return "génitif";
  return "";
}

export function dtConstructionsPourPhrase(phrase, source = "") {
  const locutions = new RegExp(String.raw`(?<!\p{L})(?:${Object.keys(dtExpressionsFigeesDeLieu).join("|")})(?!\p{L})`, "giu");
  phrase = dtTexteHorsCitation(phrase).replace(locutions, " ");
  const indications = new Map();
  const { expression, cas } = dtAnalyserLocution(source);
  if (cas && !/^im\s+gegensatz\s+zu\b/iu.test(expression) && phrase.toLowerCase().includes(expression.toLowerCase())) {
    indications.set(expression, cas);
  }

  for (const proposition of phrase.split(/[,;.!?]/)) {
    const mots = proposition.match(/\p{L}+/gu) ?? [];
    const minuscules = mots.map(mot => mot.toLowerCase());
    const contractions = minuscules.map(mot => Object.hasOwn(dtPrepositionsContractees, mot) ? dtPrepositionsContractees[mot] : "");
    const preverbe = dtPreverbeDetache(proposition);
    const prepositionsExpliquees = new Set();
    for (const [construction, cas, formes, preposition, particule] of dtConstructionsPhrases) {
      if (preposition && !minuscules.some((mot, index) => {
        const contraction = contractions[index];
        if (mot !== preposition && !contraction.startsWith(preposition + " ")) return false;
        const casObserve = dtCasDuDeterminant(contraction ? contraction.split(" ")[1] : minuscules[index + 1]);
        return !casObserve || casObserve === cas;
      })) continue;
      const formesDuVerbe = formes.split(" ");
      if (minuscules.some(mot => formesDuVerbe.includes(mot) ||
          (particule && particule === preverbe && formesDuVerbe.includes(particule + mot)))) {
        indications.set(construction, cas);
        if (preposition) prepositionsExpliquees.add(preposition);
      }
    }

    for (const [index, mot] of minuscules.entries()) {
      const suivant = mots[index + 1] ?? "";
      const contientNom = /^\p{Lu}/u.test(suivant) || /^\p{Lu}/u.test(mots[index + 2] ?? "");
      const contraction = contractions[index];
      if (contraction) {
        if (mot === "im" && minuscules[index + 1] === "gegensatz" && minuscules[index + 2] === "zu") continue;
        if (contientNom) indications.set(`${mot} (${contraction})`, dtCasDuDeterminant(contraction.split(" ")[1]));
        continue;
      }
      if (prepositionsExpliquees.has(mot) || (preverbe === mot && index === mots.length - 1)) continue;
      const groupeNominal = /^(?:der|die|das|dem|den|des|ein(?:e|en|em|er|es)?|kein(?:e|en|em|er|es)?|dies(?:e|en|em|er|es)|(?:mein|dein|sein|ihr|unser|euer)(?:e|en|em|er|es)?|mir|dir|mich|dich|ihm|ihn|ihnen|uns|euch|wem|wen)$/i;
      if (!groupeNominal.test(suivant) && !contientNom) continue;
      const cas = Object.entries(dtCasPrepositions).find(([, prepositions]) => prepositions.split(" ").includes(mot))?.[0];
      if (cas) {
        const determine = cas === "accusatif ou datif selon le sens" ? dtCasDuDeterminant(suivant) : "";
        indications.set(mot, determine || cas);
      }
    }
  }
  return [...indications];
}

export function dtIndicationsCas(construction, cas) {
  if (construction === "im Gegensatz zu") return [["", "zu", "Datif"]];
  const destinataires = {
    dire: ["Dire à qui ?", "Dire quoi ?"],
    donner: ["Donner à qui ?", "Donner quoi ?"],
    souhaiter: ["Souhaiter à qui ?", "Souhaiter quoi ?"],
  };
  const nom = { sagen: "dire", geben: "donner", wünschen: "souhaiter" }[construction];
  if (nom && cas.includes("COI") && cas.includes("COD")) {
    const [destinataire, objet] = destinataires[nom];
    return [[destinataire, "COI", "Datif"], [objet, "COD", "Accusatif"]];
  }
  const casPrincipal = dtMajusculeInitiale(cas.replace(/\s*\([^)]*\)$/u, ""));
  const role = cas.includes("COI") ? "COI" : cas.includes("COD") ? "COD" : "";
  const preposition = dtConstructionsPhrases.find(([terme]) => terme === construction)?.[3];
  const question = Object.hasOwn(dtQuestionsDeCas, construction) ? dtQuestionsDeCas[construction] : "";
  return [[question, role || preposition || "", casPrincipal]];
}

export function dtNomsAuCas(phrase, lexique, construction, cas) {
  if (!["Datif", "Accusatif", "Génitif"].includes(cas)) return [];
  phrase = dtTexteHorsCitation(phrase);
  const noms = new Map(lexique.flatMap(([terme]) => {
    const nom = terme.match(/^(der|die|das) (\p{Lu}[\p{L}\p{M}-]*)$/u);
    return nom ? [[nom[2], [terme, nom[1]]]] : [];
  }));
  const prepositions = Object.values(dtCasPrepositions).join(" ").split(" ");
  const debut = construction.split(" (")[0];
  const contractionInitiale = Object.hasOwn(dtPrepositionsContractees, debut) ? dtPrepositionsContractees[debut] : "";
  const preposition = dtConstructionsPhrases.find(([terme]) => terme === construction)?.[3] ||
    contractionInitiale.split(" ")[0] || (prepositions.includes(debut) ? debut : "");
  const complements = new Set();
  const determinant = /^(?:der|die|das|dem|den|des|(?:ein|kein|mein|dein|sein|ihr|unser|euer|dies)(?:e|em|en|er|es)?)$/u;
  for (const proposition of phrase.split(/[,;.!?]/)) {
    if (!dtConstructionsPourPhrase(proposition).some(([terme]) => terme === construction)) continue;
    const sujetPronom = /\b(?:ich|du|er|sie|es|wir|ihr|man)\b/i.test(proposition);
    for (const mot of proposition.matchAll(/\p{L}[\p{L}\p{M}-]*/gu)) {
      const nom = mot[0];
      if (!noms.has(nom)) continue;
      const [lemme, article] = noms.get(nom);
      const motsAvant = proposition.slice(0, mot.index).toLowerCase().trimEnd().split(/\s+/u);
      const dernier = motsAvant.at(-1);
      const indice = !determinant.test(dernier) && !Object.hasOwn(dtPrepositionsContractees, dernier) &&
        /^(?:\p{Ll}+)(?:e|em|en|er|es)$/u.test(dernier) ? -2 : -1;
      const forme = motsAvant.at(indice) ?? "";
      const precedent = motsAvant.at(indice - 1);
      const contraction = Object.hasOwn(dtPrepositionsContractees, forme) ? dtPrepositionsContractees[forme] : "";
      if (!contraction && !determinant.test(forme)) continue;
      const motAvant = contraction ? contraction.split(" ")[0] : precedent;
      if (preposition) {
        if (motAvant === preposition) complements.add(lemme);
        continue;
      }
      if (cas === "Génitif" || contraction || prepositions.includes(precedent)) continue;
      if (cas === "Datif") {
        if (/^(?:dem|\p{Ll}+em)$/u.test(forme) ||
            (article === "die" && /^(?:der|(?:ein|kein|mein|dein|sein|ihr|unser|euer|dies)er)$/u.test(forme))) {
          complements.add(lemme);
        }
      } else if (article === "der" ? /^(?:den|(?:ein|kein|mein|dein|sein|ihr|unser|euer|dies)en)$/u.test(forme)
        : sujetPronom && (forme === article || /^(?:(?:kein|mein|dein|sein|ihr|unser|euer|dies)(?:e|es)|ein(?:e)?)$/u.test(forme))) {
        complements.add(lemme);
      }
    }
  }
  return [...complements];
}

export function dtConseilsCas(constructions) {
  const conseils = [];
  const prepositions = Object.values(dtCasPrepositions).join(" ").split(" ");
  const conseilsPreposition = new Set();
  for (const [construction, indication, casCible] of constructions) {
    const terme = construction.split(" (")[0];
    const preposition = dtConstructionsPhrases.find(([cle]) => cle === construction)?.[3] ||
      (Object.hasOwn(dtPrepositionsContractees, terme) ? dtPrepositionsContractees[terme].split(" ")[0] : terme);
    if (!prepositions.includes(preposition)) continue;
    const cas = (casCible ?? dtIndicationsCas(construction, indication)[0][2]).toLowerCase();
    const intro = dtCasPrepositions["accusatif ou datif selon le sens"].split(" ").includes(preposition)
      ? "Attention, ici la préposition" : "Attention, la préposition";
    const article = cas.startsWith("accusatif") ? "l’" : "le ";
    conseilsPreposition.add(`${intro} « ${preposition} » demande ${article}${cas}.`);
  }
  conseils.push(...conseilsPreposition);
  if (constructions.some(([, cas]) => cas.includes("COD"))) conseils.push("Attention COD (Acc) !");
  if (constructions.some(([, cas]) => cas.includes("COI"))) conseils.push("Attention COI (Dat) !");
  return conseils;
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
      texte = texte.replace(/[,;:.!?]/g, " ");
    } else {
      texte = texte.replace(/[.!?]$/, "").replace(/\s*,\s*/g, ", ");
    }
    return texte.replace(/["„“»«]/g, "").replace(/\s+/g, " ").trim();
  };
  const saisie = mode === "dire" ? normaliser(reponse).replace(/[ßẞ]/g, "ss") : normaliser(reponse);
  return solutions.some(solution => reponseSelonCasse(saisie, normaliser(solution),
    mode === "ecrire" ? "exacte" : "indifferente", true));
}

export function dtVirguleApresGroupeInitial(reponse, solutions, sujet = "") {
  const premierGroupe = texte => texte.match(/^\s*((?:„[^“]*“|"[^"]*"|[^,„"])+),\s*\S/u)?.[1]?.trim();
  const groupe = premierGroupe(reponse);
  if (!groupe) return false;
  const cle = groupe.toLowerCase().replace(/\s+/gu, " ");
  if (solutions.some(solution => premierGroupe(solution)?.toLowerCase().replace(/\s+/gu, " ") === cle)) return false;
  if (/^(?:wenn|weil|dass|als|ob|obwohl|bevor|nachdem|sobald|während|seitdem|bis|falls|damit|indem|solange|soweit|wer|wen|was|wo|wie|warum|weshalb)\b/iu.test(cle)) return false;
  if (cle === sujet.toLowerCase() || /^(?:ich|du|er|sie|es|wir|ihr|man|ja|nein)$/.test(cle)) return false;
  return ![...dtRepererVerbes(groupe).values()].includes("conjugue");
}

function dtAlignerMots(attendus, saisis, egaux) {
  const couts = [Array.from({ length: saisis.length + 1 }, (_, j) => j)];
  for (const [i, mot] of attendus.entries()) {
    const ligne = [i + 1];
    const precedente = couts[i];
    for (const [j, candidat] of saisis.entries()) {
      ligne.push(Math.min(precedente[j] + Number(!egaux(mot, candidat)), precedente[j + 1] + 1, ligne[j] + 1));
    }
    couts.push(ligne);
  }
  let i = attendus.length;
  let j = saisis.length;
  const distance = couts[i][j];
  const positions = Array(i).fill(-1);
  while (i && j) {
    if (couts[i][j] === couts[i - 1][j - 1] + Number(!egaux(attendus[i - 1], saisis[j - 1]))) {
      positions[--i] = --j;
    } else if (couts[i][j] === couts[i - 1][j] + 1) {
      i--;
    } else {
      j--;
    }
  }
  return { distance, positions };
}

function dtVirgulesCorrespondantes(attendu, saisi, egaux) {
  if (attendu.virgules.length !== saisi.virgules.length) return false;
  if (saisi.virgules.some((position, i) =>
    position === 0 || position === saisi.mots.length || position === saisi.virgules[i - 1])) return false;
  const restantes = [...saisi.virgules];
  const alignees = attendu.virgules.every(i => {
    const avant = attendu.positions[i - 1] ?? -1;
    const apres = attendu.positions[i] ?? -1;
    const place = restantes.findIndex(j => j === apres || (avant >= 0 && j === avant + 1));
    if (place < 0) return false;
    restantes.splice(place, 1);
    return true;
  });
  if (alignees) return true;

  // Les mots d’une proposition peuvent être réordonnés sans déplacer sa virgule.
  const motsCommuns = (mots, autres) => {
    const disponibles = [...autres];
    for (const mot of mots) {
      const position = disponibles.findIndex(candidat => egaux(mot, candidat));
      if (position >= 0) disponibles.splice(position, 1);
    }
    return autres.length - disponibles.length;
  };
  const limitesAttendues = [0, ...attendu.virgules, attendu.mots.length];
  const limitesSaisies = [0, ...saisi.virgules, saisi.mots.length];
  const communsParProposition = limitesAttendues.slice(1).reduce((total, fin, index) => total + motsCommuns(
    attendu.mots.slice(limitesAttendues[index], fin),
    saisi.mots.slice(limitesSaisies[index], limitesSaisies[index + 1]),
  ), 0);
  return communsParProposition === motsCommuns(attendu.mots, saisi.mots);
}

export function dtErreursDePhrase(reponse, solutions, { mode = "ecrire", sujet = "", lexique = [], source = "", coordination = "", relative } = {}) {
  const analyser = texte => {
    const mots = [];
    const virgules = [];
    for (const [brut] of texte.normalize("NFC").matchAll(/„[^“]*“|“[^”]*”|«[^»]*»|"[^"]*"|\p{L}[\p{L}\p{M}-]*|\d+|,/gu)) {
      if (brut === ",") virgules.push(mots.length);
      else {
        const citation = /^[„“«"]/u.test(brut);
        mots.push({ brut, citation, terme: citation ? brut.slice(1, -1).trim().replace(/\s+/gu, " ") : brut });
      }
    }
    return { texte, mots, virgules };
  };
  const egaux = (attendu, saisi) => reponseSelonCasse(saisi.terme, attendu.terme, "indifferente", true);
  // Les guillemets sont facultatifs. Le libellé cité reste un bloc dans le diagnostic.
  const citations = solutions[0]?.matchAll(/\b(?:Wort|Ausdruck)\s+„([^“]+)“/gu) ?? [];
  let diagnostic = reponse;
  for (const [, citation] of citations) {
    const littéral = citation.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    diagnostic = diagnostic.replace(new RegExp(`(\\b(?:Wort|Ausdruck)\\s+)(${littéral})(?=\\s|[,.!?]|$)`, "iu"), "$1„$2“");
  }
  const saisi = analyser(diagnostic);
  const references = solutions.map(texte => {
    const reference = analyser(texte);
    return { ...reference, ...dtAlignerMots(reference.mots, saisi.mots, egaux) };
  });
  const attendu = references.reduce((proche, candidat) => candidat.distance < proche.distance ? candidat : proche);
  const familleDeCas = terme => {
    if (/^(?:der|die|das|dem|den|des)$/iu.test(terme)) return "article";
    if (/^(?:ihn|ihm|ihnen)$/iu.test(terme)) return "troisième personne";
    if (/^(?:mir|mich)$/iu.test(terme)) return "première personne";
    if (/^(?:dir|dich)$/iu.test(terme)) return "deuxième personne";
    return terme.match(/^(ein|kein|mein|dein|sein|ihr|unser|euer|dies)(?:e|em|en|er|es)?$/iu)?.[1].toLowerCase();
  };
  const rolesDeProposition = mots => {
    const roles = dtRepererVerbes(mots.map(mot => mot.brut).join(" "));
    let position = 0;
    return mots.map(mot => {
      const role = roles.get(position);
      position += mot.brut.length + 1;
      return role;
    });
  };
  const limites = [...new Set([0, ...attendu.virgules, attendu.mots.length])];
  const borneSaisie = i => i === 0 ? 0 : attendu.positions.slice(i).find(j => j >= 0) ?? saisi.mots.length;
  const debutRelative = relative ? attendu.virgules.at(-1) : undefined;
  const indiceRelatif = debutRelative === undefined ? -1 : debutRelative + Number(Boolean(relative.preposition));
  const familleAuxiliaire = terme => {
    if (/^(?:bin|bist|ist|sind|seid|war|warst|waren|wart)$/iu.test(terme)) return "sein";
    if (/^(?:habe|hast|hat|haben|habt|hatte|hattest|hatten|hattet)$/iu.test(terme)) return "haben";
    return "";
  };
  const prepositions = new Set(Object.values(dtCasPrepositions).join(" ").split(" "));
  const preverbesEnErreur = new Set();
  const verbesAuMauvaisTemps = new Set();
  const coquillesVerbes = new Set();
  const participesIncomplets = new Set();
  const conseilsCas = new Set();
  let place = false;
  let pronomRelatif = false;
  let sujetDouble = false;
  let prepositionRelative = false;
  let mauvaisAuxiliaire = false;
  let conjugaison = false;
  let verbeManquant = false;
  let participe = false;
  let participeRemplace = false;
  let infinitif = false;
  let casse = false;
  let orthographe = false;
  for (const [rang, debut] of limites.slice(0, -1).entries()) {
    const fin = limites[rang + 1];
    const debutSaisie = borneSaisie(debut);
    const attendus = attendu.mots.slice(debut, fin);
    const saisis = saisi.mots.slice(debutSaisie, borneSaisie(fin));
    if (!saisis.length) continue;
    const rolesAttendus = rolesDeProposition(attendus);
    const rolesSaisis = rolesDeProposition(saisis);
    const indices = attendus.map((mot, i) => {
      const aligne = attendu.positions[debut + i] - debutSaisie;
      if (saisis[aligne] && egaux(mot, saisis[aligne])) return aligne;
      const identiques = saisis.flatMap((candidat, j) => egaux(mot, candidat) ? [j] : []);
      return identiques.length === 1 ? identiques[0] : -1;
    });
    const proposition = attendus.map(mot => mot.brut).join(" ");
    const propositionSaisie = saisis.map(mot => mot.brut).join(" ");
    const erreursPreverbes = dtErreursDePreverbe(dtTexteHorsCitation(proposition), dtTexteHorsCitation(propositionSaisie));
    for (const { verbe } of erreursPreverbes) preverbesEnErreur.add(verbe);
    const constructions = dtConstructionsPourPhrase(proposition, source);
    const nomsADecliner = new Set();
    const casDesPronoms = new Set();
    let cas = false;
    for (const [i, mot] of attendus.entries()) {
      const role = rolesAttendus[i];
      const positionAlignee = attendu.positions[debut + i];
      const motAligne = saisi.mots[positionAlignee];
      if (mot.citation && motAligne?.citation) {
        for (const { verbe } of dtErreursDePreverbe(mot.terme, motAligne.terme)) preverbesEnErreur.add(verbe);
      }
      if (role) {
        const j = indices[i] >= 0 ? indices[i] : rolesSaisis.indexOf(role);
        const formeSaisie = saisis[j]?.terme;
        const prefixeSeul = indices[i] < 0 && formeSaisie && erreursPreverbes.some(({ prefixe }) => {
          const sansPrefixe = forme => forme.toLowerCase().startsWith(prefixe) ? forme.slice(prefixe.length) : forme;
          return reponseSelonCasse(sansPrefixe(formeSaisie), sansPrefixe(mot.terme), "indifferente", true);
        });
        if (indices[i] < 0 && role === "participe" && !prefixeSeul) {
          const sansGe = mot.terme.replace(/^ge/u, "");
          const candidat = saisis.find(mot => mot.terme === sansGe);
          if (candidat && sansGe !== mot.terme) participesIncomplets.add(candidat.terme);
          else if (j < 0) participe = true;
          else participeRemplace = true;
        }
        if (indices[i] < 0 && role === "infinitif" && !prefixeSeul) infinitif = true;
        if (indices[i] < 0 && role === "conjugue" && j >= 0) {
          const attenduAux = familleAuxiliaire(mot.terme);
          const saisiAux = familleAuxiliaire(formeSaisie);
          if (attenduAux && !saisiAux && dtCoquilleSurForme(formeSaisie, mot.terme)) {
            coquillesVerbes.add(formeSaisie);
          } else if (attenduAux && saisiAux && attenduAux !== saisiAux &&
              rolesAttendus.some((role, indice) => role === "participe" && indices[indice] >= 0)) {
            mauvaisAuxiliaire = true;
          } else if (!prefixeSeul) {
            const verbe = dtVerbeAvecErreurDeTemps(mot.terme, formeSaisie);
            if (verbe) verbesAuMauvaisTemps.add(verbe);
            else conjugaison = true;
          }
        }
        if (role === "conjugue" && j < 0 && positionAlignee < 0) verbeManquant = true;
        if (j >= 0 && !place && !prefixeSeul) {
          place = indices.some((position, k) => k !== i && position >= 0 && position !== j && (k < i) !== (position < j)) ||
            (attendus.length > 2 && i === attendus.length - 1 && j !== saisis.length - 1);
        }
      }
      const equivalent = saisis[indices[i]];
      if (equivalent) {
        const positionCasse = (debut + i === 0) === (debutSaisie + indices[i] === 0);
        if (positionCasse && !reponseSelonCasse(equivalent.terme, mot.terme, "exacte", true)) casse = true;
      }
      if (debut + i === indiceRelatif) {
        if (!motAligne || !egaux(mot, motAligne)) pronomRelatif = true;
        const sujet = /^(?:ich|du|er|sie|es|wir|ihr|man)$/iu;
        if (motAligne && egaux(mot, motAligne) && relative.texte?.includes("nominatif") &&
            sujet.test(saisi.mots[positionAlignee + 1]?.terme) && !sujet.test(attendus[i + 1]?.terme)) {
          sujetDouble = true;
        }
        continue;
      }
      if (debut + i === debutRelative && relative?.preposition) {
        if (!motAligne || !egaux(mot, motAligne)) prepositionRelative = true;
        continue;
      }
      const famille = familleDeCas(mot.terme);
      const indiceNom = famille ? attendus.findIndex((nom, k) =>
        k > i && k <= i + 2 && !nom.citation && /^\p{Lu}/u.test(nom.terme) && indices[k] >= 0) : -1;
      const indiceSaisi = indiceNom >= 0 ? indices[indiceNom] - (indiceNom - i) : positionAlignee - debutSaisie;
      const candidat = saisis[indiceSaisi];
      const determinantAbsent = indiceNom >= 0 && positionAlignee < 0 && (!candidat || !familleDeCas(candidat.terme));
      if (determinantAbsent || (famille && candidat && !egaux(mot, candidat) && familleDeCas(candidat.terme) === famille)) {
        cas = true;
        if (indiceNom >= 0) nomsADecliner.add(attendus[indiceNom].terme);
        else if (famille.endsWith("personne")) {
          const precedent = attendus[i - 1]?.terme.toLowerCase();
          const casAttendu = dtCasDuDeterminant(mot.terme.toLowerCase());
          if (prepositions.has(precedent)) casDesPronoms.add(precedent);
          else if (casAttendu) casDesPronoms.add(casAttendu === "datif" ? "COI" : "COD");
        }
      } else if (!equivalent && (!role || role === "conjugue" && !rolesSaisis.includes("conjugue")) &&
          candidat && !mot.citation && !candidat.citation &&
          dtAlignerMots([...mot.terme.toLowerCase()], [...candidat.terme.toLowerCase()], (a, b) => a === b).distance === 1) {
        orthographe = true;
      }
    }
    if (!cas) continue;
    const cibles = constructions.flatMap(([terme, indication]) => dtIndicationsCas(terme, indication)
      .filter(([, role, casAttendu]) => dtNomsAuCas(proposition, lexique, terme, casAttendu)
        .some(nom => nomsADecliner.has(nom.split(" ").at(-1))) || casDesPronoms.has(role || terme))
      .map(([, role, casAttendu]) => [terme, role, casAttendu]));
    const conseils = dtConseilsCas(cibles);
    for (const conseil of conseils.length ? conseils : ["Vérifie le cas et la forme du déterminant."]) conseilsCas.add(conseil);
  }
  const erreurs = [];
  if (place) erreurs.push("Vérifie la place du verbe." + (coordination ? " " + coordination : ""));
  for (const verbe of preverbesEnErreur) erreurs.push(`Attention au préverbe séparable de « ${verbe} ».`);
  for (const verbe of verbesAuMauvaisTemps) erreurs.push(`Vérifie le temps de « ${verbe} ».`);
  if (conjugaison) erreurs.push("Pense à bien conjuguer les verbes.");
  if (verbeManquant) erreurs.push("Il manque le verbe conjugué.");
  if (mauvaisAuxiliaire) erreurs.push("Vérifie le verbe conjugué qui accompagne le participe passé.");
  if (pronomRelatif) erreurs.push("Attention au pronom relatif.");
  if (sujetDouble) erreurs.push("Le pronom relatif fait déjà fonction de sujet.");
  if (prepositionRelative) erreurs.push("Vérifie la préposition devant le pronom relatif.");
  const commenceParSujet = texte => texte.toLowerCase().trim() === sujet.toLowerCase() ||
    texte.toLowerCase().trim().startsWith(sujet.toLowerCase() + " ");
  if (sujet && commenceParSujet(reponse) && !commenceParSujet(attendu.texte)) erreurs.push("La phrase ne doit pas commencer avec le sujet.");
  erreurs.push(...conseilsCas);
  for (const forme of participesIncomplets) erreurs.push(`« ${forme} » doit être au participe passé.`);
  if (participe) erreurs.push("Attention au participe passé !");
  if (participeRemplace) erreurs.push("Vérifie le verbe au participe passé.");
  if (infinitif) erreurs.push("Attention à l’infinitif !");
  if (mode === "ecrire" && casse) erreurs.push("Vérifie les majuscules et les minuscules.");
  for (const forme of coquillesVerbes) erreurs.push(`Vérifie l’orthographe de « ${forme} ».`);
  if (mode === "ecrire" && orthographe) erreurs.push("Vérifie l’orthographe.");
  if (mode !== "dire" && !references.some(reference =>
    reference.distance === attendu.distance && dtVirgulesCorrespondantes(reference, saisi, egaux))) {
    erreurs.push(dtVirguleApresGroupeInitial(reponse, solutions, sujet)
      ? "Pas de virgule après le premier mot ou groupe, sauf si tu commences par une subordonnée."
      : "Vérifie la place de la virgule.");
  }
  return erreurs.length ? erreurs : ["Relis ta phrase."];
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
  let glissement = null;
  let clicGlissement = null;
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
    bouton.onclick = evenement => {
      if (clicGlissement === bouton && evenement.detail > 0) { clicGlissement = null; return; }
      let aFocaliser = bouton;
      if (bouton.parentElement === banque) {
        const inserer = selection || avantInsertion;
        reponse.insertBefore(bouton, selection ? selection.nextElementSibling : avantInsertion);
        selection = inserer ? bouton : null;
        avantInsertion = null;
      } else if (selection && selection !== bouton) {
        const cibleAvant = Boolean(selection.compareDocumentPosition(bouton) & Node.DOCUMENT_POSITION_PRECEDING);
        reponse.insertBefore(selection, cibleAvant ? bouton : bouton.nextElementSibling);
        aFocaliser = selection;
      } else {
        selection = selection === bouton ? null : bouton;
        avantInsertion = null;
      }
      actualiser();
      aFocaliser.focus({ preventScroll: true });
    };
    bouton.onkeydown = evenement => {
      if (bouton.parentElement !== reponse || !["ArrowLeft", "ArrowRight", "Delete"].includes(evenement.key)) return;
      evenement.preventDefault();
      selection = bouton;
      if (evenement.key === "Delete") retirer.click();
      else deplacer(evenement.key === "ArrowLeft" ? -1 : 1);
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
  reponse.addEventListener("pointerdown", evenement => {
    const bouton = evenement.target.closest("button");
    clicGlissement = null;
    if (verrouille || glissement || !bouton || !evenement.isPrimary || evenement.button !== 0) return;
    glissement = { bouton, id: evenement.pointerId, x: evenement.clientX, y: evenement.clientY,
      moved: false, cible: null };
    bouton.setPointerCapture(evenement.pointerId);
  });
  function emplacementDeDepot(x, y, bouton) {
    const zone = reponse.getBoundingClientRect();
    if (x < zone.left || x > zone.right || y < zone.top || y > zone.bottom) return null;
    let meilleure = null;
    let distance = Infinity;
    for (const carte of reponse.children) {
      if (carte === bouton) continue;
      const rect = carte.getBoundingClientRect();
      const horizontale = Math.max(rect.left - x, 0, x - rect.right);
      const verticale = Math.max(rect.top - y, 0, y - rect.bottom);
      const ecart = verticale * (zone.width + 1) + horizontale;
      if (ecart < distance) {
        distance = ecart;
        meilleure = { carte, cote: x < rect.left + rect.width / 2 ? "avant" : "apres" };
      }
    }
    return meilleure;
  }
  reponse.addEventListener("pointermove", evenement => {
    if (glissement?.id !== evenement.pointerId) return;
    const dx = evenement.clientX - glissement.x;
    const dy = evenement.clientY - glissement.y;
    if (!glissement.moved) {
      if (Math.hypot(dx, dy) < 6) return;
      glissement.moved = true;
      glissement.bouton.dataset.glisse = "";
    }
    if (glissement.cible) delete glissement.cible.dataset.depot;
    glissement.bouton.style.transform = `translate(${dx}px,${dy}px)`;
    const depot = emplacementDeDepot(evenement.clientX, evenement.clientY, glissement.bouton);
    glissement.cible = depot?.carte ?? null;
    if (depot) depot.carte.dataset.depot = depot.cote;
  });
  function terminerGlissement(evenement, deposer) {
    if (glissement?.id !== evenement.pointerId) return;
    const { bouton, moved, cible } = glissement;
    glissement = null;
    if (!moved) return;
    clicGlissement = bouton;
    delete bouton.dataset.glisse;
    bouton.style.removeProperty("transform");
    if (cible) delete cible.dataset.depot;
    const depot = deposer ? emplacementDeDepot(evenement.clientX, evenement.clientY, bouton) : null;
    if (depot) reponse.insertBefore(bouton, depot.cote === "avant" ? depot.carte : depot.carte.nextElementSibling);
    selection = bouton;
    avantInsertion = null;
    actualiser();
  }
  reponse.addEventListener("pointerup", evenement => terminerGlissement(evenement, true));
  reponse.addEventListener("pointercancel", evenement => terminerGlissement(evenement, false));
  reponse.addEventListener("lostpointercapture", evenement => terminerGlissement(evenement, false));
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
  const phraseSansCitations = dtTexteHorsCitation(question.phrase);
  const regles = [question.regle ?? dtReglePhraseSimple(phraseSansCitations)].flat();
  const verbeSeparable = regles.includes("principaleSeparable") || regles.includes("subordonneeSeparable") || dtVerbeSeparable(phraseSansCitations);
  const ponctuer = texte => /[.!?]$/.test(texte) ? texte : texte + ".";
  const phrase = ponctuer(question.phrase);
  const solutions = [phrase, ...(question.variantes ?? [])];
  const mots = dtMotsDePhrase(phrase);
  const minuscules = new Set(solutions.flatMap(solution => dtMotsDePhrase(solution).slice(1))
    .filter(mot => /^\p{Ll}/u.test(mot)));
  const source = question.modeleDeBase ? "" : data[question.index][0];
  const constructions = dtConstructionsPourPhrase(phrase, source);
  const complements = constructions.filter(([, cas]) => /\b(?:COD|COI)\b/u.test(cas));
  const lexique = dtLexiqueEnContexte(phrase, [...(jeu.vocabulaire ?? []), ...dtAideLexicale(phrase, source), ...data], {
    relative: question.indiceRelatif, constructions, casPrepositions: dtCasPrepositions, contractions: dtPrepositionsContractees,
    preverbs: phraseSansCitations.split(/[,;.!?]/).map(dtPreverbeDetache).filter(Boolean),
  });
  const typesPreverbes = new Set(lexique.flatMap(([, , fiche]) => fiche?.preverbe ? [fiche.preverbe] : []));
  if (verbeSeparable) typesPreverbes.add("préverbe séparable");
  const indicationPreverbe = [...typesPreverbes].map(type => ` (Attention, verbe à ${type} !)`).join("");
  const coordination = /\b(?:denn|aber)\b/i.test(phrase) ?
    "Denn et aber ne comptent pas comme une place. Le verbe conjugué reste en deuxième position dans la proposition qui suit." : "";
  const tuiles = shuffle(question.intrus ? [...mots, question.intrus] : mots);
  const titreMarques = "Les marques des déterminants";
  const titrePlace = "Rappel place des verbes";
  const titrePreverbe = "Rappel des verbes à préverbe séparable";
  if (tuiles.join(" ") === mots.join(" ")) tuiles.push(tuiles.shift());
  panel.innerHTML = `
    <h2>Former des phrases</h2>
    <p id="dtPhraseFrancaise" lang="fr">Traduis : ${esc(ponctuer(question.francais))}
      ${indicationPreverbe ? `<span class="dt-signalement-preverbe">${esc(indicationPreverbe)}</span>` : ""}</p>
    ${question.sujet ? '<p class="dt-consigne-sujet">Commence par un autre élément que le sujet.</p>' : ""}
    <small>Phrase ${jeu.pos + 1} / ${jeu.items.length} · <span id="dtPhraseEssai">Essai 1 / 3</span></small>
    ${jeu.relatives && !jeu.regleRelativeFermee ? dtRappelRelatives : ""}
    <div class="dt-formats-phrase" role="group" aria-label="Mode de réponse">
      <button type="button" data-phrase-mode="ecrire">Écrire</button>
      <button type="button" data-phrase-mode="dire">Dire</button>
      <button type="button" data-phrase-mode="cartes">Cartes-mots</button>
    </div>
    <div id="dtZonePhraseCartes" hidden>
      <small>Remets les mots dans l’ordre${question.intrus ?
        ` et choisis ${question.choix ?? "le bon article"}` : ""}. Fais glisser les cartes déjà posées pour les déplacer.</small>
      <div class="dt-phrase-encadre-cartes">
        <div id="dtPhraseReponse" class="dt-tuiles-phrase dt-phrase-reponse" role="group" aria-label="Ta phrase"></div>
      </div>
      <div id="dtPhraseEditionMots" class="dt-formats-phrase" hidden>
        <button id="dtPhraseGauche" type="button" aria-label="Déplacer à gauche">←</button>
        <button id="dtPhraseDroite" type="button" aria-label="Déplacer à droite">→</button>
        <button id="dtPhraseRetirer" type="button">Retirer</button>
      </div>
      <div id="dtPhraseMots" class="dt-tuiles-phrase" role="group" aria-label="Mots à placer"></div>
      <button id="dtPhraseEffacer" type="button" disabled>Effacer</button>
    </div>
    <div id="dtZonePhraseSaisie">
      <div id="dtPhraseDictee" class="dt-formats-phrase" hidden></div>
      <div class="dt-phrase-champ">
        <div id="dtPhraseVerbes" aria-hidden="true"></div>
        <textarea id="dtPhraseSaisie" aria-label="Réponse en allemand" rows="2" lang="de" spellcheck="false" autocomplete="off"></textarea>
      </div>
    </div>
    <div class="dt-actions-phrase">
      <button id="dtPhraseValider" type="button" disabled>Valider</button>
      <button id="dtPhraseSuivante" type="button" disabled>Phrase suivante</button>
    </div>
    <div class="dt-boutons-aide">
      <button id="dtPhraseAide" type="button" aria-controls="dtPhraseIndice" aria-expanded="false">Aide lexicale</button>
      ${dtBoutonRappel("dtMarquesDeterminants", titreMarques)}
      ${dtBoutonRappel("dtRappelRegle", titrePlace)}
      ${dtBoutonRappel("dtRappelPreverbe", titrePreverbe)}
    </div>
    <div id="dtPhraseRetour" role="status"></div>
    <div id="dtPhraseIndice" class="dt-aide-phrase" hidden>
      <div class="dt-entete-volet"><h3>Aide lexicale</h3>${dtBoutonFermerVolet()}</div>
      <table><thead><tr><th scope="col">Français</th><th scope="col">Allemand</th></tr></thead><tbody>${lexique.map(([allemand, francais, fiche]) => {
        const indication = [fiche?.type, fiche?.preverbe].filter(Boolean).join(" · ");
        const lemme = allemand.replace(/^sich /u, "");
        const prefixe = fiche?.preverbe === "préverbe séparable" &&
          Object.keys(dtFormesSeparables).sort((a, b) => b.length - a.length).find(partie => lemme.startsWith(partie));
        return `<tr><td><div class="dt-lexique-mot"><span>${esc(francais)}</span>
          ${indication ? `<small class="dt-lexique-classe">${esc(indication)}</small>` : ""}</div></td>
          <td><button type="button" data-terme="${esc(allemand)}"${prefixe ? ` data-prefixe="${esc(prefixe)}"` : ""} aria-label="Révéler ${esc(francais)}">Révéler</button></td></tr>`;
      }).join("")}
      </tbody></table>
      ${question.indiceRelatif ? `<p><strong>Pronom relatif</strong><br>${esc(question.indiceRelatif.texte)}</p>` : ""}
      ${complements.length ? `<h3>Constructions et cas</h3><ul id="dtConstructionsPhrase">${complements.map(([construction, cas]) => {
        const indications = dtIndicationsCas(construction, cas).map(([question, role, cas]) => {
          const noms = dtNomsAuCas(phraseSansCitations, lexique, construction, cas);
          const casAttendu = cas === "Accusatif" ? "à l’accusatif" : "au datif";
          const indicationsNoms = noms.map(nom =>
            `<small class="dt-nom-a-decliner"><span lang="de">${esc(nom)}</span> doit être ${casAttendu}.</small>`).join("");
          return `<p>${question ? esc(question) + " → " : ""}${role ? esc(role) + " → " : ""}<strong>${esc(cas)}</strong>${indicationsNoms}</p>`;
        }).join("");
        const dejaDansLeLexique = lexique.some(([mot]) => mot.split(/ · | \/ /u)[0] === construction);
        const revelation = dejaDansLeLexique ? "" :
          `<button type="button" data-terme="${esc(construction)}">Révéler la construction</button>`;
        return `<li>${indications}${revelation}</li>`;
      }).join("")}</ul><details class="dt-aide-marques"><summary>Les marques des déterminants</summary>${dtTableauMarquesDeterminants}</details>` : ""}
      ${coordination ? `<p>${esc(coordination)}</p>` : ""}
    </div>
    ${dtVoletGrammaire("dtMarquesDeterminants", titreMarques, dtTableauMarquesDeterminants)}
    ${dtVoletGrammaire("dtRappelRegle", titrePlace, dtTextePlaceDesVerbes)}
    ${dtVoletGrammaire("dtRappelPreverbe", titrePreverbe, dtTextePreverbesSeparables)}
    <div id="dtRappelRelativeBas">${jeu.relatives && jeu.regleRelativeFermee ? dtRappelRelatives : ""}</div>`;
  const valider = $("dtPhraseValider");
  const feedback = $("dtPhraseRetour");
  const entree = $("dtPhraseSaisie");
  const verbes = $("dtPhraseVerbes");
  const commandes = $("dtPhraseDictee");
  const aide = $("dtPhraseAide");
  const suivante = $("dtPhraseSuivante");
  const modes = [...panel.querySelectorAll("[data-phrase-mode]")];
  let mode = jeu.modePhrase ?? "ecrire";
  let essais = 0;
  let termine = false;
  const textes = { ecrire: "", dire: "" };
  const cartes = dtInstallerTuiles(tuiles, mots.length, minuscules, actualiser);
  const synchroniserDefilement = () => {
    verbes.scrollTop = entree.scrollTop;
    verbes.scrollLeft = entree.scrollLeft;
  };
  function actualiser() {
    valider.disabled = termine || (mode === "cartes" ? !cartes.complete() : !entree.value.trim());
    if (mode !== "cartes") {
      verbes.innerHTML = dtAfficherVerbes(entree.value) + "\n";
      synchroniserDefilement();
    }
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
    entree.setAttribute("aria-label", mode === "dire" ? "Phrase dictée" : "Réponse en allemand");
    entree.value = textes[mode] ?? "";
    for (const bouton of modes) bouton.setAttribute("aria-pressed", String(bouton.dataset.phraseMode === mode));
    actualiser();
  }
  for (const bouton of modes) bouton.onclick = () => afficherMode(bouton.dataset.phraseMode);
  entree.oninput = actualiser;
  entree.onscroll = synchroniserDefilement;
  const indice = $("dtPhraseIndice");
  aide.onclick = () => {
    indice.hidden = !indice.hidden;
    if (indice.hidden) indice.querySelector(".dt-aide-marques[open]")?.removeAttribute("open");
    aide.setAttribute("aria-expanded", String(!indice.hidden));
  };
  indice.onclick = evenement => {
    const bouton = evenement.target.closest("button[data-terme]");
    if (!bouton) return;
    const { terme, prefixe } = bouton.dataset;
    if (prefixe) {
      const debut = terme.startsWith("sich ") ? 5 : 0;
      const marque = document.createElement("mark");
      marque.className = "dt-verbe-preverbe";
      marque.textContent = prefixe;
      bouton.replaceChildren(terme.slice(0, debut), marque, terme.slice(debut + prefixe.length));
    } else {
      bouton.textContent = terme;
    }
    bouton.lang = "de";
    bouton.removeAttribute("aria-label");
  };
  for (const resume of panel.querySelectorAll(":is(#dtRegleRelative, .dt-aide-marques) > summary")) {
    resume.onclick = () => {
      if (!resume.parentElement.open) dtFermerAutresRegles(resume.parentElement);
    };
  }
  const relative = $("dtRegleRelative");
  if (relative && !jeu.regleRelativeFermee) {
    relative.open = true;
    relative.ontoggle = () => {
      if (relative.open || jeu.regleRelativeFermee) return;
      jeu.regleRelativeFermee = true;
      $("dtRappelRelativeBas").append(relative);
    };
  }
  valider.onclick = () => {
    if (termine) return;
    arreterDictee?.();
    indice.querySelector(".dt-aide-marques[open]")?.removeAttribute("open");
    indice.hidden = true;
    aide.setAttribute("aria-expanded", "false");
    const reponse = mode === "cartes" ? cartes.valeur() : entree.value;
    const solution = solutions.find(possible => dtReponsePhraseCorrecte(reponse, [possible], mode));
    const correcte = Boolean(solution);
    const conseils = correcte ? "" : `<ul class="dt-erreurs-phrase">${dtErreursDePhrase(reponse, solutions, {
      mode, sujet: question.sujet, lexique, source, coordination, relative: question.indiceRelatif,
    }).map(message => `<li>${esc(message)}</li>`).join("")}</ul>`;
    if (!correcte) {
      essais++;
      if (question.modeleDeBase) {
        activity.actions++;
        report();
      } else {
        gameError(question.index);
      }
      if (essais < 3) {
        $("dtPhraseEssai").textContent = `Essai ${essais + 1} / 3`;
        feedback.className = "bad";
        feedback.innerHTML = conseils;
        feedback.scrollIntoView({ block: "nearest" });
        return;
      }
    }
    termine = true;
    cartes.bloquer();
    entree.readOnly = true;
    for (const bouton of [...modes, ...commandes.querySelectorAll("button"), valider]) bouton.disabled = true;
    const encadre = panel.querySelector(mode === "cartes" ? ".dt-phrase-encadre-cartes" : ".dt-phrase-champ");
    encadre.after(feedback);
    feedback.className = correcte ? "good dt-phrase-corrige" : "bad dt-phrase-corrige";
    if (correcte) {
      feedback.innerHTML = dtAfficherVerbes(ponctuer(solution));
    } else {
      feedback.innerHTML = `<strong>Phrase attendue</strong><br><span lang="de">${dtAfficherVerbes(phrase)}</span>
        ${conseils}`;
    }
    gameNext(jeu, correcte, () => {});
    const avancer = () => {
      suivante.disabled = true;
      if (feedback.isConnected && activity?.id === jeu.id) dtTourPhrase(jeu);
    };
    suivante.disabled = false;
    suivante.addEventListener("click", avancer, { once: true });
    feedback.scrollIntoView({ block: "nearest" });
    suivante.focus({ preventScroll: true });
  };
  afficherMode(mode);
}

export const scriptPhrases = `
${scriptExercicesPhrases}
const dtRappelRelatives = ${JSON.stringify(dtRappelRelatives)};
const dtPersonnesPourPhrases = ${JSON.stringify(dtPersonnesPourPhrases)};
const dtVerbesAvecCas = ${JSON.stringify(dtVerbesAvecCas)};
const dtPhrasesCourtes = ${JSON.stringify(dtPhrasesCourtes)};
const dtSituationsPhrases = ${JSON.stringify(dtSituationsPhrases)};
const dtContextesConnecteurs = ${JSON.stringify(dtContextesConnecteurs)};
const dtLexiquePhrases = ${JSON.stringify(dtLexiquePhrases)};
const dtConstructionsPhrases = ${JSON.stringify(dtConstructionsPhrases)};
const dtQuestionsDeCas = ${JSON.stringify(dtQuestionsDeCas)};
const dtInfinitifsCourants = new Set(${JSON.stringify([...dtInfinitifsCourants])});
const dtFormesSeparables = ${JSON.stringify(dtFormesSeparables)};
const dtReglesVerbes = ${JSON.stringify(dtReglesVerbes)};
const dtTextePlaceDesVerbes = ${JSON.stringify(dtTextePlaceDesVerbes)};
const dtTextePreverbesSeparables = ${JSON.stringify(dtTextePreverbesSeparables)};
const dtTableauMarquesDeterminants = ${JSON.stringify(dtTableauMarquesDeterminants)};
${[dtPreverbeDetache, dtVerbeSeparable, dtErreursDePreverbe, dtReglePhraseSimple, dtRappelDeRegle, dtFermerAutresRegles, dtBasculerRappel, dtFermerVolet,
    dtBoutonFermerVolet, dtBoutonRappel, dtVoletGrammaire,
    dtLibelleLocution, dtAnalyserLocution,
    dtSituationsPourListe, dtPhrasePourEntree, dtLimiterCitations, dtFormerPhrases, dtRevenirAuxPhrases,
    dtMotsDePhrase, dtCasDuDeterminant, dtConstructionsPourPhrase, dtIndicationsCas, dtNomsAuCas, dtConseilsCas, dtAideLexicale,
    dtReponsePhraseCorrecte, dtVirguleApresGroupeInitial, dtAlignerMots, dtVirgulesCorrespondantes, dtErreursDePhrase,
    dtInstallerTuiles, dtTourPhrase].join("\n")}
`;

export const stylePhrases = `
.dt-tuiles-phrase {display:flex;flex-wrap:wrap;gap:.45rem;align-content:flex-start}
.dt-tuiles-phrase > button {inline-size:auto;min-block-size:44px;margin:0;padding:.45rem .7rem}
.dt-phrase-encadre-cartes {border:1px dashed currentColor;border-radius:.5rem}
.dt-phrase-reponse {position:relative;min-block-size:3.6rem;padding:.4rem}
.dt-phrase-reponse > button:not(:disabled) {touch-action:none;cursor:grab;user-select:none;position:relative}
.dt-phrase-reponse > button[data-glisse] {z-index:5;pointer-events:none;opacity:.8;cursor:grabbing}
.dt-phrase-reponse > button[data-depot="avant"]::before,
.dt-phrase-reponse > button[data-depot="apres"]::after {
  content:"";position:absolute;inset-block:0;inline-size:.2rem;background:currentColor;border-radius:.15rem
}
.dt-phrase-reponse > button[data-depot="avant"]::before {inset-inline-start:-.3rem}
.dt-phrase-reponse > button[data-depot="apres"]::after {inset-inline-end:-.3rem}
#dtZonePhraseCartes > :not(:first-child) {margin-block-start:.45rem}
.dt-formats-phrase {display:flex;flex-wrap:wrap;gap:.4rem;align-items:center}
.dt-formats-phrase[hidden] {display:none!important}
.dt-formats-phrase > button,#dtPhraseEffacer {width:auto;min-block-size:36px;margin:0;padding:.25rem .55rem;font-size:.88rem}
.dt-formats-phrase > [aria-pressed="true"],.dt-phrase-reponse > [aria-pressed="true"] {outline:2px solid currentColor;outline-offset:-4px}
.dt-actions-phrase,.dt-boutons-aide {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.35rem;grid-column:1/-1}
.dt-boutons-aide {margin-block-start:.35rem}
#panel :is(.dt-actions-phrase,.dt-boutons-aide) > button {
  margin:0;width:100%;min-block-size:36px;padding:.25rem .4rem;font-size:.88rem;line-height:1.15;overflow-wrap:anywhere
}
#panel .dt-actions-phrase > button {
  background:#284e69!important;color:#fff!important
}
#panel .dt-actions-phrase > button:disabled {background:#e2ebf1!important;color:#415a6c!important;opacity:1}
.dt-phrase-champ {
  display:grid;min-inline-size:0;margin-top:.35rem;background:var(--dt-panneaux,#fff);
  border:1px solid color-mix(in srgb,var(--dt-texte-panneaux,#253b31) 65%,transparent);border-radius:.45rem
}
.dt-phrase-champ:focus-within {outline:2px solid var(--dt-texte-panneaux,#253b31);outline-offset:1px}
.dt-phrase-champ > :is(#dtPhraseVerbes,#dtPhraseSaisie) {
  grid-area:1/1;box-sizing:border-box;min-inline-size:0;width:100%;margin:0;padding:.55rem;
  border:1px solid transparent;border-radius:inherit;font:inherit;line-height:1.45;white-space:pre-wrap;
  overflow-wrap:break-word;overflow:auto;scrollbar-gutter:stable;text-align:start
}
#dtPhraseSaisie {
  z-index:1;display:block;resize:none;background:transparent!important;color:transparent!important;
  caret-color:var(--dt-texte-panneaux,#253b31);border-color:transparent!important;outline:none
}
#dtPhraseVerbes {contain:size;pointer-events:none;scrollbar-color:transparent transparent;color:var(--dt-texte-panneaux,#253b31)}
#dtPhraseVerbes mark {padding:0;font:inherit}
#dtPhraseSaisie::selection {background:color-mix(in srgb,#398ab9 32%,transparent);color:transparent}
#dtPhraseRetour:empty {display:none!important}
#dtPhraseRetour {overflow-wrap:anywhere}
#dtPhraseRetour.dt-phrase-corrige {
  margin:.45rem 0 0;padding:.55rem;color:var(--dt-texte-panneaux,#253b31);
  border:1px solid color-mix(in srgb,currentColor 35%,transparent);border-radius:.45rem
}
.dt-erreurs-phrase {margin:.3rem 0;padding-inline-start:1.35rem;font-size:1rem;color:#452267;list-style:disc}
.dt-erreurs-phrase li + li {margin-block-start:.18rem}
#dtPhraseDictee {margin-bottom:.55rem}
#dtPhraseFrancaise {font-size:1.05rem;font-weight:650}
#dtPhraseIndice {
  box-sizing:border-box;inline-size:min(100%,36rem);max-block-size:min(52dvh,22rem);
  overflow:auto;scrollbar-gutter:stable;padding:0 .55rem .4rem;font-size:.9rem;line-height:1.3;
  background:var(--dt-panneaux,#fff)
}
#dtPhraseIndice > .dt-entete-volet {
  position:sticky;inset-block-start:0;z-index:1;align-items:center;margin:0;padding:.16rem 0;
  background:var(--dt-panneaux,#fff)
}
#dtPhraseIndice > .dt-entete-volet h3 {margin:0}
#dtPhraseIndice button[data-terme] {
  box-sizing:border-box;inline-size:auto;max-inline-size:100%;min-block-size:32px;margin:0;padding:.2rem .45rem;
  font-size:.8rem;line-height:1.15;white-space:normal;overflow-wrap:anywhere;
  background:var(--dt-activites,#c7dce3)!important;color:var(--dt-texte-activites,#1a2931)!important
}
#dtPhraseIndice > table {width:100%;table-layout:fixed;border-collapse:collapse}
#dtPhraseIndice > table th:first-child {width:58%}
#dtPhraseIndice > table :is(td,th) {text-align:start;padding:.1rem .2rem;overflow-wrap:anywhere}
#dtRappelRelativeBas:empty,#dtStatutPhrases:empty {display:none}
mark[class^="dt-verbe-"] {color:#20242c;border-radius:.22em;padding:.04em .19em;font-weight:650}
.dt-verbe-conjugue {background:#efd7df}
.dt-verbe-infinitif {background:#f3e7ba}
.dt-verbe-participe {background:#d8e7d2}
.dt-verbe-relatif {background:#d9e8f7;font-weight:700}
.dt-verbe-preverbe {background:#e8ddf5}
.dt-aide-phrase {padding:.6rem .75rem;border:1px solid currentColor;border-radius:.5rem}
.dt-aide-phrase :is(h3,h4,p) {margin:.3rem 0}
.dt-volet-grammaire {font-size:.92rem;line-height:1.45}
.dt-entete-volet {display:flex;align-items:flex-start;justify-content:space-between;gap:.45rem;margin-block-end:.4rem}
.dt-entete-volet h3 {font-size:1rem}
#panel .dt-fermer-volet {
  font-size:.8rem;min-block-size:36px;margin:0;padding:.25rem .55rem;width:auto;flex:none;
  background:#D5A28C!important;color:#2e231e!important
}
#dtRegleRelative {position:relative}
#dtRegleRelative[open] > summary {padding-inline-end:4.7rem;min-block-size:2rem;margin-block-end:.65rem}
#dtRegleRelative > p + p {margin-block-start:.8rem}
#dtRegleRelative > .dt-fermer-volet {position:absolute;inset-block-start:.25rem;inset-inline-end:.4rem}
.dt-lexique-mot {display:flex;flex-wrap:wrap;align-items:baseline;gap:.1rem 1.1rem}
.dt-lexique-mot > * {min-inline-size:0}
.dt-lexique-classe {font-size:.7rem;line-height:1.2}
.dt-tableau-marques {border-collapse:collapse;inline-size:100%;font-size:.84rem;text-align:center}
.dt-tableau-marques :is(th,td) {border:1px solid color-mix(in srgb,currentColor 35%,transparent);padding:.22rem}
.dt-tableau-marques tbody th {text-align:start}
.dt-tableau-marques [role="img"] {font-weight:700}
.dt-tableau-marques [data-marque] {font-size:1.28rem;font-weight:800;line-height:1.15}
.dt-tableau-marques [data-marque="n"] {color:#b52f45}
.dt-tableau-marques [data-marque="m"] {color:#287747}
.dt-tableau-marques [data-marque="r"] {color:#7a32a8}
.dt-tableau-marques [data-marque="s"] {color:#265aa9}
#dtConstructionsPhrase {margin:.3rem 0;padding-inline-start:1.2rem}
#dtPhraseIndice .dt-nom-a-decliner {display:block;font-size:.94rem;color:#452267!important}
.dt-aide-marques > summary {cursor:pointer;font-size:.86rem;padding:.4rem 0}
#dtRappelRegle > p + p {margin-block-start:.6rem}
#dtBoutonRappelRegle {width:auto;min-block-size:44px}
.dt-signalement-preverbe {font-weight:600;margin:.35rem 0}
#dtPhraseIndice dl {margin:.3rem 0}
#dtPhraseIndice dl > div {display:flex;flex-wrap:wrap;column-gap:.6rem}
#dtPhraseIndice dt {font-weight:600}
#dtPhraseIndice dd {margin:0}
#dtMenuPhrases {
  grid-column:1/-1;min-inline-size:0;
  --dt-hauteur-choix:36px;
  --dt-teinte-present:color-mix(in srgb,#e0eee1 88%,var(--dt-fond,#e3e9d8));
  --dt-teinte-passe:color-mix(in srgb,#f9eed6 88%,var(--dt-fond,#e3e9d8));
  --dt-teinte-imparfait:color-mix(in srgb,#e2eaf7 88%,var(--dt-fond,#e3e9d8))
}
#dtMenuPhrases > h2 {margin:0 0 .4rem;padding:.4rem;font:700 1.1rem/1.2 system-ui}
.dt-groupe-temps h3,.dt-titre-subordonnees {margin:.2rem 0 0;font:650 .83rem/1.15 system-ui}
.dt-grille-temps {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.3rem;margin:.3rem 0}
.dt-titres-temps {margin:0 0 .2rem}
.dt-choix-phrases {position:relative;isolation:isolate}
.dt-fonds-temps {
  position:absolute;inset:0;z-index:-1;pointer-events:none;
  display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.3rem
}
.dt-fonds-temps > span {border-radius:.45rem;background:var(--dt-teinte-present)}
.dt-fonds-temps > :nth-child(2) {background:var(--dt-teinte-passe)}
.dt-fonds-temps > :nth-child(3) {background:var(--dt-teinte-imparfait)}
.dt-grille-temps[hidden] {display:none!important}
#dtMenuPhrases button {min-block-size:var(--dt-hauteur-choix);min-inline-size:0;margin:0;padding:.2rem;width:100%;font-size:.82rem;line-height:1.15;overflow-wrap:anywhere}
#dtOuvrirSubordonnees {margin-block-start:.25rem!important}
.dt-colonne-temps {display:flex;flex-direction:column;gap:.2rem;min-inline-size:0;margin:0;padding:.2rem 0}
.dt-emplacement-temps {min-block-size:var(--dt-hauteur-choix)}
#dtMenuPhrases .dt-colonne-temps {background:transparent!important}
:is(.dt-titres-temps,.dt-colonne-temps) > h3 {
  display:grid;place-items:center;min-block-size:1.45rem;margin:0;text-align:center;font:700 .75rem/1.1 system-ui
}
@media (max-width:480px) {
  .dt-sommaire:has(#dtMenuPhrases) {padding:4px 8px}
  .dt-sommaire #panel:has(#dtMenuPhrases) {margin-top:0;padding:5px}
  #dtMenuPhrases .dt-colonne-temps button {padding:.1rem;font-size:.75rem;line-height:1.08}
}
`;
