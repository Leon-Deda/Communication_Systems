/* Shared helpers: section list, SVG figure builders, question registry */
window.SECTIONS = [
  { id: "EX", title: "★ Past-exam style questions", ps: "last year's exam" },
  { id: "L2", title: "Lec 2 — Channel Corruption & Modulation", ps: "no problem set" },
  { id: "L3", title: "Lec 3 + PS3 — IF Mixing, Sampling, Interpolation", ps: "PS3" },
  { id: "L4", title: "Lec 4 + PS4 — Automatic Gain Control", ps: "PS4" },
  { id: "L5", title: "Lec 5 + PS5 — Digital Filter Design & DFT", ps: "PS5" },
  { id: "L6", title: "Lec 6 + PS6 — Bits, Symbols, Signals", ps: "PS6" },
  { id: "L7", title: "Lec 7 + PS6/PS7 — The Idealized Receiver", ps: "PS6, PS7" },
  { id: "L8", title: "Lec 8 + PS8 — Carrier Recovery", ps: "PS8" },
  { id: "L9", title: "Lec 9 + PS9 — Pulse Shaping & Receive Filtering", ps: "PS9" },
  { id: "L10", title: "Lec 10 + PS10 — Timing Recovery", ps: "PS10" },
  { id: "L11", title: "Lec 11 + PS11 — Linear Equalization", ps: "PS11" },
  { id: "L12", title: "Lec 12 — Coding", ps: "no problem set" },
  { id: "MIX", title: "Mixed — Whole-Course Questions", ps: "cross-lecture" }
];
window.QUESTIONS = {};
window.add = function (sec, list) { (window.QUESTIONS[sec] = window.QUESTIONS[sec] || []).push(...list); };

/* ---------- SVG helpers ---------- */
const W = 520, H = 150, BASE = 118, TOP = 20;
function wrap(inner) {
  return `<svg class="fig" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img">${inner}</svg>`;
}
function xmap(x, xmin, xmax) { return 30 + (x - xmin) / (xmax - xmin) * (W - 50); }

/* Spectrum sketch: bands = [{shape:'tri'|'rect'|'imp', c, w, from, to, h(0..1), col, label}] */
window.spec = function (o) {
  const { xmin, xmax, ticks = [], bands = [], note } = o;
  const X = (x) => xmap(x, xmin, xmax);
  let s = `<line x1="20" y1="${BASE}" x2="${W - 10}" y2="${BASE}" stroke="#555"/>`;
  for (const [x, t] of ticks) {
    s += `<line x1="${X(x)}" y1="${BASE}" x2="${X(x)}" y2="${BASE + 5}" stroke="#555"/><text x="${X(x)}" y="${BASE + 18}" font-size="10" text-anchor="middle" fill="#333">${t}</text>`;
  }
  for (const b of bands) {
    const col = b.col || "#2b6cb0";
    const hh = (b.h == null ? 1 : b.h) * (BASE - TOP - 12);
    let lx, ly = BASE - hh - 4;
    if (b.shape === "imp") {
      lx = X(b.c);
      s += `<line x1="${lx}" y1="${BASE}" x2="${lx}" y2="${BASE - hh}" stroke="${col}" stroke-width="2.5"/><polygon points="${lx - 3},${BASE - hh + 6} ${lx},${BASE - hh - 1} ${lx + 3},${BASE - hh + 6}" fill="${col}"/>`;
    } else if (b.shape === "rect") {
      lx = (X(b.from) + X(b.to)) / 2;
      s += `<polygon points="${X(b.from)},${BASE} ${X(b.from)},${BASE - hh} ${X(b.to)},${BASE - hh} ${X(b.to)},${BASE}" fill="${col}" fill-opacity=".35" stroke="${col}"/>`;
    } else {
      lx = X(b.c);
      s += `<polygon points="${X(b.c - b.w)},${BASE} ${X(b.c)},${BASE - hh} ${X(b.c + b.w)},${BASE}" fill="${col}" fill-opacity=".35" stroke="${col}"/>`;
    }
    if (b.label) s += `<text x="${lx}" y="${ly}" font-size="10" text-anchor="middle" fill="${col}">${b.label}</text>`;
  }
  if (note) s += `<text x="${W / 2}" y="12" font-size="11" text-anchor="middle" fill="#222" font-weight="bold">${note}</text>`;
  return wrap(s);
};

/* Curve plot: fns=[{f, col, label}] */
window.curve = function (o) {
  const { xmin, xmax, ymin, ymax, fns, xticks = [], yticks = [], note } = o;
  const X = (x) => xmap(x, xmin, xmax);
  const Y = (y) => BASE - (y - ymin) / (ymax - ymin) * (BASE - TOP);
  let s = `<line x1="20" y1="${BASE}" x2="${W - 10}" y2="${BASE}" stroke="#555"/>`;
  if (ymin < 0) s += `<line x1="20" y1="${Y(0)}" x2="${W - 10}" y2="${Y(0)}" stroke="#999" stroke-dasharray="3"/>`;
  s += `<line x1="${X(0)}" y1="${TOP - 5}" x2="${X(0)}" y2="${BASE + 4}" stroke="#bbb"/>`;
  for (const [x, t] of xticks) s += `<text x="${X(x)}" y="${BASE + 16}" font-size="10" text-anchor="middle" fill="#333">${t}</text><line x1="${X(x)}" y1="${BASE}" x2="${X(x)}" y2="${BASE + 4}" stroke="#555"/>`;
  for (const [y, t] of yticks) s += `<text x="22" y="${Y(y) + 3}" font-size="10" text-anchor="end" fill="#333">${t}</text>`;
  let ly = 14;
  for (const g of fns) {
    let d = "";
    for (let i = 0; i <= 240; i++) {
      const x = xmin + (xmax - xmin) * i / 240;
      d += (i ? "L" : "M") + X(x).toFixed(1) + "," + Y(g.f(x)).toFixed(1);
    }
    s += `<path d="${d}" fill="none" stroke="${g.col || "#c05621"}" stroke-width="2"/>`;
    if (g.label) { s += `<text x="${W - 14}" y="${ly}" font-size="10" text-anchor="end" fill="${g.col || "#c05621"}">${g.label}</text>`; ly += 12; }
  }
  if (note) s += `<text x="${W / 2}" y="${H - 3}" font-size="11" text-anchor="middle" fill="#222">${note}</text>`;
  return wrap(s);
};

/* Little helpers for answers */
window.ul = (...items) => "<ul>" + items.map((i) => `<li>${i}</li>`).join("") + "</ul>";
window.tbl = (head, rows) =>
  `<table><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows
    .map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`)
    .join("")}</tbody></table>`;
window.sinc = (x) => (x === 0 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x));
