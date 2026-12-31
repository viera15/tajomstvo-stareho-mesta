// The evidence sits in the same positions as the interactive areas in the case data.
export function paintExhibitionRoom(canvas, room) {
  const palettes = {
    gallery: { wall: "#394f49", floor: "#382f29", wood: "#503334", edge: "#9e8153" },
    packing: { wall: "#594937", floor: "#3b3329", wood: "#4b382d", edge: "#a48154" },
    dispatch: { wall: "#404653", floor: "#343238", wood: "#3e3542", edge: "#9a7958" },
  };
  const { wall, floor, wood, edge } = palettes[room];
  const rect = (x, y, w, h, color) => {
    canvas.fillStyle = color;
    canvas.fillRect(x, y, w, h);
  };

  function border(x, y, w, h, outer, inner) {
    rect(x + 5, y + 7, w, h, "#191917");
    rect(x, y, w, h, outer);
    rect(x + 4, y + 4, w - 8, h - 8, "#3b2a25");
    rect(x + 8, y + 8, w - 16, h - 16, inner);
    rect(x + 3, y + 2, w - 6, 2, "#c2a678");
  }

  function paper(x, y, w, h) {
    rect(x + 3, y + 4, w, h, "#362c25");
    rect(x, y, w, h, "#cdb78c");
    rect(x + 5, y + 5, w - 10, 4, "#795d46");
    for (let row = 14; row < h - 5; row += 7) {
      rect(x + 6, y + row, w - 15 - (row % 11), 1, "#8c7358");
    }
  }

  function table(x, y, width) {
    rect(x + 8, y + 13, 12, 72, "#302621");
    rect(x + width - 19, y + 13, 12, 72, "#302621");
    rect(x, y, width, 16, edge);
    rect(x + 3, y + 4, width - 6, 4, "#73533d");
    rect(x, y + 12, width, 11, wood);
  }

  function crate(x, y, width, height) {
    border(x, y, width, height, "#917049", "#674e38");
    for (let line = 16; line < height - 8; line += 13) rect(x + 8, y + line, width - 16, 2, "#4e392e");
    rect(x + 17, y + 8, 8, height - 16, "#94744f");
    rect(x + width - 25, y + 8, 8, height - 16, "#94744f");
  }

  function witness(x, y, coat, trim) {
    rect(x + 6, y + 168, 112, 7, "#272423");
    rect(x + 31, y + 118, 52, 50, coat);
    rect(x + 27, y + 62, 60, 89, coat);
    rect(x + 19, y + 72, 10, 56, trim);
    rect(x + 85, y + 72, 12, 56, trim);
    rect(x + 21, y + 123, 10, 12, "#bc886c");
    rect(x + 86, y + 123, 9, 12, "#ad795e");
    rect(x + 42, y + 25, 30, 35, "#c89672");
    rect(x + 38, y + 17, 38, 13, "#362722");
    rect(x + 37, y + 25, 7, 28, "#453025");
    rect(x + 69, y + 26, 6, 25, "#453025");
    rect(x + 48, y + 37, 4, 2, "#3c3028");
    rect(x + 61, y + 37, 4, 2, "#3c3028");
    rect(x + 52, y + 49, 9, 2, "#855b51");
    rect(x + 47, y + 61, 20, 7, "#d4bd96");
    rect(x + 55, y + 68, 3, 73, trim);
    for (let button = 76; button < 113; button += 13) rect(x + 59, y + button, 3, 3, "#bc9365");
  }

  rect(0, 0, 768, 432, wall);
  rect(0, 246, 768, 57, wood);
  rect(0, 303, 768, 129, floor);
  rect(0, 244, 768, 4, edge);
  rect(0, 298, 768, 6, "#252121");
  for (let x = 10; x < 768; x += 74) {
    rect(x, 253, 2, 40, "#272523");
    rect(x + 3, 254, 1, 38, "#a58b604a");
  }
  for (let y = 309; y < 432; y += 14) {
    rect(0, y, 768, 2, "#292522");
    for (let x = (y % 4) * 23; x < 768; x += 113) rect(x, y, 2, 14, "#252221");
  }
  for (let i = 0; i < 420; i++) {
    rect((i * 197 + i * i) % 768, (i * 73 + i * i) % 432, 2 + i % 4, 1, "#d8b38118");
  }
  rect(0, 0, 768, 12, "#211f22");
  rect(0, 12, 768, 3, edge);
  rect(13, 15, 5, 280, "#232422");
  rect(748, 15, 6, 280, "#232422");

  if (room === "gallery") {
    border(78, 70, 141, 139, "#be9460", "#544533");
    rect(92, 83, 113, 111, "#655a4a");
    rect(194, 187, 7, 2, "#7096b5");
    rect(118, 215, 54, 9, "#c5ac7c");
    border(485, 62, 74, 112, edge, "#302d32");
    rect(500, 94, 44, 59, "#56585b");
    rect(299, 217, 8, 118, "#70513c");
    rect(383, 218, 9, 116, "#6a4934");
    rect(345, 102, 9, 153, "#866545");
    border(295, 139, 112, 93, "#8b684b", "#d0b998");
    rect(309, 156, 81, 57, "#a18f76");
    rect(314, 160, 30, 46, "#d2c2a1");
    rect(363, 170, 15, 18, "#5e554d");
    rect(355, 189, 29, 21, "#65564c");
    witness(585, 123, "#4d5364", "#676c76");
    rect(235, 335, 324, 58, "#56383a");
    rect(239, 340, 317, 45, "#73474a");
  } else if (room === "packing") {
    border(67, 55, 460, 110, "#795c3c", "#322a26");
    for (let x = 81; x < 503; x += 43) {
      rect(x, 77 + x % 18, 19, 58 - x % 18, x % 2 ? "#826948" : "#635747");
    }
    rect(66, 131, 461, 8, "#96724a");
    crate(425, 204, 125, 125);
    crate(35, 285, 67, 69);
    table(87, 281, 317);
    paper(117, 238, 78, 47);
    paper(292, 256, 57, 22);
    rect(343, 268, 28, 2, "#a28c67");
    witness(588, 123, "#6b6449", "#929074");
  } else {
    border(77, 82, 162, 119, "#877057", "#c5b291");
    for (let x = 93; x < 220; x += 44) {
      rect(x + 8, 109, 16, 12, "#5b5147");
      rect(x + 4, 136, 27, 2, "#7f6d5f");
      rect(x + 4, 150, 21, 2, "#7f6d5f");
    }
    border(576, 48, 150, 194, "#927c64", "#252c39");
    rect(592, 59, 115, 163, "#405b69");
    rect(648, 58, 5, 166, "#98806a");
    rect(590, 134, 119, 5, "#98806a");
    rect(600, 192, 106, 28, "#35404f");
    table(261, 282, 329);
    paper(281, 249, 89, 39);
    paper(308, 242, 74, 46);
    paper(467, 253, 86, 35);
    rect(529, 268, 11, 10, "#895352");
    crate(602, 266, 91, 61);
  }

  const shade = canvas.createRadialGradient(368, 195, 106, 380, 207, 457);
  shade.addColorStop(0, "rgba(12, 14, 16, 0)");
  shade.addColorStop(1, "rgba(12, 14, 16, .60)");
  canvas.fillStyle = shade;
  canvas.fillRect(0, 0, 768, 432);
}
