/**
 * Web Audio manager. Nothing is created on page load. The AudioContext is
 * only made after a visitor turns sound on, so audio never autoplays.
 *
 * Original Christmas instrumental ("Cabin Bells").
 * D major, 108 BPM:
 * - Sparkling sleigh bells
 * - Original bell-like Christmas melody
 * - Soft piano-like synthesized tones
 * - Warm sustained harmonies
 * - Gentle festive percussion
 * - Seamless 16-bar loop
 */

// ---------------------------------------------------------------------------
// Song data
// ---------------------------------------------------------------------------

const BPM = 108;
const BEATS_PER_BAR = 4;
const SLOTS_PER_BAR = 8;
const BARS = 16;
const STEP_SECONDS = 60 / BPM / 2;
const TOTAL_STEPS = BARS * SLOTS_PER_BAR;
const FULL_GAIN = 0.78;
const DUCK_GAIN = 0.34;

const CHORDS = {
  D: { root: 38, pad: [62, 66, 69] },
  Bm: { root: 47, pad: [59, 62, 66] },
  G: { root: 43, pad: [55, 59, 62] },
  A: { root: 45, pad: [57, 61, 64] },
};

const PROGRESSION = [
  "D", "Bm", "G", "A",
  "D", "Bm", "G", "A",
  "G", "A", "D", "Bm",
  "G", "A", "D", "D",
];

const MELODY = [
  [90, null, 90, null, 90, null, null, null],
  [90, null, 90, null, 90, null, null, null],
  [90, null, 93, null, 86, null, null, 88],
  [90, null, null, null, null, null, null, null],
  [91, null, 91, null, 91, null, null, 91],
  [91, null, 90, null, 90, null, 90, 90],
  [90, null, 88, null, 88, null, 90, null],
  [88, null, null, null, 93, null, null, null],
  [90, null, 90, null, 90, null, null, null],
  [90, null, 90, null, 90, null, null, null],
  [90, null, 93, null, 86, null, null, 88],
  [90, null, null, null, null, null, null, null],
  [91, null, 91, null, 91, null, null, 91],
  [91, null, 90, null, 90, null, 90, 90],
  [93, null, 93, null, 91, null, 88, null],
  [86, null, null, null, null, null, null, null],
];

function midiToFrequency(midi) {
  return 440 * 2 ** ((midi - 69) / 12);
}

function makeNoiseBuffer(ctx) {
  const length = Math.floor(ctx.sampleRate * 0.6);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < length; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }

  return buffer;
}

// ---------------------------------------------------------------------------
// Main audio manager
// ---------------------------------------------------------------------------

export function createAudio() {
  let context = null;
  let master = null;
  let musicBus = null;
  let compressor = null;
  let noiseBuffer = null;

  let ambienceOn = false;
  let ducked = false;
  let musicTimer = 0;
  let stepIndex = 0;
  let nextStepTime = 0;

  function getContext() {
    if (context) return context;

    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) return null;

    context = new AudioContextClass();

    master = context.createGain();
    master.gain.value = 0;
    master.connect(context.destination);

    compressor = context.createDynamicsCompressor();
    compressor.threshold.value = -14;
    compressor.knee.value = 20;
    compressor.ratio.value = 4;
    compressor.attack.value = 0.004;
    compressor.release.value = 0.14;

    musicBus = context.createGain();
    musicBus.gain.value = FULL_GAIN;
    musicBus.connect(compressor);

    compressor.connect(master);

    noiseBuffer = makeNoiseBuffer(context);

    return context;
  }

  // -------------------------------------------------------------------------
  // Instruments
  // -------------------------------------------------------------------------

  function tone({
    when,
    frequency,
    duration,
    level,
    type = "sine",
    glideTo = null,
    attack = 0.004,
  }) {
    if (!context || !musicBus) return;

    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, when);

    if (glideTo) {
      oscillator.frequency.exponentialRampToValueAtTime(
        Math.max(20, glideTo),
        when + duration
      );
    }

    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(level, when + attack);
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      when + duration
    );

    oscillator.connect(gain);
    gain.connect(musicBus);

    oscillator.start(when);
    oscillator.stop(when + duration + 0.05);

    oscillator.addEventListener("ended", () => {
      oscillator.disconnect();
      gain.disconnect();
    });
  }

  function noise({
    when,
    duration,
    level,
    filterType,
    frequency,
    q = 0.8,
    attack = 0.002,
  }) {
    if (!context || !musicBus || !noiseBuffer) return;

    const source = context.createBufferSource();
    source.buffer = noiseBuffer;

    const filter = context.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(frequency, when);
    filter.Q.value = q;

    const gain = context.createGain();

    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(level, when + attack);
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      when + duration
    );

    source.connect(filter);
    filter.connect(gain);
    gain.connect(musicBus);

    source.start(when);
    source.stop(when + duration + 0.04);

    source.addEventListener("ended", () => {
      source.disconnect();
      filter.disconnect();
      gain.disconnect();
    });
  }

  // -------------------------------------------------------------------------
  // Christmas instruments
  // -------------------------------------------------------------------------

  function kick(when, level = 0.16) {
    tone({
      when,
      frequency: 115,
      glideTo: 58,
      duration: 0.28,
      level,
      type: "sine",
    });
  }

  function snare(when) {
    noise({
      when,
      duration: 0.11,
      level: 0.055,
      filterType: "bandpass",
      frequency: 2400,
      q: 0.7,
    });

    tone({
      when,
      frequency: 220,
      glideTo: 170,
      duration: 0.09,
      level: 0.025,
      type: "triangle",
    });
  }

  function hat(when, open = false) {
    noise({
      when,
      duration: open ? 0.11 : 0.028,
      level: open ? 0.018 : 0.012,
      filterType: "highpass",
      frequency: open ? 7200 : 8200,
      q: 0.5,
    });
  }

  function cymbal(when) {
    noise({
      when,
      duration: 0.9,
      level: 0.055,
      filterType: "highpass",
      frequency: 5200,
      q: 0.4,
      attack: 0.004,
    });
  }

  function sleighBell(when, accent) {
    const level = accent ? 0.075 : 0.052;

    noise({
      when,
      duration: accent ? 0.12 : 0.075,
      level,
      filterType: "bandpass",
      frequency: accent ? 6200 : 7600,
      q: 1.5,
    });

    tone({
      when,
      frequency: accent ? 2960 : 3520,
      duration: 0.055,
      level: level * 0.34,
      type: "triangle",
    });
  }

  function bass(when, midi, level = 0.22) {
    tone({
      when,
      frequency: midiToFrequency(midi),
      duration: 0.24,
      level: level * 0.58,
      type: "triangle",
    });

    tone({
      when,
      frequency: midiToFrequency(midi) * 0.5,
      duration: 0.24,
      level: level * 0.30,
      type: "sine",
    });
  }

  function pad(when, midis) {
    const duration = STEP_SECONDS * SLOTS_PER_BAR;

    for (const midi of midis) {
      tone({
        when,
        frequency: midiToFrequency(midi),
        duration,
        level: 0.042,
        type: "triangle",
        attack: 0.1,
      });

      tone({
        when,
        frequency: midiToFrequency(midi + 12),
        duration,
        level: 0.018,
        type: "sine",
        attack: 0.16,
      });
    }
  }

  function stab(when, midis, level) {
    for (const midi of midis) {
      tone({
        when,
        frequency: midiToFrequency(midi + 12),
        duration: 0.13,
        level,
        type: "triangle",
      });

      tone({
        when,
        frequency: midiToFrequency(midi + 12),
        duration: 0.07,
        level: level * 0.5,
        type: "square",
      });
    }
  }

  function lead(when, midi, holdSlots) {
    const frequency = midiToFrequency(midi);

    const sustain = Math.max(
      0.22,
      STEP_SECONDS * holdSlots * 0.82 + 0.14
    );

    tone({
      when,
      frequency,
      duration: sustain,
      level: 0.052,
      type: "triangle",
      attack: 0.008,
    });

    tone({
      when,
      frequency,
      duration: sustain * 0.78,
      level: 0.012,
      type: "sine",
      attack: 0.006,
    });

    tone({
      when,
      frequency: frequency * 2,
      duration: sustain * 0.72,
      level: 0.028,
      type: "sine",
      attack: 0.004,
    });

    tone({
      when,
      frequency: frequency * 3,
      duration: 0.14,
      level: 0.012,
      type: "sine",
    });

    tone({
      when,
      frequency: frequency * 4,
      duration: 0.075,
      level: 0.005,
      type: "sine",
    });
  }

  // -------------------------------------------------------------------------
  // Sequencer
  // -------------------------------------------------------------------------

  function holdLength(bar, slot) {
    let length = 1;

    while (
      slot + length < SLOTS_PER_BAR &&
      MELODY[bar][slot + length] === null
    ) {
      length += 1;
    }

    return length;
  }

  function scheduleStep(step, when) {
    const bar = Math.floor(step / SLOTS_PER_BAR) % BARS;
    const slot = step % SLOTS_PER_BAR;

    const chord = CHORDS[PROGRESSION[bar]];
    const offBeat = slot % 2 === 1;

    // Gentle festive percussion.
    if (slot === 0) kick(when, 0.14);
    if (slot === 4) snare(when);

    if (slot === 0 || slot === 4) {
      hat(when, false);
    }

    if (slot === 0 && (bar === 0 || bar === 8)) {
      cymbal(when);
    }

    // Christmas sleigh bells.
    if (slot % 2 === 0 || slot === 3 || slot === 7) {
      sleighBell(when, slot === 0 || slot === 4);
    }

    // Gentle bass.
    if (slot === 0) {
      bass(when, chord.root, 0.14);
    }

    if (slot === 4) {
      bass(when, chord.root + 7, 0.075);
    }

    // Warm harmony.
    if (slot === 0) {
      pad(when, chord.pad);
    }

    if (slot === 3 || slot === 7) {
      stab(when, chord.pad, 0.012);
    }

    // Main melody.
    const note = MELODY[bar][slot];

    if (note !== null) {
      lead(when, note, holdLength(bar, slot));
    }
  }

  function schedulerTick() {
    if (!ambienceOn || !context) return;

    while (nextStepTime < context.currentTime + 0.14) {
      scheduleStep(stepIndex, nextStepTime);

      stepIndex = (stepIndex + 1) % TOTAL_STEPS;
      nextStepTime += STEP_SECONDS;
    }
  }

  function startMusic() {
    if (!context) return;

    window.clearInterval(musicTimer);

    stepIndex = 0;
    nextStepTime = context.currentTime + 0.12;

    schedulerTick();

    musicTimer = window.setInterval(schedulerTick, 25);
  }

  // -------------------------------------------------------------------------
  // Public controls
  // -------------------------------------------------------------------------

  async function setAmbience(enabled) {
    if (enabled) {
      const ctx = getContext();

      if (!ctx) return false;

      if (ctx.state === "suspended") {
        try {
          await ctx.resume();
        } catch {
          return false;
        }
      }

      const now = ctx.currentTime;

      master.gain.cancelScheduledValues(now);
      master.gain.setTargetAtTime(0.9, now, 0.2);

      musicBus.gain.cancelScheduledValues(now);
      musicBus.gain.setValueAtTime(
        ducked ? DUCK_GAIN : FULL_GAIN,
        now
      );

      ambienceOn = true;
      startMusic();

      return true;
    }

    ambienceOn = false;

    window.clearInterval(musicTimer);
    musicTimer = 0;

    if (context && master) {
      const now = context.currentTime;

      master.gain.cancelScheduledValues(now);
      master.gain.setTargetAtTime(0, now, 0.12);
    }

    return false;
  }

  async function toggleAmbience() {
    return setAmbience(!ambienceOn);
  }

  function setDuck(on) {
    const next = Boolean(on);

    if (next === ducked) return;

    ducked = next;

    if (!context || !musicBus) return;

    const now = context.currentTime;

    musicBus.gain.cancelScheduledValues(now);

    musicBus.gain.setTargetAtTime(
      ducked ? DUCK_GAIN : FULL_GAIN,
      now,
      0.18
    );
  }

  async function playSelect() {
    if (!ambienceOn || !context || !musicBus) return;

    const now = context.currentTime + 0.01;

    tone({
      when: now,
      frequency: 659.25,
      duration: 0.4,
      level: 0.06,
      type: "sine",
    });

    tone({
      when: now + 0.09,
      frequency: 783.99,
      duration: 0.55,
      level: 0.05,
      type: "sine",
    });
  }

  async function playFinale() {
    if (!ambienceOn || !context || !musicBus) return;

    const now = context.currentTime + 0.02;
    const notes = [86, 90, 93, 98, 102];

    notes.forEach((midi, index) => {
      const frequency = midiToFrequency(midi);
      const at = now + index * 0.085;

      tone({
        when: at,
        frequency,
        duration: 0.6,
        level: 0.075,
        type: "sine",
      });

      tone({
        when: at,
        frequency: frequency * 2,
        duration: 0.25,
        level: 0.028,
        type: "triangle",
      });
    });

    const end = now + notes.length * 0.085;

    for (const midi of [74, 78, 81, 86]) {
      tone({
        when: end,
        frequency: midiToFrequency(midi),
        duration: 1.1,
        level: 0.045,
        type: "triangle",
        attack: 0.01,
      });
    }

    noise({
      when: now,
      duration: 0.9,
      level: 0.038,
      filterType: "highpass",
      frequency: 6200,
      q: 0.6,
    });

    sleighBell(end, true);
    sleighBell(end + STEP_SECONDS, true);
  }

  async function playGiftOpen() {
    if (!ambienceOn || !context || !musicBus) return;

    const now = context.currentTime + 0.02;
    const notes = [86, 90, 93, 98];

    notes.forEach((midi, index) => {
      const frequency = midiToFrequency(midi);
      const at = now + index * 0.075;

      tone({
        when: at,
        frequency,
        duration: 0.5,
        level: 0.07,
        type: "sine",
      });

      tone({
        when: at,
        frequency: frequency * 2,
        duration: 0.22,
        level: 0.028,
        type: "triangle",
      });
    });

    noise({
      when: now,
      duration: 0.5,
      level: 0.032,
      filterType: "highpass",
      frequency: 6500,
      q: 0.6,
    });
  }

  async function unlock() {
    const ctx = getContext();

    if (!ctx) return false;

    if (ctx.state === "suspended") {
      await ctx.resume();
    }

    return ctx.state === "running";
  }

  function dispose() {
    ambienceOn = false;
    ducked = false;

    window.clearInterval(musicTimer);
    musicTimer = 0;

    if (context && context.state !== "closed") {
      void context.close();
    }

    context = null;
    master = null;
    musicBus = null;
    compressor = null;
    noiseBuffer = null;
  }

  return {
    setAmbience,
    toggleAmbience,
    setDuck,
    playSelect,
    playGiftOpen,
    playFinale,
    unlock,
    dispose,

    get ambienceOn() {
      return ambienceOn;
    },

    get isReady() {
      return Boolean(context && context.state === "running");
    },
  };
}