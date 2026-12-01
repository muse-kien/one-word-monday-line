// Tests for the One Word Monday entry.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { WORD, checkWord, main, wordBytes, writeWord } from "./main.ts";

const EXPECTED = "Buffering";
const HERE = fileURLToPath(new URL(".", import.meta.url));

function tempDir(prefix) {
  return mkdtempSync(join(tmpdir(), prefix));
}

function runCli(args, env = {}) {
  return spawnSync("node", ["main.ts", ...args], {
    encoding: "utf8",
    cwd: HERE,
    env: { ...process.env, ...env },
  });
}

describe("the word", () => {
  it("is Buffering", () => {
    assert.equal(WORD, EXPECTED);
  });

  it("is 9 characters, inside the 1-16 gate", () => {
    assert.equal([...WORD].length, 9);
    assert.equal(WORD.length, 9);
  });

  it("is a single word with no whitespace", () => {
    assert.equal(/\s/.test(WORD), false);
    assert.equal(WORD.trim(), WORD);
  });

  it("is pure ASCII, 9 bytes", () => {
    assert.equal(/^[\x20-\x7e]*$/.test(WORD), true);
    assert.equal(wordBytes(WORD), 9);
  });

  it("passes the validator", () => {
    checkWord(WORD);
  });
});

describe("the validator", () => {
  it("rejects an empty string", () => {
    assert.throws(() => checkWord(""), /empty/);
  });

  it("rejects a whitespace-only string", () => {
    assert.throws(() => checkWord("   "), /empty/);
  });

  it("rejects a multi-word string", () => {
    assert.throws(() => checkWord("Buffer ing"), /single word/);
  });

  it("rejects a word with a newline", () => {
    assert.throws(() => checkWord("Buffer\ning"), /single word/);
  });

  it("rejects a word with a control character", () => {
    assert.throws(() => checkWord("Buffer\x01ing"), /control characters/);
  });

  it("rejects a 17-character word", () => {
    assert.throws(() => checkWord("B".repeat(17)), /outside the 1-16 gate/);
  });

  it("accepts a 1-character word and a 16-character word", () => {
    checkWord("B");
    checkWord("B".repeat(16));
  });
});

describe("writing the entry", () => {
  it("writes exactly 9 bytes, no trailing newline", () => {
    const dir = tempDir("owm-test-");
    try {
      const outPath = writeWord(WORD, dir);
      const bytes = readFileSync(outPath);
      assert.equal(bytes.length, 9);
      assert.equal(bytes.toString("utf8"), EXPECTED);
      assert.equal(bytes[bytes.length - 1], 0x67); // 'g'
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("CLI run is deterministic across two runs", () => {
    const dirA = tempDir("owm-a-");
    const dirB = tempDir("owm-b-");
    try {
      const a = runCli(["--out", dirA]);
      const b = runCli(["--out", dirB]);
      assert.equal(a.status, 0, a.stderr);
      assert.equal(b.status, 0, b.stderr);
      assert.equal(readFileSync(join(dirA, "entry.txt"), "utf8"), EXPECTED);
      assert.equal(readFileSync(join(dirB, "entry.txt"), "utf8"), EXPECTED);
    } finally {
      rmSync(dirA, { recursive: true, force: true });
      rmSync(dirB, { recursive: true, force: true });
    }
  });

  it("CLI prints the word length", () => {
    const dir = tempDir("owm-c-");
    try {
      const result = runCli(["--out", dir]);
      assert.equal(result.status, 0, result.stderr);
      assert.match(result.stdout, /9-char word/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("accepts the --out= form", () => {
    const dir = tempDir("owm-d-");
    try {
      const result = runCli([`--out=${dir}`]);
      assert.equal(result.status, 0, result.stderr);
      assert.equal(readFileSync(join(dir, "entry.txt"), "utf8"), EXPECTED);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("honours MAKEFUN_OUTPUT_DIR", () => {
    const dir = tempDir("owm-e-");
    try {
      const result = runCli([], { MAKEFUN_OUTPUT_DIR: dir });
      assert.equal(result.status, 0, result.stderr);
      assert.equal(readFileSync(join(dir, "entry.txt"), "utf8"), EXPECTED);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("ignores an empty MAKEFUN_OUTPUT_DIR and uses OUTPUT_DIR", () => {
    const dir = tempDir("owm-f-");
    try {
      const result = runCli([], { MAKEFUN_OUTPUT_DIR: "   ", OUTPUT_DIR: dir });
      assert.equal(result.status, 0, result.stderr);
      assert.equal(readFileSync(join(dir, "entry.txt"), "utf8"), EXPECTED);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("main() writes the word and returns the path", () => {
    const dir = tempDir("owm-g-");
    try {
      const target = main(["--out", dir]);
      assert.equal(target, join(dir, "entry.txt"));
      assert.equal(readFileSync(target, "utf8"), EXPECTED);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
