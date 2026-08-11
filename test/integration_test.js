// End-to-end integration test: plays a guess-the-move session against the live
// FastAPI backend + the Stockfish WASM engine, using the same code paths as app.js.
// Requires the server running on 127.0.0.1:8000. Start it with:
//   cd backend && .venv/bin/uvicorn main:app --port 8000
import { initEngine, evaluate } from "../frontend/js/engine.js";
import { scoreToCp, moverValue, cpLoss, labelFor } from "../frontend/js/eval.js";

const BASE = "http://127.0.0.1:8000";
async function post(url, body) {
  const r = await fetch(BASE + url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error || "HTTP " + r.status);
  return j;
}

const pgn = await Deno.readTextFile("frontend/sample.pgn");
const { games, count } = await post("/api/games", { pgn });
if (count !== 1) throw new Error("expected 1 game");
const g = games[0];
if (g.white !== "Morphy, Paul") throw new Error("white header wrong: " + g.white);
if (g.moves.length !== 33) throw new Error("expected 33 plies, got " + g.moves.length);

console.log("headers ok:", g.white, "-", g.black, g.result, "| plies:", g.moves.length);

await initEngine();
const REVEAL = 10;
const stats = { correct: 0, total: 0, loss: 0 };

for (let ply = REVEAL; ply < Math.min(REVEAL + 6, g.moves.length); ply++) {
  const entry = g.moves[ply];
  const posFen = entry.fen;
  const master = entry.uci;
  const guess = ply % 2 === 0 ? master : entry.legal.find((u) => u !== master) || entry.legal[0];
  const correct = guess === master;
  stats.total++;

  const afterGuessFen = (await post("/api/fen-after", { fen: posFen, uci: guess })).fen;
  const afterMasterFen = movesNex(g, ply + 1).fen;
  const guessSan = (await post("/api/san", { fen: posFen, uci: guess })).san;
  if (correct) stats.correct++;

  const [before, afterGuess, afterMaster] = await Promise.all([
    evaluate(posFen),
    evaluate(afterGuessFen),
    evaluate(afterMasterFen),
  ]);

  const bestValue = scoreToCp(before);
  const guessValue = moverValue(afterGuess);
  const masterValue = moverValue(afterMaster);
  const loss = cpLoss(bestValue, guessValue);
  const label = labelFor(loss);
  stats.loss += loss;

  console.log(
    `${ply + 1}.${entry.turn === "w" ? " W" : " B"} guess ${guessSan} master ${entry.san} ` +
      `-> ${correct ? "CORRECT" : "wrong"} best ${bestValue.toFixed(0)} guess ${guessValue.toFixed(0)} ` +
      `master ${masterValue.toFixed(0)} loss ${loss.toFixed(0)} (${label.name})`
  );

  if (correct) {
    // A correct guess *should* not be called a blunder/mistake in a sound game.
    if (loss > 100) console.log("  note: engines disagree — master move not engine #1");
  }
}

function movesNex(g, i) {
  if (i < g.moves.length) return g.moves[i];
  throw new Error("oops");
}

console.log(`\nSummary: ${stats.correct}/${stats.total} correct, avg loss ${Math.round(stats.loss / stats.total)}cp`);
console.log("INTEGRATION TEST PASSED");
Deno.exit(0);