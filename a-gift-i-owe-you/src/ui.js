import { GIFTS } from "./christmas-tree.js?v=11";
import { VIEW } from "./config.js?v=11";
import { SCREENS } from "./state.js?v=11";

const LOADING_MS = 1300;
const LOADING_HOLD_MS = 260;
const LOADING_STEPS = 20;

const OPENING_CANVAS_LABEL =
  "A quiet snowy night. A small log cabin with glowing windows and a smoking chimney sits among snow-covered pines. A snowman and a warm lantern stand beside the path.";
const CABIN_CANVAS_LABEL =
  "Inside a cozy log cabin at Christmas. A visitor stands on a rug in front of a sofa. A fire burns in a stone fireplace, snow falls outside two windows, and a Christmas tree with three wrapped gifts stands on a rug to the right.";
const GIFT_PROMPT = "Three gifts wait under the tree. Pick one.";

/** Controls the DOM overlay that sits on top of the pixel canvas. */
export function createUI(document) {
  const byId = (id) => document.getElementById(id);
  const app = byId("app");
  const canvas = byId("scene");
  const startButton = byId("start-button");
  const verifyScreen = byId("verify-screen");
  const verifyForm = byId("verify-form");
  const nameInput = byId("visitor-name");
  const errorBox = byId("name-error");
  const verifyBack = byId("verify-back");
  const loadingScreen = byId("loading-screen");
  const loadingGreeting = byId("loading-greeting");
  const loadingBar = byId("loading-bar");
  const loadingFill = byId("loading-fill");
  const letterScreen = byId("letter-screen");
  const letterKicker = byId("letter-kicker");
  const letterTitle = byId("letter-title");
  const letterGreeting = byId("letter-greeting");
  const letterParagraphs = byId("letter-paragraphs");
  const letterSignoff = byId("letter-signoff");
  const letterSigner = byId("letter-signer");
  const letterPs = byId("letter-ps");
  const letterClose = byId("letter-close");
  const cabinHud = byId("cabin-hud");
  const cabinWelcome = byId("cabin-welcome");
  const cabinPrompt = byId("cabin-prompt");
  const giftTray = byId("gift-tray");
  const giftButtons = Array.from(document.querySelectorAll("[data-gift]"));
  const cameraToggle = byId("camera-toggle");
  const walkButtons = Array.from(document.querySelectorAll("[data-walk]"));
  const soundToggle = byId("sound-toggle");
  const soundLabel = soundToggle?.querySelector(".sound-toggle__label");

  if (
    !app ||
    !canvas ||
    !startButton ||
    !verifyScreen ||
    !verifyForm ||
    !nameInput ||
    !errorBox ||
    !loadingScreen ||
    !loadingGreeting ||
    !loadingBar ||
    !loadingFill ||
    !letterScreen ||
    !letterKicker ||
    !letterTitle ||
    !letterGreeting ||
    !letterParagraphs ||
    !letterSignoff ||
    !letterSigner ||
    !letterPs ||
    !letterClose ||
    !cabinHud ||
    !cabinWelcome ||
    !cabinPrompt ||
    !giftTray ||
    giftButtons.length !== 3 ||
    !cameraToggle ||
    walkButtons.length !== 4 ||
    !soundToggle
  ) {
    throw new Error("The cabin interface markup is incomplete.");
  }

  const view = document.defaultView;
  let loadingFrame = 0;
  let loadingTimer = 0;
  let loadingToken = 0;
  let onLoadingComplete = null;
  let cameraToggleHandler = null;
  let giftSelectHandler = null;
  let scenePickHandler = null;
  let nearGifts = false;
  let selectedGift = null;
  let openingGift = null;
  let openedGifts = [];
  let letterCloseHandler = null;
  const walkHandlers = { start: null, end: null, step: null };

  function emitWalk(kind, direction) {
    const handler = walkHandlers[kind];
    if (typeof handler === "function") handler(direction);
  }

  function focusSoon(element) {
    if (!element) return;
    let attempts = 0;

    function attempt() {
      if (!element.isConnected) return;
      const style = view.getComputedStyle(element);
      if (style.display !== "none" && style.visibility !== "hidden") {
        element.focus({ preventScroll: true });
      }
      if (document.activeElement !== element && attempts < 12) {
        attempts += 1;
        view.setTimeout(attempt, 25);
      }
    }

    view.requestAnimationFrame(attempt);
  }

  function setSound(enabled) {
    soundToggle.setAttribute("aria-pressed", String(Boolean(enabled)));
    if (soundLabel) {
      soundLabel.textContent = enabled ? "Sound: on" : "Sound: off";
    }
  }

  function showFallback() {
    app.dataset.render = "fallback";
  }

  function setCameraMode(overview) {
    app.dataset.cabinView = overview ? "overview" : "follow";
    cameraToggle.setAttribute("aria-pressed", String(Boolean(overview)));
  }

  function noteWalk() {
    if (!cabinHud.classList.contains("is-exploring")) {
      cabinHud.classList.add("is-exploring");
    }
  }

  // -------------------------------------------------------------------------
  // Gifts under the tree
  // -------------------------------------------------------------------------

  function renderGiftPrompt() {
    const inCabin = app.dataset.screen === SCREENS.CABIN;
    const show = inCabin && nearGifts;
    app.dataset.cabinNear = nearGifts ? "near" : "away";
    giftTray.hidden = !show;
    for (const button of giftButtons) {
      const opened = openedGifts.includes(button.dataset.gift);
      button.setAttribute("aria-pressed", String(button.dataset.gift === selectedGift));
      button.dataset.opened = String(opened);
      const entry = GIFTS.find((item) => item.id === button.dataset.gift);
      if (entry) {
        button.setAttribute("aria-label", opened ? `${entry.name}, opened` : entry.name);
      }
    }
    const gift = GIFTS.find((entry) => entry.id === selectedGift) || null;
    const openingNow = openingGift
      ? GIFTS.find((entry) => entry.id === openingGift) || null
      : null;
    cabinPrompt.hidden = !show;
    if (!show) {
      cabinPrompt.textContent = "";
    } else if (openingNow) {
      cabinPrompt.textContent = `${openingNow.name} is opening...`;
    } else if (gift) {
      cabinPrompt.textContent = openedGifts.includes(gift.id)
        ? `${gift.name} is open. Pick it again to read the letter.`
        : `${gift.name} chosen. A letter is waiting inside.`;
    } else if (openedGifts.length >= GIFTS.length) {
      cabinPrompt.textContent = "All three gifts are open. Pick any gift to read its letter again.";
    } else {
      cabinPrompt.textContent = GIFT_PROMPT;
    }
  }

  function setNearGifts(near) {
    nearGifts = Boolean(near);
    renderGiftPrompt();
  }

  function setSelectedGift(id) {
    selectedGift = GIFTS.some((entry) => entry.id === id) ? id : null;
    renderGiftPrompt();
  }

  function setOpeningGift(id) {
    openingGift = GIFTS.some((entry) => entry.id === id) ? id : null;
    renderGiftPrompt();
  }

  function setOpenedGifts(ids) {
    openedGifts = Array.isArray(ids) ? [...ids] : [];
    renderGiftPrompt();
  }

  // -------------------------------------------------------------------------
  // Letters
  // -------------------------------------------------------------------------

  function openLetter({ giftId, letter }) {
    if (!letter) return;
    letterKicker.textContent = letter.kicker;
    letterTitle.textContent = letter.title;
    letterGreeting.textContent = letter.greeting;
    letterParagraphs.replaceChildren(
      ...letter.paragraphs.map((text) => {
        const paragraph = document.createElement("p");
        paragraph.textContent = text;
        return paragraph;
      }),
    );
    letterSignoff.textContent = letter.signoff;
    letterSigner.textContent = letter.signer;
    letterPs.textContent = letter.ps || "";
    letterPs.hidden = !letter.ps;
    letterScreen.dataset.letter = giftId;
    openingGift = null;
    app.dataset.screen = SCREENS.LETTER;
    renderGiftPrompt();
    focusSoon(letterScreen);
  }

  function closeLetter() {
    if (app.dataset.screen !== SCREENS.LETTER) return;
    app.dataset.screen = SCREENS.CABIN;
    renderGiftPrompt();
    const target = giftButtons.find(
      (button) => button.dataset.gift === selectedGift && !giftTray.hidden,
    );
    focusSoon(target || cabinHud);
  }

  // -------------------------------------------------------------------------
  // Name verification
  // -------------------------------------------------------------------------

  function clearError() {
    errorBox.hidden = true;
    errorBox.textContent = "";
    nameInput.removeAttribute("aria-invalid");
    verifyForm.classList.remove("is-shaking");
  }

  function showVerifyError(message) {
    errorBox.textContent = message;
    errorBox.hidden = false;
    nameInput.setAttribute("aria-invalid", "true");
    verifyForm.classList.remove("is-shaking");
    void verifyForm.offsetWidth; // Restart the shake animation.
    verifyForm.classList.add("is-shaking");
    nameInput.focus({ preventScroll: true });
  }

  function resetVerify() {
    verifyForm.reset();
    clearError();
  }

  function openVerify() {
    cancelLoading();
    resetVerify();
    app.dataset.screen = SCREENS.VERIFY;
    focusSoon(nameInput);
  }

  // -------------------------------------------------------------------------
  // Loading transition
  // -------------------------------------------------------------------------

  function setLoadingProgress(progress) {
    const clamped = Math.min(1, Math.max(0, progress));
    const stepped = Math.floor(clamped * LOADING_STEPS) / LOADING_STEPS;
    loadingFill.style.transform = `scaleX(${stepped})`;
    loadingBar.setAttribute("aria-valuenow", String(Math.round(clamped * 100)));
  }

  function cancelLoading() {
    loadingToken += 1;
    if (loadingFrame) view.cancelAnimationFrame(loadingFrame);
    if (loadingTimer) view.clearTimeout(loadingTimer);
    loadingFrame = 0;
    loadingTimer = 0;
    onLoadingComplete = null;
    loadingScreen.dataset.state = "idle";
    loadingBar.setAttribute("aria-valuenow", "0");
    loadingBar.removeAttribute("aria-valuetext");
    loadingFill.style.transform = "scaleX(0)";
  }

  function completeLoading(instant) {
    loadingFrame = 0;
    setLoadingProgress(1);
    loadingBar.setAttribute("aria-valuetext", "Ready");
    loadingScreen.dataset.state = "complete";

    const callback = onLoadingComplete;
    onLoadingComplete = null;
    if (!callback) return;

    if (instant) {
      callback();
      return;
    }

    const token = loadingToken;
    loadingTimer = view.setTimeout(() => {
      if (token !== loadingToken) return;
      loadingTimer = 0;
      callback();
    }, LOADING_HOLD_MS);
  }

  function runLoading(instant) {
    loadingScreen.dataset.state = "loading";

    if (instant) {
      completeLoading(true);
      return;
    }

    const started = view.performance.now();

    function step(now) {
      const progress = Math.min(1, (now - started) / LOADING_MS);
      if (progress >= 1) {
        completeLoading(false);
        return;
      }
      setLoadingProgress(progress);
      loadingFrame = view.requestAnimationFrame(step);
    }

    loadingFrame = view.requestAnimationFrame(step);
  }

  function openLoading({ name, instant = false, onComplete }) {
    resetVerify();
    cancelLoading();
    loadingGreeting.textContent = `Welcome, ${name}.`;
    onLoadingComplete = typeof onComplete === "function" ? onComplete : null;
    app.dataset.screen = SCREENS.LOADING;
    runLoading(Boolean(instant));
    if (!instant) {
      focusSoon(loadingScreen);
    }
  }

  // -------------------------------------------------------------------------
  // Cabin
  // -------------------------------------------------------------------------

  function openCabin({ name }) {
    cancelLoading();
    cabinWelcome.textContent = `Welcome, ${name || "friend"}.`;
    cabinHud.classList.remove("is-exploring");
    for (const button of walkButtons) button.classList.remove("is-pressed");
    nearGifts = false;
    selectedGift = null;
    openingGift = null;
    openedGifts = [];
    setCameraMode(true);
    canvas.setAttribute("aria-label", CABIN_CANVAS_LABEL);
    app.dataset.screen = SCREENS.CABIN;
    renderGiftPrompt();
    focusSoon(cabinHud);
  }

  function returnToOpening() {
    cancelLoading();
    resetVerify();
    nearGifts = false;
    selectedGift = null;
    openingGift = null;
    openedGifts = [];
    canvas.setAttribute("aria-label", OPENING_CANVAS_LABEL);
    app.dataset.screen = SCREENS.OPENING;
    renderGiftPrompt();
    focusSoon(startButton);
  }

  // -------------------------------------------------------------------------
  // Events
  // -------------------------------------------------------------------------

  function onStart(handler) {
    startButton.addEventListener("click", handler);
  }

  function onSoundToggle(handler) {
    soundToggle.addEventListener("click", handler);
  }

  function onVerify(handler) {
    verifyForm.addEventListener("submit", (event) => {
      event.preventDefault();
      handler(nameInput.value);
    });
  }

  function onVerifyBack(handler) {
    verifyBack?.addEventListener("click", handler);
  }

  function onWalkStart(handler) {
    walkHandlers.start = handler;
  }

  function onWalkEnd(handler) {
    walkHandlers.end = handler;
  }

  function onWalkStep(handler) {
    walkHandlers.step = handler;
  }

  function onCameraToggle(handler) {
    cameraToggleHandler = handler;
  }

  function onGiftSelect(handler) {
    giftSelectHandler = handler;
  }

  function onScenePick(handler) {
    scenePickHandler = handler;
  }

  function onLetterClose(handler) {
    letterCloseHandler = handler;
  }

  function onPrimaryKey(handler) {
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") return;
      if (event.defaultPrevented || event.repeat) return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (app.dataset.screen !== SCREENS.OPENING) return;

      const target = event.target;
      if (
        target instanceof Element &&
        target.closest('button, a, input, textarea, select, [role="button"]')
      ) {
        return; // Let the focused control handle its own Enter press.
      }

      event.preventDefault();
      handler();
    });
  }

  nameInput.addEventListener("input", () => {
    if (nameInput.getAttribute("aria-invalid") === "true") {
      clearError();
    }
  });

  verifyForm.addEventListener("animationend", () => {
    verifyForm.classList.remove("is-shaking");
  });

  // On-screen walking pad and room-view toggle.
  for (const button of walkButtons) {
    const direction = button.dataset.walk;
    button.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      event.preventDefault();
      button.classList.add("is-pressed");
      try {
        button.setPointerCapture(event.pointerId);
      } catch (error) {
        // Pointer capture is optional.
      }
      emitWalk("start", direction);
    });

    const stop = () => {
      if (!button.classList.contains("is-pressed")) return;
      button.classList.remove("is-pressed");
      emitWalk("end", direction);
    };
    button.addEventListener("pointerup", stop);
    button.addEventListener("pointercancel", stop);
    button.addEventListener("lostpointercapture", stop);

    // Keyboard activation (Enter or Space) takes one small step.
    button.addEventListener("click", (event) => {
      if (event.detail === 0) emitWalk("step", direction);
    });
    button.addEventListener("contextmenu", (event) => event.preventDefault());
  }

  function releaseWalkPointers() {
    for (const button of walkButtons) {
      if (!button.classList.contains("is-pressed")) continue;
      button.classList.remove("is-pressed");
      emitWalk("end", button.dataset.walk);
    }
  }

  view.addEventListener("pointerup", releaseWalkPointers);
  view.addEventListener("pointercancel", releaseWalkPointers);

  cameraToggle.addEventListener("click", () => {
    if (typeof cameraToggleHandler === "function") cameraToggleHandler();
  });

  for (const button of giftButtons) {
    button.addEventListener("click", () => {
      if (app.dataset.screen !== SCREENS.CABIN) return;
      if (openingGift) return;
      if (typeof giftSelectHandler === "function") giftSelectHandler(button.dataset.gift);
    });
  }

  letterClose.addEventListener("click", () => {
    if (app.dataset.screen !== SCREENS.LETTER) return;
    if (typeof letterCloseHandler === "function") letterCloseHandler();
  });

  // Escape closes the open letter and returns to the cabin.
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || event.repeat) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (app.dataset.screen !== SCREENS.LETTER) return;
    event.preventDefault();
    if (typeof letterCloseHandler === "function") letterCloseHandler();
  });

  // Maps a click on the cabin canvas to the 480 x 270 scene view, taking the
  // object-fit: contain letterbox bars into account.
  function canvasViewPoint(event) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const scale = Math.min(rect.width / VIEW.width, rect.height / VIEW.height);
    const drawWidth = VIEW.width * scale;
    const drawHeight = VIEW.height * scale;
    const left = rect.left + (rect.width - drawWidth) / 2;
    const top = rect.top + (rect.height - drawHeight) / 2;
    const x = (event.clientX - left) / scale;
    const y = (event.clientY - top) / scale;
    if (x < 0 || y < 0 || x >= VIEW.width || y >= VIEW.height) return null;
    return { x, y };
  }

  canvas.addEventListener("click", (event) => {
    if (app.dataset.screen !== SCREENS.CABIN) return;
    if (typeof scenePickHandler !== "function") return;
    const point = canvasViewPoint(event);
    if (point) scenePickHandler(point);
  });

  return {
    openVerify,
    openLoading,
    openCabin,
    returnToOpening,
    showVerifyError,
    setSound,
    setCameraMode,
    noteWalk,
    setNearGifts,
    setSelectedGift,
    setOpeningGift,
    setOpenedGifts,
    openLetter,
    closeLetter,
    showFallback,
    onStart,
    onPrimaryKey,
    onSoundToggle,
    onVerify,
    onVerifyBack,
    onWalkStart,
    onWalkEnd,
    onWalkStep,
    onCameraToggle,
    onGiftSelect,
    onScenePick,
    onLetterClose,
  };
}
