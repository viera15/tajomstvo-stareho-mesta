export const title = "List bez mena";
export const date = "Prešporok, rok 1478";
export const intro = "Z kláštornej knižnice má ráno odísť rukopis pre mestskú radu. Keď ho knihovníčka chystá na prevoz, zistí, že v ňom chýba list. Na stole zostala zapečatená obálka so zhodnou signatúrou. Ak ju pošlú s knihou, rada podľa jej obsahu rozhodne, komu patrí právo čerpať vodu z kláštornej studne.";

export const locations = {
  library: { title: "Kláštorná knižnica", place: "Kláštor sv. Michala, knižničná sieň" },
  bindery: { title: "Kníhviazačská dielňa", place: "Kláštor sv. Michala, dielňa pri dvore" },
};

export const clues = [
  {
    id: "catalog", code: "A", kind: "Register", location: "library",
    label: "Knižničný register", title: "Knižničný register", box: [84, 232, 127, 78],
    text: "R-7. Kniha práv a povinností. List 18: právo používať studňu. Poznávacie znamenia listu: červená vlnovka pri čísle a tri dierky na vnútornom okraji.",
    note: "V registri je aj položka R-17, zbierka kázní. Má rovnaký formát ako R-7.",
  },
  {
    id: "manuscript", code: "B", kind: "Rukopis", location: "library",
    label: "Poškodený rukopis", title: "Poškodený rukopis R-7", box: [307, 256, 150, 73],
    text: "Za listom 17 nasleduje list 19. V šve zostal prúžok pergamenu s tromi dierkami a okrajom červenej vlnovky.",
    note: "Na prúžku je zreteľný rovný rez.",
  },
  {
    id: "packet", code: "C", kind: "Listina", location: "library",
    label: "Zapečatená obálka", title: "List pri rukopise", box: [463, 256, 84, 72],
    text: "R-7, list 18. Právo čerpať vodu patrí výlučne správcovi mlyna. Na liste je červená vlnovka; vnútorný okraj nemá dierky.",
    note: "Voľný list bol vložený do obálky pre radu. Knihovníčka súhlasila, aby si obálku otvorila pri nej.",
  },
  {
    id: "intake", code: "D", kind: "Register", location: "bindery",
    label: "Dielenská kniha", title: "Záznam o príjme knihy", box: [111, 240, 104, 78],
    text: "R-7 prevzatá na opravu väzby. Pri príjme som s knihovníčkou spočítal listy. List 18 bol na mieste. Opravu som odovzdal pred otvorením zadnej brány.",
    note: "Zápis podpísali Matej aj Dorota. R-17 sa v ten deň opravovala v inej dielni.",
  },
  {
    id: "wrapper", code: "E", kind: "Dokument", location: "bindery",
    label: "Etiketa obálky", title: "Vnútorná etiketa obálky", box: [233, 255, 91, 63],
    text: "Na vnútornej strane etikety je odtrhnutý kúsok nápisu „…lyn“. Na rube stojí „List prepísať podľa predlohy. Odoslať po otvorení zadnej brány.“ Pri nápise je modrý vosk s odtlačkom zlomeného zuba.",
    note: "Matej ju odložil, keď sa pri preberaní balíka odlepila od obálky z knižnice.",
  },
  {
    id: "seal", code: "F", kind: "Predmet", portable: true, location: "bindery",
    label: "Vzorové pečate", title: "Tabuľka vzorových pečatí", box: [361, 246, 108, 72],
    text: "Mlyn: modrý vosk, ozubené koleso s odlomeným zubom. Správa kláštora: modrý vosk, celý kríž. Mestská rada: červený vosk, mestská brána.",
    note: "Podľa farby samotnej sa modré pečate nedajú rozlíšiť.",
  },
  {
    id: "keeper", code: "G", kind: "Výpoveď", location: "library", showLabel: true,
    label: "Knihovníčka Dorota", title: "Výpoveď knihovníčky", box: [608, 141, 91, 182],
    prompt: "Kedy si dostala obálku a čo vlastne stálo na pôvodnom liste?",
    requiresFinding: "origin",
    locked: "Dorota videla v ten deň viac zásielok. Najprv zisti, odkiaľ prišla táto obálka, aby si sa jej mohla spýtať na správneho doručovateľa.",
    text: "Správca mlyna mi podal obálku krátko po otvorení zadnej brány. List 18 som čítala ešte pred opravou: vodu smú čerpať aj obyvatelia priľahlého dvora, bez poplatku.",
    note: "Dorota výslovne odlišuje znenie listu v knihe od listu nájdeného v obálke.",
  },
  {
    id: "binder", code: "H", kind: "Výpoveď", location: "bindery", showLabel: true,
    label: "Kníhviazač Matej", title: "Výpoveď kníhviazača", box: [610, 144, 96, 188],
    prompt: "Kto mal pri oprave prístup k listu 18?",
    requiresFinding: "replacement",
    locked: "Matej chce vedieť, či ide o opotrebovaný list alebo o zásah do rukopisu. Na tabuli najprv porovnaj stopy z knižnice.",
    text: "Keď som list 18 našiel narezaný, vybral som ho, aby sa neodtrhol v šve. Vložil som ho do zásuvky s opravami R-7. Knihu som vrátil ešte pred otvorením zadnej brány. Až potom ma správca mlyna žiadal, aby som voľný list z obálky všil na miesto pôvodného. Odmietol som.",
    note: "Matej ukázal na plytkú zásuvku v pracovnom stole.",
  },
  {
    id: "leaf", code: "I", kind: "Predmet", portable: true, location: "bindery",
    label: "Zásuvka s opravami", title: "Pôvodný list 18", box: [478, 309, 104, 68],
    requiresClue: "binder",
    locked: "Zásuvky sú označené dielenskými skratkami. Opýtaj sa Mateja, ktorú môžeš prezrieť.",
    text: "R-7, list 18. Má červenú vlnovku aj tri dierky. Odrezaná hrana lícuje s prúžkom v knihe. Obyvatelia dvora a mlyn majú spoločné právo čerpať vodu bez poplatku.",
    note: "Na obale opravy je Matejov zápis: uložené počas opravy, pred odovzdaním knihy.",
  },
];

export const steps = [
  {
    id: "replacement", title: "Patrí list z obálky do knihy R-7?",
    choices: [["same", "Áno, je to vybratý list 18."], ["substitute", "Nie, je to náhrada za vybratý list 18."], ["wrong-book", "Z knihy R-7 žiaden list nechýba."]],
    answer: "substitute", support: ["catalog", "manuscript", "packet"],
    objective: "Preskúmaj knižničný register, rukopis aj doručenú obálku.",
    finding: "Signatúra aj vlnovka sa zhodujú, no okraj listu z obálky nemá dierky. V šve po pôvodnom liste pritom zostal prúžok s dierkami. Opýtaj sa Mateja na prácu s poškodeným listom.",
    hints: ["Číslo a farba sa dajú ľahko napodobniť. Pozri sa na okraje.", "Porovnaj údaje z registra s prúžkom v šve a voľným listom.", "Vyber náhradu a označ register, rukopis a list z obálky."],
  },
  {
    id: "origin", title: "Odkiaľ pochádza obálka s náhradným listom?",
    choices: [["abbey", "Zo správy kláštora."], ["council", "Z mestskej rady."], ["mill", "Z mlyna."]],
    answer: "mill", support: ["wrapper", "seal"],
    objective: "V dielni porovnaj odlepenú etiketu obálky s tabuľkou vzorových pečatí.",
    finding: "Farba vosku by pripúšťala dvoch odosielateľov. Odtlačok odlomeného zuba ju spája s mlynom. Ukáž svoj poznatok Dorote.",
    hints: ["Dve pečate majú rovnakú farbu. Ktorá ďalšia vlastnosť ich rozlišuje?", "Porovnaj tvar odtlačku na etikete s dielenskou tabuľkou.", "Vyber mlyn, etiketu obálky a vzorové pečate."],
  },
  {
    id: "intent", title: "Čo by sa zmenilo, keby rada vychádzala z listu z obálky?",
    choices: [["deadline", "Zmenil by sa iba deň čerpania."], ["exclusive", "Správca mlyna by získal výlučné právo na vodu."], ["none", "Oba texty ponechávajú vodu prístupnú celému dvoru."]],
    answer: "exclusive", support: ["packet", "keeper", "leaf"],
    objective: "Získaj Dorotinu výpoveď a podľa Matejovho svedectva vyhľadaj pôvodný list.",
    finding: "List z obálky priznáva vodu len správcovi mlyna. Pôvodný list a Dorotina výpoveď potvrdzujú aj právo obyvateľov dvora. Teraz zoraď udalosti podľa záznamov.",
    hints: ["Porovnaj, kto smie podľa každého listu používať studňu.", "Dorota pozná staršie znenie. Podlož jej výpoveď oboma verziami listu.", "Vyber výlučné právo a označ list pri rukopise, výpoveď knihovníčky a pôvodný list."],
  },
];

const timelineEvents = [
  ["delivery", "Dorota prevzala obálku."],
  ["removed", "Matej odložil pôvodný list."],
  ["received", "Matej a Dorota spočítali listy."],
  ["returned", "Matej odovzdal rukopis po oprave."],
];

export const timeline = {
  title: "V akom poradí sa udalosti stali?",
  kicker: "ČASOVÁ OS",
  instructions: "Zoraď štyri udalosti od najskoršej. Každú použi raz.",
  sourcesLabel: "Prečítať záznamy k časovej osi",
  journalTitle: "Overená časová os",
  placeholder: "Vyber udalosť",
  button: "Overiť časovú os a uzavrieť prípad",
  objective: "Na dedukčnej tabuli zostav časovú os podľa knižničných a dielenských záznamov.",
  missing: "Pre časovú os ešte zaznamenaj príjem rukopisu z dielenskej knihy.",
  incorrect: "Poradie nesedí so záznamami. Skontroluj, čo sa stalo počas opravy a čo po otvorení brány.",
  support: ["intake", "binder", "keeper", "leaf"],
  fields: ["Prvá udalosť", "Druhá udalosť", "Tretia udalosť", "Štvrtá udalosť"]
    .map((label) => ({ label, options: timelineEvents })),
  distinct: true,
  answer: ["received", "removed", "returned", "delivery"],
  hints: ["Otvorenie zadnej brány oddeľuje opravu od doručenia obálky.", "Pri príjme bol list na mieste. Matej ho uložil počas opravy a knihu odovzdal pred otvorením brány.", "Poradie: kontrola pri príjme, uloženie listu, odovzdanie väzby, prevzatie obálky."],
};

export const outcome = "Kniha prišla do dielne s listom 18. Matej odložil poškodený list pri oprave a rukopis vrátil. Až potom správca mlyna priniesol náhradu, ktorou chcel dosiahnuť výlučné právo na vodu. Kto pôvodný list narezal, dostupné dôkazy neukazujú. Dorota poslala rade pôvodný list aj obálku na porovnanie. Dvor môže ďalej čerpať zo studne.";
