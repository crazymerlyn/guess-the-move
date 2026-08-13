const VENDOR = new URL("./vendor/sf16-7.js", import.meta.url).href.replace(/sf16-7\.js$/, "");
const DEFAULT_DEPTH = 15;
const FALLBACK_NNUE = "nn-ecb35f70ff2a.nnue";

let engine = null;
let readyPromise = null;
const cache = new Map();
let chain = Promise.resolve();
const pendings = [];

function dispatch(line) {
  if (pendings.length === 0) return;
  const p = pendings[0];
  p.lines.push(line);
  if (p.match(line)) {
    pendings.shift();
    p.resolve(p.lines);
  }
}

function fire(cmd) {
  engine.uci(cmd);
}

function waitFor(cmd, until) {
  return new Promise((resolve) => {
    pendings.push({ lines: [], match: until, resolve });
    fire(cmd);
  });
}

function parseGo(lines) {
  let bestMove = null;
  let scoreCp = null;
  let mate = null;
  for (const ln of lines) {
    if (ln.startsWith("bestmove")) {
      bestMove = ln.split(" ")[1];
    } else if (ln.startsWith("info")) {
      const m = ln.match(/score (cp|mate) (-?\d+)/);
      if (m) {
        if (m[1] === "cp") {
          scoreCp = Number(m[2]);
          mate = null;
        } else {
          mate = Number(m[2]);
          scoreCp = null;
        }
      }
    }
  }
  return { bestMove, scoreCp, mate };
}

async function search(fen, depth) {
  fire("setoption name MultiPV value 1");
  fire(fen === "startpos" ? "position startpos" : "position fen " + fen);
  const lines = await waitFor("go depth " + depth, (l) => l.startsWith("bestmove"));
  return parseGo(lines);
}

async function loadNets(engine) {
  const names = [];
  for (let i = 0; i < 4; i++) {
    const n = typeof engine.getRecommendedNnue === "function" ? engine.getRecommendedNnue(i) : undefined;
    if (!n) break;
    if (!names.includes(n)) names.push(n);
  }
  if (names.length === 0) names.push(FALLBACK_NNUE);
  for (let index = 0; index < names.length; index++) {
    const resp = await fetch(VENDOR + names[index]);
    if (!resp.ok) throw new Error("NNUE network file missing: " + names[index]);
    const buf = new Uint8Array(await resp.arrayBuffer());
    engine.setNnueBuffer(buf, index);
  }
}

export async function initEngine(onError) {
  if (readyPromise) return readyPromise;
  readyPromise = (async () => {
    try {
      if (typeof window !== "undefined" && (!crossOriginIsolated || typeof SharedArrayBuffer === "undefined")) {
        throw new Error(
          "This page is not cross-origin isolated. Stockfish WASM needs SharedArrayBuffer. " +
            "Make sure the server sends Cross-Origin-Opener-Policy and Cross-Origin-Embedder-Policy headers."
        );
      }
      const mod = await import(VENDOR + "sf16-7.js");
      const h = await mod.default({
        listen: dispatch,
        onError: (m) => {
          console.error("engine:", m);
          if (onError) onError(m);
        },
      });
      engine = h;
      engine.listen = dispatch;
      engine.onError = (m) => {
        console.error("engine:", m);
        if (onError) onError(m);
      };
      await loadNets(engine);
      await waitFor("uci", (l) => l === "uciok");
      fire("setoption name Threads value " + Math.max(1, Math.min(2, (navigator.hardwareConcurrency || 4) - 1)));
      fire("setoption name Hash value 64");
      await waitFor("isready", (l) => l === "readyok");
      // warm the cache with the starting position
      evaluate("startpos", { depth: 10 }).catch(() => {});
      return engine;
    } catch (err) {
      readyPromise = null; // allow a retry
      throw err;
    }
  })();
  return readyPromise;
}

export function evaluate(fen, opts = {}) {
  const depth = opts.depth || DEFAULT_DEPTH;
  const key = fen + "@" + depth;
  if (cache.has(key)) return Promise.resolve(cache.get(key));
  const job = chain.then(async () => {
    try {
      const r = await search(fen, depth);
      cache.set(key, r);
      return r;
    } catch (e) {
      console.error("eval failed for", key, e);
      return { bestMove: null, scoreCp: null, mate: null, error: String(e) };
    }
  });
  chain = job;
  return job;
}

export function prefetch(fens, opts = {}) {
  for (const fen of fens) {
    if (fen && fen !== "startpos" && !cache.has(fen + "@" + (opts.depth || DEFAULT_DEPTH))) {
      evaluate(fen, opts);
    }
  }
}

export function engineState() {
  return { ready: !!engine, cached: cache.size };
}