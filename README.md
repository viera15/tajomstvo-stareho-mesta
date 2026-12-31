# Tajomstvo starého mesta

Historická detektívna adventúra v slovenčine. Obsahuje štyri prípady vrátane trojkapitolového prípadu zmiznutého archivára.

## Ako hrať

Stiahni [samostatný HTML súbor](balik/Tajomstvo_stareho_mesta.html) cez tlačidlo na stiahnutie v GitHube alebo rozbaľ ZIP repozitára. Otvor HTML súbor dvojklikom v Chrome, Edge alebo Firefoxe. Na hranie stačí prehliadač. Podrobnejšie ovládanie je v [návode](balik/AKO_HRAT.txt).

Postup v jednotlivých prípadoch sa automaticky ukladá do prehliadača. Pri offline hraní otváraj ten istý súbor z rovnakého miesta v tom istom profile prehliadača. Vymazanie údajov prehliadača môže odstrániť uložený postup. Hra údaje o priebehu vyšetrovania neposiela na server.

## Vývoj

Použi Node.js 22.12 alebo novšiu podporovanú verziu.

```sh
npm ci
npm run dev
npm test
npm run build
npm run build:offline
npx playwright install chromium firefox
npm run test:e2e
```

Po `npm run dev` otvor [vývojovú adresu](http://127.0.0.1:5173/). Príkaz `npm run build` vytvorí statickú webovú zostavu v `dist`. Príkaz `npm run build:offline` vytvorí samostatný HTML súbor a návod v `balik`. Testy v prehliadačoch spúšťaj po vytvorení offline zostavy.
