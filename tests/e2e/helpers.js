import { expect } from "@playwright/test";

export async function begin(page, url = "/") {
  await page.goto(url);
  await expect(page.locator("#scene")).toHaveAttribute("data-ready", "true");
  await page.getByRole("button", { name: "Nová hra", exact: true }).click();
  await page.getByRole("button", { name: "Vstúpiť do pracovne" }).click();
}
export async function close(page) {
  await page.getByRole("button", { name: "Zavrieť", exact: true }).click();
}
export async function talk(page, question) {
  await page
    .getByRole("button", { name: "Anna Weissová", exact: true })
    .click();
  await page.getByRole("button", { name: question, exact: false }).click();
}
export async function gather(page) {
  await talk(page, "Čo povedal úradník Szabó?");
  await close(page);
  for (const [label, action] of [
    ["Kniha návštev", "Zaznamenať do denníka"],
    ["Archivárov zápisník", "Vziať a zaznamenať"],
    ["Účtovný doklad", "Vziať a zaznamenať"],
  ]) {
    await page
      .locator(".hotspots")
      .getByRole("button", { name: label, exact: true })
      .click();
    await page.getByRole("button", { name: action, exact: true }).click();
    await close(page);
  }
}
