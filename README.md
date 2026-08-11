# Guess the Move

A chess training webapp: load master games (PGN), try to predict each move,
and get instant feedback — was it the master's move, and how good was your move
in the engine's eyes (centipawn loss, labelled great / good / inaccuracy /
mistake / blunder).

No build tooling required: the frontend is plain HTML/CSS/JS served by FastAPI,
and the chess engine (Stockfish 16) runs entirely in the browser as WebAssembly.

## Running

Requires Python 3.10+ (and a modern browser — Firefox or Chrome).

```bash
cd backend
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/uvicorn main:app --port 8000
```

Open http://localhost:8000, paste or pick a PGN, click a game, and guess away.

The first 5 moves (10 half-moves) are revealed; after that every move is
up for prediction. You can also hit **Reveal move** to skip one without
scoring.

## How it works

- **`backend/`** — FastAPI. `POST /api/games` parses a PGN with `python-chess`
  and returns every position as a FEN plus its legal moves; `POST /api/fen-after`
  and `POST /api/san` help the frontend evaluate arbitrary guesses. The server
  also serves the static frontend and sets `Cross-Origin-Opener-Policy` /
  `Cross-Origin-Embedder-Policy` headers so the WASM engine can use
  `SharedArrayBuffer` (required by its pthread build).
- **`frontend/`** — vanilla JS modules. `board.js` renders an SVG board and
  handles click-move input; `engine.js` is a thin UCI wrapper around the
  vendored Stockfish WASM with a serialized job queue + eval cache + prefetch;
  `eval.js` converts engine scores to centipawn loss and quality labels;
  `app.js` drives the training flow.
- **Scoring** — for each position the engine reports the best move and its
  value. Your guessed move (and the master's) is applied via the backend, both
  resulting positions are evaluated, and your centipawn loss is the gap between
  the engine-best value and your move's value.

### Vendored engine

`frontend/js/vendor/` contains the published `lila-stockfish-web` build
(`sf16-7.js` / `sf16-7.wasm`, AGPL-3.0) together with its NNUE network
(`nn-ecb35f70ff2a.nnue`) so the app works fully offline with no API keys.

## Tests

Run with [Deno](https://deno.com) (or any browser — but no Node/npm is needed):

```bash
# engine smoke test (no server needed)
deno run --allow-read --allow-write --allow-net test/engine_test.js

# end-to-end: drives the live API + engine like the browser does
backend/.venv/bin/uvicorn --app-dir backend main:app --port 8000 &
deno run --allow-read --allow-write --allow-net --allow-env test/integration_test.js
```

## Layout

```
backend/        FastAPI app (PGN parsing, move/FEN/SAN endpoints, static serving)
frontend/
  index.html    UI (upload → game list → training → summary screens)
  css/          styles
  js/           board.js, engine.js, eval.js, app.js
  js/vendor/    sf16-7.js/.wasm + nn-ecb35f70ff2a.nnue (Stockfish 16)
test/           deno tests
```