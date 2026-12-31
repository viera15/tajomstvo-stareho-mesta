import { conclusionFields, showClue } from "./investigationView.js";

export function documentCaseView(
  { id, number, title, clues, steps, finale, outcome, finaleFormId, finaleField },
  { hasEvidence, available, objective, task: nextTask, record, verifyFinding, verifyFinale },
  { state, commit, modal, closeDialog, evidenceArticle },
) {
  const $ = (selector) => document.querySelector(selector);
  const foundClues = () => clues.filter(({ id }) => state().evidence.includes(id));
  const findings = () => steps.filter(({ id }) => state().findings.includes(id))
    .map(({ title, finding }) => `<details><summary>${title}</summary><p>${finding}</p></details>`).join("");

  function openClue(id) {
    const part = state();
    const clue = clues.find((item) => item.id === id && item.location === part.location);
    if (!clue) return;
    showClue({
      clue, modal, recorded: part.evidence.includes(id),
      locked: available(part, clue) ? "" : clue.locked,
      record: () => {
        commit(record(state(), id));
        openClue(id);
      },
    });
  }

  function board() {
    const task = nextTask(state());
    if (!task) return ending();
    if (task === finale) return finaleBoard();
    const ready = hasEvidence(state(), task);
    modal("Dedukčná tabuľa", title.toLocaleUpperCase("sk"),
      `${findings()}<h3>${task.title}</h3>${ready
        ? `<p>Vyber záver a označ ${task.support.length === 2 ? "dve" : "tri"} stopy, ktoré ho podopierajú.</p>
        <form id="${id}-deduction">${conclusionFields(task.choices, foundClues(), `${id}-theory`, `${id}-clues`)}
        <button class="primary">Overiť záver</button><p class="feedback" role="status" id="${id}-feedback"></p></form>`
        : `<p class="paper-note">${task.objective}</p>`}`);
    const form = $(`#${id}-deduction`);
    if (!form) return;
    form.onsubmit = (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const next = verifyFinding(state(), data.get(`${id}-theory`), data.getAll(`${id}-clues`));
      if (!next) {
        $(`#${id}-feedback`).textContent = "Záver nemá oporu vo vybraných stopách. Porovnaj ich znenie a skús to znova.";
        return;
      }
      commit(next);
      modal(task.title, "OVERENÝ ZÁVER", `<p class="lead">${task.finding}</p><button id="${id}-review" class="primary">Späť do vyšetrovania</button>`);
      $(`#${id}-review`).onclick = closeDialog;
      $(`#${id}-review`).focus();
    };
  }

  function finaleBoard() {
    if (!hasEvidence(state(), finale)) {
      modal("Dedukčná tabuľa", finale.kicker, `${findings()}<p class="paper-note">${objective(state())}</p>`);
      return;
    }
    const sources = foundClues().filter(({ id }) => finale.support.includes(id));
    const fields = finale.fields.map(({ label, options }) => {
      const choices = options.map(([value, text]) => `<option value="${value}">${text}</option>`).join("");
      return `<label>${label}<select name="${finaleField}" required><option value="">${finale.placeholder ?? "Vyber možnosť"}</option>${choices}</select></label>`;
    });
    modal("Dedukčná tabuľa", finale.kicker,
      `${findings()}<h3>${finale.title}</h3>
      <p>${finale.instructions}</p>
      <details class="paper-note"><summary>${finale.sourcesLabel}</summary>${sources.map(evidenceArticle).join("")}</details>
      <form id="${finaleFormId}" class="event-order">
      ${fields.join("")}
      <button class="primary">${finale.button}</button>
      <p id="${id}-feedback" class="feedback" role="status"></p></form>`);
    const form = $(`#${finaleFormId}`);
    form.onsubmit = (event) => {
      event.preventDefault();
      const answers = new FormData(form).getAll(finaleField);
      if (finale.distinct && new Set(answers).size !== answers.length) {
        $(`#${id}-feedback`).textContent = "Každú udalosť použi práve raz.";
        return;
      }
      const next = verifyFinale(state(), answers);
      if (!next) {
        $(`#${id}-feedback`).textContent = finale.incorrect;
        return;
      }
      commit(next);
      ending();
    };
  }

  function journal() {
    const part = state();
    modal("Vyšetrovací denník", `SPIS Č. ${number} / ${title.toLocaleUpperCase("sk")}`,
      `<h3>Zaznamenané stopy (${part.evidence.length}/${clues.length})</h3>
      ${foundClues().map(evidenceArticle).join("") || "<p>Zatiaľ nemáš zaznamenané stopy.</p>"}${findings()}
      ${part.completed ? `<h3>${finale.journalTitle}</h3><ol>${finale.answer.map((answer, index) =>
        `<li>${finale.fields[index].options.find(([value]) => value === answer)[1]}</li>`).join("")}</ol>
      <div class="paper-note"><h3>Rozuzlenie</h3><p>${outcome}</p></div>` : ""}`);
  }

  function inventory() {
    modal("Inventár", "PREDMETY VO TVOJEJ TAŠKE",
      foundClues().filter(({ portable }) => portable).map(evidenceArticle).join("") || "<p>Taška je zatiaľ prázdna.</p>");
  }

  function ending() {
    modal("Prípad je uzavretý", "ROZUZLENIE", `<p class="lead">${outcome}</p>
      <div class="button-row"><button id="${id}-journal" class="primary">Prečítať denník</button><button id="close-${id}" class="secondary">Zavrieť rozuzlenie</button></div>`);
    $(`#${id}-journal`).onclick = journal;
    $(`#close-${id}`).onclick = closeDialog;
    $(`#${id}-journal`).focus();
  }

  return { openClue, board, journal, inventory, ending };
}
