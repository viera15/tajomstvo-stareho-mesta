import { test, expect } from "@playwright/test";

import { begin, close, talk, gather } from "./helpers.js";
test("celá kapitola, nesprávne závery, obnova aj reset", async ({
  page,
}, testInfo) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await begin(page);
  await expect(page.locator(".hotspots")).toBeVisible();
  await page.screenshot({
    path: testInfo.outputPath("pracovna.png"),
    fullPage: true,
  });
  await talk(page, "Kedy si naposledy videla archivára?");
  await expect(
    page.getByRole("button", { name: "Ako vysvetlíš rozpor", exact: false }),
  ).toHaveCount(0);
  await close(page);
  await gather(page);
  await expect(page.locator("#evidence-count")).toHaveText("4 / 4");
  await page.reload();
  await page.getByRole("button", { name: "Pokračovať vo vyšetrovaní" }).click();
  await expect(page.locator("#evidence-count")).toHaveText("4 / 4");
  await page.locator("#inventory").click();
  await expect(page.locator("#dialog-body .evidence-entry")).toHaveCount(2);
  await close(page);
  await page.locator("#board").click();
  await page.locator('[name="deduction"][value="notebook"]').check();
  await page.locator('[name="deduction"][value="receipt"]').check();
  await page.getByRole("button", { name: "Overiť súvislosť" }).click();
  await expect(page.locator("#deduction-feedback")).toContainText(
    "nepreukazuje rozpor",
  );
  await page.locator('[name="deduction"][value="notebook"]').uncheck();
  await page.locator('[name="deduction"][value="receipt"]').uncheck();
  await page.locator('[name="deduction"][value="statement"]').check();
  await page.locator('[name="deduction"][value="visitors"]').check();
  await page.getByRole("button", { name: "Overiť súvislosť" }).click();
  await expect(page.locator("#deduction-feedback")).toContainText(
    "nedokazuje klamstvo ani vinu",
  );
  await page.screenshot({
    path: testInfo.outputPath("dedukcia.png"),
    fullPage: true,
  });
  await page.getByRole("button", { name: "Porozprávať sa s Annou" }).click();
  await page
    .getByRole("button", { name: "Ako vysvetlíš rozpor", exact: false })
    .click();
  await expect(page.locator(".dialogue-intro")).toContainText(
    "neskôr sa vrátiť",
  );
  await close(page);
  await page.locator("#board").click();
  await page.locator('[name="hypothesis"][value="guilt"]').check();
  await page.locator('[name="support"][value="statement"]').check();
  await page.locator('[name="support"][value="visitors"]').check();
  await page.getByRole("button", { name: "Potvrdiť ďalší postup" }).click();
  await expect(page.locator("#conclusion-feedback")).toContainText(
    "nestačia na obvinenie",
  );
  await page.locator('[name="hypothesis"][value="return"]').check();
  await page.getByRole("button", { name: "Potvrdiť ďalší postup" }).click();
  await expect(
    page.getByRole("heading", { name: "Nie odchod. Návrat." }),
  ).toBeVisible();
  await page.screenshot({
    path: testInfo.outputPath("zaver.png"),
    fullPage: true,
  });
  await page.reload();
  await page.getByRole("button", { name: "Pokračovať vo vyšetrovaní" }).click();
  await expect(
    page.getByRole("heading", { name: "Nie odchod. Návrat." }),
  ).toBeVisible();
  await close(page);
  await page.locator("#menu-button").click();
  await page.getByRole("button", { name: "Nová hra", exact: true }).click();
  await page.getByRole("button", { name: "Ponechať doterajšiu hru" }).click();
  await page.getByRole("button", { name: "Nová hra", exact: true }).click();
  await page.getByRole("button", { name: "Začať od začiatku" }).click();
  await page.getByRole("button", { name: "Vstúpiť do pracovne" }).click();
  await expect(page.locator("#evidence-count")).toHaveText("0 / 4");
  await expect(page.locator("#inventory-count")).toHaveText("0 predmetov");
  expect(errors).toEqual([]);
});

test("klávesnica, nápoveda, nastavenia a malá obrazovka", async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await begin(page);
  await page.locator("#show-objects").click();
  const notebook = page
    .locator("#object-list")
    .getByRole("button", { name: "Archivárov zápisník", exact: true });
  await notebook.focus();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("heading", { name: "Archivárov zápisník", exact: true }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(notebook).toBeFocused();
  await page.locator("#hint").click();
  await expect(page.locator("#dialog-kicker")).toContainText("1 Z 3");
  await page.getByRole("button", { name: "Konkrétnejšia nápoveda" }).click();
  await page.getByRole("button", { name: "Konkrétnejšia nápoveda" }).click();
  await expect(page.locator("#dialog-kicker")).toContainText("3 Z 3");
  await close(page);
  await page.locator("#settings").click();
  await page.locator("#large-text").check();
  await page.locator("#highlight-all").check();
  await close(page);
  await expect(page.locator("body")).toHaveClass("large-text");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: testInfo.outputPath("mobil.png"),
    fullPage: true,
  });
  await page.reload();
  await expect(page.locator("body")).toHaveClass("large-text");
});

test("poškodený záznam a nedostupné úložisko", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("tajomstvo-stareho-mesta:v1", "{broken"),
  );
  await page.goto("/");
  await expect(page.locator("#save-status")).toContainText(
    "nepodarilo prečítať",
  );
  await expect(page.locator("#continue")).toBeHidden();
  await page.getByRole("button", { name: "Nová hra", exact: true }).click();
  await page.getByRole("button", { name: "Vstúpiť do pracovne" }).click();
  await expect(page.locator("#save-status")).toContainText(
    "automaticky ukladá",
  );
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new Error("QuotaExceededError");
    };
  });
  await talk(page, "Čo povedal úradník Szabó?");
  await close(page);
  await expect(page.locator("#save-status")).toContainText("nepodarilo uložiť");
  await expect(page.locator("#evidence-count")).toHaveText("1 / 4");
});
