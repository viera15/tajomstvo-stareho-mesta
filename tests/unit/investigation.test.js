import { describe, expect, it } from "vitest";
import {
  freshState,
  inspect,
  collect,
  ask,
  deduce,
  conclude,
  objective,
  hints,
} from "../../src/systems/investigation.js";
import { decodeSave, loadGame, saveGame } from "../../src/systems/save.js";

const started = () => ({ ...freshState(), started: true });
function gather(order = ["visitors", "notebook", "receipt"]) {
  let state = started();
  for (const id of order) state = collect(inspect(state, id), id);
  return ask(state, "statement");
}
describe("Vyšetrovanie prvej kapitoly", () => {
  it("nepridá stopu bez preskúmania a neduplikuje ju", () => {
    expect(collect(started(), "visitors").evidence).toEqual([]);
    let state = gather();
    state = collect(inspect(state, "visitors"), "visitors");
    expect(state.evidence).toHaveLength(4);
    expect(ask(state, "statement").evidence).toHaveLength(4);
  });
  it("neodomkne následnú otázku pred dedukciou", () => {
    const state = gather();
    expect(ask(state, "return")).toBe(state);
    expect(ask(ask(started(), "lastSeen"), "lastSeen").asked).toEqual([
      "lastSeen",
    ]);
  });
  it.each(
    [
      [],
      ["statement"],
      ["statement", "notebook"],
      ["visitors", "receipt"],
      ["statement", "visitors", "notebook"],
      ["statement", "statement"],
    ].map((selected) => ({ selected })),
  )(
    "odmietne nepodloženú kombináciu $selected bez zmeny stavu",
    ({ selected }) => {
      const state = gather();
      const before = structuredClone(state);
      const result = deduce(state, selected);
      expect(result.success).toBe(false);
      expect(result.state).toEqual(before);
      expect(state).toEqual(before);
    },
  );
  it("odmietne uhádnutie identifikátorov nezískaných dôkazov", () => {
    expect(deduce(started(), ["statement", "visitors"]).success).toBe(false);
  });
  it.each([
    ["visitors", "notebook", "receipt"],
    ["receipt", "visitors", "notebook"],
    ["notebook", "receipt", "visitors"],
  ])("umožní dokončiť prípad nezávisle od poradia prieskumu %j", (...order) => {
    let state = gather(order);
    state = deduce(state, ["visitors", "statement"]).state;
    state = ask(state, "return");
    const result = conclude(state, "return", ["statement", "visitors"]);
    expect(result.success).toBe(true);
    expect(result.state.completed).toBe(true);
    expect(decodeSave(JSON.stringify(result.state))).toEqual(result.state);
  });
  it("správna hypotéza bez dôkazov a unáhlené obvinenie nestačia", () => {
    let state = ask(
      deduce(gather(), ["statement", "visitors"]).state,
      "return",
    );
    for (const [hypothesis, selected] of [
      ["return", []],
      ["guilt", ["statement", "visitors"]],
      ["return", ["visitors", "notebook"]],
      ["return", ["statement", "visitors", "receipt"]],
    ]) {
      expect(conclude(state, hypothesis, selected).success).toBe(false);
      expect(state.completed).toBe(false);
    }
    expect(
      conclude(gather(), "return", ["statement", "visitors"]).success,
    ).toBe(false);
    state = {
      ...state,
      evidence: state.evidence.filter((id) => id !== "receipt"),
    };
    expect(conclude(state, "return", ["statement", "visitors"]).success).toBe(
      false,
    );
  });
  it("cieľ a tri úrovne pomoci sledujú aktuálny krok", () => {
    const states = [
      started(),
      ask(started(), "statement"),
      gather(),
      deduce(gather(), ["statement", "visitors"]).state,
    ];
    for (const state of states) {
      expect(objective(state)).toBeTruthy();
      expect(hints(state)).toHaveLength(3);
    }
  });
});
describe("Ukladanie a obnova", () => {
  it("obnoví celý postup a odmietne poškodené, cudzie a neplatné dáta", () => {
    const state = gather();
    expect(decodeSave(JSON.stringify(state))).toEqual(state);
    for (const raw of [
      "{broken",
      "null",
      "{}",
      JSON.stringify({ ...state, version: 99 }),
      JSON.stringify({ ...state, evidence: ["unknown"] }),
      JSON.stringify({ ...started(), completed: true }),
      JSON.stringify({ ...started(), asked: ["return"] }),
      JSON.stringify({ ...freshState(), inspected: ["letter"] }),
    ])
      expect(decodeSave(raw)).toBeNull();
  });
  it("zvládne zakázané úložisko bez pádu", () => {
    const unavailable = {
      getItem() {
        throw Error("denied");
      },
      setItem() {
        throw Error("quota");
      },
    };
    expect(loadGame(unavailable).warning).toBeTruthy();
    expect(saveGame(unavailable, gather())).toBe(false);
  });
  it("po resete neostanú staré informácie", () => {
    expect(started()).toEqual({
      version: 1,
      started: true,
      evidence: [],
      inspected: [],
      asked: [],
      deductions: [],
      completed: false,
    });
  });
});
