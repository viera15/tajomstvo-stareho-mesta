import { paintAnna } from "./Anna.js";

export function paintLedgerRoom(context, room) {
  const repository = room === "repository";
  const rect = (x, y, width, height, color) => {
    context.fillStyle = color;
    context.fillRect(x, y, width, height);
  };
  const polygon = (points, color) => {
    context.beginPath();
    points.forEach(([x, y], index) => index ? context.lineTo(x, y) : context.moveTo(x, y));
    context.closePath();
    context.fillStyle = color;
    context.fill();
  };
  const panel = (x, y, width, height) => {
    rect(x, y, width, height, "#34261e");
    rect(x + 4, y + 4, width - 8, height - 8, "#79563c");
    rect(x + 9, y + 9, width - 18, height - 18, "#513729");
    rect(x + 9, y + 9, width - 18, 2, "#8a6445");
  };
  const papers = (x, y, width, height, color) => {
    polygon([[x + 7, y], [x + width - 4, y], [x + width, y + height], [x, y + height]], "#2c201a");
    polygon([[x + 10, y + 2], [x + width - 6, y + 2], [x + width - 2, y + height - 4], [x + 3, y + height - 4]], color);
    for (let row = y + 6; row < y + height - 5; row += 4) rect(x + 16, row, width - 29, 1, "#897353");
  };
  const person = (x, y, attire, hair) => {
    rect(x + 18, y + 59, 36, 43, "#2a2422");
    polygon([[x + 3, y + 83], [x + 8, y + 36], [x + 24, y + 22], [x + 48, y + 22], [x + 64, y + 35], [x + 69, y + 83]], attire);
    rect(x + 24, y + 3, 25, 25, "#b78968");
    rect(x + 23, y, 27, 8, hair);
    rect(x + 21, y + 5, 7, 19, hair);
    rect(x + 43, y + 12, 4, 2, "#403127");
    polygon([[x + 25, y + 27], [x + 49, y + 27], [x + 37, y + 49]], "#d2bb95");
    rect(x + 36, y + 31, 4, 17, "#4a3f38");
  };

  rect(0, 0, 768, 296, repository ? "#716653" : "#59443d");
  rect(0, 0, 768, 15, "#2f2722");
  rect(0, 15, 768, 4, "#8d7254");
  rect(0, 221, 768, 75, "#3c3028");
  rect(0, 218, 768, 5, "#886c51");
  rect(0, 296, 768, 136, repository ? "#615745" : "#5c4736");
  for (let y = 296; y < 432; y += 23) {
    rect(0, y, 768, 2, "#312b23");
    for (let x = y % 2 ? 41 : 0; x < 768; x += 82) {
      rect(x, y + 2, 2, 21, "#463d32");
      rect(x + 8, y + 8, 62, 1, "#77634c");
    }
  }

  if (repository) {
    for (const left of [40, 300]) {
      panel(left, 44, 230, 195);
      for (const top of [66, 120, 174]) {
        for (let x = left + 16; x < left + 195; x += 48) {
          rect(x, top, 42, 38, "#564737");
          rect(x + 1, top + 1, 39, 32, "#8b7351");
          rect(x + 13, top + 9, 17, 8, "#c7af7e");
          rect(x + 15, top + 12, 13, 1, "#69533a");
        }
        rect(left + 8, top + 39, 212, 5, "#8d694b");
      }
    }
    panel(636, 58, 92, 236);
    rect(645, 71, 74, 211, "#645444");
    rect(654, 172, 8, 5, "#b79459");
    paintAnna(context, 566, 148);
    rect(208, 303, 15, 76, "#352b23");
    rect(599, 303, 15, 76, "#352b23");
    panel(201, 287, 425, 50);
    polygon([[209, 261], [584, 261], [637, 293], [183, 293]], "#97734d");
    papers(222, 266, 71, 21, "#c7af7f");
    papers(344, 266, 75, 22, "#d5bf91");
    papers(467, 268, 50, 17, "#c6ab7a");
    rect(492, 277, 4, 4, "#984d42");
    panel(75, 287, 99, 51);
    rect(69, 284, 111, 6, "#8d694b");
    papers(93, 274, 69, 19, "#c2a779");
    rect(127, 276, 2, 13, "#76503c");
  } else {
    for (let x = 22; x < 765; x += 31) rect(x, 23, 2, 193, "#634c42");
    panel(74, 64, 139, 115);
    rect(87, 78, 113, 87, "#3e4c48");
    polygon([[90, 146], [119, 112], [152, 144], [194, 120], [194, 161], [91, 161]], "#6b7261");
    panel(470, 49, 193, 149);
    rect(481, 61, 170, 123, "#3f5356");
    rect(487, 65, 158, 43, "#718184");
    polygon([[487, 147], [525, 122], [557, 147], [593, 112], [644, 140], [644, 179], [487, 179]], "#4d5853");
    rect(561, 60, 6, 123, "#6b5540");
    rect(484, 109, 162, 5, "#6b5540");
    person(552, 148, "#51434e", "#382c25");
    polygon([[173, 339], [630, 339], [690, 410], [105, 410]], "#603e37");
    polygon([[186, 348], [620, 348], [661, 398], [133, 398]], "#714b3f");
    rect(231, 313, 16, 76, "#30251f");
    rect(607, 313, 16, 76, "#30251f");
    panel(225, 296, 406, 62);
    panel(266, 306, 112, 39);
    panel(478, 306, 112, 39);
    polygon([[232, 267], [606, 267], [641, 301], [204, 301]], "#8a6448");
    papers(321, 273, 88, 20, "#d0b58a");
    rect(364, 275, 2, 14, "#8e6145");
    rect(471, 274, 20, 12, "#514335");
    rect(475, 251, 4, 26, "#c5a26c");
  }
  let seed = repository ? 42 : 60;
  for (let dot = 0; dot < 4200; dot++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    rect(seed % 768, (seed >>> 11) % 432, 1, 1, "rgba(232,209,170,.06)");
  }
  const shade = context.createRadialGradient(394, 234, 107, 390, 218, 470);
  shade.addColorStop(0, "rgba(14,8,5,0)");
  shade.addColorStop(1, "rgba(14,8,5,.63)");
  context.fillStyle = shade;
  context.fillRect(0, 0, 768, 432);
}
