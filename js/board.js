const NS = "http://www.w3.org/2000/svg";
const FILES = "abcdefgh";

const GLYPHS = {
  K: "♔", Q: "♕", R: "♖", B: "♗", N: "♘", P: "♙",
  k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟",
};

const MARK_LAST = "rgba(255, 213, 51, 0.55)";
const MARK_SELECT = "rgba(66, 133, 244, 0.55)";
const MARK_DOT = "rgba(66, 133, 244, 0.85)";

function squareName(x, y) {
  return FILES[x] + (8 - y);
}

function squareCoords(name) {
  return { x: name.charCodeAt(0) - 97, y: 8 - Number(name[1]) };
}

export class Board {
  constructor(el, { onPick, onSelect } = {}) {
    this.el = el;
    this.onPick = onPick || (() => {});
    this.onSelect = onSelect || (() => {});

    this.pieceMap = {};
    this.sideToMove = "w";
    this.legal = [];
    this.lastMove = null;
    this.selected = null;

    this.squareNodes = new Map();
    this.pieceNodes = new Map();
    this.marksGroup = null;
    this.coordsGroup = null;

    this._build();
  }

  _build() {
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 8 8");
    this.svg = svg;

    const squares = document.createElementNS(NS, "g");
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const rect = document.createElementNS(NS, "rect");
        rect.setAttribute("x", x);
        rect.setAttribute("y", y);
        rect.setAttribute("width", 1);
        rect.setAttribute("height", 1);
        const light = (x + 1 + (8 - y)) % 2 === 0;
        rect.setAttribute("fill", light ? "#f0d9b5" : "#b58863");
        squares.appendChild(rect);
        this.squareNodes.set(squareName(x, y), rect);
      }
    }
    svg.appendChild(squares);

    this.marksGroup = document.createElementNS(NS, "g");
    svg.appendChild(this.marksGroup);

    const pieces = document.createElementNS(NS, "g");
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const text = document.createElementNS(NS, "text");
        text.setAttribute("x", x + 0.5);
        text.setAttribute("y", y + 0.5);
        text.setAttribute("font-size", 0.92);
        text.setAttribute("text-anchor", "middle");
        text.setAttribute("dominant-baseline", "central");
        pieces.appendChild(text);
        this.pieceNodes.set(squareName(x, y), text);
      }
    }
    svg.appendChild(pieces);

    this.coordsGroup = document.createElementNS(NS, "g");
    svg.appendChild(this.coordsGroup);
    this._drawCoords();

    svg.addEventListener("pointerdown", (e) => this._onClick(e));
    this.el.appendChild(svg);
  }

  _drawCoords() {
    const small = 0.16;
    for (let x = 0; x < 8; x++) {
      const t = document.createElementNS(NS, "text");
      t.setAttribute("x", x + 0.04);
      t.setAttribute("y", 7.92);
      t.setAttribute("font-size", small);
      t.textContent = FILES[x];
      this.coordsGroup.appendChild(t);
    }
    for (let y = 0; y < 8; y++) {
      const t = document.createElementNS(NS, "text");
      t.setAttribute("x", 0.04);
      t.setAttribute("y", y + 0.9);
      t.setAttribute("font-size", small);
      t.textContent = 8 - y;
      this.coordsGroup.appendChild(t);
    }
  }

  _parse(fen) {
    const [placement] = fen.split(" ");
    const map = {};
    const rows = placement.split("/");
    for (let r = 0; r < 8; r++) {
      let file = 0;
      for (const ch of rows[r]) {
        if (ch >= "1" && ch <= "8") {
          file += Number(ch);
        } else {
          map[squareName(file, r)] = ch;
          file++;
        }
      }
    }
    return map;
  }

  pieceAt(sq) {
    return this.pieceMap[sq] || null;
  }

  setFen(fen) {
    this.fen = fen;
    this.pieceMap = this._parse(fen);
    const parts = fen.split(" ");
    this.sideToMove = parts[1] === "b" ? "b" : "w";
    for (const [sq, node] of this.pieceNodes) {
      const p = this.pieceMap[sq];
      node.textContent = p ? GLYPHS[p] : "";
      node.setAttribute("class", p ? (p === p.toUpperCase() ? "piece-w" : "piece-b") : "");
    }
    this.render();
  }

  setLegal(legal) {
    this.legal = legal || [];
    this.render();
  }

  setLastMove(from, to) {
    this.lastMove = from && to ? { from, to } : null;
    this.render();
  }

  setSelected(sq) {
    this.selected = sq;
    this.render();
  }

  _targets() {
    if (!this.selected) return [];
    const out = [];
    for (const uci of this.legal) {
      if (uci.startsWith(this.selected)) {
        out.push({ to: uci.slice(2, 4), capture: !!this.pieceMap[uci.slice(2, 4)] || uci.length === 5 });
      }
    }
    return out;
  }

  render() {
    if (!this.marksGroup) return;
    this.marksGroup.textContent = "";
    const add = (tag, attrs) => {
      const node = document.createElementNS(NS, tag);
      for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
      this.marksGroup.appendChild(node);
      return node;
    };

    if (this.lastMove) {
      for (const sq of [this.lastMove.from, this.lastMove.to]) {
        const { x, y } = squareCoords(sq);
        add("rect", { x, y, width: 1, height: 1, fill: MARK_LAST });
      }
    }

    if (this.selected && this.pieceMap[this.selected]) {
      const { x, y } = squareCoords(this.selected);
      add("rect", { x, y, width: 1, height: 1, fill: MARK_SELECT });
      for (const t of this._targets()) {
        const c = squareCoords(t.to);
        if (t.capture) {
          add("circle", { cx: c.x + 0.5, cy: c.y + 0.5, r: 0.34, fill: "none", stroke: MARK_DOT, "stroke-width": 0.08 });
        } else {
          add("circle", { cx: c.x + 0.5, cy: c.y + 0.5, r: 0.13, fill: MARK_DOT });
        }
      }
    }
  }

  _onClick(e) {
    if (this.fen == null) return;
    const rect = this.svg.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 8;
    const y = ((e.clientY - rect.top) / rect.height) * 8;
    const fx = Math.floor(x);
    const fy = Math.floor(y);
    if (fx < 0 || fx > 7 || fy < 0 || fy > 7) return;
    const sq = squareName(fx, fy);

    if (this.selected) {
      if (sq === this.selected) {
        this.selected = null;
        this.render();
        return;
      }
      if (this._targets().some((t) => t.to === sq)) {
        this.onPick(this.selected, sq);
        return;
      }
    }

    const piece = this.pieceMap[sq];
    const isWhite = piece && piece === piece.toUpperCase();
    const mine = this.sideToMove === "w" ? isWhite : !isWhite;
    if (piece && mine) {
      this.selected = sq;
      this.onSelect(sq);
      this.render();
    } else {
      this.selected = null;
      this.render();
    }
  }
}