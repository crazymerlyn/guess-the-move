import { gameRating } from "./eval.js";

const KEY_LIBRARY = "gtm.library.v1";
const KEY_HISTORY = "gtm.history.v1";
const MAX_LIBRARY = 50;

function available() {
  if (typeof window === "undefined" || !window.localStorage) return false;
  try {
    const t = "__gtm_test__";
    window.localStorage.setItem(t, "1");
    window.localStorage.removeItem(t);
    return true;
  } catch {
    return false;
  }
}

function read(key) {
  if (!available()) return null;
  try {
    const raw = window.localStorage.getItem(key);
    return raw == null ? null : JSON.parse(raw);
  } catch {
    return null;
  }
}

function write(key, value) {
  if (!available()) return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

// FNV-1a over a canonical string; stable across sessions.
export function hash(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(36);
}

// Stable identity for a parsed game: headers + full move list.
export function gameId(game) {
  const key = [
    game.white,
    game.black,
    game.result,
    game.event,
    game.date,
    ...game.moves.map((m) => m.uci),
  ].join("|");
  return hash(key);
}

/* ---------------- Library (games added) ---------------- */

export function loadLibrary() {
  const arr = read(KEY_LIBRARY);
  return Array.isArray(arr) ? arr : [];
}

export function saveLibrary(games) {
  return write(KEY_LIBRARY, games.slice(-MAX_LIBRARY));
}

// Dedupe `incoming` against `existing` (by gameId), assign ids, persist and
// return the merged (capped) array.
export function mergeLibrary(existing, incoming) {
  const ids = new Set(existing.map((g) => g.id));
  for (const g of incoming) {
    if (!g.id) g.id = gameId(g);
    if (!ids.has(g.id)) {
      ids.add(g.id);
      existing.push(g);
    }
  }
  const trimmed = existing.slice(-MAX_LIBRARY);
  saveLibrary(trimmed);
  return trimmed;
}

/* ---------------- Performance history ---------------- */

export function loadHistory() {
  const h = read(KEY_HISTORY);
  return h && typeof h === "object" && !Array.isArray(h) ? h : {};
}

export function saveHistory(history) {
  return write(KEY_HISTORY, history);
}

export function recordResult(gameId_, stats, myColor) {
  const rating = gameRating(stats);
  const history = loadHistory();
  const list = history[gameId_] || (history[gameId_] = []);
  list.push({
    at: Date.now(),
    myColor,
    correct: stats.correct,
    guessed: stats.guessed,
    revealed: stats.revealed,
    cpLoss: stats.cpLoss,
    pct: Math.round(rating.pct),
    avg: rating.avg,
    grade: rating.grade,
  });
  saveHistory(history);
  return history;
}

// Sessions for one game, oldest first.
export function historyFor(id) {
  return loadHistory()[id] || [];
}

// Aggregate across every session of every game.
export function overallStats() {
  const history = loadHistory();
  let games = 0;
  let sessions = 0;
  let correct = 0;
  let guessed = 0;
  let cpLoss = 0;
  for (const [id, arr] of Object.entries(history)) {
    if (arr.length) games += 1;
    for (const s of arr) {
      sessions += 1;
      correct += s.correct;
      guessed += s.guessed;
      cpLoss += s.cpLoss;
    }
  }
  const pct = guessed ? (correct / guessed) * 100 : null;
  const avg = guessed ? Math.round(cpLoss / guessed) : null;
  return { games, sessions, correct, guessed, pct, avg };
}

export function clearAll() {
  const okLib = write(KEY_LIBRARY, []);
  const okHist = write(KEY_HISTORY, {});
  return okLib && okHist;
}