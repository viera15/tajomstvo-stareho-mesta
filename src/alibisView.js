import { clues, events, theories } from "./data/alibis.js";
import { recordClue, verifyTimeline, concludeAlibis } from "./systems/alibis.js";
import { conclusionFields, showClue } from "./investigationView.js";

export function alibisView({ state, commit, modal, closeDialog, evidenceArticle, firstChapter, startLedger }) {
  const $ = (selector) => document.querySelector(selector);
  const foundClues = () => clues.filter(({ id }) => state().alibis.evidence.includes(id));

  function openClue(id) {
    const clue = clues.find((item) => item.id === id);
    if (!clue) return;
    const part = state().alibis;
    if (clue.location !== part.location) return;
    showClue({
      clue, modal,
      recorded: part.evidence.includes(id),
      locked: id === "szabo" && !part.timeline
        ? "„Včera som z archívu odišiel o šiestej. Povedal som vám už, čo si pamätám.“ Pred ďalšou otázkou si over časovú os na dedukčnej tabuli."
        : "",
      record: () => {
        commit(recordClue(state(), id));
        openClue(id);
      },
    });
  }

  function board() {
    const part = state().alibis;
    const sources = firstChapter.evidence.filter(({ id }) => id === "notebook" || id === "visitors");
    const porter = foundClues().find(({ id }) => id === "porter");
    if (porter) sources.push(porter);
    const timeline = part.timeline
      ? `<ol class="verified-timeline">${events.map(({ label, correct, choices }) =>
          `<li><strong>${label}</strong> ${choices.find(([id]) => id === correct)[1]}</li>`).join("")}</ol>`
      : `<p>Pri každom čase vyber tvrdenie, ktoré môžeš podložiť zaznamenanými stopami.</p>
        ${porter ? `<form id="timeline-form">
          <div class="timeline-fields">${events.map(({ id, label, choices }) =>
            `<label><strong>${label}</strong><select name="${id}" required><option value="">Vyber, čo sa dá doložiť</option>${choices.map(([value, text]) =>
              `<option value="${value}">${text}</option>`).join("")}</select></label>`).join("")}</div>
          <button class="primary">Overiť časovú os</button><p id="timeline-feedback" class="feedback" role="status"></p>
        </form>` : '<p class="paper-note">Najskôr vypočuj vrátnika na chodbe archívu.</p>'}`;

    modal(
      "Dedukčná tabuľa",
      "SVEDKOVIA A ALIBI",
      `<h3>Časová os večera</h3>${timeline}
        <details><summary>Stopy k časovej osi</summary>${sources.map(evidenceArticle).join("")}</details>
        ${part.timeline ? conclusion(part) : ""}`,
    );
    const timelineForm = $("#timeline-form");
    if (timelineForm) timelineForm.onsubmit = (event) => {
      event.preventDefault();
      const result = verifyTimeline(state(), Object.fromEntries(new FormData(timelineForm)));
      if (!result.success) {
        $("#timeline-feedback").textContent = result.message;
        return;
      }
      commit(result.state);
      board();
      $("#close-dialog").focus();
    };
    const finalForm = $("#alibis-conclusion");
    if (finalForm) finalForm.onsubmit = (event) => {
      event.preventDefault();
      const data = new FormData(finalForm);
      const result = concludeAlibis(state(), data.get("theory"), data.getAll("clues"));
      if (!result.success) {
        $("#alibis-feedback").textContent = result.message;
        return;
      }
      commit(result.state);
      ending();
      $("#close-dialog").focus();
    };
  }

  function conclusion(part) {
    if (part.completed) return '<p class="paper-note">Kapitola je uzavretá. Záver vyšetrovania nájdeš v denníku.</p>';
    if (!part.evidence.includes("szabo")) return '<p class="paper-note">Časová os je overená. Opýtaj sa Szabóa na radnici na večerný návrat.</p>';
    if (part.evidence.length < clues.length) return '<p class="paper-note">Dohľadaj záznamy o vyžiadaní a odovzdaní spisu.</p>';
    return `<form id="alibis-conclusion">
      <h3>Čo dokážeš podložiť?</h3>
      ${conclusionFields(theories, foundClues(), "theory", "clues")}
      <button class="primary">Potvrdiť záver kapitoly</button><p id="alibis-feedback" class="feedback" role="status"></p>
    </form>`;
  }

  function ending() {
    modal(
      "Spis číslo 27",
      "DRUHÁ KAPITOLA UZAVRETÁ",
      `<p class="lead">Szabó sa večer vrátil so spisom o mestských pozemkoch. Emil si ho vyžiadal kvôli parcele číslo 42.</p>
      <div class="paper-note"><h3>Ďalšia stopa</h3><p>Komu patrila parcela 42 a prečo meno vlastníka v novom prepise chýba? Odpoveď môže byť v pôvodnom súpise.</p></div>
      <div class="button-row"><button id="next-ledger" class="primary">Pokračovať do tretej kapitoly</button><button id="review-alibis" class="secondary">Vrátiť sa k vyšetrovaniu</button></div>`,
    );
    $("#next-ledger").onclick = startLedger;
    $("#review-alibis").onclick = closeDialog;
  }

  function journalSection(part) {
    return `<h3>Svedkovia a alibi (${part.evidence.length}/${clues.length})</h3>
      ${foundClues().map(evidenceArticle).join("") || "<p>Zatiaľ nemáš nové stopy.</p>"}
      ${part.timeline ? '<p>Časová os je overená. Nájdeš ju na dedukčnej tabuli.</p>' : ""}
      ${part.completed ? '<div class="paper-note"><strong>Záver kapitoly</strong><p>Szabó priniesol spis č. 27. Emil chcel v pôvodnom súpise preveriť záznam o parcele 42.</p></div>' : ""}`;
  }

  return { openClue, board, ending, journalSection };
}
