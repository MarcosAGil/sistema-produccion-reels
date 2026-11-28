// Two pixel fonts: "mini" (3x5) for small numbers and tags, "big" (5x7) for words like LEVEL UP.
// Ampliado para el look «pixel» de Sistema de Producción Reels (Ailendra Labs): «big» y «mini» llevan las vocales con tilde, la Ü,
// la Ñ, ¿ y ¡ (en mayúsculas, con la tilde en la fila de arriba y la letra un poco más baja), y hay dos letras nuevas:
// «texto» (12 filas: mayúsculas 5x7, minúsculas con su parte de arriba y de abajo, tildes, ñ, ¿, ¡, « », €) para frases
// y «pequena» (7 filas: la mini con sitio para la tilde). Código original MIT de Patch y Hugo Duprez (LICENSE, NOTICE.md).
// Glyphs are trimmed to their inked columns, so text sets proportionally (an I is narrower than an M).

const MINI = {
  A: ".#.|#.#|###|#.#|#.#", B: "##.|#.#|##.|#.#|##.", C: ".##|#..|#..|#..|.##", D: "##.|#.#|#.#|#.#|##.",
  E: "###|#..|##.|#..|###", F: "###|#..|##.|#..|#..", G: ".##|#..|#.#|#.#|.##", H: "#.#|#.#|###|#.#|#.#",
  I: "###|.#.|.#.|.#.|###", J: "..#|..#|..#|#.#|.#.", K: "#.#|#.#|##.|#.#|#.#", L: "#..|#..|#..|#..|###",
  M: "#.#|###|###|#.#|#.#", N: "##.|#.#|#.#|#.#|#.#", O: ".#.|#.#|#.#|#.#|.#.", P: "##.|#.#|##.|#..|#..",
  Q: ".#.|#.#|#.#|##.|.##", R: "##.|#.#|##.|#.#|#.#", S: ".##|#..|.#.|..#|##.", T: "###|.#.|.#.|.#.|.#.",
  U: "#.#|#.#|#.#|#.#|###", V: "#.#|#.#|#.#|#.#|.#.", W: "#.#|#.#|###|###|#.#", X: "#.#|#.#|.#.|#.#|#.#",
  Y: "#.#|#.#|.#.|.#.|.#.", Z: "###|..#|.#.|#..|###",
  0: "###|#.#|#.#|#.#|###", 1: ".#.|##.|.#.|.#.|###", 2: "##.|..#|.#.|#..|###", 3: "##.|..#|.#.|..#|##.",
  4: "#.#|#.#|###|..#|..#", 5: "###|#..|##.|..#|##.", 6: ".##|#..|###|#.#|###", 7: "###|..#|.#.|.#.|.#.",
  8: "###|#.#|###|#.#|###", 9: "###|#.#|###|..#|##.",
  "+": "...|.#.|###|.#.|...", "-": "...|...|###|...|...", "!": "#|#|#|.|#", "?": "##.|..#|.#.|...|.#.",
  ".": ".|.|.|.|#", ",": "..|..|..|.#|#.", ":": ".|#|.|#|.", "/": "..#|..#|.#.|#..|#..",
  "%": "#.#|..#|.#.|#..|#.#", x: "...|#.#|.#.|#.#|...", "*": "#.#|.#.|#.#|...|...", "'": "#|#|.|.|.",
  "(": ".#|#.|#.|#.|.#", ")": "#.|.#|.#|.#|#.", "<": "..#|.#.|#..|.#.|..#", ">": "#..|.#.|..#|.#.|#..",
  "=": "...|###|...|###|...", _: "...|...|...|...|###", "#": "#.#|###|#.#|###|#.#",
};

const BIG = {
  A: ".###.|#...#|#...#|#####|#...#|#...#|#...#", B: "####.|#...#|#...#|####.|#...#|#...#|####.",
  C: ".###.|#...#|#....|#....|#....|#...#|.###.", D: "####.|#...#|#...#|#...#|#...#|#...#|####.",
  E: "#####|#....|#....|####.|#....|#....|#####", F: "#####|#....|#....|####.|#....|#....|#....",
  G: ".###.|#...#|#....|#.###|#...#|#...#|.####", H: "#...#|#...#|#...#|#####|#...#|#...#|#...#",
  I: "###|.#.|.#.|.#.|.#.|.#.|###", J: "..###|...#.|...#.|...#.|...#.|#..#.|.##..",
  K: "#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#", L: "#....|#....|#....|#....|#....|#....|#####",
  M: "#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#", N: "#...#|#...#|##..#|#.#.#|#..##|#...#|#...#",
  O: ".###.|#...#|#...#|#...#|#...#|#...#|.###.", P: "####.|#...#|#...#|####.|#....|#....|#....",
  Q: ".###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#", R: "####.|#...#|#...#|####.|#.#..|#..#.|#...#",
  S: ".####|#....|#....|.###.|....#|....#|####.", T: "#####|..#..|..#..|..#..|..#..|..#..|..#..",
  U: "#...#|#...#|#...#|#...#|#...#|#...#|.###.", V: "#...#|#...#|#...#|#...#|#...#|.#.#.|..#..",
  W: "#...#|#...#|#...#|#.#.#|#.#.#|#.#.#|.#.#.", X: "#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#",
  Y: "#...#|#...#|.#.#.|..#..|..#..|..#..|..#..", Z: "#####|....#|...#.|..#..|.#...|#....|#####",
  0: ".###.|#...#|#..##|#.#.#|##..#|#...#|.###.", 1: ".#.|##.|.#.|.#.|.#.|.#.|###",
  2: ".###.|#...#|....#|...#.|..#..|.#...|#####", 3: "#####|...#.|..#..|...#.|....#|#...#|.###.",
  4: "...#.|..##.|.#.#.|#..#.|#####|...#.|...#.", 5: "#####|#....|####.|....#|....#|#...#|.###.",
  6: "..##.|.#...|#....|####.|#...#|#...#|.###.", 7: "#####|....#|...#.|..#..|.#...|.#...|.#...",
  8: ".###.|#...#|#...#|.###.|#...#|#...#|.###.", 9: ".###.|#...#|#...#|.####|....#|...#.|.##..",
  "!": "#|#|#|#|#|.|#", "?": ".###.|#...#|....#|...#.|..#..|.....|..#..", "+": ".....|..#..|..#..|#####|..#..|..#..|.....",
  "-": "....|....|....|####|....|....|....", ".": ".|.|.|.|.|.|#", ",": "..|..|..|..|..|.#|#.", ":": ".|.|#|.|.|#|.",
  "/": "....#|....#|...#.|..#..|.#...|#....|#....", "%": "##...|##..#|...#.|..#..|.#...|#..##|...##",
  x: ".....|.....|#...#|.#.#.|..#..|.#.#.|#...#", "*": ".....|..#..|#.#.#|.###.|#.#.#|..#..|.....", "'": "#|#|.|.|.|.|.",
  "<": "...#|..#.|.#..|#...|.#..|..#.|...#", ">": "#...|.#..|..#.|...#|..#.|.#..|#...", "=": "....|....|####|....|####|....|....",
  "(": "..#|.#.|#..|#..|#..|.#.|..#", ")": "#..|.#.|..#|..#|..#|.#.|#..", "#": ".#.#.|.#.#.|#####|.#.#.|#####|.#.#.|.#.#.",
};


// ---- ampliación en castellano
// las minúsculas de «texto»: 9 filas cada una (2 de la parte alta, 5 de la x, 2 de la parte baja)
const MINUS = {
  a: ".....|.....|.###.|....#|.####|#...#|.####|.....|.....", b: "#....|#....|####.|#...#|#...#|#...#|####.|.....|.....",
  c: "....|....|.###|#...|#...|#...|.###|....|....", d: "....#|....#|.####|#...#|#...#|#...#|.####|.....|.....",
  e: ".....|.....|.###.|#...#|#####|#....|.###.|.....|.....", f: "..##|.#..|####|.#..|.#..|.#..|.#..|....|....",
  g: ".....|.....|.####|#...#|#...#|#...#|.####|....#|.###.", h: "#....|#....|####.|#...#|#...#|#...#|#...#|.....|.....",
  i: "#|.|#|#|#|#|#|.|.", j: "..#|...|.##|..#|..#|..#|..#|#.#|.#.", k: "#...|#...|#..#|#.#.|##..|#.#.|#..#|....|....",
  l: "#.|#.|#.|#.|#.|#.|.#|..|..", m: ".....|.....|##.#.|#.#.#|#.#.#|#.#.#|#.#.#|.....|.....",
  n: ".....|.....|####.|#...#|#...#|#...#|#...#|.....|.....", o: ".....|.....|.###.|#...#|#...#|#...#|.###.|.....|.....",
  p: ".....|.....|####.|#...#|#...#|#...#|####.|#....|#....", q: ".....|.....|.####|#...#|#...#|#...#|.####|....#|....#",
  r: "....|....|#.##|##..|#...|#...|#...|....|....", s: ".....|.....|.####|#....|.###.|....#|####.|.....|.....",
  t: ".#..|.#..|####|.#..|.#..|.#..|..##|....|....", u: ".....|.....|#...#|#...#|#...#|#...#|.####|.....|.....",
  v: ".....|.....|#...#|#...#|#...#|.#.#.|..#..|.....|.....", w: ".....|.....|#...#|#...#|#.#.#|#.#.#|.#.#.|.....|.....",
  x: ".....|.....|#...#|.#.#.|..#..|.#.#.|#...#|.....|.....", y: ".....|.....|#...#|#...#|#...#|#...#|.####|....#|.###.",
  z: ".....|.....|#####|...#.|..#..|.#...|#####|.....|.....",
};
// signos de más para «texto» (7 filas, como las mayúsculas)
const SIGNOS = {
  "«": "......|..#.#.|.#.#..|#.#...|.#.#..|..#.#.|......", "»": "......|#.#...|.#.#..|..#.#.|.#.#..|#.#...|......",
  '"': "#.#|#.#|...|...|...|...|...", ";": ".|.|#|.|.|#|#", "€": "..###|.#...|####.|.#...|####.|.#...|..###",
  "@": ".###.|#...#|#.###|#.#.#|#.##.|#....|.###.", "&": ".##..|#..#.|.##..|.#...|#.#.#|#..#.|.##.#",
  "$": "..#..|.####|#.#..|.###.|..#.#|####.|..#..",
};
const rows = (s) => s.split("|");
const blank = (w) => ".".repeat(w);
const pad = (rs, arriba, abajo) => [...Array(arriba).fill(blank(rs[0].length)), ...rs, ...Array(abajo).fill(blank(rs[0].length))];
// la marca de cada tilde, de dos filas, centrada en una letra de ancho w
function marca(tipo, w) {
  const c = Math.floor(w / 2), fila = (cols) => [...blank(w)].map((_, i) => (cols.includes(i) ? "#" : ".")).join("");
  if (tipo === "aguda") return [fila([Math.min(w - 1, c + 1)]), fila([c])];
  if (tipo === "dieresis") return [blank(w), fila([Math.max(0, c - 1), Math.min(w - 1, c + 1)])];
  return [fila([1, 2, 4].filter((i) => i < w)), fila([0, 3].filter((i) => i < w))]; // virgulilla
}
const TILDES = { "Á": ["A", "aguda"], "É": ["E", "aguda"], "Í": ["I", "aguda"], "Ó": ["O", "aguda"], "Ú": ["U", "aguda"], "Ü": ["U", "dieresis"], "Ñ": ["N", "virgulilla"] };
const tildesMin = { "á": ["a", "aguda"], "é": ["e", "aguda"], "ó": ["o", "aguda"], "ú": ["u", "aguda"], "ü": ["u", "dieresis"], "ñ": ["n", "virgulilla"] };
const girar = (rs) => rs.slice().reverse().map((r) => [...r].reverse().join(""));

// «texto»: 12 filas. 0 y 1, la tilde de las mayúsculas; 3 a 9, las mayúsculas; 5 a 9, la x; 10 y 11, lo que baja.
const TEXTO = {};
for (const [k, s] of Object.entries(BIG)) TEXTO[k] = pad(rows(s), 3, 2);
for (const [k, s] of Object.entries(SIGNOS)) TEXTO[k] = pad(rows(s), 3, 2);
for (const [k, s] of Object.entries(MINUS)) TEXTO[k] = pad(rows(s), 3, 0);
for (const [k, [b, t]] of Object.entries(TILDES)) { const r = TEXTO[b].slice(); const m = marca(t, r[0].length); r[0] = m[0]; r[1] = m[1]; TEXTO[k] = r; }
for (const [k, [b, t]] of Object.entries(tildesMin)) { const r = TEXTO[b].slice(); const m = marca(t, r[0].length); r[2] = m[0]; r[3] = m[1]; TEXTO[k] = r; }
TEXTO["í"] = pad(rows(".#|#.|..|#.|#.|#.|#.|#.|..|.."), 2, 0);
TEXTO["¡"] = pad(girar(rows(BIG["!"])), 5, 0);
TEXTO["¿"] = pad(girar(rows(BIG["?"])), 5, 0);
TEXTO["'"] = pad(rows("#|#|.|.|.|.|."), 3, 2);

// «big» y «mini» en mayúsculas con tilde: la tilde arriba y la letra sin una fila de en medio (cabe en su alto)
function apretada(src, tipo, h) {
  const r = rows(src), sin = r.slice(0, 2).concat(r.slice(3));
  const m = marca(tipo, r[0].length);
  return [tipo === "dieresis" ? m[1] : m[0], ...sin.slice(0, h - 1)].join("|");
}
for (const [k, [b, t]] of Object.entries(TILDES)) { BIG[k] = apretada(BIG[b], t, 7); MINI[k] = apretada(MINI[b], t, 5); }
for (const k of ["€", "$", "&", "@", ";", '"']) BIG[k] = SIGNOS[k];
MINI["€"] = ".##|#..|##.|#..|.##";
BIG["¡"] = girar(rows(BIG["!"])).join("|"); BIG["¿"] = girar(rows(BIG["?"])).join("|");
MINI["¡"] = girar(rows(MINI["!"])).join("|"); MINI["¿"] = girar(rows(MINI["?"])).join("|");
// «pequena»: la mini con dos filas arriba para la tilde de verdad
const PEQUENA = {};
for (const [k, s] of Object.entries(MINI)) if (!TILDES[k]) PEQUENA[k] = pad(rows(s), 2, 0);
for (const [k, [b, t]] of Object.entries(TILDES)) {
  const r = PEQUENA[b].slice(), w = r[0].length, c = Math.floor(w / 2);
  r[0] = [...blank(w)].map((_, i) => (t === "dieresis" ? (i === 0 || i === w - 1) : t === "virgulilla" ? i !== c : i === Math.min(w - 1, c + 1)) ? "#" : ".").join("");
  PEQUENA[k] = r;
}

function build(table, h) {
  const out = {};
  for (const [ch, src] of Object.entries(table)) {
    const rows = Array.isArray(src) ? src : src.split("|");
    out[ch] = { w: rows[0].length, rows: rows.map((r) => [...r].map((c) => c === "#")) };
    if (rows.length !== h) throw new Error(`glyph ${ch} has ${rows.length} rows, expected ${h}`);
  }
  return out;
}

export const FONTS = {
  mini: { h: 5, space: 2, gap: 1, glyphs: build(MINI, 5) },
  big: { h: 7, space: 3, gap: 1, glyphs: build(BIG, 7) },
  texto: { h: 12, space: 3, gap: 1, base: 10, glyphs: build(TEXTO, 12) },
  pequena: { h: 7, space: 2, gap: 1, base: 7, glyphs: build(PEQUENA, 7) },
};

/** Width in font pixels of a string (before scaling). */
export function textWidth(str, font = "mini") {
  const F = FONTS[font];
  let w = 0;
  for (const ch of String(str)) {
    const g = F.glyphs[ch] ?? F.glyphs[ch.toUpperCase()];
    w += (g ? g.w : F.space) + F.gap;
  }
  return Math.max(0, w - F.gap);
}

/** Calls plot(x, y) for every inked font pixel of str, with the top-left of the text at (0, 0). */
export function rasterText(str, font, plot) {
  const F = FONTS[font];
  let x = 0;
  for (const ch of String(str)) {
    const g = F.glyphs[ch] ?? F.glyphs[ch.toUpperCase()];
    if (!g) {
      x += F.space + F.gap;
      continue;
    }
    for (let r = 0; r < F.h; r++) for (let c = 0; c < g.w; c++) if (g.rows[r][c]) plot(x + c, r);
    x += g.w + F.gap;
  }
}
