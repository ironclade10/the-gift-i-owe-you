import { createAudio } from "./audio.js?v=11";
import { createCabinScene } from "./cabin-scene.js?v=11";
import { GIFT_OPEN_MS, GIFTS, hitGift } from "./christmas-tree.js?v=11";
import { VIEW } from "./config.js?v=11";
import { getLetter } from "./letters.js?v=11";
import { createOpeningScene } from "./opening-scene.js?v=11";
import { createRenderer } from "./renderer.js?v=11";
import { createInitialState, SCREENS } from "./state.js?v=11";
import { createUI } from "./ui.js?v=11";
import { cleanDisplayName, isApprovedVisitor } from "./visitor.js?v=11";

const KEY_DIRECTIONS = Object.freeze({
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  w: "up",
  a: "left",
  s: "down",
  d: "right",
  W: "up",
  A: "left",
  S: "down",
  D: "right",
});

const REDUCED_KEY_REPEAT_MS = 70;

/** Wires state, rendering, interface and audio together. */
export function createApp(document) {
  const window = document.defaultView;
  const state = createInitialState();
  const ui = createUI(document);
  const audio = createAudio();

  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = document.getElementById("scene");
  let renderer = null;
  let scene = null;
  let lastReducedKeyStep = 0;
  let opening = null; // { id, start } while a gift plays its opening animation
  let openingTimer = 0;

  function mountScene(screen, reducedMotion, restoreState = null) {
    if (renderer) renderer.stop();
    if (screen === SCREENS.CABIN) {
      const cabin = createCabinScene(document, {
        reducedMotion,
        onViewChange: (overview) => ui.setCameraMode(overview),
        onNearGiftsChange: handleNearGiftsChange,
        getSelectedGift: () => state.selectedGift,
        getOpenedGifts: () => state.openedGifts,
        getOpeningGift: () =>
          opening
            ? {
                id: opening.id,
                progress: Math.min(1, (window.performance.now() - opening.start) / GIFT_OPEN_MS),
              }
            : null,
      });
      scene = cabin;
      if (restoreState) cabin.explorer.restore(restoreState);
      ui.setCameraMode(cabin.explorer.isOverview());
      ui.setNearGifts(cabin.explorer.isNearGifts());
      ui.setSelectedGift(state.selectedGift);
    } else {
      scene = createOpeningScene(document, { reducedMotion });
    }
    renderer = createRenderer(canvas, { reducedMotion });
    renderer.setScene(scene);
    renderer.start();
  }

  function explorer() {
    return scene && scene.explorer ? scene.explorer : null;
  }

  function redrawIfStill() {
    if (motionQuery.matches && renderer) renderer.redraw();
  }

  // The gift bar shows only while the visitor stands near the tree.
  function handleNearGiftsChange(near) {
    if (!near && state.selectedGift) {
      state.selectedGift = null;
      ui.setSelectedGift(null);
    }
    ui.setNearGifts(near);
  }

  try {
    mountScene(SCREENS.OPENING, motionQuery.matches);
  } catch (error) {
    console.error(error);
    ui.showFallback();
  }

  if (motionQuery.addEventListener) {
    motionQuery.addEventListener("change", (event) => {
      const visualScreen =
        state.screen === SCREENS.CABIN ? SCREENS.CABIN : SCREENS.OPENING;
      const previous =
        visualScreen === SCREENS.CABIN && explorer() ? explorer().getState() : null;
      try {
        mountScene(visualScreen, event.matches, previous);
      } catch (error) {
        console.error(error);
        ui.showFallback();
      }
    });
  }

  ui.setSound(false);

  ui.onSoundToggle(async () => {
    const wanted = !state.audio.ambientOn;
    const enabled = await audio.setAmbience(wanted);
    state.audio.ambientOn = enabled;
    ui.setSound(enabled);
  });

  function startJourney() {
    if (state.screen !== SCREENS.OPENING) return;
    void audio.playSelect();
    state.screen = SCREENS.VERIFY;
    ui.openVerify();
  }

  function enterCabin() {
    if (state.screen !== SCREENS.LOADING) return;
    state.screen = SCREENS.CABIN;
    state.openedGifts = [];
    state.selectedGift = null;
    state.letterGift = null;
    audio.setDuck(false);
    void audio.playSelect();
    try {
      mountScene(SCREENS.CABIN, motionQuery.matches);
    } catch (error) {
      console.error(error);
      ui.showFallback();
    }
    ui.openCabin({ name: state.visitor.name });
  }

  function verifyVisitor(rawValue) {
    if (state.screen !== SCREENS.VERIFY) return;

    const displayName = cleanDisplayName(rawValue);
    if (!displayName) {
      ui.showVerifyError("Please type your name so I know who's at the door.");
      return;
    }

    if (!isApprovedVisitor(displayName)) {
      state.visitor.name = "";
      state.visitor.verified = false;
      ui.showVerifyError(
        "Hmm, that name isn't on the guest list. Check the spelling and try again.",
      );
      return;
    }

    state.visitor.name = displayName;
    state.visitor.verified = true;
    state.screen = SCREENS.LOADING;
    void audio.playSelect();
    ui.openLoading({
      name: displayName,
      instant: motionQuery.matches,
      onComplete: enterCabin,
    });
  }

  function returnToOpening() {
    if (state.screen !== SCREENS.VERIFY) return;
    void audio.playSelect();
    state.visitor.name = "";
    state.visitor.verified = false;
    state.screen = SCREENS.OPENING;
    ui.returnToOpening();
  }

  // -------------------------------------------------------------------------
  // Cabin walking and camera controls
  // -------------------------------------------------------------------------

  function isTypingTarget(target) {
    return (
      target instanceof Element &&
      Boolean(target.closest('input, textarea, select, [contenteditable="true"]'))
    );
  }

  function onCabinKeyDown(event) {
    if (state.screen !== SCREENS.CABIN) return;
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    if (isTypingTarget(event.target)) return;

    const active = explorer();
    if (!active) return;

    const direction = KEY_DIRECTIONS[event.key];
    if (direction) {
      event.preventDefault();
      if (event.repeat) {
        // Held keys already repeat through the 30 fps loop. Reduced motion
        // steps once per key press, so allow a gentle key-repeat pace.
        if (!motionQuery.matches) return;
        const now = window.performance.now();
        if (now - lastReducedKeyStep < REDUCED_KEY_REPEAT_MS) return;
        lastReducedKeyStep = now;
      }
      ui.noteWalk();
      active.moveStart(direction);
      redrawIfStill();
      return;
    }

    if (event.key === "o" || event.key === "O") {
      event.preventDefault();
      if (event.repeat) return;
      active.toggleOverview();
      redrawIfStill();
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      if (event.repeat) return;
      active.setOverview(true);
      redrawIfStill();
    }
  }

  function onCabinKeyUp(event) {
    if (state.screen !== SCREENS.CABIN) return;
    const direction = KEY_DIRECTIONS[event.key];
    if (!direction) return;
    const active = explorer();
    if (active) active.moveEnd(direction);
  }

  function releaseWalk() {
    const active = explorer();
    if (active) active.releaseAll();
  }

  function onVisibilityChange() {
    if (document.hidden) releaseWalk();
  }

  document.addEventListener("keydown", onCabinKeyDown);
  document.addEventListener("keyup", onCabinKeyUp);
  document.addEventListener("visibilitychange", onVisibilityChange);
  window.addEventListener("blur", releaseWalk);

  ui.onWalkStart((direction) => {
    const active = explorer();
    if (!active || state.screen !== SCREENS.CABIN) return;
    ui.noteWalk();
    active.moveStart(direction);
    redrawIfStill();
  });

  ui.onWalkEnd((direction) => {
    const active = explorer();
    if (active) active.moveEnd(direction);
  });

  ui.onWalkStep((direction) => {
    const active = explorer();
    if (!active || state.screen !== SCREENS.CABIN) return;
    ui.noteWalk();
    active.step(direction);
    redrawIfStill();
  });

  ui.onCameraToggle(() => {
    const active = explorer();
    if (!active || state.screen !== SCREENS.CABIN) return;
    active.toggleOverview();
    redrawIfStill();
  });

  // -------------------------------------------------------------------------
  // Gifts under the Christmas tree
  // -------------------------------------------------------------------------

  function chooseGift(id) {
    if (state.screen !== SCREENS.CABIN) return;
    if (opening) return;
    const active = explorer();
    if (!active || !active.isNearGifts()) return;
    const gift = GIFTS.find((entry) => entry.id === id);
    if (!gift) return;
    state.selectedGift = id;
    ui.setSelectedGift(id);
    void audio.playSelect();
    redrawIfStill();
    startGiftOpening(gift);
  }

  // A gift wiggles, pops its lid and shows its letter. Then the letter opens.
  function startGiftOpening(gift) {
    if (opening) return;
    // A gift that is already open just shows its letter again, with no animation.
    if (motionQuery.matches || state.openedGifts.includes(gift.id)) {
      finishGiftOpening(gift);
      return;
    }
    opening = { id: gift.id, start: window.performance.now() };
    ui.setOpeningGift(gift.id);
    window.clearTimeout(openingTimer);
    openingTimer = window.setTimeout(() => finishGiftOpening(gift), GIFT_OPEN_MS);
  }

  function finishGiftOpening(gift) {
    window.clearTimeout(openingTimer);
    openingTimer = 0;
    opening = null;
    if (!state.openedGifts.includes(gift.id)) state.openedGifts.push(gift.id);
    ui.setOpeningGift(null);
    ui.setOpenedGifts(state.openedGifts);
    redrawIfStill();
    if (state.screen !== SCREENS.CABIN) return;
    state.screen = SCREENS.LETTER;
    state.letterGift = gift.id;
    audio.setDuck(true);
    if (state.openedGifts.length >= GIFTS.length) {
      void audio.playFinale();
    } else {
      void audio.playGiftOpen();
    }
    ui.openLetter({
      giftId: gift.id,
      letter: getLetter(gift.id, state.visitor.name),
    });
  }

  function closeLetter() {
    if (state.screen !== SCREENS.LETTER) return;
    state.screen = SCREENS.CABIN;
    state.letterGift = null;
    audio.setDuck(false);
    void audio.playSelect();
    ui.closeLetter();
    redrawIfStill();
  }

  ui.onGiftSelect(chooseGift);
  ui.onLetterClose(closeLetter);

  // A click or tap on the canvas picks the gift under the pointer, but only
  // while the visitor is close enough to reach it.
  ui.onScenePick((point) => {
    if (state.screen !== SCREENS.CABIN) return;
    const active = explorer();
    if (!active || !active.isNearGifts()) return;
    const camera = active.getCamera();
    const worldX = camera.sx + point.x * (camera.sw / VIEW.width);
    const worldY = camera.sy + point.y * (camera.sh / VIEW.height);
    const gift = hitGift(worldX, worldY);
    if (gift) chooseGift(gift.id);
  });

  ui.onStart(startJourney);
  ui.onPrimaryKey(startJourney);
  ui.onVerify(verifyVisitor);
  ui.onVerifyBack(returnToOpening);

  return {
    state,
    ui,
    audio,
    get renderer() {
      return renderer;
    },
    get scene() {
      return scene;
    },
    destroy() {
      releaseWalk();
      document.removeEventListener("keydown", onCabinKeyDown);
      document.removeEventListener("keyup", onCabinKeyUp);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("blur", releaseWalk);
      window.clearTimeout(openingTimer);
      if (renderer) renderer.stop();
      audio.dispose();
    },
  };
}
