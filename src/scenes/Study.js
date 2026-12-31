import Phaser from "phaser";
import { paintAnna } from "./Anna.js";
import { paintAlibisRoom } from "./AlibisRooms.js";
import { paintLedgerRoom } from "./LedgerRooms.js";
import { paintExhibitionRoom } from "./ExhibitionRooms.js";
import { locations as alibisLocations } from "../data/alibis.js";
import { locations as ledgerLocations } from "../data/ledger.js";
import { locations as exhibitionLocations } from "../data/exhibition.js";
import printshopImage from "../assets/printshop.jpg?inline";
import marketImage from "../assets/market.jpg?inline";
import libraryImage from "../assets/library.svg?inline";
import binderyImage from "../assets/bindery.svg?inline";

// A fixed room camera for the illustrated and procedurally painted rooms.
// No game progress lives in the renderer.
export class Study extends Phaser.Scene {
  constructor() {
    super("study");
    this.room = "study";
  }
  showRoom(room) {
    this.room = room;
    this.roomImage?.setTexture(`${room}-room`);
  }
  preload() {
    this.load.image("printshop-room", printshopImage);
    this.load.image("market-room", marketImage);
    this.load.image("library-room", libraryImage);
    this.load.image("bindery-room", binderyImage);
  }
  create() {
    const texture = this.textures.createCanvas("study-room", 768, 432);
    const c = texture.context;
    c.imageSmoothingEnabled = false;
    let seed = 1895;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const rect = (x, y, w, h, color) => {
      c.fillStyle = color;
      c.fillRect(Math.round(x), Math.round(y), w, h);
    };
    const line = (x, y, w, color) => rect(x, y, w, 1, color);
    const poly = (points, color) => {
      c.fillStyle = color;
      c.beginPath();
      points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.closePath();
      c.fill();
    };
    // Plaster, dado and old parquet.
    rect(0, 0, 768, 280, "#464b40");
    for (let i = 0; i < 8000; i++) {
      const x = Math.floor(rand() * 768),
        y = Math.floor(rand() * 280);
      rect(x, y, 2, 2, rand() > 0.5 ? "#4a4e41" : "#42473e");
    }
    for (let x = 0; x < 768; x += 38) {
      rect(x, 8, 2, 205, "#535544");
      rect(x + 16, 8, 1, 205, "#3f453b");
    }
    rect(0, 208, 768, 78, "#332b26");
    for (let x = 0; x < 768; x += 58) {
      rect(x + 3, 220, 51, 56, "#42362b");
      rect(x + 7, 225, 43, 46, "#372f27");
      rect(x + 7, 225, 43, 2, "#534130");
    }
    rect(0, 206, 768, 5, "#796046");
    rect(0, 212, 768, 4, "#211f1b");
    rect(0, 282, 768, 150, "#57402f");
    for (let row = 0; row < 10; row++) {
      const y = 282 + row * 17;
      for (let x = (row % 2) * -48; x < 768; x += 96) {
        const t = Math.floor(rand() * 17);
        rect(x + 1, y + 1, 94, 15, `rgb(${91 + t},${65 + t},${45 + t})`);
        line(x + 9, y + 5, 67, "#735339");
        line(x + 19, y + 11, 58, "#513b2c");
      }
    }
    rect(0, 0, 768, 10, "#211f1c");
    rect(0, 10, 768, 5, "#786247");
    rect(12, 15, 9, 267, "#302a24");
    rect(747, 15, 9, 267, "#302a24");
    // Moonlit window, distant Pressburg roofline, heavy curtains.
    rect(473, 31, 164, 170, "#282622");
    rect(480, 37, 150, 156, "#8b7a59");
    rect(487, 44, 136, 142, "#394e51");
    rect(490, 46, 130, 49, "#455a5d");
    rect(585, 54, 12, 12, "#b4b99d");
    rect(589, 51, 5, 18, "#b4b99d");
    const houses = [
      [488, 136, 27, 50],
      [511, 121, 30, 65],
      [542, 143, 22, 43],
      [562, 129, 25, 57],
      [588, 138, 33, 48],
    ];
    houses.forEach(([x, y, w, h]) => {
      rect(x, y, w, h, "#263d40");
      poly(
        [
          [x - 3, y],
          [x + w / 2, y - 14],
          [x + w + 3, y],
        ],
        "#243238",
      );
      for (let wx = x + 5; wx < x + w - 3; wx += 9)
        for (let wy = y + 9; wy < 181; wy += 14)
          rect(wx, wy, 3, 5, rand() > 0.6 ? "#ac9160" : "#405254");
    });
    rect(534, 87, 8, 75, "#2a393b");
    poly(
      [
        [531, 87],
        [538, 68],
        [545, 87],
      ],
      "#243034",
    );
    rect(550, 43, 6, 145, "#8b7a59");
    rect(486, 110, 138, 5, "#88795c");
    rect(477, 191, 155, 7, "#a18d66");
    rect(472, 198, 169, 5, "#272821");
    for (let i = 0; i < 60; i++)
      rect(
        489 + Math.floor(rand() * 130),
        48 + Math.floor(rand() * 131),
        1,
        4,
        "#5c7270",
      );
    for (let x = 459; x < 487; x += 7) {
      rect(x, 25, 7, 182, x % 2 ? "#493f31" : "#524733");
    }
    for (let x = 622; x < 650; x += 7) {
      rect(x, 25, 7, 182, x % 2 ? "#493f31" : "#524733");
    }
    rect(452, 22, 203, 5, "#8f7750");
    poly(
      [
        [490, 200],
        [623, 200],
        [748, 349],
        [509, 338],
      ],
      "rgba(155,170,139,.07)",
    );
    // Tall bookcase.
    rect(40, 35, 191, 246, "#211f1a");
    rect(46, 40, 179, 237, "#59402c");
    rect(54, 48, 163, 220, "#29281f");
    const bookColors = [
      "#655141",
      "#69604a",
      "#424c40",
      "#824e3c",
      "#3e4f4b",
      "#857355",
      "#4b3931",
    ];
    for (let row = 0; row < 4; row++) {
      const base = 94 + row * 53;
      let x = 59;
      while (x < 205) {
        const w = 6 + Math.floor(rand() * 8),
          h = 25 + Math.floor(rand() * 17);
        const color = bookColors[Math.floor(rand() * bookColors.length)];
        rect(x, base - h, w, h, color);
        rect(x, base - h, 2, h, "rgba(0,0,0,.24)");
        line(x + 2, base - h + 5, w - 3, "#9b8561");
        line(x + 2, base - 5, w - 3, "#9b8561");
        x += w + 2;
      }
      rect(51, base + 1, 169, 6, "#755234");
      rect(51, base + 7, 169, 3, "#31291e");
    }
    rect(42, 35, 188, 7, "#916b42");
    rect(37, 29, 199, 6, "#3a3024");
    rect(48, 43, 6, 233, "#89623c");
    rect(216, 43, 7, 233, "#89623c");
    // Wall clock and framed map.
    rect(271, 48, 55, 70, "#2c2822");
    rect(277, 54, 43, 58, "#917248");
    rect(281, 58, 35, 36, "#c8ba8e");
    rect(297, 63, 2, 15, "#3f3a2c");
    rect(297, 76, 10, 2, "#3f3a2c");
    rect(297, 98, 3, 10, "#c1a56e");
    for (let x = 285; x < 314; x += 7) rect(x, 60, 2, 2, "#514936");
    rect(352, 55, 79, 92, "#27251e");
    rect(357, 60, 69, 82, "#8e724b");
    rect(362, 65, 59, 72, "#c1ae7e");
    for (let i = 0; i < 45; i++) {
      const x = 367 + Math.floor(rand() * 48),
        y = 70 + Math.floor(rand() * 59);
      rect(x, y, 3 + Math.floor(rand() * 10), 2, "#a49165");
    }
    poly(
      [
        [369, 130],
        [385, 105],
        [382, 86],
        [408, 71],
      ],
      "#81908a",
    );
    // Side cabinet and open ledger.
    rect(139, 260, 96, 62, "#32271e");
    rect(143, 266, 88, 53, "#65462d");
    rect(137, 256, 100, 9, "#95643b");
    rect(150, 277, 74, 16, "#493423");
    rect(180, 282, 11, 3, "#ba955a");
    rect(150, 299, 74, 14, "#493423");
    rect(180, 303, 11, 3, "#ba955a");
    rect(163, 247, 47, 22, "#382d24");
    poly(
      [
        [164, 245],
        [185, 248],
        [186, 266],
        [164, 262],
      ],
      "#cfbd88",
    );
    poly(
      [
        [186, 248],
        [208, 243],
        [208, 261],
        [187, 266],
      ],
      "#b9aa7c",
    );
    for (let y = 250; y < 261; y += 4) {
      line(167, y, 14, "#8b7d59");
      line(190, y - 1, 13, "#8b7d59");
    }
    // Patterned worn rug under desk.
    poly(
      [
        [222, 324],
        [555, 324],
        [616, 419],
        [172, 419],
      ],
      "#302a25",
    );
    poly(
      [
        [228, 328],
        [551, 328],
        [604, 413],
        [184, 413],
      ],
      "#705042",
    );
    poly(
      [
        [234, 334],
        [546, 334],
        [589, 405],
        [199, 405],
      ],
      "#403e35",
    );
    for (let y = 342; y < 403; y += 12)
      for (let x = 223; x < 560; x += 25) {
        poly(
          [
            [x, y],
            [x + 7, y - 3],
            [x + 14, y],
            [x + 7, y + 4],
          ],
          "#8d7954",
        );
        rect(x + 5, y, 4, 2, "#403e35");
      }
    // Chair behind broad writing desk.
    rect(371, 188, 75, 71, "#30261f");
    rect(376, 194, 65, 56, "#735037");
    rect(382, 199, 53, 45, "#584032");
    rect(378, 197, 2, 51, "#a07243");
    rect(437, 197, 2, 51, "#a07243");
    // Desk shadow, legs, drawers, bevels.
    poly(
      [
        [286, 302],
        [524, 302],
        [560, 358],
        [269, 358],
      ],
      "rgba(13,16,15,.32)",
    );
    rect(293, 282, 15, 68, "#3d2a20");
    rect(297, 288, 5, 58, "#87603b");
    rect(506, 283, 14, 67, "#3d2a20");
    rect(510, 288, 5, 58, "#87603b");
    rect(306, 286, 199, 20, "#6a482e");
    rect(315, 291, 82, 10, "#563922");
    rect(412, 291, 82, 10, "#563922");
    rect(350, 294, 13, 3, "#c4a062");
    rect(444, 294, 13, 3, "#c4a062");
    poly(
      [
        [293, 239],
        [505, 239],
        [537, 279],
        [273, 279],
      ],
      "#9b7248",
    );
    for (let y = 244; y < 279; y += 5)
      line(
        300 - (y - 240) / 2,
        y,
        202 + (y - 240),
        y % 2 ? "#a77c4f" : "#88623d",
      );
    rect(272, 279, 266, 8, "#be8d55");
    rect(278, 287, 254, 4, "#33281f");
    // Reading mat and the three discoverable documents.
    poly(
      [
        [320, 248],
        [459, 248],
        [475, 277],
        [304, 277],
      ],
      "#4d5947",
    );
    rect(319, 263, 63, 23, "#3f3023");
    poly(
      [
        [321, 259],
        [348, 262],
        [348, 282],
        [322, 277],
      ],
      "#e1cd96",
    );
    poly(
      [
        [349, 262],
        [377, 256],
        [379, 276],
        [349, 282],
      ],
      "#cdbb89",
    );
    for (let y = 265; y < 278; y += 4) {
      line(325, y, 18, "#8b7b55");
      line(353, y - 3, 18, "#8b7b55");
    }
    rect(407, 261, 30, 22, "#233e35");
    rect(411, 262, 24, 2, "#60725a");
    rect(408, 279, 29, 3, "#b9ae87");
    rect(410, 263, 2, 15, "#172b24");
    poly(
      [
        [478, 272],
        [501, 269],
        [508, 284],
        [482, 288],
      ],
      "#d8c48d",
    );
    line(483, 276, 16, "#99835c");
    line(485, 280, 14, "#99835c");
    // Brass lamp, inkwell and pens.
    rect(456, 258, 18, 4, "#bda364");
    rect(463, 225, 4, 34, "#af8d4c");
    rect(461, 223, 8, 3, "#d3b777");
    poly(
      [
        [453, 213],
        [476, 213],
        [484, 232],
        [445, 232],
      ],
      "#799071",
    );
    rect(447, 232, 35, 3, "#d3bf78");
    rect(394, 253, 9, 8, "#1e2d2b");
    rect(396, 250, 5, 4, "#9b8a67");
    poly(
      [
        [401, 253],
        [410, 234],
        [412, 234],
        [403, 254],
      ],
      "#c4b98a",
    );
    // Torn letter and overturned waste-paper basket.
    poly(
      [
        [276, 357],
        [294, 354],
        [306, 361],
        [301, 377],
        [290, 374],
        [284, 378],
      ],
      "#c9ba90",
    );
    for (let y = 362; y < 373; y += 4) line(282, y, 15, "#8e805f");
    rect(243, 308, 23, 28, "#47382a");
    rect(240, 306, 29, 5, "#84633e");
    for (let x = 245; x < 266; x += 5) rect(x, 311, 2, 23, "#9b774b");
    paintAnna(c, 564, 211);
    // Small foreground piles and a coat stand.
    rect(676, 154, 5, 159, "#332b22");
    rect(665, 310, 27, 5, "#332b22");
    rect(661, 174, 35, 4, "#6c5034");
    rect(666, 168, 4, 10, "#6c5034");
    rect(689, 168, 4, 10, "#6c5034");
    poly(
      [
        [673, 178],
        [685, 177],
        [699, 246],
        [668, 248],
      ],
      "#292f2d",
    );
    rect(679, 178, 2, 66, "#43483d");
    rect(65, 345, 72, 10, "#4b3a2a");
    rect(70, 335, 66, 11, "#6f5b3c");
    rect(74, 337, 59, 6, "#b7a379");
    rect(63, 328, 66, 8, "#415045");
    rect(67, 330, 57, 4, "#baa47a");
    // Fine grain and restrained vignette baked into the room texture.
    for (let i = 0; i < 5000; i++)
      rect(
        Math.floor(rand() * 768),
        Math.floor(rand() * 432),
        1,
        1,
        rand() > 0.5 ? "rgba(230,209,161,.045)" : "rgba(10,15,14,.08)",
      );
    const shade = c.createRadialGradient(408, 234, 90, 400, 225, 485);
    shade.addColorStop(0, "rgba(7,14,13,0)");
    shade.addColorStop(1, "rgba(7,14,13,.64)");
    c.fillStyle = shade;
    c.fillRect(0, 0, 768, 432);
    texture.refresh();
    const paintedRooms = [
      [alibisLocations, paintAlibisRoom],
      [ledgerLocations, paintLedgerRoom],
      [exhibitionLocations, paintExhibitionRoom],
    ];
    for (const [locations, paint] of paintedRooms) {
      for (const room of Object.keys(locations)) {
        const roomTexture = this.textures.createCanvas(`${room}-room`, 768, 432);
        paint(roomTexture.context, room);
        roomTexture.refresh();
      }
    }
    this.roomImage = this.add.image(0, 0, `${this.room}-room`).setOrigin(0);
    document.querySelector("#scene")?.setAttribute("data-ready", "true");
  }
}

export function mountStudy(parent) {
  const scene = new Study();
  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    parent,
    width: 768,
    height: 432,
    pixelArt: true,
    backgroundColor: "#252b27",
    banner: false,
    audio: { noAudio: true },
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: [scene],
    fps: { target: 12, forceSetTimeOut: true },
  });
  return { game, showRoom: (room) => scene.showRoom(room) };
}
