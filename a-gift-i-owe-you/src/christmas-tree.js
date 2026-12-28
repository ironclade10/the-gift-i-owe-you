/**
 * Pixel-art Christmas tree and the three gifts beneath it.
 * All coordinates are world pixels on the 480 x 270 cabin canvas.
 */

const CX = 416;

/** Region of the pre-drawn tree layer, in world pixels. */
export const TREE_LAYER = Object.freeze({ x: 380, y: 136, w: 72, h: 116 });

/** Where the tree stands. baseY is its ground line, used for draw order. */
export const TREE = Object.freeze({ x: CX, baseY: 248 });

/** The visitor cannot walk through this box. */
export const TREE_FOOTPRINT = Object.freeze({ minX: 387, maxX: 445, maxY: 248 });

/** The visitor can choose a gift while standing in this area. */
export const TREE_NEAR = Object.freeze({ minX: 374, maxX: 456, maxY: 260 });

/** Exactly three gifts. Ids match the entries kept in state.openedGifts. */
export const GIFTS = Object.freeze([
  Object.freeze({ id: "gift-1", name: "Red gift", style: "red", x: 395, baseY: 251, w: 13, h: 10 }),
  Object.freeze({ id: "gift-2", name: "Cream gift", style: "cream", x: 417, baseY: 254, w: 15, h: 12 }),
  Object.freeze({ id: "gift-3", name: "Green gift", style: "green", x: 438, baseY: 251, w: 12, h: 11 }),
]);

/** How long the gift-opening animation runs, in milliseconds. */
export const GIFT_OPEN_MS = 1500;

export function isNearGifts(x, y) {
  return (
    x >= TREE_NEAR.minX &&
    x <= TREE_NEAR.maxX &&
    y >= TREE_FOOTPRINT.maxY &&
    y <= TREE_NEAR.maxY
  );
}

/** Returns the gift under a world point, or null. The pick area is generous. */
export function hitGift(x, y) {
  let best = null;
  let bestDistance = Infinity;
  for (const gift of GIFTS) {
    const left = Math.round(gift.x - gift.w / 2);
    const top = gift.baseY - gift.h;
    if (x < left - 4 || x >= left + gift.w + 4) continue;
    if (y < top - 7 || y >= gift.baseY + 3) continue;
    const distance = Math.abs(x - (left + gift.w / 2));
    if (distance < bestDistance) {
      best = gift;
      bestDistance = distance;
    }
  }
  return best;
}

// ---------------------------------------------------------------------------
// Palette
// ---------------------------------------------------------------------------

const T = {
  deep: "#11241c",
  dark: "#193827",
  mid: "#245138",
  light: "#33704d",
  hi: "#4f9067",
  trunk: "#3a2418",
  trunkHi: "#5a3a25",
  trunkDark: "#24150e",
  gold: "#ffd76a",
  goldHi: "#fff3c4",
  goldMid: "#f0a93c",
  cap: "#d8b05c",
};

const BAUBLE_COLORS = {
  red: { main: "#b8433a", hi: "#e0705c", dark: "#7c2c25" },
  gold: { main: "#d9a94e", hi: "#f6dc9a", dark: "#96692c" },
  cream: { main: "#e6d8ba", hi: "#fbf3df", dark: "#b09a72" },
  blue: { main: "#5d8b99", hi: "#8fc0c8", dark: "#33525c" },
};

const BULB_PALETTE = [
  { on: "#ffd36b", off: "#6b5128", glow: "255, 208, 110" },
  { on: "#ee6a57", off: "#5c2a24", glow: "236, 96, 78" },
  { on: "#fff0ba", off: "#6b6249", glow: "255, 239, 186" },
  { on: "#8bd18c", off: "#2f4f34", glow: "125, 208, 130" },
];

const GIFT_STYLES = {
  red: {
    paper: "#a43d34", hi: "#c85a4b", dark: "#7a2b25", deep: "#5c1f1b",
    ribbon: "#e8c987", ribbonHi: "#f8e6b8", ribbonDark: "#b98b43",
    dots: [[2, 5], [4, 8], [10, 6]],
  },
  cream: {
    paper: "#ddcbab", hi: "#f3e7ca", dark: "#b39d75", deep: "#8c7853",
    ribbon: "#9e3b32", ribbonHi: "#c85f50", ribbonDark: "#722922",
    dots: [[2, 6], [4, 9], [11, 6], [12, 10]],
  },
  green: {
    paper: "#2f5a3e", hi: "#437a55", dark: "#1f3c2b", deep: "#152a1e",
    ribbon: "#e0a84b", ribbonHi: "#f5d792", ribbonDark: "#a9782f",
    dots: [[2, 5], [3, 8], [9, 6], [10, 8]],
  },
};

// ---------------------------------------------------------------------------
// Small pixel helpers
// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------
// Tree art
// ---------------------------------------------------------------------------

// Branch tiers from bottom to top. Each tier lists its fairy lights as
// [distance down the tier, side (-1 left .. 1 right), palette index].
const TIERS = [
  {
    top: 208, bottom: 240, topHalf: 10, bottomHalf: 29,
    bulbs: [[0.5, 0.38, 3], [0.58, -0.45, 1], [0.66, 0.05, 2], [0.72, 0.56, 0], [0.84, -0.72, 1], [0.9, -0.22, 3], [0.95, 0.32, 2]],
  },
  {
    top: 188, bottom: 220, topHalf: 8, bottomHalf: 24,
    bulbs: [[0.52, -0.58, 0], [0.6, 0.0, 3], [0.68, 0.5, 1], [0.84, -0.68, 2], [0.92, 0.2, 0], [0.96, 0.62, 3]],
  },
  {
    top: 170, bottom: 199, topHalf: 6, bottomHalf: 18,
    bulbs: [[0.55, -0.55, 1], [0.64, 0.1, 0], [0.74, 0.62, 3], [0.92, -0.45, 2]],
  },
  {
    top: 154, bottom: 180, topHalf: 3, bottomHalf: 12,
    bulbs: [[0.55, -0.5, 0], [0.66, 0.55, 1], [0.92, 0.0, 2]],
  },
];

const STAR_PATTERN = [
  ".....#.....",
  "....###....",
  "....###....",
  "###########",
  ".#########.",
  "..#######..",
  "..#######..",
  ".###...###.",
  ".##.....##.",
];

const ORNAMENTS = [
  { x: 419, y: 172, big: false, color: "gold" },
  { x: 406, y: 190, big: true, color: "red" },
  { x: 425, y: 194, big: false, color: "cream" },
  { x: 403, y: 205, big: false, color: "gold" },
  { x: 414, y: 211, big: true, color: "blue" },
  { x: 428, y: 207, big: false, color: "red" },
  { x: 396, y: 229, big: true, color: "red" },
  { x: 412, y: 226, big: false, color: "gold" },
  { x: 434, y: 232, big: true, color: "cream" },
];

const TREE_SPARKLES = [
  [408, 144, 0.4],
  [425, 147, 2.0],
];

function tierHalf(tier, y) {
  const t = Math.min(1, Math.max(0, (y - tier.top) / (tier.bottom - tier.top)));
  return Math.round(tier.topHalf + (tier.bottomHalf - tier.topHalf) * t);
}

const TREE_BULBS = Object.freeze(
  TIERS.flatMap((tier, tierIndex) =>
    tier.bulbs.map(([t, side, color], index) => {
      const y = Math.round(tier.top + (tier.bottom - tier.top) * t);
      return Object.freeze({
        x: CX + Math.round(side * tierHalf(tier, y)),
        y,
        color,
        phase: tierIndex * 1.9 + index * 0.9,
        speed: 1.5 + ((tierIndex + index) % 3) * 0.4,
      });
    }),
  ),
);

function paintShadow(ctx) {
  pixelEllipse(ctx, CX, 248, 28, 4, "rgba(14, 9, 6, 0.32)");
  pixelEllipse(ctx, CX, 248, 18, 2, "rgba(14, 9, 6, 0.3)");
}

function paintTrunk(ctx) {
  rect(ctx, CX - 5, 236, 11, 12, T.trunk);
  rect(ctx, CX - 5, 236, 2, 12, T.trunkHi);
  rect(ctx, CX + 3, 236, 3, 12, T.trunkDark);
  rect(ctx, CX - 7, 244, 15, 4, T.trunk);
  rect(ctx, CX - 7, 244, 2, 4, T.trunkHi);
  rect(ctx, CX + 5, 244, 3, 4, T.trunkDark);
  dot(ctx, CX - 3, 239, T.trunkDark);
  dot(ctx, CX + 1, 241, T.trunkDark);
}

function paintTier(ctx, tier, rng) {
  const { top, bottom, topHalf, bottomHalf } = tier;
  const rows = bottom - top + 1;
  for (let r = 0; r < rows; r += 1) {
    const t = r / (rows - 1);
    const half = Math.round(topHalf + (bottomHalf - topHalf) * t);
    const y = top + r;
    const width = half * 2 + 1;
    const lowRow = r >= rows - 2;
    rect(ctx, CX - half, y, width, 1, lowRow ? T.dark : T.mid);
    const lightW = Math.max(1, Math.round(width * (lowRow ? 0.3 : 0.36)));
    rect(ctx, CX - half, y, lightW, 1, lowRow ? T.mid : T.light);
    const hiW = Math.max(1, Math.round(width * 0.12));
    rect(ctx, CX - half, y, hiW, 1, lowRow ? T.light : T.hi);
    const shadeW = Math.max(1, Math.round(width * (lowRow ? 0.5 : 0.4)));
    rect(ctx, CX + half - shadeW + 1, y, shadeW, 1, lowRow ? T.deep : T.dark);
  }
  // Branch-tip notches along the bottom edge.
  for (let dx = -bottomHalf + 2; dx <= bottomHalf - 2; dx += 5) {
    ctx.clearRect(CX + dx, bottom, 1, 1);
    if (dx + 2 <= bottomHalf - 2) ctx.clearRect(CX + dx + 2, bottom - 1, 1, 1);
  }
  // Needle dabs for texture.
  const dabs = Math.round((bottomHalf + topHalf) / 3);
  for (let i = 0; i < dabs; i += 1) {
    const t = 0.25 + rng() * 0.6;
    const y = Math.round(top + (bottom - top) * t);
    const half = tierHalf(tier, y);
    const dx = Math.round((rng() * 2 - 1) * half * 0.72);
    const color = rng() > 0.45 ? T.hi : T.dark;
    rect(ctx, CX + dx, y, rng() > 0.6 ? 2 : 1, 1, color);
  }
}

function paintBauble(ctx, ornament) {
  const { x, y, big } = ornament;
  const c = BAUBLE_COLORS[ornament.color];
  if (big) {
    dot(ctx, x, y - 3, T.cap);
    rect(ctx, x - 1, y - 2, 3, 1, c.main);
    rect(ctx, x - 2, y - 1, 5, 1, c.main);
    rect(ctx, x - 2, y, 5, 1, c.main);
    rect(ctx, x - 2, y + 1, 5, 1, c.main);
    rect(ctx, x - 1, y + 2, 3, 1, c.dark);
    dot(ctx, x - 2, y + 1, c.dark);
    dot(ctx, x + 2, y - 1, c.dark);
    dot(ctx, x + 2, y + 1, c.dark);
    dot(ctx, x - 2, y - 1, c.hi);
    dot(ctx, x - 2, y, c.hi);
    dot(ctx, x - 1, y - 2, c.hi);
  } else {
    dot(ctx, x, y - 2, T.cap);
    rect(ctx, x - 1, y - 1, 3, 2, c.main);
    dot(ctx, x + 1, y, c.dark);
    dot(ctx, x, y + 1, c.dark);
    dot(ctx, x - 1, y - 1, c.hi);
  }
}

function paintStar(ctx) {
  STAR_PATTERN.forEach((row, ry) => {
    for (let rx = 0; rx < row.length; rx += 1) {
      if (row[rx] !== "#") continue;
      const dx = rx - 5;
      let color = T.gold;
      if (ry >= 7) color = T.goldMid;
      else if (ry === 3 && Math.abs(dx) >= 4) color = T.goldMid;
      else if (ry >= 4 && ry <= 6 && Math.abs(dx) <= 1) color = T.goldHi;
      rect(ctx, CX - 5 + rx, 145 + ry, 1, 1, color);
    }
  });
  dot(ctx, CX, 146, "#fffbe6");
  dot(ctx, CX, 150, "#fffbe6");
}

function paintSkirt(ctx) {
  rect(ctx, CX - 11, 242, 23, 1, "#7c2c25");
  rect(ctx, CX - 15, 243, 31, 1, "#9e3b32");
  rect(ctx, CX - 18, 244, 37, 1, "#b85043");
  rect(ctx, CX - 20, 245, 41, 1, "#9e3b32");
  rect(ctx, CX - 20, 246, 41, 1, "#8e3b32");
  rect(ctx, CX - 20, 247, 41, 1, "#63231f");
  for (const dx of [-12, -3, 7, 15]) rect(ctx, CX + dx, 244, 2, 3, "#c45a4c");
  // Cream trim along the hem.
  for (let dx = -19; dx <= 19; dx += 4) rect(ctx, CX + dx, 246, 2, 1, "#e6d8ba");
  rect(ctx, CX - 21, 248, 43, 1, "rgba(12, 8, 5, 0.35)");
}

/**
 * Paints the still parts of the tree onto a layer canvas.
 * The layer shares world coordinates, so the caller offsets the transform
 * by (-TREE_LAYER.x, -TREE_LAYER.y) before calling.
 */
export function paintTree(ctx) {
  const rng = mulberry32(0x7ee5);
  paintShadow(ctx);
  paintTrunk(ctx);
  for (const tier of TIERS) paintTier(ctx, tier, rng);
  paintSkirt(ctx);
  for (const ornament of ORNAMENTS) paintBauble(ctx, ornament);
  paintStar(ctx);
}

/** Draws the twinkling star halo and the fairy lights over the tree layer. */
export function drawTreeLights(ctx, time = 0) {
  const pulse = 0.5 + 0.5 * Math.sin(time * 1.8 + 0.4);
  ctx.fillStyle = `rgba(255, 214, 120, ${0.045 + 0.03 * pulse})`;
  ctx.fillRect(CX - 13, 138, 26, 23);
  ctx.fillStyle = `rgba(255, 228, 150, ${0.06 + 0.04 * pulse})`;
  ctx.fillRect(CX - 8, 143, 16, 14);

  for (const [sx, sy, phase] of TREE_SPARKLES) {
    if (Math.sin(time * 2.3 + phase) > 0.1) {
      rect(ctx, sx - 1, sy, 3, 1, T.goldHi);
      rect(ctx, sx, sy - 1, 1, 3, T.goldHi);
      dot(ctx, sx, sy, "#fffbe6");
    }
  }

  for (const bulb of TREE_BULBS) {
    const palette = BULB_PALETTE[bulb.color % BULB_PALETTE.length];
    const brightness = 0.55 + 0.45 * Math.sin(time * bulb.speed + bulb.phase);
    const glowAlpha = 0.05 + Math.max(0, brightness) * 0.12;
    ctx.fillStyle = `rgba(${palette.glow}, ${glowAlpha})`;
    ctx.fillRect(bulb.x - 4, bulb.y - 2, 8, 7);
    ctx.fillStyle = `rgba(${palette.glow}, ${glowAlpha * 0.5})`;
    ctx.fillRect(bulb.x - 6, bulb.y - 4, 12, 11);
    rect(ctx, bulb.x - 1, bulb.y, 2, 2, brightness > 0.42 ? palette.on : palette.off);
    if (brightness > 0.75) dot(ctx, bulb.x - 1, bulb.y, "#fff6d5");
  }
  ctx.globalAlpha = 1;
}

// ---------------------------------------------------------------------------
// Gifts
// ---------------------------------------------------------------------------

const BOW_PATTERN = ["##.....##", "###...###", ".###.###.", "....#...."];

function drawGiftHighlight(ctx, gift, left, top, time) {
  const ringX = left - 3;
  const ringY = top - 6;
  const ringW = gift.w + 6;
  const ringH = gift.h + 9;
  for (let i = 0; i < ringW; i += 2) {
    dot(ctx, ringX + i, ringY, T.goldHi);
    dot(ctx, ringX + i, ringY + ringH - 1, T.goldHi);
  }
  for (let i = 0; i < ringH; i += 2) {
    dot(ctx, ringX, ringY + i, T.goldHi);
    dot(ctx, ringX + ringW - 1, ringY + i, T.goldHi);
  }
  rect(ctx, ringX, ringY, 2, 2, "#fffbe6");
  rect(ctx, ringX + ringW - 2, ringY, 2, 2, "#fffbe6");
  rect(ctx, ringX, ringY + ringH - 2, 2, 2, "#fffbe6");
  rect(ctx, ringX + ringW - 2, ringY + ringH - 2, 2, 2, "#fffbe6");

  const sparkles = [
    [ringX + ringW + 2, ringY + 5, 0],
    [ringX - 3, ringY + ringH - 9, 1.7],
  ];
  for (const [sx, sy, phase] of sparkles) {
    if (Math.sin(time * 3.2 + phase) > -0.2) {
      rect(ctx, sx - 1, sy, 3, 1, "#fffbe6");
      rect(ctx, sx, sy - 1, 1, 3, "#fffbe6");
      dot(ctx, sx, sy, "#ffffff");
    }
  }
}

const LETTER_CARD = Object.freeze({ w: 9, h: 8 });

function drawClosedGift(ctx, gift, style, { time = 0, selected = false, shake = 0 } = {}) {
  const restLeft = Math.round(gift.x - gift.w / 2);
  const left = restLeft + shake;
  const lift = selected && shake === 0 && Math.sin(time * 4.4) > 0 ? 1 : 0;
  const top = gift.baseY - lift - gift.h;

  // Soft shadow on the rug.
  rect(ctx, restLeft - 3, gift.baseY, gift.w + 6, 1, "rgba(16, 9, 6, 0.26)");
  rect(ctx, restLeft - 1, gift.baseY, gift.w + 2, 1, "rgba(16, 9, 6, 0.4)");

  // Box body.
  rect(ctx, left, top + 3, gift.w, gift.h - 3, style.paper);
  rect(ctx, left, top + 3, 1, gift.h - 3, style.hi);
  rect(ctx, left + gift.w - 2, top + 3, 2, gift.h - 3, style.dark);
  rect(ctx, left + gift.w - 1, top + 3, 1, gift.h - 3, style.deep);
  rect(ctx, left + 1, gift.baseY - lift - 1, gift.w - 2, 1, style.dark);
  for (const [dx, dy] of style.dots) {
    if (dy < gift.h - 2) dot(ctx, left + dx, top + dy, style.ribbon);
  }

  // Lid, one pixel wider than the body.
  rect(ctx, left - 1, top, gift.w + 2, 3, style.paper);
  rect(ctx, left - 1, top, gift.w + 2, 1, style.hi);
  rect(ctx, left - 1, top + 2, gift.w + 2, 1, style.dark);
  rect(ctx, left + gift.w, top + 1, 1, 1, style.deep);

  // Ribbon band around the lid, then the vertical ribbon down the box.
  rect(ctx, left - 1, top + 1, gift.w + 2, 1, style.ribbon);
  rect(ctx, left - 1, top + 2, 2, 1, style.ribbonHi);
  const ribX = left + Math.floor(gift.w / 2) - 1;
  rect(ctx, ribX, top, 3, gift.h, style.ribbon);
  rect(ctx, ribX, top, 1, gift.h, style.ribbonHi);
  rect(ctx, ribX + 2, top, 1, gift.h, style.ribbonDark);
  rect(ctx, ribX, gift.baseY - lift - 1, 3, 1, style.ribbonDark);

  // Bow on the lid.
  const bowX = ribX - 3;
  const bowY = top - 4;
  BOW_PATTERN.forEach((row, ry) => {
    for (let rx = 0; rx < row.length; rx += 1) {
      if (row[rx] !== "#") continue;
      let color = style.ribbon;
      if (ry === 0 && (rx === 0 || rx === 8)) color = style.ribbonHi;
      else if (ry === 3) color = style.ribbonDark;
      else if (ry === 2) color = style.ribbonDark;
      rect(ctx, bowX + rx, bowY + ry, 1, 1, color);
    }
  });
  dot(ctx, bowX + 4, bowY + 3, style.ribbon);

  if (selected) drawGiftHighlight(ctx, gift, left, top, time);
}

/** A small cream letter card with ink lines and a red wax seal. */
function drawLetterCard(ctx, x, y) {
  const w = LETTER_CARD.w;
  const h = LETTER_CARD.h;
  rect(ctx, x, y, w, h, "#efe3c6");
  rect(ctx, x, y, w, 1, "#fbf3df");
  rect(ctx, x + w - 1, y, 1, h, "#c9b58e");
  rect(ctx, x, y + h - 1, w, 1, "#b8a37c");
  rect(ctx, x + 2, y + 2, 5, 1, "#8a6f4f");
  rect(ctx, x + 2, y + 3, 4, 1, "#a68a66");
  rect(ctx, x + 2, y + 5, 5, 1, "#8a6f4f");
  // Wax seal at the bottom-right corner.
  rect(ctx, x + 6, y + 6, 3, 2, "#9e3b32");
  dot(ctx, x + 6, y + 6, "#c85a4b");
}

function drawLid(ctx, x, y, w, style, withBow) {
  rect(ctx, x, y + 1, w, 3, "rgba(16, 9, 6, 0.22)");
  rect(ctx, x, y, w, 3, style.paper);
  rect(ctx, x, y, w, 1, style.hi);
  rect(ctx, x, y + 2, w, 1, style.dark);
  rect(ctx, x + w - 1, y + 1, 1, 1, style.deep);
  rect(ctx, x, y + 1, w, 1, style.ribbon);
  rect(ctx, x, y + 2, 2, 1, style.ribbonHi);
  if (withBow) {
    const bowX = x + Math.floor(w / 2) - 3;
    rect(ctx, bowX, y - 2, 3, 2, style.ribbon);
    rect(ctx, bowX + 4, y - 2, 3, 2, style.ribbon);
    dot(ctx, bowX, y - 1, style.ribbonHi);
    dot(ctx, bowX + 6, y - 1, style.ribbonHi);
    rect(ctx, bowX + 3, y - 2, 1, 3, style.ribbonDark);
  }
}

/** An open box with its letter card raised out of the top by `raise` pixels. */
function drawOpenBox(ctx, gift, style, raise = 0, shake = 0) {
  const left = Math.round(gift.x - gift.w / 2) + shake;
  const baseY = gift.baseY;
  const top = baseY - gift.h;
  const rimY = top + 2;
  const bodyTop = rimY + 2;
  const bodyH = baseY - bodyTop;

  // Soft shadow on the rug.
  rect(ctx, left - 3, baseY, gift.w + 6, 1, "rgba(16, 9, 6, 0.26)");
  rect(ctx, left - 1, baseY, gift.w + 2, 1, "rgba(16, 9, 6, 0.4)");

  // Open top: the dark inside of the box.
  rect(ctx, left, rimY, gift.w, 2, "#2a1710");
  rect(ctx, left + 1, rimY, gift.w - 2, 1, "#3c2217");

  // Letter card rises out of the box. The front wall hides its lower part.
  if (raise > 0) {
    const cardX = left + Math.floor((gift.w - LETTER_CARD.w) / 2);
    drawLetterCard(ctx, cardX, rimY - Math.round(raise));
  }

  // Front wall of the box.
  rect(ctx, left, bodyTop, gift.w, bodyH, style.paper);
  rect(ctx, left, bodyTop, gift.w, 1, style.hi);
  rect(ctx, left, bodyTop, 1, bodyH, style.hi);
  rect(ctx, left + gift.w - 2, bodyTop, 2, bodyH, style.dark);
  rect(ctx, left + gift.w - 1, bodyTop, 1, bodyH, style.deep);
  rect(ctx, left + 1, baseY - 1, gift.w - 2, 1, style.dark);
  for (const [dx, dy] of style.dots) {
    if (dy < gift.h - 2 && dy >= 4) dot(ctx, left + dx, top + dy, style.ribbon);
  }

  // Vertical ribbon down the front of the box.
  const ribX = left + Math.floor(gift.w / 2) - 1;
  rect(ctx, ribX, bodyTop, 3, bodyH, style.ribbon);
  rect(ctx, ribX, bodyTop, 1, bodyH, style.ribbonHi);
  rect(ctx, ribX + 2, bodyTop, 1, bodyH, style.ribbonDark);
  rect(ctx, ribX, baseY - 1, 3, 1, style.ribbonDark);
}

/** Ring of gold and red sparkles that flies out when a gift pops open. */
function drawOpenBurst(ctx, cx, cy, progress) {
  if (progress <= 0.22 || progress >= 1) return;
  const t = (progress - 0.22) / 0.78;
  const radius = 4 + t * 18;
  const fade = t > 0.68 ? 1 - (t - 0.68) / 0.32 : 1;
  if (fade <= 0.08) return;
  const colors = ["#fffbe6", "#ffd76a", "#f0a93c", "#fff3c4", "#e0705c", "#8bd18c"];
  for (let i = 0; i < 10; i += 1) {
    const angle = (i / 10) * Math.PI * 2 + 0.4;
    const r = radius * (i % 2 === 0 ? 1 : 0.7);
    const x = Math.round(cx + Math.cos(angle) * r * 1.15);
    const y = Math.round(cy + Math.sin(angle) * r * 0.8 - t * 4);
    if (fade < 0.45 && i % 2 === 1) continue;
    rect(ctx, x, y, 1, 1, colors[i % colors.length]);
    if (fade > 0.55 && i % 3 === 0) {
      dot(ctx, x - 1, y, "#fff3c4");
      dot(ctx, x + 1, y, "#fff3c4");
      dot(ctx, x, y - 1, "#fff3c4");
      dot(ctx, x, y + 1, "#fff3c4");
      dot(ctx, x, y, "#ffffff");
    }
  }
}

/** One frame of the gift-opening animation. `progress` runs from 0 to 1. */
function drawOpeningGift(ctx, gift, style, progress) {
  const left = Math.round(gift.x - gift.w / 2);
  const top = gift.baseY - gift.h;

  // A warm glow grows as the gift opens.
  const glow = Math.min(1, Math.max(0, (progress - 0.16) / 0.3));
  if (glow > 0) {
    ctx.fillStyle = `rgba(255, 214, 120, ${0.06 + 0.12 * glow})`;
    ctx.fillRect(left - 12, top - 16, gift.w + 24, gift.h + 22);
    ctx.fillStyle = `rgba(255, 236, 180, ${0.05 + 0.1 * glow})`;
    ctx.fillRect(left - 6, top - 10, gift.w + 12, gift.h + 13);
  }

  if (progress < 0.2) {
    // Wiggle on the spot before the lid pops.
    const shake = Math.round(Math.sin(progress * 95) * 1.4);
    drawClosedGift(ctx, gift, style, { shake });
    return;
  }

  // The letter card rises out of the box.
  const riseT = Math.min(1, Math.max(0, (progress - 0.42) / 0.46));
  const raise = Math.round(riseT * (LETTER_CARD.h + 2));
  drawOpenBox(ctx, gift, style, raise);

  // The lid hops off and lands in front of the box.
  const lidT = Math.min(1, Math.max(0, (progress - 0.2) / 0.35));
  const hop = Math.sin(Math.PI * lidT) * 11;
  const lidX = left - 1 + Math.round(Math.sin(Math.PI * lidT) * 2);
  const lidY = Math.round(top + (gift.baseY - 1 - top) * lidT - hop);
  drawLid(ctx, lidX, lidY, gift.w + 2, style, lidT < 0.5);

  drawOpenBurst(ctx, gift.x, top, progress);
}

/**
 * Draws one wrapped gift.
 * - `selected` adds a gold ring, a small lift and sparkles.
 * - `opened` shows the open box, the letter card and the lid on the rug.
 * - `opening` (0 to 1) plays the opening animation.
 */
export function drawGift(ctx, gift, { time = 0, selected = false, opened = false, opening = 0 } = {}) {
  const style = GIFT_STYLES[gift.style];
  const left = Math.round(gift.x - gift.w / 2);
  const top = gift.baseY - gift.h;

  if (opening > 0 && opening < 1) {
    drawOpeningGift(ctx, gift, style, opening);
    return;
  }

  if (opened) {
    const pulse = 0.5 + 0.5 * Math.sin(time * 2.2 + gift.x * 0.1);
    ctx.fillStyle = `rgba(255, 214, 120, ${0.05 + 0.03 * pulse})`;
    ctx.fillRect(left - 9, top - 14, gift.w + 18, gift.h + 20);
    drawOpenBox(ctx, gift, style, LETTER_CARD.h + 2);
    drawLid(ctx, left - 1, gift.baseY - 1, gift.w + 2, style, false);

    // A small twinkle marks a gift that has already been opened.
    if (Math.sin(time * 2.6 + gift.x * 0.17) > 0.35) {
      const sx = left + gift.w + 2;
      const sy = top - 6;
      rect(ctx, sx - 1, sy, 3, 1, "#fffbe6");
      rect(ctx, sx, sy - 1, 1, 3, "#fffbe6");
      dot(ctx, sx, sy, "#ffffff");
    }

    if (selected) drawGiftHighlight(ctx, gift, left, top, time);
    return;
  }

  drawClosedGift(ctx, gift, style, { time, selected });
}
