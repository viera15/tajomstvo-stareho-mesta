export function paintAlibisRoom(c, location) {
  const hallway = location === "hallway";
  const rect = (x, y, w, h, color) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const polygon = (points, color) => {
    c.beginPath();
    points.forEach(([x, y], index) => index ? c.lineTo(x, y) : c.moveTo(x, y));
    c.closePath();
    c.fillStyle = color;
    c.fill();
  };

  rect(0, 0, 768, 302, hallway ? "#54574e" : "#4d5141");
  rect(0, 216, 768, 86, "#43362c");
  rect(0, 213, 768, 5, "#816c51");
  for (let x = 8; x < 768; x += 72) {
    rect(x, 225, 61, 69, "#332e27");
    rect(x + 4, 229, 53, 61, "#534438");
  }
  rect(0, 302, 768, 130, hallway ? "#5a564a" : "#5c4334");
  for (let y = 302; y < 432; y += 22) {
    rect(0, y, 768, 2, "#312e29");
    for (let x = y % 4 ? 41 : 0; x < 768; x += 82) {
      rect(x, y + 2, 2, 20, "#3f382e");
      rect(x + 8, y + 7, 62, 2, hallway ? "#666050" : "#71523b");
    }
  }
  rect(0, 0, 768, 12, "#2a2a23");
  rect(0, 12, 768, 4, "#7b6b50");

  const woodPanel = (x, y, width, height) => {
    rect(x, y, width, height, "#302920");
    rect(x + 6, y + 6, width - 12, height - 12, "#72523b");
    rect(x + 13, y + 14, width - 26, height - 27, "#523d2e");
    rect(x + 13, y + 14, width - 26, 3, "#92704e");
  };
  const papers = (x, y, width, color) => {
    polygon([[x + 10, y], [x + width, y], [x + width + 7, y + 21], [x, y + 21]], "#392c22");
    polygon([[x + 12, y + 2], [x + width - 3, y + 2], [x + width + 3, y + 17], [x + 4, y + 17]], color);
    for (let row = 6; row < 16; row += 4) rect(x + 18, y + row, width - 28, 1, "#837453");
  };
  const person = (x, y, coat, hair) => {
    rect(x + 10, y + 86, 51, 12, "#393027");
    rect(x + 15, y + 62, 17, 30, "#272929");
    rect(x + 39, y + 62, 17, 30, "#272929");
    polygon([[x + 4, y + 67], [x + 9, y + 33], [x + 25, y + 22], [x + 47, y + 23], [x + 62, y + 36], [x + 67, y + 71]], coat);
    rect(x + 27, y + 3, 22, 23, "#ac805d");
    rect(x + 25, y, 24, 7, hair);
    rect(x + 23, y + 6, 6, 12, hair);
    rect(x + 41, y + 11, 4, 2, "#473328");
    polygon([[x + 27, y + 26], [x + 45, y + 26], [x + 37, y + 44]], "#c8b998");
    rect(x + 34, y + 30, 6, 14, "#594031");
    for (let row = 46; row < 69; row += 8) rect(x + 36, y + row, 3, 3, "#b79862");
  };

  if (hallway) {
    woodPanel(317, 66, 133, 238);
    woodPanel(336, 89, 96, 74);
    woodPanel(336, 179, 96, 106);
    rect(416, 170, 8, 6, "#bd9758");
    rect(352, 45, 63, 12, "#40372c");
    rect(370, 49, 26, 2, "#b9a278");
    rect(46, 100, 86, 109, "#312f27");
    rect(51, 105, 76, 99, "#486268");
    rect(58, 111, 62, 86, "#59747a");
    rect(86, 107, 5, 95, "#383829");
    rect(53, 149, 71, 5, "#383829");
    person(166, 165, "#424c49", "#453c32");
    woodPanel(117, 249, 174, 91);
    rect(106, 246, 194, 9, "#85684b");
    woodPanel(509, 280, 159, 60);
    rect(499, 275, 179, 10, "#85684b");
    rect(523, 339, 10, 31, "#302920");
    rect(646, 339, 10, 31, "#302920");
    papers(544, 265, 82, "#c3ae7d");
    rect(585, 267, 2, 14, "#8e7550");
  } else {
    woodPanel(52, 58, 159, 247);
    for (let y = 78; y < 287; y += 59) {
      rect(65, y + 45, 133, 6, "#906b48");
      for (let x = 72; x < 192; x += 13) {
        const h = 20 + (x % 23);
        const colors = ["#796347", "#3f5551", "#725044"];
        rect(x, y + 45 - h, 10, h, colors[x % colors.length]);
        rect(x + 2, y + 41, 6, 2, "#a68a5c");
      }
    }
    rect(477, 37, 177, 151, "#302c24");
    rect(484, 44, 163, 137, "#52696c");
    rect(490, 49, 151, 63, "#738284");
    polygon([[489, 139], [526, 113], [564, 138], [610, 121], [641, 150], [641, 177], [489, 177]], "#3d5151");
    rect(561, 45, 6, 135, "#54493a");
    rect(488, 112, 155, 5, "#54493a");
    rect(480, 178, 172, 8, "#9f855d");
    person(542, 151, "#373f45", "#3b3129");
    woodPanel(252, 286, 411, 69);
    rect(241, 281, 433, 10, "#967551");
    rect(262, 355, 14, 27, "#302920");
    rect(640, 355, 14, 27, "#302920");
    papers(334, 270, 73, "#d6bf8e");
    rect(463, 269, 16, 12, "#283332");
    rect(470, 246, 2, 25, "#c9a77c");
  }

  let seed = hallway ? 27 : 42;
  for (let dot = 0; dot < 5000; dot++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    rect(seed % 768, (seed >>> 11) % 432, 1, 1, "rgba(245,220,165,.06)");
  }
  const shade = c.createRadialGradient(394, 218, 110, 390, 222, 466);
  shade.addColorStop(0, "rgba(7,14,13,0)");
  shade.addColorStop(1, "rgba(7,14,13,.62)");
  c.fillStyle = shade;
  c.fillRect(0, 0, 768, 432);
}
