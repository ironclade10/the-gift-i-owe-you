import { APPROVED_VISITOR_HASHES } from "./approved-visitors.js?v=11";
import { sha256Hex } from "./sha256.js?v=11";

const ZERO_WIDTH = /[\u200B-\u200D\uFEFF]/g;
const SINGLE_QUOTES = /[\u2018\u2019]/g;
const DOUBLE_QUOTES = /[\u201C\u201D]/g;

/**
 * Cleans up input for display: Unicode-normalized, no hidden characters,
 * straight quotes, single spaces, and no outer whitespace.
 */
function tidyName(value) {
  return String(value ?? "")
    .normalize("NFKC")
    .replace(ZERO_WIDTH, "")
    .replace(SINGLE_QUOTES, "'")
    .replace(DOUBLE_QUOTES, '"')
    .replace(/\s+/gu, " ")
    .trim();
}

/** The name shown to the visitor. Capitalization is kept as typed. */
export function cleanDisplayName(value) {
  return tidyName(value);
}

/** The canonical form used for the allowlist check. */
export function normalizeVisitorName(value) {
  return tidyName(value).toLowerCase();
}

export function hashVisitorName(value) {
  return sha256Hex(normalizeVisitorName(value));
}

/**
 * Checks the visitor's name against hashed allowlist entries.
 * No plaintext approved names are stored in the client.
 */
export function isApprovedVisitor(value) {
  const digest = hashVisitorName(value);
  let matched = false;

  for (const expected of APPROVED_VISITOR_HASHES) {
    if (typeof expected !== "string" || expected.length !== 64) continue;
    const candidate = expected.toLowerCase();
    let difference = 0;
    for (let i = 0; i < 64; i += 1) {
      difference |= digest.charCodeAt(i) ^ candidate.charCodeAt(i);
    }
    if (difference === 0) matched = true;
  }

  return matched;
}
