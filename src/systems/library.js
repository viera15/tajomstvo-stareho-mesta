import { clues, locations, steps, timeline } from "../data/library.js";
import { documentCase } from "./documentCase.js";

export const libraryCase = documentCase({
  clues, locations, steps, finale: timeline, start: "library",
  saveKey: "tajomstvo-stareho-mesta:library:v1",
  warning: "Uložený postup tretieho prípadu sa nepodarilo načítať.",
});

export const {
  fresh: freshLibrary, task: libraryTask, objective: libraryObjective,
  available: libraryClueAvailable, record: recordLibraryClue, hasEvidence,
  verifyFinding: verifyLibraryFinding, verifyFinale: verifyLibraryTimeline,
  load: loadLibrary, save: saveLibrary,
} = libraryCase;
