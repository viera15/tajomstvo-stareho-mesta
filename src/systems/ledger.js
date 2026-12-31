import { clues, locations, steps } from "../data/ledger.js";

export function enterLedger(state) {
  if (!state.alibis?.completed || state.ledger) return state;
  return {
    ...state,
    ledger: { location: "repository", evidence: [], findings: [] },
  };
}

export function visitLedgerLocation(state, location) {
  if (!state.ledger || !Object.hasOwn(locations, location)) return state;
  return { ...state, ledger: { ...state.ledger, location } };
}

export function isClueAvailable(part, clue) {
  return (!clue.requires || part.findings.includes(clue.requires))
    && (!clue.afterClue || part.evidence.includes(clue.afterClue));
}

export function recordLedgerClue(state, id) {
  const part = state.ledger;
  const clue = clues.find((item) => item.id === id);
  if (!part || !clue || clue.location !== part.location ||
      part.evidence.includes(id) || !isClueAvailable(part, clue)) return state;
  return { ...state, ledger: { ...part, evidence: [...part.evidence, id] } };
}

export const currentStep = (part) => steps[part.findings.length];
export const ledgerCompleted = (part) => part?.findings.includes("resolution");

export function verifyLedgerStep(state, hypothesis, support) {
  const part = state.ledger;
  const step = part && currentStep(part);
  if (!step) return { state, message: "Prípad je už uzavretý." };
  if (
    hypothesis !== step.correct ||
    support.length !== step.support.length ||
    !step.support.every((id) => part.evidence.includes(id) && support.includes(id))
  ) return { state, message: step.feedback };
  return {
    state: { ...state, ledger: { ...part, findings: [...part.findings, step.id] } },
    success: true,
  };
}

export function readLedgerProgress(part) {
  if (!part || !Object.hasOwn(locations, part.location) ||
      !Array.isArray(part.evidence) || !Array.isArray(part.findings) ||
      part.evidence.some((id) => !clues.some((clue) => clue.id === id)) ||
      part.findings.some((id, index) => steps[index]?.id !== id)) return null;

  const evidence = [...new Set(part.evidence)];
  const findings = [...part.findings];
  if (clues.some((clue) => evidence.includes(clue.id) && !isClueAvailable({ evidence, findings }, clue)) ||
      steps.some((step) => findings.includes(step.id) && !step.support.every((id) => evidence.includes(id)))) return null;
  return { location: part.location, evidence, findings };
}

export function ledgerObjective(part) {
  const step = currentStep(part);
  if (!step) return "Prípad archivára Emila Farkaša je uzavretý.";
  if (step.support.every((id) => part.evidence.includes(id))) {
    return "Podlož záver na dedukčnej tabuli. " + step.title;
  }
  if (step.id === "ownership") return "V depozitári porovnaj pôvodný súpis pozemkov s novým prepisom.";
  if (step.id === "motive") return "Prever Bánov pokyn, doklad o zálohe a mestskú účtovnú knihu.";
  if (!part.evidence.includes("message")) return "Vráť sa do depozitára a ukáž Anne, čo si zistila o Bánovi.";
  return "V depozitári over, či Emil skutočne prišiel k registrátorovi.";
}

export function ledgerHints(part) {
  const step = currentStep(part);
  if (step.id === "ownership") return [
    "Zisti, komu sklad patril podľa pôvodného zápisu.",
    "V depozitári sú dva súpisy. Sleduj kolónku vlastníka pri parcele 42.",
    "Zaznamenaj stopy I a J. Na tabuli vyber záver o vyškrabanom mene mesta bez záznamu o prevode.",
  ];
  if (step.id === "motive") return [
    "Pýtaj sa, komu zmena v prepise pomohla.",
    "Mestská kniha je v depozitári. V kancelárii nájdeš Bánov pokyn a doklad o platbe.",
    "Použi stopy K, L a M. Bán prijal zálohu a chcel sklad prenajať vo svojom mene.",
  ];
  return [
    "Na potvrdenie Emilovho osudu potrebuješ jeho plán aj výpoveď niekoho, kto ho potom videl.",
    "V depozitári oslov Annu a preskúmaj odpoveď registrátora.",
    "Použi stopy N a O. Emil zostal u registrátora a odovzdal mu overený odpis.",
  ];
}
