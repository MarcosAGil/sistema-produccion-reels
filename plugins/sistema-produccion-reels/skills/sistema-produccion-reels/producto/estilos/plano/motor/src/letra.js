// letra.js: la rotulación técnica del look, hecha a mano para este look: una letra de UN SOLO TRAZO, en mayúscula, como
// la de plantilla de un delineante. Cada letra son líneas, así que se escribe con la misma pluma que el dibujo (de
// izquierda a derecha, con el plumín encendido en la punta) y del mismo grosor que una línea de detalle.
// No usa ningún archivo de letra (no hay licencia que cuidar). Lo que no está en la tabla sale en JetBrains Mono.
// No importa nada: lo usan la escena (en Chrome) y los subtítulos (en Node).
//
//   rotulo(g, texto, x, y, o)   escribe; devuelve { w, h, lineas }
//   medida(texto, tam, o)       lo que mide sin escribirlo
//
// Cada letra está en una rejilla de 6 de alto (0 arriba, 6 la línea de base). Un trazo son puntos «x,y»; «aCX,CY,RX,RY,A0,A1»
// es un arco (grados: 0 a la derecha, 90 abajo); un trazo que empieza por «~» se suaviza; «|» separa trazos.
const G = {
  A: '0,6 2,0 4,6|0.7,4 3.3,4',
  B: '0,3 2.6,3 a2.6,4.5,1.4,1.5,-90,90 0,6 0,0 2.4,0 a2.4,1.5,1.3,1.5,-90,90',
  C: 'a2.1,3,2,3,-38,-322',
  D: '0,0 0,6 1.6,6 a1.6,3,2.4,3,90,-90 0,0',
  E: '3.8,0 0,0 0,6 3.8,6|0,3 2.9,3',
  F: '3.8,0 0,0 0,6|0,3 2.9,3',
  G: 'a2.1,3,2,3,-38,-340 4.1,3.4 2.5,3.4',
  H: '0,0 0,6|4,0 4,6|0,3 4,3',
  I: '0,0 0,6',
  J: '3.6,0 3.6,4.3 a1.9,4.3,1.7,1.7,0,180',
  K: '0,0 0,6|3.9,0 0,3.7|1.2,2.6 4,6',
  L: '0,0 0,6 3.6,6',
  M: '0,6 0,0 2.3,4.2 4.6,0 4.6,6',
  N: '0,6 0,0 4,6 4,0',
  O: 'a2.15,3,2.15,3,-90,270',
  P: '0,6 0,0 2.4,0 a2.4,1.6,1.6,1.6,-90,90 0,3.2',
  Q: 'a2.15,3,2.15,3,-90,270|2.7,4.4 4.5,6.4',
  R: '0,6 0,0 2.4,0 a2.4,1.6,1.6,1.6,-90,90 0,3.2|2.1,3.2 4,6',
  S: '~3.9,0.9 3.2,0.15 2,0 0.8,0.15 0.15,0.9 0.25,2 1,2.65 2,2.95 3.1,3.3 3.85,4 3.9,5.1 3.2,5.85 2,6 0.75,5.85 0,5.1',
  T: '0,0 4.2,0|2.1,0 2.1,6',
  U: '0,0 0,4 a2,4,2,2,180,0 4,0',
  V: '0,0 2.1,6 4.2,0',
  W: '0,0 1.3,6 2.6,1.6 3.9,6 5.2,0',
  X: '0,0 4,6|4,0 0,6',
  Y: '0,0 2.1,3.1 4.2,0|2.1,3.1 2.1,6',
  Z: '0.1,0 4,0 0,6 4,6',
  0: 'a2,3,2,3,-90,270',
  1: '0.4,1.2 1.8,0 1.8,6',
  2: '~0.15,1.4 0.85,0.3 2,0 3.15,0.3 3.85,1.3 3.6,2.6 2.3,3.9|2.3,3.9 0,6 4,6',
  3: '~0.2,0.8 1.2,0.05 2.4,0 3.4,0.45 3.65,1.5 3,2.5 1.5,2.85|~1.5,2.85 3.05,3.1 3.95,4 3.85,5.2 2.9,5.9 1.7,6 0.6,5.75 0,5',
  4: '3,6 3,0 0,4.2 4.2,4.2',
  5: '3.8,0 0.5,0 0.2,2.8|~0.2,2.8 1.4,2.3 2.6,2.3 3.6,2.9 4,4.1 3.6,5.3 2.6,6 1.3,6 0.15,5.35',
  6: '~3.6,0.55 2.6,0 1.5,0.1 0.6,1 0.1,2.6 0,4 0.4,5.3 1.4,6 2.6,6 3.6,5.3 3.95,4.2 3.6,3.1 2.6,2.5 1.4,2.6 0.4,3.3 0.05,4',
  7: '0,0 4,0 1.3,6',
  8: 'a2,1.45,1.65,1.45,90,450|a2,4.45,1.95,1.55,-90,270',
  9: '~0.4,5.45 1.4,6 2.5,5.9 3.4,5 3.9,3.4 4,2 3.6,0.7 2.6,0 1.4,0 0.4,0.7 0.05,1.8 0.4,2.9 1.4,3.5 2.6,3.4 3.6,2.7 3.95,2',
  '.': '0.15,5.85 0.15,6',
  ',': '0.35,5.6 0.35,6 0,6.9',
  ':': '0.15,1.9 0.15,2.05|0.15,5.85 0.15,6',
  ';': '0.35,1.9 0.35,2.05|0.35,5.6 0.35,6 0,6.9',
  '-': '0,3.3 2.4,3.3',
  '_': '0,6.7 4,6.7',
  '/': '0,6.2 3,-0.2',
  '%': '0,6 4,0|a0.9,1,0.85,1,0,360|a3.1,5,0.85,1,0,360',
  '+': '0,3.2 3.2,3.2|1.6,1.6 1.6,4.8',
  '=': '0,2.4 3.2,2.4|0,4 3.2,4',
  '×': '0.3,1.9 2.9,4.5|2.9,1.9 0.3,4.5',
  '<': '3,1.6 0,3.2 3,4.8',
  '>': '0,1.6 3,3.2 0,4.8',
  '?': '~0.1,1.3 0.8,0.25 2,0 3.15,0.3 3.7,1.25 3.4,2.3 2,3.2 2,4.4|2,5.85 2,6',
  '¿': '1.9,0 1.9,0.15|~1.9,1.6 1.9,2.8 0.5,3.7 0.2,4.75 0.75,5.7 1.9,6 3.1,5.75 3.8,4.7',
  '!': '0.2,0 0.2,4.3|0.2,5.85 0.2,6',
  '¡': '0.2,0 0.2,0.15|0.2,1.7 0.2,6',
  '(': '~1.5,-0.4 0.45,1.4 0,3 0.45,4.6 1.5,6.4',
  ')': '~0,-0.4 1.05,1.4 1.5,3 1.05,4.6 0,6.4',
  '[': '1.4,-0.4 0,-0.4 0,6.4 1.4,6.4',
  ']': '0,-0.4 1.4,-0.4 1.4,6.4 0,6.4',
  '«': '1.6,1.9 0.1,3.2 1.6,4.5|3.1,1.9 1.6,3.2 3.1,4.5',
  '»': '0,1.9 1.5,3.2 0,4.5|1.5,1.9 3,3.2 1.5,4.5',
  '"': '0.15,0 0.15,1.5|1.25,0 1.25,1.5',
  "'": '0.15,0 0.15,1.5',
  '’': '0.4,0 0.4,0.8 0,1.6',
  '€': 'a2.5,3,2.1,3,-40,-320|0,2.4 2.9,2.4|0,3.7 2.6,3.7',
  '$': '~3.7,1.1 3,0.55 2,0.45 1,0.55 0.3,1.2 0.4,2.2 1.2,2.8 2,3 2.9,3.2 3.65,3.9 3.7,4.85 3,5.5 2,5.6 0.9,5.5 0.2,4.9|2,-0.3 2,6.3',
  '#': '1.2,0.4 0.6,5.6|3.2,0.4 2.6,5.6|0,1.9 3.9,1.9|-0.2,4.1 3.6,4.1',
  'º': 'a0.8,1,0.75,0.95,-90,270|0,2.6 1.6,2.6',
  'ª': 'a0.8,1,0.75,0.95,-90,270|0,2.6 1.6,2.6',
  '·': '0.15,3.1 0.15,3.25',
  '*': '1.5,0.6 1.5,3.4|0.2,1.3 2.8,2.7|2.8,1.3 0.2,2.7',
  '&': '~4,6 1.2,2.6 0.9,1.3 1.5,0.2 2.5,0.2 3,1.2 2.5,2.3 0.7,3.6 0.2,4.7 0.8,5.8 2,6 3.2,5.5 4,4.2',
  '@': 'a2.6,3.2,1,1.3,0,360|3.6,2.2 3.6,4.1 4.3,4.6 5,3.9 a2.6,3.2,2.5,2.9,0,-300',
  '°': 'a0.8,1,0.75,0.95,-90,270',
  '²': '~0.05,0.6 0.4,0.1 1,0 1.6,0.2 1.75,0.75 1.2,1.4 0,2.4 1.9,2.4',
  '³': '~0.05,0.4 0.6,0 1.3,0.05 1.7,0.5 1.3,1.05 0.6,1.15|~0.6,1.15 1.4,1.3 1.85,1.8 1.6,2.3 0.9,2.45 0,2.1',
  '½': '0.1,0.6 0.8,0 0.8,2.6|3.8,-0.2 0.6,6.2|~2.6,4 3,3.5 3.6,3.4 4.2,3.6 4.3,4.1 3.8,4.8 2.6,6 4.5,6',
  // símbolos de plano: diámetro, más o menos, casi igual, flechas, nivel de agua, visto bueno
  'Ø': 'a2.15,3,2.15,3,-90,270|-0.3,6.5 4.6,-0.5',
  '±': '0,2.4 3.2,2.4|1.6,0.8 1.6,4|0,5.6 3.2,5.6',
  '≈': '~0,2.6 0.8,2.1 1.6,2.6 2.4,3.1 3.2,2.6|~0,4.3 0.8,3.8 1.6,4.3 2.4,4.8 3.2,4.3',
  '≤': '3,0.9 0,2.6 3,4.3|0,5.6 3,5.6',
  '≥': '0,0.9 3,2.6 0,4.3|0,5.6 3,5.6',
  '→': '0,3.2 4.2,3.2|3,2 4.2,3.2 3,4.4',
  '←': '4.2,3.2 0,3.2|1.2,2 0,3.2 1.2,4.4',
  '↑': '1.4,6 1.4,0.4|0.2,1.6 1.4,0.4 2.6,1.6',
  '↓': '1.4,0 1.4,5.6|0.2,4.4 1.4,5.6 2.6,4.4',
  '▽': '0,0.6 4.2,0.6 2.1,4.2 0,0.6|0.6,5.2 3.6,5.2|1.3,6.2 2.9,6.2',
  '✓': '0,3.6 1.4,5.6 4,0.4',
  // griego para ángulos, magnitudes y fórmulas: minúscula (no se pasa a mayúscula) y alguna mayúscula
  'α': '~3.6,2 3.1,3.6 2.5,5 1.7,5.9 0.8,5.9 0.1,5 0.1,3.6 0.7,2.4 1.6,2 2.4,2.6 2.9,4 3.2,5.3 3.7,6',
  'β': '~0,7.4 0,1.6 0.4,0.4 1.3,0 2.3,0.2 2.8,1 2.6,2 1.6,2.7 0.9,2.8|~0.9,2.8 2.1,3 3,3.8 3.1,4.9 2.6,5.7 1.6,6 0.6,5.7 0,5.1',
  'γ': '~0,2.2 0.7,2 1.3,2.9 1.9,4.8 2.1,7|~3.4,2 2.8,3.8 2,5.6',
  'δ': '~2.9,0.3 2,0 1,0.2 0.8,0.9 1.5,1.7 2.7,2.6 3.2,3.8 3,5.1 2.1,5.9 1,5.8 0.2,5 0.1,3.8 0.6,2.8 1.5,2.2',
  'ε': '~3,2.4 2.2,2 1,2.1 0.4,2.8 0.9,3.7 2,3.9|~2,3.9 0.7,4.1 0.1,4.9 0.6,5.8 1.7,6 3,5.6',
  'θ': 'a1.6,3,1.6,3,-90,270|0,3 3.2,3',
  'λ': '0.3,0 3.4,6|1.9,2.9 0,6',
  'μ': '0.2,2 0.2,7.4|0.2,4.6 a1.5,4.6,1.3,1.4,180,0|2.8,2 2.8,5.4 3.4,6',
  'π': '0,2 3.8,2|1.1,2 0.9,6|2.8,2 2.9,5.5 3.4,6',
  'ρ': '0.3,7.4 0.3,3.9|a1.6,3.9,1.3,1.9,180,540',
  'σ': 'a1.5,4.1,1.5,1.9,0,360|1.5,2.2 3.8,2.2',
  'τ': '0,2 3.4,2|1.7,2 1.7,5.4 2.3,6',
  'φ': 'a1.8,4,1.7,1.9,0,360|1.8,0.6 1.8,7.4',
  'ω': '~0.5,2 0,3.8 0.4,5.5 1.2,6 1.9,5.4 2.1,4.2|~2.1,4.2 2.3,5.4 3,6 3.8,5.5 4.2,3.8 3.7,2',
  'Δ': '0,6 2.2,0 4.4,6 0,6',
  'Σ': '3.8,0 0,0 2,3 0,6 3.8,6',
  'Ω': '~0.2,6 1.4,6 1.4,5.2 0.4,3.8 0.2,2.2 0.9,0.6 2.2,0 3.5,0.6 4.2,2.2 4,3.8 3,5.2 3,6 4.2,6',
};
// las tildes y la diéresis se ponen encima de la letra base
const MARCAS = { agudo: (c) => `${c - 0.5},-0.45 ${c + 0.6},-1.6`, grave: (c) => `${c - 0.6},-1.6 ${c + 0.5},-0.45`, dieresis: (c) => `${c - 0.9},-1.1 ${c - 0.9},-0.95|${c + 0.9},-1.1 ${c + 0.9},-0.95`, virgulilla: (c) => `~${c - 1.6},-0.75 ${c - 0.9},-1.35 ${c},-1 ${c + 0.9},-0.7 ${c + 1.6},-1.35`, circunflejo: (c) => `${c - 1},-0.5 ${c},-1.5 ${c + 1},-0.5` };
const COMPUESTAS = { Á: ['A', 'agudo'], É: ['E', 'agudo'], Í: ['I', 'agudo'], Ó: ['O', 'agudo'], Ú: ['U', 'agudo'], À: ['A', 'grave'], È: ['E', 'grave'], Ò: ['O', 'grave'], Ü: ['U', 'dieresis'], Ï: ['I', 'dieresis'], Ñ: ['N', 'virgulilla'], Ç: ['C', null], Â: ['A', 'circunflejo'], Ê: ['E', 'circunflejo'], Ô: ['O', 'circunflejo'] };
const ESPACIO = 3.3, TRACK = 1.25;

function arco(cx, cy, rx, ry, a0, a1) {
  const n = Math.max(8, Math.round(Math.abs(a1 - a0) / 9)), pts = [];
  for (let i = 0; i <= n; i++) { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); }
  return pts;
}
function suaviza(p) {
  if (p.length < 3) return p;
  const out = [], q = (i) => p[Math.max(0, Math.min(p.length - 1, i))];
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)];
    for (let k = 0; k < 6; k++) {
      const s = k / 6, s2 = s * s, s3 = s2 * s, f = (j) => 0.5 * (2 * b[j] + (-a[j] + c[j]) * s + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * s2 + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * s3);
      out.push([f(0), f(1)]);
    }
  }
  out.push(p[p.length - 1]);
  return out;
}
function lee(def) {
  return def.split('|').map((tr) => {
    const liso = tr.startsWith('~'), toks = (liso ? tr.slice(1) : tr).trim().split(/\s+/), pts = [];
    for (const tk of toks) { if (tk[0] === 'a') pts.push(...arco(...tk.slice(1).split(',').map(Number))); else pts.push(tk.split(',').map(Number)); }
    return liso ? suaviza(pts) : pts;
  });
}
const cache = new Map();
/** Los trazos de una letra en la rejilla, y su ancho: { trazos: [[[x, y]...]...], w } o null si no está. */
export function glifo(ch) {
  if (cache.has(ch)) return cache.get(ch);
  let r = null;
  if (ch === ' ') r = { trazos: [], w: ESPACIO - TRACK };
  else if (G[ch]) r = { trazos: lee(G[ch]) };
  else if (COMPUESTAS[ch]) {
    const [base, m] = COMPUESTAS[ch], b = glifo(base);
    if (b) {
      const c = b.w / 2;
      r = { trazos: [...b.trazos, ...(m ? lee(MARCAS[m](c)) : ch === 'Ç' ? lee(`${c},6 ${c + 0.3},6.8 ${c - 0.6},7.3`) : [])], w: b.w };
    }
  }
  if (r && r.w == null) { let mx = 0, mn = 0; for (const t of r.trazos) for (const [x] of t) { mx = Math.max(mx, x); mn = Math.min(mn, x); } r.w = Math.max(0.3, mx - Math.min(0, mn)); }
  cache.set(ch, r);
  return r;
}
const largoDe = (pts) => { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; };
// todo se rotula en mayúscula menos el griego (α, θ, π... se escriben tal cual: «α» no se puede volver «Α»)
const mayus = (s) => String(s).replace(/[^\u0370-\u03FF]+/g, (m) => m.toLocaleUpperCase('es'));

/** Lo que mide un texto en px: { w, h, lineas }. o: { tam (alto de la mayúscula, px), max (ancho para partir en
 *  líneas), interlinea (1.75), espacio (separación entre letras, en unidades de la rejilla: 1,25) } */
export function medida(str, tam = 48, o = {}) {
  const u = tam / 6, track = o.espacio ?? TRACK;
  const anchoDe = (s) => { let w = 0; for (const ch of s) { const gl = glifo(ch); w += (gl ? gl.w : 3.2) + track; } return Math.max(0, w - track) * u; };
  const palabras = mayus(str).split(/\s+/).filter(Boolean), lineas = [];
  if (o.max) { let cur = ''; for (const p of palabras) { const prueba = cur ? cur + ' ' + p : p; if (cur && anchoDe(prueba) > o.max) { lineas.push(cur); cur = p; } else cur = prueba; } if (cur) lineas.push(cur); }
  else lineas.push(palabras.join(' '));
  const il = tam * (o.interlinea ?? 1.75);
  return { w: Math.max(0, ...lineas.map(anchoDe)), h: tam + (lineas.length - 1) * il, lineas, anchoDe, il };
}

/** Escribe un rótulo técnico. (x, y) es el centro vertical de la primera línea.
 *  o: { tam (px de alto de la mayúscula; 48), color ('#E7F0F9'), peso (px; tam × 0,085), alinea ('left', 'center',
 *       'right'), u (0 a 1: lo escrito; se escribe letra a letra con la pluma), alfa, max (ancho para partir),
 *       interlinea, espacio, plumin (true), sangrado (0,11), inclina (0: recta; 0,18: cursiva técnica) }
 *  Dentro de la cámara, tam es en unidades de la hoja y crece con el zoom. Devuelve { w, h }. */
export function rotulo(g, str, x, y, o = {}) {
  const tam = o.tam ?? 48, m = medida(str, tam, o), u = o.u ?? 1;
  if (u <= 0 || !str) return { w: m.w, h: m.h };
  const color = o.color || '#E7F0F9', esc = tam / 6, peso = o.peso ?? Math.max(1.4, tam * 0.085), track = o.espacio ?? TRACK, incl = o.inclina ?? 0;
  // los trazos en px, en orden de escritura
  const trazos = [];
  m.lineas.forEach((linea, j) => {
    const w = m.anchoDe(linea), x0 = o.alinea === 'center' ? x - w / 2 : o.alinea === 'right' ? x - w : x, top = y - tam / 2 + j * m.il;
    let cx = x0;
    for (const ch of linea) {
      const gl = glifo(ch);
      if (!gl) { trazos.push({ texto: ch, x: cx, y: top + tam / 2, w: 3.2 * esc }); cx += (3.2 + track) * esc; continue; }
      for (const t of gl.trazos) trazos.push({ pts: t.map(([a, b]) => [cx + a * esc + (6 - b) * esc * incl, top + b * esc]) });
      cx += (gl.w + track) * esc;
    }
  });
  const largos = trazos.map((t) => (t.pts ? Math.max(largoDe(t.pts), esc * 0.3) : esc * 3)), total = largos.reduce((a, b) => a + b, 0);
  let falta = total * Math.min(1, u), punta = null;
  g.save(); g.globalAlpha *= o.alfa ?? 1;
  g.lineCap = 'round'; g.lineJoin = 'round';
  const sang = o.sangrado ?? 0.11;
  for (let i = 0; i < trazos.length && falta > 0; i++) {
    const t = trazos[i], L = largos[i], parte = Math.min(1, falta / L);
    falta -= L;
    if (!t.pts) { if (parte >= 1) { g.fillStyle = color; g.font = `500 ${tam * 1.25}px "JetBrains Mono", monospace`; g.textBaseline = 'middle'; g.fillText(t.texto, t.x, t.y); } continue; }
    let pts = t.pts;
    if (parte < 1) { const corta = [pts[0]]; let a = 0; const objetivo = largoDe(pts) * parte; for (let k = 1; k < pts.length; k++) { const d = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); if (a + d >= objetivo) { const f = d ? (objetivo - a) / d : 0; corta.push([pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * f, pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * f]); break; } corta.push(pts[k]); a += d; } pts = corta; punta = pts[pts.length - 1]; }
    g.beginPath(); pts.forEach(([a, b], k) => (k ? g.lineTo(a, b) : g.moveTo(a, b)));
    if (pts.length === 1 || (pts.length === 2 && pts[0][0] === pts[1][0] && pts[0][1] === pts[1][1])) g.lineTo(pts[0][0] + 0.01, pts[0][1]);
    if (sang > 0) { g.strokeStyle = conAlfa(color, sang); g.lineWidth = peso * 3; g.stroke(); }
    g.strokeStyle = color; g.lineWidth = peso; g.stroke();
  }
  if (punta && o.plumin !== false) {
    const r = Math.max(5, peso * 2.4), l = g.createRadialGradient(punta[0], punta[1], 0, punta[0], punta[1], r * 2.6);
    l.addColorStop(0, conAlfa(color, 0.95)); l.addColorStop(0.3, conAlfa(color, 0.4)); l.addColorStop(1, conAlfa(color, 0));
    g.fillStyle = l; g.beginPath(); g.arc(punta[0], punta[1], r * 2.6, 0, Math.PI * 2); g.fill();
  }
  g.restore();
  return { w: m.w, h: m.h };
}
function conAlfa(c, a) {
  if (c.startsWith('#')) { const n = parseInt(c.slice(1), 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; }
  return c;
}
