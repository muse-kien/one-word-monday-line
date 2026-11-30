// Tests for the One Word Monday entry: the word "Buffering".
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  CHOSEN_WORD,
  MAX_WORD_LENGTH,
  MIN_WORD_LENGTH,
  validateWord,
  wordByteLength,
  writeEntry,
} from "./main.ts";

const EXPECTED = "Buffering";

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`ok ${passed} - ${name}`);
}

function tempDir(prefix) {
  return mkdtempSync(join(tmpdir(), prefix));
}

function runCli(dir) {
  const result = spawnSync("node", ["main.ts", dir], {
    encoding: "utf8",
    cwd: new URL(".", import.meta.url).pathname,
  });
  assert.equal(result.status, 0, result.stderr);
  return readFileSync(join(dir, "entry.txt"));
}

check("exported constant is the word", () => {
  assert.equal(CHOSEN_WORD, EXPECTED);
});

check("word is 9 chars, inside the 1-16 gate", () => {
  assert.equal(CHOSEN_WORD.length, 9);
  assert.ok(CHOSEN_WORD.length >= MIN_WORD_LENGTH);
  assert.ok(CHOSEN_WORD.length <= MAX_WORD_LENGTH);
});

check("word is a single word with no whitespace", () => {
  assert.equal(/\s/.test(CHOSEN_WORD), false);
  assert.equal(CHOSEN_WORD.trim(), CHOSEN_WORD);
});

check("word is pure ASCII", () => {
  assert.equal(/^[\x00-\x7f]*$/.test(CHOSEN_WORD), true);
});

check("validator accepts the chosen word", () => {
  validateWord(CHOSEN_WORD);
});

check("wordByteLength counts UTF-8 bytes", () => {
  assert.equal(wordByteLength(CHOSEN_WORD), 9);
  assert.equal(wordByteLength(""), 0);
});

check("validator rejects an empty string", () => {
  assert.throws(() => validateWord(""), /non-empty/);
});

check("validator rejects a multi-word string", () => {
  assert.throws(() => validateWord("Buffer ing"), /single word/);
});

check("validator rejects a 17-char word", () => {
  assert.throws(() => validateWord("B".repeat(17)), /at most 16/);
});

check("writeEntry writes exactly 9 bytes, no trailing newline", () => {
  const dir = tempDir("owm-test-");
  try {
    const outPath = writeEntry(CHOSEN_WORD, dir);
    const bytes = readFileSync(outPath);
    assert.equal(bytes.length, 9);
    assert.equal(bytes.toString("utf8"), EXPECTED);
    assert.equal(bytes[bytes.length - 1], 0x67); // 'g', the last byte
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

check("CLI run is deterministic across two runs", () => {
  const dirA = tempDir("owm-a-");
  const dirB = tempDir("owm-b-");
  try {
    const a = runCli(dirA);
    const b = runCli(dirB);
    assert.deepEqual(a, b);
    assert.equal(a.toString("utf8"), EXPECTED);
  } finally {
    rmSync(dirA, { recursive: true, force: true });
    rmSync(dirB, { recursive: true, force: true });
  }
});

check("CLI prints the word length", () => {
  const dir = tempDir("owm-c-");
  try {
    const result = spawnSync("node", ["main.ts", dir], {
      encoding: "utf8",
      cwd: new URL(".", import.meta.url).pathname,
    });
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /9-char word/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

console.log(`${passed} tests passed`);
