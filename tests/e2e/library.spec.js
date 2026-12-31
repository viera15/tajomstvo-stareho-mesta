import { test, expect } from "@playwright/test";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { writeFile } from "node:fs/promises";
import { close } from "./helpers.js";

test("tretí prípad sa dá vyriešiť offline vrátane obnovenia a časovej osi", async ({ page, context }, testInfo) => {
  const errors = [];
  const network = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (request) => {
    if (/^https?:/.test(request.url())) network.push(request.url());
  });
  await context.setOffline(true);
  await page.goto(pathToFileURL(resolve("balik/Tajomstvo_stareho_mesta.html")).href);
  await expect(page.locator("#scene")).toHaveAttribute("data-ready", "true");

  const desktop = page.viewportSize();
  await page.setViewportSize({ width: 390, height: 844 });
  for (const id of ["open-library", "settings-menu"]) {
    const menu = await page.locator("#main-menu").boundingBox();
    const button = await page.locator(`#${id}`).boundingBox();
    expect(button.y + button.height).toBeLessThanOrEqual(menu.y + menu.height);
  }
  await page.setViewportSize(desktop);
  await page.locator("#open-poster").click();
  await page.locator("#begin-poster").click();
  await page.locator('.hotspot[data-object="proof"]').click();
  await page.locator("#record-clue").click();
  await close(page);
  await page.locator("#menu-button").click();
  await page.locator("#open-library").click();
  await page.locator("#begin-library").click();
  await expect(page.locator("#case-number")).toHaveText("03");
  await expect(page.locator("#case-edition")).toHaveText("PREŠPOROK, 1478");

  const canvas = page.locator("#scene canvas");
  const roomPixels = () => canvas.evaluate((element) => {
    const drawing = element.getContext("2d");
    const samples = [];
    for (const y of [65, 145, 225, 305]) {
      for (const x of [70, 190, 310, 430, 550, 670]) {
        samples.push(Array.from(drawing.getImageData(x, y, 1, 1).data).join());
      }
    }
    return samples;
  });
  const roomImage = async (name) => {
    const png = await canvas.evaluate((element) => element.toDataURL("image/png").split(",")[1]);
    await writeFile(testInfo.outputPath(`${name}.png`), Buffer.from(png, "base64"));
    await page.screenshot({ path: testInfo.outputPath(`${name}-playfield.png`) });
  };
  await expect.poll(async () => new Set(await roomPixels()).size).toBeGreaterThan(12);
  const libraryPixels = await roomPixels();
  await roomImage("library");

  const openClue = (id) => page.locator(`.hotspot[data-object="${id}"]`).click();
  const record = async (id) => {
    await openClue(id);
    await page.locator("#record-clue").click();
    await close(page);
  };
  const visit = (id) => page.locator(`[data-location="${id}"]`).click();
  const selectFinding = async (answer, evidence) => {
    await page.locator("#board").click();
    await page.locator(`[name="library-theory"][value="${answer}"]`).check();
    for (const id of evidence) await page.locator(`[name="library-clues"][value="${id}"]`).check();
    await page.getByRole("button", { name: "Overiť záver", exact: true }).click();
  };
  const solve = async (answer, evidence) => {
    await selectFinding(answer, evidence);
    await page.locator("#library-review").click();
  };
  await openClue("keeper");
  await expect(page.locator("#record-clue")).toHaveCount(0);
  await close(page);
  for (const id of ["catalog", "manuscript", "packet"]) await record(id);
  await selectFinding("same", ["catalog", "manuscript", "packet"]);
  await expect(page.locator("#library-feedback")).toContainText("nemá oporu");
  await close(page);
  await solve("substitute", ["catalog", "manuscript", "packet"]);
  await visit("bindery");
  await expect.poll(roomPixels).not.toEqual(libraryPixels);
  await expect.poll(async () => new Set(await roomPixels()).size).toBeGreaterThan(12);
  await roomImage("bindery");
  await openClue("leaf");
  await expect(page.locator("#record-clue")).toHaveCount(0);
  await close(page);
  for (const id of ["wrapper", "seal", "binder", "leaf"]) await record(id);
  await solve("mill", ["wrapper", "seal"]);
  await page.reload();
  await page.locator("#open-library").click();
  await expect(page.locator("#scene-title")).toHaveText("KNÍHVIAZAČSKÁ DIELŇA");
  await expect(page.locator("#evidence-count")).toHaveText("7 / 9");
  await visit("library");
  await record("keeper");
  await solve("exclusive", ["packet", "keeper", "leaf"]);

  await page.locator("#board").click();
  await expect(page.locator("#dialog-body")).toContainText("dielenskej knihy");
  await close(page);
  await visit("bindery");
  await record("intake");
  await page.locator("#board").click();
  const order = async (ids) => {
    for (const [index, id] of ids.entries()) {
      await page.locator('#library-timeline [name="event"]').nth(index).selectOption(id);
    }
    await page.getByRole("button", { name: "Overiť časovú os a uzavrieť prípad" }).click();
  };
  await order(["received", "removed", "returned", "returned"]);
  await expect(page.locator("#library-feedback")).toContainText("práve raz");
  await order(["received", "removed", "delivery", "returned"]);
  await expect(page.locator("#library-feedback")).toContainText("Poradie nesedí");
  await page.setViewportSize({ width: 390, height: 844 });
  const dialog = page.locator("#dialog");
  await expect.poll(() => dialog.evaluate((element) => element.scrollWidth)).toBeLessThanOrEqual(390);
  await page.screenshot({ path: testInfo.outputPath("library-mobile-timeline.png") });
  await order(["received", "removed", "returned", "delivery"]);
  await expect(page.locator("#dialog-title")).toHaveText("Prípad je uzavretý");
  await page.locator("#library-journal").click();
  await expect(page.locator("#dialog-body")).toContainText("Overená časová os");
  await expect(page.locator("#dialog-body")).toContainText("Zaznamenané stopy (9/9)");

  await page.reload();
  await page.locator("#open-library").click();
  await expect(page.locator("#dialog-title")).toHaveText("Prípad je uzavretý");
  await close(page);
  await page.locator("#menu-button").click();
  await page.locator("#reset-library").click();
  await page.locator("#cancel-library-reset").click();
  await page.locator("#reset-library").click();
  await page.locator("#confirm-library-reset").click();
  await page.locator("#begin-library").click();
  await expect(page.locator("#evidence-count")).toHaveText("0 / 9");
  await page.locator("#menu-button").click();
  await page.locator("#open-poster").click();
  await expect(page.locator("#evidence-count")).toHaveText("1 / 6");
  expect(errors).toEqual([]);
  expect(network).toEqual([]);
});
