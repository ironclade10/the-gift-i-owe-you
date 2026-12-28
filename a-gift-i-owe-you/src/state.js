/** Every area of the experience the app can show. */
export const SCREENS = Object.freeze({
  OPENING: "opening",
  VERIFY: "verify",
  LOADING: "loading",
  CABIN: "cabin",
  LETTER: "letter",
});

/** Single source of truth for the visitor's journey. */
export function createInitialState() {
  return {
    screen: SCREENS.OPENING,
    visitor: {
      name: "",
      verified: false,
    },
    openedGifts: [],
    selectedGift: null,
    letterGift: null,
    audio: {
      ambientOn: false,
      musicPlaying: false,
      volume: 0.65,
      muted: false,
    },
  };
}
