// One Word Monday — make.fun entry
// https://make.fun/bounty/u-aldy998-one-word-monday-5ee29a92
//
// The word: "Buffering".
// Why this word: Monday, summarised in a single spinner-state. Everything is
// loading and nothing is done yet — the word is both a tech term and a mood,
// instantly legible to anyone who has ever stared at a loading wheel on a
// Monday morning. Nine characters, one word, no setup needed.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const CHOSEN_WORD = "Buffering";
export const MIN_WORD_LENGTH = 1;
export const MAX_WORD_LENGTH = 16;

export function validateWord(word: string): void {
  if (typeof word !== "string" || word.length === 0) {
    throw new Error("word must be non-empty");
  }
  if (word.length > MAX_WORD_LENGTH) {
    throw new Error(`word must be at most ${MAX_WORD_LENGTH} chars`);
  }
  if (/\s/.test(word)) {
    throw new Error("word must be a single word (no whitespace)");
  }
}

export function wordByteLength(word: string): number {
  return Buffer.byteLength(word, "utf8");
}

export function writeEntry(word: string, outputDir = "/output"): string {
  validateWord(word);
  mkdirSync(outputDir, { recursive: true });
  const outPath = resolve(outputDir, "entry.txt");
  // Plain write: no trailing newline by construction.
  writeFileSync(outPath, word, "utf8");
  const back = readFileSync(outPath, "utf8");
  if (back !== word) {
    throw new Error("read-back mismatch: entry file differs from the word");
  }
  if (wordByteLength(back) !== wordByteLength(word)) {
    throw new Error("read-back mismatch: entry file byte length differs");
  }
  return outPath;
}

function main(): void {
  const outputDir = process.argv[2] ?? "/output";
  const outPath = writeEntry(CHOSEN_WORD, outputDir);
  console.log(`Wrote ${CHOSEN_WORD.length}-char word to ${outPath}`);
}

const invokedDirectly =
  process.argv[1] !== undefined &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (invokedDirectly) {
  main();
}
