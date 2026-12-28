#!/usr/bin/env node
/**
 * Generates an allowlist hash for src/approved-visitors.js.
 *
 *   node tools/hash-name.mjs "Visitor Name"
 *
 * Keep this normalization in sync with tidyName() in src/visitor.js.
 */
import { createHash } from "node:crypto";

const ZERO_WIDTH = /[\u200B-\u200D\uFEFF]/g;
const SINGLE_QUOTES = /[\u2018\u2019]/g;
const DOUBLE_QUOTES = /[\u201C\u201D]/g;

function normalize(value) {
  return String(value ?? "")
    .normalize("NFKC")
    .replace(ZERO_WIDTH, "")
    .replace(SINGLE_QUOTES, "'")
    .replace(DOUBLE_QUOTES, '"')
    .replace(/\s+/gu, " ")
    .trim()
    .toLowerCase();
}

const raw = process.argv.slice(2).join(" ");
if (!raw.trim()) {
  console.error('Usage: node tools/hash-name.mjs "Visitor Name"');
  process.exit(1);
}

const hash = createHash("sha256").update(normalize(raw), "utf8").digest("hex");
console.log(hash);
