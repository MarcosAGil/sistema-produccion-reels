// La letra del cuaderno: un alfabeto escrito a mano con trazos (no es una fuente). Cada letra son unas pocas líneas
// que se escriben en su orden, así que un rótulo se escribe de verdad, trazo a trazo, y tiembla con el hervor.
// Sirve igual en la escena (Chrome) y en los subtítulos (Node, @napi-rs/canvas): no usa nada del navegador.
//
//   rotuloEn(g, "texto", x, y, tam, o)   dibuja en el lienzo g; y es la línea de base. Devuelve [x0, x1].
//   medida("texto", tam, o)              lo que mide de ancho, en píxeles
// o: col, peso (grosor en fracción del tamaño: 0,085 a mano, 0,13 rotulador), align ('left' | 'center' | 'right'),
//    revela (0..1: cuánto se ha escrito, trazo a trazo), hervor (un entero que cambia 12 veces por segundo),
//    key (semilla), jit (cuánto baila cada letra; 1 normal, 0 nada), doble (la segunda pasada fina), a, espacio (em)
//
// Las letras están en una caja de 1 em: la base en y = 0, la x en y = -0,5, las mayúsculas y los palos en -0,74 y las
// colas en +0,24 (y crece hacia abajo, como en el lienzo). Hay minúsculas, mayúsculas, cifras, tildes, ñ, ü y los
// signos de un guion en castellano (¿? ¡! , . : ; - + = / % € $ ( ) « » " ' · …). Lo que no está se dibuja como un
// rayajo de su ancho, para que se note.

// ---------- ayudas para escribir letras ----------
const R = Math.PI / 180;
function A(cx, cy, rx, ry, a0, a1) { // arco en grados (0 a la derecha, 90 abajo); a1 < a0 va al revés
  const n = Math.max(8, Math.ceil(Math.abs(a1 - a0) / 12)), P = [];
  for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * R; P.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
  return P;
}
function L(...v) { const P = []; for (let i = 0; i < v.length; i += 2) P.push([v[i], v[i + 1]]); return P; }
const j = (...ps) => ps.flat();
const g_ = (w, s, d = []) => ({ w, s, d });

const G = {
  " ": g_(0.3, []),
  a: g_(0.56, [A(0.25, -0.25, 0.21, 0.25, -25, -385), L(0.47, -0.5, 0.47, -0.04, 0.53, 0)]),
  b: g_(0.56, [L(0.07, -0.76, 0.07, 0), A(0.29, -0.25, 0.22, 0.25, 180, 540)]),
  c: g_(0.5, [A(0.27, -0.25, 0.22, 0.25, -35, -325)]),
  d: g_(0.56, [A(0.26, -0.25, 0.21, 0.25, -20, -380), L(0.47, -0.76, 0.47, -0.04, 0.53, 0)]),
  e: g_(0.52, [j(L(0.06, -0.25, 0.47, -0.25), A(0.265, -0.25, 0.205, 0.25, 0, -315))]),
  f: g_(0.4, [j(A(0.33, -0.6, 0.13, 0.15, -20, -180), L(0.2, -0.6, 0.2, 0)), L(0.05, -0.46, 0.36, -0.46)]),
  g: g_(0.55, [A(0.26, -0.25, 0.21, 0.25, -20, -380), j(L(0.47, -0.5, 0.47, 0.08), A(0.27, 0.08, 0.2, 0.16, 0, 160))]),
  h: g_(0.54, [L(0.07, -0.76, 0.07, 0), j(A(0.27, -0.28, 0.2, 0.22, 180, 360), L(0.47, -0.28, 0.47, 0))]),
  i: g_(0.22, [L(0.11, -0.5, 0.11, 0)], [[0.11, -0.69]]),
  j: g_(0.3, [j(L(0.2, -0.5, 0.2, 0.08), A(0.04, 0.08, 0.16, 0.16, 0, 150))], [[0.2, -0.69]]),
  k: g_(0.5, [L(0.07, -0.76, 0.07, 0), L(0.42, -0.5, 0.08, -0.2, 0.45, 0)]),
  l: g_(0.24, [j(L(0.1, -0.76, 0.1, -0.08), A(0.2, -0.08, 0.1, 0.08, 180, 100))]),
  m: g_(0.78, [L(0.07, -0.5, 0.07, 0), j(A(0.22, -0.3, 0.15, 0.2, 180, 360), L(0.37, -0.3, 0.37, 0)), j(A(0.52, -0.3, 0.15, 0.2, 180, 360), L(0.67, -0.3, 0.67, 0))]),
  n: g_(0.54, [L(0.07, -0.5, 0.07, 0), j(A(0.27, -0.28, 0.2, 0.22, 180, 360), L(0.47, -0.28, 0.47, 0))]),
  o: g_(0.56, [A(0.28, -0.25, 0.23, 0.25, -80, -445)]),
  p: g_(0.56, [L(0.07, -0.5, 0.07, 0.24), A(0.29, -0.25, 0.22, 0.25, 180, 540)]),
  q: g_(0.56, [A(0.26, -0.25, 0.21, 0.25, -20, -380), L(0.47, -0.5, 0.47, 0.24, 0.55, 0.18)]),
  r: g_(0.4, [L(0.07, -0.5, 0.07, 0), A(0.25, -0.28, 0.18, 0.2, 180, 300)]),
  s: g_(0.46, [j(A(0.24, -0.375, 0.17, 0.125, -25, -270), A(0.24, -0.125, 0.18, 0.125, -90, 150))]),
  t: g_(0.38, [j(L(0.17, -0.7, 0.17, -0.1), A(0.27, -0.1, 0.1, 0.1, 180, 90)), L(0.03, -0.47, 0.34, -0.47)]),
  u: g_(0.54, [j(L(0.07, -0.5, 0.07, -0.24), A(0.26, -0.24, 0.19, 0.24, 180, 0), L(0.45, -0.24, 0.45, -0.5)), L(0.45, -0.5, 0.46, 0)]),
  v: g_(0.48, [L(0.02, -0.5, 0.23, 0, 0.44, -0.5)]),
  w: g_(0.7, [L(0.02, -0.5, 0.17, 0, 0.34, -0.36, 0.51, 0, 0.66, -0.5)]),
  x: g_(0.46, [L(0.04, -0.5, 0.42, 0), L(0.42, -0.5, 0.04, 0)]),
  y: g_(0.48, [L(0.03, -0.5, 0.24, -0.04), L(0.45, -0.5, 0.24, -0.04, 0.12, 0.24)]),
  z: g_(0.46, [L(0.05, -0.5, 0.41, -0.5, 0.05, 0, 0.43, 0)]),

  A: g_(0.62, [L(0.02, 0, 0.31, -0.74, 0.6, 0), L(0.13, -0.27, 0.49, -0.27)]),
  B: g_(0.56, [L(0.07, 0, 0.07, -0.74), j(L(0.07, -0.74, 0.28, -0.74), A(0.28, -0.56, 0.18, 0.18, -90, 90), L(0.28, -0.38, 0.07, -0.38)), j(L(0.07, -0.38, 0.3, -0.38), A(0.3, -0.19, 0.21, 0.19, -90, 90), L(0.3, 0, 0.07, 0))]),
  C: g_(0.66, [A(0.37, -0.37, 0.31, 0.37, -40, -320)]),
  D: g_(0.62, [L(0.07, 0, 0.07, -0.74), j(L(0.07, -0.74, 0.22, -0.74), A(0.22, -0.37, 0.34, 0.37, -90, 90), L(0.22, 0, 0.07, 0))]),
  E: g_(0.52, [L(0.47, -0.74, 0.07, -0.74, 0.07, 0, 0.49, 0), L(0.07, -0.38, 0.4, -0.38)]),
  F: g_(0.5, [L(0.47, -0.74, 0.07, -0.74, 0.07, 0), L(0.07, -0.38, 0.38, -0.38)]),
  G: g_(0.68, [A(0.37, -0.37, 0.31, 0.37, -40, -360), L(0.44, -0.36, 0.68, -0.36)]),
  H: g_(0.6, [L(0.07, -0.74, 0.07, 0), L(0.53, -0.74, 0.53, 0), L(0.07, -0.38, 0.53, -0.38)]),
  I: g_(0.3, [L(0.15, -0.74, 0.15, 0), L(0.04, -0.74, 0.26, -0.74), L(0.04, 0, 0.26, 0)]),
  J: g_(0.5, [j(L(0.43, -0.74, 0.43, -0.22), A(0.24, -0.22, 0.19, 0.22, 0, 170))]),
  K: g_(0.56, [L(0.07, -0.74, 0.07, 0), L(0.5, -0.74, 0.08, -0.32, 0.52, 0)]),
  L: g_(0.48, [L(0.07, -0.74, 0.07, 0, 0.45, 0)]),
  M: g_(0.74, [L(0.05, 0, 0.09, -0.74, 0.37, -0.24, 0.65, -0.74, 0.69, 0)]),
  N: g_(0.62, [L(0.07, 0, 0.07, -0.74, 0.55, 0, 0.55, -0.74)]),
  O: g_(0.74, [A(0.37, -0.37, 0.33, 0.37, -95, -460)]),
  P: g_(0.54, [L(0.07, 0, 0.07, -0.74), j(L(0.07, -0.74, 0.29, -0.74), A(0.29, -0.555, 0.2, 0.185, -90, 90), L(0.29, -0.37, 0.07, -0.37))]),
  Q: g_(0.74, [A(0.37, -0.37, 0.33, 0.37, -95, -460), L(0.42, -0.2, 0.7, 0.05)]),
  R: g_(0.56, [L(0.07, 0, 0.07, -0.74), j(L(0.07, -0.74, 0.29, -0.74), A(0.29, -0.555, 0.2, 0.185, -90, 90), L(0.29, -0.37, 0.07, -0.37)), L(0.26, -0.37, 0.53, 0)]),
  S: g_(0.56, [j(A(0.29, -0.555, 0.23, 0.185, -25, -270), A(0.29, -0.185, 0.25, 0.185, -90, 150))]),
  T: g_(0.58, [L(0.02, -0.74, 0.56, -0.74), L(0.29, -0.74, 0.29, 0)]),
  U: g_(0.62, [j(L(0.07, -0.74, 0.07, -0.26), A(0.31, -0.26, 0.24, 0.26, 180, 0), L(0.55, -0.26, 0.55, -0.74))]),
  V: g_(0.6, [L(0.02, -0.74, 0.3, 0, 0.58, -0.74)]),
  W: g_(0.86, [L(0.02, -0.74, 0.21, 0, 0.43, -0.52, 0.65, 0, 0.84, -0.74)]),
  X: g_(0.58, [L(0.04, -0.74, 0.54, 0), L(0.54, -0.74, 0.04, 0)]),
  Y: g_(0.58, [L(0.02, -0.74, 0.29, -0.38, 0.56, -0.74), L(0.29, -0.38, 0.29, 0)]),
  Z: g_(0.56, [L(0.05, -0.74, 0.5, -0.74, 0.05, 0, 0.52, 0)]),

  0: g_(0.56, [A(0.28, -0.36, 0.23, 0.36, -100, -465)]),
  1: g_(0.56, [L(0.12, -0.56, 0.31, -0.72, 0.31, 0)]),
  2: g_(0.56, [j(A(0.27, -0.53, 0.2, 0.19, 195, 385), L(0.05, 0, 0.5, 0))]),
  3: g_(0.56, [j(A(0.26, -0.55, 0.19, 0.17, 200, 450), A(0.26, -0.19, 0.22, 0.19, 270, 510))]),
  4: g_(0.56, [L(0.38, 0, 0.38, -0.72, 0.03, -0.22, 0.52, -0.22)]),
  5: g_(0.56, [j(L(0.46, -0.72, 0.14, -0.72, 0.1, -0.4), A(0.27, -0.23, 0.21, 0.22, -130, 140))]),
  6: g_(0.56, [j(A(0.33, -0.4, 0.25, 0.34, -75, -180), A(0.28, -0.21, 0.22, 0.21, 180, 540))]),
  7: g_(0.56, [L(0.04, -0.72, 0.5, -0.72, 0.2, 0)]),
  8: g_(0.56, [A(0.28, -0.54, 0.18, 0.17, 90, 450), A(0.28, -0.19, 0.22, 0.19, -90, 270)]),
  9: g_(0.56, [j(A(0.26, -0.5, 0.2, 0.21, 10, 370), L(0.46, -0.45, 0.4, 0))]),

  ".": g_(0.2, [], [[0.08, -0.03]]),
  ",": g_(0.2, [L(0.1, -0.05, 0.05, 0.12)]),
  ":": g_(0.2, [], [[0.08, -0.4], [0.08, -0.03]]),
  ";": g_(0.2, [L(0.1, -0.05, 0.05, 0.12)], [[0.09, -0.4]]),
  "!": g_(0.22, [L(0.11, -0.74, 0.11, -0.2)], [[0.11, -0.03]]),
  "¡": g_(0.22, [L(0.11, -0.3, 0.11, 0.24)], [[0.11, -0.5]]),
  "?": g_(0.44, [j(A(0.21, -0.56, 0.17, 0.17, 200, 400), L(0.27, -0.4, 0.22, -0.2))], [[0.22, -0.03]]),
  "-": g_(0.4, [L(0.06, -0.27, 0.34, -0.27)]),
  "+": g_(0.5, [L(0.06, -0.3, 0.44, -0.3), L(0.25, -0.49, 0.25, -0.11)]),
  "=": g_(0.5, [L(0.06, -0.37, 0.44, -0.37), L(0.06, -0.2, 0.44, -0.2)]),
  "/": g_(0.4, [L(0.36, -0.76, 0.04, 0.06)]),
  ">": g_(0.46, [L(0.07, -0.52, 0.4, -0.3, 0.07, -0.08)]),
  "<": g_(0.46, [L(0.39, -0.52, 0.06, -0.3, 0.39, -0.08)]),
  "_": g_(0.52, [L(0.02, 0.06, 0.5, 0.06)]),
  "|": g_(0.22, [L(0.11, -0.8, 0.11, 0.14)]),
  "\\": g_(0.4, [L(0.04, -0.76, 0.36, 0.06)]),
  "[": g_(0.28, [L(0.24, -0.78, 0.08, -0.78, 0.08, 0.12, 0.24, 0.12)]),
  "]": g_(0.28, [L(0.04, -0.78, 0.2, -0.78, 0.2, 0.12, 0.04, 0.12)]),
  "%": g_(0.7, [A(0.15, -0.58, 0.11, 0.14, 0, 360), L(0.56, -0.74, 0.12, 0), A(0.53, -0.15, 0.11, 0.14, 0, 360)]),
  "€": g_(0.62, [A(0.38, -0.36, 0.28, 0.36, -45, -315), L(0.02, -0.44, 0.4, -0.44), L(0.02, -0.28, 0.36, -0.28)]),
  $: g_(0.5, [j(A(0.25, -0.52, 0.18, 0.15, -25, -270), A(0.25, -0.22, 0.2, 0.15, -90, 150)), L(0.25, -0.8, 0.25, 0.08)]),
  "(": g_(0.28, [A(0.32, -0.33, 0.22, 0.48, -130, -230)]),
  ")": g_(0.28, [A(-0.04, -0.33, 0.22, 0.48, -50, 50)]),
  '"': g_(0.3, [L(0.08, -0.76, 0.08, -0.58), L(0.2, -0.76, 0.2, -0.58)]),
  "'": g_(0.16, [L(0.08, -0.76, 0.07, -0.58)]),
  "«": g_(0.44, [L(0.2, -0.42, 0.05, -0.26, 0.2, -0.1), L(0.38, -0.42, 0.23, -0.26, 0.38, -0.1)]),
  "»": g_(0.44, [L(0.06, -0.42, 0.21, -0.26, 0.06, -0.1), L(0.24, -0.42, 0.39, -0.26, 0.24, -0.1)]),
  "·": g_(0.2, [], [[0.1, -0.3]]),
  "…": g_(0.5, [], [[0.07, -0.03], [0.24, -0.03], [0.41, -0.03]]),
  "*": g_(0.4, [L(0.2, -0.74, 0.2, -0.4), L(0.06, -0.66, 0.34, -0.48), L(0.34, -0.66, 0.06, -0.48)]),
  "#": g_(0.56, [L(0.2, -0.7, 0.14, -0.04), L(0.4, -0.7, 0.34, -0.04), L(0.06, -0.48, 0.5, -0.48), L(0.04, -0.26, 0.48, -0.26)]),
  "@": g_(0.74, [A(0.36, -0.3, 0.12, 0.15, 0, 360), j(L(0.48, -0.42, 0.48, -0.2), A(0.56, -0.2, 0.08, 0.08, 180, 90), A(0.37, -0.32, 0.32, 0.36, 30, -300))]),
  "&": g_(0.6, [L(0.56, 0, 0.12, -0.5, 0.15, -0.68, 0.28, -0.74, 0.38, -0.66, 0.36, -0.54, 0.08, -0.3, 0.06, -0.12, 0.18, 0, 0.36, -0.02, 0.56, -0.26)]),
  "º": g_(0.3, [A(0.15, -0.62, 0.09, 0.1, 0, 360), L(0.05, -0.44, 0.25, -0.44)]),
  "ª": g_(0.3, [A(0.14, -0.6, 0.08, 0.1, -20, -380), L(0.05, -0.44, 0.25, -0.44)]),
};
// ¿ es ? dado la vuelta
{ const q = G["?"], cx = q.w / 2, cy = -0.25, gira = ([x, y]) => [2 * cx - x, 2 * cy - y]; G["¿"] = g_(q.w, q.s.map((P) => P.map(gira).reverse()), q.d.map(gira)); }

// las marcas que van encima (tildes, diéresis, la de la ñ): en em, sobre el centro de la letra y su altura
const MARCAS = {
  "́": (cx, top) => ({ s: [L(cx - 0.05, top - 0.05, cx + 0.08, top - 0.18)], d: [] }),
  "̀": (cx, top) => ({ s: [L(cx + 0.05, top - 0.05, cx - 0.08, top - 0.18)], d: [] }),
  "̃": (cx, top) => ({ s: [L(cx - 0.17, top - 0.07, cx - 0.1, top - 0.14, cx - 0.02, top - 0.12, cx + 0.06, top - 0.08, cx + 0.13, top - 0.1, cx + 0.18, top - 0.16)], d: [] }),
  "̈": (cx, top) => ({ s: [], d: [[cx - 0.09, top - 0.11], [cx + 0.09, top - 0.11]] }),
};
const ALTO = (c) => (/[A-ZÑ0-9]/.test(c) || "bdfhklt".includes(c) ? -0.78 : c === "i" || c === "j" ? -0.55 : -0.53);

// lo que se dibuja de un carácter (con su marca, si la lleva)
const CACHE = new Map();
function glifo(ch) {
  let r = CACHE.get(ch); if (r) return r;
  const base = ch.normalize("NFD"), b = base[0], marcas = base.slice(1);
  const g = G[ch] || G[b];
  if (!g) r = { w: 0.5, s: [L(0.06, -0.3, 0.16, -0.38, 0.28, -0.26, 0.4, -0.34, 0.46, -0.28)], d: [], falta: true };
  else {
    r = { w: g.w, s: g.s.slice(), d: g.d.slice() };
    if (G[ch] == null) for (const m of marcas) if (MARCAS[m]) {
      const sinPunto = b === "i" || b === "j";
      if (sinPunto) r.d = [];
      const mk = MARCAS[m](g.w / 2, ALTO(b) + (sinPunto ? 0.05 : 0));
      r.s.push(...mk.s); r.d.push(...mk.d);
    }
  }
  r.len = r.s.reduce((a, P) => a + largoP(P), 0) + r.d.length * 0.06;
  CACHE.set(ch, r);
  return r;
}
function largoP(P) { let l = 0; for (let i = 1; i < P.length; i++) l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return l; }

// ---------- azar propio (la letra no depende del resto del kit) ----------
function h32(...xs) { let h = 2166136261 >>> 0; for (const x of xs) { const s = String(x); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= 124; h = Math.imul(h, 16777619); } return h >>> 0; }
function rnd(...xs) { let a = h32(...xs); return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const ESP = 0.07;  // aire entre letras, en em
export function medida(str, tam, o = {}) {
  let w = 0; const e = ESP + (o.espacio ?? 0);
  for (const ch of str) w += glifo(ch).w + e;
  return Math.max(0, (w - e) * tam);
}

// un trazo que tiembla: lo remuestrea a paso fijo y lo empuja por su normal con dos senos que cambian con el hervor
function temblor(P, amp, f) {
  const n = P.length, p1 = f() * 6.28, p2 = f() * 6.28, f1 = 0.5 + f() * 0.4, f2 = 1.3 + f() * 0.8, out = [];
  for (let i = 0; i < n; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)];
    let nx = a[1] - b[1], ny = b[0] - a[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    const o = amp * (0.62 * Math.sin(i * f1 + p1) + 0.38 * Math.sin(i * f2 + p2));
    out.push([P[i][0] + nx * o, P[i][1] + ny * o]);
  }
  return out;
}
function remuestrea(P, paso, hasta) { // los puntos cada «paso» hasta el largo «hasta»
  const out = [P[0]]; let quedan = hasta;
  for (let i = 1; i < P.length && quedan > 0; i++) {
    const a = P[i - 1], b = P[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6, use = Math.min(d, quedan), k = Math.max(1, Math.ceil(use / paso));
    for (let s = 1; s <= k; s++) { const u = (use / d) * (s / k); out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); }
    quedan -= use;
  }
  return out;
}
function linea(g, P) {
  g.beginPath(); g.moveTo(P[0][0], P[0][1]);
  for (let i = 1; i < P.length - 1; i++) { const p = P[i], q = P[i + 1]; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
  g.lineTo(P[P.length - 1][0], P[P.length - 1][1]); g.stroke();
}

// escribe str con su base en (x, y)
export function rotuloEn(g, str, x, y, tam, o = {}) {
  const col = o.col ?? "#2a2420", peso = o.peso ?? 0.085, a = o.a ?? 1, jit = o.jit ?? 1, key = o.key ?? str, hv = o.hervor ?? 0, e = ESP + (o.espacio ?? 0);
  const ancho = medida(str, tam, o), align = o.align ?? "left";
  const x0 = align === "center" ? x - ancho / 2 : align === "right" ? x - ancho : x;
  const chars = [...str], total = chars.reduce((s, ch) => s + glifo(ch).len, 0);
  let quedan = (o.revela ?? 1) * total;
  if (quedan <= 0 || a <= 0) { const r0 = [x0, x0 + ancho]; r0.fin = x0; return r0; }
  let fin = null;   // dónde va la pluma (x): el corte de lo escrito, para poner un cursor o el lápiz
  g.save();
  if (o.rot) { g.translate(x, y); g.rotate(o.rot); g.translate(-x, -y); }
  g.strokeStyle = col; g.fillStyle = col; g.lineCap = "round"; g.lineJoin = "round"; g.globalAlpha *= a;
  let cx = x0;
  chars.forEach((ch, i) => {
    const gl = glifo(ch), fijo = rnd("lf", key, i), vivo = rnd("lv", key, i, hv);
    if (quedan > 0 && ch !== " ") {
      // cada letra un poco distinta (fijo) y que tiembla (vivo)
      const dx = (fijo() - 0.5) * 0.03 * jit + (vivo() - 0.5) * 0.012 * jit, dy = (fijo() - 0.5) * 0.05 * jit + (vivo() - 0.5) * 0.014 * jit;
      const rot = (fijo() - 0.5) * 0.07 * jit + (vivo() - 0.5) * 0.02 * jit, sy = 1 + (fijo() - 0.5) * 0.08 * jit;
      const cxg = cx + gl.w * tam / 2;
      const T = ([px, py]) => { const lx = (px - gl.w / 2) * tam, ly = py * tam * sy, c = Math.cos(rot), s = Math.sin(rot); return [cxg + lx * c - ly * s + dx * tam, y + lx * s + ly * c + dy * tam]; };
      g.lineWidth = peso * tam;
      for (const P of gl.s) {
        if (quedan <= 0) break;
        const l = largoP(P), parte = Math.min(l, quedan); quedan -= l;
        const Q = remuestrea(P.map(T), Math.max(2, tam * 0.05), parte * tam);
        if (Q.length < 2) continue;
        linea(g, temblor(Q, tam * 0.011 * jit, vivo));
        if (o.doble !== false && tam >= 40) { g.save(); g.globalAlpha *= 0.4; g.lineWidth = peso * tam * 0.4; linea(g, temblor(Q, tam * 0.02 * jit, vivo)); g.restore(); }
      }
      for (const d of gl.d) {
        if (quedan <= 0) break; quedan -= 0.06;
        const [px, py] = T(d); g.beginPath(); g.arc(px, py, peso * tam * 0.72, 0, Math.PI * 2); g.fill();
      }
    } else if (ch === " ") quedan -= 0;
    cx += (gl.w + e) * tam;
    if (fin === null && quedan <= 0) fin = cx - e * tam;
  });
  g.restore();
  const r = [x0, x0 + ancho]; r.fin = fin ?? x0 + ancho; return r;
}
// la cuenta que lleva quien escribe: cuánto «largo de tinta» tiene un texto (para repartir el tiempo de escritura)
export const tinta = (str) => [...str].reduce((s, ch) => s + glifo(ch).len, 0);
export const falta = (str) => [...str].filter((ch) => glifo(ch).falta).join("");
