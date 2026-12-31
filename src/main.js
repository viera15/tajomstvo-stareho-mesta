import "./styles/game.css";
import { mountStudy } from "./scenes/Study.js";
import { alibisView } from "./alibisView.js";
import { clues, locations } from "./data/alibis.js";
import { enterAlibis, visitLocation, alibisObjective, alibisHints } from "./systems/alibis.js";
import { ledgerView } from "./ledgerView.js";
import { clues as ledgerClues, locations as ledgerLocations, title as ledgerTitle } from "./data/ledger.js";
import { enterLedger, ledgerCompleted, ledgerHints, ledgerObjective, visitLedgerLocation } from "./systems/ledger.js";
import {
  chapter,
  freshState,
  inspect,
  collect,
  ask,
  deduce,
  conclude,
  objective,
  hints,
} from "./systems/investigation.js";
import { loadGame, saveGame } from "./systems/save.js";
import { posterView } from "./posterView.js";
import { clues as posterClues, locations as posterLocations, title as posterTitle, intro as posterIntro } from "./data/poster.js";
import { freshPoster, loadPoster, posterObjective, posterStep, savePoster } from "./systems/poster.js";
import { documentCaseView } from "./documentCaseView.js";
import { documentCase } from "./systems/documentCase.js";
import * as library from "./data/library.js";
import { libraryCase } from "./systems/library.js";
import * as exhibition from "./data/exhibition.js";

let storage;
try {
  storage = window.localStorage;
} catch {
  storage = {
    getItem() {
      throw Error();
    },
    setItem() {
      throw Error();
    },
  };
}
const loaded = loadGame(storage);
let state = loaded.state || freshState();
function documentEntry(data, metadata, rules) {
  const entry = { ...data, ...metadata };
  return {
    ...entry,
    ...rules,
    ...rules.load(storage),
    createView: (actions) => documentCaseView(entry, rules, actions),
  };
}

const standaloneCases = [
  {
    id: "poster", number: "02", title: posterTitle, intro: posterIntro,
    date: "3. november 1895, večer", clues: posterClues, locations: posterLocations,
    quote: "„Pri bráne visí príkaz na presun. V knihe by o ňom mala byť stopa.“",
    quoteSource: "Poznámka zo správy trhoviska", begin: "Vstúpiť do tlačiarne",
    fresh: freshPoster, save: savePoster, task: posterStep, objective: posterObjective,
    createView: posterView, ...loadPoster(storage),
  },
  documentEntry(library, {
    id: "library", number: "03", edition: "PREŠPOROK, 1478",
    finale: library.timeline, finaleFormId: "library-timeline", finaleField: "event",
    quote: "„List má svoje miesto v knihe. A kniha svoje miesto v registri.“",
    quoteSource: "Poznámka knihovníčky", begin: "Vstúpiť do knižnice",
  }, libraryCase),
  documentEntry(exhibition, {
    id: "exhibition", number: "04", finaleFormId: "exhibition-report", finaleField: "answer",
    quote: "„Podľa rámu spoznáš obraz len dovtedy, kým z neho niekto nevyberie plátno.“",
    quoteSource: "Výpoveď majiteľky", begin: "Vstúpiť do výstavnej sály",
  }, documentCase({
    ...exhibition, start: "gallery",
    saveKey: "tajomstvo-stareho-mesta:exhibition:v1",
    warning: "Uložený postup štvrtého prípadu sa nepodarilo načítať.",
  })),
];
let activeCase = null;
let menuOpen = true;
let hintLevel = 0;
function currentObjective(progress) {
  if (progress.ledger) return ledgerObjective(progress.ledger);
  return progress.alibis ? alibisObjective(progress.alibis) : objective(progress);
}
let previousObjective = currentObjective(state);
let storageWarning = loaded.warning;
let lastFocus = null;
const $ = (selector) => document.querySelector(selector);
const escape = (text) =>
  String(text).replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );

$("#app").innerHTML = `
  <header class="masthead">
    <a class="wordmark" href="#" id="brand" aria-label="Otvoriť hlavné menu">TAJOMSTVO <span>STARÉHO MESTA</span></a>
    <span class="edition"><span id="case-edition">PREŠPOROK, 1895</span> <span class="edition-divider">/</span> DETEKTÍVNY PRÍPAD Č. <span id="case-number">01</span></span>
    <button class="text-button" id="menu-button">Menu</button>
  </header>
  <main class="game-layout">
    <aside class="case-sidebar">
      <div id="chapter-label" class="chapter-label">KAPITOLA PRVÁ</div>
      <h1 id="chapter-title">Archivárova <br>pracovňa</h1>
      <p id="chapter-place" class="location">Mestský archív, Prešporok<br>15. október 1895, podvečer</p>
      <div class="small-rule"></div>
      <p class="eyebrow">AKTUÁLNY CIEĽ</p>
      <p id="objective" class="objective"></p>
      <div class="progress-label"><span>Zaznamenané stopy</span><span id="evidence-count">0 / 4</span></div>
      <div class="progress-track" aria-hidden="true"><span id="progress-fill"></span></div>
      <div class="sidebar-note"><span class="eyebrow">Z VYŠETROVACIEHO SPISU</span><p id="case-quote"></p><span id="case-quote-source" class="note-source"></span></div>
      <button id="enter-alibis" class="secondary" hidden>Pokračovať do druhej kapitoly</button>
      <button id="enter-ledger" class="secondary" hidden>Pokračovať do tretej kapitoly</button>
    </aside>
    <section class="play-area" aria-label="Archivárova pracovňa">
      <div class="scene-caption"><span id="scene-title">ARCHIVÁROVA PRACOVŇA</span><span id="scene-mode">PRESKÚMAJ MIESTNOSŤ</span></div>
      <div class="scene-frame">
        <div id="scene" aria-hidden="true"></div>
        <div id="hotspots" class="hotspots" aria-label="Predmety a postavy"></div>
        <div id="main-menu" class="main-menu">
          <div class="menu-copy"><p class="eyebrow">HISTORICKÁ DETEKTÍVNA ADVENTÚRA</p><h2>Tajomstvo<br>starého mesta</h2><p class="menu-intro">Spis č. 01 / Zmiznutie Emila Farkaša</p><div class="menu-actions"><button id="continue" class="primary">Pokračovať vo vyšetrovaní</button><button id="new-game" class="secondary">Nová hra</button></div>
          ${standaloneCases.map(({ id, number, title }) => `<div class="menu-case"><p class="menu-intro">Spis č. ${number}</p><button id="open-${id}" class="secondary">${title}</button><button id="reset-${id}" class="text-button" aria-label="Začať prípad ${title} odznova" hidden>Začať prípad odznova</button></div>`).join("")}
          <div class="menu-links"><button id="settings-menu" class="text-button">Nastavenia</button><button id="about" class="text-button">O hre</button></div></div>
          <span class="menu-date">PREŠPOROK<br>JESEŇ 1895</span>
        </div>
      </div>
      <div class="scene-footnote"><span id="scene-help">Klikni na predmet alebo oslov Annu pri okne.</span><button id="show-objects" class="text-button" aria-expanded="false">Zoznam predmetov</button></div>
      <div id="object-list" class="object-list" hidden></div>
      <nav id="locations" class="location-nav" aria-label="Lokality vyšetrovania" hidden></nav>
      <nav class="investigation-tools" aria-label="Vyšetrovacie nástroje">
        <button id="inventory"><span class="tool-index">01</span><span>Inventár <small id="inventory-count">0 predmetov</small></span></button>
        <button id="journal"><span class="tool-index">02</span><span>Denník <small>Dôkazy a výpovede</small></span></button>
        <button id="board"><span class="tool-index">03</span><span>Dedukčná tabuľa <small>Súvislosti a závery</small></span></button>
        <button id="hint" class="hint-button">Potrebujem nápovedu</button>
      </nav>
    </section>
  </main>
  <footer class="page-footer"><span id="save-status" role="status"></span><span>Bez časového limitu. Každá stopa má svoj význam.</span><button id="settings" class="text-button">Nastavenia</button></footer>
  <dialog id="dialog" aria-labelledby="dialog-title"><div class="dialog-top"><span id="dialog-kicker" class="eyebrow"></span><button id="close-dialog" class="text-button">Zavrieť</button></div><h2 id="dialog-title"></h2><div id="dialog-body"></div></dialog>
  <div id="toast" class="toast" role="status" aria-live="polite"></div>
`;

const { game, showRoom } = mountStudy("scene");
const dialog = $("#dialog");
const alibis = alibisView({
  state: () => state,
  commit,
  modal,
  closeDialog,
  evidenceArticle,
  firstChapter: chapter,
  startLedger,
});
const ledger = ledgerView({
  state: () => state,
  commit,
  modal,
  closeDialog,
  evidenceArticle,
  journal,
  earlierClues: [chapter.evidence.find(({ id }) => id === "notebook"), ...clues.filter(({ id }) => id === "request" || id === "szabo")],
});
for (const entry of standaloneCases) {
  entry.view = entry.createView({
    state: () => entry.part, commit: (next) => commitCase(entry, next),
    modal, closeDialog, evidenceArticle,
  });
}
function closeDialog() {
  if (dialog.open) dialog.close();
  lastFocus?.focus();
}
function modal(title, kicker, body) {
  if (!dialog.open) lastFocus = document.activeElement;
  $("#dialog-title").textContent = title;
  $("#dialog-kicker").textContent = kicker;
  $("#dialog-body").innerHTML = body;
  if (!dialog.open) dialog.showModal();
  $("#dialog-body").scrollTop = 0;
}
let toastTimer;
function toast(message) {
  $("#toast").textContent = message;
  $("#toast").classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("#toast").classList.remove("visible"), 4500);
}
function commit(next) {
  state = next;
  storageWarning = saveGame(storage, state)
    ? ""
    : "Postup sa nepodarilo uložiť. V tejto karte môžeš hrať ďalej, po jej zatvorení sa však môže stratiť.";
  const nextObjective = currentObjective(state);
  if (nextObjective !== previousObjective) {
    hintLevel = 0;
    previousObjective = nextObjective;
  }
  render();
}
function commitCase(entry, next) {
  if (!entry.part || entry.task(next) !== entry.task(entry.part)) hintLevel = 0;
  entry.part = next;
  entry.warning = entry.save(storage, next) ? "" : `Postup prípadu ${entry.title} sa nepodarilo uložiť. V tejto karte môžeš hrať ďalej.`;
  render();
}
let renderedRoom;
function renderRoom(part, rooms, roomClues) {
  const room = part?.location ?? "study";
  const items = part
    ? roomClues.filter((item) => item.location === room)
    : chapter.objects;
  if (renderedRoom !== room) {
    renderedRoom = room;
    showRoom(room);
    const title = part ? rooms[room].title : chapter.title;
    $("#chapter-label").textContent = activeCase ? `PRÍPAD Č. ${activeCase.number}` : state.ledger ? "KAPITOLA TRETIA" : part ? "KAPITOLA DRUHÁ" : "KAPITOLA PRVÁ";
    $("#chapter-title").textContent = activeCase?.title ?? (state.ledger ? ledgerTitle : part ? "Svedkovia a alibi" : chapter.title);
    const date = activeCase?.date ?? "15. október 1895, podvečer";
    $("#chapter-place").innerHTML = `${part ? rooms[room].place : "Mestský archív, Prešporok"}<br>${date}`;
    $("#scene-title").textContent = title.toLocaleUpperCase("sk");
    $(".play-area").setAttribute("aria-label", title);
    $("#scene-help").textContent = part
      ? "Preskúmaj záznam alebo oslov svedka."
      : "Klikni na predmet alebo oslov Annu pri okne.";
    $("#hotspots").innerHTML = items.map((item) => {
      const [x, y, w, h] = item.box ?? [item.x, item.y, item.w, item.h];
      return `<button class="hotspot${item.showLabel ? " named" : ""}" data-object="${item.id}" aria-label="${item.label}" style="left:${x / 7.68}%;top:${y / 4.32}%;width:${w / 7.68}%;height:${h / 4.32}%"><span>${item.label}</span></button>`;
    }).join("");
    $("#object-list").innerHTML = items.map((item) =>
      `<button data-object="${item.id}">${item.label}</button>`).join("");
    const locationNav = $("#locations");
    if (locationNav.dataset.chapter !== $("#chapter-label").textContent) {
      locationNav.dataset.chapter = $("#chapter-label").textContent;
      locationNav.innerHTML = part ? Object.entries(rooms).map(([id, { title }]) =>
        `<button class="secondary" data-location="${id}">${title}</button>`).join("") : "";
    }
    locationNav.querySelectorAll("[data-location]").forEach((button) =>
      button.setAttribute("aria-pressed", String(button.dataset.location === room)));
  }
  items.forEach((item) => {
    const found = part
      ? part.evidence.includes(item.id)
      : item.evidence
        ? state.evidence.includes(item.evidence)
        : state.inspected.includes(item.id);
    $(`.hotspot[data-object="${item.id}"]`).classList.toggle("found", found);
  });
}
function render() {
  const part = activeCase?.part ?? state.ledger ?? state.alibis;
  const roomClues = activeCase?.clues ?? (state.ledger ? ledgerClues : clues);
  const total = part ? roomClues.length : chapter.evidence.length;
  const recorded = part ? part.evidence.length : state.evidence.length;
  renderRoom(part, activeCase?.locations ?? (state.ledger ? ledgerLocations : locations), roomClues);
  $("#case-number").textContent = activeCase?.number ?? "01";
  $("#case-edition").textContent = activeCase?.edition ?? "PREŠPOROK, 1895";
  $("#case-quote").textContent = activeCase?.quote ?? "„Pravda nie je v tom, čo bolo napísané, ale v tom, čo niekto vymazal.“";
  $("#case-quote-source").textContent = activeCase?.quoteSource ?? "Útržok bez podpisu";
  const completed = activeCase ? !activeCase.task(part) : state.ledger ? ledgerCompleted(state.ledger) : part ? part.completed : state.completed;
  $("#objective").textContent = activeCase
    ? activeCase.objective(part)
    : state.started
    ? currentObjective(state)
    : "Objasni večernú návštevu v pracovni nezvestného mestského archivára.";
  $("#evidence-count").textContent = `${recorded} / ${total}`;
  $("#progress-fill").style.width = `${recorded / total * 100}%`;
  const inventoryClues = activeCase?.clues ?? chapter.evidence;
  const inventoryEvidence = activeCase?.part.evidence ?? state.evidence;
  const count = inventoryClues.filter((item) => item.portable && inventoryEvidence.includes(item.id)).length;
  $("#inventory-count").textContent =
    `${count} ${count === 1 ? "predmet" : count > 1 && count < 5 ? "predmety" : "predmetov"}`;
  $("#continue").hidden = !state.started;
  $("#new-game").className = state.started ? "secondary" : "primary";
  for (const { id, title, part } of standaloneCases) {
    $(`#open-${id}`).textContent = part ? `Pokračovať: ${title}` : title;
    $(`#reset-${id}`).hidden = !part;
  }
  $("#main-menu").hidden = !menuOpen;
  $("#hotspots").inert = menuOpen;
  $(".investigation-tools").inert = menuOpen;
  $("#show-objects").disabled = menuOpen;
  $("#object-list").inert = menuOpen;
  $("#locations").hidden = !part || menuOpen;
  $("#enter-alibis").hidden = Boolean(activeCase) || !state.completed || Boolean(part) || menuOpen;
  $("#enter-ledger").hidden = Boolean(activeCase) || !state.alibis?.completed || Boolean(state.ledger) || menuOpen;
  $("#scene-mode").textContent = completed
    ? activeCase ? "PRÍPAD UZAVRETÝ" : "KAPITOLA UZAVRETÁ"
    : "PRESKÚMAJ MIESTNOSŤ";
  $("#save-status").textContent =
    (activeCase ? activeCase.warning : storageWarning || (menuOpen ? standaloneCases.find(({ warning }) => warning)?.warning : "")) ||
    (activeCase || state.started
      ? "Postup sa automaticky ukladá v tomto prehliadači."
      : "Prípad čaká na otvorenie.");
}
function startNew() {
  activeCase = null;
  menuOpen = false;
  hintLevel = 0;
  commit({ ...freshState(), started: true });
  modal(
    "Zmiznutie Emila Farkaša",
    "OTVORENIE PRÍPADU",
    `<p class="lead">${chapter.intro}</p><div class="paper-note"><span class="eyebrow">TVOJA ÚLOHA</span><p>Preskúmaj štyri stopy, over časový rozpor a rozhodni, čo treba preveriť ďalej.</p></div><p>Hra nemá časový limit. Predmety môžeš skúmať opakovane. Postup sa priebežne ukladá, ak to prehliadač umožňuje. Stav ukladania nájdeš pod pracovňou.</p><button id="begin" class="primary">Vstúpiť do pracovne</button>`,
  );
  $("#begin").onclick = closeDialog;
}
function newGame() {
  if (!state.started) return startNew();
  modal(
    "Začať nové vyšetrovanie?",
    "NOVÁ HRA",
    '<p>Doterajší postup v tomto prehliadači sa nahradí novou hrou.</p><div class="button-row"><button id="confirm-reset" class="primary">Začať od začiatku</button><button id="cancel-reset" class="secondary">Ponechať doterajšiu hru</button></div>',
  );
  $("#confirm-reset").onclick = startNew;
  $("#cancel-reset").onclick = closeDialog;
}
function openObject(id) {
  if (menuOpen) return;
  if (activeCase) return activeCase.view.openClue(id);
  if (state.ledger) return ledger.openClue(id);
  if (state.alibis) return alibis.openClue(id);
  if (id === "anna") return dialogue();
  const item = chapter.objects.find((item) => item.id === id);
  if (!item) return;
  commit(inspect(state, id));
  const evidence = chapter.evidence.find((e) => e.id === item.evidence);
  const found = evidence && state.evidence.includes(evidence.id);
  modal(
    item.label,
    evidence ? "PRESKÚMANIE STOPY" : "PRIESKUM PRACOVNE",
    `<p class="lead">${item.description}</p>${evidence ? `<blockquote>${escape(evidence.text)}</blockquote><p>${evidence.note}</p><button id="collect" class="${found ? "secondary" : "primary"}" ${found ? "disabled" : ""}>${found ? "Už zaznamenané v denníku" : evidence.portable ? "Vziať a zaznamenať" : "Zaznamenať do denníka"}</button>` : '<p class="muted">Pozorovanie sa uložilo do denníka.</p>'}`,
  );
  if (evidence && !found)
    $("#collect").onclick = () => {
      commit(collect(state, id));
      openObject(id);
      toast(`Nová stopa: ${evidence.title}`);
    };
}
function dialogue(active = null) {
  const line = chapter.dialogues.find((item) => item.id === active);
  const lines = chapter.dialogues.filter(
    (item) => !item.requires || state.deductions.includes(item.requires),
  );
  modal(
    "Anna Weissová",
    "ROZHOVOR / ARCHIVÁROVA SPOLUPRACOVNÍČKA",
    `<div class="dialogue-intro"><span class="portrait" aria-hidden="true"><span></span></span><p>${line ? escape(line.answer) : "„Ak nám má niečo pomôcť nájsť Emila, budú to jeho záznamy. Opýtaj sa ma, čo potrebuješ vedieť.“"}</p></div><p class="eyebrow">${line ? "POKRAČOVAŤ V ROZHOVORE" : "VYBER OTÁZKU"}</p><div class="questions">${lines.map((item) => `<button data-ask="${item.id}"><span>${item.question}</span>${state.asked.includes(item.id) ? "<small>Zaznamenané</small>" : item.requires ? "<small>Nová otázka</small>" : ""}</button>`).join("")}</div>`,
  );
  document.querySelectorAll("[data-ask]").forEach(
    (button) =>
      (button.onclick = () => {
        const id = button.dataset.ask;
        commit(ask(state, id));
        dialogue(id);
      }),
  );
}
function evidenceArticle(item) {
  return `<article class="evidence-entry"><span class="evidence-code">${item.code}</span><div><span class="eyebrow">${item.kind}</span><h3>${item.title}</h3><blockquote>${escape(item.text)}</blockquote><p>${item.note}</p></div></article>`;
}
function journal() {
  if (activeCase) return activeCase.view.journal();
  const evidence = chapter.evidence.filter((item) =>
    state.evidence.includes(item.id),
  );
  const spoken = chapter.dialogues.filter((item) =>
    state.asked.includes(item.id),
  );
  const notes = chapter.objects.filter(
    (item) =>
      !item.evidence && item.id !== "anna" && state.inspected.includes(item.id),
  );
  modal(
    "Vyšetrovací denník",
    "SPIS Č. 01 / EMIL FARKAŠ",
    `<div class="paper-note"><span class="eyebrow">AKTUÁLNY CIEĽ</span><p>${currentObjective(state)}</p></div><h3>Archivárova pracovňa (${evidence.length}/4)</h3>${evidence.length ? evidence.map(evidenceArticle).join("") : "<p>Zatiaľ nemáš zaznamenané dôkazy. Preskúmaj pracovňu a porozprávaj sa s Annou.</p>"}${state.deductions.length ? `<h3>Zistená súvislosť</h3><div class="paper-note"><p>${chapter.deduction.text}</p></div>` : ""}${spoken.length ? `<h3>Výpovede Anny Weissovej</h3>${spoken.map((item) => `<details><summary>${item.question}</summary><p>${escape(item.answer)}</p></details>`).join("")}` : ""}${notes.length ? `<h3>Ďalšie pozorovania</h3>${notes.map((item) => `<details><summary>${item.label}</summary><p>${escape(item.description)}</p></details>`).join("")}` : ""}${state.completed ? "<h3>Záver kapitoly</h3><p>Preveriť návrat úradníka a dôvod večerného stretnutia. Jeho vina na zmiznutí archivára sa nepreukázala.</p>" : ""}`,
  );
  if (state.alibis) {
    $("#dialog-body").insertAdjacentHTML("beforeend", alibis.journalSection(state.alibis));
  }
  if (state.ledger) {
    $("#dialog-body").insertAdjacentHTML("beforeend", ledger.journalSection(state.ledger));
  }
}
function inventory() {
  if (activeCase) return activeCase.view.inventory();
  const items = chapter.evidence.filter(
    (item) => item.portable && state.evidence.includes(item.id),
  );
  modal(
    "Inventár",
    "PREDMETY VO TVOJEJ TAŠKE",
    `${items.length ? items.map(evidenceArticle).join("") : '<p class="lead">Taška je zatiaľ prázdna.</p><p>Zápisník a voľný účtovný doklad môžeš vziať so sebou. Kniha návštev zostane v archíve; jej záznam nájdeš v denníku.</p>'}`,
  );
}
function board() {
  if (activeCase) return activeCase.view.board();
  if (state.ledger) return ledger.board();
  if (state.alibis) return alibis.board();
  const evidence = chapter.evidence.filter((item) =>
    state.evidence.includes(item.id),
  );
  modal(
    "Dedukčná tabuľa",
    "POROVNAJ ZÁZNAMY. PODLOŽ SVOJ ZÁVER.",
    `<p>Označ dve stopy, medzi ktorými vidíš overiteľný rozpor. Potom over ich súvislosť.</p><div class="evidence-grid">${evidence.map((item) => `<label class="evidence-card"><input type="checkbox" name="deduction" value="${item.id}"><span class="eyebrow">DÔKAZ ${item.code} / ${item.kind}</span><h3>${item.title}</h3><p>${escape(item.text)}</p></label>`).join("")}</div>${evidence.length < 2 ? '<p class="paper-note">Na porovnávanie potrebuješ aspoň dve zaznamenané stopy.</p>' : ""}<button class="primary" id="deduce" ${evidence.length < 2 ? "disabled" : ""}>Overiť súvislosť</button><p id="deduction-feedback" class="feedback" role="status">${state.deductions.length ? chapter.deduction.text : ""}</p><div id="hypothesis-area"></div>`,
  );
  $("#deduce").onclick = () => {
    const selected = [
      ...document.querySelectorAll('[name="deduction"]:checked'),
    ].map((el) => el.value);
    const result = deduce(state, selected);
    commit(result.state);
    $("#deduction-feedback").textContent = result.message;
    if (result.success) {
      hypothesisArea();
      toast("Nový poznatok. V rozhovore s Annou je dostupná nová otázka.");
    }
  };
  hypothesisArea();
}
function hypothesisArea() {
  const area = $("#hypothesis-area");
  if (!area) return;
  if (!state.deductions.length) {
    area.innerHTML = "";
    return;
  }
  if (!state.asked.includes("return")) {
    area.innerHTML =
      '<div class="paper-note"><h3>Časový rozpor je odhalený</h3><p>Pred záverom sa opýtaj Anny na večernú návštevu. V rozhovore je dostupná nová otázka.</p><button id="back-anna" class="secondary">Porozprávať sa s Annou</button></div>';
    $("#back-anna").onclick = () => dialogue();
    return;
  }
  area.innerHTML = `<hr><h3>Ďalší postup vyšetrovania</h3><p>Anna videla úradníka večer znovu v archíve. Vyber primeraný záver a označ dva pôvodné dôkazy, ktoré odôvodňujú preverenie časového rozporu.</p><fieldset><legend>Čo treba urobiť ďalej?</legend>${chapter.hypotheses.map((item) => `<label class="choice"><input type="radio" name="hypothesis" value="${item.id}"><span>${item.text}</span></label>`).join("")}</fieldset><fieldset><legend>Podporujúce dôkazy</legend>${chapter.evidence
    .filter((item) => state.evidence.includes(item.id))
    .map(
      (item) =>
        `<label class="choice"><input type="checkbox" name="support" value="${item.id}"><span>${item.code} / ${item.title}</span></label>`,
    )
    .join(
      "",
    )}</fieldset><button id="conclude" class="primary">Potvrdiť ďalší postup</button><p id="conclusion-feedback" class="feedback" role="status"></p>`;
  $("#conclude").onclick = () => {
    const hypothesis = $('[name="hypothesis"]:checked')?.value;
    const selected = [
      ...document.querySelectorAll('[name="support"]:checked'),
    ].map((el) => el.value);
    const result = conclude(state, hypothesis, selected);
    commit(result.state);
    if (result.success) ending();
    else $("#conclusion-feedback").textContent = result.message;
  };
}
function ending() {
  modal(
    "Nie odchod. Návrat.",
    "PRVÁ KAPITOLA UZAVRETÁ",
    '<p class="lead">Kniha návštev zaznamenáva Szabóovu prítomnosť o 19.15. Anna potvrdila, že ho večer videla znovu v archíve.</p><div class="paper-note"><span class="eyebrow">ZÁVER VYŠETROVANIA</span><p>Úradník mohol o šiestej odísť a neskôr sa vrátiť. Jeho ranná výpoveď návrat nevysvetľuje. Treba preveriť dôvod večernej návštevy a plánované stretnutie s archivárom.</p></div><h3>Svedkovia a alibi</h3><p>Na chodbe archívu ešte slúži vrátnik. Možno videl, s čím sa Szabó večer vrátil.</p><div class="button-row"><button id="next-chapter" class="primary">Pokračovať do druhej kapitoly</button><button id="review" class="secondary">Vrátiť sa do pracovne</button><button id="ending-journal" class="secondary">Prečítať denník</button></div>',
  );
  $("#next-chapter").onclick = startAlibis;
  $("#review").onclick = closeDialog;
  $("#ending-journal").onclick = journal;
}
function startAlibis() {
  closeDialog();
  commit(enterAlibis(state));
  $('[data-location="hallway"]').focus();
}
function startLedger() {
  closeDialog();
  commit(enterLedger(state));
  $('[data-location="repository"]').focus();
}
function showHint() {
  const part = activeCase?.part ?? state.ledger ?? state.alibis;
  const task = activeCase?.task(part);
  if (activeCase ? !task : state.ledger ? ledgerCompleted(part) : part ? part.completed : state.completed) {
    toast(activeCase ? "Prípad je dokončený. Svoj záver nájdeš v denníku." : "Kapitola je dokončená. Svoj záver nájdeš v denníku.");
    return;
  }
  const level = Math.min(hintLevel, 2);
  const availableHints = task?.hints ?? (state.ledger ? ledgerHints(part) : part ? alibisHints(part) : hints(state));
  modal(
    "Pomoc pri vyšetrovaní",
    `NÁPOVEDA ${level + 1} Z 3`,
    `<p class="lead">${availableHints[level]}</p><p>Nápoveda nemení dôkazy ani výsledok vyšetrovania.</p><button id="next-hint" class="secondary">${level < 2 ? "Konkrétnejšia nápoveda" : "Späť do vyšetrovania"}</button>`,
  );
  $("#next-hint").onclick = () => {
    if (level < 2) {
      hintLevel++;
      showHint();
    } else closeDialog();
  };
}
let settings = { largeText: false, highlight: false };
try {
  const saved = JSON.parse(storage.getItem("tajomstvo-settings"));
  if (saved)
    settings = {
      largeText: saved.largeText === true,
      highlight: saved.highlight === true,
    };
} catch {
  /* defaults remain usable */
}
function applySettings() {
  document.body.classList.toggle("large-text", settings.largeText);
  $("#hotspots").classList.toggle("highlight-all", settings.highlight);
}
function settingsModal() {
  modal(
    "Nastavenia",
    "ČITATEĽNOSŤ A OVLÁDANIE",
    `<label class="choice"><input id="large-text" type="checkbox" ${settings.largeText ? "checked" : ""}><span>Väčšie písmo v rozhovoroch a dokumentoch</span></label><label class="choice"><input id="highlight-all" type="checkbox" ${settings.highlight ? "checked" : ""}><span>Trvalo zvýrazniť interaktívne predmety</span></label><h3>Ovládanie</h3><p>Myšou vyber predmet alebo otázku. Klávesom Tab prechádzaš ovládacie prvky, Enter alebo medzerník ich aktivuje. Escape zatvorí otvorené okno. Predmety sú dostupné aj cez textový zoznam pod scénou.</p><p>Prototyp je bez zvuku a časového limitu. Postup sa ukladá v tomto prehliadači na tejto adrese.</p>`,
  );
  const update = () => {
    settings = {
      largeText: $("#large-text").checked,
      highlight: $("#highlight-all").checked,
    };
    applySettings();
    try {
      storage.setItem("tajomstvo-settings", JSON.stringify(settings));
    } catch {
      toast("Nastavenia sa použili, ale nepodarilo sa ich uložiť.");
    }
  };
  $("#large-text").onchange = update;
  $("#highlight-all").onchange = update;
}
for (const selector of ["#hotspots", "#object-list"]) {
  $(selector).onclick = (event) => {
    const button = event.target.closest("[data-object]");
    if (button) openObject(button.dataset.object);
  };
}
$("#enter-alibis").onclick = startAlibis;
$("#enter-ledger").onclick = startLedger;
$("#locations").onclick = (event) => {
  const button = event.target.closest("[data-location]");
  if (!button || menuOpen) return;
  if (activeCase) {
    if (Object.hasOwn(activeCase.locations, button.dataset.location)) {
      commitCase(activeCase, { ...activeCase.part, location: button.dataset.location });
    }
    return;
  }
  const visit = state.ledger ? visitLedgerLocation : visitLocation;
  commit(visit(state, button.dataset.location));
};
$("#close-dialog").onclick = closeDialog;
dialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  closeDialog();
});
$("#new-game").onclick = newGame;
function startCase(entry) {
  activeCase = entry;
  menuOpen = false;
  hintLevel = 0;
  commitCase(entry, entry.fresh());
  modal(entry.title, "OTVORENIE PRÍPADU", `<p class="lead">${entry.intro}</p><button id="begin-${entry.id}" class="primary">${entry.begin}</button>`);
  $(`#begin-${entry.id}`).onclick = () => {
    closeDialog();
    $(`[data-location="${entry.part.location}"]`).focus();
  };
}
for (const entry of standaloneCases) {
  $(`#open-${entry.id}`).onclick = () => {
    if (!entry.part) return startCase(entry);
    activeCase = entry;
    menuOpen = false;
    hintLevel = 0;
    render();
    if (!entry.task(entry.part)) entry.view.ending();
    else $(`[data-location="${entry.part.location}"]`).focus();
  };
  $(`#reset-${entry.id}`).onclick = () => {
    modal("Začať prípad odznova?", entry.title, `<p>Uložený postup prípadu ${entry.title} sa nahradí novým vyšetrovaním.</p><div class="button-row"><button id="confirm-${entry.id}-reset" class="primary">Začať od začiatku</button><button id="cancel-${entry.id}-reset" class="secondary">Ponechať postup</button></div>`);
    $(`#confirm-${entry.id}-reset`).onclick = () => {
      closeDialog();
      startCase(entry);
    };
    $(`#cancel-${entry.id}-reset`).onclick = closeDialog;
  };
}
$("#continue").onclick = () => {
  activeCase = null;
  hintLevel = 0;
  menuOpen = false;
  render();
  if (state.ledger) {
    if (ledgerCompleted(state.ledger)) ledger.ending();
  } else if (state.alibis?.completed) alibis.ending();
  else if (!state.alibis && state.completed) ending();
};
$("#menu-button").onclick = () => {
  closeDialog();
  menuOpen = !menuOpen;
  render();
};
$("#brand").onclick = (event) => {
  event.preventDefault();
  closeDialog();
  menuOpen = true;
  render();
};
$("#show-objects").onclick = () => {
  const list = $("#object-list");
  list.hidden = !list.hidden;
  $("#show-objects").setAttribute("aria-expanded", String(!list.hidden));
};
$("#inventory").onclick = inventory;
$("#journal").onclick = journal;
$("#board").onclick = board;
$("#hint").onclick = showHint;
$("#settings").onclick = settingsModal;
$("#settings-menu").onclick = settingsModal;
$("#about").onclick = () =>
  modal(
    "O hre",
    "TAJOMSTVO STARÉHO MESTA",
    "<p>Historická detektívna adventúra z Prešporka. Príbehy, postavy a dokumenty sú fiktívne. Dobové interiéry sú výtvarnou interpretáciou.</p><p>Hra má štyri prípady. Postup každého sa ukladá samostatne v prehliadači.</p>",
  );
if (import.meta.hot) import.meta.hot.dispose(() => game.destroy(true));
applySettings();
render();
