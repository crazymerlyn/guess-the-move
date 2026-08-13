// Deno test for client-side PGN parsing (replaces the old server integration test).
// Run from the repo root:  deno run --allow-read test/pgn_test.js
import { parsePgnText, fenAfter, sanFor } from "../js/pgn.js";

let failures = 0;
function check(name, cond, extra = "") {
  if (cond) {
    console.log("PASS", name);
  } else {
    failures += 1;
    console.log("FAIL", name, extra);
  }
}

const pgn = await Deno.readTextFile("./sample.pgn");
const games = parsePgnText(pgn);
check("sample parses to 1 game", games.length === 1, "got " + games.length);
const g = games[0];
check("white header", g.white === "Morphy, Paul", g.white);
check("black header", g.black === "Duke Karl / Count Isouard", g.black);
check("result header", g.result === "1-0", g.result);
check("33 plies", g.moves.length === 33, "got " + g.moves.length);

const m0 = g.moves[0];
check("move0 san e4", m0.san === "e4", m0.san);
check("move0 uci e2e4", m0.uci === "e2e4", m0.uci);
check(
  "move0 fen is startpos",
  m0.fen.startsWith("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w"),
  m0.fen
);
check("move0 turn w", m0.turn === "w", m0.turn);
check("move0 has 20 legal moves", m0.legal.length === 20, "got " + m0.legal.length);
check("e2e4 is legal at move0", m0.legal.includes("e2e4"));
check("last move is Rd8#", g.moves[32].san === "Rd8#", g.moves[32].san);

// fenAtPly-style consistency: replaying moves must land on the recorded fens
const b = new (await import("../js/vendor/chess.js")).Chess();
for (let i = 0; i < g.moves.length; i++) {
  const before = b.fen();
  if (g.moves[i].fen !== before) {
    check("fen consistency at ply " + i, false, g.moves[i].fen + " vs " + before);
    break;
  }
  b.move(g.moves[i].uci);
}
check("replayed game ends in checkmate", b.isCheckmate(), b.fen());

// helpers
const start = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
check("fenAfter(startpos, e2e4)", fenAfter(start, "e2e4") === "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1", fenAfter(start, "e2e4"));
check("sanFor(startpos, e2e4)", sanFor(start, "e2e4") === "e4", sanFor(start, "e2e4"));
let threw = false;
try { fenAfter(start, "e2e5"); } catch (e) { threw = true; }
check("fenAfter rejects illegal move", threw);

// multi-game
const two = parsePgnText(pgn + "\n\n" + pgn);
check("two games parsed", two.length === 2, "got " + two.length);

// malformed header tolerance
const quirky = '[Event "Bad (quote"]\n[White "A"]\n\n1.e4 e5 2.Nf3 1-0';
const q = parsePgnText(quirky)[0];
check("malformed header dropped gracefully", q && q.moves.length === 3, q ? q.moves.length : "no game");

console.log(failures === 0 ? "ALL PGN TESTS PASSED" : failures + " TEST(S) FAILED");
Deno.exit(failures === 0 ? 0 : 1);
