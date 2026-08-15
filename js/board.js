const NS = "http://www.w3.org/2000/svg";
const FILES = "abcdefgh";

const MARK_LAST = "rgba(255, 213, 51, 0.5)";
const MARK_SELECT = "rgba(118, 160, 255, 0.45)";
export const ANIM_MS = 320;
const FADE_MS = 190;

const CASTLES = {
  e1g1: ["h1", "f1"], e1c1: ["a1", "d1"],
  e8g8: ["h8", "f8"], e8c8: ["a8", "d8"],
};

const PIECES = {
  K: `<g fill="none" fill-rule="evenodd" stroke="#000" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"><path stroke-linejoin="miter" d="M22.5 11.63V6M20 8h5"/><path fill="#fff" stroke-linecap="butt" stroke-linejoin="miter" d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5"/><path fill="#fff" d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10z"/><path d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0"/></g>`,
  Q: `<g fill="#fff" fill-rule="evenodd" stroke="#000" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"><path d="M8 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0m16.5-4.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0M41 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M16 8.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0M33 9a2 2 0 1 1-4 0 2 2 0 1 1 4 0"/><path stroke-linecap="butt" d="M9 26c8.5-1.5 21-1.5 27 0l2-12-7 11V11l-5.5 13.5-3-15-3 15-5.5-14V25L7 14z"/><path stroke-linecap="butt" d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z"/><path fill="none" d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0"/></g>`,
  R: `<g fill="#fff" fill-rule="evenodd" stroke="#000" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"><path stroke-linecap="butt" d="M9 39h27v-3H9zm3-3v-4h21v4zm-1-22V9h4v2h5V9h5v2h5V9h4v5"/><path d="m34 14-3 3H14l-3-3"/><path stroke-linecap="butt" stroke-linejoin="miter" d="M31 17v12.5H14V17"/><path d="m31 29.5 1.5 2.5h-20l1.5-2.5"/><path fill="none" stroke-linejoin="miter" d="M11 14h23"/></g>`,
  B: `<g fill="none" fill-rule="evenodd" stroke="#000" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"><g fill="#fff" stroke-linecap="butt"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.94 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><path d="M25 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z"/></g><path stroke-linejoin="miter" d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5"/></g>`,
  N: `<g fill="none" fill-rule="evenodd" stroke="#000" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"><path fill="#fff" d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21"/><path fill="#fff" d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3"/><path fill="#000" d="M9.5 25.5a.5.5 0 1 1-1 0 .5.5 0 1 1 1 0m5.433-9.75a.5 1.5 30 1 1-.866-.5.5 1.5 30 1 1 .866.5"/></g>`,
  P: `<path fill="#fff" stroke="#000" stroke-linecap="round" stroke-width="1.5" d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z"/>`,
  k: `<g fill="none" fill-rule="evenodd" stroke="#000" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"><path stroke-linejoin="miter" d="M22.5 11.6V6"/><path fill="#000" stroke-linecap="butt" stroke-linejoin="miter" d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5"/><path fill="#000" d="M11.5 37a22.3 22.3 0 0 0 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10z"/><path stroke-linejoin="miter" d="M20 8h5"/><path stroke="#ececec" d="M32 29.5s8.5-4 6-9.7C34.1 14 25 18 22.5 24.6v2.1-2.1C20 18 9.9 14 7 19.9c-2.5 5.6 4.8 9 4.8 9"/><path stroke="#ececec" d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0"/></g>`,
  q: `<g fill-rule="evenodd" stroke="#000" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"><g stroke="none"><circle cx="6" cy="12" r="2.75"/><circle cx="14" cy="9" r="2.75"/><circle cx="22.5" cy="8" r="2.75"/><circle cx="31" cy="9" r="2.75"/><circle cx="39" cy="12" r="2.75"/></g><path stroke-linecap="butt" d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5z"/><path stroke-linecap="butt" d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z"/><path fill="none" stroke-linecap="butt" d="M11 38.5a35 35 1 0 0 23 0"/><path fill="none" stroke="#ececec" d="M11 29a35 35 1 0 1 23 0m-21.5 2.5h20m-21 3a35 35 1 0 0 22 0m-23 3a35 35 1 0 0 24 0"/></g>`,
  r: `<g fill-rule="evenodd" stroke="#000" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"><path stroke-linecap="butt" d="M9 39h27v-3H9zm3.5-7 1.5-2.5h17l1.5 2.5zm-.5 4v-4h21v4z"/><path stroke-linecap="butt" stroke-linejoin="miter" d="M14 29.5v-13h17v13z"/><path stroke-linecap="butt" d="M14 16.5 11 14h23l-3 2.5zM11 14V9h4v2h5V9h5v2h5V9h4v5z"/><path fill="none" stroke="#ececec" stroke-linejoin="miter" stroke-width="1" d="M12 35.5h21m-20-4h19m-18-2h17m-17-13h17M11 14h23"/></g>`,
  b: `<g fill="none" fill-rule="evenodd" stroke="#000" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"><g fill="#000" stroke-linecap="butt"><path d="M9 36c3.4-1 10.1.4 13.5-2 3.4 2.4 10.1 1 13.5 2 0 0 1.6.5 3 2-.7 1-1.6 1-3 .5-3.4-1-10.1.5-13.5-1-3.4 1.5-10.1 0-13.5 1-1.4.5-2.3.5-3-.5 1.4-2 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><path d="M25 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z"/></g><path stroke="#ececec" stroke-linejoin="miter" d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5"/></g>`,
  n: `<g fill="none" fill-rule="evenodd" stroke="#000" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"><path fill="#000" d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21"/><path fill="#000" d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.04-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-1-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-2 2.5-3c1 0 1 3 1 3"/><path fill="#ececec" stroke="#ececec" d="M9.5 25.5a.5.5 0 1 1-1 0 .5.5 0 1 1 1 0m5.43-9.75a.5 1.5 30 1 1-.86-.5.5 1.5 30 1 1 .86.5"/><path fill="#ececec" stroke="none" d="m24.55 10.4-.45 1.45.5.15c3.15 1 5.65 2.49 7.9 6.75S35.75 29.06 35.25 39l-.05.5h2.25l.05-.5c.5-10.06-.88-16.85-3.25-21.34s-5.79-6.64-9.19-7.16z"/></g>`,
  p: `<path stroke="#000" stroke-linecap="round" stroke-width="1.5" d="M22.5 9a4 4 0 0 0-3.22 6.38 6.48 6.48 0 0 0-.87 10.65c-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47a6.46 6.46 0 0 0-.87-10.65A4.01 4.01 0 0 0 22.5 9z"/>`,
};

function squareName(x, y) {
  return FILES[x] + (8 - y);
}

function squareCoords(name) {
  return { x: name.charCodeAt(0) - 97, y: 8 - Number(name[1]) };
}

function transformFor(sq) {
  const { x, y } = squareCoords(sq);
  return `translate(${x}px, ${y}px)`;
}

function isLight(x, y) {
  return (x + 1 + (8 - y)) % 2 === 1;
}

export class Board {
  constructor(el, { onPick, onSelect } = {}) {
    this.el = el;
    this.onPick = onPick || (() => {});
    this.onSelect = onSelect || (() => {});

    this.pieceMap = {};
    this.pieceNodes = new Map();
    this.sideToMove = "w";
    this.legal = [];
    this.lastMove = null;
    this.selected = null;

    this.squareNodes = new Map();
    this.marksGroup = null;
    this.coordsGroup = null;
    this.piecesGroup = null;

    this._build();
  }

  _build() {
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 8 8");
    this.svg = svg;

    const defs = document.createElementNS(NS, "defs");
    for (const [ch, markup] of Object.entries(PIECES)) {
      const sym = document.createElementNS(NS, "symbol");
      sym.setAttribute("id", "cb-" + ch);
      sym.setAttribute("viewBox", "0 0 45 45");
      sym.innerHTML = markup;
      defs.appendChild(sym);
    }
    const shadow = document.createElementNS(NS, "filter");
    shadow.setAttribute("id", "piece-shadow");
    shadow.setAttribute("x", "-20%");
    shadow.setAttribute("y", "-20%");
    shadow.setAttribute("width", "140%");
    shadow.setAttribute("height", "140%");
    const fe = document.createElementNS(NS, "feDropShadow");
    fe.setAttribute("dx", "0");
    fe.setAttribute("dy", "0.04");
    fe.setAttribute("stdDeviation", "0.06");
    fe.setAttribute("flood-color", "#000");
    fe.setAttribute("flood-opacity", "0.4");
    shadow.appendChild(fe);
    defs.appendChild(shadow);
    svg.appendChild(defs);

    const squares = document.createElementNS(NS, "g");
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const rect = document.createElementNS(NS, "rect");
        rect.setAttribute("x", x);
        rect.setAttribute("y", y);
        rect.setAttribute("width", 1);
        rect.setAttribute("height", 1);
        rect.setAttribute("fill", isLight(x, y) ? "#f0d9b5" : "#b58863");
        squares.appendChild(rect);
        this.squareNodes.set(squareName(x, y), rect);
      }
    }
    svg.appendChild(squares);

    this.coordsGroup = document.createElementNS(NS, "g");
    svg.appendChild(this.coordsGroup);
    this._drawCoords();

    this.marksGroup = document.createElementNS(NS, "g");
    svg.appendChild(this.marksGroup);

    this.piecesGroup = document.createElementNS(NS, "g");
    svg.appendChild(this.piecesGroup);

    svg.addEventListener("pointerdown", (e) => this._onClick(e));
    this.el.appendChild(svg);
  }

  _drawCoords() {
    const font = 0.14;
    for (let x = 0; x < 8; x++) {
      const t = document.createElementNS(NS, "text");
      t.setAttribute("x", x + 0.06);
      t.setAttribute("y", 7.92);
      t.setAttribute("font-size", font);
      t.setAttribute("fill", isLight(x, 7) ? "rgba(0,0,0,0.5)" : "rgba(255,255,255,0.55)");
      t.textContent = FILES[x];
      this.coordsGroup.appendChild(t);
    }
    for (let y = 0; y < 8; y++) {
      const t = document.createElementNS(NS, "text");
      t.setAttribute("x", 0.06);
      t.setAttribute("y", y + 0.34);
      t.setAttribute("font-size", font);
      t.setAttribute("fill", isLight(0, y) ? "rgba(0,0,0,0.5)" : "rgba(255,255,255,0.55)");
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

  reset() {
    this._clearPieces();
    this.pieceMap = {};
    this.fen = null;
    this.lastMove = null;
    this.selected = null;
    this.render();
  }

  setFen(fen, move) {
    this.fen = fen;
    const prev = this.pieceMap && Object.keys(this.pieceMap).length ? this.pieceMap : null;
    this.pieceMap = this._parse(fen);
    const parts = fen.split(" ");
    this.sideToMove = parts[1] === "b" ? "b" : "w";
    this.svg.classList.toggle("turn-white", this.sideToMove === "w");
    this.svg.classList.toggle("turn-black", this.sideToMove === "b");
    if (prev) this._sync(prev, move || {});
    else this._rebuild();
    this.render();
  }

  _clearPieces() {
    this.piecesGroup.textContent = "";
    this.pieceNodes.clear();
  }

  _rebuild() {
    this._clearPieces();
    for (const sq in this.pieceMap) {
      this._createNode(sq, this.pieceMap[sq]);
    }
  }

  _createNode(sq, piece) {
    const g = document.createElementNS(NS, "g");
    g.setAttribute("class", "piece " + (piece === piece.toUpperCase() ? "piece-w" : "piece-b"));
    const use = document.createElementNS(NS, "use");
    use.setAttribute("href", "#cb-" + piece);
    use.setAttribute("width", 1);
    use.setAttribute("height", 1);
    g.appendChild(use);
    g.dataset.piece = piece;
    this._place(g, sq, false);
    this.piecesGroup.appendChild(g);
    this.pieceNodes.set(sq, g);
  }

  _setHref(node, piece) {
    if (!piece || node.dataset.piece === piece) return;
    node.dataset.piece = piece;
    const use = node.querySelector("use");
    use.setAttribute("href", "#cb-" + piece);
  }

  _place(g, sq, animate, from) {
    const to = transformFor(sq);
    if (animate && from) {
      const fromT = transformFor(from);
      g.classList.add("moving");
      g.style.transform = to;
      for (const a of g.getAnimations()) a.cancel();
      g.animate(
        [
          { transform: fromT, offset: 0 },
          { transform: to, offset: 1 },
        ],
        { duration: ANIM_MS, easing: "cubic-bezier(0.4, 0, 0.2, 1)" }
      );
      setTimeout(() => g.classList.remove("moving"), ANIM_MS + 30);
    } else {
      g.classList.remove("moving");
      g.style.transform = to;
      if (!animate) void g.getBoundingClientRect();
    }
  }

  _removeNode(node, fade) {
    if (fade) {
      node.style.transition = "opacity " + FADE_MS + "ms ease";
      node.style.opacity = "0";
      setTimeout(() => node.remove(), FADE_MS + 20);
    } else {
      node.remove();
    }
  }

  _sync(prev, move) {
    const newMap = this.pieceMap;
    const anim = [];
    if (move.from && prev[move.from] && move.to) {
      anim.push({ from: move.from, to: move.to });
      const castle = CASTLES[move.from + move.to];
      if (castle) {
        anim.push({ from: castle[0], to: castle[1] });
      }
    }
    const placed = new Set();

    for (const { from, to } of anim) {
      const node = this.pieceNodes.get(from);
      if (!node) continue;
      const captured = this.pieceNodes.get(to);
      if (captured && captured !== node) this._removeNode(captured, true);

      const target = newMap[to];
      const current = node.dataset.piece;
      if (target && target !== current) {
        const n = node;
        const t = target;
        const dest = to;
        setTimeout(() => {
          if (this.pieceNodes.get(dest) === n) this._setHref(n, t);
        }, ANIM_MS);
      }

      this.pieceNodes.delete(from);
      this.pieceNodes.set(to, node);
      this._place(node, to, true, from);
      node.parentNode.appendChild(node);
      placed.add(to);
    }

    for (const sq in newMap) {
      if (this.pieceNodes.has(sq)) {
        if (!placed.has(sq)) this._setHref(this.pieceNodes.get(sq), newMap[sq]);
      } else if (!placed.has(sq)) {
        this._createNode(sq, newMap[sq]);
      }
    }

    for (const [sq, node] of [...this.pieceNodes]) {
      if (!newMap[sq]) {
        this.pieceNodes.delete(sq);
        this._removeNode(node, true);
      }
    }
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
        const fill = isLight(c.x, c.y) ? "rgba(0,0,0,0.22)" : "rgba(255,255,255,0.4)";
        if (t.capture) {
          add("circle", { cx: c.x + 0.5, cy: c.y + 0.5, r: 0.34, fill: "none", stroke: fill, "stroke-width": 0.08 });
        } else {
          add("circle", { cx: c.x + 0.5, cy: c.y + 0.5, r: 0.13, fill });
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
