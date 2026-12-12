import { reponseSelonCasse, sansIndicationsPluriel } from "./pluriels.mjs";

export function dtSansPoint(texte) { return texte.trimEnd().replace(/[.!?]+$/, "").trim(); }
export function dtMinusculeInitiale(texte) { return texte.charAt(0).toLowerCase() + texte.slice(1); }
export function dtMajusculeInitiale(texte) { return texte.charAt(0).toUpperCase() + texte.slice(1); }

export function dtTexteHorsCitation(texte) {
  return texte.replace(/„[^“]*“|“[^”]*”|«[^»]*»|"[^"]*"/gu, citation => " ".repeat(citation.length));
}

export function dtCoquilleSurForme(saisie, modele) {
  let court = saisie.toLowerCase(), long = modele.toLowerCase();
  if (court.length > long.length) [court, long] = [long, court];
  if (court === long || long.length - court.length > 1) return false;
  let debut = 0;
  while (debut < court.length && court[debut] === long[debut]) debut++;
  if (court.length !== long.length) return court.slice(debut) === long.slice(debut + 1);
  return court.slice(debut + 1) === long.slice(debut + 1) ||
    (court[debut] === long[debut + 1] && court[debut + 1] === long[debut] && court.slice(debut + 2) === long.slice(debut + 2));
}

const dtTempsPhrases = [["present", "Présent"], ["passe", "Passé composé"], ["imparfait", "Imparfait"]];
const dtConnecteursPhrases = [
  ["zuerst", "d’abord"], ["dann", "ensuite"], ["danach", "après cela"], ["deshalb", "c’est pourquoi"],
  ["außerdem", "en plus"], ["am Ende", "à la fin"], ["zum Schluss", "pour finir"], ["also", "donc"],
  ["allerdings", "cependant"], ["denn", "car"], ["aber", "mais"], ["einerseits", "d’un côté"], ["andererseits", "de l’autre"],
];
const dtVerbesA1Phrases = "lernen essen trinken lesen schreiben sehen kaufen spielen finden fahren gehen kommen schlafen bleiben warten haben sein anrufen aufstehen";
const dtVerbesA2Phrases = dtVerbesA1Phrases + " vergessen verlieren verstehen wachsen wissen nehmen besuchen sprechen";
const dtPredicatsA2Phrases = new Set(["zufrieden sein mit", "zufrieden mit", "stolz auf", "im gegensatz zu heute"]);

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
  geben: ["gebe", "gab", "gegeben", "habe", "donner", "je donne", "j’ai donné", "je donnais", "Tom ein Buch", "un livre à Tom"],
  kaufen: ["kaufe", "kaufte", "gekauft", "habe", "acheter", "j’achète", "j’ai acheté", "j’achetais", "Brot", "du pain"],
  spielen: ["spiele", "spielte", "gespielt", "habe", "jouer", "je joue", "j’ai joué", "je jouais", "Fußball", "au foot"],
  finden: ["finde", "fand", "gefunden", "habe", "trouver", "je trouve", "j’ai trouvé", "je trouvais", "den Schlüssel", "la clé"],
  helfen: ["helfe", "half", "geholfen", "habe", "aider", "j’aide", "j’ai aidé", "j’aidais", "dem Kind", "l’enfant"],
  betrügen: ["betrüge", "betrog", "betrogen", "habe", "tromper", "je trompe", "j’ai trompé", "je trompais", "den Mann", "l’homme"],
  danken: ["danke", "dankte", "gedankt", "habe", "remercier", "je remercie", "j’ai remercié", "je remerciais", "dem Lehrer", "le professeur"],
  besuchen: ["besuche", "besuchte", "besucht", "habe", "rendre visite à", "je rends visite à", "j’ai rendu visite à", "je rendais visite à", "Anna", "Anna"],
  anrufen: ["rufe", "rief", "angerufen", "habe", "appeler", "j’appelle", "j’ai appelé", "j’appelais", "meine Mutter", "ma mère", "an"],
  aufstehen: ["stehe", "stand", "aufgestanden", "bin", "me lever", "je me lève", "je me suis levé", "je me levais", "früh", "tôt", "auf"],
  zuhören: ["höre", "hörte", "zugehört", "habe", "écouter", "j’écoute", "j’ai écouté", "j’écoutais", "dem Lehrer", "le professeur", "zu"],
  sprechen: ["spreche", "sprach", "gesprochen", "habe", "parler", "je parle", "j’ai parlé", "je parlais", "mit Tom", "avec Tom"],
  fahren: ["fahre", "fuhr", "gefahren", "bin", "aller", "je vais", "je suis allé", "j’allais", "mit dem Bus", "en bus"],
  gehen: ["gehe", "ging", "gegangen", "bin", "aller", "je vais", "je suis allé", "j’allais", "nach Hause", "à la maison"],
  kommen: ["komme", "kam", "gekommen", "bin", "venir", "je viens", "je suis venu", "je venais", "nach Hause", "à la maison"],
  schlafen: ["schlafe", "schlief", "geschlafen", "habe", "dormir", "je dors", "j’ai dormi", "je dormais", "gut", "bien"],
  bleiben: ["bleibe", "blieb", "geblieben", "bin", "rester", "je reste", "je suis resté", "je restais", "zu Hause", "à la maison"],
  warten: ["warte", "wartete", "gewartet", "habe", "attendre", "j’attends", "j’ai attendu", "j’attendais", "auf den Bus", "le bus"],
  haben: ["habe", "hatte", "gehabt", "habe", "avoir", "j’ai", "j’ai eu", "j’avais", "Zeit", "du temps"],
  sein: ["bin", "war", "gewesen", "bin", "être", "je suis", "j’ai été", "j’étais", "zu Hause", "à la maison"],
};

const dtActionsThemen = {
  bestellen: ["bestelle", "bestellte", "bestellt", "habe", "commander", "je commande", "j’ai commandé", "je commandais"],
  kochen: ["koche", "kochte", "gekocht", "habe", "cuisiner", "je cuisine", "j’ai cuisiné", "je cuisinais"],
  hören: ["höre", "hörte", "gehört", "habe", "écouter", "j’écoute", "j’ai écouté", "j’écoutais"],
  tragen: ["trage", "trug", "getragen", "habe", "porter", "je porte", "j’ai porté", "je portais"],
  suchen: ["suche", "suchte", "gesucht", "habe", "chercher", "je cherche", "j’ai cherché", "je cherchais"],
  sammeln: ["sammle", "sammelte", "gesammelt", "habe", "ramasser", "je ramasse", "j’ai ramassé", "je ramassais"],
  schützen: ["schütze", "schützte", "geschützt", "habe", "protéger", "je protège", "j’ai protégé", "je protégeais"],
  besichtigen: ["besichtige", "besichtigte", "besichtigt", "habe", "visiter", "je visite", "j’ai visité", "je visitais"],
};
const dtActionsPourLexique = { ...dtActionsPhrases, ...dtActionsThemen };
const dtVerbesThemenA1 = ["bestellen", "kochen", "hören", "tragen", "suchen"];
// Compatibilités limitées aux noms à flexion sûre et aux emplois sans COI.
const dtAssociationsThemen = {
  essen: "brot pizza nudeln apfel banane suppe reis kartoffel kartoffeln salat fisch fleisch kuchen brötchen käse gemüse obst erdbeeren tomate",
  trinken: "wasser milch tee kaffee saft apfelsaft orangensaft limo limonade kakao mineralwasser",
  kochen: "suppe reis nudeln kartoffeln gemüse fisch fleisch",
  bestellen: "pizza nudeln suppe salat fisch wasser tee kaffee saft limonade eis menü",
  lesen: "buch brief zeitung text geschichte nachricht zeitschrift roman comic artikel",
  schreiben: "brief text geschichte nachricht e-mail postkarte aufsatz antwort",
  hören: "musik lied lieder radio podcast konzert nachrichten",
  tragen: "hose jacke mantel pullover kleid rock hemd bluse mütze schal t-shirt schuhe jeans brille rucksack",
  kaufen: "brot apfel banane kuchen käse milch kaffee tee buch heft stift geschenk handy fahrrad ticket fahrkarte jacke hose pullover kleid schuhe",
  fahren: "bus zug auto fahrrad taxi straßenbahn u-bahn bahn schiff",
  sehen: "bus zug auto fahrrad hund katze schule haus film spiel foto strand meer berg berge wald see fluss kellner kellnerin",
  suchen: "hotel zimmer schlüssel tasche platz adresse bahnhof haltestelle",
  nehmen: "bus zug taxi bahn straßenbahn u-bahn fahrstuhl",
  spielen: "fußball basketball handball volleyball tennis gitarre klavier spiel",
  anrufen: "mutter vater freund freundin bruder schwester oma opa lehrer lehrerin arzt ärztin eltern",
  besuchen: "museum zoo stadt park schule oma opa freund freundin bruder schwester",
  besichtigen: "museum stadt burg schloss kirche ausstellung altstadt",
  sammeln: "müll plastik papier flaschen dosen",
  schützen: "umwelt natur erde wald tiere meer",
};
const dtJeuxThemen = {
  fußball: "au football", basketball: "au basket", handball: "au handball", volleyball: "au volley",
  tennis: "au tennis", gitarre: "de la guitare", klavier: "du piano",
};
const dtTransportsThemen = {
  bus: "en bus", zug: "en train", auto: "en voiture", fahrrad: "à vélo", taxi: "en taxi",
  straßenbahn: "en tramway", "u-bahn": "en métro", bahn: "en train", schiff: "en bateau",
};
const dtSuitesThemen = {
  bestellen: ["warte ich kurz", "wartete ich kurz", "j’attends un peu", "j’attendais un peu"],
  kochen: ["esse ich zu Hause", "aß ich zu Hause", "je mange à la maison", "je mangeais à la maison"],
  essen: ["bin ich satt", "war ich satt", "je n’ai plus faim", "je n’avais plus faim"],
  trinken: ["habe ich keinen Durst mehr", "hatte ich keinen Durst mehr", "je n’ai plus soif", "je n’avais plus soif"],
  lesen: ["bin ich leise", "war ich leise", "je fais peu de bruit", "je faisais peu de bruit"],
  spielen: ["habe ich Spaß", "hatte ich Spaß", "je m’amuse", "je m’amusais"],
  fahren: ["bin ich schnell da", "war ich schnell da", "j’arrive vite", "j’arrivais vite"],
  besichtigen: ["mache ich Fotos", "machte ich Fotos", "je prends des photos", "je prenais des photos"],
  kaufen: ["bezahle ich an der Kasse", "bezahlte ich an der Kasse", "je paie à la caisse", "je payais à la caisse"],
};
const dtSuiteReveil = ["habe ich Zeit", "hatte ich Zeit", "j’ai du temps", "j’avais du temps"];

const dtObjetsPhrases = {
  sehen: [["der Bus", "den Bus", "le bus"], ["das Auto", "das Auto", "la voiture"], ["die Schule", "die Schule", "l’école"],
    ["der Hund", "den Hund", "le chien"], ["das Haus", "das Haus", "la maison"], ["das Baby", "das Baby", "le bébé"]],
  lesen: [["das Buch", "das Buch", "le livre"], ["der Brief", "den Brief", "la lettre"], ["die Zeitung", "die Zeitung", "le journal"],
    ["der Text", "den Text", "le texte"]],
  essen: [["das Brot", "Brot", "du pain"], ["die Pizza", "Pizza", "de la pizza"], ["die Nudeln", "Nudeln", "des pâtes"],
    ["der Apfel", "den Apfel", "la pomme"], ["die Banane", "die Banane", "la banane"], ["die Suppe", "die Suppe", "la soupe"]],
  trinken: [["das Wasser", "Wasser", "de l’eau"], ["die Milch", "Milch", "du lait"], ["der Tee", "Tee", "du thé"]],
  helfen: [["das Kind", "dem Kind", "l’enfant"], ["die Frau", "der Frau", "la femme"], ["der Mann", "dem Mann", "l’homme"]],
  vergessen: [["der Schlüssel", "den Schlüssel", "la clé"], ["die Tasche", "die Tasche", "le sac"]],
};

const dtLocutionsPhrases = {
  "jm helfen": "helfen", "jemandem helfen": "helfen", "jn anrufen": "anrufen", "jm zuhören": "zuhören",
  "jn betrügen": "betrügen", "jm danken": "danken", "jn besuchen": "besuchen", "mit jm sprechen": "sprechen", "auf jn warten": "warten",
  "ich stehe früh auf": "aufstehen", "früh aufstehen": "aufstehen",
  "er vergisst": "vergessen", "er hat vergessen": "vergessen", "sie vergaß": "vergessen",
  "sie verlor": "verlieren", "er hat verloren": "verlieren", "sie verstand": "verstehen",
  "sie hat verstanden": "verstehen", "sie wächst": "wachsen", "er wuchs": "wachsen", "sie ist gewachsen": "wachsen", "er weiß": "wissen",
};

const dtPredicatsPhrases = {
  "schuld sein an": ["sein", "an dem Streich schuld", "responsable de la farce"],
  "verantwortlich sein für": ["sein", "für das Projekt verantwortlich", "responsable du projet"],
  "die verantwortung": ["haben", "die Verantwortung", "la responsabilité"],
  "stolz auf": ["sein", "stolz auf meine Schwester", "fier de ma sœur"],
  "zufrieden sein mit": ["sein", "mit dem Plan zufrieden", "satisfait du plan"],
  "zufrieden mit": ["sein", "mit dem Plan zufrieden", "satisfait du plan"],
  "in gefahr sein": ["sein", "in Gefahr", "en danger"],
  "im gegensatz zu heute": ["sein", "im Gegensatz zu diesem Mädchen glücklich", "heureux contrairement à cette fille"],
};

const dtRelativesSujet = {
  lernen: ["lernt", "lernte", "a appris", "apprend", "apprenait"],
  helfen: ["hilft", "half", "a aidé", "aide", "aidait"],
  schlafen: ["schläft", "schlief", "a dormi", "dort", "dormait"],
  spielen: ["spielt", "spielte", "a joué", "joue", "jouait"],
  aufstehen: ["aufsteht", "aufstand", "s’est levé", "se lève", "se levait"],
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
  lesen: ["lerne ich neue Wörter", "j’apprends de nouveaux mots"],
  sehen: ["warte ich", "j’attends"],
  nehmen: ["gehe ich zur Haltestelle", "je vais à l’arrêt de bus"],
  spielen: ["bin ich im Park", "je suis au parc"],
  fahren: ["gehe ich zur Haltestelle", "je vais à l’arrêt de bus"],
  sein: ["bleibe ich zu Hause", "je reste à la maison"],
};

const dtFormesFrequentes = "bin bist ist sind seid war warst waren wart habe hast hat haben habt hatte hattest hatten hattet kann kannst können könnt konnte konntest konnten konntet muss musst müssen müsst musste mussten will willst wollen wollt wollte wollten darf darfst dürfen dürft durfte durften soll sollst sollen sollte sollen mag magst mögen mochte möchten möchte weiß weiss weißt wisst wissen wusste wussten sage sagst sagt sagten sagte komme kommst kommt kamen komm kommst gehe gehst geht ging gingst gingen mache machst macht machte machten lerne lernst lernt lernte lernten übe übst übt fragte frage fragst fragt weißt heißt heiße heißest heissen wohne wohnst wohnt wohnte esse isst esst essen aß aßen saß sitzt sitzt sitze saßen sehe siehst sieht seht sah sahen spreche sprichst spricht sprachen spricht spiele spielst spielt spielte schlafe schläfst schläft schlief wächst wuchs vergesse vergisst verlor verliert verstehe versteht verstand gibst gibt gebe gab nehme nimmst nimmt nahm bleibe bleibt blieb arbeitet arbeite arbeitest arbeitete lachen lacht regnet regnete stehe stehst steht stand standest steh ruf ruft rufe hörst hört höre passe passt passtest mögen wartest wartet fahre fährst fährt fuhr fuhrst werden werde wirst wird wurden wurde repariert schützt schütze verzichte verzichtet ändere ändert sensibilisieren sensibilisiert retten rette rettet ernähre ernährt entscheide entscheidet wünsche wünscht freut freue betrüge betrügt";

const dtLexiqueCommunPhrases = {
  mich: "me (accusatif)", mir: "à moi (datif)", dich: "te (accusatif)", dir: "à toi (datif)", sich: "se (réfléchi)",
  ihn: "le (accusatif)", ihm: "lui (datif)", ihnen: "à eux / à elles (datif)", uns: "nous (accusatif ou datif)",
  euch: "vous (accusatif ou datif)", wem: "à qui (datif)", wen: "qui (accusatif)",
  was: "ce que / quoi", wo: "où", wer: "qui", an: "à / préverbe", auf: "sur / préverbe", in: "dans", im: "dans le",
  mit: "avec", für: "pour", zu: "à / préverbe", nach: "vers / après", von: "de", und: "et", dass: "que", weil: "parce que",
  durch: "à travers", gegen: "contre", ohne: "sans", um: "autour de", bis: "jusqu’à", aus: "de (provenance)",
  außer: "sauf", bei: "chez", seit: "depuis", gegenüber: "en face de", wegen: "à cause de", trotz: "malgré",
  während: "pendant", statt: "au lieu de", außerhalb: "en dehors de", innerhalb: "à l’intérieur de",
  hinter: "derrière", neben: "à côté de", über: "au-dessus de", unter: "sous", vor: "devant", zwischen: "entre",
  wenn: "quand / si", heute: "aujourd’hui", gestern: "hier", früher: "avant", jetzt: "maintenant", hier: "ici",
  morgen: "demain", früh: "tôt", später: "plus tard", oft: "souvent", viel: "beaucoup", sehr: "très",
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
  nicht: "ne … pas", kein: "pas de", keinen: "pas de (accusatif)", keine: "pas de", neue: "nouveaux", wörter: "mots",
  nudeln: "pâtes", milch: "lait", tee: "thé", zeitung: "journal", tasche: "sac", haltestelle: "arrêt de bus",
  schuld: "responsable / en faute", verantwortlich: "responsable", verantwortung: "responsabilité", stolz: "fier",
  zufrieden: "satisfait", gefahr: "danger", weiter: "encore / continuer", satt: "rassasié", durst: "soif",
  vegan: "végan", tierisch: "d’origine animale", schädlich: "nuisible", fertig: "prêt",
  sagte: "disais / disait", gesagt: "dit", weiß: "sais / sait", wusste: "savais / savait", gewusst: "su",
  erzählt: "raconté", erzähle: "raconte", erzählte: "racontais", frage: "demande", gefragt: "demandé",
  gesucht: "cherché", suche: "cherche", suchte: "cherchais", bleibe: "reste", blieb: "restais", lerne: "apprends", lernt: "apprend",
  hilft: "aide", spielte: "jouait", spielt: "joue", schläft: "dort", sahen: "voyaient", waren: "étaient",
  durfte: "avais le droit / pouvais", dürfen: "avoir le droit", gemacht: "fait", mache: "fais", machte: "faisais",
  melde: "lève (dans « sich melden »)", zur: "à la (datif)", ausdruck: "expression",
};

const dtNomsCourantsPhrases = {
  der: { Streich: "la farce", Bus: "le bus", Schlüssel: "la clé", Brief: "la lettre", Lehrer: "le professeur",
    Plan: "le plan", Park: "le parc", Hund: "le chien", Junge: "le garçon", Tag: "le jour", Ort: "l’endroit",
    Mann: "l’homme", Anfang: "le début", Schluss: "la fin", Durst: "la soif", Ausdruck: "l’expression",
    Gegensatz: "le contraste", Hunger: "la faim", Vater: "le père", Freund: "l’ami", Film: "le film", Spaß: "le plaisir" },
  die: { Strafe: "la punition", Folgen: "les conséquences", Verantwortung: "la responsabilité",
    Frage: "la question", Antwort: "la réponse", Mutter: "la mère", Schwester: "la sœur", Pause: "la pause",
    Frau: "la femme", Zeit: "le temps", Gefahr: "le danger", Stadt: "la ville", Haltestelle: "l’arrêt de bus",
    Wörter: "les mots", Leute: "les gens", Ernährung: "l’alimentation", Erde: "la Terre", Umwelt: "l’environnement",
    Produkte: "les produits", Lehrerin: "la professeure", Freundin: "l’amie", Reise: "le voyage" },
  das: { Wort: "le mot", Projekt: "le projet", Kind: "l’enfant", Mädchen: "la fille", Ende: "la fin",
    Restaurant: "le restaurant", Fleisch: "la viande", Tiersterben: "la mortalité animale", Rad: "le vélo" },
};

const dtVerbesCourantsPhrases = {
  sein: ["être", "bin bist ist sind seid war warst waren wart gewesen"],
  haben: ["avoir", "habe hast hat habt haben hatte hattest hatten hattet gehabt"],
  können: ["pouvoir", "kann kannst könnt können konnte konntest konnten gekonnt"],
  dürfen: ["avoir le droit", "darf darfst dürft dürfen durfte durftest durften gedurft"],
  wollen: ["vouloir", "will willst wollt wollte wollten gewollt"],
  müssen: ["devoir", "muss musst müsst musste mussten gemusst"],
  sollen: ["devoir", "soll sollst sollt sollte sollten gesollt"],
  mögen: ["aimer", "mag magst mögt mochte mochten gemocht"],
  möchten: ["voudrais", "möchte möchtest möchten möchtet"],
  machen: ["faire", "mache machst macht machte machten gemacht"],
  fragen: ["demander", "frage fragst fragt fragte fragten gefragt"],
  sagen: ["dire", "sage sagst sagt sagte sagten gesagt"],
  erzählen: ["raconter", "erzähle erzählst erzählt erzählte erzählten"],
  suchen: ["chercher", "suche suchst sucht suchte gesucht"],
  "sich melden": ["lever la main", "melde meldest meldet meldete gemeldet"],
  üben: ["s’exercer", "übe übst übt übte geübt"],
  hören: ["entendre", "höre hörst hört hörte gehört"],
  rufen: ["appeler", "rufe rufst ruft rief gerufen"],
  aufstehen: ["se lever", "stehe stehst steht aufstehe aufstehst aufsteht stand aufstand aufgestanden"],
  einsteigen: ["monter", "steige steigst steigt einsteige einsteigst einsteigt stieg eingestiegen"],
  arbeiten: ["travailler", "arbeite arbeitest arbeitet arbeitete gearbeitet"],
  werden: ["devenir", "werde wirst wird werden werdet wurde wurden geworden"],
  heißen: ["s’appeler", "heiße heißt hieß hießen geheißen"],
  wohnen: ["habiter", "wohne wohnst wohnt wohnte gewohnt"],
  ändern: ["changer", "ändere änderst ändert änderte geändert"],
  ernähren: ["nourrir", "ernähre ernährst ernährt ernährte"],
  entscheiden: ["décider", "entscheide entscheidest entscheidet entschied entschieden"],
  verzichten: ["renoncer", "verzichte verzichtest verzichtet verzichtete"],
  sensibilisieren: ["sensibiliser", "sensibilisiere sensibilisierst sensibilisiert"],
  schützen: ["protéger", "schütze schützt schützte geschützt"],
  retten: ["sauver", "rette rettest rettet rettete gerettet"],
  wünschen: ["souhaiter", "wünsche wünschst wünscht wünschte gewünscht"],
  folgen: ["suivre", "folge folgst folgt folgte gefolgt"],
  vertrauen: ["faire confiance", "vertraue vertraust vertraut vertraute"],
  kennen: ["connaître", "kenne kennst kennt kannte gekannt"],
  fallen: ["tomber", "falle fällst fällt fiel gefallen"],
  fangen: ["attraper", "fange fängst fängt fing gefangen"],
  laufen: ["courir", "laufe läufst läuft lief gelaufen"],
  tragen: ["porter", "trage trägst trägt trug getragen"],
  treffen: ["rencontrer", "treffe triffst trifft traf getroffen"],
  waschen: ["laver", "wasche wäschst wäscht wusch gewaschen"],
  werfen: ["jeter", "werfe wirfst wirft warf geworfen"],
};

const dtVoyellesIrregulieresPhrases = {
  essen: ["isst", "isst"], fahren: ["fährst", "fährt"], fallen: ["fällst", "fällt"], empfehlen: ["empfiehlst", "empfiehlt"], empfangen: ["empfängst", "empfängt"], fangen: ["fängst", "fängt"],
  geben: ["gibst", "gibt"], helfen: ["hilfst", "hilft"], laufen: ["läufst", "läuft"], lesen: ["liest", "liest"],
  nehmen: ["nimmst", "nimmt"], schlafen: ["schläfst", "schläft"], sehen: ["siehst", "sieht"],
  sprechen: ["sprichst", "spricht"], tragen: ["trägst", "trägt"], treffen: ["triffst", "trifft"],
  vergessen: ["vergisst", "vergisst"], wachsen: ["wächst", "wächst"], waschen: ["wäschst", "wäscht"],
  werfen: ["wirfst", "wirft"], werden: ["wirst", "wird"], gefallen: ["gefällst", "gefällt"],
  geschehen: ["geschiehst", "geschieht"], verderben: ["verdirbst", "verdirbt"], können: ["kannst", "kann"], dürfen: ["darfst", "darf"],
  müssen: ["musst", "muss"], mögen: ["magst", "mag"], wollen: ["willst", "will"], wissen: ["weißt", "weiß"],
};

const dtAutresFormesFortes = {
  beginnen: ["beginne", "begann", "begonnen"], einsteigen: ["steige", "stieg", "eingestiegen"],
  empfangen: ["empfange", "empfing", "empfangen"], empfehlen: ["empfehle", "empfahl", "empfohlen"],
  entscheiden: ["entscheide", "entschied", "entschieden"], fallen: ["falle", "fiel", "gefallen"],
  fangen: ["fange", "fing", "gefangen"], heißen: ["heiße", "hieß", "geheißen"], laufen: ["laufe", "lief", "gelaufen"],
  gefallen: ["gefalle", "gefiel", "gefallen"], gelingen: ["gelinge", "gelang", "gelungen"], genießen: ["genieße", "genoss", "genossen"],
  geschehen: ["geschehe", "geschah", "geschehen"], gewinnen: ["gewinne", "gewann", "gewonnen"], verderben: ["verderbe", "verdarb", "verdorben"],
  rufen: ["rufe", "rief", "gerufen"], singen: ["singe", "sang", "gesungen"], sitzen: ["sitze", "saß", "gesessen"],
  stehen: ["stehe", "stand", "gestanden"], treffen: ["treffe", "traf", "getroffen"], waschen: ["wasche", "wusch", "gewaschen"],
  werfen: ["werfe", "warf", "geworfen"], ziehen: ["ziehe", "zog", "gezogen"],
};

const dtVerbesFortsPhrases = new Set("anrufen aufstehen beginnen betrügen bleiben einsteigen empfangen empfehlen entscheiden essen fahren fallen fangen fernsehen finden geben gefallen gehen gelingen genießen geschehen gewinnen helfen heißen kommen laufen lesen nehmen rufen schlafen schreiben sehen singen sitzen sprechen stehen tragen treffen trinken verderben vergessen verlieren verstehen wachsen waschen werfen ziehen zurückkommen".split(" "));
const dtVerbesFaiblesPhrases = new Set("ändern arbeiten aufhören beantworten bedeuten benutzen besichtigen besuchen bestellen bezahlen danken entschuldigen erklären erlauben erzählen folgen fragen glauben hören interessieren kaufen kochen lernen löschen machen melden öffnen passen planen reden reparieren retten sagen sammeln schenken schützen sensibilisieren spielen stellen suchen tanzen üben verdienen verkaufen verzichten vertrauen versuchen warten wohnen wünschen zahlen zuhören".split(" "));
const dtVerbesMixtesPhrases = new Set("brennen bringen denken kennen mitbringen nennen rennen senden wenden wissen".split(" "));
const dtVerbesModalitePhrases = new Set("dürfen können mögen möchten müssen sollen wollen".split(" "));
const dtVerbesIrreguliersPhrases = new Set(["haben", "sein", "werden"]);
const dtPreverbesSeparablesPhrases = new Set("abfahren abholen anfangen ankommen anrufen anschauen aufhören aufmachen aufräumen aufstehen ausgehen aussehen ausschalten einkaufen einschalten einsteigen fernsehen mitbringen mitkommen mitmachen vorbereiten vorlesen vorstellen wegfahren weggehen zuhören zumachen zurückgeben zurückgehen zurückkommen".split(" "));
const dtPreverbesInseparablesPhrases = new Set("beantworten bedeuten beginnen behalten bekommen benutzen beschreiben bestellen bestehen besuchen bezahlen betrügen empfangen empfehlen entscheiden entschuldigen entspannen erklären erlauben erkennen erreichen erleben erhalten erzählen gefallen gehören gelingen genießen geschehen gewinnen missverstehen verändern vereinbaren verderben verdienen vergessen vergleichen verkaufen verlassen verlieren vermissen versprechen verstehen versuchen zerstören zerbrechen".split(" "));

export function dtCaractereVerbe(lemme) {
  const type = dtVerbesModalitePhrases.has(lemme) ? "verbe de modalité" :
    dtVerbesIrreguliersPhrases.has(lemme) ? "verbe irrégulier" :
    dtVerbesMixtesPhrases.has(lemme) ? "verbe mixte" :
    dtVerbesFortsPhrases.has(lemme) ? "verbe fort" :
    dtVerbesFaiblesPhrases.has(lemme) ? "verbe faible" : "";
  const preverbe = dtPreverbesSeparablesPhrases.has(lemme) ? "préverbe séparable" :
    dtPreverbesInseparablesPhrases.has(lemme) ? "préverbe inséparable" : "";
  return { type, preverbe };
}

export const dtCasPrepositions = {
  accusatif: "durch für gegen ohne um bis",
  datif: "aus außer bei mit nach seit von zu gegenüber",
  génitif: "wegen trotz während statt außerhalb innerhalb",
  "accusatif ou datif selon le sens": "an auf hinter in neben über unter vor zwischen",
};

export const dtPrepositionsContractees = {
  am: "an dem", beim: "bei dem", im: "in dem", vom: "von dem", zum: "zu dem", zur: "zu der",
  ans: "an das", aufs: "auf das", fürs: "für das", ins: "in das",
};

export const dtExpressionsFigeesDeLieu = {
  "zu hause": "à la maison",
  "nach hause": "à la maison (direction)",
  "zu fuß": "à pied",
};

function dtFormesDeVerbePourAide(lemme, caractere, preverbe) {
  const infinitif = lemme.replace(/^sich /u, "");
  const base = preverbe ? infinitif.slice(preverbe.length) : infinitif;
  const action = Object.hasOwn(dtActionsPourLexique, infinitif) ? dtActionsPourLexique[infinitif] : null;
  const actionBase = Object.hasOwn(dtActionsPourLexique, base) ? dtActionsPourLexique[base] : null;
  const propres = Object.hasOwn(dtAutresFormesFortes, infinitif) ? dtAutresFormesFortes[infinitif] : null;
  const simples = Object.hasOwn(dtAutresFormesFortes, base) ? dtAutresFormesFortes[base] : null;
  const formes = action ?? propres ?? actionBase ?? simples;
  const [present, imparfait, participe] = formes ?? [];
  const changement = dtVoyellesIrregulieresPhrases[infinitif] ?? dtVoyellesIrregulieresPhrases[base];
  const premier = present ?? dtVerbesCourantsPhrases[lemme]?.[1].split(" ")[0] ?? (changement ? infinitif.replace(/en$/u, "e") : "");
  const radical = premier.replace(/e$/u, "");
  const presentComplet = premier && (changement ?? (caractere.type === "verbe fort" ? [
    radical + (/[sßxz]$/u.test(radical) ? "t" : /[dt]$/u.test(radical) ? "est" : "st"),
    radical + (/[dt]$/u.test(radical) ? "et" : "t"),
  ] : null));
  return { premier, presentComplet, imparfait, participe, preverbe };
}

export function dtLexiqueEnContexte(phrase, sources, {
  relative, constructions = [], casPrepositions = dtCasPrepositions, contractions = dtPrepositionsContractees, preverbs = [],
} = {}) {
  const traductions = new Map(Object.entries(dtLexiqueCommunPhrases));
  const noms = new Map();
  const ajouterNom = (terme, sens) => {
    const propre = dtFormeDeListe(terme);
    const nom = propre.match(/^(?:der|die|das) (\p{Lu}[\p{L}\p{M}-]*)$/u)?.[1];
    if (nom) {
      const def = sens.replace(/^du /, "le ").replace(/^de la /, "la ").replace(/^des /, "les ").replace(/^de l’/, "l’");
      noms.set(nom.toLowerCase(), [propre, def]);
    }
  };
  for (const [article, mots] of Object.entries(dtNomsCourantsPhrases)) {
    for (const [nom, sens] of Object.entries(mots)) ajouterNom(`${article} ${nom}`, sens);
  }
  for (const objets of Object.values(dtObjetsPhrases)) {
    for (const [nom, , sens] of objets) ajouterNom(nom, sens);
  }
  for (const [mot, sens] of sources) {
    const propre = dtCleMotPhrase(mot);
    traductions.set(propre, sens);
    ajouterNom(mot, sens);
  }
  const verbes = new Map();
  const ajouterVerbe = (lemme, sens, formes, preverbe) => {
    const caractere = dtCaractereVerbe(lemme.replace(/^sich /, ""));
    if (preverbe) {
      caractere.preverbe = "préverbe séparable";
      if (!caractere.type) caractere.type = dtCaractereVerbe(lemme.slice(preverbe.length)).type;
    }
    const aide = dtFormesDeVerbePourAide(lemme, caractere, preverbe);
    const flexions = [aide.premier, ...(aide.presentComplet || []), aide.imparfait, aide.participe].filter(Boolean);
    flexions.push(...["st", "en", "t"].map(fin => aide.imparfait ? aide.imparfait + fin : ""));
    if (preverbe) flexions.push(...flexions.filter(forme => forme && !forme.startsWith(preverbe)).map(forme => preverbe + forme));
    const fiche = { lemme, sens, caractere, ...aide };
    for (const forme of [lemme, ...flexions, ...formes]) {
      if (!forme) continue;
      if (!preverbe || preverbs.includes(preverbe) || forme.startsWith(preverbe)) {
        verbes.set(forme, fiche);
      }
    }
  };
  for (const [lemme, [sens, formes]] of Object.entries(dtVerbesCourantsPhrases)) {
    const preverbe = lemme === "aufstehen" ? "auf" : lemme === "einsteigen" ? "ein" : "";
    ajouterVerbe(lemme, sens, formes.split(" "), preverbe);
  }
  for (const [lemme, [present, imparfait, participe, , sens, , , , , , preverbe]] of Object.entries(dtActionsPourLexique)) {
    const radical = present.replace(/e$/, "");
    const formes = [present, imparfait, participe, radical + "st", radical + "t"];
    if (preverbe) formes.push(...formes.map(forme => preverbe + forme));
    ajouterVerbe(lemme, sens.replace(/^me /u, "se ").replace(/^m’/u, "s’"), formes, preverbe);
  }
  for (const [terme, sens] of sources) {
    const lemme = dtFormeDeListe(terme);
    if (verbes.has(lemme) || !/^\p{Ll}+(?:en|ern|eln|rn|ln)$/u.test(lemme) ||
        !/^(?:se\s+|s[’'])?\p{L}+(?:er|ir|re)\b/u.test(sens)) continue;
    const baseConnue = dtPreverbesSeparablesPhrases.has(lemme) &&
      Object.keys({ ...dtActionsPourLexique, ...dtAutresFormesFortes }).find(verbe => lemme !== verbe && lemme.endsWith(verbe));
    const preverbe = baseConnue ? lemme.slice(0, -baseConnue.length) : preverbs.find(prefixe => lemme.startsWith(prefixe));
    const infinitif = preverbe ? lemme.slice(preverbe.length) : lemme;
    const tige = infinitif.replace(/e?n$/u, "");
    const radical = /[dt]$/u.test(tige) ? tige + "e" : tige;
    ajouterVerbe(lemme, sens, [tige + "e", radical + "st", radical + "t"], preverbe);
  }
  const groupes = new Map(dtConnecteursPhrases.filter(([mot]) => mot.includes(" ")).map(([mot, fr]) => [mot.toLowerCase(), fr]));
  groupes.set("im gegensatz zu", "contrairement à");
  for (const [mot, fr] of Object.entries(dtExpressionsFigeesDeLieu)) groupes.set(mot, fr);
  for (const [mot, fr] of dtConnecteursPhrases) traductions.set(mot.toLowerCase(), fr);
  const locutions = [...groupes.keys()].join("|");
  const motsEtLocutions = new RegExp(String.raw`„[^“]+“|(?<!\p{L})(?:${locutions})(?!\p{L})|[\p{L}\p{M}\d]+(?:[-’'][\p{L}\p{M}\d]+)*`, "giu");
  const segmente = [...phrase.matchAll(motsEtLocutions)];
  const virguleRelative = relative ? [...phrase.matchAll(/„[^“]*“|"[^"]*"|(,)/gu)].filter(mot => mot[1]).at(-1)?.index : null;
  const debutRelative = virguleRelative == null ? -1 : segmente.findIndex(mot => mot.index > virguleRelative);
  const indicePronom = debutRelative < 0 ? -1 : debutRelative + Number(Boolean(relative.preposition));
  const roles = dtRepererVerbes(phrase);
  const texteHorsCitation = dtTexteHorsCitation(phrase);
  const prepositions = new Set(Object.values(casPrepositions).join(" ").split(/\s+/u));
  const memeProposition = (a, b) => {
    const [gauche, droite] = a.index < b.index ? [a, b] : [b, a];
    return !/[,;.!?]|\b(?:und|denn|aber|weil|wenn|dass|ob)\b/iu.test(
      texteHorsCitation.slice(gauche.index + gauche[0].length, droite.index));
  };
  const pronomComplement = (cle, index) => {
    if (!/^(?:es|sie|ihr)$/u.test(cle)) return null;
    const courant = segmente[index];
    const precedent = segmente[index - 1];
    const suivant = segmente[index + 1];
    const avecPreposition = precedent && prepositions.has(precedent[0].toLowerCase()) && memeProposition(precedent, courant);
    const autreSujet = segmente.some((mot, i) => i !== index && /^(?:ich|du|er|wir|man)$/iu.test(mot[0]) &&
      memeProposition(mot, courant));
    if (cle === "ihr") {
      const nomPossede = suivant && memeProposition(courant, suivant) &&
        (/^\p{Lu}/u.test(suivant[0]) || (/\p{Ll}(?:e|er|es|en|em)$/u.test(suivant[0]) &&
          /^\p{Lu}/u.test(segmente[index + 2]?.[0] ?? "") && memeProposition(courant, segmente[index + 2])));
      return !nomPossede && (avecPreposition || autreSujet) ? ["ihr", "lui (datif)"] : null;
    }
    if (!avecPreposition && !autreSujet) return null;
    return [cle, cle === "sie" ? "la / les / vous (accusatif)" : "le (accusatif)"];
  };
  const demonstratif = /^dies(?:er|es|e|em|en)$/u;
  const datives = new Set((casPrepositions.datif ?? "").split(/\s+/u).filter(Boolean));
  const mettreAuDatif = segmente.some(([mot], index) => {
    const cle = dtCleMotPhrase(mot);
    if (!demonstratif.test(cle)) return false;
    const precedent = segmente[index - 1]?.[0].toLowerCase().split(/\s+/u).at(-1);
    return cle === "diesem" || datives.has(precedent) || precedent === "zu";
  });
  const dejaVus = new Set();
  return segmente.flatMap(([mot], index) => {
    if (index === indicePronom) return [];
    const cle = dtCleMotPhrase(mot.replace(/[„“]/g, ""));
    const pronom = pronomComplement(cle, index);
    if (/^(?:ich|du|er|sie|es|wir|ihr|man|der|die|das|dem|den|des|ein(?:e|em|en|er|es)?|(?:mein|dein|sein|ihr|unser|euer)(?:e|em|en|er|es))$/u.test(cle) &&
        !pronom && !roles.has(segmente[index].index)) return [];
    const sansGuillemets = mot.replace(/[„“]/g, "");
    const nom = /^(?:(?:der|die|das) )?\p{Lu}/u.test(sansGuillemets) ? noms.get(cle.replace(/^(?:der|die|das) /, "")) : null;
    const verbe = !/^\p{Lu}/u.test(mot) || index === 0 ? verbes.get(cle) : null;
    let infinitif = null;
    if (verbe) {
      const { lemme, sens, caractere, premier, presentComplet, imparfait, participe, preverbe } = verbe;
      const forme = preverbe && cle.startsWith(preverbe) ? cle.slice(preverbe.length) : cle;
      const passe = (imparfait && [imparfait, imparfait + "st", imparfait + "en", imparfait + "t"].includes(forme)) ||
        (participe && (cle === participe || forme === participe));
      const suite = preverbe ? " " + preverbe : "";
      let libelle = lemme;
      if (passe && caractere.type === "verbe fort" && imparfait && participe) {
        const participeComplet = preverbe && !participe.startsWith(preverbe) ? preverbe + participe : participe;
        libelle = `${lemme} / ${imparfait}${suite} / ${participeComplet}`;
      }
      const auPresent = presentComplet && ([premier, ...presentComplet].includes(forme) ||
        (cle === lemme && roles.get(segmente[index].index) === "conjugue"));
      if (!passe && auPresent) {
        libelle += ` · ich ${premier}${suite} · du ${presentComplet[0]}${suite} · er/sie/es ${presentComplet[1]}${suite}`;
      }
      infinitif = [libelle, sens, caractere];
    }
    const preposition = Object.hasOwn(contractions, cle) ? contractions[cle].split(" ")[0] : cle;
    const casGeneral = Object.entries(casPrepositions).find(([, preps]) => preps.split(" ").includes(preposition))?.[0];
    const casContexte = constructions.find(([terme]) => terme === cle || terme.startsWith(cle + " (") ||
      terme.endsWith(" " + preposition))?.[1];
    if (preverbs.includes(cle) && !casContexte && (!segmente[index + 1] || /[,;.!?]/.test(
      phrase.slice(segmente[index].index + mot.length, segmente[index + 1].index)))) return [];
    let entree = demonstratif.test(cle)
      ? ["dieser / dieses / diese" + (mettreAuDatif ? " → mettre au datif" : ""), "ce / cette"]
      : pronom ?? nom ?? infinitif;
    if (!entree && groupes.has(cle)) {
      entree = [cle === "im gegensatz zu" ? "im Gegensatz zu + datif" : mot, groupes.get(cle)];
    } else if (!entree && casGeneral && (casContexte || cle !== "bis" && cle !== "während")) {
      const cas = casContexte ?? casGeneral;
      entree = [preposition + " + " + cas, traductions.get(preposition) ?? traductions.get(cle) ?? "Préposition"];
    } else if (!entree && !roles.has(segmente[index].index)) {
      const adjectif = cle.replace(/(?:em|en|er|es|e)$/u, "");
      const sensAdjectif = Object.hasOwn(dtAdjectifsPhrases, adjectif) || ["vegan", "tierisch", "gut"].includes(adjectif);
      const sens = traductions.get(cle) ?? (sensAdjectif ? traductions.get(adjectif) ?? dtAdjectifsPhrases[adjectif] : null);
      if (sens) entree = [sensAdjectif ? adjectif : sansGuillemets, sens];
    }
    if (!entree || dejaVus.has(entree[0])) return [];
    dejaVus.add(entree[0]);
    return [entree];
  }).sort((a, b) => a[1].localeCompare(b[1], "fr"));
}

export function dtRepererVerbes(texte) {
  texte = dtTexteHorsCitation(texte);
  const finies = new Set(dtFormesFrequentes.split(/\s+/));
  for (const formes of Object.values(dtVoyellesIrregulieresPhrases)) {
    for (const forme of formes) finies.add(forme);
  }
  for (const [lemme, [present, imparfait, , , , , , , , , preverbe]] of Object.entries(dtActionsPourLexique)) {
    finies.add(lemme);
    finies.add(present);
    finies.add(imparfait);
    if (preverbe) {
      finies.add(preverbe + present);
      finies.add(preverbe + imparfait);
    }
  }
  for (const forme of ["danke", "besuche", "suche", "melde", "erzähle", "erzählte", "erzählt", "lernt", "hilft", "half", "lernte", "schläft", "schlief"]) {
    finies.add(forme);
  }
  for (const forme of "aufstehe aufstehst aufsteht einsteige einsteigst einsteigt anrufe anrufst anruft zuhöre zuhörst zuhört versuche versucht versuchen versuchte".split(" ")) finies.add(forme);
  const infinitifs = new Set([...Object.keys(dtActionsPourLexique), "aufstehen", "einsteigen", "bleiben", "mögen", "müssen", "wollen", "dürfen", "sollen", "können"]);
  const participes = new Set(Object.values({ ...dtAutresFormesFortes, ...dtActionsPourLexique }).map(action => action[2]));
  const auxiliaires = "habe hast hat haben habt hatte hattest hatten bin bist ist sind seid war warst waren".split(" ");
  const modal = /^(?:kann(?:st)?|könn(?:en|t)|konnt(?:e|est|en|et)|muss(?:t)?|müss(?:en|t)|musst(?:e|est|en|et)|will(?:st)?|woll(?:en|t|te|ten)|möcht(?:e|est|en|et)|darf(?:st)?|dürf(?:en|t)|durft(?:e|en)|soll(?:st|en|t|te|ten))$/;
  const roles = new Map();
  let debut = 0;
  const coupures = Array.from(texte.matchAll(/[,.!?;]+|\b(?:und|denn|aber|weil|wenn|dass)\s+(?=(?:ich|du|er|sie|es|wir|ihr|man|der|die|das)\b)/gi));
  for (const coupure of [...coupures, { 0: "", index: texte.length }]) {
    const proposition = texte.slice(debut, coupure.index);
    const positionDebut = debut;
    debut = coupure.index + coupure[0].length;
    const mots = Array.from(proposition.matchAll(/\p{L}+/gu)).map(mot => ({
      cle: mot[0].toLowerCase().replace(/^wei(?:ss|b)(t?)$/, "weiß$1"), chaine: mot[0], position: positionDebut + mot.index,
    }));
    if (mots.length < 2) continue;
    const auxPresent = mots.some(({ cle }) => auxiliaires.includes(cle));
    const modalPresent = mots.some(({ cle }) => modal.test(cle));
    const doubleInfinitif = auxPresent && mots.some(({ cle }) => /^(?:können|wollen|müssen|dürfen|sollen)$/.test(cle));
    const ouverts = [...mots].reverse().filter(({ chaine }) => !/^\p{Lu}/u.test(chaine));
    const verbeConnu = (doubleInfinitif ? null : ouverts.find(({ cle }) => modal.test(cle))) ??
      ouverts.find(({ cle }) => auxiliaires.includes(cle)) ?? ouverts.find(({ cle }) => finies.has(cle));
    const participeConnu = ouverts.some(({ cle }) => participes.has(cle));
    const auxiliaireProbable = !verbeConnu && participeConnu ? ouverts.find(({ cle }) =>
      !participes.has(cle) && auxiliaires.some(forme => dtCoquilleSurForme(cle, forme))) : null;
    const verbe = verbeConnu ?? auxiliaireProbable;
    if (!verbe) continue;
    roles.set(verbe.position, "conjugue");
    for (const [index, { cle, chaine, position }] of mots.entries()) {
      if (position === verbe.position || /^\p{Lu}/u.test(chaine)) continue;
      if ((auxPresent || auxiliaireProbable) && !doubleInfinitif && (participes.has(cle) || /^(?:(?:\p{Ll}*ge|be|emp|ent|er|ver|zer)\p{Ll}*(?:t|en)|\p{Ll}+iert)$/u.test(cle))) {
        roles.set(position, "participe");
      } else if ((infinitifs.has(cle) && (modalPresent || doubleInfinitif || mots[index - 1]?.cle === "zu")) ||
          /^(?:aufzustehen|anzurufen|einzusteigen|zuzuhören)$/.test(cle)) {
        roles.set(position, "infinitif");
      }
    }
  }
  return roles;
}

export function dtVerbeAvecErreurDeTemps(attendu, saisi) {
  const correspond = (forme, modele) => reponseSelonCasse(forme, modele, "indifferente", true);
  for (const [lemme, [present, preterit]] of Object.entries(dtActionsPourLexique)) {
    const presentConnu = forme => [present, lemme, ...(dtVoyellesIrregulieresPhrases[lemme] ?? [])]
      .some(modele => correspond(forme, modele));
    if ((correspond(attendu, preterit) && presentConnu(saisi)) ||
        (correspond(saisi, preterit) && presentConnu(attendu))) return lemme;
  }
  return "";
}

function dtAfficherVerbes(texte, souligner = false, autresRoles = new Map(), colorerConjugues = true) {
  const roles = dtRepererVerbes(texte);
  return Array.from(texte.matchAll(/\p{L}+|[^\p{L}]+/gu), mot => {
    const role = autresRoles.get(mot.index) ?? roles.get(mot.index);
    if (!role) return esc(mot[0]);
    const motAffiche = esc(mot[0]);
    const contenu = souligner && role === "conjugue" ? `<u>${motAffiche}</u>` : motAffiche;
    return role === "conjugue" && !colorerConjugues ? contenu : `<mark class="dt-verbe-${role}">${contenu}</mark>`;
  }).join("");
}

function dtReponseVerbes(champ, sortie) {
  const texte = champ.value.trim();
  const complete = dtRepererVerbes(texte).size > 0;
  sortie.hidden = !complete;
  sortie.innerHTML = complete ? dtAfficherVerbes(texte) : "";
}

function dtFormeDeListe(texte) {
  return sansIndicationsPluriel(texte).replace(/\s*\+\s*(?:akkusativ|accusatif|dativ|datif|akk\.?|[adg])$/iu, "")
    .trim().replace(/\s+/g, " ");
}

function dtCleMotPhrase(texte) { return dtFormeDeListe(texte).toLowerCase(); }

function dtJoindrePhrase(...parties) {
  return parties.filter(Boolean).join(" ");
}

function dtPhraseBilingue(allemand, francais, index, regle, variantes = [], sujet = "") {
  return { phrase: dtMajusculeInitiale(allemand), francais: dtMajusculeInitiale(francais), index, regle,
    variantes: variantes.map(dtMajusculeInitiale), sujet };
}

export function dtContexteThemen(data, indices) {
  const partie = new Set(indices);
  const mots = [...indices, ...data.keys()];
  const noms = new Map();
  const verbes = new Map();
  const traductions = new Map(Object.values(dtObjetsPhrases).flat().map(([nom, , fr]) => [nom, fr]));
  for (const index of new Set(mots)) {
    const [allemand, francais] = data[index];
    const mot = dtFormeDeListe(allemand);
    const cle = dtCleMotPhrase(mot);
    const verbe = dtLocutionsPhrases[cle] ?? cle;
    if (Object.hasOwn(dtAssociationsThemen, verbe) && !verbes.has(verbe)) verbes.set(verbe, partie.has(index) ? 2 : 1);
    const nom = mot.match(/^(der|die|das) (\p{Lu}[\p{L}\p{M}-]*)$/u);
    if (!nom || noms.has(cle)) continue;
    const [nominatif, article, radical] = nom;
    const sens = dtSansPoint(francais).split(/\s+\/\s+|\s*;\s*/u)[0].trim();
    const traduction = /^(?:(?:le|la|les|un|une|des|du|de la)\s|(?:l|de l)[’'])/iu.test(sens) ? sens :
      dtNomsCourantsPhrases[article]?.[radical] ?? traductions.get(nominatif);
    if (!traduction) continue;
    noms.set(cle, { radical: radical.toLowerCase(), mot: radical, actif: partie.has(index),
      groupe: [nominatif, article === "der" ? "den " + radical : nominatif, traduction] });
  }
  return { noms, verbes };
}

function dtSceneThemen(allemand, contexte, exercice, rang, niveau) {
  const cle = dtCleMotPhrase(allemand);
  const verbeCible = dtLocutionsPhrases[cle] ?? cle;
  const nomCible = contexte.noms.get(cle);
  const verbesA1 = dtVerbesA1Phrases.split(" ").concat(dtVerbesThemenA1);
  let choix = null;
  for (const [verbe, listeNoms] of Object.entries(dtAssociationsThemen)) {
    if (niveau === "A1" && !verbesA1.includes(verbe)) continue;
    const autorises = listeNoms.split(" ");
    const verbeEtudie = verbe === verbeCible;
    if (!verbeEtudie && !autorises.includes(nomCible?.radical)) continue;
    const compatibles = [...contexte.noms.values()].filter(nom => autorises.includes(nom.radical));
    if (!compatibles.length || !verbeEtudie && !compatibles.includes(nomCible)) continue;
    const actifs = compatibles.filter(nom => nom.actif);
    const principaux = actifs.length ? actifs : compatibles;
    const premier = verbeEtudie ? principaux[rang % principaux.length] : nomCible;
    const complementaires = actifs.filter(nom => nom !== premier &&
      (verbe !== "spielen" || Object.hasOwn(dtJeuxThemen, nom.radical) === Object.hasOwn(dtJeuxThemen, premier.radical)));
    const second = verbe !== "fahren" && exercice !== "relatives" && exercice !== "chaine" && complementaires.length
      ? complementaires[rang % complementaires.length] : null;
    const score = (contexte.verbes.get(verbe) ?? 0) * 2 + Number(premier.actif) + Number(Boolean(second));
    if (choix && choix.score >= score) continue;
    const objets = [premier, second].filter(Boolean).map(nom => {
      if (verbe === "fahren") {
        const article = nom.groupe[0].startsWith("die ") ? "der" : "dem";
        return [`mit ${article} ${nom.mot}`, dtTransportsThemen[nom.radical]];
      }
      if (verbe === "spielen" && Object.hasOwn(dtJeuxThemen, nom.radical)) return [nom.mot, dtJeuxThemen[nom.radical]];
      return nom.groupe.slice(1);
    });
    const avecArticle = verbe !== "fahren" && !(verbe === "spielen" && Object.hasOwn(dtJeuxThemen, premier.radical));
    choix = { score, verbe, action: dtActionsPourLexique[verbe], nom: avecArticle ? premier.groupe : null,
      complement: objets.map(([de]) => de).join(" und "), traduction: objets.map(([, fr]) => fr).join(" et ") };
  }
  return choix;
}

function dtActionPourMot(data, index, vocabulaire, rang, niveau) {
  const [allemand, francais] = data[index];
  const cle = dtCleMotPhrase(allemand);
  const connecteur = dtConnecteursPhrases.find(([mot]) => dtCleMotPhrase(mot) === cle &&
    (niveau !== "A1" || ["zuerst", "dann", "danach", "also", "denn", "aber"].includes(cle)));
  const verbes = (niveau === "A1" ? dtVerbesA1Phrases : dtVerbesA2Phrases).split(" ");
  const objet = Object.entries(dtObjetsPhrases).find(([verbe, objets]) =>
    (!niveau || verbes.includes(verbe)) && objets.some(([nom]) => dtCleMotPhrase(nom) === cle));
  const lesNoms = objet?.[1].find(([nom]) => dtCleMotPhrase(nom) === cle);
  if (Object.hasOwn(dtAdjectifsPhrases, cle)) {
    return { verbe: "sein", action: dtActionsPhrases.sein, complement: cle, traduction: dtAdjectifsPhrases[cle] };
  }
  if ((!niveau || niveau === "A2" && dtPredicatsA2Phrases.has(cle)) && Object.hasOwn(dtPredicatsPhrases, cle)) {
    const [verbe, complement, traduction] = dtPredicatsPhrases[cle];
    return { verbe, action: dtActionsPhrases[verbe], complement, traduction };
  }
  const lexeme = dtLocutionsPhrases[cle] ?? cle;
  const actionConnue = Object.hasOwn(dtActionsPhrases, lexeme) && (!niveau || verbes.includes(lexeme));
  const verbe = objet?.[0] ?? (actionConnue ? lexeme : "lernen");
  const action = dtActionsPhrases[verbe];
  const dejaVus = (dtObjetsPhrases[verbe] ?? []).filter(([nom]) => vocabulaire.has(dtCleMotPhrase(nom)));
  const objetDeClasse = dejaVus.length ? dejaVus[rang % dejaVus.length] : null;
  let complement = lesNoms?.[1] ?? objetDeClasse?.[1] ?? action[8];
  let traduction = lesNoms?.[2] ?? objetDeClasse?.[2] ?? action[9];
  if (!connecteur && !objet && !actionConnue) {
    const entree = dtFormeDeListe(allemand);
    const plusieursMots = entree.replace(/^(?:der|die|das) /i, "").includes(" ");
    complement = `${plusieursMots ? "den Ausdruck" : "das Wort"} „${entree}“`;
    traduction = `${plusieursMots ? "l’expression" : "le mot"} « ${dtSansPoint(francais)} »`;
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

function dtConstruireRelative(scene, temps, rang, conjugue, suite, traduction, clause, traductionClause) {
  const montrer = temps === "imparfait" ? "Das war" : "Das ist";
  const montrerFr = temps === "imparfait" ? "C’était" : "C’est";
  const sansComplementFr = () => traduction.endsWith(scene.traduction)
    ? traduction.slice(0, -scene.traduction.length).trimEnd() : traduction;
  const sansComplement = () => suite.startsWith(scene.complement) ? suite.slice(scene.complement.length).trimStart() : suite;
  if (scene.nom && !scene.connecteur) {
    const [nom, , nomFr] = scene.nom;
    const article = nom.split(" ")[0];
    const pronom = scene.verbe === "helfen" ? (article === "die" ? "der" : "dem") : (article === "der" ? "den" : article);
    const actionFr = sansComplementFr();
    const relatifFr = /^[aeiouyàâéèêëîïôùû]/i.test(actionFr) ? "qu’" : "que ";
    const nomDefini = nomFr.replace(/^du /, "le ").replace(/^de la /, "la ").replace(/^des /, "les ").replace(/^de l’/, "l’");
    const pluriel = nom === "die Nudeln";
    const debut = pluriel ? (temps === "imparfait" ? "Das waren" : "Das sind") : montrer;
    const debutFr = pluriel ? (temps === "imparfait" ? "C’étaient" : "Ce sont") : montrerFr;
    const cas = scene.verbe === "helfen" ? "datif" : "accusatif";
    return [`${debut} ${nom}, ${dtJoindrePhrase(pronom, "ich", sansComplement(), conjugue)}`,
      `${debutFr} ${nomDefini} ${relatifFr}${actionFr}`, { texte: `${article} · ${cas}` }];
  }
  if (scene.verbe === "sprechen") {
    return [`${montrer} Tom, ${dtJoindrePhrase("mit dem ich", sansComplement(), conjugue)}`,
      `${montrerFr} Tom, avec qui ${sansComplementFr()}`, { texte: "der · datif après mit", preposition: true }];
  }
  const modeleSujet = !scene.connecteur && Object.hasOwn(dtRelativesSujet, scene.verbe) && dtRelativesSujet[scene.verbe];
  if (modeleSujet && (rang % 3 === 0 || scene.verbe === "aufstehen")) {
    const [present, imparfait, passeFr, presentFr, imparfaitFr] = modeleSujet;
    const aux = scene.action[3] === "bin" ? "ist" : "hat";
    const fin = temps === "passe" ? dtJoindrePhrase(scene.action[2], aux) : temps === "imparfait" ? imparfait : present;
    const sens = temps === "passe" ? passeFr : temps === "imparfait" ? imparfaitFr : presentFr;
    return [`${montrer} der Junge, ${dtJoindrePhrase("der", scene.complement, fin)}`,
      `${montrerFr} le garçon qui ${dtJoindrePhrase(sens, scene.traduction)}`, { texte: "der · nominatif" }];
  }
  if (["sehen", "lesen", "essen", "trinken", "schreiben", "verstehen", "finden", "kaufen"].includes(scene.verbe)) {
    return [`${montrer} das, ${dtJoindrePhrase("was ich", sansComplement(), conjugue)}`,
      `${montrerFr} ce que ${sansComplementFr()}`, { texte: "Relatif neutre après das · accusatif" }];
  }
  return [`${montrer} der Ort, wo ${clause}`, `${montrerFr} l’endroit où ${traductionClause}`,
    { texte: "Relatif de lieu · forme invariable" }];
}

export function dtNouvellePhrase(data, index, temps, exercice, rang, motsDisponibles = [], modele = null, niveau = "", themen = null) {
  const [allemand] = data[index];
  const cle = dtCleMotPhrase(allemand);
  const infinitif = exercice === "infinitif" || exercice === "modal";
  const vocabulaire = motsDisponibles instanceof Set ? motsDisponibles : new Set(motsDisponibles.map(([mot]) => dtCleMotPhrase(mot)));
  const sceneThemen = themen && dtSceneThemen(allemand, themen, exercice, rang, niveau);
  const scene = sceneThemen ?? dtActionPourMot(data, index, vocabulaire, rang, niveau);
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
    if (niveau !== "A1" && cle.startsWith("im gegensatz zu")) {
      return dtPhraseBilingue("Im Gegensatz zu diesem Mädchen ist dieser Junge glücklich",
        "Contrairement à cette fille, ce garçon est heureux", index, "principale", [], "dieser Junge");
    }
    if (modele && !sceneThemen) return { ...modele, index };
  }
  if (exercice === "connecteurs" && temps === "present" && modele && !sceneThemen) return { ...modele, index };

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
    const variante = scene.nom && !scene.connecteur && suite.startsWith(scene.complement)
      ? [dtJoindrePhrase(scene.complement, conjugue, sujet, tempsDe, suite.slice(scene.complement.length).trim())] : [];
    return dtPhraseBilingue(`${tempsDe} ${inversion}`, `${tempsFr}, ${traduction}`, index, principale, variante, sujet);
  }

  const liaison = scene.connecteur?.[0];
  const ajout = liaison === "denn" || liaison === "aber" ? "" : scene.connecteur?.[0] ?? "";
  const sensDansLaPhrase = { deshalb: "pour cette raison", allerdings: "pourtant", also: "donc" };
  const ajoutFr = scene.connecteur && ajout ? sensDansLaPhrase[ajout] ?? scene.connecteur[1] : "";
  const clause = dependante;
  const suiteContexte = scene.verbe === "aufstehen" ? dtSuiteReveil :
    sceneThemen && Object.hasOwn(dtSuitesThemen, scene.verbe) ? dtSuitesThemen[scene.verbe] : null;
  const finContexte = suiteContexte && (temps === "imparfait" ? [suiteContexte[1], suiteContexte[3]] : [suiteContexte[0], suiteContexte[2]]);
  const avecLiaison = (phrase, francais, regle, variantes = [], sujet = "") => {
    if (liaison === "denn" || liaison === "aber") {
      const amorce = liaison === "denn" ? "Ich frage" : "Ich bin müde";
      const amorceFr = liaison === "denn" ? "Je demande, car " : "Je suis fatigué, mais ";
      const suiteDe = phrase.replace(/^Das\b/, "das");
      const suiteFr = francais.replace(/^(?:C’est|C’était|Ce sont|C’étaient)/, dtMinusculeInitiale);
      return dtPhraseBilingue(`${amorce}, ${liaison} ${suiteDe}`, amorceFr + suiteFr, index, regle);
    }
    if (ajout && (regle === "relative" || regle === "chaine")) {
      const [sujet, verbe, ...reste] = phrase.split(" ");
      const tete = sujet === "Das" ? "das" : sujet;
      return dtPhraseBilingue(dtJoindrePhrase(ajout, verbe, tete, reste.join(" ")),
        `${ajoutFr}, ${dtMinusculeInitiale(francais)}`, index, regle);
    }
    return dtPhraseBilingue(phrase, francais, index, regle, variantes, sujet);
  };
  if (exercice === "relatives") {
    const [allemande, francaise, indiceRelatif] = dtConstruireRelative(scene, temps, rang, conjugue, suite, traduction, clause, traduction);
    return { ...avecLiaison(allemande, francaise, "relative"), indiceRelatif };
  }
  if (exercice === "chaine") {
    if (temps === "imparfait") return avecLiaison(`Tom sagte, dass er wusste, dass ${clause}`,
      `Tom disait qu’il savait que ${traduction}`, "chaine", [`Dass er wusste, dass ${clause}, sagte Tom`]);
    if (temps === "passe") {
      const question = avecLiaison(`Tom hat gesagt, dass er gewusst hat, dass ${clause}`,
        `Tom a dit qu’il savait que ${traduction}`, "chaine", [`Dass er gewusst hat, dass ${clause}, hat Tom gesagt`]);
      return { ...question, variantes: [...question.variantes, ...[question.phrase, ...question.variantes]
        .map(phrase => phrase.replace(/\ber gewusst hat(?=, dass\b)/u, "er wusste"))] };
    }
    return avecLiaison(`Tom sagt, dass er weiß, dass ${clause}`, `Tom dit qu’il sait que ${traduction}`, "chaine",
      [`Dass er weiß, dass ${clause}, sagt Tom`]);
  }
  if (rang % 3 === 0) {
    if (finContexte) {
      return avecLiaison(`wenn ${clause}, ${finContexte[0]}`, `quand ${traduction}, ${finContexte[1]}`,
        ["subordonneeEnTete", subordonnee], [], "ich");
    }
    const conclusion = temps === "imparfait" ? "machte ich eine Pause" : "mache ich eine Pause";
    const principale = ajout ? conclusion.replace("ich ", `ich ${ajout} `) : conclusion;
    const pause = dtJoindrePhrase("je", temps === "imparfait" ? "faisais" : "fais", ajoutFr, "une pause");
    return avecLiaison(`wenn ${clause}, ${principale}`, `quand ${traduction}, ${pause}`,
      ["subordonneeEnTete", subordonnee], [], "ich");
  }
  if (rang % 3 === 1) {
    const [conclusion, sens] = finContexte ?? (niveau && temps === "imparfait" ? ["blieb ich zu Hause", "je restais à la maison"]
      : niveau ? ["bleibe ich zu Hause", "je reste à la maison"]
      : temps === "imparfait" ? ["erzählte ich es Tom", "j’en parlais à Tom"]
      : dtSuitesAvecWeil[scene.verbe] ?? ["erzähle ich es Tom", "je le raconte à Tom"]);
    if (ajout) {
      const [verbe, sujet, ...reste] = conclusion.split(" ");
      const principale = dtJoindrePhrase(sujet, verbe, ajout, reste.join(" "));
      const sensAvecAjout = sens.replace(/^((?:je (?:ne )?|j’)\S+)(?= |$)/u, (_, groupe) => `${groupe} ${ajoutFr}`);
      return avecLiaison(`${principale}, weil ${clause}`, `${sensAvecAjout} parce que ${traduction}`, subordonnee);
    }
    return avecLiaison(`weil ${clause}, ${conclusion}`, `parce que ${traduction}, ${sens}`,
      ["subordonneeEnTete", subordonnee], [], "ich");
  }
  if (ajout) return avecLiaison(`${ajout} sage ich, dass ${clause}`, `${ajoutFr}, je dis que ${traduction}`, subordonnee);
  return avecLiaison(`ich sage, dass ${clause}`, `je dis que ${traduction}`, subordonnee,
    [`Dass ${clause}, sage ich`]);
}

export const scriptExercicesPhrases = `
const dtTempsPhrases = ${JSON.stringify(dtTempsPhrases)};
const dtConnecteursPhrases = ${JSON.stringify(dtConnecteursPhrases)};
const dtVerbesA1Phrases = ${JSON.stringify(dtVerbesA1Phrases)};
const dtVerbesA2Phrases = ${JSON.stringify(dtVerbesA2Phrases)};
const dtPredicatsA2Phrases = new Set(${JSON.stringify([...dtPredicatsA2Phrases])});
const dtActionsPhrases = ${JSON.stringify(dtActionsPhrases)};
const dtActionsThemen = ${JSON.stringify(dtActionsThemen)};
const dtActionsPourLexique = { ...dtActionsPhrases, ...dtActionsThemen };
const dtAssociationsThemen = ${JSON.stringify(dtAssociationsThemen)};
const dtVerbesThemenA1 = ${JSON.stringify(dtVerbesThemenA1)};
const dtJeuxThemen = ${JSON.stringify(dtJeuxThemen)};
const dtTransportsThemen = ${JSON.stringify(dtTransportsThemen)};
const dtSuitesThemen = ${JSON.stringify(dtSuitesThemen)};
const dtSuiteReveil = ${JSON.stringify(dtSuiteReveil)};
const dtObjetsPhrases = ${JSON.stringify(dtObjetsPhrases)};
const dtLocutionsPhrases = ${JSON.stringify(dtLocutionsPhrases)};
const dtPredicatsPhrases = ${JSON.stringify(dtPredicatsPhrases)};
const dtRelativesSujet = ${JSON.stringify(dtRelativesSujet)};
const dtAdjectifsPhrases = ${JSON.stringify(dtAdjectifsPhrases)};
const dtSuitesAvecWeil = ${JSON.stringify(dtSuitesAvecWeil)};
const dtFormesFrequentes = ${JSON.stringify(dtFormesFrequentes)};
const dtLexiqueCommunPhrases = ${JSON.stringify(dtLexiqueCommunPhrases)};
const dtExpressionsFigeesDeLieu = ${JSON.stringify(dtExpressionsFigeesDeLieu)};
const dtCasPrepositions = ${JSON.stringify(dtCasPrepositions)};
const dtPrepositionsContractees = ${JSON.stringify(dtPrepositionsContractees)};
const dtNomsCourantsPhrases = ${JSON.stringify(dtNomsCourantsPhrases)};
const dtVerbesCourantsPhrases = ${JSON.stringify(dtVerbesCourantsPhrases)};
const dtVoyellesIrregulieresPhrases = ${JSON.stringify(dtVoyellesIrregulieresPhrases)};
const dtAutresFormesFortes = ${JSON.stringify(dtAutresFormesFortes)};
const dtVerbesFortsPhrases = new Set(${JSON.stringify([...dtVerbesFortsPhrases])});
const dtVerbesFaiblesPhrases = new Set(${JSON.stringify([...dtVerbesFaiblesPhrases])});
const dtVerbesMixtesPhrases = new Set(${JSON.stringify([...dtVerbesMixtesPhrases])});
const dtVerbesModalitePhrases = new Set(${JSON.stringify([...dtVerbesModalitePhrases])});
const dtVerbesIrreguliersPhrases = new Set(${JSON.stringify([...dtVerbesIrreguliersPhrases])});
const dtPreverbesSeparablesPhrases = new Set(${JSON.stringify([...dtPreverbesSeparablesPhrases])});
const dtPreverbesInseparablesPhrases = new Set(${JSON.stringify([...dtPreverbesInseparablesPhrases])});
${[dtSansPoint, dtMinusculeInitiale, dtMajusculeInitiale, dtTexteHorsCitation, dtCoquilleSurForme, dtFormeDeListe, dtCleMotPhrase, dtJoindrePhrase, dtPhraseBilingue,
    dtContexteThemen, dtSceneThemen, dtActionPourMot, dtFormesDeLaPhrase, dtPhraseAvecConnecteur, dtConstruireRelative, dtNouvellePhrase, dtCaractereVerbe, dtFormesDeVerbePourAide, dtLexiqueEnContexte,
    dtRepererVerbes, dtVerbeAvecErreurDeTemps, dtAfficherVerbes, dtReponseVerbes].join("\n")}
`;
