/** Draws the little visitor who walks around the cabin. */

const V = Object.freeze({
  skin: "#e9b98f",
  skinShade: "#c98f6b",
  cheek: "#df9277",
  hair: "#5a3524",
  hairHi: "#7a4a30",
  hairDark: "#3f261a",
  hat: "#e6d6b4",
  hatHi: "#f7eedb",
  hatShade: "#c3ae87",
  hatRed: "#9e3b32",
  hatRedHi: "#c45a4a",
  hatRedDark: "#722922",
  pom: "#b1473b",
  pomHi: "#d46a58",
  coat: "#2f5a3e",
  coatHi: "#46774f",
  coatShade: "#1d3b2a",
  coatDeep: "#13271d",
  trim: "#e6d6b4",
  trimShade: "#c3ae87",
  scarf: "#a53f35",
  scarfHi: "#c95d4f",
  scarfDark: "#7d2e27",
  button: "#e0a84b",
  trouser: "#2a1c15",
  boot: "#2b1a13",
  bootHi: "#4a3020",
  bootDark: "#1a0f0a",
  eye: "#1b110c",
});

const SPRITE_WIDTH = 13;
const SPRITE_HEIGHT = 18;

function createPainter(ctx, cx, top, flip) {
  return function put(col, row, width, height, color) {
    const mapped = flip ? SPRITE_WIDTH - 1 - (col + width - 1) : col;
    ctx.fillStyle = color;
    ctx.fillRect(cx - 6 + mapped, top + row, width, height);
  };
}

function drawShadow(ctx, cx, baseY) {
  ctx.fillStyle = "rgba(14, 8, 5, 0.4)";
  for (let dy = -2; dy <= 2; dy += 1) {
    const span = dy === -2 || dy === 2 ? 3 : dy === 0 ? 6 : 5;
    ctx.fillRect(cx - span, baseY - 1 + dy, span * 2 + 1, 1);
  }
}

function drawUpright(ctx, cx, top, back, stepFrame) {
  const put = createPainter(ctx, cx, top, false);
  const px = (col, row, color) => put(col, row, 1, 1, color);
  const run = (col, row, width, color) => put(col, row, width, 1, color);

  // Legs and boots first, so the coat hem sits over them.
  const leftLift = stepFrame === 0 ? -1 : 0;
  const rightLift = stepFrame === 1 ? -1 : 0;
  put(4, 16 + leftLift, 2, 1, V.trouser);
  put(3, 17 + leftLift, 3, 1, V.boot);
  px(4, 17 + leftLift, V.bootHi);
  put(7, 16 + rightLift, 2, 1, V.trouser);
  put(7, 17 + rightLift, 3, 1, V.boot);
  px(8, 17 + rightLift, V.bootHi);

  // Knitted hat with a red band and pom-pom.
  px(5, 0, V.pom);
  px(6, 0, V.pomHi);
  px(7, 0, V.pom);
  run(4, 1, 5, V.hat);
  px(4, 1, V.hatHi);
  px(8, 1, V.hatShade);
  run(3, 2, 7, V.hat);
  px(3, 2, V.hatHi);
  px(9, 2, V.hatShade);
  run(2, 3, 9, V.hatRed);
  px(3, 3, V.hatRedHi);
  px(4, 3, V.hatRedHi);
  px(9, 3, V.hatRedDark);
  px(10, 3, V.hatRedDark);

  if (back) {
    run(2, 4, 9, V.hair);
    px(4, 4, V.hairHi);
    px(5, 4, V.hairHi);
    run(2, 5, 9, V.hair);
    px(6, 5, V.hairHi);
    px(9, 5, V.hairDark);
    run(2, 6, 9, V.hair);
    px(2, 6, V.hairDark);
    px(9, 6, V.hairDark);
    px(7, 6, V.hairDark);
  } else {
    px(2, 4, V.hair);
    run(3, 4, 7, V.skin);
    px(10, 4, V.hair);
    px(2, 5, V.hair);
    px(3, 5, V.skin);
    px(4, 5, V.eye);
    run(5, 5, 3, V.skin);
    px(8, 5, V.eye);
    px(9, 5, V.skin);
    px(10, 5, V.hair);
    px(2, 6, V.hair);
    px(3, 6, V.cheek);
    run(4, 6, 2, V.skin);
    px(6, 6, V.skinShade);
    run(7, 6, 2, V.skin);
    px(9, 6, V.cheek);
    px(10, 6, V.hair);
  }

  // Scarf wrap.
  run(2, 7, 9, V.scarf);
  run(3, 7, 2, V.scarfHi);
  run(9, 7, 2, V.scarfDark);

  // Shoulders and coat.
  run(2, 8, 9, V.coat);
  run(3, 8, 2, V.coatHi);
  run(9, 8, 2, V.coatShade);

  for (let row = 9; row <= 13; row += 1) {
    run(3, row, 7, V.coat);
    px(3, row, V.coatHi);
    px(8, row, V.coatShade);
    px(9, row, V.coatShade);
    if (row <= 12) {
      run(1, row, 2, V.coat);
      px(1, row, V.coatHi);
      px(2, row, V.coatShade);
      run(10, row, 2, V.coat);
      px(11, row, V.coatShade);
    }
  }

  // Scarf knot and hanging ends on the chest or back.
  px(5, 8, V.scarf);
  px(6, 8, V.scarf);
  px(7, 8, V.scarfDark);
  px(5, 9, V.scarf);
  px(7, 9, V.scarfDark);
  px(5, 10, V.scarfDark);
  px(7, 10, V.scarfDark);

  // Placket or back seam, with brass buttons on the front.
  for (let row = 11; row <= 14; row += 1) px(6, row, V.coatShade);
  if (!back) {
    px(6, 11, V.button);
    px(6, 13, V.button);
  }

  // Cuffs, hands, coat hem.
  run(1, 13, 2, V.trim);
  px(2, 13, V.trimShade);
  run(10, 13, 2, V.trim);
  px(11, 13, V.trimShade);
  run(1, 14, 2, V.skin);
  px(2, 14, V.skinShade);
  run(10, 14, 2, V.skin);
  px(11, 14, V.skinShade);
  run(3, 14, 7, V.coatShade);
  px(3, 14, V.coat);
  run(3, 15, 7, V.trim);
  px(8, 15, V.trimShade);
  px(9, 15, V.trimShade);
}

function drawSide(ctx, cx, top, flip, stepFrame) {
  const put = createPainter(ctx, cx, top, flip);
  const px = (col, row, color) => put(col, row, 1, 1, color);
  const run = (col, row, width, color) => put(col, row, width, 1, color);

  const backLift = stepFrame === 1 ? -1 : 0;
  const frontLift = stepFrame === 0 ? -1 : 0;
  put(4, 16 + backLift, 2, 1, V.trouser);
  put(4, 17 + backLift, 4, 1, V.boot);
  px(5, 17 + backLift, V.bootHi);
  put(7, 16 + frontLift, 2, 1, V.trouser);
  put(7, 17 + frontLift, 5, 1, V.boot);
  px(8, 17 + frontLift, V.bootHi);
  px(11, 17 + frontLift, V.bootDark);

  // Hat.
  px(5, 0, V.pom);
  px(6, 0, V.pomHi);
  px(7, 0, V.pom);
  run(4, 1, 6, V.hat);
  px(4, 1, V.hatHi);
  px(9, 1, V.hatShade);
  run(3, 2, 8, V.hat);
  px(3, 2, V.hatHi);
  px(10, 2, V.hatShade);
  run(2, 3, 10, V.hatRed);
  px(3, 3, V.hatRedHi);
  px(4, 3, V.hatRedHi);
  px(10, 3, V.hatRedDark);
  px(11, 3, V.hatRedDark);

  // Profile with one eye and a nose.
  run(3, 4, 2, V.hair);
  run(5, 4, 5, V.skin);
  run(3, 5, 2, V.hair);
  run(5, 5, 2, V.skin);
  px(7, 5, V.eye);
  run(8, 5, 2, V.skin);
  px(10, 5, V.skin);
  run(3, 6, 2, V.hair);
  px(5, 6, V.cheek);
  run(6, 6, 4, V.skin);

  // Scarf wrap and tail down the back.
  run(2, 7, 8, V.scarf);
  px(2, 7, V.scarfDark);
  run(3, 7, 2, V.scarfHi);
  run(8, 7, 2, V.scarfDark);
  px(2, 8, V.scarfHi);
  px(2, 9, V.scarf);
  px(2, 10, V.scarf);
  px(2, 11, V.scarfDark);

  // Coat body.
  run(3, 8, 7, V.coat);
  px(3, 8, V.coatHi);
  run(8, 8, 2, V.coatShade);
  for (let row = 9; row <= 13; row += 1) {
    run(3, row, 7, V.coat);
    px(3, row, V.coatHi);
    run(8, row, 2, V.coatShade);
  }

  // Near arm.
  for (let row = 9; row <= 12; row += 1) {
    run(6, row, 3, V.coat);
    px(6, row, V.coatHi);
    px(8, row, V.coatShade);
  }
  run(6, 13, 3, V.trim);
  px(8, 13, V.trimShade);
  run(6, 14, 3, V.skin);
  px(8, 14, V.skinShade);

  // Buttons and hem.
  px(9, 11, V.button);
  px(9, 13, V.button);
  run(3, 15, 7, V.trim);
  px(8, 15, V.trimShade);
  px(9, 15, V.trimShade);
}

export function drawVisitor(
  ctx,
  { x, y, facing = "down", moving = false, walkTime = 0, reducedMotion = false } = {},
) {
  const cx = Math.round(x);
  const baseY = Math.round(y);
  drawShadow(ctx, cx, baseY);

  const stepFrame =
    moving && !reducedMotion ? Math.floor(walkTime * 8) % 2 : -1;
  const bob = stepFrame === 1 ? -1 : 0;
  const top = baseY - SPRITE_HEIGHT + bob;

  if (facing === "left" || facing === "right") {
    drawSide(ctx, cx, top, facing === "left", stepFrame);
  } else {
    drawUpright(ctx, cx, top, facing === "up", stepFrame);
  }
}
