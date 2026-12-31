export function documentCase({ clues, locations, steps, finale, start, saveKey, warning }) {
  const fresh = () => ({ version: 1, location: start, evidence: [], findings: [], completed: false });
  const task = (part) => part.completed ? undefined : steps[part.findings.length] ?? finale;
  const hasEvidence = (part, current) => current.support.every((id) => part.evidence.includes(id));

  function objective(part) {
    const current = task(part);
    if (!current) return "Prípad je uzavretý. Rozuzlenie nájdeš v denníku.";
    if (current === finale) return hasEvidence(part, current) ? current.objective : current.missing;
    if (!hasEvidence(part, current)) return current.objective;
    return `Otvor dedukčnú tabuľu a podlož záver. ${current.title}`;
  }

  function available(part, clue) {
    return (!clue.requiresFinding || part.findings.includes(clue.requiresFinding)) &&
      (!clue.requiresClue || part.evidence.includes(clue.requiresClue));
  }

  function record(part, id) {
    const clue = clues.find((item) => item.id === id && item.location === part.location);
    if (!clue || part.evidence.includes(id) || !available(part, clue)) return part;
    return { ...part, evidence: [...part.evidence, id] };
  }

  function verifyFinding(part, answer, support) {
    const step = task(part);
    if (!step || step === finale || answer !== step.answer || support.length !== step.support.length ||
      !hasEvidence(part, step) || !step.support.every((id) => support.includes(id))) return null;
    return { ...part, findings: [...part.findings, step.id] };
  }

  function verifyFinale(part, answers) {
    if (task(part) !== finale || !hasEvidence(part, finale) || answers.length !== finale.answer.length ||
      !finale.answer.every((id, index) => answers[index] === id)) return null;
    return { ...part, completed: true };
  }

  function load(storage) {
    try {
      const raw = storage.getItem(saveKey);
      if (!raw) return { part: null, warning: "" };
      const part = JSON.parse(raw);
      if (part?.version === 1 && Object.hasOwn(locations, part.location) &&
        Array.isArray(part.evidence) && new Set(part.evidence).size === part.evidence.length &&
        Array.isArray(part.findings) && part.findings.length <= steps.length &&
        part.findings.every((id, index) => steps[index].id === id && hasEvidence(part, steps[index])) &&
        part.evidence.every((id) => clues.some((clue) => clue.id === id && available(part, clue))) &&
        typeof part.completed === "boolean" &&
        (!part.completed || (part.findings.length === steps.length && hasEvidence(part, finale)))) {
        return { part, warning: "" };
      }
    } catch {
      // Start a new investigation if the stored state cannot be read.
    }
    return { part: null, warning };
  }

  function save(storage, part) {
    try {
      storage.setItem(saveKey, JSON.stringify(part));
      return true;
    } catch {
      return false;
    }
  }

  return { fresh, task, hasEvidence, objective, available, record, verifyFinding, verifyFinale, load, save };
}
