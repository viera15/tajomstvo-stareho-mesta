export const title = "Prázdny rám";
export const date = "Prešporok, december 1895";
export const intro = "Pred otvorením dobročinnej výstavy zostane po hlavnom obraze na stene prázdny rám. V sále nájdu iba prípravný náčrt. Správca tvrdí, že dielo večer bezpečne zabalili. Majiteľka obrazu ti dá kľúč od výstavných priestorov a požiada ťa, aby si zistila, kde je originál.";

export const locations = {
  gallery: { title: "Výstavná sála", place: "Dobročinná výstava, horné poschodie" },
  packing: { title: "Baliareň", place: "Dobročinná výstava, zadný trakt" },
  dispatch: { title: "Výpravná kancelária", place: "Dobročinná výstava, dvor" },
};

export const clues = [
  {
    id: "frame", code: "A", kind: "Predmet", location: "gallery",
    label: "Rám na stene", title: "Rám na stene", box: [80, 71, 139, 143],
    text: "V pravom dolnom rohu rámu sa na klinci zachytil kúsok modrej nite. Ostatné klince sú vytiahnuté. V ráme je len holá zadná doska.",
    note: "Na výstavnom štítku pod rámom stojí Portrét pri okne.",
  },
  {
    id: "sketch", code: "B", kind: "Predmet", location: "gallery",
    label: "Náčrt na stojane", title: "Prípravný náčrt", box: [291, 124, 129, 127],
    text: "Výjav zodpovedá portrétu, ale je nakreslený uhlíkom na tenkom papieri. Na rube stojí „Prípravná štúdia. Zásielka pre kresliarsku školu.“",
    note: "Náčrt nemá švy ani modrú niť. Čaká na zabalenie do tubusu.",
  },
  {
    id: "owner", code: "C", kind: "Výpoveď", location: "gallery", showLabel: true,
    label: "Majiteľka Klára", title: "Výpoveď majiteľky", box: [588, 110, 108, 217],
    prompt: "Podľa čoho by si spoznala svoj obraz?",
    text: "Pred rokmi som dala natrhnuté plátno vpravo dole zašiť modrou niťou. Portrét som dovolila premiestniť len v budove výstavy. Mimo nej ho smú odniesť iba s mojím podpísaným súhlasom.",
    note: "Klára súhlasila s odoslaním prípravného náčrtu do kresliarskej školy.",
  },
  {
    id: "weights", code: "D", kind: "Záznam", location: "packing",
    label: "Baliaci hárok", title: "Baliaci hárok", box: [102, 228, 111, 63],
    text: "K-1: náčrt, tubus (v sále, nezabalený). K-2: plátno na napínacom ráme, plochá debna. K-3: prázdne ozdobné rámy, vysoká debna.",
    note: "Pri K-2 je poznámka „pôvodný obal sa roztrhol, nové balenie dokončila Ela“.",
  },
  {
    id: "tag", code: "E", kind: "Predmet", portable: true, location: "packing",
    label: "Odtrhnutá visačka", title: "Odtrhnutá visačka", box: [272, 242, 98, 54],
    text: "Na visačke je vidieť K-2 a odtlačok maličkých klieští. Šnúrka je roztrhnutá.",
    note: "Pod stolom zostal iba poškodený obal. Debna je preč.",
  },
  {
    id: "packer", code: "F", kind: "Výpoveď", location: "packing", showLabel: true,
    label: "Balička Ela", title: "Výpoveď baličky", box: [590, 110, 111, 217],
    requiresFinding: "identity",
    locked: "Ela balila viac výjavov s oknom. Najprv jej prines poznávacie znamenie plátna.",
    prompt: "Ktorú debnu dostalo plátno s modrým stehom?",
    text: "Plátno s modrým stehom som vložila do K-2. Pri výprave sa visačka odtrhla, preto som číslo premaľovala znakom klieští podľa výpravnej tabuľky. Správca povedal, že zásielku preberie osobne v kancelárii.",
    note: "Ela videla debnu pri odovzdaní správcovi. O ďalšej ceste môže svedčiť výpravná kancelária.",
  },
  {
    id: "routes", code: "G", kind: "Register", location: "dispatch",
    label: "Výpravná tabuľka", title: "Výpravná tabuľka", box: [77, 82, 162, 119],
    text: "Kružidlo označuje kresliarsku školu. Kliešte označujú dielňu rámarstva u Hradského. Kľúč označuje mestskú úschovňu. Pri odovzdaní sa okrem znaku vypĺňa aj číslo zásielky, ak je čitateľné.",
    note: "Značka ukazuje, kam debnu zaradili. Až potvrdenka dokladá, že ju príjemca dostal.",
  },
  {
    id: "receipt", code: "H", kind: "Doklad", location: "dispatch",
    label: "Potvrdenky", title: "Potvrdenky z večernej výpravy", box: [278, 235, 119, 60],
    text: "Kružidlo: tubus odložený, neprevzatý. Kliešte: plochá debna, číslo nečitateľné, prevzal Hradský a uložil na hornú policu. Kľúč: K-3, vysoká debna, prevzala mestská úschovňa.",
    note: "Potvrdenku s kliešťami podpísal osobne Hradský. Výpravár pripísal „prevzaté v celosti“.",
  },
  {
    id: "order", code: "I", kind: "List", location: "dispatch",
    label: "Pokyn k odoslaniu", title: "Správcov pokyn", box: [458, 242, 105, 54],
    requiresFinding: "route",
    locked: "Pokyny sú uložené podľa cieľa zásielky. Najprv preukáž, kam debna dorazila.",
    text: "Hradský, oceň portrét pred otvorením výstavy. Súkromný záujemca príde ráno. Kláre zatiaľ nič nehovor. Podpísaný správca výstavy.",
    note: "Pri liste je pripojené Klárino povolenie na prevoz náčrtu do školy. Prevoz portrétu v ňom uvedený nie je.",
  },
];

export const steps = [
  {
    id: "identity", title: "Čo bolo pred vybratím v ráme?",
    choices: [["study", "Papierový náčrt."], ["portrait", "Originálne plátno s opravou."], ["empty", "Rám visel prázdny už pred výstavou."]],
    answer: "portrait", support: ["frame", "sketch", "owner"],
    objective: "Prezri rám a náčrt. Potom sa Kláry spýtaj na poznávacie znamenie jej obrazu.",
    finding: "Modrá niť v ráme zodpovedá oprave plátna. Na papierovom náčrte šev nie je. V baliarni sa teraz môžeš Ely spýtať na opravené plátno.",
    hints: ["Všímaj si materiál a stopy po oprave.", "Modrú niť v ráme porovnaj s Klárinou výpoveďou aj náčrtom.", "Vyber originálne plátno. Označ rám, náčrt a Klárinu výpoveď."],
  },
  {
    id: "mark", title: "Pod akou značkou odišiel originál z baliarne?",
    choices: [["key", "K-3 so značkou kľúča."], ["compass", "K-1 so značkou kružidla."], ["pliers", "K-2 so značkou klieští."]],
    answer: "pliers", support: ["weights", "tag", "packer"],
    objective: "V baliarni si vypočuj Elu a porovnaj baliaci hárok s odtrhnutou visačkou.",
    finding: "Ela vložila plátno do K-2. Baliaci hárok uvádza plochú debnu a visačka spája číslo K-2 s kliešťami. Vo výpravnej kancelárii over doručenie.",
    hints: ["Odtrhnutá visačka a značka na debne označujú ten istý obal.", "Porovnaj Elinu výpoveď, baliaci hárok a visačku.", "Vyber K-2 s kliešťami a označ baliaci hárok, visačku a Elinu výpoveď."],
  },
  {
    id: "route", title: "Kto zásielku s originálom skutočne prevzal?",
    choices: [["school", "Kresliarska škola."], ["storage", "Mestská úschovňa."], ["shop", "Rámár Hradský."]],
    answer: "shop", support: ["tag", "routes", "receipt"],
    objective: "Vo výpravnej kancelárii nájdi tabuľku značiek a porovnaj ju s potvrdenkami.",
    finding: "Kliešte patria Hradskému a jeho podpis potvrdzuje prevzatie plochej debny. Podľa príjemcu teraz vyhľadaj pokyn k odoslaniu.",
    hints: ["Samotná tabuľka preukazuje iba plánovanú trasu.", "Značku z visačky vyhľadaj na tabuli aj na podpísanej potvrdenke.", "Vyber Hradského a označ visačku, výpravnú tabuľku a potvrdenky."],
  },
];

export const finale = {
  title: "Čo oznámiš Kláre?",
  kicker: "ZÁVEREČNÁ SPRÁVA",
  instructions: "Vyber záver o mieste, účele odoslania a rozsahu súhlasu.",
  sourcesLabel: "Prečítať podklady k správe",
  journalTitle: "Záverečná správa",
  button: "Overiť správu a uzavrieť prípad",
  objective: "Prečítaj správcov pokyn a na dedukčnej tabuli zostav správu pre Kláru.",
  missing: "Vo výpravnej kancelárii ešte zaznamenaj správcov pokyn.",
  incorrect: "Aspoň jeden záver nesedí. Porovnaj potvrdenku, správcov pokyn a rozsah Klárinho súhlasu.",
  support: ["receipt", "owner", "order"],
  fields: [
    { label: "Miesto originálu", options: [["school", "Kresliarska škola"], ["shop", "Rámárstvo u Hradského"], ["storage", "Mestská úschovňa"]] },
    { label: "Účel odoslania", options: [["sale", "Ocenenie pre súkromného záujemcu"], ["display", "Príprava vystavenia v škole"], ["clean", "Čistenie po výstave"]] },
    { label: "Súhlas majiteľky", options: [["both", "Súhlasila s odoslaním oboch diel"], ["neither", "Nedala žiadny súhlas"], ["sketch", "Súhlasila iba s odoslaním náčrtu"]] },
  ],
  answer: ["shop", "sale", "sketch"],
  hints: ["Miesto, motív aj súhlas majú každý svoj doklad.", "Rozlišuj potvrdenku o prijatí, pokyn správcu a Klárino povolenie.", "Vyber Hradského, ocenenie pre súkromného záujemcu a súhlas iba pre náčrt."],
};

export const outcome = "Hradský na hornej polici nájde plochú debnu. Klára na plátne okamžite spozná modrý steh. Správca použil povolenie pre školu ako zámienku, aby dal originál súkromne oceniť. K predaju nedošlo. Klára si obraz prevezme osobne a povolí jeho vystavenie až po tom, čo výbor zverí výpravu zásielok niekomu inému. Keď sa dvere sály otvoria, portrét je opäť v ráme.";
