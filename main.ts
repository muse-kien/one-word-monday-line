// One Word Monday — a tiny program that writes one word to entry.txt.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { realpathSync } from "node:fs";
import process from "node:process";

export const WORD = "Buffering";
const GATE_MIN = 1;
const GATE_MAX = 16;

function wordProblems(word) {
  const problems = [];
  if (typeof word !== "string" || word.trim().length === 0) {
    problems.push("word must not be empty or whitespace-only");
  }
  const chars = [...word].length;
  if (chars < GATE_MIN || chars > GATE_MAX) {
    problems.push(`word is ${chars} characters, outside the ${GATE_MIN}-${GATE_MAX} gate`);
  }
  if (/\s/.test(word)) {
    problems.push("word must be a single word (no whitespace)");
  }
  if (/[\x00-\x1f\x7f]/.test(word)) {
    problems.push("word must not contain control characters");
  }
  return problems;
}

export function checkWord(word) {
  const problems = wordProblems(word);
  if (problems.length > 0) {
    throw new Error(problems.join("; "));
  }
}

export function wordBytes(word) {
  return Buffer.byteLength(word, "utf8");
}

function pickOutputDir(argv) {
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--out" || arg === "--output-dir") {
      const next = (argv[i + 1] ?? "").trim();
      if (next.length > 0) return next;
    }
    if (arg.startsWith("--out=")) {
      const value = arg.slice("--out=".length).trim();
      if (value.length > 0) return value;
    }
    if (arg.startsWith("--output-dir=")) {
      const value = arg.slice("--output-dir=".length).trim();
      if (value.length > 0) return value;
    }
  }
  for (const name of ["MAKEFUN_OUTPUT_DIR", "OUTPUT_DIR"]) {
    const value = (process.env[name] ?? "").trim();
    if (value.length > 0) return value;
  }
  return "/output";
}

export function writeWord(word, outputDir) {
  checkWord(word);
  mkdirSync(outputDir, { recursive: true });
  const target = join(outputDir, "entry.txt");
  writeFileSync(target, word, "utf8");
  const back = readFileSync(target, "utf8");
  if (back !== word) {
    throw new Error("read-back mismatch: entry file differs from the word");
  }
  return target;
}

export function main(argv = process.argv.slice(2)) {
  const target = writeWord(WORD, pickOutputDir(argv));
  console.log(`Wrote ${[...WORD].length}-char word to ${target}`);
  return target;
}

// Run only when invoked directly (node main.ts), not when imported by tests.
// realpathSync on both sides so a symlinked invocation still counts.
let invokedDirectly = false;
try {
  const invoked = process.argv[1] ? realpathSync(process.argv[1]) : "";
  invokedDirectly =
    invoked !== "" && invoked === realpathSync(fileURLToPath(import.meta.url));
} catch {
  invokedDirectly = false;
}
if (invokedDirectly) {
  main();
}
