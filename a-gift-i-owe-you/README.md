# A Gift I Owe You

A small, cozy pixel-art Christmas experience. One visitor enters a snowy
cabin, finds one Christmas tree, and opens three gifts. Each gift holds a
different personal letter.

The site is plain HTML, CSS and JavaScript. It needs no framework, no backend
and no build step, so it can be hosted on any static file server.

## Current status

**Phase 8 of 10: personalized messages and music — complete.**

The journey now works from the opening screen into the cabin, where the
visitor can walk around and find the tree:

1. **Opening screen:** Start opens the doorstep. Click Start, tap it, or press
   Enter.
2. **Doorstep:** the visitor types a name. Only approved names pass. Empty and
   unknown names show friendly errors, and the visitor can go back to the snow.
3. **Approved:** the name is stored in `state.visitor.name`, with
   `state.visitor.verified = true`.
4. **Loading transition:** a short pixel progress bar plays with the message
   "Preparing your Christmas surprise...". It takes 1.3 seconds and completes at
   once with reduced motion.
5. **Cabin:** the room fades in automatically in a whole-room overview, with a
   small visitor standing on the main rug. A HUD plaque greets the visitor by
   name. The hint and the Whole room toggle show how to look around.
6. **Walking:** hold an arrow key or WASD, or hold a button on the on-screen
   pad. The first step fades out the hint, leaves the overview, and eases the
   camera into a 2× follow view that pans with the visitor. The camera and the
   visitor stay inside the room.
7. **Whole room view:** press O or click **Whole room** to zoom back out to the
   complete room. Walk again, press O, or click the toggle to return to the
   follow view. Escape always returns to the whole-room view.
8. **Christmas tree:** one tree stands on the right-hand rug. It has a star, a
   garland of twinkling fairy lights, round ornaments, a red skirt, and exactly
   three wrapped gifts: a red gift, a cream gift with a red ribbon, and a green
   gift. The visitor cannot walk through the tree. The tree, the visitor and the
   gifts are drawn from back to front, so the visitor can stand at the side of
   the tree, at its base behind the gifts, or in front of the gifts.
9. **Choosing a gift:** step onto the lower edge of the tree rug. The gift bar
   with **Red**, **Cream**, and **Green** buttons and a short prompt appear.
   Pick a gift with its button, or click or tap the gift in the room. The chosen
   gift gets a gold ring, a small lift and sparkles, and the prompt names it.
   Walk away and the bar hides and the choice is cleared.
10. **Opening a gift:** the chosen gift wiggles, its lid hops off and lands in
    front of the box, a warm glow and a ring of sparkles burst out, and a cream
    letter card with a red wax seal rises out of the box. This takes 1.5
    seconds. The prompt reads "Red gift is opening..." (or Cream or Green)
    while it plays. Then the letter screen opens.
11. **The letter:** a dark pixel frame holds a cream sheet of ruled writing
    paper with the greeting "Dear <name>,", the letter text, a sign-off and
    a signature. Each gift holds a different letter: the red gift holds "A
    Little Apology / A Gift That Came Late", the cream gift holds "A Bundle of
    Good Wishes", and the green gift holds "Until Next Time". Every letter is
    signed "Matiyas". The visitor is greeted with the name as they typed it.
12. **Back to the cabin:** click **Back to the cabin** or press Escape. The
    room returns with the open gift still under the tree: an open box with the
    letter card standing inside and the lid on the rug in front. Opened gifts
    keep a small twinkle, and their gift buttons get a warm gold edge. Pick any
    gift again to read its letter again. Walking away hides the gift bar, but
    opened gifts stay open.
13. **All three gifts open:** the prompt says "All three gifts are open. Pick
    any gift to read its letter again." when the visitor is near the tree with
    no gift chosen.
14. **Music and sound:** the song "Cabin Bells" plays once Sound is on. It
    turns soft while a letter is open, and comes back to full level when the
    letter closes. Each gift opening adds a short rising sparkle. The third and
    last gift adds a longer flourish with a D major chord and sleigh bells. With
    Sound off, all of it stays quiet, and nothing plays on page load.

## The approved-name list

Approved names live in `src/approved-visitors.js` as **SHA-256 hashes only**.
Plain names are never stored in the project files or shown in the interface.
The error message is the same for every unapproved name and does not reveal
how many names exist or how close a guess is.

The file currently contains **21 hashes**: the approved names and nicknames
from the private guest list. Each name was hashed on its own, so every
accepted short form is listed. The plain names are kept in the private project
notes, not in this repository.

### Add or replace an approved name

```sh
cd a-gift-i-owe-you
node tools/hash-name.mjs "Visitor Name"
```

Copy the printed 64-character hash into `APPROVED_VISITOR_HASHES` in
`src/approved-visitors.js`. Add more entries for accepted nicknames or
spellings. Remove a hash to revoke that name.

Names are normalized before hashing:

- Unicode NFKC normalization.
- Zero-width characters are removed.
- Curly single and double quotes become straight quotes.
- Repeated whitespace becomes one space, and outer spaces are trimmed.
- Matching ignores letter case.

Outer spaces and letter case do not block a match, and the visitor is greeted
as they typed their name. The Node tool and the browser use the same rules.

This is a friendly client-side door, not server-side security. Anyone can read
the hashes in the static files, so do not put passwords or other secrets here.

## Preview locally

ES modules need an HTTP server. Opening `index.html` directly from disk will
not load the JavaScript.

```sh
cd a-gift-i-owe-you
python3 -m http.server 3000
```

Then open <http://localhost:3000>.

Any static server works, for example `npx serve .` or a code editor's live
server.

## Controls and focus

| Screen | Input | Action |
| --- | --- | --- |
| Opening | Start, or Enter | Opens the name check |
| Opening / dialogs | Sound: off / on | Starts or stops the original Christmas song |
| Doorstep | Name field, then Enter or "Knock on the door" | Checks the name |
| Doorstep | Back to the snow | Returns to the opening screen |
| Doorstep | Tab / Shift+Tab | Input, submit button, Back, then Sound |
| Cabin | Arrow keys or WASD | Walk; the first step leaves the overview and starts the follow camera |
| Cabin | On-screen pad | Hold a direction to walk; Enter or Space on a focused pad button takes one small step |
| Cabin | Whole room, or O | Switches between the follow camera and the whole-room overview |
| Cabin | Escape | Returns to the whole-room overview |
| Cabin near the tree | Red, Cream, or Green gift, or a click or tap on a gift | Chooses that gift and starts opening it; walking away clears the choice |
| Letter | Back to the cabin, or Escape | Closes the letter and returns to the cabin |
| Cabin | Sound: off / on | Keeps the Christmas song on or off |

WASD means W (up), A (left), S (down) and D (right). The arrow keys do the
same. Keys are ignored while typing a name.

When the doorstep opens, focus moves into the name field. When loading starts,
focus moves to the loading panel. When loading finishes, the cabin opens
automatically and focus moves to its HUD, which reads the welcome message.
From there, Tab reaches the three gift buttons while the visitor is near the
tree, the four pad buttons (up, left, right, down), the Whole room toggle, and
Sound. Enter or Space on a gift button chooses that gift and opens it. When a
letter opens, focus moves to the letter panel, and Tab reaches **Back to the
cabin** and Sound. Closing the letter returns focus to the gift button for that
gift, or to the cabin HUD if the visitor has walked away. Returning to the snow
from the doorstep focuses Start. After an error, focus stays in the name field
and the message is announced through `role="alert"`. The gift prompt is
announced through `role="status"`. There is no Back button during loading or in
the cabin.

With reduced motion on, walking takes one small step per key press or pad
press, and the camera snaps to the new view. Holding a key steps at a slow,
steady pace. No zoom animation plays.

Sound never plays on page load. The browser audio context is only created
inside the sound toggle's click handler.

## Project structure

```text
a-gift-i-owe-you/
├── index.html               # Opening, name check, loading, cabin HUD, sound
├── styles.css               # Tokens, fonts, pixel UI, dialogs, motion rules
├── main.js                  # Module entry point
├── src/
│   ├── app.js               # Wires state, scenes, interface, walking, audio
│   ├── approved-visitors.js # SHA-256 hashes of approved names (no plaintext)
│   ├── audio.js             # Web Audio original Christmas song and menu chime
│   ├── cabin-explorer.js    # Walking bounds, step input, zoom and follow camera
│   ├── cabin-scene.js       # Cabin art, animations, camera crop, visitor draw
│   ├── christmas-tree.js    # Tree art, three gifts, gift opening animation
│   ├── config.js            # Shared pixel viewport size and core colors
│   ├── letters.js           # The three letters, with the visitor's name filled in
│   ├── opening-scene.js     # Pixel art backdrop, animation, snow particles
│   ├── renderer.js          # Pixel canvas, 30 fps loop, on-demand redraw
│   ├── sha256.js            # Small synchronous SHA-256 for name hashing
│   ├── state.js             # Visitor, screen, gift, and audio state
│   ├── ui.js                # Dialogs, focus handling, HUD, pad, camera toggle
│   ├── visitor.js           # Name cleanup, normalization, allowlist check
│   └── visitor-sprite.js    # Pixel visitor with four facings and walk frames
├── tools/
│   └── hash-name.mjs        # Generates allowlist hashes for approved names
├── assets/
│   ├── audio/               # Reserved for original or licensed audio files
│   ├── backgrounds/         # Reserved for backdrop assets, if needed
│   ├── fonts/               # Bundled pixel fonts and their licenses
│   └── sprites/             # Pixel-art sprites (including the favicon)
├── README.md
└── .gitignore
```

## Art, fonts, and audio notes

- **Art:** All scene art is drawn in code on a 480 × 270 pixel canvas, with
  `image-rendering: pixelated` and nearest-neighbor scaling. No high-resolution
  images are loaded. The cabin has log walls, two snowy windows with curtains,
  a garland with bulbs, a stone fireplace with animated fire and embers, a
  mantel with a wreath, stockings, a candle and a snow globe, a bookshelf, a
  sofa with a sleeping cat, a side table with a steaming mug, a floor lamp, a
  Christmas tree with three wrapped gifts, and two rugs. The screen keeps the
  whole 16:9 room visible with `object-fit: contain`, so phone screens letterbox
  it on a dark warm backdrop.
- **Tree and gifts:** The tree is drawn in code on a small layer canvas once,
  with four branch tiers, round ornaments, a red skirt and a gold star. The
  star halo, sparkles and 20 fairy lights are redrawn each frame. Three gifts
  wait at its base. The tree, visitor and gifts are sorted by ground line every
  frame, so near overlaps look right. Each gift has a generous click area that
  follows the camera zoom. A gift can be closed, opening (wiggle, lid hop,
  glow, sparkle burst, letter card rising) or opened (open box, letter card,
  lid in front, soft twinkle). All of it is drawn pixel by pixel in code.
- **Letters:** The three letters live in `src/letters.js`. Each one has a
  kicker, a title, paragraphs, a sign-off and an optional P.S. line. `{name}`
  in the text is replaced with the visitor's name. The screen adds the text
  with `textContent`, so the name is never treated as HTML. Edit the words in
  that file to personalize the letters, and change `SIGNER` at the top of the
  file (it is currently "Matiyas") to sign them with another name. A letter
  with no `ps` line simply hides the P.S. area.
- **Visitor and camera:** The visitor is a small code-drawn pixel sprite with
  front, back, left and right views, a two-frame walk, and a soft shadow. The
  room is drawn to an off-screen world canvas, then cropped by the camera. The
  zoom moves in clean steps (1× → 1.5× → 2×) and pans in whole pixels, so the
  art stays crisp. The visitor can stand only on the open floor in front of the
  furniture, and the camera stops at the room edges.
- **Fonts:** [Pixelify Sans](https://fonts.google.com/specimen/Pixelify+Sans)
  and [Silkscreen](https://fonts.google.com/specimen/Silkscreen) are bundled
  as small WOFF2 files under the SIL Open Font License 1.1. The license texts
  are in `assets/fonts/OFL-PixelifySans.txt` and
  `assets/fonts/OFL-Silkscreen.txt`.
- **Sound:** "Cabin Bells" is an original, upbeat Christmas pop tune generated
  in the browser with the Web Audio API. It plays in D major at 138 BPM. It has
  jingle sleigh bells on every eighth note, a bright bell-and-synth lead hook,
  a bouncy octave bass, punchy kick and snare, off-beat chord stabs, a warm pad
  and a soft compressor. The tune loops through 16 bars. No recorded or
  third-party audio is used. While a letter is open, the song drops to a soft
  level (about half volume) and returns to full level when the letter closes.
  Opening a gift adds a short rising sparkle; opening the third and last gift
  adds a longer flourish with a D major chord and sleigh bells. These sounds use
  the same Web Audio code and stay silent while Sound is off.
- **Cache:** The main script and module imports end with `?v=11`, and the
  stylesheet link uses `?v=12`. Increase this number when those files change,
  so browsers do not show an old cached copy of the site.
- **Fallback:** With `prefers-reduced-motion: reduce`, the scene is a still
  frame, CSS motion stops, loading finishes at once, cabin walking uses snapped
  single steps with no zoom animation, and a gift opens at once with no
  animation. If the canvas cannot start, the text and controls remain on a
  dark background.

## What to check in this phase

1. Start, enter an approved name (for example the guest's full name or one
   of the listed short forms), and let loading finish. Try a name that is not
   on the list, or only part of a name: it must be refused with the friendly
   error. Walk to the tree on the right rug. The gift bar (Red, Cream, Green)
   and the prompt "Three gifts wait under the tree. Pick one." appear.
2. Turn Sound on. The Christmas song starts. Pick the Red gift. It opens, and
   after 1.5 seconds the letter "A Little Apology / A Gift That Came Late"
   appears.
3. Read the letter: the greeting "Dear <name>," with the name as typed, the
   apology text, the sign-off "With love," and the signature "Matiyas". The
   song keeps playing but at about half volume.
4. Click **Back to the cabin**, or press Escape. The song returns to full
   volume. The red gift is open under the tree, and the Red button has a gold
   edge.
5. Open the Cream gift ("A Bundle of Good Wishes") and the Green gift ("Until
   Next Time"). Each letter has its own words and sign-off. The third and
   last gift plays a longer rising flourish with a warm chord and sleigh
   bells.
6. Close the last letter, walk away and come back. The prompt now says "All
   three gifts are open. Pick any gift to read its letter again." Opened gifts
   stay open and marked.
7. Pick an opened gift again: its letter opens at once, with no animation, and
   the song turns soft again. The close button, Escape and Tab order work in
   every letter.
8. Turn Sound off. Opening a gift and closing a letter make no sound, and the
   song stays off. Turn Sound on again inside a letter: the song starts at the
   soft level, then returns to full level when the letter closes. No audio
   plays on page load.
9. With reduced motion on, a gift opens at once with no animation and its
   letter appears right away.
10. On a phone, the longest letter (the Cream gift) keeps its title and the
    **Back to the cabin** button in view in portrait (390 x 844) and in short
    landscape (844 x 390). The paper scrolls inside the frame when the letter
    is taller than the screen. The earlier flow still works: names, loading, walking, the tree and
    the Sound toggle. No console errors appear.

## Phase plan

| Phase | Scope | Status |
| --- | --- | --- |
| 1 | Project setup and basic structure | Done |
| 2 | Pixel-art design system and opening screen | Done |
| 3 | Name verification and loading transition | Done |
| 4 | Pixel-art cabin environment | Done |
| 5 | Camera and exploration controls | Done |
| 6 | Christmas tree and exactly three gifts | Done |
| 7 | Gift-opening animations and letter interface | Done |
| 8 | Personalized messages and music | Done |
| 9 | Testing and performance optimization | Next |
| 10 | Final deployment | Pending |
