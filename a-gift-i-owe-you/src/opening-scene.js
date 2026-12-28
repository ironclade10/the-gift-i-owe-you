import { VIEW } from "./config.js?v=11";

const W = VIEW.width;
const H = VIEW.height;

const C = {
  skyDeep: "#07131a",
  skyMid: "#0a1c24",
  skyLow: "#0f262d",
  skyHorizon: "#153339",
  skyGlow: "#1f403f",
  star: "#f3e6c8",
  starDim: "#8fa9a4",
  starGold: "#d8b26a",
  moon: "#f6edc8",
  moonShade: "#d4c498",
  moonDeep: "#b7a67e",
  moonHi: "#fff8e2",
  mountainFar: "#16323a",
  mountainSnow: "#5e7c7c",
  mountainSnowHi: "#8da4a0",
  mountainNear: "#10292c",
  mountainNearSnow: "#466360",
  farPine: "#0c2325",
  farPineAlt: "#0e2828",
  farPineSnow: "#577573",
  snowFar: "#96aeaa",
  snowFarHi: "#c9d5cd",
  snowFarShade: "#7d9997",
  snowMid: "#bfcec7",
  snowMidHi: "#e8e7db",
  snowMidShade: "#99b1ac",
  snowLow: "#d7dbd0",
  snowLowHi: "#f5f0e4",
  snowLowShade: "#adc0ba",
  snowShadow: "#7e9a98",
  woodDeep: "#24150f",
  woodDark: "#2b1a13",
  wood: "#4a2c1d",
  woodMid: "#5c3825",
  woodLight: "#7b4d31",
  stone: "#4d4842",
  stoneLight: "#6f675d",
  stoneDark: "#332e2a",
  windowDeep: "#c9843b",
  windowMid: "#e7ab52",
  window: "#f4ce7b",
  windowBright: "#ffe6a3",
  red: "#9e3b32",
  redDeep: "#722922",
  redLight: "#c45a4a",
  gold: "#e0a84b",
  goldLight: "#ffe6a3",
  coal: "#1a1512",
  carrot: "#d47a2c",
  carrotLight: "#f0a04a",
  snowBody: "#eff1e6",
  snowBodyHi: "#fffbf0",
  snowBodyShade: "#c3d3cd",
  snowBodyDeep: "#98b1ac",
};

const BAYER4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

const HILL_FAR = [
  [0, 160], [20, 157], [44, 158], [68, 154], [92, 156], [116, 153],
  [142, 155], [168, 152], [194, 154], [222, 151], [252, 153], [280, 150],
  [308, 149], [338, 148], [366, 149], [394, 147], [422, 149], [448, 147],
  [466, 149], [480, 148],
];

const SNOW_MID = [
  [0, 187], [32, 182], [64, 184], [96, 179], [128, 182], [160, 179],
  [192, 182], [224, 179], [256, 182], [288, 179], [320, 181], [352, 178],
  [384, 181], [416, 178], [448, 181], [480, 179],
];

const SNOW_FRONT = [
  [0, 243], [28, 238], [58, 241], [90, 236], [122, 240], [154, 236],
  [188, 240], [220, 236], [252, 241], [286, 237], [320, 241], [354, 236],
  [388, 240], [420, 236], [450, 240], [480, 237],
];

const PINE_MID = {
  dark: "#0b221b", mid: "#123126", light: "#1d4432", hi: "#2b5a40",
  shadow: "#071812", snow: "#eaeee4", snowShade: "#b3c5bf",
  trunk: "#2a1a13", trunkLight: "#4d3121", trunkDark: "#1b100b",
};

const PINE_FG = {
  dark: "#071812", mid: "#0c251c", light: "#163a2a", hi: "#225039",
  shadow: "#040f0c", snow: "#f2f2e7", snowShade: "#bfd0c9",
  trunk: "#241610", trunkLight: "#3f2a1d", trunkDark: "#140d09",
};

const LIGHT_COLORS = [
  { on: "#ffd36b", off: "#6b5128", glow: "255, 205, 100" },
  { on: "#ee6a57", off: "#5c2a24", glow: "236, 96, 78" },
  { on: "#fff0ba", off: "#6b6249", glow: "255, 239, 186" },
  { on: "#8bd18c", off: "#2f4f34", glow: "125, 208, 130" },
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
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function dot(ctx, x, y, color) {
  rect(ctx, x, y, 1, 1, color);
}

function ridgeY(points, x) {
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i += 1) {
    if (x <= points[i][0]) {
      const [x0, y0] = points[i - 1];
      const [x1, y1] = points[i];
      return Math.round(y0 + ((y1 - y0) * (x - x0)) / (x1 - x0));
    }
  }
  return points[points.length - 1][1];
}

function pixelLine(ctx, x0, y0, x1, y1, color, thick = 1, plot = dot) {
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
    if (thick > 1) rect(ctx, x, y, thick, thick, color);
    else plot(ctx, x, y, color);
    if (x === ex && y === ey) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x += sx; }
    if (e2 <= dx) { err += dx; y += sy; }
  }
}

function ditherRows(ctx, yStart, rows, top, bottom) {
  for (let r = 0; r < rows; r += 1) {
    for (let x = 0; x < W; x += 1) {
      const threshold = (BAYER4[r & 3][x & 3] + 0.5) / 16;
      if ((r + 0.5) / rows > threshold) dot(ctx, x, yStart + r, bottom);
    }
  }
}

function ditherDisc(ctx, cx, cy, radius, color, strength) {
  for (let y = -radius; y <= radius; y += 1) {
    for (let x = -radius; x <= radius; x += 1) {
      const distance = Math.sqrt(x * x + y * y) / radius;
      if (distance > 1) continue;
      const density = strength * (1 - distance * distance);
      const px = cx + x;
      const py = cy + y;
      const threshold = (BAYER4[py & 3][px & 3] + 0.5) / 16;
      if (threshold < density) dot(ctx, px, py, color);
    }
  }
}

function pixelEllipse(ctx, cx, cy, rx, ry, color) {
  for (let dy = -ry; dy <= ry; dy += 1) {
    const span = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry + 0.001))));
    rect(ctx, cx - span, cy + dy, span * 2 + 1, 1, color);
  }
}

function paintSky(ctx) {
  rect(ctx, 0, 0, W, 52, C.skyDeep);
  ditherRows(ctx, 50, 12, C.skyDeep, C.skyMid);
  rect(ctx, 0, 62, W, 30, C.skyMid);
  ditherRows(ctx, 92, 12, C.skyMid, C.skyLow);
  rect(ctx, 0, 104, W, 22, C.skyLow);
  ditherRows(ctx, 126, 12, C.skyLow, C.skyHorizon);
  rect(ctx, 0, 138, W, 40, C.skyHorizon);

  // A faint warm-green glow behind the cabin on the horizon.
  ditherDisc(ctx, 344, 132, 110, C.skyGlow, 0.5);
}

function paintMoon(ctx) {
  ditherDisc(ctx, 46, 42, 31, C.skyGlow, 0.95);
  ditherDisc(ctx, 46, 42, 21, "#2b4d4b", 0.6);

  const r = 11;
  for (let dy = -r; dy <= r; dy += 1) {
    const span = Math.floor(Math.sqrt(r * r - dy * dy));
    for (let dx = -span; dx <= span; dx += 1) {
      const x = 46 + dx;
      const y = 42 + dy;
      let color = C.moon;
      const shade = dx * 0.55 + dy * 0.85;
      if (shade > 4) color = (x + y) % 2 === 0 ? C.moonShade : C.moon;
      if (shade > 7.5) color = C.moonShade;
      if (shade > 9.5) color = C.moonDeep;
      dot(ctx, x, y, color);
    }
  }
  // Craters and a bright rim.
  rect(ctx, 40, 37, 3, 2, C.moonShade);
  rect(ctx, 47, 45, 3, 2, C.moonDeep);
  dot(ctx, 41, 36, C.moonHi);
  dot(ctx, 39, 40, C.moonHi);
  dot(ctx, 45, 32, C.moonHi);
}

function paintMountain(ctx, points, bottom, color, snowLine, snow, snowHi) {
  for (let x = 0; x < W; x += 1) {
    const y = ridgeY(points, x);
    if (y >= bottom) continue;
    rect(ctx, x, y, 1, bottom - y, color);
    if (snowLine === null || y >= snowLine) continue;
    const depth = Math.min(8, Math.max(1, Math.round((snowLine - y) * 0.42) + 1));
    for (let r = 0; r < depth; r += 1) {
      let tone = snow;
      if (r === 0) tone = snowHi;
      else if (r === depth - 1) tone = (x + r) % 2 === 0 ? snow : color;
      dot(ctx, x, y + r, tone);
    }
  }
}

function paintFarPine(ctx, cx, baseY, height, half, color, snowColor, snowy) {
  const capRows = Math.max(1, Math.round(height * 0.16));
  for (let r = 0; r < height; r += 1) {
    const hw = Math.round((r / (height - 1)) * half);
    const snowyRow = snowy && r < capRows;
    rect(ctx, cx - hw, baseY - height + r, hw * 2 + 1, 1, snowyRow ? snowColor : color);
    if (r > 0 && snowy && r === capRows) {
      dot(ctx, cx - hw, baseY - height + r, snowColor);
      dot(ctx, cx + hw, baseY - height + r, snowColor);
    }
  }
}

function fillSnowLayer(ctx, points, fill, top, shade) {
  for (let x = 0; x < W; x += 1) {
    const y = ridgeY(points, x);
    rect(ctx, x, y, 1, H - y, fill);
  }
  for (let x = 0; x < W; x += 1) {
    const y = ridgeY(points, x);
    dot(ctx, x, y, top);
    const depth = 2 + Math.round(1.2 + 1.2 * Math.sin(x * 0.085));
    for (let r = 0; r < depth; r += 1) {
      const threshold = (BAYER4[r & 3][x & 3] + 0.5) / 16;
      if (threshold < 0.75 - r * 0.18) dot(ctx, x, y + 1 + r, shade);
    }
  }
}

function paintSnowTexture(ctx, rng, topPoints, bottomPoints, count, shade, highlight) {
  for (let i = 0; i < count; i += 1) {
    const x = randInt(rng, 4, W - 16);
    const low = ridgeY(topPoints, x) + 7;
    const high = ridgeY(bottomPoints, x) - 8;
    if (high <= low) continue;
    const y = randInt(rng, low, high);
    const len = randInt(rng, 3, 8);
    rect(ctx, x, y, len, 1, shade);
    if (highlight && i % 3 === 0) rect(ctx, x + 1, y - 1, Math.max(1, len - 2), 1, highlight);
  }
}

function drawSpruce(ctx, x, baseY, height, half, palette, options = {}) {
  const { tiers: fixedTiers, seed = 1, berries = false } = options;
  const localRng = mulberry32(seed);

  const trunkH = Math.max(5, Math.round(height * 0.14));
  const trunkW = Math.max(3, Math.round(half * 0.2));
  const tx = x - Math.floor(trunkW / 2);
  const top = baseY - height;

  rect(ctx, tx, baseY - trunkH - 2, trunkW, trunkH + 2, palette.trunk);
  rect(ctx, tx, baseY - trunkH - 2, 1, trunkH + 2, palette.trunkLight);
  rect(ctx, tx + trunkW - 1, baseY - trunkH - 2, 1, trunkH + 2, palette.trunkDark);

  const foliageH = height - trunkH;
  const tiers = fixedTiers || (height >= 86 ? 5 : height >= 55 ? 4 : 3);
  const tierH = Math.round(foliageH * (tiers >= 5 ? 0.36 : tiers === 4 ? 0.42 : 0.5));
  const spacing = tiers > 1 ? (foliageH - tierH) / (tiers - 1) : 0;
  const tierData = [];

  for (let k = 0; k < tiers; k += 1) {
    const yTop = top + Math.round(k * spacing);
    const halfK = Math.max(3, Math.round(half * (0.52 + (0.48 * (k + 1)) / tiers)));
    tierData.push({ yTop, halfK });

    for (let r = 0; r < tierH; r += 1) {
      const t = (r + 1) / tierH;
      let hw = Math.max(1, Math.round(halfK * Math.pow(t, 0.9)));
      if (r < tierH - 2 && r % 4 === 2 && t > 0.35) hw -= 1;
      if (r >= tierH - 2) hw = halfK + (r === tierH - 1 ? 1 : 0);
      hw = Math.max(1, hw);

      const y = yTop + r;
      rect(ctx, x - hw, y, hw * 2 + 1, 1, palette.dark);

      const litWidth = Math.max(1, Math.round((hw * 2 + 1) * 0.6));
      rect(ctx, x - hw, y, litWidth, 1, palette.mid);
      if (r < tierH * 0.62) {
        const lightWidth = Math.max(1, Math.round(litWidth * 0.5));
        rect(ctx, x - hw, y, lightWidth, 1, palette.light);
      }
      if (r === 0) dot(ctx, x, y, palette.hi);
      if (hw > 3) dot(ctx, x + hw, y, palette.shadow);
    }

    // Snow on the tip and left side of each tier.
    const snowRows = Math.min(4, Math.max(2, Math.round(tierH * 0.24)));
    for (let r = 0; r < snowRows; r += 1) {
      const t = (r + 1) / tierH;
      const hw = Math.max(1, Math.round(halfK * Math.pow(t, 0.9)));
      const width = 2 * hw + 1;
      let snowW;
      if (r === 0) snowW = width;
      else if (r === 1) snowW = Math.max(3, Math.round(width * 0.86));
      else snowW = Math.max(2, Math.round(width * 0.55));
      rect(ctx, x - hw, yTop + r, snowW, 1, palette.snow);
      if (r > 0 && snowW > 4) {
        rect(ctx, x - hw + snowW - 2, yTop + r, 2, 1, palette.snowShade);
      }
    }

    // Snow clumps on the outer branch tips.
    const yBase = yTop + tierH - 1;
    rect(ctx, x - halfK - 1, yBase, 4, 1, palette.snow);
    if (localRng() < 0.7) rect(ctx, x + halfK - 2, yBase, 4, 1, palette.snow);
    dot(ctx, x - halfK - 1, yBase, palette.snowShade);
  }

  if (berries) {
    const spots = [
      [0, -0.72, 0.58],
      [0, 0.68, 0.44],
      [Math.max(0, tiers - 2), -0.64, 0.62],
      [Math.max(0, tiers - 3), 0.58, 0.55],
    ];
    for (const [tierIndex, side, depth] of spots) {
      const tier = tierData[tierIndex];
      if (!tier) continue;
      const bx = x + Math.round(side * tier.halfK);
      const by = tier.yTop + Math.round(tier.halfK * 0.6 + depth * 10);
      rect(ctx, bx, by, 2, 2, C.red);
      dot(ctx, bx, by, C.redLight);
      dot(ctx, bx + 1, by + 1, C.redDeep);
    }
  }

  // Snow at the foot of the tree.
  rect(ctx, x - trunkW - 2, baseY - 1, trunkW * 2 + 5, 1, palette.snow);
  rect(ctx, x - trunkW, baseY, trunkW * 2 + 1, 1, palette.snowShade);
}

function paintFarForest(ctx, rng) {
  let x = 2;
  let index = 0;
  while (x < W) {
    const height = randInt(rng, 13, 29);
    const half = Math.max(2, Math.round(height * 0.34));
    const color = index % 2 === 0 ? C.farPine : C.farPineAlt;
    paintFarPine(ctx, Math.round(x), 160, height, half, color, C.farPineSnow, index % 3 !== 0);
    x += randInt(rng, 8, 17);
    index += 1;
  }
}

function paintChimney(ctx) {
  const x = 358;
  const y = 104;
  const w = 17;
  const h = 28;
  rect(ctx, x, y, w, h, C.stoneDark);
  for (let r = 0; r < h; r += 4) {
    const offset = (r / 4) % 2 === 0 ? 0 : 3;
    for (let bx = x + 1 - offset; bx < x + w; bx += 7) {
      const left = Math.max(x, bx);
      const right = Math.min(x + w, bx + 6);
      if (right - left > 0) rect(ctx, left, y + r, right - left, 3, (bx + r) % 3 === 0 ? C.stone : C.stoneLight);
    }
    rect(ctx, x, y + r + 3, w, 1, C.stoneDark);
  }
  rect(ctx, x, y, 2, h, C.stoneLight);

  // Snow cap.
  rect(ctx, x - 3, y - 2, w + 6, 4, C.snowBody);
  rect(ctx, x - 1, y - 4, w + 2, 2, C.snowBodyHi);
  rect(ctx, x - 3, y + 2, w + 6, 2, C.snowBodyShade);
  rect(ctx, x - 4, y + 2, 3, 2, C.snowBody);
  rect(ctx, x + w + 1, y + 2, 3, 2, C.snowBody);
  dot(ctx, x + 3, y + 4, C.snowBodyShade);
  dot(ctx, x + w - 4, y + 4, C.snowBodyShade);
}

function paintRoof(ctx) {
  const cx = 343;
  const topY = 111;
  const half = 72;
  const height = 36;
  const inner = [];

  for (let r = 0; r <= height; r += 1) {
    const y = topY + r;
    const outerHalf = Math.round((r * half) / height);
    rect(ctx, cx - outerHalf, y, outerHalf * 2 + 1, 1, r >= 33 ? C.woodDeep : C.woodDark);
    if (r >= 2 && r <= 32) {
      const innerHalf = outerHalf - 3;
      if (innerHalf < 1) continue;
      const width = innerHalf * 2 + 1;
      const x0 = cx - innerHalf;
      rect(ctx, x0, y, width, 1, C.snowMid);
      const lightWidth = Math.round(width * 0.64);
      rect(ctx, x0, y, lightWidth, 1, C.snowLowHi);
      if ((x0 + lightWidth + r) % 2 === 0) dot(ctx, x0 + lightWidth, y, C.snowLowHi);
      if (r >= 30) {
        rect(ctx, x0, y, width, 1, C.snowMidShade);
        rect(ctx, x0 + 1, y, Math.max(1, lightWidth - 6), 1, C.snowMidHi);
      }
      if (r <= 4) dot(ctx, cx, y, C.snowBodyHi);
      inner.push({ y, x0, width });
    }
  }

  // Eave wood highlight.
  rect(ctx, cx - 64, topY + 33, 129, 1, C.woodMid);
  rect(ctx, cx - 71, topY + 36, 143, 1, C.woodDeep);

  // Soft scalloped snow lip over the eave.
  const lumps = [
    [279, 11, 2], [292, 9, 3], [304, 12, 2], [319, 9, 3], [331, 11, 2],
    [345, 9, 3], [358, 12, 2], [373, 9, 3], [384, 10, 2], [396, 9, 3],
  ];
  for (const [x, w, d] of lumps) {
    rect(ctx, x, topY + 32, w, d, C.snowLowHi);
    rect(ctx, x + 1, topY + 32 + d, w - 2, 1, C.snowMidShade);
    if (w > 9) dot(ctx, x + 3, topY + 33, C.snowBodyHi);
  }

  // Icicles.
  const icicles = [
    [286, 4], [300, 2], [313, 5], [327, 3], [341, 2], [355, 4],
    [370, 2], [383, 5], [399, 3], [408, 2],
  ];
  for (const [x, len] of icicles) {
    for (let i = 0; i < len; i += 1) {
      dot(ctx, x, topY + 34 + i, i === len - 1 ? "#a9c0bc" : "#dbe7e2");
    }
    if (len > 3) dot(ctx, x + 1, topY + 35, "#b6cbc6");
  }
}

function paintWindow(ctx, x, y, w, h, variant) {
  const frameX = x - 3;
  const frameY = y - 3;
  rect(ctx, frameX, frameY, w + 6, h + 6, C.woodDark);
  rect(ctx, frameX + 1, frameY + 1, w + 4, h + 4, C.woodMid);
  rect(ctx, frameX + 1, frameY + 1, w + 4, 1, C.woodLight);
  rect(ctx, x - 1, y - 1, w + 2, h + 2, C.windowDeep);
  rect(ctx, x, y, w, h, C.windowMid);

  const midX = x + Math.floor(w / 2) - 1;
  const midY = y + Math.floor(h / 2) - 1;
  const panes = [
    [x, y, midX - x, midY - y],
    [midX + 2, y, x + w - midX - 2, midY - y],
    [x, midY + 2, midX - x, y + h - midY - 2],
    [midX + 2, midY + 2, x + w - midX - 2, y + h - midY - 2],
  ];
  for (const [px, py, pw, ph] of panes) {
    rect(ctx, px, py, pw, ph, C.window);
    rect(ctx, px + 1, py + 1, Math.max(1, pw - 2), Math.max(1, ph - 2), C.windowBright);
    rect(ctx, px, py + ph - 1, pw, 1, C.windowMid);
  }

  if (variant === "tree") {
    // A tiny Christmas tree inside the left window.
    const cx = x + 17;
    const widths = [1, 1, 3, 3, 5, 5, 7, 7];
    for (let r = 0; r < widths.length; r += 1) {
      const hw = Math.floor(widths[r] / 2);
      rect(ctx, cx - hw, y + 3 + r, hw * 2 + 1, 1, "#4d5626");
      if (r > 1) dot(ctx, cx - hw, y + 3 + r, "#6d7832");
    }
    rect(ctx, cx, y + 11, 1, 3, "#5a3320");
    dot(ctx, cx, y + 2, C.goldLight);
    dot(ctx, cx + 2, y + 8, C.red);
    dot(ctx, cx - 2, y + 9, C.redLight);
  } else {
    // A small cat sitting on the sill.
    const cat = "#4a2a18";
    rect(ctx, x + 4, y + 12, 6, 5, cat);
    rect(ctx, x + 5, y + 11, 4, 1, cat);
    rect(ctx, x + 5, y + 8, 4, 4, cat);
    dot(ctx, x + 5, y + 7, cat);
    dot(ctx, x + 8, y + 7, cat);
    rect(ctx, x + 10, y + 15, 2, 1, cat);
    rect(ctx, x + 12, y + 12, 1, 4, cat);
    dot(ctx, x + 6, y + 10, C.goldLight);
    dot(ctx, x + 8, y + 10, C.goldLight);
  }

  // Muntins.
  rect(ctx, midX, y, 2, h, C.woodDark);
  rect(ctx, x, midY, w, 2, C.woodDark);
  dot(ctx, midX, y + 1, C.woodLight);
  dot(ctx, x + 1, midY, C.woodLight);

  // Red curtains on the upper corners.
  rect(ctx, x, y, w, 2, C.redDeep);
  for (let sx = x; sx < x + w; sx += 6) dot(ctx, sx + 2, y + 2, C.red);
  rect(ctx, x, y + 2, 3, 7, C.red);
  rect(ctx, x + 1, y + 3, 1, 5, C.redLight);
  rect(ctx, x + w - 3, y + 2, 3, 7, C.red);
  rect(ctx, x + w - 2, y + 3, 1, 5, C.redLight);
  dot(ctx, x + 1, y + 8, C.gold);
  dot(ctx, x + w - 2, y + 8, C.gold);

  // Sill and its snow.
  rect(ctx, frameX - 1, y + h + 3, w + 8, 2, C.woodLight);
  rect(ctx, frameX - 1, y + h + 5, w + 8, 1, C.woodDark);
  rect(ctx, frameX, y + h + 2, 9, 1, C.snowLowHi);
  rect(ctx, frameX + 15, y + h + 2, 6, 1, C.snowBody);
  rect(ctx, frameX + 2, y + h + 3, 6, 1, C.snowMidShade);
  dot(ctx, midX - 1, y + h + 2, C.windowBright);
}

function paintWreath(ctx, cx, cy) {
  for (let dy = -5; dy <= 5; dy += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const d = dx * dx + dy * dy;
      if (d > 25 || d < 8) continue;
      let color = (dx + dy) % 2 === 0 ? "#1d3b2a" : "#2f5a3e";
      if (dx < -1 && dy < 1) color = "#46774f";
      dot(ctx, cx + dx, cy + dy, color);
    }
  }
  rect(ctx, cx - 4, cy, 2, 2, C.red);
  dot(ctx, cx - 4, cy, C.redLight);
  rect(ctx, cx + 3, cy - 3, 2, 2, C.red);
  dot(ctx, cx + 3, cy - 3, C.redLight);
  rect(ctx, cx - 2, cy + 4, 5, 2, C.red);
  rect(ctx, cx - 4, cy + 4, 2, 2, C.redDeep);
  rect(ctx, cx + 3, cy + 4, 2, 2, C.redDeep);
  dot(ctx, cx, cy + 4, C.goldLight);
}

function paintDoor(ctx) {
  const x = 334;
  const y = 163;
  const w = 19;
  const h = 31;
  rect(ctx, x - 3, y - 3, w + 6, h + 4, C.woodDark);
  rect(ctx, x - 2, y - 2, w + 4, h + 3, C.woodMid);
  rect(ctx, x - 2, y - 2, w + 4, 1, C.woodLight);
  rect(ctx, x - 1, y - 1, w + 2, h + 1, C.woodDeep);
  rect(ctx, x, y, w, h, "#3d2418");

  for (let px = x + 6; px < x + w; px += 6) {
    rect(ctx, px, y + 1, 1, h - 2, C.woodDeep);
    rect(ctx, px + 1, y + 2, 1, h - 4, "#553220");
  }
  rect(ctx, x + 1, y + 1, 1, h - 2, "#5a3723");

  // Upper and lower panels.
  rect(ctx, x + 3, y + 3, w - 7, 13, C.woodDeep);
  rect(ctx, x + 4, y + 4, w - 9, 11, "#3a2218");
  rect(ctx, x + 3, y + 19, w - 7, 8, C.woodDeep);
  rect(ctx, x + 4, y + 20, w - 9, 6, "#3a2218");

  paintWreath(ctx, x + 9, y + 8);

  // Knob and hinges.
  rect(ctx, x + w - 4, y + 17, 2, 2, C.gold);
  dot(ctx, x + w - 4, y + 17, C.goldLight);
  dot(ctx, x + w - 5, y + 15, C.woodDark);
  dot(ctx, x + w - 5, y + 23, C.woodDark);

  // Thin line of warm light under the door.
  rect(ctx, x + 1, y + h, w - 2, 1, "#ffd98a");
}

function paintCabin(ctx) {
  paintChimney(ctx);
  paintRoof(ctx);

  // Log walls.
  rect(ctx, 289, 148, 109, 42, C.woodDeep);
  const logTones = ["#4c2d1f", "#42261a", "#4a2c1d", "#3f2418", "#4c2d1f", "#43271b"];
  for (let row = 0; row < 6; row += 1) {
    const y = 150 + row * 6;
    const h = Math.min(6, 190 - y);
    rect(ctx, 295, y, 97, h, logTones[row]);
    rect(ctx, 295, y, 97, 1, C.woodLight);
    rect(ctx, 295, y + h - 1, 97, 1, "#2b1a12");
    const dashes = [10, 36, 63, 82];
    for (let i = 0; i < dashes.length; i += 1) {
      const gx = 295 + ((dashes[i] + row * 11) % 90);
      rect(ctx, gx, y + 2, 4, 1, row % 2 === 0 ? "#3a2117" : "#5a3624");
    }
    rect(ctx, 340 + ((row * 7) % 23), y + 3, 2, 1, "#2b1a12");
  }

  // Shadow below the eave.
  for (let x = 289; x < 398; x += 1) {
    const depth = 2 + (x % 3 === 0 ? 1 : 0);
    for (let r = 0; r < depth; r += 1) {
      if ((x + r) % 2 === 0) dot(ctx, x, 148 + r, "#23140e");
    }
  }

  // Corner posts with log ends.
  for (const side of [0, 1]) {
    const px = side === 0 ? 288 : 392;
    for (let y = 149; y < 194; y += 7) {
      const h = Math.min(7, 194 - y);
      rect(ctx, px, y, 6, h, C.woodMid);
      rect(ctx, px, y, 1, h, C.woodLight);
      rect(ctx, px + 5, y, 1, h, C.woodDark);
      rect(ctx, px + 1, y + 3, 3, 1, C.wood);
      rect(ctx, px + 1, y + h - 1, 5, 1, C.woodDeep);
    }
    if (side === 0) rect(ctx, 286, 152, 2, 3, C.woodLight);
    else rect(ctx, 398, 152, 2, 3, C.woodLight);
  }

  paintWindow(ctx, 300, 160, 21, 18, "tree");
  paintWindow(ctx, 366, 160, 21, 18, "cat");
  paintDoor(ctx);

  // Stone foundation.
  rect(ctx, 287, 190, 112, 5, C.stoneDark);
  for (let x = 288; x < 399; x += 9) {
    const w = Math.min(8, 399 - x);
    rect(ctx, x, 190, w, 4, (x / 9) % 2 === 0 ? C.stone : C.stoneLight);
    rect(ctx, x, 190, w, 1, C.stoneLight);
  }
  rect(ctx, 287, 194, 112, 1, C.woodDeep);

  // Snow mound along the foot of the cabin.
  const lumps = [[278, 16, 2], [291, 14, 3], [303, 16, 2], [318, 11, 2], [357, 12, 2], [367, 16, 3], [381, 15, 2], [393, 14, 2]];
  for (const [x, w, d] of lumps) {
    rect(ctx, x, 193, w, d, C.snowLowHi);
    rect(ctx, x + 1, 193 + d, w - 2, 1, C.snowMidShade);
  }

  // Door step.
  rect(ctx, 328, 196, 30, 4, C.stone);
  rect(ctx, 328, 196, 30, 1, C.stoneLight);
  rect(ctx, 328, 199, 30, 1, "#2c2925");
  rect(ctx, 323, 199, 9, 2, C.snowLowHi);
  rect(ctx, 355, 198, 8, 2, C.snowLowHi);
  rect(ctx, 333, 195, 8, 1, C.snowLowHi);
}

function paintWarmPools(ctx) {
  const pools = [
    { cx: 310, startY: 185, half: 9, rows: 24, alpha: 0.12 },
    { cx: 376, startY: 185, half: 9, rows: 24, alpha: 0.12 },
    { cx: 343, startY: 200, half: 11, rows: 17, alpha: 0.1 },
    { cx: 265, startY: 199, half: 5, rows: 11, alpha: 0.1 },
  ];

  for (const pool of pools) {
    for (let band = 0; band < 5; band += 1) {
      const bandTop = band * 5;
      const bandHeight = Math.min(5, pool.rows - bandTop);
      if (bandHeight <= 0) break;
      const alpha = pool.alpha * (1 - band * 0.16);
      for (let r = 0; r < bandHeight; r += 1) {
        const row = bandTop + r;
        const half = pool.half + Math.floor(row * 0.7);
        ctx.fillStyle = `rgba(255, 196, 104, ${alpha})`;
        ctx.fillRect(pool.cx - half, pool.startY + row, half * 2, 1);
      }
    }
  }
  ctx.globalAlpha = 1;

  // A few bright specks where the light touches the snow.
  const glints = [[301, 196], [318, 203], [369, 198], [385, 207], [336, 211], [349, 214], [263, 204]];
  for (const [x, y] of glints) {
    rect(ctx, x, y, 2, 1, "rgba(255, 222, 150, 0.55)");
  }
}

function paintSnowBall(ctx, cx, cy, rx, ry) {
  for (let dy = -ry; dy <= ry; dy += 1) {
    for (let dx = -rx; dx <= rx; dx += 1) {
      const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
      if (d > 1) continue;
      let color = C.snowBody;
      const shade = dx * 0.55 + dy * 0.95;
      if (shade > rx * 0.35) color = (cx + dx + cy + dy) % 2 === 0 ? C.snowBody : C.snowBodyShade;
      if (shade > rx * 0.68) color = C.snowBodyShade;
      if (shade > rx * 1.1) color = C.snowBodyDeep;
      if (dx < -rx * 0.25 && dx > -rx * 0.75 && dy < -ry * 0.15 && dy > -ry * 0.7 && (dx + dy) % 2 === 0) {
        color = C.snowBodyHi;
      }
      dot(ctx, cx + dx, cy + dy, color);
    }
  }
}

function paintSnowman(ctx) {
  const cx = 181;

  pixelEllipse(ctx, cx, 228, 15, 3, C.snowShadow);

  // Twig arms (drawn first so they tuck behind the body).
  pixelLine(ctx, 172, 202, 154, 194, C.woodDark);
  pixelLine(ctx, 164, 199, 159, 192, C.woodDark);
  dot(ctx, 153, 193, C.woodDark);
  dot(ctx, 154, 196, C.woodDark);
  dot(ctx, 155, 197, C.woodMid);

  pixelLine(ctx, 190, 202, 207, 192, C.woodDark);
  pixelLine(ctx, 198, 198, 202, 190, C.woodDark);
  dot(ctx, 208, 191, C.woodDark);
  dot(ctx, 208, 195, C.woodDark);
  dot(ctx, 206, 194, C.woodMid);

  paintSnowBall(ctx, cx, 216, 12, 11);
  paintSnowBall(ctx, cx, 202, 8, 8);
  paintSnowBall(ctx, cx, 188, 6, 6);

  // Coal buttons.
  const buttons = [[180, 199], [180, 208], [180, 216]];
  for (const [bx, by] of buttons) {
    rect(ctx, bx, by, 2, 2, C.coal);
    dot(ctx, bx, by, "#4a4038");
  }

  // Face.
  rect(ctx, cx - 4, 185, 2, 2, C.coal);
  rect(ctx, cx + 2, 185, 2, 2, C.coal);
  dot(ctx, cx - 4, 185, "#4a4038");
  dot(ctx, cx + 2, 185, "#4a4038");
  rect(ctx, cx - 1, 189, 6, 2, C.carrot);
  rect(ctx, cx - 1, 189, 4, 1, C.carrotLight);
  dot(ctx, cx + 5, 190, "#a95820");
  dot(ctx, cx - 5, 191, C.coal);
  dot(ctx, cx - 3, 192, C.coal);
  dot(ctx, cx - 1, 192, C.coal);
  dot(ctx, cx + 1, 191, C.coal);

  // Scarf band and tail.
  rect(ctx, 172, 193, 19, 3, C.red);
  rect(ctx, 172, 193, 19, 1, C.redLight);
  rect(ctx, 173, 196, 17, 1, C.redDeep);
  rect(ctx, 188, 195, 4, 3, C.red);
  rect(ctx, 190, 197, 3, 6, C.red);
  rect(ctx, 191, 203, 2, 3, C.red);
  rect(ctx, 192, 197, 1, 5, C.redDeep);
  dot(ctx, 192, 205, C.redDeep);
  dot(ctx, 191, 206, C.red);

  // Top hat.
  rect(ctx, 175, 169, 13, 10, C.woodDark);
  rect(ctx, 170, 179, 23, 3, C.woodDark);
  rect(ctx, 175, 169, 13, 1, "#4a3b33");
  rect(ctx, 176, 170, 1, 8, "#3f332d");
  rect(ctx, 175, 175, 13, 3, C.red);
  rect(ctx, 175, 175, 13, 1, C.redLight);
  rect(ctx, 170, 179, 23, 1, "#46372f");
  rect(ctx, 170, 182, 23, 1, C.woodDeep);
  // Snow dusting on the brim.
  rect(ctx, 168, 178, 6, 2, C.snowBody);
  rect(ctx, 170, 177, 4, 1, C.snowBodyHi);

  // Fresh snow around the base.
  rect(ctx, 168, 227, 27, 1, C.snowLowHi);
  rect(ctx, 171, 228, 21, 1, C.snowMidShade);
}

function paintLantern(ctx) {
  const cx = 265;
  rect(ctx, 259, 202, 13, 3, C.stone);
  rect(ctx, 259, 202, 13, 1, C.stoneLight);
  rect(ctx, 262, 181, 6, 21, "#202726");
  rect(ctx, 262, 181, 1, 21, "#49554f");
  rect(ctx, 267, 181, 1, 21, "#121716");

  // Lantern cap and warm glass.
  rect(ctx, 260, 161, 10, 3, C.woodDark);
  rect(ctx, 258, 164, 14, 2, C.woodDark);
  rect(ctx, 260, 166, 10, 11, C.woodDark);
  rect(ctx, 262, 167, 6, 9, C.windowMid);
  rect(ctx, 263, 168, 4, 7, C.window);
  rect(ctx, 264, 169, 2, 4, C.windowBright);
  rect(ctx, 264, 167, 1, 9, C.woodDark);
  rect(ctx, 262, 172, 6, 1, C.woodDark);
  rect(ctx, 262, 177, 6, 2, C.woodDark);

  // Snow on top.
  rect(ctx, 258, 157, 14, 3, C.snowBody);
  rect(ctx, 260, 156, 10, 1, C.snowBodyHi);
  rect(ctx, 259, 160, 12, 1, C.snowBodyShade);
  rect(ctx, 261, 181, 8, 2, C.snowBody);
  rect(ctx, 263, 183, 4, 1, C.snowBodyShade);
}

function paintFootprints(ctx) {
  const steps = [
    [224, 266], [236, 261], [244, 254], [255, 249], [264, 242], [275, 237],
    [284, 230], [296, 225], [306, 217], [317, 212], [326, 205], [334, 201],
  ];
  steps.forEach(([x, y], index) => {
    const side = index % 2 === 0 ? -2 : 2;
    const ox = x + side;
    rect(ctx, ox, y - 1, 4, 1, C.snowLowHi);
    rect(ctx, ox, y, 4, 2, "#88a4a0");
    dot(ctx, ox + 1, y + 1, "#75928f");
    dot(ctx, ox + 3, y + 1, "#75928f");
  });
}

// ---------------------------------------------------------------------------
// Dynamic pieces
// ---------------------------------------------------------------------------

const TWINKLE_SPOTS = [
  [32, 22], [88, 18], [132, 44], [190, 14], [238, 34], [294, 20],
  [356, 40], [412, 22], [452, 58], [122, 82], [388, 86], [252, 78],
];

function makeStars(rng) {
  const stars = [];
  TWINKLE_SPOTS.forEach(([x, y], index) => {
    stars.push({
      x, y, color: index % 3 === 0 ? C.starGold : C.star, twinkle: true,
      phase: index * 1.37, speed: 1.1 + (index % 4) * 0.28,
    });
  });

  let attempts = 0;
  while (stars.length < 62 && attempts < 400) {
    attempts += 1;
    const x = randInt(rng, 5, W - 6);
    const y = randInt(rng, 5, 112);
    const moonDist = Math.hypot(x - 46, y - 42);
    if (moonDist < 31) continue;
    if (TWINKLE_SPOTS.some(([tx, ty]) => Math.hypot(x - tx, y - ty) < 10)) continue;
    if (stars.some((star) => star.x === x && star.y === y)) continue;
    const pick = rng();
    stars.push({
      x, y, color: pick < 0.68 ? C.starDim : pick < 0.92 ? C.star : C.starGold,
      twinkle: false,
    });
  }
  return stars;
}

function paintStars(ctx, stars) {
  for (const star of stars) {
    if (star.twinkle) continue;
    dot(ctx, star.x, star.y, star.color);
  }
  for (const star of TWINKLE_SPOTS) {
    dot(ctx, star[0], star[1], C.starDim);
  }
}

function makeFlakes(rng) {
  const flakes = [];
  const layers = [
    { count: 22, minSpeed: 6, maxSpeed: 11, size: 1, alpha: 0.55, color: "#b9cbc8", drift: 2, sway: 5 },
    { count: 16, minSpeed: 13, maxSpeed: 20, size: 2, alpha: 0.8, color: "#e8ebe0", drift: 4, sway: 9 },
    { count: 7, minSpeed: 22, maxSpeed: 30, size: 2, alpha: 0.9, color: "#fff9ec", drift: 6, sway: 12 },
  ];
  for (const layer of layers) {
    for (let i = 0; i < layer.count; i += 1) {
      flakes.push({
        x0: rng() * (W + 8),
        y0: rng() * (H + 8),
        fallSpeed: layer.minSpeed + rng() * (layer.maxSpeed - layer.minSpeed),
        drift: (rng() - 0.5) * layer.drift * 2,
        swayAmp: 2 + rng() * layer.sway,
        swaySpeed: 0.7 + rng() * 1.4,
        phase: rng() * Math.PI * 2,
        size: layer.size === 2 && layer.minSpeed > 20 && rng() < 0.35 ? 3 : layer.size,
        alpha: layer.alpha,
        color: layer.color,
      });
    }
  }
  return flakes;
}

function wrap(value, max) {
  const wrapped = value % max;
  return wrapped < 0 ? wrapped + max : wrapped;
}

function drawTwinklingStars(ctx, time) {
  TWINKLE_SPOTS.forEach(([x, y], index) => {
    const spot = { phase: index * 1.37, speed: 1.1 + (index % 4) * 0.28 };
    const pulse = 0.5 + 0.5 * Math.sin(time * spot.speed + spot.phase);
    if (pulse < 0.35) return;
    ctx.globalAlpha = 0.3 + 0.7 * pulse;
    const color = index % 3 === 0 ? C.starGold : C.star;
    rect(ctx, x, y, 1, 1, color);
    if (pulse > 0.55) {
      dot(ctx, x - 2, y, color);
      dot(ctx, x + 2, y, color);
      dot(ctx, x, y - 2, color);
      dot(ctx, x, y + 2, color);
    }
    if (pulse > 0.82) {
      dot(ctx, x - 4, y, color);
      dot(ctx, x + 4, y, color);
      dot(ctx, x, y - 4, color);
      dot(ctx, x, y + 4, color);
    }
  });
  ctx.globalAlpha = 1;
}

function wireY(x) {
  return 149 + Math.round(3.4 * Math.sin((Math.PI * (x - 280)) / 126));
}

function drawFairyLights(ctx, time) {
  for (let x = 280; x <= 406; x += 1) dot(ctx, x, wireY(x), "#1c130f");

  const bulbs = [];
  for (let x = 283, i = 0; x <= 403; x += 10, i += 1) bulbs.push([x, i]);
  for (const [x, i] of bulbs) {
    const y = wireY(x);
    const palette = LIGHT_COLORS[i % LIGHT_COLORS.length];
    const brightness = 0.5 + 0.5 * Math.sin(time * 2.15 + i * 1.31);
    const glowAlpha = 0.06 + brightness * 0.13;

    ctx.fillStyle = `rgba(${palette.glow}, ${glowAlpha})`;
    ctx.fillRect(x - 4, y - 2, 8, 8);
    ctx.fillStyle = `rgba(${palette.glow}, ${glowAlpha * 0.6})`;
    ctx.fillRect(x - 6, y - 4, 12, 12);

    rect(ctx, x - 1, y + 1, 2, 2, brightness < 0.42 ? palette.off : palette.on);
    if (brightness > 0.68) dot(ctx, x - 1, y + 1, "#fff6d5");
    else if (brightness > 0.5) dot(ctx, x - 1, y + 1, "#d7c8a0");
  }
  ctx.globalAlpha = 1;
}

function drawCabinGlow(ctx, time) {
  const flicker = 0.5 + 0.5 * Math.sin(time * 1.25);
  const windows = [[310, 169], [376, 169]];
  for (const [cx, cy] of windows) {
    for (let ring = 1; ring <= 3; ring += 1) {
      const alpha = (0.022 + 0.018 * flicker) * (1 - (ring - 1) * 0.22);
      ctx.fillStyle = `rgba(255, 198, 106, ${alpha})`;
      const grow = ring * 3;
      ctx.fillRect(cx - 12 - grow, cy - 11 - grow, 24 + grow * 2, 22 + grow * 2);
    }
  }
  ctx.globalAlpha = 1;

  // The lantern breathes a little too.
  const pulse = 0.5 + 0.5 * Math.sin(time * 2.4 + 0.8);
  for (let ring = 1; ring <= 3; ring += 1) {
    const alpha = (0.04 + 0.035 * pulse) * (1 - (ring - 1) * 0.25);
    ctx.fillStyle = `rgba(255, 190, 92, ${alpha})`;
    const grow = ring * 3;
    ctx.fillRect(265 - 5 - grow, 170 - 5 - grow, 10 + grow * 2, 10 + grow * 2);
  }
}

function drawSmoke(ctx, time) {
  const puffs = 7;
  for (let i = 0; i < puffs; i += 1) {
    const p = (time * 0.1 + i / puffs) % 1;
    const x = Math.round(367 + p * 16 + Math.sin(p * 7 + i * 1.9) * 3);
    const y = Math.round(99 - p * 42);
    const alpha = (p < 0.15 ? p / 0.15 : 1 - p) * 0.38;
    ctx.fillStyle = `rgba(190, 204, 200, ${alpha})`;
    ctx.fillRect(x, y, 2, 2);
    if (p > 0.22) ctx.fillRect(x + 2, y - 1, 2, 2);
    if (p > 0.45) ctx.fillRect(x - 1, y - 2, 2, 2);
    if (p > 0.62) ctx.fillRect(x + 1, y - 3, 3, 2);
    if (p > 0.8) ctx.fillRect(x + 3, y - 1, 2, 2);
  }
}

function drawSnowfall(ctx, time, flakes) {
  for (const flake of flakes) {
    const y = wrap(flake.y0 + time * flake.fallSpeed, H + 8) - 4;
    const x = wrap(
      flake.x0 + time * flake.drift + Math.sin(time * flake.swaySpeed + flake.phase) * flake.swayAmp,
      W + 8,
    ) - 4;
    ctx.globalAlpha = flake.alpha;
    const rx = Math.round(x);
    const ry = Math.round(y);
    rect(ctx, rx, ry, flake.size, flake.size, flake.color);
    if (flake.size === 3) {
      rect(ctx, rx - 1, ry + 1, 1, 1, flake.color);
      rect(ctx, rx + 3, ry + 1, 1, 1, flake.color);
    }
  }
  ctx.globalAlpha = 1;
}

function drawShootingStar(ctx, time) {
  const local = (time + 11) % 18;
  if (local < 1 || local > 1.75) return;
  const t = (local - 1) / 0.75;
  const headX = 250 + t * 140;
  const headY = 22 + t * 46;
  for (let i = 0; i < 9; i += 1) {
    const alpha = (1 - i / 9) * 0.85 * (1 - t * 0.55);
    if (alpha <= 0.02) continue;
    dot(
      ctx,
      Math.round(headX - i * 2.2),
      Math.round(headY - i * 0.72),
      `rgba(243, 230, 200, ${alpha})`,
    );
  }
  rect(ctx, Math.round(headX), Math.round(headY), 2, 2, "rgba(255, 250, 232, 0.95)");
}

// ---------------------------------------------------------------------------

export function createOpeningScene(document, { reducedMotion = false } = {}) {
  const backdrop = document.createElement("canvas");
  backdrop.width = W;
  backdrop.height = H;
  const bctx = backdrop.getContext("2d", { alpha: false });
  if (!bctx) throw new Error("This browser cannot draw the opening scene.");
  bctx.imageSmoothingEnabled = false;

  const rng = mulberry32(0xc0ffee);
  const stars = makeStars(rng);
  const flakes = makeFlakes(rng);

  paintSky(bctx);
  paintMoon(bctx);
  paintStars(bctx, stars);
  paintMountain(
    bctx,
    [[0, 124], [24, 120], [48, 126], [74, 116], [96, 108], [112, 104], [128, 114], [146, 117], [168, 124], [192, 120], [216, 128], [248, 124], [272, 131], [300, 128], [332, 132], [366, 124], [396, 128], [422, 132], [448, 123], [480, 128]],
    168, C.mountainFar, 119, C.mountainSnow, C.mountainSnowHi,
  );
  paintMountain(
    bctx,
    [[0, 139], [38, 134], [76, 137], [118, 131], [160, 135], [206, 138], [248, 134], [286, 138], [330, 134], [366, 137], [402, 134], [438, 137], [480, 133]],
    166, C.mountainNear, 134, C.mountainNearSnow, C.mountainNearSnow,
  );
  paintFarForest(bctx, rng);

  fillSnowLayer(bctx, HILL_FAR, C.snowFar, C.snowFarHi, C.snowFarShade);
  fillSnowLayer(bctx, SNOW_MID, C.snowMid, C.snowMidHi, C.snowMidShade);
  paintSnowTexture(bctx, rng, SNOW_MID, SNOW_FRONT, 15, "#a9beb8", "#e2e4d8");
  paintSnowTexture(bctx, rng, HILL_FAR, SNOW_MID, 8, C.snowFarShade, C.snowFarHi);

  // Midground pines.
  drawSpruce(bctx, 82, 188, 102, 28, PINE_MID, { seed: 11 });
  drawSpruce(bctx, 36, 186, 74, 20, PINE_MID, { seed: 13 });
  drawSpruce(bctx, 124, 187, 62, 18, PINE_MID, { seed: 17 });
  drawSpruce(bctx, 238, 188, 42, 12, PINE_MID, { seed: 19 });
  drawSpruce(bctx, 448, 186, 84, 23, PINE_MID, { seed: 23 });
  drawSpruce(bctx, 472, 190, 98, 26, PINE_MID, { seed: 29 });

  paintCabin(bctx);
  paintWarmPools(bctx);
  paintSnowman(bctx);
  paintLantern(bctx);

  fillSnowLayer(bctx, SNOW_FRONT, C.snowLow, C.snowLowHi, C.snowLowShade);
  paintSnowTexture(bctx, rng, SNOW_FRONT, [[0, 272], [480, 272]], 12, "#b4c6c0", C.snowLowHi);
  drawSpruce(bctx, 26, 300, 112, 34, PINE_FG, { seed: 31, berries: true });
  drawSpruce(bctx, 76, 304, 78, 23, PINE_FG, { seed: 37, berries: true });
  drawSpruce(bctx, 454, 300, 112, 34, PINE_FG, { seed: 43, berries: true });
  drawSpruce(bctx, 408, 304, 64, 19, PINE_FG, { seed: 47 });
  paintFootprints(bctx);

  return {
    animated: !reducedMotion,
    draw(ctx, time = 0) {
      ctx.imageSmoothingEnabled = false;
      ctx.globalAlpha = 1;
      ctx.drawImage(backdrop, 0, 0);
      drawCabinGlow(ctx, time);
      drawFairyLights(ctx, time);
      drawSmoke(ctx, time);
      if (!reducedMotion) {
        drawTwinklingStars(ctx, time);
        drawShootingStar(ctx, time);
      }
      drawSnowfall(ctx, time, flakes);
    },
  };
}
