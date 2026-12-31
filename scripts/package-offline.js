import { readFile, writeFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";

const folder = resolve("balik");
await mkdir(folder, { recursive: true });
const javascript = (await readFile(".offline-build/hra.js", "utf8")).replace(
  /<\/script/gi,
  "<\\/script",
);
const css = await readFile(".offline-build/hra.css", "utf8");
const html = `<!doctype html>
<html lang="sk"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><meta name="theme-color" content="#191d1b"><title>Tajomstvo starého mesta</title><style>${css}</style></head><body><div id="app"></div><script>${javascript}</script></body></html>`;
await writeFile(resolve(folder, "Tajomstvo_stareho_mesta.html"), html, "utf8");
await writeFile(
  resolve(folder, "AKO_HRAT.txt"),
  `TAJOMSTVO STARÉHO MESTA
Štyri samostatné prípady z Prešporka.

SPUSTENIE
- Rozbaľ celý ZIP do priečinka na svojom počítači.
- Dvojklikom otvor Tajomstvo_stareho_mesta.html.
- Ak sa zobrazí výber aplikácie, vyber Chrome, Firefox alebo Edge.
- Pre prvý prípad vyber Nová hra a potom Vstúpiť do pracovne.
- Pre druhý prípad vyber Plagát pred svitaním a vstúp do tlačiarne.
- Pre tretí prípad vyber List bez mena a vstúp do knižnice.
- Štvrtý prípad otvor v hlavnom menu pod položkou Spis č. 04.

Hra funguje bez internetu, inštalácie, miestneho servera a účtu.
Každý hrá sám. K nikomu sa nepripájaš.

OVLÁDANIE
- Klikni na predmet a zaznamenaj stopu alebo ju vezmi.
- Porozprávaj sa s Annou pri okne.
- Inventár obsahuje prenosné predmety, denník dôkazy a výpovede.
- Dedukčná tabuľa umožňuje porovnať stopy a podložiť ďalší postup.
- Po uzavretí pracovne vyber Pokračovať do druhej kapitoly.
- V druhej kapitole prejdi medzi archívom a radnicou tlačidlami pod scénou.
- Časovú os over na dedukčnej tabuli. Otvorí sa ďalšia otázka.
- Po uzavretí druhej kapitoly vyber Pokračovať do tretej kapitoly.
- V tretej kapitole porovnaj záznamy a podlož každý záver na dedukčnej tabuli.
- V prípade Plagát pred svitaním sa presúvaj medzi tlačiarňou a správou trhoviska.
- V prípade List bez mena po overení záverov zoraď udalosti na časovej osi.
- Ak nevieš pokračovať, použi tri úrovne nápovedy.
- Zoznam predmetov pod scénou je alternatíva ku klikaniu v miestnosti.
- Tab prechádza tlačidlá, Enter ich aktivuje, Escape zatvára okno.

ULOŽENIE POSTUPU
Každý prípad má vlastný postup. Hra ho ukladá do prehliadača. Pokračuj tým istým
prehliadačom a otváraj ten istý súbor z rovnakého miesta.
Správanie úložiska pri miestnych HTML súboroch závisí od prehliadača.
Ak ukladanie nie je povolené, hra na to upozorní. V otvorenej karte
môžeš pokračovať, ale po jej zatvorení sa postup nemusí zachovať.
Anonymný režim a vymazanie údajov prehliadača môžu uloženie odstrániť.

ROZSAH
Kapitoly: Archivárova pracovňa, Svedkovia a alibi, Tajomstvo účtovnej knihy.
Hra je bez zvuku a časového limitu. Príbeh a postavy sú fiktívne.
`,
  "utf8",
);
console.log(`Samostatná hra je pripravená v ${folder}`);
