import { chapter, freshState } from "./investigation.js";
import { clues, locations } from "../data/alibis.js";
import { readLedgerProgress } from "./ledger.js";
export const SAVE_KEY = "tajomstvo-stareho-mesta:v1";
export function decodeSave(raw) {
  try {
    const value = JSON.parse(raw);
    if (
      !value ||
      value.version !== 1 ||
      typeof value.started !== "boolean" ||
      typeof value.completed !== "boolean"
    )
      return null;
    const fields = {
      evidence: chapter.evidence.map((item) => item.id),
      inspected: chapter.objects.map((item) => item.id),
      asked: chapter.dialogues.map((item) => item.id),
      deductions: ["contradiction"],
    };
    const state = {
      ...freshState(),
      started: value.started,
      completed: value.completed,
    };
    for (const [key, allowed] of Object.entries(fields)) {
      if (
        !Array.isArray(value[key]) ||
        value[key].some((id) => !allowed.includes(id))
      )
        return null;
      state[key] = [...new Set(value[key])];
    }
    // Refuse impossible progression rather than silently accepting corrupt saves.
    if (
      (!state.started &&
        (state.evidence.length ||
          state.asked.length ||
          state.inspected.length ||
          state.deductions.length ||
          state.completed)) ||
      (state.deductions.length &&
        !chapter.deduction.requires.every((id) =>
          state.evidence.includes(id),
        )) ||
      (state.asked.includes("return") && !state.deductions.length) ||
      (state.completed &&
        (!state.asked.includes("return") || state.evidence.length !== 4))
    )
      return null;
    if (
      state.evidence.includes("statement") !== state.asked.includes("statement")
    )
      return null;
    if (
      chapter.objects.some(
        (item) =>
          item.evidence &&
          state.evidence.includes(item.evidence) &&
          !state.inspected.includes(item.id),
      )
    )
      return null;
    // Earlier saves have no chapter-two progress.
    if (value.alibis !== undefined) {
      const part = value.alibis;
      if (
        !state.completed ||
        !part ||
        !Object.hasOwn(locations, part.location) ||
        typeof part.timeline !== "boolean" ||
        typeof part.completed !== "boolean" ||
        !Array.isArray(part.evidence) ||
        part.evidence.some((id) => !clues.some((clue) => clue.id === id))
      ) return null;
      const evidence = [...new Set(part.evidence)];
      if (
        (part.timeline && !evidence.includes("porter")) ||
        (evidence.includes("szabo") && !part.timeline) ||
        (part.completed && (!part.timeline || evidence.length !== clues.length))
      ) return null;
      state.alibis = { location: part.location, evidence, timeline: part.timeline, completed: part.completed };
    }
    if (value.ledger !== undefined) {
      if (!state.alibis?.completed) return null;
      state.ledger = readLedgerProgress(value.ledger);
      if (!state.ledger) return null;
    }
    return state;
  } catch {
    return null;
  }
}
export function loadGame(storage) {
  try {
    const raw = storage.getItem(SAVE_KEY);
    const state = raw ? decodeSave(raw) : null;
    return {
      state,
      warning:
        raw && !state
          ? "Uloženú hru sa nepodarilo prečítať. Môžeš začať novú hru."
          : "",
    };
  } catch {
    return {
      state: null,
      warning: "Prehliadač nepovolil čítanie uloženého postupu.",
    };
  }
}
export function saveGame(storage, state) {
  try {
    storage.setItem(SAVE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
