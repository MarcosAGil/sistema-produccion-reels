// base.js: lo que usan todas las piezas del look riso. El azar con semilla, las cuentas, las curvas de tiempo y la
// geometría de los trazos (remuestrear, temblar, cortar un camino). Nada dibuja aquí.
//
// Adaptado del kit core.js de «animate» (cth9191, licencia MIT: estilos/riso/LICENCIA-animate.txt).
//
// El estado de cada fotograma vive en E: el lienzo en el que se imprime (E.g), el paso del dibujo (E.B, que cambia 12
// veces por segundo: el riso va «a doses») y el segundo ya cuantizado (E.TT). Lo pone main.js antes de cada plano.

export const W = 1080, H = 1920;
export const E = { g: null, B: 0, TT: 0 };
export const PASO = 1 / 12;            // el dibujo cambia 12 veces por segundo (a doses de 24 fps), como la fuente
export const cuantiza = (t) => Math.floor(t / PASO + 1e-6) * PASO;

// ---------- azar con semilla (las mismas claves dan siempre lo mismo)
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hash(...xs) {
  let h = 2166136261 >>> 0;
  for (const x of xs) {
    const s = String(x);
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    h ^= 124; h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
// azar('clave', 3).f() da de 0 a 1; .r(a, b) entre a y b; .n(x) entre -x y x; .i(a, b) un entero; .elige([..])
export function azar(...xs) {
  const f = mulberry32(hash(...xs));
  return { f, r: (a, b) => a + (b - a) * f(), n: (x) => (f() * 2 - 1) * x, i: (a, b) => a + Math.floor(f() * (b - a + 1)), elige: (arr) => arr[Math.floor(f() * arr.length)] };
}

// ---------- cuentas
export const TAU = Math.PI * 2, GRADO = Math.PI / 180;
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, t) => a + (b - a) * t;
export const tramo = (t, a, b) => clamp((t - a) / (b - a));         // 0 antes de a, 1 después de b
export const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
// curvas: sale (frena al final), entra (arranca despacio), suave (las dos), rebote (se pasa y vuelve)
export const curva = {
  sale: (t) => 1 - (1 - clamp(t)) ** 3,
  sale2: (t) => 1 - (1 - clamp(t)) ** 2,
  entra: (t) => clamp(t) ** 3,
  suave: (t) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2; },
  rebote: (t) => { t = clamp(t) - 1; return 1 + 2.70158 * t * t * t + 1.70158 * t * t; },
};
// el tiempo de las cosas, con el segundo del plano: entra(lt, 0.4) va de 0 a 1 entre 0,4 y 0,65 s; salta(...) con rebote
export const entra = (lt, t0, d = 0.25) => curva.sale(tramo(lt, t0, t0 + d));
export const salta = (lt, t0, d = 0.25) => (lt < t0 ? 0 : curva.rebote(tramo(lt, t0, t0 + d)));
export const oscila = (lt, f = 1, fase = 0) => Math.sin(lt * TAU * f + fase);

// ---------- geometría de caminos ([[x, y], ...])
export function elipsePts(cx, cy, rx, ry, rot = 0, n = 64, a0 = 0, a1 = TAU) {
  const P = [], c = Math.cos(rot), s = Math.sin(rot), lleno = Math.abs(a1 - a0 - TAU) < 1e-6;
  for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / (lleno ? n : n - 1), x = Math.cos(a) * rx, y = Math.sin(a) * ry; P.push([cx + x * c - y * s, cy + x * s + y * c]); }
  return P;
}
export function arcoPts(cx, cy, r, a0, a1, n = 18, sy = 1) {
  const P = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * sy]); } return P;
}
export function rrectPts(x, y, w, h, r, n = 6) {
  r = Math.min(r, w / 2, h / 2);
  const P = [], cs = [[x + w - r, y + r, -Math.PI / 2], [x + w - r, y + h - r, 0], [x + r, y + h - r, Math.PI / 2], [x + r, y + r, Math.PI]];
  for (const [cx, cy, a0] of cs) for (let i = 0; i <= n; i++) { const a = a0 + (Math.PI / 2) * i / n; P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  return P;
}
export function mueve(P, tx, ty, rot = 0, sx = 1, sy = sx) {
  const c = Math.cos(rot), s = Math.sin(rot);
  return P.map(([x, y]) => [tx + x * sx * c - y * sy * s, ty + x * sx * s + y * sy * c]);
}
export function caja(P, pad = 0) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [x, y] of P) { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; }
  return { x0: x0 - pad, y0: y0 - pad, x1: x1 + pad, y1: y1 + pad };
}
export function remuestrea(P, cerrado, paso) {
  const out = [], n = P.length, m = cerrado ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const a = P[i], b = P[(i + 1) % n], k = Math.max(1, Math.ceil(dist(a, b) / paso));
    for (let j = 0; j < k; j++) out.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]);
  }
  if (!cerrado) out.push(P[n - 1]);
  return out;
}
export function largo(P) { let L = 0; for (let i = 1; i < P.length; i++) L += dist(P[i - 1], P[i]); return L; }
// el trozo de un camino desde su principio hasta la fracción f (para escribir una línea poco a poco)
export function trozo(P, f) {
  let quiere = largo(P) * clamp(f); const out = [P[0]];
  for (let i = 1; i < P.length; i++) {
    const d = dist(P[i - 1], P[i]);
    if (quiere >= d) { out.push(P[i]); quiere -= d; }
    else { const k = quiere / (d || 1); out.push([lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k)]); break; }
  }
  return out;
}
export const puntoEn = (P, f) => { const S = trozo(P, f); return S[S.length - 1]; };
// el temblor de la mano: el camino se ondula por su normal, y cambia a cada paso del dibujo (E.B)
export function tiembla(P, cerrado, amt, clave, paso = 7) {
  const Q = remuestrea(P, cerrado, paso), n = Q.length, R = azar('wob', clave, E.B);
  const f1 = R.r(0.012, 0.03), f2 = R.r(0.05, 0.1), p1 = R.r(0, TAU), p2 = R.r(0, TAU), sx = R.n(amt * 0.5), sy = R.n(amt * 0.5);
  const out = new Array(n); let s = 0;
  for (let i = 0; i < n; i++) {
    const a = Q[cerrado ? (i - 1 + n) % n : Math.max(0, i - 1)], b = Q[cerrado ? (i + 1) % n : Math.min(n - 1, i + 1)];
    const nx = a[1] - b[1], ny = b[0] - a[0], l = Math.hypot(nx, ny) || 1;
    if (i) s += dist(Q[i - 1], Q[i]);
    const o = amt * (0.75 * Math.sin(s * f1 + p1) + 0.35 * Math.sin(s * f2 + p2));
    out[i] = [Q[i][0] + nx / l * o + sx, Q[i][1] + ny / l * o + sy];
  }
  return out;
}
// una curva suave (Catmull-Rom) por unos puntos de paso: brazos, cables, caminos de flechas
export function suaviza(P, n = 8) {
  if (P.length < 3) return P;
  const out = [];
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((c) => 0.5 * (2 * p1[c] + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t3)));
    }
  }
  out.push(P[P.length - 1]);
  return out;
}
