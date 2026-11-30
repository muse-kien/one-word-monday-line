# One Word Monday — "Buffering"

One-word entry for the make.fun competition
`u-aldy998-one-word-monday-5ee29a92`.

## The word

**Buffering** — 9 characters, one word.

Monday, summarised in a single spinner-state: everything is loading and
nothing is done yet. The word is both a tech term and a mood — the universal
loading wheel of a Monday morning.

## Run

```sh
node main.ts            # writes the word to /output/entry.txt (no trailing newline)
node main.ts /tmp/out   # write to a custom directory
```

## Test

```sh
node test.mjs
```

## Layout

- `main.ts` — the entry: the word constant, validation (non-empty, single
  word, 1–16 characters), and a writer with a read-back byte check.
- `test.mjs` — tests for the exact bytes, the character gate, the single-word
  rule, and determinism across runs.

## License

MIT
