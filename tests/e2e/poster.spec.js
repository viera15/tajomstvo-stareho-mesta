import { test, expect } from "@playwright/test";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { close } from "./helpers.js";

test("druhý prípad funguje offline a zachováva samostatný postup", async ({ page, context }, testInfo) => {
  const requests = [];
  const errors = [];
  page.on("request", (request) => {
    if (/^https?:/.test(request.url())) requests.push(request.url());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await context.setOffline(true);
  await page.goto(pathToFileURL(resolve("balik/Tajomstvo_stareho_mesta.html")).href);
  await expect(page.locator("#scene")).toHaveAttribute("data-ready", "true");
  const desktop = page.viewportSize();
  await page.setViewportSize({ width: 390, height: 844 });
  const menu = await page.locator("#main-menu").boundingBox();
  const caseButton = await page.locator("#open-poster").boundingBox();
  expect(caseButton.y + caseButton.height).toBeLessThanOrEqual(menu.y + menu.height);
  await page.setViewportSize(desktop);
  await page.locator("#new-game").click();
  await page.locator("#begin").click();
  await page.locator('.hotspot[data-object="anna"]').click();
  await page.locator('[data-ask="statement"]').click();
  await close(page);
  await expect(page.locator("#evidence-count")).toHaveText("1 / 4");

  await page.locator("#menu-button").click();
  await page.getByRole("button", { name: "Plagát pred svitaním", exact: true }).click();
  await page.locator("#begin-poster").click();
  await expect(page.locator("#scene-title")).toHaveText("TLAČIAREŇ");
  const roomPixels = () => page.locator("#scene canvas").evaluate((canvas) => {
    const context = canvas.getContext("2d");
    return Array.from({ length: 12 }, (_, index) =>
      Array.from(context.getImageData(60 + (index % 6) * 120, 105 + Math.floor(index / 6) * 210, 1, 1).data).join());
  });
  await expect.poll(async () => new Set(await roomPixels()).size).toBeGreaterThan(5);
  await page.screenshot({ path: testInfo.outputPath("poster-printshop.png") });
  const printshopPixels = await roomPixels();

  const openClue = (id) => page.locator(`.hotspot[data-object="${id}"]`).click();
  const record = async (id) => {
    await openClue(id);
    await page.locator("#record-clue").click();
    await close(page);
  };
  const visit = (id) => page.locator(`[data-location="${id}"]`).click();
  const solve = async (answer, evidence, action = "Overiť záver") => {
    await page.locator("#board").click();
    await page.locator(`[name="poster-theory"][value="${answer}"]`).check();
    for (const id of evidence) await page.locator(`[name="poster-clues"][value="${id}"]`).check();
    await page.getByRole("button", { name: action, exact: true }).click();
  };

  await openClue("printer");
  await expect(page.locator("#dialog-body")).toContainText("Porovnaj plagát");
  await close(page);
  await record("proof");
  await visit("market");
  await expect(page.locator("#scene-title")).toHaveText("SPRÁVA TRHOVISKA");
  await expect.poll(roomPixels).not.toEqual(printshopPixels);
  await page.screenshot({ path: testInfo.outputPath("poster-market.png") });
  await record("notice");
  await record("register");
  await expect(page.locator("#objective")).toContainText("Otvor dedukčnú tabuľu");
  await solve("move", ["notice", "register"]);
  await expect(page.locator("#poster-feedback")).toContainText("Záver nie je podložený");
  await page.locator('[name="poster-theory"][value="hours"]').check();
  await page.getByRole("button", { name: "Overiť záver", exact: true }).click();
  await page.locator("#poster-review").click();

  await page.reload();
  await page.locator("#open-poster").click();
  await expect(page.locator("#scene-title")).toHaveText("SPRÁVA TRHOVISKA");
  await expect(page.locator("#evidence-count")).toHaveText("3 / 6");
  await visit("printshop");
  await record("printer");
  await solve("merchant", ["notice", "proof", "printer"]);
  await page.locator("#poster-review").click();
  await visit("market");
  await record("watchman");
  await record("ticket");
  await solve("fees", ["notice", "watchman", "ticket"], "Uzavrieť prípad");
  await expect(page.locator("#dialog-title")).toHaveText("Prípad je uzavretý");
  await page.locator("#poster-journal").click();
  await expect(page.locator("#dialog-body")).toContainText("Zaznamenané stopy (6/6)");
  await expect(page.locator("#dialog-body")).toContainText("Rozuzlenie");
  await close(page);

  await page.locator("#menu-button").click();
  await page.locator("#continue").click();
  await expect(page.locator("#evidence-count")).toHaveText("1 / 4");
  await page.locator("#menu-button").click();
  await page.locator("#open-poster").click();
  await expect(page.locator("#dialog-title")).toHaveText("Prípad je uzavretý");
  expect(errors).toEqual([]);
  expect(requests).toEqual([]);
});
