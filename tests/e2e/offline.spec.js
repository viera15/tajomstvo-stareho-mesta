import { test, expect } from "@playwright/test";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { begin, close, gather } from "./helpers.js";

test("samostatný HTML súbor bez internetu, dokončenie a obnova", async ({
  page,
  context,
}, testInfo) => {
  const requests = [],
    errors = [];
  page.on("request", (request) => {
    if (/^https?:/.test(request.url())) requests.push(request.url());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await context.setOffline(true);
  await begin(
    page,
    pathToFileURL(resolve("balik/Tajomstvo_stareho_mesta.html")).href,
  );
  await gather(page);
  await page.reload();
  await page.getByRole("button", { name: "Pokračovať vo vyšetrovaní" }).click();
  await expect(page.locator("#evidence-count")).toHaveText("4 / 4");
  await page.locator("#board").click();
  await page.locator('[name="deduction"][value="statement"]').check();
  await page.locator('[name="deduction"][value="visitors"]').check();
  await page.getByRole("button", { name: "Overiť súvislosť" }).click();
  await page.getByRole("button", { name: "Porozprávať sa s Annou" }).click();
  await page
    .getByRole("button", { name: "Ako vysvetlíš rozpor", exact: false })
    .click();
  await close(page);
  await page.locator("#board").click();
  await page.locator('[name="hypothesis"][value="return"]').check();
  await page.locator('[name="support"][value="statement"]').check();
  await page.locator('[name="support"][value="visitors"]').check();
  await page.getByRole("button", { name: "Potvrdiť ďalší postup" }).click();
  await expect(
    page.getByRole("heading", { name: "Nie odchod. Návrat." }),
  ).toBeVisible();
  await page.screenshot({
    path: testInfo.outputPath("offline-zaver.png"),
    fullPage: true,
  });
  await page.reload();
  await page.getByRole("button", { name: "Pokračovať vo vyšetrovaní" }).click();
  await expect(
    page.getByRole("heading", { name: "Nie odchod. Návrat." }),
  ).toBeVisible();
  await page.locator("#next-chapter").click();
  await expect(page.locator("#scene-title")).toHaveText("CHODBA ARCHÍVU");
  await page.locator(".hotspots [data-object=porter]").click();
  await page.getByRole("button", { name: "Videli ste včera odísť Karola Szabóa?" }).click();
  await close(page);
  await page.locator(".hotspots [data-object=handover]").click();
  await page.getByRole("button", { name: "Zaznamenať do denníka" }).click();
  await close(page);

  await page.locator("[data-location=office]").click();
  await page.locator(".hotspots [data-object=szabo]").click();
  await expect(page.locator("#dialog-body")).toContainText("over časovú os");
  await close(page);
  await page.locator("#board").click();
  await page.locator("select[name=departure]").selectOption("seen");
  await page.locator("select[name=meeting]").selectOption("confirmed");
  await page.locator("select[name=return]").selectOption("logged");
  await page.getByRole("button", { name: "Overiť časovú os" }).click();
  await expect(page.locator("#timeline-feedback")).toContainText("nemuselo uskutočniť");
  await page.locator("select[name=meeting]").selectOption("planned");
  await page.getByRole("button", { name: "Overiť časovú os" }).click();
  await expect(page.locator(".verified-timeline li")).toHaveCount(3);
  await page.reload();
  await page.locator("#continue").click();
  await expect(page.locator("#scene-title")).toHaveText("KANCELÁRIA NA RADNICI");
  await expect(page.locator("#evidence-count")).toHaveText("2 / 4");
  await page.locator(".hotspots [data-object=szabo]").click();
  await page.getByRole("button", { name: "Prečo ste sa večer so spisom vrátili do archívu?" }).click();
  await close(page);
  await page.locator(".hotspots [data-object=request]").click();
  await page.getByRole("button", { name: "Zaznamenať do denníka" }).click();
  await close(page);

  await page.locator("#board").click();
  await page.locator("[name=theory][value=guilt]").check();
  await page.locator("[name=clues][value=handover]").check();
  await page.locator("[name=clues][value=request]").check();
  await page.getByRole("button", { name: "Potvrdiť záver kapitoly" }).click();
  await expect(page.locator("#alibis-feedback")).toContainText("rovnakým číslom spisu");
  await page.locator("[name=theory][value=delivery]").check();
  await page.getByRole("button", { name: "Potvrdiť záver kapitoly" }).click();
  await expect(page.getByRole("heading", { name: "Spis číslo 27" })).toBeVisible();
  await page.reload();
  await page.locator("#continue").click();
  await expect(page.getByRole("heading", { name: "Spis číslo 27" })).toBeVisible();
  await close(page);
  await page.locator("#journal").click();
  await expect(page.locator("#dialog-body .evidence-entry")).toHaveCount(8);
  await close(page);
  await page.locator("#board").click();
  await expect(page.locator(".verified-timeline li")).toHaveCount(3);
  expect(requests).toEqual([]);
  expect(errors).toEqual([]);
});

test("tretia kapitola zo staršej uloženej hry, rozuzlenie a nová hra", async ({ page, context }, testInfo) => {
  const networkRequests = [];
  const errors = [];
  page.on("request", (request) => {
    if (/^https?:/.test(request.url())) networkRequests.push(request.url());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await context.setOffline(true);
  await page.addInitScript(() => {
    const key = "tajomstvo-stareho-mesta:v1";
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, JSON.stringify({
      version: 1,
      started: true,
      completed: true,
      evidence: ["statement", "visitors", "notebook", "receipt"],
      inspected: ["visitors", "notebook", "receipt"],
      asked: ["statement", "return"],
      deductions: ["contradiction"],
      alibis: {
        location: "office",
        evidence: ["porter", "handover", "request", "szabo"],
        timeline: true,
        completed: true,
      },
    }));
  });
  await page.goto(pathToFileURL(resolve("balik/Tajomstvo_stareho_mesta.html")).href);
  await page.locator("#continue").click();
  await page.locator("#next-ledger").click();
  await expect(page.locator("#evidence-count")).toHaveText("0 / 7");
  await expect(page.locator("#scene-title")).toHaveText("DEPOZITÁR ARCHÍVU");
  await expect(page.locator(".hotspot[data-object=message] span")).toBeVisible();
  const open = (id) => page.locator(".hotspots [data-object=" + id + "]").click();
  const collect = async (id, buttonName = "Zaznamenať do denníka") => {
    await open(id);
    await page.getByRole("button", { name: buttonName, exact: true }).click();
    await close(page);
  };
  const choose = async (theory, evidence) => {
    await page.locator("[name=ledger-theory][value=" + theory + "]").check();
    for (const id of evidence) {
      await page.locator("[name=ledger-clues][value=" + id + "]").check();
    }
  };

  await open("message");
  await expect(page.locator("#dialog-body")).toContainText("zalepenú obálku");
  await close(page);
  await collect("original");
  await collect("copy");
  await collect("city-ledger");
  await page.locator("[data-location=merchant]").click();
  await open("order");
  await expect(page.locator("#dialog-body")).toContainText("porovnaj oba súpisy");
  await close(page);
  await collect("payment");

  await page.locator("#board").click();
  await choose("sold", ["original", "copy"]);
  await page.getByRole("button", { name: "Overiť záver" }).click();
  await expect(page.locator("#ledger-feedback")).toContainText("nedokladá predaj");
  await choose("erased", []);
  await page.getByRole("button", { name: "Overiť záver" }).click();
  await expect(page.locator("#dialog-kicker")).toHaveText("OVERENÝ ZÁVER");

  await page.reload();
  await page.locator("#continue").click();
  await expect(page.locator("#scene-title")).toHaveText("KANCELÁRIA VIKTORA BÁNA");
  await expect(page.locator("#evidence-count")).toHaveText("4 / 7");
  await collect("order", "Prečo v prepise pri parcele 42 chýba vlastník?");
  await page.locator("#board").click();
  await choose("advance", ["payment", "order"]);
  await page.getByRole("button", { name: "Overiť záver" }).click();
  await expect(page.locator("#ledger-feedback")).toContainText("mestskú účtovnú knihu");
  await choose("advance", ["city-ledger"]);
  await page.getByRole("button", { name: "Overiť záver" }).click();
  await expect(page.locator("#dialog-kicker")).toHaveText("OVERENÝ ZÁVER");
  await close(page);

  await page.locator("[data-location=repository]").click();
  await open("reply");
  await expect(page.locator("#dialog-body")).toContainText("Emilov odkaz");
  await close(page);
  await collect("message", "Máme Bánov pokyn aj potvrdenie o zálohe. Zanechal ti Emil nejaký odkaz?");
  await collect("reply");
  await page.locator("#board").click();
  await choose("shelter", ["message", "szabo"]);
  await page.getByRole("button", { name: "Uzavrieť prípad" }).click();
  await expect(page.locator("#ledger-feedback")).toContainText("skutočný príchod");
  await page.locator("[name=ledger-clues][value=szabo]").uncheck();
  await choose("shelter", ["reply"]);
  await page.getByRole("button", { name: "Uzavrieť prípad" }).click();
  await expect(page.getByRole("heading", { name: "Prípad je uzavretý" })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("rozuzlenie.png"), fullPage: true });

  await page.reload();
  await page.locator("#continue").click();
  await expect(page.getByRole("heading", { name: "Prípad je uzavretý" })).toBeVisible();
  await page.locator("#case-journal").click();
  await expect(page.locator("#dialog-body .evidence-entry")).toHaveCount(15);
  await close(page);
  await page.locator("#menu-button").click();
  await page.getByRole("button", { name: "Nová hra", exact: true }).click();
  await page.locator("#confirm-reset").click();
  await page.locator("#begin").click();
  await expect(page.locator("#evidence-count")).toHaveText("0 / 4");
  await expect(page.locator("#scene-title")).toHaveText("ARCHIVÁROVA PRACOVŇA");
  expect(networkRequests).toEqual([]);
  expect(errors).toEqual([]);
});
