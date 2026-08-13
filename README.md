# Guess the Move

A chess training webapp: load master games (PGN), try to predict each move,
and get instant feedback — was it the master's move, and how good was your move
in the engine's eyes (centipawn loss, labelled great / good / inaccuracy /
mistake / blunder).

No build tooling required: the app is plain HTML/CSS/JS, fully static, and the
chess engine (Stockfish 16) runs entirely in the browser as WebAssembly.

## Running locally

Requires a modern browser (Firefox or Chrome) — no Python, Node or build step.

```bash
python3 -m http.server 8000
```

Open http://localhost:8000, paste or pick a PGN, click a game, and guess away.

The first 5 moves (10 half-moves) are played out; then you pick which side to
play (White or Black) and predict that side's moves — the opponent's moves are
played for you automatically. You can also hit **Reveal move** to skip a guess
without scoring.

## Deploying to Vercel

`vercel.json` makes the site static-hostable:

- `Cross-Origin-Opener-Policy: same-origin` and
  `Cross-Origin-Embedder-Policy: require-corp` on all responses, so the WASM
  engine's pthread build can use `SharedArrayBuffer`.
- Long-lived immutable caching for `js/vendor/`.

Push the repo to GitHub, then import it in the Vercel dashboard (framework
"Other", no build command needed), or run `vercel --prod` from this directory.

## How it works

- **`js/pgn.js`** parses PGNs in the browser with the vendored `chess.js`
  library, producing per-position FENs and legal moves (matching what the old
  Python backend returned) plus `fenAfter()` / `sanFor()` helpers.
- **`js/board.js`** renders an SVG board and handles click-move input.
- **`js/engine.js`** is a thin UCI wrapper around the vendored Stockfish WASM
  with a serialized job queue + eval cache + prefetch.
- **`js/eval.js`** converts engine scores to centipawn loss and quality labels.
- **`js/app.js`** drives the training flow.
- **Scoring** — for each position the engine reports the best move and its
  value. Your guessed move (and the master's) is applied locally, both resulting
  positions are evaluated, and your centipawn loss is the gap between the
  engine-best value and your move's value.

### Vendored engine & library

`js/vendor/` contains the published `lila-stockfish-web` build
(`sf16-7.js` / `sf16-7.wasm`, AGPL-3.0) together with its NNUE network
(`nn-ecb35f70ff2a.nnue`) so the app works fully offline with no API keys, and
`chess.js` (MIT, see `js/vendor/chess.js.LICENSE`).

## Tests

Run with [Deno](https://deno.com) (no Node/npm needed):

```bash
deno run --allow-read --allow-write test/engine_test.js   # engine smoke test
deno run --allow-read test/pgn_test.js                    # client-side PGN parsing
```

## Layout

```
index.html      UI (upload → game list → training → summary screens)
css/            styles
js/             board.js, engine.js, eval.js, pgn.js, app.js
js/vendor/      sf16-7.js/.wasm + nn-ecb35f70ff2a.nnue (Stockfish 16), chess.js
test/           deno tests
vercel.json     static hosting config (COOP/COEP + caching headers)
```
