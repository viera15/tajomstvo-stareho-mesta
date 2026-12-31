import { clues, events, locations } from "../data/alibis.js";

export function enterAlibis(state) {
  if (!state.completed || state.alibis) return state;
  return {
    ...state,
    alibis: { location: "hallway", evidence: [], timeline: false, completed: false },
  };
}

export function visitLocation(state, location) {
  if (!state.alibis || !Object.hasOwn(locations, location)) return state;
  return { ...state, alibis: { ...state.alibis, location } };
}

export function recordClue(state, id) {
  const part = state.alibis;
  const clue = clues.find((item) => item.id === id);
  if (
    !part ||
    clue?.location !== part.location ||
    part.evidence.includes(id) ||
    (id === "szabo" && !part.timeline)
  ) return state;
  return { ...state, alibis: { ...part, evidence: [...part.evidence, id] } };
}

export function verifyTimeline(state, answers) {
  const part = state.alibis;
  if (!part?.evidence.includes("porter")) {
    return { state, message: "Najskôr vypočuj vrátnika na chodbe archívu." };
  }
  if (!events.every(({ id, correct }) => answers[id] === correct)) {
    return { state, message: "Porovnaj pri každom čase, čo dokladá jeho zdroj. Plánované stretnutie sa nemuselo uskutočniť." };
  }
  return { state: { ...state, alibis: { ...part, timeline: true } }, success: true };
}

export function concludeAlibis(state, theory, support) {
  const part = state.alibis;
  if (!part?.timeline || part.evidence.length !== clues.length) {
    return { state, message: "Pred záverom over časovú os a zaznamenaj všetky štyri nové stopy." };
  }
  if (theory !== "delivery" || support.length !== 2 || !["handover", "request"].every((id) => support.includes(id))) {
    return { state, message: "Vyber záver, ktorý vieš doložiť. Hľadaj dva doklady s rovnakým číslom spisu." };
  }
  return { state: { ...state, alibis: { ...part, completed: true } }, success: true };
}

export function alibisObjective(part) {
  if (part.completed) return "Kapitola uzavretá. Prever pôvodný záznam o parcele 42.";
  if (!part.evidence.includes("porter")) return "Vypočuj vrátnika na chodbe archívu.";
  if (!part.timeline) return "Zostav časovú os na dedukčnej tabuli.";
  if (!part.evidence.includes("szabo")) return "Opýtaj sa Szabóa na radnici, prečo sa vrátil.";
  if (part.evidence.length < clues.length) return "Dohľadaj doklady o vyžiadaní a odovzdaní spisu.";
  return "Na dedukčnej tabuli podlož záver dvoma dokladmi.";
}

export function alibisHints(part) {
  if (!part.evidence.includes("porter")) return [
    "Hľadaj niekoho, kto videl vchod do archívu.",
    "Vrátnik je na chodbe archívu.",
    "Oslov Jozefa Kováča a opýtaj sa ho na Szabóov odchod.",
  ];
  if (!part.timeline) return [
    "Pri každom čase si všimni, odkiaľ pochádza.",
    "Použi výpoveď vrátnika, Emilov zápisník a knihu návštev.",
    "O 18.00 vrátnik videl odchod, o 19.00 bolo plánované stretnutie, o 19.15 je zapísaná návšteva.",
  ];
  if (!part.evidence.includes("szabo")) return [
    "Overená časová os ti dáva podklad na novú otázku.",
    "Szabóa nájdeš v kancelárii na radnici.",
    "Opýtaj sa Karola Szabóa, prečo sa večer vrátil so spisom.",
  ];
  return [
    "Pozri sa, či nezávislé záznamy spomínajú ten istý spis.",
    "Porovnaj knihu odovzdaných spisov z chodby so žiadosťou na radnici.",
    "Zvoľ záver o prinesení spisu č. 27 a označ dôkazy F a G.",
  ];
}
