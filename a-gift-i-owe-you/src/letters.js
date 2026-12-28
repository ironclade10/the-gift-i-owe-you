/**
 * The three letters hidden inside the three gifts.
 *
 * Each gift holds a different letter. A letter has a short kicker, a title,
 * some paragraphs, a sign-off and an optional P.S. line. The visitor's name is
 * added to the greeting. Edit the words here to make the letters your own.
 * Change SIGNER to the name you want to sign the letters with.
 * Names are only ever inserted as plain text, never as HTML.
 */

/** The name at the bottom of every letter. */
const SIGNER = "Matiyas";

const LETTERS = Object.freeze({
  "gift-1": Object.freeze({
    kicker: "A Little Apology",
    title: "A Gift That Came Late",
    paragraphs: Object.freeze([
      "I know this gift is arriving later than it should have, and I genuinely want to apologize for that.",
      "I had planned to prepare and send everything on time, but things got busy, and somehow the days passed before I realized how late I was.",
      "I hope you can accept this little surprise!",
    ]),
    signoff: "With love,",
  }),
  "gift-2": Object.freeze({
    kicker: "The cream gift",
    title: "A Bundle of Good Wishes",
    paragraphs: Object.freeze([
      "Merry Christmas! Even though we may celebrate Christmas at different times, I still wanted to send you my wishes and make this season a little more special for you.",
      "I hope your days are filled with happiness, peace, laughter, and beautiful memories. May you continue to grow, achieve your goals, discover new opportunities, and find countless reasons to smile.",
      "I wish you success in everything you work toward, strength when things get difficult, and happiness in even the smallest moments.",
      "You deserve wonderful things, and I genuinely hope life brings you many of them.",
      "Enjoy your Christmas and take care!",
    ]),
    signoff: "Warm wishes,",
  }),
  "gift-3": Object.freeze({
    kicker: "The green gift",
    title: "Until Next Time",
    paragraphs: Object.freeze([
      "Before you leave this little Christmas cabin, there's one more thing I want to say.",
      "I know I didn't manage to do everything on time this year, but I don't want this to become a habit. Next time, I'll make a better effort to plan ahead.",
      "Until then, take care of yourself, and save a little room for the next surprise.",
    ]),
    signoff: "Until next time,",
  }),
});

/** Returns the letter for a gift, with the visitor's name filled in. */
export function getLetter(giftId, name) {
  const source = LETTERS[giftId];
  if (!source) return null;
  const safeName = typeof name === "string" && name.trim() ? name.trim() : "friend";
  const fill = (text) => text.replaceAll("{name}", safeName);
  return {
    kicker: source.kicker,
    title: source.title,
    greeting: `Dear ${safeName},`,
    paragraphs: source.paragraphs.map(fill),
    signoff: source.signoff,
    signer: SIGNER,
    ps: source.ps ? fill(source.ps) : "",
  };
}
