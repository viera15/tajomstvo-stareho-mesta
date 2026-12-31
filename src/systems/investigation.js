import chapter from "../data/chapter.json";

export { chapter };
export const freshState = () => ({
  version: 1,
  started: false,
  evidence: [],
  inspected: [],
  asked: [],
  deductions: [],
  completed: false,
});
const unique = (list, id) => (list.includes(id) ? list : [...list, id]);
export const has = (state, id) => state.evidence.includes(id);
export function inspect(state, id) {
  const object = chapter.objects.find((item) => item.id === id);
  if (!object || !state.started || id === "anna") return state;
  return { ...state, inspected: unique(state.inspected, id) };
}
export function collect(state, objectId) {
  const object = chapter.objects.find((item) => item.id === objectId);
  if (
    !state.started ||
    !object?.evidence ||
    !state.inspected.includes(objectId)
  )
    return state;
  return { ...state, evidence: unique(state.evidence, object.evidence) };
}
export function ask(state, id) {
  const line = chapter.dialogues.find((item) => item.id === id);
  if (
    !state.started ||
    !line ||
    (line.requires && !state.deductions.includes(line.requires))
  )
    return state;
  return {
    ...state,
    asked: unique(state.asked, id),
    evidence: line.evidence
      ? unique(state.evidence, line.evidence)
      : state.evidence,
  };
}
export function deduce(state, selected) {
  const required = chapter.deduction.requires;
  if (
    !state.started ||
    selected.length !== required.length ||
    new Set(selected).size !== required.length ||
    !required.every((id) => selected.includes(id) && has(state, id))
  ) {
    return {
      state,
      message:
        "Táto kombinácia zatiaľ nepreukazuje rozpor. Porovnaj konkrétnu výpoveď s nezávislým časovým záznamom.",
      success: false,
    };
  }
  return {
    state: {
      ...state,
      deductions: unique(state.deductions, chapter.deduction.id),
    },
    message: chapter.deduction.text,
    success: true,
  };
}
export function conclude(state, hypothesis, selected) {
  if (
    !state.deductions.includes("contradiction") ||
    !state.asked.includes("return")
  ) {
    return {
      state,
      success: false,
      message:
        "Najskôr odhaľ rozpor a opýtaj sa Anny na možný návrat úradníka.",
    };
  }
  if (!chapter.evidence.every((item) => has(state, item.id))) {
    return {
      state,
      success: false,
      message:
        "Pred rozhodnutím preskúmaj všetky štyri stopy. Aj nesúvisiaci doklad treba odlíšiť od podstatných dôkazov.",
    };
  }
  if (
    hypothesis !== "return" ||
    selected.length !== 2 ||
    !chapter.deduction.requires.every((id) => selected.includes(id))
  ) {
    return {
      state,
      success: false,
      message:
        "Záver musí zodpovedať tomu, čo vieme. Označ výpoveď a knihu návštev. Údaje o čase nestačia na obvinenie zo zmiznutia.",
    };
  }
  return {
    state: { ...state, completed: true },
    success: true,
    message: "Prvá kapitola je uzavretá.",
  };
}
export function objective(state) {
  if (state.completed)
    return "Kapitola uzavretá. Ďalšou stopou je Szabóov večerný návrat.";
  if (!has(state, "statement"))
    return "Porozprávaj sa s Annou o výpovedi úradníka.";
  if (!chapter.evidence.every((item) => has(state, item.id)))
    return "Preskúmaj pracovňu a zaznamenaj všetky štyri stopy.";
  if (!state.deductions.includes("contradiction"))
    return "Na dedukčnej tabuli porovnaj výpoveď s časovým záznamom.";
  if (!state.asked.includes("return"))
    return "Opýtaj sa Anny na rozpor v čase návštevy.";
  return "Vyber ďalší postup a podlož ho dôkazmi na dedukčnej tabuli.";
}
export function hints(state) {
  if (!has(state, "statement"))
    return [
      "Začni rozhovorom so svedkyňou.",
      "Anna počula rannú výpoveď úradníka.",
      "Pri rozhovore vyber otázku „Čo povedal úradník Szabó?“",
    ];
  if (!chapter.evidence.every((item) => has(state, item.id)))
    return [
      "Na dátumoch záleží.",
      "Na stole sú tri samostatné dokumenty.",
      "Preskúmaj knihu návštev, zelený zápisník a doklad napravo. Každú stopu potom zaznamenaj.",
    ];
  if (!state.deductions.length)
    return [
      "Porovnaj tvrdenie s písomným záznamom.",
      "Výpoveď a kniha návštev uvádzajú odlišné časy.",
      "Na dedukčnej tabuli označ iba dôkazy A a B a over súvislosť.",
    ];
  if (!state.asked.includes("return"))
    return [
      "Nový poznatok môže odomknúť otázku.",
      "Anna môže vysvetliť večernú návštevu.",
      "Vráť sa k Anne a vyber otázku o rozpore v čase návštevy.",
    ];
  return [
    "Rozpor ešte neznamená vinu.",
    "Vyšetrovanie má preveriť návrat úradníka.",
    "Vyber hypotézu o preverení návratu, označ dôkazy A a B a potvrď ďalší postup.",
  ];
}
