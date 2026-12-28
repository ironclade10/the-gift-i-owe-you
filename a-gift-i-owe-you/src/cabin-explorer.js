import { TREE_FOOTPRINT, isNearGifts } from "./christmas-tree.js?v=11";
import { VIEW } from "./config.js?v=11";
import { drawVisitor } from "./visitor-sprite.js?v=11";

const W = VIEW.width;
const H = VIEW.height;

/** Floor area where the visitor can stand, in world pixels. */
export const WALK_BOUNDS = Object.freeze({ minX: 26, maxX: 454, minY: 212, maxY: 260 });
export const START_POSITION = Object.freeze({ x: 248, y: 232, facing: "down" });

const VECTORS = Object.freeze({
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
});
const FACINGS = ["up", "down", "left", "right"];

const SPEED_X = 58;
const SPEED_Y = 40;
const NUDGE_X = 14;
const NUDGE_Y = 9;
const ZOOM_IN_HOLD = 0.11;
const ZOOM_OUT_HOLD = 0.085;
const CAMERA_EASE = 7;

// Integer-friendlier crops keep the zoomed pixels crisp.
const ZOOM_STEPS = Object.freeze([
  { zoom: 1, w: 480, h: 270 },
  { zoom: 1.5, w: 320, h: 180 },
  { zoom: 2, w: 240, h: 135 },
]);

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/** True where the visitor would stand inside the Christmas tree. */
function blockedByTree(nx, ny) {
  return (
    nx > TREE_FOOTPRINT.minX &&
    nx < TREE_FOOTPRINT.maxX &&
    ny < TREE_FOOTPRINT.maxY
  );
}

/**
 * Holds the visitor and camera state for the cabin.
 * Normal mode walks with held directions. Reduced motion uses single nudges
 * and snaps the camera, with no zoom animation.
 */
export function createCabinExplorer({
  reducedMotion = false,
  onViewChange = () => {},
  onNearGiftsChange = () => {},
} = {}) {
  let x = START_POSITION.x;
  let y = START_POSITION.y;
  let facing = START_POSITION.facing;
  let overview = true;
  let zoomStep = 0;
  let zoomClock = 0;
  let cameraX = W / 2;
  let moving = false;
  let walkTime = 0;
  let nearGifts = isNearGifts(x, y);
  const pressed = new Set();

  function clampX(value) {
    return clamp(value, WALK_BOUNDS.minX, WALK_BOUNDS.maxX);
  }

  function clampY(value) {
    return clamp(value, WALK_BOUNDS.minY, WALK_BOUNDS.maxY);
  }

  // Moves one axis at a time, so the visitor slides around the tree instead
  // of passing through it.
  function resolveMove(fromX, fromY, toX, toY) {
    let nx = fromX;
    let ny = fromY;
    if (toX !== fromX && !blockedByTree(toX, fromY)) nx = toX;
    if (toY !== fromY && !blockedByTree(nx, toY)) ny = toY;
    return { x: nx, y: ny };
  }

  function refreshNearGifts() {
    const near = isNearGifts(x, y);
    if (near === nearGifts) return;
    nearGifts = near;
    onNearGiftsChange(near);
  }

  function cameraTarget(step = zoomStep) {
    const view = ZOOM_STEPS[step];
    return clamp(x, view.w / 2, W - view.w / 2);
  }

  function snapCamera() {
    cameraX = cameraTarget();
  }

  function updateFacing(dx, dy) {
    if (dx === 0 && dy === 0) return;
    if (Math.abs(dy) > Math.abs(dx)) facing = dy < 0 ? "up" : "down";
    else facing = dx < 0 ? "left" : "right";
  }

  function setOverview(next) {
    const wantsOverview = Boolean(next);
    const changed = overview !== wantsOverview;
    overview = wantsOverview;
    if (overview) pressed.clear();
    if (reducedMotion) {
      zoomStep = overview ? 0 : 2;
      zoomClock = 0;
      snapCamera();
    }
    if (changed) onViewChange(overview);
  }

  function nudge(direction) {
    const vector = VECTORS[direction];
    if (!vector) return;
    const nextX = vector.x ? clampX(x + vector.x * NUDGE_X) : x;
    const nextY = vector.y ? clampY(y + vector.y * NUDGE_Y) : y;
    const moved = resolveMove(x, y, nextX, nextY);
    if (moved.x !== x || moved.y !== y) {
      x = moved.x;
      y = moved.y;
      updateFacing(vector.x, vector.y);
    }
    refreshNearGifts();
  }

  /** Call on key or pointer press. Leaves the overview on first use. */
  function moveStart(direction) {
    if (!VECTORS[direction]) return;
    if (overview) setOverview(false);
    if (reducedMotion) {
      nudge(direction);
      snapCamera();
      return;
    }
    pressed.add(direction);
  }

  function moveEnd(direction) {
    pressed.delete(direction);
  }

  function releaseAll() {
    pressed.clear();
  }

  /** One small step, used by keyboard activation of the on-screen pad. */
  function step(direction) {
    if (!VECTORS[direction]) return;
    if (overview) setOverview(false);
    nudge(direction);
    if (reducedMotion) {
      snapCamera();
    } else {
      cameraX += (cameraTarget() - cameraX) * 0.35;
    }
  }

  function toggleOverview() {
    setOverview(!overview);
  }

  function update(dt) {
    if (reducedMotion) return;
    const delta = Math.min(0.1, Math.max(0, dt));

    // Animate zoom in and out in clean 1x -> 1.5x -> 2x steps.
    const targetStep = overview ? 0 : 2;
    if (zoomStep !== targetStep) {
      zoomClock += delta;
      const hold = targetStep > zoomStep ? ZOOM_IN_HOLD : ZOOM_OUT_HOLD;
      while (zoomClock >= hold && zoomStep !== targetStep) {
        zoomClock -= hold;
        zoomStep += targetStep > zoomStep ? 1 : -1;
      }
    } else {
      zoomClock = 0;
    }

    let dx = 0;
    let dy = 0;
    if (!overview) {
      for (const direction of pressed) {
        dx += VECTORS[direction].x;
        dy += VECTORS[direction].y;
      }
      dx = Math.sign(dx);
      dy = Math.sign(dy);
    }

    const previousX = x;
    const previousY = y;
    if (dx !== 0 || dy !== 0) {
      const scale = dx !== 0 && dy !== 0 ? Math.SQRT1_2 : 1;
      const nextX = clampX(x + dx * SPEED_X * scale * delta);
      const nextY = clampY(y + dy * SPEED_Y * scale * delta);
      const moved = resolveMove(x, y, nextX, nextY);
      x = moved.x;
      y = moved.y;
      updateFacing(dx, dy);
    }

    moving = x !== previousX || y !== previousY;
    if (moving) walkTime += delta;
    else walkTime = 0;
    refreshNearGifts();

    const target = cameraTarget();
    const ease = 1 - Math.exp(-CAMERA_EASE * delta);
    cameraX += (target - cameraX) * ease;
    if (Math.abs(target - cameraX) < 0.05) cameraX = target;
  }

  function getCamera() {
    const view = ZOOM_STEPS[zoomStep];
    return {
      sx: clamp(Math.round(cameraX - view.w / 2), 0, W - view.w),
      sy: H - view.h,
      sw: view.w,
      sh: view.h,
      zoom: view.zoom,
    };
  }

  function getState() {
    return {
      x,
      y,
      facing,
      moving,
      overview,
      zoomStep,
      zoom: ZOOM_STEPS[zoomStep].zoom,
      walkTime,
      cameraX,
      nearGifts,
      camera: getCamera(),
    };
  }

  function restore(snapshot) {
    if (!snapshot) return;
    x = clampX(Number.isFinite(snapshot.x) ? snapshot.x : START_POSITION.x);
    y = clampY(Number.isFinite(snapshot.y) ? snapshot.y : START_POSITION.y);
    if (FACINGS.includes(snapshot.facing)) facing = snapshot.facing;
    overview = snapshot.overview !== false;
    pressed.clear();
    moving = false;
    walkTime = 0;
    zoomClock = 0;
    zoomStep = overview ? 0 : 2;
    snapCamera();
    refreshNearGifts();
  }

  function draw(ctx, time = 0) {
    drawVisitor(ctx, { x, y, facing, moving, walkTime, reducedMotion, time });
  }

  return {
    moveStart,
    moveEnd,
    releaseAll,
    step,
    toggleOverview,
    setOverview,
    update,
    draw,
    getCamera,
    getState,
    restore,
    isOverview: () => overview,
    isNearGifts: () => nearGifts,
  };
}
