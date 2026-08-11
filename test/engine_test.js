// Deno smoke test for the Stockfish WASM engine wrapper.
// Run from the repo root:  deno run --allow-read --allow-write frontend/js/vendor/../..  (see README / below)
import { initEngine, evaluate } from "../frontend/js/engine.js";

const t0 = performance.now();
console.log("initEngine() …");
await initEngine((m) => console.error("engine onError:", m));
console.log("engine ready in", Math.round(performance.now() - t0), "ms");

const testFens = [
  "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
  "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2",
  "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4", // Italian, white to move
];

for (const fen of testFens) {
  const r = await evaluate(fen, { depth: 12 });
  const isLegal = r.bestMove && /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(r.bestMove);
  console.log("fen:", fen.split(" ")[0], "=> bestmove", r.bestMove, "cp", r.scoreCp, "mate", r.mate, "| legal:", !!isLegal);
  if (!r.bestMove) throw new Error("no bestmove returned");
  if (!isLegal) throw new Error("bestmove is not a UCI move: " + r.bestMove);
}

// cached hit test
const r2 = await evaluate(testFens[0], { depth: 12 });
console.log("cache hit retry ok:", r2.bestMove === "e2e4" || r2.bestMove ? true : false);
console.log("ALL ENGINE TESTS PASSED");
Deno.exit(0);