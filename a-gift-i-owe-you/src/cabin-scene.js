import { createCabinExplorer } from "./cabin-explorer.js?v=11";
import {
  GIFTS,
  TREE,
  TREE_LAYER,
  drawGift,
  drawTreeLights,
  paintTree,
} from "./christmas-tree.js?v=11";
import { VIEW } from "./config.js?v=11";

const W = VIEW.width;
const H = VIEW.height;

const P = {
  ink: "#120b08",
  beam: "#2a1811",
  beamHi: "#513222",
  beamMid: "#3b2419",
  beamShade: "#170e0a",
  logDark: "#3d271b",
  logMid: "#593a27",
  logLight: "#735033",
  logHi: "#90623f",
  chinking: "#c2ae8a",
  chinkingShade: "#8f7b5f",
  floorSeam: "#2a1910",
  woodDeep: "#24150f",
  woodDark: "#2b1a12",
  wood: "#4a2d1d",
  woodMid: "#5d3925",
  woodLight: "#7a4d31",
  woodHi: "#a36d46",
  night0: "#07151d",
  night1: "#0c2029",
  night2: "#123039",
  night3: "#1a4044",
  snowOut: "#eef0e4",
  snowOutShade: "#b6c9c6",
  pineOut: "#0f2a2c",
  pineOutLight: "#1b4242",
  moon: "#f5e9c4",
  star: "#f3e6c8",
  curtainRed: "#8c332d",
  curtainRedDark: "#63231f",
  curtainRedLight: "#b85043",
  curtainGreen: "#274a3a",
  curtainGreenDark: "#183126",
  curtainGreenLight: "#3f6d55",
  gold: "#c79a45",
  goldLight: "#efd08e",
  goldDark: "#8d682e",
  stone: "#5d554d",
  stoneLight: "#82766a",
  stoneHi: "#a39582",
  stoneDark: "#3a3430",
  mortar: "#27221f",
  hearth: "#6c6156",
  hearthLight: "#8d8071",
  hearthDark: "#443d37",
  firebox: "#150e0b",
  fireboxMid: "#21130e",
  fireboxLow: "#2f1a12",
  fireRed: "#b83a22",
  fireDeep: "#7e281a",
  fireOrange: "#e77b26",
  fireAmber: "#f3ae3c",
  fireYellow: "#ffd36b",
  fireWhite: "#fff1bd",
  rugRed: "#8e3b32",
  rugRedDark: "#6b2924",
  rugCream: "#decdaa",
  rugCreamDark: "#c3b08a",
  rugGold: "#bf9350",
  rugGreen: "#31513c",
  rugGreenDark: "#22382b",
  sofaOutline: "#13241b",
  sofaDark: "#1e382b",
  sofa: "#2c5140",
  sofaLight: "#3f6b55",
  sofaHi: "#5a876c",
  blanket: "#e9dcc0",
  blanketShade: "#c5b594",
  blanketRed: "#963d33",
  blanketGreen: "#31513c",
  bookRed: "#8f3a32",
  bookGreen: "#34513d",
  bookCream: "#d9c7a2",
  bookGold: "#b88b45",
  bookBlue: "#3d5560",
  bookBrown: "#6a452e",
  brass: "#b98b43",
  brassLight: "#f0d08c",
  brassDark: "#6f5226",
  iron: "#211d1b",
  ironLight: "#4c4540",
  cat: "#c7864b",
  catLight: "#e7b57a",
  catCream: "#f2dfbe",
  catDark: "#8f5b32",
  catStripe: "#a56836",
  leaf: "#3d6a4d",
  leafLight: "#5d8c68",
  leafDark: "#254635",
  pot: "#9d5b3e",
  potLight: "#c27b58",
  potDark: "#6e3d2b",
  lampShade: "#f0d28d",
  lampShadeShade: "#c99a54",
  lampShadeLight: "#fff0c2",
  lampGlow: "#ffd37a",
  glass: "#cfe0dc",
  glassHi: "#f7fbf4",
  cardinal: "#a13d32",
  cardinalHi: "#d35445",
  cardinalDark: "#6e2822",
  paper: "#e6d8ba",
};

const GARLAND_ANCHORS = [0, 122, 242, 362, 480];
const LIGHT_PALETTE = [
  { on: "#ffd36b", off: "#6b5128", glow: "255, 205, 100" },
  { on: "#ee6a57", off: "#5c2a24", glow: "236, 96, 78" },
  { on: "#fff0ba", off: "#6b6249", glow: "255, 239, 186" },
  { on: "#8bd18c", off: "#2f4f34", glow: "125, 208, 130" },
];

const WINDOWS = [
  {
    id: "left",
    style: "moon",
    glass: { x: 33, y: 49, w: 53, h: 59 },
    frame: { x: 26, y: 42, w: 67, h: 73 },
    sill: { x: 22, y: 113, w: 75, h: 7 },
    muntin: { vx: 58, vy: 77 },
    rod: { x0: 17, x1: 101, y: 38 },
    curtainBottom: 120,
    curtain: {
      main: P.curtainRed,
      dark: P.curtainRedDark,
      light: P.curtainRedLight,
    },
    panes: [
      [39, 49, 19, 28], [60, 49, 20, 28],
      [39, 79, 19, 29], [60, 79, 20, 29],
    ],
  },
  {
    id: "right",
    style: "cardinal",
    glass: { x: 242, y: 48, w: 69, h: 59 },
    frame: { x: 235, y: 41, w: 83, h: 73 },
    sill: { x: 230, y: 112, w: 93, h: 7 },
    muntin: { vx: 276, vy: 76 },
    rod: { x0: 226, x1: 327, y: 37 },
    curtainBottom: 119,
    curtain: {
      main: P.curtainGreen,
      dark: P.curtainGreenDark,
      light: P.curtainGreenLight,
    },
    panes: [
      [248, 48, 28, 28], [278, 48, 27, 28],
      [248, 78, 28, 29], [278, 78, 27, 29],
    ],
  },
];

function mulberry32(seed) {
  let value = seed >>> 0;
  return function next() {
    value |= 0;
    value = (value + 0x6d2b79f5) | 0;
    let t = Math.imul(value ^ (value >>> 15), 1 | value);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randInt(rng, min, max) {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function rect(ctx, x, y, w, h, color) {
  if (w <= 0 || h <= 0) return;
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function dot(ctx, x, y, color) {
  rect(ctx, x, y, 1, 1, color);
}

function pixelEllipse(ctx, cx, cy, rx, ry, color) {
  if (rx <= 0 || ry <= 0) return;
  for (let dy = -ry; dy <= ry; dy += 1) {
    const span = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry + 0.001))));
    rect(ctx, cx - span, cy + dy, span * 2 + 1, 1, color);
  }
}

function pixelLine(ctx, x0, y0, x1, y1, color) {
  let x = Math.round(x0);
  let y = Math.round(y0);
  const ex = Math.round(x1);
  const ey = Math.round(y1);
  const dx = Math.abs(ex - x);
  const dy = -Math.abs(ey - y);
  const sx = x < ex ? 1 : -1;
  const sy = y < ey ? 1 : -1;
  let err = dx + dy;
  for (;;) {
    dot(ctx, x, y, color);
    if (x === ex && y === ey) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x += sx; }
    if (e2 <= dx) { err += dx; y += sy; }
  }
}

function steppedFill(ctx, x, y, w, h, steps, color) {
  for (let r = 0; r < steps; r += 1) {
    const inset = steps - 1 - r;
    rect(ctx, x + inset, y + r, w - inset * 2, 1, color);
  }
  rect(ctx, x, y + steps, w, h - steps, color);
}

function paintCeiling(ctx) {
  rect(ctx, 0, 0, W, 24, "#1a100b");
  for (let y = 4; y < 21; y += 6) {
    rect(ctx, 0, y, W, 1, "#2a1811");
    rect(ctx, 0, y + 1, W, 1, P.ink);
  }
  for (let x = 18; x < W; x += 58) {
    rect(ctx, x, 0, 7, 22, P.beam);
    rect(ctx, x, 0, 1, 22, P.beamHi);
    rect(ctx, x + 6, 0, 1, 22, P.ink);
  }
  rect(ctx, 0, 21, W, 11, P.beam);
  rect(ctx, 0, 21, W, 2, P.beamHi);
  rect(ctx, 0, 24, W, 1, P.beamMid);
  rect(ctx, 0, 29, W, 1, "#22140e");
  rect(ctx, 0, 30, W, 2, P.beamShade);
  for (let x = 10; x < W; x += 46) rect(ctx, x, 26, 14, 1, "#3c2519");
}

function paintWall(ctx) {
  rect(ctx, 0, 32, W, 146, P.logDark);
  for (let row = 0; row < 13; row += 1) {
    const y = 32 + row * 11;
    rect(ctx, 0, y, W, 9, P.logDark);
    rect(ctx, 0, y + 1, W, 7, P.logMid);
    rect(ctx, 0, y + 1, W, 2, P.logLight);
    for (let i = 0; i < 13; i += 1) {
      const x = (i * 43 + row * 29 + 17) % (W - 16);
      rect(ctx, x, y + 1, 7 + ((i + row) % 7), 1, P.logHi);
      if (i % 3 === 0) rect(ctx, x + 12, y + 5, 5, 1, P.logDark);
    }
    for (let j = 0; j < 4; j += 1) {
      const x = (j * 113 + row * 47 + 23) % (W - 6);
      rect(ctx, x, y, 2, 9, "#2d1b13");
      rect(ctx, x + 2, y + 1, 1, 7, P.logDark);
      dot(ctx, x - 2, y + 3, P.logHi);
      dot(ctx, x - 3, y + 4, P.logLight);
    }
    rect(ctx, 0, y + 9, W, 1, P.chinking);
    rect(ctx, 0, y + 10, W, 1, P.chinkingShade);
  }
  for (let x = 0; x < W; x += 1) {
    for (let r = 0; r < 5; r += 1) {
      if ((x + r) % 2 === 0) dot(ctx, x, 32 + r, P.logDark);
    }
  }
  for (let x = 0; x < 14; x += 1) {
    for (let y = 34 + (x % 2); y < 176; y += 2) dot(ctx, x, y, "rgba(12,8,6,0.45)");
  }
  for (let x = W - 14; x < W; x += 1) {
    for (let y = 34 + (x % 2); y < 176; y += 2) dot(ctx, x, y, "rgba(12,8,6,0.45)");
  }
}

function paintFloor(ctx) {
  const rng = mulberry32(0xf100);
  const bands = [
    { y: 178, h: 9, c: "#503222", hi: "#735035" },
    { y: 187, h: 10, c: "#593826", hi: "#7d5739" },
    { y: 197, h: 11, c: "#623f2a", hi: "#875e3d" },
    { y: 208, h: 13, c: "#69442d", hi: "#8f6542" },
    { y: 221, h: 14, c: "#704930", hi: "#956b47" },
    { y: 235, h: 17, c: "#764d33", hi: "#9a704b" },
    { y: 252, h: 18, c: "#7b5136", hi: "#9e744e" },
  ];
  for (let i = 0; i < bands.length; i += 1) {
    const band = bands[i];
    rect(ctx, 0, band.y, W, band.h, band.c);
    rect(ctx, 0, band.y, W, 1, band.hi);
    rect(ctx, 0, band.y + band.h - 1, W, 1, P.floorSeam);
    const first = (i * 67 + 31) % 84;
    for (let x = first; x < W; x += 89 + ((i * 13) % 23)) {
      rect(ctx, x, band.y + 1, 1, band.h - 2, "#3a2418");
      rect(ctx, x + 1, band.y + 1, 1, band.h - 3, band.hi);
    }
    for (let k = 0; k < 14; k += 1) {
      const x = randInt(rng, 0, W - 18);
      const y = band.y + randInt(rng, 2, band.h - 3);
      const len = randInt(rng, 4, 12);
      rect(ctx, x, y, len, 1, k % 3 === 0 ? band.hi : "#4b3020");
    }
    if (i === 0) {
      for (let x = 0; x < first; x += 1) {
        rect(ctx, x, band.y, 1, 3, P.beamShade);
      }
    }
  }
}

function paintBaseboard(ctx) {
  rect(ctx, 0, 175, W, 7, P.beam);
  rect(ctx, 0, 175, W, 2, P.beamHi);
  rect(ctx, 0, 178, W, 1, P.beamMid);
  rect(ctx, 0, 180, W, 2, P.beamShade);
  for (let x = 12; x < W; x += 37) rect(ctx, x, 177, 4, 1, P.beamHi);
}

function paintMiniPine(ctx, cx, baseY, height, half) {
  for (let r = 0; r < height; r += 1) {
    const hw = Math.round((r / (height - 1)) * half);
    rect(ctx, cx - hw, baseY - height + r, hw * 2 + 1, 1, P.pineOut);
    if (r > 0 && r < height - 2) dot(ctx, cx - Math.max(1, hw - 1), baseY - height + r, P.pineOutLight);
    if (r < 2 || (r % 5 === 1 && hw > 2)) {
      rect(ctx, cx - Math.max(0, hw - 1), baseY - height + r, Math.max(1, Math.min(hw + 1, 2 + (r % 3))), 1, P.snowOut);
    }
  }
}

function paintWindowView(ctx, win) {
  const g = win.glass;
  const rng = mulberry32(win.id === "left" ? 0x51 : 0x52);
  rect(ctx, g.x, g.y, g.w, g.h, P.night1);
  rect(ctx, g.x, g.y, g.w, 13, P.night0);
  for (let y = 13; y < 18; y += 1) {
    for (let x = g.x; x < g.x + g.w; x += 1) {
      if ((y + x) % 2 === 0) dot(ctx, x, g.y + y, y < 15 ? P.night1 : P.night0);
    }
  }
  for (let y = g.y + 28; y < g.y + g.h; y += 1) rect(ctx, g.x, y, g.w, 1, P.night2);

  for (let i = 0; i < 16; i += 1) {
    const x = randInt(rng, g.x + 4, g.x + g.w - 5);
    const y = randInt(rng, g.y + 3, g.y + 26);
    if (win.id === "left" && Math.hypot(x - (g.x + 40), y - (g.y + 12)) < 8) continue;
    if (win.id === "right" && Math.hypot(x - (g.x + 15), y - (g.y + 12)) < 7) continue;
    dot(ctx, x, y, i % 4 === 0 ? "#d8b26a" : i % 3 === 0 ? "#a9bdb7" : P.star);
  }

  if (win.id === "left") {
    const mx = g.x + 40;
    const my = g.y + 12;
    pixelEllipse(ctx, mx, my, 5, 5, P.moon);
    rect(ctx, mx + 1, my - 2, 3, 2, "#d6c59a");
    rect(ctx, mx + 2, my + 1, 2, 2, "#d6c59a");
    dot(ctx, mx - 2, my - 3, "#fff8e2");
  } else {
    const mx = g.x + 15;
    const my = g.y + 12;
    pixelEllipse(ctx, mx, my, 4, 4, P.moon);
    rect(ctx, mx + 1, my, 3, 2, "#d6c59a");
    dot(ctx, mx - 1, my - 2, "#fff8e2");
  }

  // Snow hill outside.
  for (let x = g.x; x < g.x + g.w; x += 1) {
    const ridge = g.y + 43 + Math.round(2.6 * Math.sin((x - g.x) * 0.17 + (win.id === "left" ? 0.4 : 1.8)));
    rect(ctx, x, ridge, 1, g.y + g.h - ridge, P.snowOut);
    dot(ctx, x, ridge, "#ffffff");
    if ((x + 1) % 2 === 0) dot(ctx, x, ridge + 1, P.snowOutShade);
    if ((x + 2) % 4 === 0) dot(ctx, x, ridge + 2, P.snowOutShade);
  }

  if (win.id === "left") {
    paintMiniPine(ctx, g.x + 9, g.y + g.h - 2, 20, 5);
    paintMiniPine(ctx, g.x + 17, g.y + g.h - 2, 27, 7);
    paintMiniPine(ctx, g.x + 29, g.y + g.h - 2, 15, 4);
    paintMiniPine(ctx, g.x + 44, g.y + g.h - 2, 20, 5);
  } else {
    paintMiniPine(ctx, g.x + 10, g.y + g.h - 2, 22, 5);
    paintMiniPine(ctx, g.x + 20, g.y + g.h - 2, 32, 8);
    paintMiniPine(ctx, g.x + 33, g.y + g.h - 2, 17, 5);
    paintMiniPine(ctx, g.x + 59, g.y + g.h - 2, 22, 6);
    // A cardinal on a snowy branch in the right pane.
    pixelLine(ctx, g.x + 38, g.y + 41, g.x + 64, g.y + 36, "#3a2b21");
    for (let i = 0; i < 5; i += 1) {
      dot(ctx, g.x + 43 + i * 5, g.y + 40 - Math.floor(i * 1.1), P.pineOutLight);
      dot(ctx, g.x + 45 + i * 5, g.y + 38 - Math.floor(i * 1.1), P.pineOut);
    }
    const bx = g.x + 50;
    const by = g.y + 35;
    rect(ctx, bx + 2, by - 3, 5, 5, P.cardinal);
    rect(ctx, bx + 5, by - 6, 4, 4, P.cardinal);
    dot(ctx, bx + 5, by - 7, P.cardinal);
    dot(ctx, bx + 7, by - 7, P.cardinal);
    rect(ctx, bx + 3, by - 2, 2, 2, P.cardinalHi);
    rect(ctx, bx - 2, by - 1, 4, 2, P.cardinalDark);
    rect(ctx, bx - 1, by + 1, 3, 1, P.cardinalDark);
    rect(ctx, bx + 9, by - 5, 2, 1, P.fireAmber);
    dot(ctx, bx + 7, by - 5, P.ink);
    dot(ctx, bx + 4, by + 2, "#3a2b21");
    dot(ctx, bx + 6, by + 2, "#3a2b21");
  }

  // Static snow flecks in the view.
  for (let i = 0; i < 18; i += 1) {
    const x = randInt(rng, g.x + 3, g.x + g.w - 4);
    const y = randInt(rng, g.y + 4, g.y + g.h - 4);
    dot(ctx, x, y, "#f8f4e8");
  }
}

function paintCurtains(ctx, win) {
  const g = win.glass;
  const f = win.frame;
  const col = win.curtain;
  const x0 = g.x;
  const x1 = g.x + g.w - 1;
  const innerL = x0 + 6;
  const innerR = x1 - 6;
  const topY = f.y - 1;
  const tieY = g.y + 34;
  const bottomY = win.curtainBottom;

  // Rod.
  rect(ctx, win.rod.x0, win.rod.y, win.rod.x1 - win.rod.x0, 3, P.woodDark);
  rect(ctx, win.rod.x0, win.rod.y, win.rod.x1 - win.rod.x0, 1, P.woodLight);
  rect(ctx, win.rod.x0 - 3, win.rod.y - 1, 5, 5, P.goldDark);
  dot(ctx, win.rod.x0 - 2, win.rod.y, P.goldLight);
  rect(ctx, win.rod.x1 - 2, win.rod.y - 1, 5, 5, P.goldDark);
  dot(ctx, win.rod.x1, win.rod.y, P.goldLight);

  function panel(px, flip) {
    const outerX = flip ? innerR : x0 - 9;
    const upperW = 15;
    const lowerH = bottomY - (tieY + 4) + 1;
    // Upper drape.
    rect(ctx, outerX, topY, upperW, tieY - topY, col.main);
    for (let f = 0; f < 3; f += 1) {
      const fx = outerX + (flip ? upperW - 3 - f * 4 : 2 + f * 4);
      rect(ctx, fx, topY + 2, 1, tieY - topY - 3, col.dark);
      dot(ctx, fx + (flip ? -1 : 1), topY + 4, col.light);
      dot(ctx, fx + (flip ? -1 : 1), tieY - 8, col.light);
    }
    rect(ctx, flip ? outerX + upperW - 2 : outerX, topY, 2, tieY - topY, col.light);
    // Tie-back.
    const tieX = flip ? innerR - 2 : x0 - 7;
    rect(ctx, tieX, tieY, 11, 4, P.gold);
    rect(ctx, tieX, tieY, 11, 1, P.goldLight);
    rect(ctx, tieX, tieY + 3, 11, 1, P.goldDark);
    dot(ctx, flip ? tieX + 1 : tieX + 9, tieY + 4, P.goldLight);
    rect(ctx, flip ? outerX + 9 : outerX + 2, tieY + 4, 2, 6, P.gold);
    dot(ctx, flip ? outerX + 9 : outerX + 3, tieY + 10, P.goldLight);
    // Lower flare.
    const lowerX = flip ? outerX + 2 : outerX - 2;
    const lowerW = upperW + 3;
    rect(ctx, lowerX, tieY + 4, lowerW, lowerH, col.main);
    rect(ctx, lowerX, tieY + 4, lowerW, 1, col.dark);
    for (let f = 0; f < 4; f += 1) {
      const fx = lowerX + (flip ? lowerW - 3 - f * 4 : 2 + f * 4);
      rect(ctx, fx, tieY + 6, 1, lowerH - 5, col.dark);
      dot(ctx, fx + (flip ? -1 : 1), tieY + 8, col.light);
      dot(ctx, fx + (flip ? -1 : 1), bottomY - 6, col.light);
    }
    rect(ctx, flip ? lowerX + lowerW - 2 : lowerX, tieY + 5, 2, lowerH - 3, col.light);
    rect(ctx, lowerX + 1, bottomY, lowerW - 2, 1, col.dark);
  }

  panel(x0 - 9, false);
  panel(x1 - 5, true);

  // Valance across the top.
  const vx = f.x - 5;
  const vy = f.y - 2;
  const vw = f.w + 10;
  rect(ctx, vx, vy, vw, 7, col.main);
  rect(ctx, vx, vy, vw, 1, col.light);
  rect(ctx, vx, vy + 5, vw, 1, P.gold);
  rect(ctx, vx, vy + 6, vw, 1, P.goldDark);
  for (let sx = vx + 1; sx < vx + vw - 4; sx += 8) {
    rect(ctx, sx, vy + 7, 6, 1, col.main);
    rect(ctx, sx + 1, vy + 8, 4, 1, col.dark);
    rect(ctx, sx, vy + 7, 2, 1, col.light);
  }
  for (let sx = vx + 9; sx < vx + vw - 4; sx += 24) {
    rect(ctx, sx, vy + 2, 1, 4, col.dark);
  }
}

function paintWindow(ctx, win) {
  paintWindowView(ctx, win);
  const f = win.frame;
  const g = win.glass;

  // Frame borders around the glass.
  const topH = g.y - f.y;
  const bottomY = g.y + g.h;
  const bottomH = f.y + f.h - bottomY;
  const leftW = g.x - f.x;
  const rightX = g.x + g.w;
  const rightW = f.x + f.w - rightX;
  rect(ctx, f.x, f.y, f.w, topH, P.woodDark);
  rect(ctx, f.x, bottomY, f.w, bottomH, P.woodDark);
  rect(ctx, f.x, g.y, leftW, g.h, P.woodDark);
  rect(ctx, rightX, g.y, rightW, g.h, P.woodDark);
  // Bevels.
  rect(ctx, f.x, f.y, f.w, 2, P.wood);
  rect(ctx, f.x + 2, f.y + 2, f.w - 4, 2, P.woodMid);
  rect(ctx, f.x + 2, f.y + 2, 2, f.h - 4, P.woodMid);
  rect(ctx, f.x, f.y, 2, f.h, P.wood);
  rect(ctx, f.x + f.w - 3, f.y, 3, f.h, P.woodDeep);
  rect(ctx, f.x, f.y + topH - 2, f.w, 2, P.woodDeep);
  dot(ctx, f.x + 4, f.y + 4, P.woodHi);
  rect(ctx, f.x + 4, f.y + 4, 1, topH - 2, P.woodLight);
  // Corner blocks.
  for (const [cx, cy] of [[f.x, f.y], [f.x + f.w - 5, f.y], [f.x, bottomY - 3], [f.x + f.w - 5, bottomY - 3]]) {
    rect(ctx, cx, cy, 5, 5, P.wood);
    dot(ctx, cx + 1, cy + 1, P.woodHi);
    dot(ctx, cx + 3, cy + 3, P.woodDeep);
  }

  // Muntins.
  rect(ctx, win.muntin.vx, g.y, 2, g.h, P.woodDark);
  rect(ctx, win.muntin.vx, g.y, 1, g.h, P.woodLight);
  rect(ctx, g.x, win.muntin.vy, g.w, 2, P.woodDark);
  rect(ctx, g.x, win.muntin.vy, g.w, 1, P.woodMid);
  dot(ctx, win.muntin.vx, win.muntin.vy, P.woodHi);

  // Sill.
  const s = win.sill;
  rect(ctx, s.x, s.y, s.w, 2, P.woodLight);
  rect(ctx, s.x, s.y, s.w, 1, P.woodHi);
  rect(ctx, s.x + 1, s.y + 2, s.w - 2, 3, P.woodMid);
  rect(ctx, s.x + 3, s.y + 5, s.w - 6, 2, P.woodDark);
  rect(ctx, s.x, s.y + 1, 2, 5, P.woodDark);
  rect(ctx, s.x + s.w - 2, s.y + 1, 2, 5, P.woodDark);
  dot(ctx, s.x + 6, s.y, P.goldLight);

  paintCurtains(ctx, win);
}

function paintWallPicture(ctx) {
  const x = 351;
  const y = 55;
  rect(ctx, x, y, 34, 31, P.woodDark);
  rect(ctx, x + 2, y + 2, 30, 27, P.woodMid);
  rect(ctx, x + 2, y + 2, 30, 1, P.woodHi);
  rect(ctx, x + 4, y + 4, 26, 23, P.paper);
  rect(ctx, x + 4, y + 4, 26, 1, P.woodDark);
  rect(ctx, x + 26, y + 5, 3, 1, "#d2bd97");
  // Tiny painting: tree, snow, star.
  const cx = x + 17;
  rect(ctx, x + 5, y + 23, 24, 4, "#f2eee2");
  dot(ctx, x + 7, y + 24, P.snowOutShade);
  dot(ctx, x + 24, y + 25, P.snowOutShade);
  const widths = [1, 1, 3, 3, 5, 5, 7, 7, 9, 3];
  for (let r = 0; r < widths.length; r += 1) {
    const hw = Math.floor(widths[r] / 2);
    rect(ctx, cx - hw, y + 12 + r, hw * 2 + 1, 1, r % 2 === 0 ? "#31513c" : "#274433");
    if (r > 2) dot(ctx, cx - hw, y + 12 + r, "#4a745a");
  }
  rect(ctx, cx, y + 22, 2, 2, "#5a3723");
  dot(ctx, cx, y + 10, P.goldLight);
  dot(ctx, cx - 2, y + 17, P.rugRed);
  dot(ctx, cx + 2, y + 19, P.rugRed);
  dot(ctx, x + 7, y + 9, P.moon);
  dot(ctx, x + 24, y + 8, P.star);
  // Hanging wire and nail.
  dot(ctx, x + 17, y - 4, P.brass);
  pixelLine(ctx, x + 5, y, x + 17, y - 4, "#3a2b21");
  pixelLine(ctx, x + 17, y - 4, x + 29, y, "#3a2b21");
}

function garlandY(x) {
  for (let i = 1; i < GARLAND_ANCHORS.length; i += 1) {
    const a = GARLAND_ANCHORS[i - 1];
    const b = GARLAND_ANCHORS[i];
    if (x <= b) {
      const t = (x - a) / (b - a);
      return 27 + Math.round(8 * Math.sin(Math.PI * Math.max(0, Math.min(1, t))));
    }
  }
  return 27;
}

function paintCeilingGarland(ctx) {
  const rng = mulberry32(0x6a12);
  for (let x = 0; x < W; x += 1) {
    const y = garlandY(x);
    rect(ctx, x, y - 1, 1, 3, "#163023");
  }
  for (let i = 1; i < GARLAND_ANCHORS.length; i += 1) {
    const a = GARLAND_ANCHORS[i - 1] + 2;
    const b = GARLAND_ANCHORS[i] - 2;
    for (let x = a; x < b; x += 3) {
      const y = garlandY(x) + randInt(rng, -2, 1);
      rect(ctx, x, y, 4, 2, "#183427");
      dot(ctx, x + 1, y - 1, "#2e5740");
      dot(ctx, x + 3, y + 1, "#234431");
      if (rng() < 0.55) dot(ctx, x + 2, y - 1, "#4d7a5d");
      if (rng() < 0.3) rect(ctx, x + 1, y + 2, 2, 1, "#143024");
      if (rng() < 0.16) {
        rect(ctx, x + 2, y, 2, 2, rng() < 0.5 ? P.rugRed : P.gold);
        dot(ctx, x + 2, y, rng() < 0.5 ? "#c45a4a" : P.goldLight);
      }
    }
  }
  for (let i = 1; i < GARLAND_ANCHORS.length; i += 1) {
    const ax = GARLAND_ANCHORS[i];
    if (ax >= W) continue;
    rect(ctx, ax - 3, 25, 6, 7, P.goldDark);
    rect(ctx, ax - 2, 25, 4, 2, P.goldLight);
    dot(ctx, ax - 1, 29, P.rugRed);
  }
}

function lightsOnGarland() {
  const bulbs = [];
  let index = 0;
  for (let i = 1; i < GARLAND_ANCHORS.length; i += 1) {
    const a = GARLAND_ANCHORS[i - 1];
    const b = GARLAND_ANCHORS[i];
    for (let x = a + 12; x <= b - 10; x += 19) {
      bulbs.push({ x, y: garlandY(x) + 2, index });
      index += 1;
    }
  }
  return bulbs;
}

function paintStonework(ctx, x, y, w, h, rng, palette) {
  rect(ctx, x, y, w, h, P.mortar);
  let by = y;
  let row = 0;
  while (by < y + h) {
    const rh = Math.min(y + h - by, randInt(rng, 8, 11));
    let bx = x - (row % 2 === 0 ? 0 : randInt(rng, 4, 8));
    while (bx < x + w) {
      const bw = randInt(rng, 11, 21);
      const bx0 = Math.max(x, bx + 1);
      const bx1 = Math.min(x + w, bx + bw - 1);
      const by0 = by + 1;
      const by1 = Math.min(y + h, by + rh - 1);
      if (bx1 > bx0 && by1 > by0) {
        const pick = rng();
        const base = pick < 0.5 ? palette.mid : pick < 0.8 ? palette.light : palette.dark;
        rect(ctx, bx0, by0, bx1 - bx0, by1 - by0, base);
        rect(ctx, bx0, by0, bx1 - bx0, 1, palette.hi);
        rect(ctx, bx0, by0, 1, by1 - by0, palette.light);
        if (bx1 - bx0 > 8) dot(ctx, bx0 + 3, by1 - 2, palette.dark);
      }
      bx += bw;
    }
    by += rh;
    row += 1;
  }
}

const STONE_PALETTE = { mid: P.stone, light: P.stoneLight, hi: P.stoneHi, dark: P.stoneDark };

function archSpan(y) {
  if (y >= 131) return [134, 194];
  if (y >= 129) return [138, 190];
  if (y >= 127) return [144, 184];
  if (y >= 125) return [150, 178];
  if (y >= 123) return [156, 172];
  return null;
}

function paintFirebox(ctx) {
  // Arch border.
  rect(ctx, 154, 121, 21, 2, P.stoneHi);
  rect(ctx, 148, 123, 33, 2, P.stoneHi);
  rect(ctx, 142, 125, 45, 2, P.stoneHi);
  rect(ctx, 136, 127, 57, 2, P.stoneHi);
  rect(ctx, 132, 129, 65, 2, P.stoneHi);
  rect(ctx, 130, 131, 69, 55, P.stoneHi);
  // Lighter top edges of the arch.
  rect(ctx, 156, 121, 8, 1, "#c0b09a");
  rect(ctx, 150, 123, 8, 1, "#c0b09a");
  rect(ctx, 144, 125, 8, 1, "#c0b09a");
  rect(ctx, 138, 127, 8, 1, "#c0b09a");
  rect(ctx, 134, 129, 8, 1, "#c0b09a");
  rect(ctx, 130, 131, 2, 55, "#b4a48d");

  // Opening.
  for (let y = 123; y <= 185; y += 1) {
    const span = archSpan(y);
    if (span) rect(ctx, span[0], y, span[1] - span[0] + 1, 1, P.firebox);
  }
  // Depth inside the firebox.
  rect(ctx, 134, 160, 61, 25, P.fireboxMid);
  for (let y = 163; y < 185; y += 6) rect(ctx, 138, y, 53, 1, P.fireboxLow);
  for (let x = 144; x < 190; x += 12) rect(ctx, x, 158, 1, 26, "#2a1711");
  rect(ctx, 134, 131, 4, 54, "#1d120e");
  rect(ctx, 190, 131, 5, 54, "#1d120e");
  rect(ctx, 156, 123, 17, 6, "#0f0907");

  // Iron grate.
  for (const gx of [145, 163, 181]) rect(ctx, gx, 168, 2, 17, P.iron);
  rect(ctx, 140, 183, 49, 2, P.iron);
  rect(ctx, 140, 183, 49, 1, P.ironLight);

  // Logs.
  rect(ctx, 142, 172, 33, 8, "#45291b");
  rect(ctx, 142, 172, 33, 2, "#7a4c2e");
  rect(ctx, 142, 179, 33, 1, "#2a1810");
  pixelEllipse(ctx, 143, 176, 2, 3, "#855736");
  dot(ctx, 143, 176, "#b07c50");
  dot(ctx, 144, 176, "#3d2418");
  rect(ctx, 146, 167, 14, 6, "#3b2318");
  rect(ctx, 146, 167, 14, 1, "#6d452b");
  pixelEllipse(ctx, 159, 170, 2, 2, "#7f5234");
  dot(ctx, 159, 170, "#3d2418");
  rect(ctx, 156, 177, 33, 7, "#3b2217");
  rect(ctx, 156, 177, 33, 2, "#6a4229");
  pixelEllipse(ctx, 188, 180, 2, 3, "#7a4d31");
  dot(ctx, 188, 180, "#b17d52");
  pixelEllipse(ctx, 188, 180, 1, 1, "#3d2418");

  // Ember bed.
  for (let x = 142; x <= 186; x += 1) {
    const t = (x * 7) % 11;
    if (t < 5) dot(ctx, x, 182, t % 2 === 0 ? P.fireRed : P.fireDeep);
    if (t < 3) dot(ctx, x, 181, P.fireOrange);
  }
}

function paintStocking(ctx, cx, topY, body, dark, light, cuff, cuffDark, stripe) {
  // Hanging loop.
  rect(ctx, cx - 1, topY - 5, 2, 5, P.brass);
  dot(ctx, cx - 1, topY - 5, P.goldLight);
  // Cuff.
  rect(ctx, cx - 9, topY, 18, 5, cuff);
  rect(ctx, cx - 9, topY, 18, 1, "#fff6df");
  rect(ctx, cx - 9, topY + 4, 18, 1, cuffDark);
  rect(ctx, cx - 8, topY + 1, 2, 3, "#ffffff");
  dot(ctx, cx + 6, topY + 2, "#e7d6b4");
  // Leg.
  rect(ctx, cx - 6, topY + 5, 12, 13, body);
  rect(ctx, cx - 6, topY + 5, 2, 13, light);
  rect(ctx, cx + 4, topY + 5, 2, 13, dark);
  rect(ctx, cx - 5, topY + 10, 10, 2, stripe);
  dot(ctx, cx - 4, topY + 10, light);
  // Foot.
  rect(ctx, cx - 6, topY + 17, 17, 3, body);
  rect(ctx, cx - 7, topY + 19, 22, 3, body);
  rect(ctx, cx - 6, topY + 22, 19, 2, dark);
  rect(ctx, cx - 5, topY + 23, 16, 1, dark);
  rect(ctx, cx + 11, topY + 19, 3, 2, light);
  rect(ctx, cx + 13, topY + 20, 2, 2, dark);
  rect(ctx, cx - 6, topY + 19, 4, 4, dark);
  dot(ctx, cx - 5, topY + 19, light);
  // Cuff overlap shadow.
  rect(ctx, cx - 5, topY + 5, 10, 1, dark);
}

function paintFireplace(ctx) {
  // Upper chimney breast.
  paintStonework(ctx, 132, 32, 64, 70, mulberry32(0x51a1), STONE_PALETTE);
  rect(ctx, 132, 32, 4, 70, P.stoneLight);
  rect(ctx, 132, 32, 64, 2, P.stoneDark);
  // Lower surround.
  paintStonework(ctx, 116, 108, 96, 79, mulberry32(0x51a2), STONE_PALETTE);
  rect(ctx, 116, 108, 4, 79, P.stoneLight);
  rect(ctx, 208, 108, 4, 79, P.stoneDark);

  paintFirebox(ctx);

  // Mantel shelf.
  rect(ctx, 102, 100, 124, 3, P.woodLight);
  rect(ctx, 102, 100, 124, 1, P.woodHi);
  rect(ctx, 102, 103, 124, 5, P.woodMid);
  rect(ctx, 102, 108, 124, 2, P.woodDeep);
  rect(ctx, 100, 100, 3, 9, P.wood);
  rect(ctx, 225, 100, 3, 9, P.woodDeep);
  for (let x = 112; x < 218; x += 17) dot(ctx, x, 104, P.woodLight);
  // Corbels.
  rect(ctx, 112, 109, 10, 3, P.woodMid);
  rect(ctx, 115, 112, 6, 4, P.woodDark);
  rect(ctx, 118, 116, 3, 2, P.woodDeep);
  rect(ctx, 206, 109, 10, 3, P.woodMid);
  rect(ctx, 207, 112, 6, 4, P.woodDark);
  rect(ctx, 207, 116, 3, 2, P.woodDeep);

  // Hearth slab on the floor.
  rect(ctx, 102, 185, 128, 2, "#a49784");
  rect(ctx, 100, 187, 132, 4, P.hearthLight);
  rect(ctx, 96, 191, 140, 5, P.hearth);
  rect(ctx, 96, 191, 140, 1, "#a08f7c");
  rect(ctx, 94, 195, 144, 2, P.hearthDark);
  for (let x = 112; x < 234; x += 26) rect(ctx, x, 190, 1, 6, P.hearthDark);
  rect(ctx, 100, 187, 6, 4, P.hearthLight);
  dot(ctx, 126, 188, P.hearthLight);
  dot(ctx, 174, 189, P.hearthLight);
  dot(ctx, 214, 188, P.hearthLight);
  // Soft shadow under the hearth.
  for (let x = 98; x < 238; x += 2) {
    if ((x / 2) % 2 === 0) dot(ctx, x, 197, "#3b2619");
  }

  // Wreath on the chimney.
  const wx = 164;
  const wy = 66;
  for (let dy = -15; dy <= 15; dy += 1) {
    for (let dx = -15; dx <= 15; dx += 1) {
      const d = dx * dx + dy * dy;
      if (d > 225 || d < 64) continue;
      let color = "#1d3b2a";
      if ((dx * 3 + dy * 5 + dx * dy) % 4 === 0) color = "#2f5a3e";
      if (dx + dy < -6 && (dx + dy) % 2 === 0) color = "#46774f";
      if (dx + dy > 8 && (dx + dy) % 2 === 0) color = "#142c20";
      dot(ctx, wx + dx, wy + dy, color);
    }
  }
  for (const [bx, by] of [[-8, -4], [7, -7], [10, 3], [-5, 9]]) {
    rect(ctx, wx + bx, wy + by, 3, 3, P.rugRed);
    dot(ctx, wx + bx, wy + by, "#d25b4c");
    dot(ctx, wx + bx + 2, wy + by + 2, P.rugRedDark);
  }
  // Bow at the bottom of the wreath.
  rect(ctx, wx - 3, wy + 14, 7, 4, P.rugRed);
  rect(ctx, wx - 8, wy + 13, 5, 4, P.rugRedDark);
  rect(ctx, wx + 4, wy + 13, 5, 4, P.rugRedDark);
  rect(ctx, wx - 7, wy + 15, 4, 4, P.rugRed);
  rect(ctx, wx + 4, wy + 15, 4, 4, P.rugRed);
  dot(ctx, wx - 6, wy + 14, "#d25b4c");
  dot(ctx, wx + 7, wy + 14, "#d25b4c");
  dot(ctx, wx, wy + 15, P.goldLight);
  // Hanger.
  dot(ctx, wx, wy - 17, P.brass);
  rect(ctx, wx - 1, wy - 16, 2, 2, P.goldDark);

  // Mantel garland.
  for (let x = 132; x <= 198; x += 3) {
    const y = 99 + Math.round(1.6 * Math.sin(x * 0.42));
    rect(ctx, x, y - 1, 4, 2, "#1b3a29");
    dot(ctx, x + 1, y - 2, "#2f5a3e");
    if ((x / 3) % 2 === 0) dot(ctx, x + 2, y - 2, "#4c7b5c");
    if (x % 12 === 0) rect(ctx, x + 1, y, 2, 2, P.rugRed);
    if (x % 18 === 0) dot(ctx, x + 2, y + 1, P.goldLight);
  }

  // Candlestick on the mantel (flame is drawn dynamically).
  rect(ctx, 119, 98, 11, 2, P.brass);
  rect(ctx, 121, 96, 7, 2, P.brassDark);
  rect(ctx, 123, 91, 3, 5, P.brass);
  rect(ctx, 123, 91, 1, 5, P.brassLight);
  rect(ctx, 121, 89, 8, 2, P.brass);
  rect(ctx, 122, 81, 6, 8, "#efe2c4");
  rect(ctx, 122, 81, 2, 8, "#fff9e9");
  rect(ctx, 126, 83, 2, 6, "#cbb995");
  dot(ctx, 124, 80, P.ink);
  dot(ctx, 124, 89, P.brassDark);

  // Snow globe on the right side of the mantel.
  const gx = 208;
  const gy = 92;
  pixelEllipse(ctx, gx, gy, 6, 6, P.glass);
  pixelEllipse(ctx, gx, gy + 2, 5, 3, "#eef2e8");
  rect(ctx, gx - 2, gy - 1, 2, 4, "#2f5a3e");
  rect(ctx, gx - 3, gy + 1, 4, 3, "#274a34");
  dot(ctx, gx, gy - 2, P.goldLight);
  dot(ctx, gx + 1, gy + 2, P.rugRed);
  dot(ctx, gx - 4, gy - 2, P.glassHi);
  dot(ctx, gx - 3, gy - 3, P.glassHi);
  rect(ctx, gx - 7, gy + 5, 14, 3, P.woodMid);
  rect(ctx, gx - 7, gy + 5, 14, 1, P.woodHi);
  rect(ctx, gx - 5, gy + 8, 10, 1, P.woodDeep);

  // Three stockings.
  paintStocking(ctx, 132, 107, P.rugRed, P.rugRedDark, "#c45a4a", P.rugCream, P.rugCreamDark, P.gold);
  paintStocking(ctx, 164, 107, "#31513c", "#1e3427", "#4d775c", P.rugCream, P.rugCreamDark, P.gold);
  paintStocking(ctx, 196, 107, P.rugCream, P.rugCreamDark, "#fff3d8", P.rugRed, P.rugRedDark, P.rugGreen);
}

function paintMainRug(ctx) {
  const cx = 256;
  const cy = 233;
  pixelEllipse(ctx, cx, cy + 2, 116, 32, "#3b2719");
  pixelEllipse(ctx, cx, cy, 112, 30, P.rugRed);
  pixelEllipse(ctx, cx, cy, 108, 27, P.rugCream);
  pixelEllipse(ctx, cx, cy, 103, 24, P.rugGold);
  pixelEllipse(ctx, cx, cy, 98, 22, P.rugGreen);
  pixelEllipse(ctx, cx, cy, 92, 19, P.rugCream);
  pixelEllipse(ctx, cx, cy, 86, 16, "#d3c09b");
  for (let i = 0; i < 7; i += 1) {
    const x = cx - 66 + i * 22;
    if (i % 2 === 0) {
      pixelEllipse(ctx, x, cy, 4, 3, P.rugRed);
      dot(ctx, x, cy, P.goldLight);
      dot(ctx, x - 1, cy - 1, P.rugRedDark);
    } else {
      pixelEllipse(ctx, x, cy, 3, 2, P.rugGreen);
      dot(ctx, x, cy, P.rugGold);
    }
  }
  for (let i = 0; i < 12; i += 1) {
    const x = cx - 77 + i * 14;
    const yy = cy - 23 + Math.round(Math.abs(Math.sin(i * 1.3)) * 2);
    dot(ctx, x, yy, P.rugRed);
    dot(ctx, x + 1, yy + 1, P.rugRedDark);
  }
  for (let y = cy - 26; y <= cy + 26; y += 5) {
    if ((y - cy) % 10 === 0) continue;
    dot(ctx, cx - 107, y, P.rugCreamDark);
    dot(ctx, cx + 106, y + 2, P.rugCreamDark);
  }
}

function paintTreeRug(ctx) {
  const cx = 416;
  const cy = 241;
  pixelEllipse(ctx, cx, cy + 1, 35, 12, "#3b2719");
  pixelEllipse(ctx, cx, cy, 33, 11, P.rugRed);
  pixelEllipse(ctx, cx, cy, 29, 9, P.rugCream);
  pixelEllipse(ctx, cx, cy, 25, 8, P.rugGold);
  pixelEllipse(ctx, cx, cy, 21, 6, P.rugGreen);
  pixelEllipse(ctx, cx, cy, 17, 5, P.rugCream);
  pixelEllipse(ctx, cx, cy, 5, 2, P.rugRed);
  dot(ctx, cx, cy, P.goldLight);
  for (let dx = -20; dx <= 20; dx += 8) {
    dot(ctx, cx + dx, cy - 2 + ((dx / 8) % 2 === 0 ? 0 : 3), P.rugGreen);
  }
}

function paintBook(ctx, x, baseY, w, h, color, light, band, lean = 0) {
  for (let r = 0; r < h; r += 1) {
    const shift = lean ? Math.round(((h - r) / h) * lean) : 0;
    const y = baseY - h + r;
    rect(ctx, x + shift, y, w, 1, color);
    dot(ctx, x + shift, y, light);
    if (r === 0) rect(ctx, x + shift + 1, y, w - 2, 1, light);
    if (r === Math.floor(h * 0.35)) rect(ctx, x + shift + 1, y, w - 2, 2, band);
    if (r === h - 1) rect(ctx, x + shift, y, w, 1, "#1a100c");
  }
}

function paintPlant(ctx, x, baseY, scale = 1) {
  const w = 8 * scale;
  const h = 7 * scale;
  rect(ctx, x, baseY - h, w, h, P.pot);
  rect(ctx, x, baseY - h, w, 1, P.potLight);
  rect(ctx, x + w - 2, baseY - h + 1, 2, h - 1, P.potDark);
  rect(ctx, x - 1, baseY - h, w + 2, 2, P.potLight);
  rect(ctx, x - 1, baseY - h, w + 2, 1, "#d39773");
  const cx = x + Math.floor(w / 2);
  const top = baseY - h - 2;
  for (const [dx, dy, len, col] of [
    [-4, -3, 3, P.leafDark], [-1, -5, 4, P.leaf], [2, -4, 4, P.leafLight],
    [-2, -1, 4, P.leafLight], [3, -1, 5, P.leafDark], [0, -3, 2, P.leafLight],
  ]) {
    const sx = cx + dx;
    const sy = top + dy;
    pixelLine(ctx, sx, sy + 2, sx + (dx < 0 ? -len : len), sy - 1, col);
    dot(ctx, sx + (dx < 0 ? -len : len), sy - 2, dx < 0 ? P.leaf : P.leafLight);
  }
  pixelLine(ctx, cx, top + 2, cx - 5, top + 3, P.leafDark);
  pixelLine(ctx, cx, top + 3, cx - 6, top + 7, P.leaf);
  dot(ctx, cx - 6, top + 8, P.leafLight);
  dot(ctx, cx - 7, top + 9, P.leaf);
  dot(ctx, cx + 4, top - 3, P.leafLight);
  dot(ctx, cx - 3, top - 4, P.leaf);
}

function paintBookshelf(ctx) {
  // Shadow.
  pixelEllipse(ctx, 57, 198, 48, 4, "#382518");
  // Cabinet back and posts.
  rect(ctx, 16, 126, 86, 66, P.woodDark);
  rect(ctx, 20, 128, 78, 60, "#2b1a12");
  // Top board.
  rect(ctx, 12, 121, 92, 3, P.woodHi);
  rect(ctx, 12, 124, 92, 2, P.woodLight);
  rect(ctx, 12, 126, 92, 2, P.woodDark);
  // Side posts.
  for (const [px, hi] of [[14, true], [94, false]]) {
    rect(ctx, px, 126, 6, 63, P.wood);
    rect(ctx, px, 126, hi ? 1 : 2, 63, hi ? P.woodHi : P.woodDark);
    rect(ctx, px + 4, 127, 1, 61, P.woodDark);
    for (let y = 133; y < 188; y += 11) {
      rect(ctx, px + 1, y, 3, 1, P.woodLight);
      rect(ctx, px + 1, y + 2, 3, 1, P.woodDeep);
    }
  }
  // Shelves.
  for (const sy of [155, 183]) {
    rect(ctx, 20, sy, 78, 3, P.woodMid);
    rect(ctx, 20, sy, 78, 1, P.woodHi);
    rect(ctx, 20, sy + 3, 78, 1, P.woodDeep);
  }
  // Plinth and feet.
  rect(ctx, 10, 188, 96, 6, P.wood);
  rect(ctx, 10, 188, 96, 2, P.woodLight);
  rect(ctx, 10, 193, 96, 2, P.woodDeep);
  rect(ctx, 12, 195, 10, 4, P.woodDark);
  rect(ctx, 92, 195, 10, 4, P.woodDark);
  dot(ctx, 13, 196, P.woodLight);
  dot(ctx, 93, 196, P.woodLight);

  // Books on the upper shelf.
  const upper = [
    [24, 6, 18, P.bookRed, "#c45a4a", P.bookCream],
    [31, 5, 20, P.bookGreen, "#5a8a6a", P.bookGold],
    [37, 6, 16, P.bookGold, P.goldLight, P.rugRedDark],
    [44, 5, 19, P.bookBlue, "#6a8796", P.bookCream],
    [50, 7, 17, P.bookBrown, "#95694c", P.bookGold],
    [58, 5, 21, P.bookCream, "#fff1d6", P.bookRed],
    [64, 6, 15, P.bookRed, "#c45a4a", P.bookGold],
    [71, 6, 18, P.bookGreen, "#5a8a6a", P.bookCream],
  ];
  for (const [x, w, h, c, l, b] of upper) paintBook(ctx, x, 154, w, h, c, l, b);
  paintPlant(ctx, 82, 154, 1);

  // Books on the lower shelf.
  const lower = [
    [24, 6, 16, P.bookBlue, "#6a8796", P.bookCream],
    [31, 7, 19, P.bookBrown, "#95694c", P.bookRed],
    [39, 5, 17, P.bookCream, "#fff1d6", P.bookGreen],
    [45, 6, 20, P.bookRed, "#c45a4a", P.bookCream],
    [52, 5, 14, P.bookGreen, "#5a8a6a", P.bookGold],
    [58, 7, 18, P.bookGold, P.goldLight, P.rugGreen],
    [66, 5, 16, P.bookBlue, "#6a8796", P.bookGold],
  ];
  for (const [x, w, h, c, l, b] of lower) paintBook(ctx, x, 182, w, h, c, l, b);
  // A small stack of books lying flat.
  rect(ctx, 74, 176, 20, 3, P.bookRed);
  rect(ctx, 74, 176, 20, 1, "#c45a4a");
  rect(ctx, 76, 179, 18, 3, P.bookCream);
  rect(ctx, 76, 179, 18, 1, "#fff1d6");
  rect(ctx, 74, 182, 20, 1, P.woodDeep);
  dot(ctx, 92, 180, P.bookGreen);
  paintBook(ctx, 83, 182, 5, 16, P.bookGreen, "#5a8a6a", P.bookCream, 3);
}

function paintSofa(ctx) {
  pixelEllipse(ctx, 282, 197, 66, 5, "#3a2619");

  // Backrest.
  steppedFill(ctx, 235, 126, 95, 46, 5, P.sofaOutline);
  steppedFill(ctx, 238, 129, 89, 40, 3, P.sofa);
  rect(ctx, 249, 129, 66, 2, P.sofaLight);
  rect(ctx, 244, 131, 78, 2, P.sofaLight);
  rect(ctx, 240, 133, 85, 1, P.sofaLight);
  rect(ctx, 281, 133, 3, 35, P.sofaOutline);
  rect(ctx, 283, 134, 1, 34, P.sofaDark);
  rect(ctx, 239, 158, 87, 11, P.sofaDark);
  for (const bx of [254, 268, 297, 311]) {
    for (const by of [141, 154]) {
      rect(ctx, bx, by, 2, 2, P.sofaOutline);
      dot(ctx, bx, by, P.sofaLight);
      dot(ctx, bx - 2, by - 2, P.sofaDark);
      dot(ctx, bx + 3, by - 2, P.sofaDark);
    }
  }

  // Arms.
  for (const side of [0, 1]) {
    const ax = side === 0 ? 221 : 321;
    steppedFill(ctx, ax, 140, 22, 52, 4, P.sofaOutline);
    steppedFill(ctx, ax + 3, 143, 16, 46, 2, P.sofa);
    rect(ctx, ax + 7, 142, 8, 2, P.sofaLight);
    rect(ctx, ax + 5, 145, 12, 2, P.sofaLight);
    rect(ctx, ax + 8, 147, 6, 1, P.sofaHi);
    rect(ctx, ax + 6, 160, 10, 25, P.sofaDark);
    rect(ctx, ax + 7, 161, 8, 1, P.sofa);
    rect(ctx, ax + 7, 161, 1, 23, P.sofaLight);
    rect(ctx, ax + 14, 162, 1, 22, P.sofaOutline);
    dot(ctx, ax + 10, 170, P.sofaHi);
    dot(ctx, ax + 10, 178, P.sofaHi);
  }

  // Seat cushions.
  rect(ctx, 237, 160, 90, 28, P.sofaOutline);
  for (const side of [0, 1]) {
    const sx = side === 0 ? 240 : 284;
    steppedFill(ctx, sx, 162, 40, 25, 3, P.sofaOutline);
    steppedFill(ctx, sx + 2, 164, 36, 20, 2, P.sofaLight);
    rect(ctx, sx + 5, 164, 26, 2, P.sofaHi);
    rect(ctx, sx + 3, 166, 32, 1, P.sofaLight);
    rect(ctx, sx + 3, 180, 34, 3, P.sofa);
    rect(ctx, sx + 2, 183, 36, 2, P.sofa);
    rect(ctx, sx + 6, 185, 28, 1, P.sofaOutline);
    rect(ctx, sx + 2, 164, 1, 19, P.sofaLight);
    rect(ctx, sx + 33, 164, 3, 20, P.sofa);
    dot(ctx, sx + 12, 173, P.sofaDark);
    dot(ctx, sx + 27, 172, P.sofaDark);
    rect(ctx, sx + 4, 186, 32, 1, P.sofaHi);
  }
  rect(ctx, 281, 163, 3, 24, P.sofaOutline);
  rect(ctx, 282, 165, 1, 21, P.sofaLight);

  // Front rail and feet.
  rect(ctx, 237, 186, 90, 9, P.sofaDark);
  rect(ctx, 237, 186, 90, 2, P.sofa);
  rect(ctx, 237, 188, 90, 1, P.sofaHi);
  rect(ctx, 237, 192, 90, 2, P.sofaOutline);
  rect(ctx, 240, 195, 9, 7, P.woodDark);
  rect(ctx, 240, 195, 9, 1, P.woodLight);
  rect(ctx, 246, 195, 3, 7, P.woodDeep);
  rect(ctx, 316, 195, 9, 7, P.woodDark);
  rect(ctx, 316, 195, 9, 1, P.woodLight);
  rect(ctx, 322, 195, 3, 7, P.woodDeep);

  // Knitted throw blanket over the left arm.
  rect(ctx, 229, 130, 24, 4, P.blanket);
  rect(ctx, 233, 134, 21, 8, P.blanket);
  rect(ctx, 238, 142, 16, 3, P.blanket);
  rect(ctx, 225, 145, 21, 25, P.blanket);
  rect(ctx, 223, 168, 19, 18, P.blanket);
  rect(ctx, 223, 184, 17, 5, P.blanketShade);
  rect(ctx, 225, 145, 3, 23, "#f7eedb");
  rect(ctx, 240, 147, 4, 22, P.blanketShade);
  for (let y = 149; y < 184; y += 5) {
    dot(ctx, 231, y, P.blanketShade);
    dot(ctx, 235, y + 2, "#f5ecd8");
    dot(ctx, 239, y + 1, P.blanketShade);
  }
  rect(ctx, 224, 174, 17, 3, P.blanketRed);
  rect(ctx, 224, 174, 17, 1, "#b8564b");
  rect(ctx, 224, 181, 16, 2, P.blanketGreen);
  for (let x = 224; x < 240; x += 2) rect(ctx, x, 188, 1, 3, P.blanketShade);

  // Patterned cushion on the left seat.
  steppedFill(ctx, 254, 149, 25, 23, 4, "#7c2c25");
  steppedFill(ctx, 256, 151, 21, 19, 2, P.rugCream);
  for (let dy = -6; dy <= 6; dy += 1) {
    const hw = 5 - Math.abs(dy);
    if (hw >= 0) rect(ctx, 266 - hw, 161 + dy, hw * 2 + 1, 1, P.rugRed);
  }
  rect(ctx, 263, 152, 2, 2, P.rugGreen);
  dot(ctx, 269, 157, P.rugCream);
  rect(ctx, 266, 159, 2, 2, P.goldLight);
  dot(ctx, 258, 154, P.rugRed);
  dot(ctx, 274, 167, P.rugRed);
  dot(ctx, 258, 167, P.rugGreen);
  rect(ctx, 255, 171, 23, 1, P.blanketShade);

  // Cat curled up on the right seat.
  const catRng = mulberry32(0xca7);
  pixelEllipse(ctx, 304, 165, 13, 3, "#244235");
  pixelEllipse(ctx, 304, 161, 13, 6, P.cat);
  for (let i = 0; i < 5; i += 1) {
    const sx = 294 + i * 5;
    if (catRng() > 0.2) rect(ctx, sx, 157 + (i % 2), 2, 4, P.catStripe);
  }
  rect(ctx, 296, 163, 12, 3, P.catLight);
  dot(ctx, 300, 164, P.catCream);
  dot(ctx, 305, 164, P.catCream);
  dot(ctx, 311, 163, P.catCream);
  // Tail curled around the front.
  rect(ctx, 292, 164, 10, 3, P.cat);
  rect(ctx, 290, 162, 4, 4, P.catDark);
  rect(ctx, 300, 166, 8, 2, P.cat);
  dot(ctx, 307, 166, P.catCream);
  dot(ctx, 308, 165, P.catCream);
  // Head, ears, face.
  pixelEllipse(ctx, 316, 156, 6, 5, P.cat);
  rect(ctx, 312, 151, 3, 3, P.cat);
  rect(ctx, 318, 151, 3, 3, P.cat);
  dot(ctx, 313, 152, "#e8a98a");
  dot(ctx, 319, 152, "#e8a98a");
  rect(ctx, 314, 155, 2, 1, P.ink);
  rect(ctx, 319, 155, 2, 1, P.ink);
  rect(ctx, 316, 156, 3, 2, P.catCream);
  dot(ctx, 317, 157, "#b05d4e");
  rect(ctx, 315, 158, 3, 2, P.catCream);
  rect(ctx, 321, 157, 2, 3, P.catLight);
  dot(ctx, 322, 159, "#f8dcc3");
  rect(ctx, 311, 155, 1, 4, P.catLight);
  dot(ctx, 316, 153, P.catStripe);
  dot(ctx, 318, 154, P.catStripe);
}

function paintSideTable(ctx) {
  pixelEllipse(ctx, 366, 208, 20, 3, "#3a2619");
  // Base and pedestal.
  rect(ctx, 354, 204, 24, 4, P.wood);
  rect(ctx, 354, 204, 24, 1, P.woodLight);
  rect(ctx, 352, 207, 8, 2, P.woodDark);
  rect(ctx, 372, 207, 8, 2, P.woodDark);
  rect(ctx, 363, 181, 6, 24, P.wood);
  rect(ctx, 363, 181, 1, 24, P.woodLight);
  rect(ctx, 368, 181, 1, 24, P.woodDark);
  rect(ctx, 361, 190, 10, 2, P.woodDark);
  dot(ctx, 364, 190, P.woodHi);
  // Top.
  rect(ctx, 351, 173, 30, 3, P.woodHi);
  rect(ctx, 348, 176, 36, 4, P.woodMid);
  rect(ctx, 348, 176, 36, 1, P.woodLight);
  rect(ctx, 350, 180, 32, 2, P.woodDark);
  rect(ctx, 353, 182, 26, 1, P.woodDeep);
  dot(ctx, 351, 174, "#bd855a");
  dot(ctx, 357, 175, "#bd855a");

  // Candlestick (flame is dynamic).
  rect(ctx, 351, 171, 11, 2, P.brass);
  rect(ctx, 352, 169, 9, 2, P.brassDark);
  rect(ctx, 355, 164, 3, 5, P.brass);
  rect(ctx, 355, 164, 1, 5, P.brassLight);
  rect(ctx, 353, 163, 7, 2, P.brass);
  rect(ctx, 354, 157, 5, 6, "#efe2c4");
  rect(ctx, 354, 157, 1, 6, "#fff9e9");
  rect(ctx, 358, 158, 1, 5, "#cbb995");
  dot(ctx, 356, 156, P.ink);
  // Wax drip.
  rect(ctx, 354, 159, 1, 3, "#fff5df");
  rect(ctx, 357, 159, 1, 2, "#fff5df");

  // Mug with handle.
  rect(ctx, 368, 163, 11, 11, P.rugCream);
  rect(ctx, 368, 163, 11, 1, "#fff4dc");
  rect(ctx, 368, 173, 11, 1, P.rugCreamDark);
  rect(ctx, 377, 163, 2, 11, P.rugCreamDark);
  rect(ctx, 370, 166, 5, 3, P.rugRed);
  dot(ctx, 371, 167, P.goldLight);
  rect(ctx, 369, 164, 8, 1, "#5c3724");
  rect(ctx, 379, 166, 3, 2, P.rugCream);
  rect(ctx, 381, 166, 1, 5, P.rugCream);
  rect(ctx, 379, 171, 3, 2, P.rugCream);
  dot(ctx, 380, 172, P.rugCreamDark);
  // Little book under the mug.
  rect(ctx, 367, 175, 15, 2, P.bookGreen);
  rect(ctx, 367, 175, 15, 1, "#5a8a6a");
  dot(ctx, 368, 176, P.bookCream);
}

function paintFloorLamp(ctx) {
  // Light pool on the wall and floor.
  pixelEllipse(ctx, 462, 220, 25, 7, "rgba(255, 205, 120, 0.09)");
  pixelEllipse(ctx, 462, 219, 16, 4, "rgba(255, 210, 130, 0.12)");

  // Base and pole.
  rect(ctx, 452, 205, 20, 4, P.iron);
  rect(ctx, 452, 205, 20, 1, P.ironLight);
  rect(ctx, 455, 209, 14, 2, P.brassDark);
  rect(ctx, 460, 93, 4, 112, P.brassDark);
  rect(ctx, 460, 93, 1, 112, P.brass);
  rect(ctx, 463, 93, 1, 112, "#4e3a1d");
  rect(ctx, 459, 146, 6, 3, P.brass);
  rect(ctx, 459, 146, 6, 1, P.brassLight);
  rect(ctx, 457, 98, 10, 3, P.brass);
  rect(ctx, 457, 98, 10, 1, P.brassLight);

  // Shade.
  for (let r = 0; r < 27; r += 1) {
    const half = 10 + Math.round((r / 26) * 8);
    const y = 63 + r;
    rect(ctx, 462 - half, y, half * 2, 1, P.lampShade);
    rect(ctx, 462 - half, y, Math.max(2, Math.round(half * 0.9)), 1, P.lampShadeLight);
    rect(ctx, 462 + half - Math.max(2, Math.round(half * 0.42)), y, Math.max(2, Math.round(half * 0.42)), 1, P.lampShadeShade);
    if (r % 5 === 2) dot(ctx, 462 - half + 2, y, "#fff7dc");
  }
  rect(ctx, 452, 62, 20, 2, P.brassDark);
  rect(ctx, 453, 62, 18, 1, P.brass);
  rect(ctx, 443, 90, 38, 2, P.lampShadeShade);
  rect(ctx, 442, 92, 40, 1, P.goldDark);
  for (let x = 446; x < 480; x += 4) dot(ctx, x, 93, P.goldLight);
  // Warm strip below the shade.
  for (let r = 0; r < 9; r += 1) {
    if (r % 2 === 0) rect(ctx, 452 - Math.floor(r * 0.7), 94 + r, 20 + Math.floor(r * 1.4), 1, "rgba(255, 211, 122, 0.16)");
  }
}

function paintCornerShadows(ctx) {
  for (let y = 182; y < H; y += 1) {
    const width = Math.max(0, Math.floor(10 - (y - 182) / 12));
    for (let x = 0; x < width; x += 1) {
      if ((x + y) % 2 === 0) dot(ctx, x, y, "rgba(10,7,5,0.38)");
    }
    for (let x = W - Math.max(0, width - 2); x < W; x += 1) {
      if ((x + y) % 2 === 0) dot(ctx, x, y, "rgba(10,7,5,0.3)");
    }
  }
}

// ---------------------------------------------------------------------------
// Dynamic pieces
// ---------------------------------------------------------------------------

function makeWindowFlakes() {
  const rng = mulberry32(0xf1a4);
  const flakes = [];
  WINDOWS.forEach((win) => {
    win.panes.forEach((pane, paneIndex) => {
      for (let i = 0; i < 2; i += 1) {
        flakes.push({
          pane,
          x0: rng() * pane[2],
          y0: rng() * pane[3],
          speed: 7 + rng() * 9,
          drift: (rng() - 0.5) * 5,
          sway: 0.4 + rng() * 0.7,
          phase: rng() * Math.PI * 2,
          size: (paneIndex + i) % 5 === 0 ? 2 : 1,
        });
      }
    });
  });
  return flakes;
}

function wrap(value, max) {
  const result = value % max;
  return result < 0 ? result + max : result;
}

function drawWindowSnow(ctx, time, flakes) {
  for (const flake of flakes) {
    const [px, py, pw, ph] = flake.pane;
    const x = px + Math.floor(wrap(flake.x0 + time * flake.drift + Math.sin(time * flake.sway + flake.phase) * 2, pw));
    const y = py + Math.floor(wrap(flake.y0 + time * flake.speed, ph));
    ctx.globalAlpha = flake.size === 2 ? 0.85 : 0.95;
    rect(ctx, x, y, flake.size, flake.size, "#f7f3e8");
  }
  ctx.globalAlpha = 1;
}

function drawFlameTongue(ctx, cx, baseY, height, half, color, time, phase, sway) {
  for (let r = 0; r < height; r += 1) {
    const t = r / Math.max(1, height - 1);
    const hw = Math.max(0, Math.round(half * Math.pow(1 - t, 0.72)));
    const x = Math.round(cx + Math.sin(time * 3.1 + phase + t * 2.5) * sway * t + Math.sin(time * 5.2 + phase * 1.7 + r * 0.25) * (sway * 0.4) * t);
    if (hw <= 0) dot(ctx, x, baseY - r, color);
    else rect(ctx, x - hw, baseY - r, hw * 2 + 1, 1, color);
  }
}

function drawFire(ctx, time) {
  const flick = 0.86 + 0.1 * Math.sin(time * 7.3) + 0.04 * Math.sin(time * 12.9 + 1.3);

  // Warm glow on the masonry, mantel and hearth.
  for (let ring = 1; ring <= 3; ring += 1) {
    const alpha = (0.05 - ring * 0.01) * flick;
    ctx.fillStyle = `rgba(255, 165, 82, ${alpha})`;
    const grow = ring * 7;
    ctx.fillRect(116 - grow, 126 - grow, 96 + grow * 2, 62 + grow * 2);
  }
  // Firelight pool on the floor and rug.
  for (let band = 0; band < 6; band += 1) {
    const top = 196 + band * 5;
    const half = 52 + band * 10;
    const alpha = (0.11 - band * 0.015) * flick;
    ctx.fillStyle = `rgba(255, 166, 78, ${alpha})`;
    ctx.fillRect(164 - half, top, half * 2, 5);
  }

  const tongues = [
    [-22, 28, 15, 7, 0.3], [-14, 36, 19, 8, 1.4], [-6, 42, 22, 9, 2.6],
    [3, 46, 23, 10, 3.8], [11, 38, 20, 8, 5.0], [20, 30, 16, 7, 6.1],
  ];
  const baseY = 180;
  // Back layer.
  for (const [offset, baseH, half, , phase] of tongues) {
    const h = Math.round(baseH * (0.86 + 0.12 * Math.sin(time * 4.7 + phase) + 0.05 * Math.sin(time * 8.1 + phase * 1.8)));
    drawFlameTongue(ctx, 164 + offset, baseY, h, half, P.fireRed, time, phase, 2.4);
  }
  // Middle layer.
  for (const [offset, baseH, half, , phase] of tongues) {
    const h = Math.round(baseH * 0.82 * (0.85 + 0.14 * Math.sin(time * 5.4 + phase + 0.8) + 0.05 * Math.sin(time * 9.0 + phase)));
    drawFlameTongue(ctx, 164 + offset, baseY - 1, h, Math.round(half * 0.68), P.fireOrange, time, phase + 0.5, 2.0);
  }
  // Hot core.
  for (const [offset, baseH, half, , phase] of tongues.slice(1, 5)) {
    const h = Math.round(baseH * 0.56 * (0.86 + 0.14 * Math.sin(time * 6.2 + phase + 1.5)));
    drawFlameTongue(ctx, 164 + offset, baseY - 2, h, Math.round(half * 0.4), P.fireYellow, time, phase + 1.0, 1.4);
  }
  // Brightest heart.
  for (let r = 0; r < 13; r += 1) {
    const w = Math.max(1, Math.round(5 * Math.pow(1 - r / 13, 0.8)));
    const wob = Math.round(Math.sin(time * 5 + r * 0.4) * 0.8);
    if (r < 10) rect(ctx, 163 - w + wob, 178 - r, w * 2 + 1, 1, r < 5 ? P.fireWhite : P.fireAmber);
  }

  // Rising embers.
  for (let i = 0; i < 11; i += 1) {
    const p = (time * (0.35 + (i % 3) * 0.08) + i * 0.137) % 1;
    const ex = Math.round(164 + Math.sin(i * 2.7 + time * 1.8) * (7 + p * 10) + (i - 5) * 1.3);
    const ey = Math.round(173 - p * 36);
    ctx.globalAlpha = (1 - p) * 0.9;
    rect(ctx, ex, ey, i % 4 === 0 ? 2 : 1, i % 4 === 0 ? 2 : 1, i % 3 === 0 ? P.fireYellow : P.fireOrange);
  }
  ctx.globalAlpha = 1;

  // Embers glowing at the base.
  for (let x = 143; x <= 186; x += 1) {
    const t = Math.sin(time * 6 + x * 0.9) + Math.sin(time * 3.1 + x * 0.31);
    if (t > 0.7) dot(ctx, x, 181 - (x % 2), P.fireYellow);
    else if (t > 0.1) dot(ctx, x, 182, P.fireOrange);
    else if (t > -0.6 && (x + Math.floor(time * 2)) % 3 === 0) dot(ctx, x, 182, P.fireRed);
  }
}

function drawCandleFlame(ctx, x, baseY, time, phase) {
  const bend = Math.round(Math.sin(time * 5.3 + phase) * 0.8);
  rect(ctx, x - 1, baseY - 1, 3, 2, P.fireRed);
  rect(ctx, x - 1, baseY - 3, 2, 2, P.fireOrange);
  dot(ctx, x - 1 + bend, baseY - 4, P.fireAmber);
  dot(ctx, x + bend, baseY - 2, P.fireYellow);
  dot(ctx, x + bend, baseY - 4, P.fireWhite);
  ctx.globalAlpha = 0.55 + 0.2 * Math.sin(time * 6.1 + phase);
  dot(ctx, x + bend, baseY - 6, P.fireOrange);
  ctx.globalAlpha = 1;
}

function drawCandleGlow(ctx, cx, cy, time, phase, size = 1) {
  const pulse = 0.5 + 0.5 * Math.sin(time * 5.8 + phase);
  for (let ring = 1; ring <= 3; ring += 1) {
    const alpha = (0.045 + 0.025 * pulse) * (1 - (ring - 1) * 0.25);
    ctx.fillStyle = `rgba(255, 190, 92, ${alpha})`;
    const grow = ring * 5 * size;
    ctx.fillRect(cx - 3 - grow, cy - 3 - grow, 6 + grow * 2, 6 + grow * 2);
  }
}

function drawMugSteam(ctx, time) {
  for (let i = 0; i < 5; i += 1) {
    const p = (time * 0.24 + i / 5) % 1;
    const x = Math.round(374 + Math.sin(p * 5.5 + i * 1.2) * 2.4);
    const y = Math.round(159 - p * 18);
    ctx.globalAlpha = (1 - p) * 0.4;
    rect(ctx, x, y, p < 0.5 ? 2 : 1, 2, "#e7e6dc");
  }
  ctx.globalAlpha = 1;
}

function drawGarlandLights(ctx, time, bulbs) {
  for (const bulb of bulbs) {
    const palette = LIGHT_PALETTE[bulb.index % LIGHT_PALETTE.length];
    const brightness = 0.5 + 0.5 * Math.sin(time * (1.7 + (bulb.index % 3) * 0.3) + bulb.index * 1.27);
    const glowAlpha = 0.05 + brightness * 0.11;
    ctx.fillStyle = `rgba(${palette.glow}, ${glowAlpha})`;
    ctx.fillRect(bulb.x - 4, bulb.y - 2, 8, 7);
    ctx.fillStyle = `rgba(${palette.glow}, ${glowAlpha * 0.55})`;
    ctx.fillRect(bulb.x - 6, bulb.y - 4, 12, 11);
    rect(ctx, bulb.x - 1, bulb.y, 2, 2, brightness < 0.43 ? palette.off : palette.on);
    if (brightness > 0.68) dot(ctx, bulb.x - 1, bulb.y, "#fff6d5");
  }
  ctx.globalAlpha = 1;
}

function drawLampGlow(ctx, time) {
  const pulse = 0.5 + 0.5 * Math.sin(time * 1.3 + 0.6);
  for (let ring = 1; ring <= 2; ring += 1) {
    ctx.fillStyle = `rgba(255, 205, 120, ${(0.028 + 0.012 * pulse) * (1 - (ring - 1) * 0.3)})`;
    const grow = ring * 7;
    ctx.fillRect(462 - 18 - grow, 76 - grow, 36 + grow * 2, 34 + grow * 2);
  }
  ctx.globalAlpha = 1;
}

// ---------------------------------------------------------------------------

export function createCabinScene(
  document,
  {
    reducedMotion = false,
    onViewChange = () => {},
    onNearGiftsChange = () => {},
    getSelectedGift = () => null,
    getOpenedGifts = () => [],
    getOpeningGift = () => null,
  } = {},
) {
  const backdrop = document.createElement("canvas");
  backdrop.width = W;
  backdrop.height = H;
  const bctx = backdrop.getContext("2d", { alpha: false });
  if (!bctx) throw new Error("This browser cannot draw the cabin scene.");
  bctx.imageSmoothingEnabled = false;

  // The world is composed here, then the camera crops it onto the main canvas.
  const frame = document.createElement("canvas");
  frame.width = W;
  frame.height = H;
  const fctx = frame.getContext("2d", { alpha: false });
  if (!fctx) throw new Error("This browser cannot draw the cabin scene.");
  fctx.imageSmoothingEnabled = false;

  // The tree never changes shape, so draw it once and reuse the layer.
  const treeLayer = document.createElement("canvas");
  treeLayer.width = TREE_LAYER.w;
  treeLayer.height = TREE_LAYER.h;
  const tctx = treeLayer.getContext("2d");
  if (!tctx) throw new Error("This browser cannot draw the cabin scene.");
  tctx.imageSmoothingEnabled = false;
  tctx.setTransform(1, 0, 0, 1, -TREE_LAYER.x, -TREE_LAYER.y);
  paintTree(tctx);

  const explorer = createCabinExplorer({
    reducedMotion,
    onViewChange,
    onNearGiftsChange,
  });
  let lastTime = 0;

  const flakes = makeWindowFlakes();
  const bulbs = lightsOnGarland();

  paintCeiling(bctx);
  paintWall(bctx);
  paintFloor(bctx);
  paintBaseboard(bctx);
  for (const win of WINDOWS) paintWindow(bctx, win);
  paintWallPicture(bctx);
  paintCeilingGarland(bctx);
  paintFireplace(bctx);
  paintMainRug(bctx);
  paintTreeRug(bctx);
  paintBookshelf(bctx);
  paintSofa(bctx);
  paintSideTable(bctx);
  paintFloorLamp(bctx);
  paintCornerShadows(bctx);

  return {
    animated: !reducedMotion,
    explorer,
    draw(ctx, time = 0) {
      if (!reducedMotion) {
        explorer.update(time - lastTime);
      }
      lastTime = time;

      fctx.imageSmoothingEnabled = false;
      fctx.globalAlpha = 1;
      fctx.drawImage(backdrop, 0, 0);
      drawWindowSnow(fctx, time, flakes);
      drawLampGlow(fctx, time);
      drawFire(fctx, time);
      drawCandleGlow(fctx, 124, 78, time, 0.3, 0.8);
      drawCandleFlame(fctx, 124, 77, time, 0.3);
      drawCandleGlow(fctx, 356, 154, time, 2.1, 1);
      drawCandleFlame(fctx, 356, 154, time, 2.1);
      drawMugSteam(fctx, time);
      drawGarlandLights(fctx, time, bulbs);

      // Draw the tree, visitor and gifts from back to front, using each
      // piece's ground line. A visitor behind the tree is covered by it, and
      // a visitor in front of a gift covers that gift.
      const visitor = explorer.getState();
      const selectedGift = getSelectedGift();
      const openedGifts = getOpenedGifts();
      const openingGift = getOpeningGift();
      const layers = [
        {
          baseY: TREE.baseY,
          draw() {
            fctx.drawImage(treeLayer, TREE_LAYER.x, TREE_LAYER.y);
            drawTreeLights(fctx, time);
          },
        },
        { baseY: visitor.y, draw: () => explorer.draw(fctx, time) },
        ...GIFTS.map((gift) => ({
          baseY: gift.baseY,
          draw: () =>
            drawGift(fctx, gift, {
              time,
              selected: selectedGift === gift.id,
              opened: openedGifts.includes(gift.id),
              opening: openingGift && openingGift.id === gift.id ? openingGift.progress : 0,
            }),
        })),
      ];
      layers.sort((a, b) => a.baseY - b.baseY);
      for (const layer of layers) layer.draw();

      const camera = explorer.getCamera();
      ctx.imageSmoothingEnabled = false;
      ctx.globalAlpha = 1;
      ctx.drawImage(frame, camera.sx, camera.sy, camera.sw, camera.sh, 0, 0, W, H);
    },
  };
}
