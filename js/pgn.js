import { Chess } from "./vendor/chess.js";

const TAG_KEYS = {
  White: "white",
  Black: "black",
  Result: "result",
  Event: "event",
  Site: "site",
  Date: "date",
  ECO: "eco",
  Opening: "opening",
};

function sanitizeHeaders(text) {
  // chess.js uses a strict PGN grammar; drop header lines that don't parse so
  // one quirky tag doesn't abort the whole game.
  return text.replace(/^\[[^\]]*\]$/gm, (line) => {
    const m = line.match(/^\s*\[\s*([A-Za-z0-9]+)\s+"([^"]*)"\s*\]\s*$/);
    if (!m) return "";
    return `[${m[1]} "${m[2]}"]`;
  });
}

export function splitGames(text) {
  // Games are separated by a blank line followed by a new header tag.
  return text
    .split(/\n\s*\n(?=\s*\[[A-Za-z]+\s+")/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export function parseGameText(text) {
  const chess = new Chess();
  chess.loadPgn(sanitizeHeaders(text));
  const headers = chess.getHeaders();

  const board = new Chess();
  const moves = [];
  for (const m of chess.history({ verbose: true })) {
    const fen = board.fen();
    const turn = board.turn();
    const legal = board.moves({ verbose: true }).map((x) => x.lan);
    moves.push({ san: m.san, uci: m.lan, fen, turn, legal });
    board.move(m.lan);
  }

  const game = { moves };
  for (const [tag, key] of Object.entries(TAG_KEYS)) {
    game[key] = headers[tag] ?? "?";
  }
  return game;
}

export function parsePgnText(text) {
  return splitGames(text).map(parseGameText).filter((g) => g.moves.length > 0);
}

export function fenAfter(fen, uci) {
  const c = new Chess(fen);
  c.move(uci); // throws on illegal
  return c.fen();
}

export function sanFor(fen, uci) {
  const c = new Chess(fen);
  const m = c.move(uci);
  return m.san;
}