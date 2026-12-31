import { test, expect } from "@playwright/test";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { close } from "./helpers.js";

test("štvrtý prípad funguje offline aj po obnovení postupu", async ({ page, context }, testInfo) => {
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
  const menu = page.locator("#main-menu");
  for (const id of ["open-exhibition", "settings-menu"]) {
    const bounds = await menu.boundingBox();
    const button = await page.locator(`#${id}`).boundingBox();
    expect(button.y + button.height).toBeLessThanOrEqual(bounds.y + bounds.height);
  }
  await page.setViewportSize(desktop);
  await page.locator("#open-library").click();
  await page.locator("#begin-library").click();
  await page.locator('.hotspot[data-object="catalog"]').click();
  await page.locator("#record-clue").click();
  await close(page);
  await page.locator("#menu-button").click();
  await page.locator("#open-exhibition").click();
  await page.locator("#begin-exhibition").click();
  await expect(page.locator("#case-number")).toHaveText("04");

  const roomPixels = () => page.locator("#scene canvas").evaluate((canvas) => {
    const drawing = canvas.getContext("2d");
    const pixels = [];
    for (const y of [65, 145, 225, 305]) {
      for (const x of [70, 190, 310, 430, 550, 670]) {
        pixels.push(Array.from(drawing.getImageData(x, y, 1, 1).data).join());
      }
    }
    return pixels;
  });
  const openClue = (id) => page.locator(`.hotspot[data-object="${id}"]`).click();
  const visit = (id) => page.locator(`[data-location="${id}"]`).click();
  const record = async (...ids) => {
    for (const id of ids) {
      await openClue(id);
      await page.locator("#record-clue").click();
      await close(page);
    }
  };
  const chooseFinding = async (answer, evidence) => {
    await page.locator("#board").click();
    await page.locator(`[name="exhibition-theory"][value="${answer}"]`).check();
    for (const id of evidence) await page.locator(`[name="exhibition-clues"][value="${id}"]`).check();
    await page.getByRole("button", { name: "Overiť záver", exact: true }).click();
  };
  const solve = async (answer, evidence) => {
    await chooseFinding(answer, evidence);
    await page.locator("#exhibition-review").click();
  };

  await expect.poll(async () => new Set(await roomPixels()).size).toBeGreaterThan(12);
  const gallery = await roomPixels();
  await page.screenshot({ path: testInfo.outputPath("room-1.png") });
  await record("frame", "sketch", "owner");
  await visit("packing");
  await expect.poll(roomPixels).not.toEqual(gallery);
  const packing = await roomPixels();
  await page.screenshot({ path: testInfo.outputPath("room-2.png") });
  await openClue("packer");
  await expect(page.locator("#record-clue")).toHaveCount(0);
  await close(page);
  await chooseFinding("portrait", ["frame", "owner"]);
  await expect(page.locator("#exhibition-feedback")).toContainText("nemá oporu");
  await close(page);
  await solve("portrait", ["frame", "sketch", "owner"]);
  await record("weights", "tag", "packer");
  await solve("pliers", ["weights", "tag", "packer"]);
  await visit("dispatch");
  await expect.poll(roomPixels).not.toEqual(packing);
  await expect.poll(roomPixels).not.toEqual(gallery);
  await page.screenshot({ path: testInfo.outputPath("room-3.png") });
  await record("routes", "receipt");
  await openClue("order");
  await expect(page.locator("#record-clue")).toHaveCount(0);
  await close(page);
  await page.reload();
  await page.locator("#open-exhibition").click();
  await expect(page.locator('[data-location="dispatch"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#evidence-count")).toHaveText("8 / 9");

  await solve("shop", ["tag", "routes", "receipt"]);
  await page.locator("#board").click();
  await expect(page.locator("#exhibition-report")).toHaveCount(0);
  await close(page);
  await record("order");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator("#board").click();
  await expect.poll(() => page.locator("#dialog").evaluate((dialog) => dialog.scrollWidth)).toBeLessThanOrEqual(390);
  const submitReport = async (...values) => {
    const fields = page.locator('#exhibition-report [name="answer"]');
    for (const [index, value] of values.entries()) await fields.nth(index).selectOption(value);
    await page.getByRole("button", { name: "Overiť správu a uzavrieť prípad" }).click();
  };
  await submitReport("shop", "sale", "both");
  await expect(page.locator("#exhibition-feedback")).toContainText("nesedí");
  await page.screenshot({ path: testInfo.outputPath("mobile-report.png") });
  await submitReport("shop", "sale", "sketch");
  await expect(page.locator("#dialog-title")).toHaveText("Prípad je uzavretý");
  await page.reload();
  await page.locator("#open-exhibition").click();
  await expect(page.locator("#dialog-title")).toHaveText("Prípad je uzavretý");
  await page.locator("#exhibition-journal").click();
  await expect(page.locator("#dialog-body")).toContainText("Zaznamenané stopy (9/9)");
  await close(page);
  await page.locator("#menu-button").click();
  await page.locator("#open-library").click();
  await expect(page.locator("#evidence-count")).toHaveText("1 / 9");
  expect(errors).toEqual([]);
  expect(network).toEqual([]);
});
