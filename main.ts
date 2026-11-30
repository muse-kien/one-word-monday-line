// One Word Monday — entry: "Buffering".
// Why this word: the brain stalled mid-load while the week demands output —
// a fresh tech metaphor for Monday, instantly recognizable, no explanation needed.
// It beats generic fatigue labels (tired, sleepy) and clichés (coffee, ugh)
// because it has texture: the spinning wheel everyone has stared at.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

// The chosen word: exactly one word, 9 chars, inside the competition's 1-16 gate.
export const CHOSEN_WORD = "Buffering";
export const MAX_WORD_LENGTH = 16;

export function validateWord(word: string): void {
  if (typeof word !== "string" || word.length === 0) {
    throw new Error("entry word must not be empty");
  }
  if (word.trim() !== word || /\s/.test(word)) {
    throw new Error("entry must be a single word with no whitespace");
  }
  if (word.length > MAX_WORD_LENGTH) {
    throw new Error(`entry word must be at most ${MAX_WORD_LENGTH} chars`);
  }
}

export function writeEntry(word: string, outputDir: string): void {
  validateWord(word);
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(`${outputDir}/entry.txt`, word, "utf8");
  // Read-back: the file must hold exactly the word, byte-for-byte.
  const written = readFileSync(`${outputDir}/entry.txt`, "utf8");
  if (written !== word) {
    throw new Error("entry.txt does not match the chosen word");
  }
}

if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const outDir = process.argv[2] ?? "/output";
  writeEntry(CHOSEN_WORD, outDir);
  console.log(CHOSEN_WORD);
}
