export const title = "Plagát pred svitaním";
export const intro = "Ráno majú na trhovisku presunúť predajcov. Oznámenie už visí pri bráne, no správca trhu tvrdí, že mesto nič také nenariadilo. Do svitania treba zistiť, odkiaľ sa plagát vzal a komu presun prospeje.";

export const locations = {
  printshop: { title: "Tlačiareň", place: "Tlačiareň Kláry Bergerovej, Prešporok" },
  market: { title: "Správa trhoviska", place: "Trhovisko, Prešporok" },
};

export const clues = [
  {
    id: "notice", code: "A", kind: "Dokument", location: "market",
    label: "Vyvesený plagát", title: "Vyvesený plagát", box: [42, 95, 182, 159],
    text: "Od 4. novembra sa ranný predaj presúva do dvora Pri troch lipách. Povolenie č. 61. Správa trhoviska.",
    note: "Pri čísle povolenia chýba podpis. Na spodnom okraji je drobný fialový trojlístok.",
  },
  {
    id: "register", code: "B", kind: "Dokument", location: "market",
    label: "Kniha povolení", title: "Kniha povolení", box: [288, 237, 222, 101],
    text: "Č. 61, 3. november. Predĺženie predaja na mestskom trhovisku do poludnia. Miesto predaja ostáva pri bráne. Podpísal správca Róbert Tóth.",
    note: "Číslo je pravé, ale podpísaný zápis hovorí o čase predaja. Miesto podľa neho ostáva rovnaké.",
  },
  {
    id: "proof", code: "C", kind: "Predmet", portable: true, location: "printshop",
    label: "Skúšobný odtlačok", title: "Skúšobný odtlačok", box: [332, 215, 194, 108],
    text: "Zakázka L-3. Ranný predaj vo dvore Pri troch lipách. Povolenie č. 61. Pri spodnom okraji je fialový trojlístok s odlomenou špičkou.",
    note: "Okraj vyveseného plagátu má rovnaký trojlístok. Na skúšobnom odtlačku vidno aj číslo zákazky.",
  },
  {
    id: "printer", code: "D", kind: "Výpoveď", location: "printshop",
    label: "Klára Bergerová", title: "Výpoveď tlačiarky", showLabel: true, box: [581, 103, 118, 235],
    prompt: "Kto si objednal tlač plagátov?",
    locked: "Klára chce najprv vedieť, či je s povolením naozaj niečo v neporiadku. Porovnaj plagát a záznam v knihe povolení na dedukčnej tabuli.",
    text: "Zákazku L-3 zadal osobne obchodník Ľudovít Mészáros. Povedal, že podpísané povolenie dodá ráno. Vzal si všetky výtlačky a zaplatil v hotovosti.",
    note: "Klára spája objednávateľa s konkrétnou zákazkou. Vyvesenie nevidela.",
  },
  {
    id: "watchman", code: "E", kind: "Výpoveď", location: "market",
    label: "Ján Varga", title: "Výpoveď nočného strážnika", showLabel: true, box: [565, 83, 145, 266],
    prompt: "Čo bolo pripravené vo dvore Pri troch lipách?",
    locked: "Ján v noci obchádzal viacero dvorov. Keď budeš vedieť, kto plagát objednal, opýtaj sa ho na dvor Pri troch lipách.",
    text: "Osobne som videl pána Mészárosa, ako vo dvore rozostavil lavice. Pripravil stôl pri jedinom vchode a hromadu lístkov. Jeden mi dal, keď som sa spýtal, čo sa ráno chystá.",
    note: "Strážnik našiel vo dvore pripravené miesto na výber poplatkov. Lístok položil na stôl v kancelárii.",
  },
  {
    id: "ticket", code: "F", kind: "Predmet", portable: true, location: "market",
    label: "Poplatkový lístok", title: "Poplatkový lístok z dvora", box: [520, 267, 46, 52],
    locked: "Na stole zatiaľ nemáš žiaden lístok z dvora. Po zistení objednávateľa sa opýtaj strážnika, čo tam videl.",
    text: "Dvor Pri troch lipách. Miesto na ranný predaj za 20 grajciarov. Poplatok pri vchode vyberá majiteľ dvora Ľ. Mészáros.",
    note: "Poplatok mal ísť majiteľovi súkromného dvora.",
  },
];

export const steps = [
  {
    id: "permit", title: "Čo povoľuje zápis č. 61?",
    choices: [["hours", "Predlžuje predaj na pôvodnom mieste."], ["move", "Presúva predaj do súkromného dvora."], ["cancel", "Ruší ranný predaj."]],
    answer: "hours", support: ["notice", "register"],
    objective: "Porovnaj vyvesený plagát a knihu povolení v správe trhoviska.",
    finding: "Povolenie č. 61 mení čas predaja. Ukáž tento rozpor Kláre Bergerovej v tlačiarni a zisti, odkiaľ plagát pochádza.",
    hints: ["Over, čo sa píše pri rovnakom čísle na oboch dokladoch.", "Plagát aj knihu povolení nájdeš v správe trhoviska.", "Na tabuli označ vyvesený plagát a knihu povolení. Povolenie predlžuje predaj na pôvodnom mieste."],
  },
  {
    id: "order", title: "Kto objednal práve tento plagát?",
    choices: [["clerk", "Objednal ho správca trhoviska."], ["merchant", "Objednal ho Ľudovít Mészáros."], ["unknown", "Objednávateľ sa nedá doložiť."]],
    answer: "merchant", support: ["notice", "proof", "printer"],
    objective: "V tlačiarni nájdi skúšobný odtlačok a opýtaj sa Kláry Bergerovej na objednávateľa.",
    finding: "Značka spája vyvesený plagát s odtlačkom. Číslo zákazky spája odtlačok s objednávkou Mészárosa. V správe trhoviska sa opýtaj strážnika Jána Vargu na dvor.",
    hints: ["Potrebuješ prepojiť výtlačok, zákazku a meno zákazníka.", "Porovnaj okraje plagátu a odtlačku. Klára vie, komu patrí zákazka L-3.", "Vyber Mészárosa a podlož to plagátom, skúšobným odtlačkom a výpoveďou tlačiarky."],
  },
  {
    id: "motive", title: "Čo mal Mészáros získať presunom predaja?",
    choices: [["space", "Mal uvoľniť námestie na opravu."], ["fine", "Chcel, aby mesto pokutovalo predajcov."], ["fees", "Chcel vyberať poplatky za predaj vo vlastnom dvore."]],
    answer: "fees", support: ["notice", "watchman", "ticket"],
    objective: "V správe trhoviska sa opýtaj Jána Vargu na dvor a preskúmaj poplatkový lístok.",
    finding: "Plagát posielal predajcov do dvora, kde Mészáros pripravil výber poplatkov vo svoj prospech.",
    hints: ["Zisti, čo čakalo predajcov pri vstupe do dvora.", "Prepoj miesto z plagátu, prípravy podľa strážnika a meno na poplatkovom lístku.", "Vyber výber poplatkov a označ vyvesený plagát, výpoveď strážnika a poplatkový lístok."],
  },
];

export const outcome = "Mészáros si objednal plagát s číslom pravého povolenia, aby predajcov nasmeroval do vlastného dvora a vybral od nich poplatok. Správca trhoviska pred svitaním zvesil oznam a pri bráne vyvesil podpísané potvrdenie o pôvodnom mieste predaja.";
