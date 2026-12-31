import { clues, outcome, steps, title } from "./data/poster.js";
import { posterClueAvailable, posterStep, recordPosterClue, verifyPoster } from "./systems/poster.js";
import { conclusionFields, showClue } from "./investigationView.js";

export function posterView({ state, commit, modal, closeDialog, evidenceArticle }) {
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
      locked: posterClueAvailable(part, clue) ? "" : clue.locked,
      record: () => {
        commit(recordPosterClue(state(), id));
        openClue(id);
      },
    });
  }

  function board() {
    const part = state();
    const step = posterStep(part);
    if (!step) return ending();
    const ready = step.support.every((id) => part.evidence.includes(id));
    modal("Dedukčná tabuľa", title.toLocaleUpperCase("sk"),
      `${findings()}<h3>${step.title}</h3>${ready
        ? `<p>Vyber záver a označ ${step.support.length === 2 ? "dve" : "tri"} stopy, ktoré ho podopierajú.</p>
          <form id="poster-deduction">${conclusionFields(step.choices, foundClues(), "poster-theory", "poster-clues")}
          <button class="primary">${step.id === "motive" ? "Uzavrieť prípad" : "Overiť záver"}</button>
          <p id="poster-feedback" class="feedback" role="status"></p></form>`
        : `<p class="paper-note">${step.objective}</p>`}`);
    const form = $("#poster-deduction");
    if (!form) return;
    form.onsubmit = (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const next = verifyPoster(state(), data.get("poster-theory"), data.getAll("poster-clues"));
      if (!next) {
        $("#poster-feedback").textContent = "Záver nie je podložený vybranými stopami. Porovnaj ich znenie a skús to znova.";
        return;
      }
      commit(next);
      if (!posterStep(next)) return ending();
      modal(step.title, "OVERENÝ ZÁVER", `<p class="lead">${step.finding}</p><button id="poster-review" class="primary">Späť do vyšetrovania</button>`);
      $("#poster-review").onclick = closeDialog;
      $("#poster-review").focus();
    };
  }

  function journal() {
    modal("Vyšetrovací denník", "SPIS Č. 02 / PLAGÁT PRED SVITANÍM",
      `<h3>Zaznamenané stopy (${state().evidence.length}/${clues.length})</h3>
      ${foundClues().map(evidenceArticle).join("") || "<p>Zatiaľ nemáš zaznamenané stopy.</p>"}${findings()}
      ${posterStep(state()) ? "" : `<div class="paper-note"><h3>Rozuzlenie</h3><p>${outcome}</p></div>`}`);
  }

  function inventory() {
    modal("Inventár", "PREDMETY VO TVOJEJ TAŠKE",
      foundClues().filter(({ portable }) => portable).map(evidenceArticle).join("") || "<p>Taška je zatiaľ prázdna.</p>");
  }

  function ending() {
    modal("Prípad je uzavretý", "ROZUZLENIE", `<p class="lead">${outcome}</p>
      <div class="paper-note"><h3>Pred otvorením trhu</h3><p>Prví predajcovia prišli k bráne ako každý deň. Správca im ukázal potvrdenie a odložil pôvodný plagát spolu so skúšobným odtlačkom do spisu.</p></div>
      <div class="button-row"><button id="poster-journal" class="primary">Prečítať denník</button><button id="close-poster" class="secondary">Zavrieť rozuzlenie</button></div>`);
    $("#poster-journal").onclick = journal;
    $("#close-poster").onclick = closeDialog;
    $("#poster-journal").focus();
  }

  return { openClue, board, journal, inventory, ending };
}
