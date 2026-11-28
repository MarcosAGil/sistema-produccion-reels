// trazo.js: la paleta, la pluma y las utilidades del look isométrico. Todo el look es línea fina constante sobre
// blanco: siluetas y aristas en gris, líneas de dentro más claras, caras blancas que tapan lo de detrás y UN color de
// acento, que marca el foco. Este archivo no dibuja nada por sí mismo: lo usan los demás.
//
// Adaptado de «animate» (cth9191, licencia MIT: estilos/isometrico/LICENCIA-animate.txt), estilo isometric.

export const W = 1080, H = 1920, TAU = Math.PI * 2;

// El estado del fotograma: el lienzo en el que se dibuja y el segundo del vídeo (lo pone main.js).
export const L = { ctx: null, t: 0, camara: null };
export const X = () => L.ctx;

// ------------------------------------------------------------------ la paleta (medida de la fuente, más el acento)
export const PAL = {
  papel: '#ffffff',      // el fondo y todas las caras
  cara: '#ffffff',
  borde: '#2e2f37',      // siluetas, aristas vivas, el canto que mira a cámara: casi negro, se lee en un móvil (1.2.0)
  interior: '#9a9caa',   // líneas de dentro y que se alejan: pliegues, rejillas, ventilación, vapor (más finas)
  liquido: '#d3def0',    // la superficie y el cuerpo de un líquido (agua, café, pintura): un gris frío plano
  suelo: '#d3d6df',      // la cara de arriba de la base (suelo, encimera, peana): un gris plano que asienta el grupo
  canto: '#a9adba',      // los cantos de la base (los lados de la placa que miran a cámara): la base pesa y se lee
  pared: '#e7e9ef',      // las paredes de una habitación: un gris claro, más claro que el suelo
  sombra: '#c3c6d1',     // la sombra de contacto: una mancha plana, sin degradado, debajo de lo que se apoya
  tinta: '#1f2027',      // los textos importantes (subtítulos, cifras) y el cursor
  texto: '#3f4049',      // etiquetas en mono
  textoSuave: '#7c7e88', // lo secundario
  acento: '#2f5cff',     // UN color por vídeo: el foco (la pieza que importa, la cifra clave, el punto que viaja)
  acentoClaro: '#acbcff',
  acentoMedio: '#8ea6ff',
};
// Los acentos que se pueden elegir (uno por vídeo): ponAcento(ACENTOS.naranja) al principio de shots.js.
export const ACENTOS = { cobalto: '#2f5cff', naranja: '#ff6a2b', verde: '#0fa37a', magenta: '#e0337f', ambar: '#d98c00', rojo: '#e5383b' };
export function ponAcento(c) {
  PAL.acento = c; PAL.acentoClaro = mezcla('#ffffff', c, 0.4); PAL.acentoMedio = mezcla('#ffffff', c, 0.55);
  PEN = pluma0();
}

// Los dos grosores de la línea, en píxeles de la pantalla, sea cual sea el zoom de la cámara (1.2.0). La fuente usaba
// 2,0 px y la 1.1 del look 3,2 px en gris medio: en un móvil se quedaba pálido. Ahora:
//   HAIR  4,6 px  contorno: siluetas, aristas vivas, flechas, todo lo que se traza con un color oscuro o el acento
//   FINO  2,6 px  detalle: líneas de dentro, rejillas, pliegues, lo que está detrás (todo lo que se traza en claro)
// hair(color) elige solo: un color oscuro (luminancia < 150) va con HAIR y uno claro con FINO. Pasa un número para
// forzar otro grosor (hair(c, 8) para un cable).
export const HAIR = 4.6;
export const FINO = 2.6;

// ------------------------------------------------------------------ la pluma: con qué se rellena y se traza ahora
// foco(() => { ... }) dibuja lo de dentro con el acento: caras de acento muy claro, bordes de acento, interiores medios.
const pluma0 = () => ({ cara: PAL.cara, borde: PAL.borde, interior: PAL.interior, acento: false });
let PEN = pluma0();
export const pluma = () => PEN;
export function foco(fn, k = 1) {
  const antes = PEN;
  k = limita(k);
  PEN = { cara: mezcla(PAL.cara, PAL.acentoClaro, k), borde: mezcla(PAL.borde, PAL.acento, k), interior: mezcla(PAL.interior, PAL.acentoMedio, k), acento: k > 0.5 };
  try { return fn(); } finally { PEN = antes; }
}
// tenue(() => ...) dibuja lo de dentro más claro (lo que está detrás, lo que ya pasó, un fantasma). k: 0 nada, 1 casi blanco
export function tenue(fn, k = 0.6) {
  const antes = PEN;
  PEN = { cara: antes.cara, borde: mezcla(antes.borde, PAL.papel, k), interior: mezcla(antes.interior, PAL.papel, k), acento: antes.acento };
  try { return fn(); } finally { PEN = antes; }
}

// sumergido(() => ...) dibuja lo de dentro como visto a través de un líquido: caras del gris de líquido y líneas claras.
export function sumergido(fn) {
  const antes = PEN;
  PEN = { cara: PAL.liquido, borde: mezcla(antes.borde, PAL.liquido, 0.45), interior: mezcla(antes.interior, PAL.liquido, 0.5), acento: antes.acento };
  try { return fn(); } finally { PEN = antes; }
}
// alfa(k, () => ...) dibuja lo de dentro como UNA pieza y la deja ver a k (0 nada, 1 entera): una hoja que se va, una
// onda que se apaga, un fantasma. Las caras siguen tapando lo de detrás dentro de la pieza (no se transparenta cada
// cara por su cuenta, como con ctx.globalAlpha).
const CAPAS = [];
let capa = 0;
export function alfa(k, fn) {
  k = limita(k);
  if (k <= 0.004) return;
  if (k >= 0.996) return fn();
  const g = X(), cv = g.canvas;
  let o = CAPAS[capa];
  if (!o) { o = document.createElement('canvas'); CAPAS[capa] = o; }
  if (o.width !== cv.width || o.height !== cv.height) { o.width = cv.width; o.height = cv.height; }
  const h = o.getContext('2d');
  h.setTransform(1, 0, 0, 1, 0, 0); h.globalAlpha = 1; h.setLineDash([]); h.clearRect(0, 0, o.width, o.height);
  h.setTransform(g.getTransform());
  L.ctx = h; capa++;
  try { fn(); } finally {
    capa--; L.ctx = g;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = g.globalAlpha * k; g.drawImage(o, 0, 0); g.restore();
  }
}

// ------------------------------------------------------------------ líneas
export function zoomNow() { const m = X().getTransform(); return Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) || 1; }
/** Prepara el trazo: color y grosor en píxeles de pantalla (constante con cualquier zoom), juntas redondas. */
export function hair(color, w) {
  if (w == null || w === HAIR) w = esOscuro(color) ? HAIR : FINO;
  const c = X(); c.strokeStyle = color; c.lineWidth = w / zoomNow(); c.lineJoin = 'round'; c.lineCap = 'round';
}
const LUMA = new Map();
/** ¿Es un color de contorno? (luminancia por debajo de 150 sobre 255). Los colores no hex cuentan como contorno. */
export function esOscuro(col) {
  if (typeof col !== 'string' || col[0] !== '#' || col.length !== 7) return true;
  let y = LUMA.get(col);
  if (y == null) { const [r, g, b] = hex(col); y = 0.299 * r + 0.587 * g + 0.114 * b; LUMA.set(col, y); }
  return y < 150;
}
export function polyPath(P, cerrado) {
  const c = X(); c.beginPath(); if (!P.length) return;
  c.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) c.lineTo(P[i][0], P[i][1]);
  if (cerrado) c.closePath();
}
/** Una línea punteada (puntos redondos) en px de pantalla: paso entre puntos. */
export function punteado(paso = 12) { const z = zoomNow(); X().setLineDash([0.01, paso / z]); }
export function rayado(largo = 14, hueco = 10) { const z = zoomNow(); X().setLineDash([largo / z, hueco / z]); }
export const sinPunteado = () => X().setLineDash([]);

// ------------------------------------------------------------------ números y curvas
export const limita = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, k) => a + (b - a) * k;
export const mod = (a, n) => ((a % n) + n) % n;
export const suave = (x) => { x = limita(x); return x * x * (3 - 2 * x); };
export const curva = {
  entra: (x) => limita(x) ** 2, sale: (x) => 1 - (1 - limita(x)) ** 2, suave,
  sale3: (x) => 1 - (1 - limita(x)) ** 3, seno: (x) => 0.5 - 0.5 * Math.cos(Math.PI * limita(x)),
};
/** De 0 a 1, suave, desde t0 durante d segundos. */
export const avance = (t, t0, d = 0.4) => (t0 == null ? 1 : suave((t - t0) / d));
/** Azar con semilla: const r = azar(7); r() da de 0 a 1, siempre igual. */
export function azar(semilla) {
  let s = (Math.floor(semilla * 2654435761) >>> 0) || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
const hex = (c) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const aHex = (r, g, b) => '#' + ((1 << 24) + (Math.round(limita(r, 0, 255)) << 16) + (Math.round(limita(g, 0, 255)) << 8) + Math.round(limita(b, 0, 255))).toString(16).slice(1);
export const mezcla = (a, b, k) => { const p = hex(a), q = hex(b); return aHex(lerp(p[0], q[0], k), lerp(p[1], q[1], k), lerp(p[2], q[2], k)); };

// ------------------------------------------------------------------ contornos 2D (para las formas)
export function elipsePts(cx, cy, rx, ry, rot = 0, n = 48, a0 = 0, a1 = TAU) {
  const P = [], c = Math.cos(rot), s = Math.sin(rot), entera = Math.abs(a1 - a0 - TAU) < 1e-6;
  for (let i = 0; i < n; i++) {
    const a = a0 + (a1 - a0) * i / (entera ? n : n - 1), x = Math.cos(a) * rx, y = Math.sin(a) * ry;
    P.push([cx + x * c - y * s, cy + x * s + y * c]);
  }
  return P;
}
export function rrectPts(x, y, w, h, r, n = 6) {
  r = Math.min(r, w / 2, h / 2);
  const P = [], cs = [[x + w - r, y + r, -Math.PI / 2], [x + w - r, y + h - r, 0], [x + r, y + h - r, Math.PI / 2], [x + r, y + r, Math.PI]];
  for (const [cx, cy, a0] of cs) for (let i = 0; i <= n; i++) { const a = a0 + (Math.PI / 2) * i / n; P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  return P;
}
/** La envolvente convexa de unos puntos 2D. */
export function hull2(P) {
  const S = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const p of S) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (let i = S.length - 1; i >= 0; i--) { const p = S[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}

// ------------------------------------------------------------------ las letras
export const SANS = "Inter, 'Helvetica Neue', Arial, sans-serif";
export const MONO = "'JetBrains Mono', Menlo, Consolas, monospace";
/** Un número como se escribe en España: 1.250, 3,5. */
export function numero(n, decimales = 0) {
  const s = Math.abs(n).toFixed(decimales), [e, d] = s.split('.');
  return (n < 0 ? '−' : '') + e.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (d ? ',' + d : '');
}
