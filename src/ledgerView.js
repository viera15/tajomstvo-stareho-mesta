import { clues, outcome, steps } from "./data/ledger.js";
import { currentStep, isClueAvailable, ledgerCompleted, recordLedgerClue, verifyLedgerStep } from "./systems/ledger.js";
import { conclusionFields, showClue } from "./investigationView.js";

export function ledgerView({ state, commit, modal, closeDialog, evidenceArticle, journal, earlierClues }) {
  const $ = (selector) => document.querySelector(selector);
  const foundClues = (part) => clues.filter(({ id }) => part.evidence.includes(id));

  function openClue(id) {
    const part = state().ledger;
    const clue = clues.find((item) => item.id === id && item.location === part.location);
    if (!clue) return;
    showClue({
      clue, modal,
      recorded: part.evidence.includes(id),
      locked: isClueAvailable(part, clue) ? "" : clue.locked,
      record: () => {
        commit(recordLedgerClue(state(), id));
        openClue(id);
      },
    });
  }

  function board() {
    const part = state().ledger;
    const step = currentStep(part);
    const recorded = foundClues(part);
    const ready = step?.support.every((id) => part.evidence.includes(id));
    const findings = steps.filter(({ id }) => part.findings.includes(id));
    modal(
      "Dedukčná tabuľa",
      "TAJOMSTVO ÚČTOVNEJ KNIHY",
      `${findings.map(({ title, finding }) =>
        `<details><summary>${title}</summary><p>${finding}</p></details>`).join("")}
      ${step ? `<h3>${step.title}</h3>` : '<p class="paper-note">Prípad je uzavretý. Rozuzlenie nájdeš aj v denníku.</p>'}
      ${ready ? `<p>Vyber jeden záver a označ ${step.support.length === 3 ? "tri" : "dve"} stopy, ktoré ho podopierajú.</p>
        <form id="ledger-deduction">
          ${conclusionFields(step.choices, [...earlierClues, ...recorded], "ledger-theory", "ledger-clues")}
          <button class="primary">${step.id === "resolution" ? "Uzavrieť prípad" : "Overiť záver"}</button>
          <p id="ledger-feedback" class="feedback" role="status"></p>
        </form>` : step ? '<p class="paper-note">Doplň záznamy k tejto otázke. Aktuálny cieľ nájdeš vedľa hernej scény.</p>' : ""}`,
    );
    const form = $("#ledger-deduction");
    if (!form) return;
    form.onsubmit = (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const result = verifyLedgerStep(state(), data.get("ledger-theory"), data.getAll("ledger-clues"));
      if (!result.success) {
        $("#ledger-feedback").textContent = result.message;
        return;
      }
      commit(result.state);
      if (ledgerCompleted(state().ledger)) ending();
      else {
        modal(
          step.title,
          "OVERENÝ ZÁVER",
          `<p class="lead">${step.finding}</p><button id="ledger-review" class="primary">Pokračovať vo vyšetrovaní</button>`,
        );
        $("#ledger-review").onclick = closeDialog;
      }
      $("#close-dialog").focus();
    };
  }

  function ending() {
    modal(
      "Prípad je uzavretý",
      "ROZUZLENIE",
      `<p class="lead">${outcome}</p>
      <div class="paper-note"><h3>Šestnásteho októbra ráno</h3><p>Anna poslala po Emila. Keď sa vrátil do archívu, priniesol potvrdenie o úschove a spolu ste predložili dôkazy mestu.</p>
      <p>„Ten vymazaný riadok bol dôležitý,“ povedal Emil. „Ale až ostatné záznamy ukázali, prečo ho niekto vymazal.“</p></div>
      <div class="button-row"><button id="case-journal" class="primary">Prečítať denník</button><button id="close-case" class="secondary">Zavrieť rozuzlenie</button></div>`,
    );
    $("#close-case").onclick = closeDialog;
    $("#case-journal").onclick = journal;
  }

  function journalSection(part) {
    return `<h3>Tajomstvo účtovnej knihy (${part.evidence.length}/${clues.length})</h3>
      ${foundClues(part).map(evidenceArticle).join("") || "<p>Zatiaľ nemáš nové stopy.</p>"}
      ${steps.filter(({ id }) => part.findings.includes(id)).map(({ title, finding }) =>
        `<details><summary>${title}</summary><p>${finding}</p></details>`).join("")}
      ${ledgerCompleted(part) ? `<div class="paper-note"><h3>Rozuzlenie</h3><p>${outcome}</p></div>` : ""}`;
  }

  return { openClue, board, ending, journalSection };
}
