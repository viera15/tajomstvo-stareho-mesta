export const locations = {
  hallway: { title: "Chodba archívu", place: "Mestský archív, Prešporok" },
  office: { title: "Kancelária na radnici", place: "Radnica, Prešporok" },
};

export const events = [
  {
    id: "departure",
    label: "Okolo 18.00",
    correct: "seen",
    choices: [
      ["seen", "Vrátnik videl Szabóa odísť."],
      ["assumed", "Szabó bol v tom čase s Emilom."],
    ],
  },
  {
    id: "meeting",
    label: "19.00",
    correct: "planned",
    choices: [
      ["confirmed", "Emil sa preukázateľne stretol so Szabóom."],
      ["planned", "Emil si naplánoval stretnutie s K. S."],
    ],
  },
  {
    id: "return",
    label: "19.15",
    correct: "logged",
    choices: [
      ["logged", "Szabóova návšteva je zapísaná v knihe návštev."],
      ["meeting", "Vrátnik videl Szabóa hovoriť s Emilom."],
    ],
  },
];

export const clues = [
  {
    id: "porter",
    code: "E",
    kind: "Výpoveď",
    location: "hallway",
    label: "Jozef Kováč, vrátnik",
    title: "Výpoveď vrátnika",
    prompt: "Videli ste včera odísť Karola Szabóa?",
    text: "Bolo okolo šiestej. Pán Szabó vyšiel hlavným vchodom. O štvrť na osem som ho videl prísť so zložkou pod pazuchou. Čo robil hore, odtiaľto nevidím.",
    note: "Vrátnik osobne videl odchod aj návrat. O stretnutí v pracovni nevie.",
    box: [162, 156, 81, 141],
  },
  {
    id: "handover",
    code: "F",
    kind: "Dokument",
    location: "hallway",
    label: "Kniha odovzdaných spisov",
    title: "Záznam o odovzdaní spisu",
    text: "14. október, večer. Prevzal som od K. Szabóa spis č. 27, Mestské pozemky. Pre E. Farkaša. J. Kováč.",
    note: "Vrátnik potvrdil prevzatie spisu. Zápis neuvádza, kedy ho Emil dostal.",
    box: [532, 256, 114, 48],
  },
  {
    id: "request",
    code: "G",
    kind: "Dokument",
    location: "office",
    label: "Žiadosť o vydanie spisu",
    title: "Emilova žiadosť o vydanie spisu",
    text: "Pán Szabó, prosím o spis č. 27. Potrebujem pôvodný súpis mestských pozemkov. V novom prepise pri parcele 42 chýba meno vlastníka. Emil Farkaš.",
    note: "Emil chcel porovnať pôvodný súpis s novým prepisom. Ide o ten istý spis, ktorý prevzal vrátnik.",
    box: [316, 263, 116, 48],
  },
  {
    id: "szabo",
    code: "H",
    kind: "Výpoveď",
    location: "office",
    label: "Karol Szabó",
    title: "Szabóovo vysvetlenie",
    prompt: "Prečo ste sa večer so spisom vrátili do archívu?",
    text: "O šiestej som odišiel na radnicu po spis, ktorý Emil potreboval. Zdržal som sa pri hľadaní. Keď som prišiel späť, nechal som zložku u vrátnika. Emila som vtedy nevidel. Ráno sa ma pýtali, kedy som odišiel. Mal som spomenúť aj návrat.",
    note: "Odovzdanie zložky vrátnikovi je zapísané. O tom, či Szabó potom videl Emila, máme jeho výpoveď.",
    box: [531, 135, 97, 132],
  },
];

export const theories = [
  ["delivery", "Szabó priniesol spis č. 27, ktorý Emil žiadal na porovnanie záznamov o pozemkoch."],
  ["meeting", "Zápisník potvrdzuje, že Emil a Szabó sa o 19.00 stretli."],
  ["guilt", "Večerný návrat dokazuje, že Szabó spôsobil Emilovo zmiznutie."],
];
