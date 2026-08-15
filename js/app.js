import { Board, ANIM_MS } from "./board.js";
import { initEngine, evaluate, prefetch } from "./engine.js";
import { parsePgnText, fenAfter, sanFor } from "./pgn.js";
import {
  scoreToCp,
  moverValue,
  cpLoss,
  labelFor,
  formatCpl,
  gameRating,
} from "./eval.js";
import {
  loadLibrary,
  loadHistory,
  mergeLibrary,
  historyFor,
  recordResult,
  overallStats,
  clearAll,
} from "./store.js";

const REVEAL = 10; // half-moves revealed before guessing starts

const $ = (id) => document.getElementById(id);
const screens = {
  upload: $("screen-upload"),
  games: $("screen-games"),
  train: $("screen-train"),
  done: $("screen-done"),
};

const S = {
  games: [],
  gameIdx: -1,
  game: null,
  moves: [],
  ply: 0,
  myColor: "w",
  phase: "idle", // 'guess' | 'feedback' | 'short'
  guessUci: null,
  verdicts: [],
  stats: { correct: 0, guessed: 0, revealed: 0, cpLoss: 0, labels: {} },
  trainAll: false,
  analyzing: false,
  revealing: true,
};

let engineOk = false;
let justScored = -1; // ply index scored in the most recent render, or -1
let presenting = false; // true while the board is auto-animating a sequence of moves
let sessionId = 0; // incremented per game load; stale walkers bail out

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function showScreen(name) {
  for (const [key, el] of Object.entries(screens)) {
    el.hidden = key !== name;
  }
  if (name === "train") window.scrollTo(0, 0);
}

function setStatus(text, isError = false) {
  $("status").textContent = text;
  $("status").style.color = isError ? "var(--red)" : "";
}

function pawnStr(cp) {
  const p = cp / 100;
  if (p === 0) return "0.00";
  return (p > 0 ? "+" : "") + p.toFixed(2);
}

/* ---------------- Upload / game list ---------------- */

async function loadPgn() {
  const pgn = $("pgn-input").value.trim();
  if (!pgn) {
    $("upload-error").textContent = "Paste a PGN first.";
    $("upload-error").hidden = false;
    return;
  }
  $("upload-error").hidden = true;
  $("load-pgn").disabled = true;
  setStatus("Parsing PGN…");
  try {
    const parsed = parsePgnText(pgn);
    S.games = mergeLibrary(S.games, parsed);
    S.gameIdx = -1;
    showScreen("games");
    renderGameList();
    renderLibrarySummary();
    const noun = parsed.length === 1 ? "game" : "games";
    setStatus(`Added ${parsed.length} ${noun}; library now has ${S.games.length}`);
  } catch (e) {
    $("upload-error").textContent = "Failed to parse PGN: " + e.message;
    $("upload-error").hidden = false;
    setStatus("", false);
  } finally {
    $("load-pgn").disabled = false;
  }
}

function renderGameList() {
  const list = $("game-list");
  list.textContent = "";
  S.games.forEach((g, i) => {
    const item = document.createElement("div");
    item.className = "game-item";
    const names = document.createElement("div");
    names.className = "names";
    names.innerHTML = `<div>${esc(g.white)} <span class="vs">vs</span> ${esc(g.black)}</div>`;
    const meta = document.createElement("div");
    meta.className = "meta";
    const info = [g.opening, g.event, g.date].filter(Boolean).join(" · ");
    const badge = document.createElement("div");
    badge.className = "result-badge";
    badge.textContent = g.result;
    const infoEl = document.createElement("div");
    infoEl.textContent = info;
    meta.appendChild(badge);
    meta.appendChild(infoEl);
    meta.appendChild(perfNode(historyFor(g.id)));
    item.appendChild(names);
    item.appendChild(meta);
    item.addEventListener("click", () => startGame(i));
    list.appendChild(item);
  });
}

function perfNode(sessions) {
  const el = document.createElement("div");
  if (!sessions.length) {
    el.className = "perf none";
    el.textContent = "Not played yet";
    return el;
  }
  const best = sessions.reduce((a, b) => (b.pct >= a.pct ? b : a), sessions[0]);
  const last = sessions[sessions.length - 1];
  el.className = "perf";
  el.textContent = `Played ${sessions.length}\u00d7 \u00b7 Best ${best.pct}% (avg ${best.avg}cp) \u00b7 Last ${last.pct}%`;
  return el;
}

function renderLibrarySummary() {
  const st = overallStats();
  const total = S.games.length;
  const libInfo = $("library-info");
  const libStats = $("library-stats");
  if (st.guessed) {
    const text = `All-time: <b>${st.games}</b> game${st.games === 1 ? "" : "s"} played \u00b7 <b>${st.pct.toFixed(0)}%</b> accuracy \u00b7 avg <b>${formatCpl(st.avg)}</b> loss`;
    if (libInfo) libInfo.innerHTML = `Library: <b>${total}</b> game${total === 1 ? "" : "s"} \u00b7 ` + text;
    if (libStats) libStats.innerHTML = text;
  } else {
    const text = `Library: <b>${total}</b> game${total === 1 ? "" : "s"} \u00b7 not played yet`;
    if (libInfo) libInfo.innerHTML = text;
    if (libStats) libStats.innerHTML = `Not played yet \u00b7 <b>${total}</b> game${total === 1 ? "" : "s"} in library`;
  }
  const summary = $("library-summary");
  if (summary) summary.hidden = total === 0;
}

function restoreLibrary() {
  S.games = loadLibrary();
  renderLibrarySummary();
}

function clearLibrary() {
  const hist = loadHistory();
  if (!S.games.length && !Object.keys(hist).length) {
    setStatus("Nothing to clear.");
    return;
  }
  if (!confirm("Remove all saved games and performance history? This cannot be undone.")) return;
  clearAll();
  S.games = [];
  S.gameIdx = -1;
  renderGameList();
  renderLibrarySummary();
  showScreen("upload");
  setStatus("Library cleared.");
}

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/* ---------------- Engine ---------------- */

async function bootEngine() {
  setStatus("Loading Stockfish (WASM)…");
  try {
    await initEngine((msg) => setStatus("Engine error: " + msg, true));
    engineOk = true;
    setStatus("Engine ready");
  } catch (e) {
    engineOk = false;
    setStatus("Engine unavailable: " + e.message, true);
  }
}

/* ---------------- Training ---------------- */

function startGame(idx, trainAll) {
  const g = S.games[idx];
  if (!g) return;
  S.gameIdx = idx;
  S.trainAll = !!trainAll;
  $("side-picker-note").textContent = `${g.white} — ${g.black}`;
  $("side-picker").hidden = false;
}

function chooseSide(color) {
  S.myColor = color;
  $("side-picker").hidden = true;
  loadGame();
}

function loadGame() {
  const g = S.games[S.gameIdx];
  S.game = g;
  S.moves = g.moves;
  S.ply = 0;
  S.verdicts = new Array(S.moves.length).fill(null);
  S.stats = { correct: 0, guessed: 0, revealed: 0, cpLoss: 0, labels: {} };
  S.phase = "guess";
  S.analyzing = false;
  S.guessUci = null;
  justScored = -1;
  sessionId += 1;
  const mySession = sessionId;

  board.reset();
  $("game-meta").textContent = "";
  $("feedback").hidden = true;
  renderMeta();

  showScreen("train");
  renderMoveList();

  if (S.moves.length <= REVEAL) {
    finishGame(false);
    return;
  }
  S.ply = 0;
  S.revealing = true;
  prefetchAround(REVEAL);
  presentPosition();
}

function renderMeta() {
  const g = S.game;
  const meta = `${
    g.event && g.event !== "?" ? g.event + " · " : ""
  }${g.white} ${g.result} ${g.black}`;
  $("game-meta").innerHTML = `<div class="title">${esc(g.white)} — ${esc(g.black)}</div>
    <div class="sub">${esc(meta)}</div><div class="sub">${esc(g.opening || "")}${g.eco ? " · " + esc(g.eco) : ""}</div>`;
}

async function presentPosition() {
  if (presenting) return;
  presenting = true;
  const mySession = sessionId;
  try {
    while (true) {
      if (sessionId !== mySession) return;
      const p = S.ply;
      if (p >= S.moves.length) {
        finishGame(true);
        return;
      }
      if (p >= REVEAL) S.revealing = false;

      const entry = S.moves[p];
      boardPos(entry.fen, p > 0 ? lastMoveFromTo(p - 1) : undefined);
      board.setLegal(entry.legal);
      board.setLastMove(p > 0 ? lastMoveFromTo(p - 1) : null);
      board.setSelected(null);
      S.phase = "guess";
      S.analyzing = false;
      S.guessUci = null;
      $("btn-continue").hidden = true;
      $("feedback").hidden = true;

      const myTurn = entry.turn === S.myColor && !S.revealing;
      if (myTurn) {
        $("btn-reveal").hidden = false;
        const mvNum = Math.floor(p / 2) + 1;
        const who = entry.turn === "w" ? "White" : "Black";
        setStatus(`Move ${mvNum} — ${who} to play. Guess the move!`);
        renderMoveList();
        prefetchAround(p);
        return;
      }

      // Auto-play this move (opening reveal or opponent's move).
      $("btn-reveal").hidden = true;
      if (!S.revealing) {
        S.verdicts[p] = { cls: "opponent", cp: null, label: null, san: entry.san };
      }
      renderMoveList();
      await wait(ANIM_MS + 120);
      S.ply = p + 1;
      S.guessUci = null;
    }
  } finally {
    presenting = false;
  }
}

function lastMoveFromTo(plyIdx) {
  const uci = S.moves[plyIdx].uci;
  return { from: uci.slice(0, 2), to: uci.slice(2, 4), uci };
}

function boardPos(fen, move) {
  board.setFen(fen, move);
}

function fenAtPly(i) {
  return i < S.moves.length ? S.moves[i].fen : null;
}

function prefetchAround(ply) {
  const near = [];
  const far = [];
  for (let i = 0; i < 2; i++) {
    const f = fenAtPly(ply + i);
    if (f) near.push(f);
  }
  for (let i = 2; i < 4; i++) {
    const f = fenAtPly(ply + i);
    if (f) far.push(f);
  }
  prefetch(near);
  prefetch(far, { depth: 12 });
}

function onPick(from, to) {
  if (S.phase !== "guess" || S.analyzing) return;
  const legal = S.moves[S.ply].legal;
  const candidates = legal.filter((u) => u.slice(0, 2) === from && u.slice(2, 4) === to);
  if (candidates.length === 0) return;
  let guess;
  const promos = candidates.filter((c) => c.length === 5);
  if (promos.length) guess = promos.find((c) => c.endsWith("q")) || promos[0];
  else guess = candidates[0];
  submitGuess(guess);
}

async function submitGuess(guessUci) {
  S.analyzing = true;
  S.guessUci = guessUci;
  $("btn-reveal").disabled = true;
  setStatus("Analyzing your move…");
  const result = await computeResult(guessUci);
  S.analyzing = false;
  applyStats(result);
  justScored = S.ply;
  renderFeedback(result);
  renderMoveList();
  renderScoreboard();
  $("btn-reveal").disabled = false;
}

async function computeResult(guessUci) {
  const p = S.ply;
  const posFen = S.moves[p].fen;
  const masterUci = S.moves[p].uci;
  const masterSan = S.moves[p].san;
  const correct = guessUci === masterUci;

  const out = {
    ply: p,
    correct,
    masterUci,
    masterSan,
    guessUci,
    guessSan: null,
    bestUci: null,
    bestSan: null,
    loss: null,
    lossVsMaster: null,
    label: null,
    evals: { before: null, afterMaster: null, afterGuess: null },
    evalsOk: false,
  };

  try {
    out.guessSan = sanFor(posFen, guessUci);
  } catch (e) {
    out.guessSan = guessUci;
  }

  if (!engineOk) return out;

  try {
    const afterGuessFen = fenAfter(posFen, guessUci);
    const afterMasterFen = fenAtPly(p + 1) || fenAfter(posFen, masterUci);
    const [before, afterGuess, afterMaster] = await Promise.all([
      evaluate(posFen),
      evaluate(afterGuessFen),
      evaluate(afterMasterFen),
    ]);
    out.evals.before = before;
    out.evals.afterGuess = afterGuess;
    out.evals.afterMaster = afterMaster;
    out.evalsOk = true;

    out.bestUci = before.bestMove;
    const bestValue = scoreToCp(before);
    const guessValue = moverValue(afterGuess);
    const masterValue = moverValue(afterMaster);

    out.loss = cpLoss(bestValue, guessValue);
    out.lossVsMaster = cpLoss(masterValue, guessValue);
    out.label = labelFor(out.loss);
    if (out.bestUci && out.bestUci !== guessUci) {
      try {
        out.bestSan = sanFor(posFen, out.bestUci);
      } catch (e) {
        out.bestSan = out.bestUci;
      }
    }
    return out;
  } catch (e) {
    console.error(e);
    return out;
  }
}

function applyStats(result) {
  const st = S.stats;
  st.guessed += 1;
  if (result.correct) st.correct += 1;
  if (result.loss != null) st.cpLoss += result.loss;
  if (result.label) {
    st.labels[result.label.name] = (st.labels[result.label.name] || 0) + 1;
  }
  const cls = result.correct ? "correct" : "wrong";
  const cp = result.loss == null ? null : result.loss;
  S.verdicts[S.ply] = { cls, cp, label: result.label ? result.label.name : null, san: result.masterSan };
}

function renderFeedback(r) {
  $("feedback").hidden = false;
  const head = $("feedback-head");
  const moves = $("feedback-moves");
  const evals = $("feedback-evals");
  if (!head || !moves || !evals) {
    rebuildFeedback(r);
    return;
  }
  head.textContent = "";
  moves.textContent = "";
  evals.textContent = "";

  const h = document.createElement("div");
  if (r.correct) {
    h.className = "head";
    h.style.color = "var(--green)";
    h.textContent = "Correct!";
  } else {
    h.className = "head";
    h.style.color = "var(--red)";
    h.textContent = "Wrong";
  }
  head.appendChild(h);

  const mk = (label, txt, opt) => {
    const row = document.createElement("div");
    row.innerHTML = `<div class="label">${label}</div>`;
    const v = document.createElement("div");
    v.innerHTML = txt;
    if (opt && opt.color) v.style.color = opt.color;
    row.appendChild(v);
    moves.appendChild(row);
  };

  mk("Your move", r.guessSan || r.guessUci, r.correct ? { color: "var(--green)" } : { color: "var(--red)" });
  mk("Master", r.masterSan);

  let ev = "";
  if (r.evalsOk) {
    const before = r.evals.before;
    const bestKnown = pawnStr(scoreToCp(before));
    const masterP = pawnStr(moverValue(r.evals.afterMaster));
    const guessP = pawnStr(moverValue(r.evals.afterGuess));
    ev += `Best: ${esc(r.bestUci ? displaySan(r.bestSan, r.bestUci) : "--")} (${bestKnown})<br>`;
    ev += `Master: ${r.masterSan} → ${masterP}<br>`;
    ev += `You: ${esc(r.guessSan || r.guessUci)} → ${guessP}<br>`;
    ev += `<b>Loss vs engine best: ${formatCpl(r.loss)}</b> `;
    if (r.label) ev += `<span class="badge" style="background:${r.label.color}">${r.label.name.toUpperCase()}</span>`;
    if (!r.correct) {
      ev += `<br>Loss vs master's move: ${formatCpl(r.lossVsMaster)}`;
    } else if (r.bestUci && r.bestUci === r.masterUci) {
      ev += "<br>Master played the engine's #1 pick.";
    }
  } else {
    ev = "Engine evaluation unavailable.";
  }
  evals.innerHTML = `<div class="evals">${ev}</div>`;

  $("btn-continue").hidden = false;
}

function displaySan(san, uci) {
  return san || uci;
}

function rebuildFeedback(r) {
  // fallback rendering into placeholder-free DOM
  const f = $("feedback");
  f.innerHTML = "";
  const h = document.createElement("div");
  h.className = "head";
  h.textContent = r.correct ? "Correct!" : "Wrong";
  h.style.color = r.correct ? "var(--green)" : "var(--red)";
  f.appendChild(h);

  const moves = document.createElement("div");
  moves.className = "moves";
  moves.innerHTML = `<div><div class="label">Your move</div><div>${esc(r.guessSan || r.guessUci)}</div></div>
    <div><div class="label">Master</div><div>${esc(r.masterSan)}</div></div>`;
  f.appendChild(moves);

  const ev = document.createElement("div");
  ev.className = "evals";
  let t = r.evalsOk
    ? `Best: ${esc(r.bestUci ? displaySan(r.bestSan, r.bestUci) : "--")} (${pawnStr(scoreToCp(r.evals.before))}) · You: ${pawnStr(moverValue(r.evals.afterGuess))} · <b>Loss ${formatCpl(r.loss)}</b>`
    : "Engine evaluation unavailable.";
  if (r.label) t += ` <span class="badge" style="background:${r.label.color}">${r.label.name.toUpperCase()}</span>`;
  ev.innerHTML = t;
  f.appendChild(ev);
  $("btn-continue").hidden = false;
}

function revealSkip() {
  if (S.phase !== "guess" || S.analyzing) return;
  S.stats.revealed += 1;
  S.verdicts[S.ply] = { cls: "revealed", cp: null, label: null, san: S.moves[S.ply].san };
  justScored = S.ply;
  advance();
}

function advance() {
  S.ply += 1;
  if (S.ply >= S.moves.length) {
    finishGame(true);
    return;
  }
  presentPosition();
}

function finishGame(played) {
  S.phase = "done";
  showScreen("done");
  const g = S.game;
  $("done-title").textContent = `${g.white} — ${g.black}: ${g.result}`;
  const st = S.stats;
  const rating = gameRating(st);

  let html = "";
  if (!played) {
    html = "<p>This game has too few moves for guess-the-move training.</p>";
  } else {
    const labelRows = Object.entries(st.labels)
      .map(([k, v]) => `${k}: ${v}`)
      .join(" · ");
    html = `<div class="sub">You played ${S.myColor === "w" ? "White" : "Black"}.</div>
      <div class="big">${esc(rating.grade)}</div>
      <div>Correct guesses: <b>${st.correct}</b> / ${st.guessed} (${rating.pct.toFixed(0)}%)</div>
      <div>Revealed (skipped): ${st.revealed}</div>
      <div>Total centipawn loss: <b>${formatCpl(st.cpLoss)}</b> · Average: ${formatCpl(rating.avg)} per move</div>
      ${labelRows ? `<div class="sub">${esc(labelRows)}</div>` : ""}
      <div class="sub">Result saved to your library.</div>`;

    recordResult(S.game.id, st, S.myColor);

    const wrong = [];
    S.verdicts.forEach((v, i) => {
      if (v && (v.cls === "wrong" || (v.cls === "correct" && v.label))) {
        wrong.push({ i, v });
      }
    });
    if (wrong.length) {
      html += `<h3>Missed moves</h3><div style="max-height:30vh;overflow:auto">`;
      for (const { i, v } of wrong) {
        const num = Math.floor(i / 2) + 1;
        const mover = i % 2 === 0 ? "W" : "B";
        html += `<div>${num}.${mover === "W" ? " " + v.san : " .. " + v.san}  —  ${
          v.cp != null ? formatCpl(v.cp) : "--"
        }${v.label ? " (" + v.label + ")" : ""}</div>`;
      }
      html += `</div>`;
    }
  }
  $("done-summary").innerHTML = html;

  const more = S.trainAll && S.gameIdx + 1 < S.games.length;
  $("btn-next-game").hidden = !more;
  $("btn-replay").hidden = false;
  if (more) $("btn-next-game").textContent = `Next game (${g.black} → ${S.games[S.gameIdx + 1].black})`;
}

/* ---------------- Move list ---------------- */

function renderMoveList() {
  const el = $("move-list");
  el.textContent = "";
  if (!S.moves.length) return;
  let num = 1;
  let buf = [];
  let curEl = null;
  for (let i = 0; i < S.moves.length; i++) {
    const san = S.moves[i].san;
    const v = S.verdicts[i];
    let cls = "";
    let title = "";
    if (v && v.cls) {
      cls = v.cls; // correct | wrong | revealed
      title = v.cp != null ? formatCpl(v.cp) + (v.label ? " (" + v.label + ")" : "") : "";
    }
    if (i === justScored) cls += " scored";
    if (i === S.ply) cls += " current";
    const span = document.createElement("span");
    span.className = "move " + cls;
    span.title = title;
    span.textContent = san;
    if (i === S.ply) curEl = span;

    if (i % 2 === 0) {
      buf = [String(num) + ".", span];
    } else {
      buf.push(span);
      appendMoves(el, buf);
      buf = [];
      num += 1;
    }
  }
  if (buf.length) appendMoves(el, buf);
  if (curEl) scrollMoveIntoView(el, curEl);
  justScored = -1;
}

function scrollMoveIntoView(container, node) {
  const cRect = container.getBoundingClientRect();
  const nRect = node.getBoundingClientRect();
  const currentTop = nRect.top - cRect.top;
  const targetTop = cRect.height / 2 - nRect.height / 2;
  container.scrollTop += currentTop - targetTop;
}

function appendMoves(el, nodes) {
  const line = document.createElement("span");
  line.style.whiteSpace = "nowrap";
  for (const n of nodes) {
    if (typeof n === "string") {
      const t = document.createElement("span");
      t.className = "move";
      t.textContent = n;
      line.appendChild(t);
    } else {
      line.appendChild(n);
    }
  }
  el.appendChild(line);
}

function renderScoreboard() {
  const st = S.stats;
  $("score-correct").textContent = st.guessed ? `${st.correct}/${st.guessed}` : "–";
  $("score-loss").textContent = st.guessed ? formatCpl(st.cpLoss) : "–";
  $("score-avg").textContent = st.guessed ? formatCpl(Math.round(st.cpLoss / st.guessed)) : "–";
}

/* ---------------- Wiring ---------------- */

const board = new Board($("board"), { onPick, onSelect: () => {} });

$("load-pgn").addEventListener("click", loadPgn);
$("pgn-file").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  $("pgn-input").value = await file.text();
});
$("btn-back-upload").addEventListener("click", () => showScreen("upload"));
$("btn-train-all").addEventListener("click", () => {
  if (!S.games.length) return;
  startGame(0, true);
});
$("btn-reveal").addEventListener("click", revealSkip);
$("btn-continue").addEventListener("click", advance);
$("btn-back-games").addEventListener("click", () => {
  renderGameList();
  showScreen("games");
});
$("btn-next-game").addEventListener("click", () => {
  startGame(S.gameIdx + 1, S.trainAll);
});
$("btn-replay").addEventListener("click", () => startGame(S.gameIdx, S.trainAll));
$("btn-side-white").addEventListener("click", () => chooseSide("w"));
$("btn-side-black").addEventListener("click", () => chooseSide("b"));
$("btn-view-library").addEventListener("click", () => {
  renderGameList();
  showScreen("games");
});
$("btn-clear-library").addEventListener("click", clearLibrary);

restoreLibrary();
bootEngine();