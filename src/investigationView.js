export function showClue({ clue, recorded, locked, modal, record }) {
  const person = Boolean(clue.prompt);
  const kicker = person ? "ROZHOVOR" : "PRESKÚMANIE STOPY";
  if (locked) {
    modal(clue.label, kicker, `<p class="lead">${locked}</p>`);
    return;
  }

  modal(
    clue.label,
    kicker,
    person && !recorded
      ? `<div class="questions"><button id="record-clue">${clue.prompt}</button></div>`
      : `<blockquote>${clue.text}</blockquote><p>${clue.note}</p>${recorded
        ? '<p class="muted">Zaznamenané v denníku.</p>'
        : `<button id="record-clue" class="primary">${clue.portable ? "Vziať a zaznamenať" : "Zaznamenať do denníka"}</button>`}`,
  );
  const button = document.querySelector("#record-clue");
  if (button) button.onclick = () => {
    record();
    document.querySelector("#close-dialog").focus();
  };
}

export function conclusionFields(theories, clues, theoryName, clueName) {
  return `<fieldset><legend>Záver</legend>${theories.map(([id, text]) =>
    `<label class="choice"><input type="radio" name="${theoryName}" value="${id}" required><span>${text}</span></label>`).join("")}</fieldset>
    <fieldset><legend>Podporujúce stopy</legend>${clues.map(({ id, code, title, text }) =>
      `<div><label class="choice"><input type="checkbox" name="${clueName}" value="${id}"><span>${code} / ${title}</span></label><details><summary>Prečítať stopu ${code}</summary><blockquote>${text}</blockquote></details></div>`).join("")}</fieldset>`;
}
