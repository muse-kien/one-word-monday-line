import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, rmSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const WORD = "Buffering";

function run(outDir) {
  execFileSync("node", ["main.ts", outDir], { stdio: "pipe" });
  return readFileSync(join(outDir, "entry.txt"));
}

test("output is exactly the chosen word", () => {
  const dir = mkdtempSync(join(tmpdir(), "owm-"));
  try {
    assert.equal(run(dir).toString("utf8"), WORD);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("word is 9 chars, within the 1-16 gate", () => {
  assert.equal(WORD.length, 9);
  assert.ok(WORD.length >= 1 && WORD.length <= 16);
});

test("single word, no whitespace, no trailing newline", () => {
  const dir = mkdtempSync(join(tmpdir(), "owm-"));
  try {
    const bytes = run(dir);
    assert.equal(bytes.length, 9);
    assert.equal(bytes[bytes.length - 1], 0x67); // ends in 'g', not '\n'
    assert.ok(!/\s/.test(WORD));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("output is deterministic across runs", () => {
  const d1 = mkdtempSync(join(tmpdir(), "owm-"));
  const d2 = mkdtempSync(join(tmpdir(), "owm-"));
  try {
    assert.deepEqual(run(d1), run(d2));
  } finally {
    rmSync(d1, { recursive: true, force: true });
    rmSync(d2, { recursive: true, force: true });
  }
});

test("output is pure ASCII", () => {
  const dir = mkdtempSync(join(tmpdir(), "owm-"));
  try {
    const bytes = run(dir);
    assert.ok([...bytes].every((b) => b < 128));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// --- Second-revision tests: exported constant + validator ---

import { CHOSEN_WORD, MAX_WORD_LENGTH, validateWord } from "./main.ts";

test("exported CHOSEN_WORD is the chosen word", () => {
  assert.equal(CHOSEN_WORD, "Buffering");
  assert.equal(CHOSEN_WORD.length, 9);
  assert.equal(MAX_WORD_LENGTH, 16);
});

test("validator accepts the chosen word", () => {
  assert.doesNotThrow(() => validateWord(CHOSEN_WORD));
});

test("validator rejects empty and whitespace-only words", () => {
  assert.throws(() => validateWord(""), /must not be empty/);
  assert.throws(() => validateWord("   "), /single word/);
});

test("validator rejects multi-word entries", () => {
  assert.throws(() => validateWord("Buffering please"), /single word/);
  assert.throws(() => validateWord(" Buffering"), /single word/);
});

test("validator rejects words over the 16-char gate", () => {
  assert.throws(() => validateWord("BufferingBuffering"), /at most 16/);
});

test("output file byte length equals word length", () => {
  const dir = mkdtempSync(join(tmpdir(), "owm-"));
  try {
    const bytes = run(dir);
    assert.equal(bytes.length, CHOSEN_WORD.length);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
