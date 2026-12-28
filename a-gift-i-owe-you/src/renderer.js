import { VIEW } from "./config.js?v=11";

/**
 * Owns the pixel canvas and a fixed 30 fps drawing loop.
 * The scene is drawn at 480x270 and scaled with nearest-neighbor CSS.
 */
export function createRenderer(canvas, { reducedMotion = false } = {}) {
  if (!(canvas instanceof HTMLCanvasElement)) {
    throw new TypeError("The scene canvas is missing.");
  }

  const context = canvas.getContext("2d", { alpha: false });
  if (!context) {
    throw new Error("This browser cannot draw the scene canvas.");
  }

  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  context.imageSmoothingEnabled = false;

  let scene = null;
  let running = false;
  let frameId = 0;
  let lastTime = 0;
  let elapsed = 0;

  function drawFrame() {
    if (!scene) return;
    context.globalAlpha = 1;
    scene.draw(context, elapsed);
  }

  function tick(now) {
    if (!running) return;
    frameId = requestAnimationFrame(tick);

    const delta = now - lastTime;
    if (delta < 30) return; // About 30 fps is plenty for soft snowfall.
    lastTime = now;
    elapsed += Math.min(delta, 100) / 1000;
    drawFrame();
  }

  function setScene(nextScene) {
    scene = nextScene;
    drawFrame();
  }

  function start() {
    if (running) return;
    running = true;

    if (reducedMotion || !scene || scene.animated === false) {
      drawFrame();
      return;
    }

    lastTime = performance.now();
    frameId = requestAnimationFrame(tick);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(frameId);
  }

  // Draws one frame on demand. Used when reduced motion stops the 30 fps loop.
  function redraw() {
    drawFrame();
  }

  return {
    setScene,
    start,
    stop,
    drawFrame,
    redraw,
    get isRunning() {
      return running;
    },
  };
}
