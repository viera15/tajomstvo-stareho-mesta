import { clues, locations, steps } from "../data/poster.js";

const saveKey = "tajomstvo-stareho-mesta:poster:v1";

export function freshPoster() {
  return { version: 1, location: "printshop", evidence: [], findings: [] };
}

export function posterStep(part) {
  return steps[part.findings.length];
}

export function posterObjective(part) {
  const step = posterStep(part);
  if (!step) return "Prípad je uzavretý. Rozuzlenie nájdeš v denníku.";
  if (step.support.every((id) => part.evidence.includes(id))) {
    return `Otvor dedukčnú tabuľu a podlož záver. ${step.title}`;
  }
  return step.objective;
}

export function posterClueAvailable(part, clue) {
  switch (clue.id) {
    case "printer": return part.findings.includes("permit");
    case "watchman": return part.findings.includes("order");
    case "ticket": return part.evidence.includes("watchman");
    default: return true;
  }
}

export function recordPosterClue(part, id) {
  const clue = clues.find((item) => item.id === id && item.location === part.location);
  if (!clue || part.evidence.includes(id) || !posterClueAvailable(part, clue)) return part;
  return { ...part, evidence: [...part.evidence, id] };
}

export function verifyPoster(part, answer, support) {
  const step = posterStep(part);
  if (!step || answer !== step.answer || support.length !== step.support.length ||
    !step.support.every((id) => part.evidence.includes(id) && support.includes(id))) return null;
  return { ...part, findings: [...part.findings, step.id] };
}

export function loadPoster(storage) {
  try {
    const raw = storage.getItem(saveKey);
    if (!raw) return { part: null, warning: "" };
    const part = JSON.parse(raw);
    if (part?.version === 1 && Object.hasOwn(locations, part.location) &&
      Array.isArray(part.evidence) && new Set(part.evidence).size === part.evidence.length &&
      Array.isArray(part.findings) && part.findings.length <= steps.length &&
      part.findings.every((id, index) => steps[index].id === id && steps[index].support.every((clue) => part.evidence.includes(clue))) &&
      part.evidence.every((id) => clues.some((clue) => clue.id === id && posterClueAvailable(part, clue)))) {
      return { part, warning: "" };
    }
  } catch {
    // The rest of the game remains playable with unavailable storage.
  }
  return { part: null, warning: "Uložený postup druhého prípadu sa nepodarilo načítať." };
}

export function savePoster(storage, part) {
  try {
    storage.setItem(saveKey, JSON.stringify(part));
    return true;
  } catch {
    return false;
  }
}
