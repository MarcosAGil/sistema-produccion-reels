// imprenta.js: el corazón del look riso. Nada se pinta: todo se IMPRIME. Un fotograma es una hoja de papel crema que
// pasa por tres planchas de tinta plana (turquesa, rosa fluorescente y amarillo). Una plancha solo dice cuánta tinta va
// en cada sitio (un tono de 0 a 1); su trama convierte ese tono en puntos a su propio ángulo, y las tintas se
// multiplican al montarse. No hay tinta negra ni tinta blanca: el oscuro son las tres tintas juntas y el blanco es el
// papel que se queda sin tinta (un «calado»).
//
// Adaptado de styles/riso/kit.js de «animate» (cth9191, licencia MIT: estilos/riso/LICENCIA-animate.txt). Los números
// (papel, tintas, ángulos, tramas, desregistro, faltas de tinta) son los suyos, medidos sobre una impresión de verdad.
//
// Cómo se imprime un plano (todo dentro de su dibuja; main.js ya ha puesto la cámara en E.g):
//   hoja()                               papel limpio en la hoja (hoja(caja): imprimir encima de lo que ya hay en caja)
//   capa(TRAMA.campo, { full: true })    una capa: tres planchas grises + una máscara; T = { s, x, y, rot } la mueve
//     relleno(camino, tonos) / trazo(P, tonos) / letras(texto, x, y, tam, tonos) / borde(P, clave) / ...
//   imprime()                            trama cada plancha, multiplica las tintas y pasa la capa a la hoja
//   finHoja()                            la hoja al lienzo
//   impreso(trama, o, fn) es capa + fn() + imprime() de una vez.
import { E, W, H, TAU, GRADO, azar, clamp, caja, remuestrea, tiembla, largo, trozo, dist } from './base.js';

export const LETRA = 'Nunito';          // la letra del look: redonda y muy gruesa (900), como la de la fuente
export const LETRA_CARTEL = 'Anton';    // la de los titulares de cartel, estrecha y alta
export const LETRA_MONO = 'JetBrains Mono'; // la letra pequeña de imprenta (marcas, «PASADA 1 DE 3», precios)

// ---------------------------------------------------------------------------------------------------------------
// EL PAPEL: crema cálido (241,5; 235,5; 226,5) con su textura: manchas suaves de pasta, fibras y motas (se ven en lo
// que queda sin tinta y entre los puntos de la trama). Se hace una vez.
// ---------------------------------------------------------------------------------------------------------------
export const PAPEL = [241.5, 235.5, 226.5];
let PAPEL_PIX = null;
function papelPixeles() {
  if (PAPEL_PIX) return PAPEL_PIX;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true }), R = azar('papel'), k = (W * H) / (1080 * 1080);
  g.fillStyle = `rgb(${PAPEL.map(Math.round).join(',')})`; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 70 * k; i++) {
    const x = R.r(0, W), y = R.r(0, H), r = R.r(60, 160), gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, R.f() < 0.5 ? 'rgba(252,248,240,0.05)' : 'rgba(200,188,170,0.06)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  g.lineCap = 'round';
  for (let i = 0; i < 700 * k; i++) {
    let x = R.r(0, W), y = R.r(0, H), a = R.r(0, TAU); const L = R.r(9, 24), dobla = R.n(0.35);
    g.strokeStyle = `rgba(160,150,135,${R.r(0.12, 0.3)})`; g.lineWidth = R.r(0.7, 1.2);
    g.beginPath(); g.moveTo(x, y);
    for (let j = 0; j < 6; j++) { a += dobla; x += Math.cos(a) * L / 6; y += Math.sin(a) * L / 6; g.lineTo(x, y); }
    g.stroke();
  }
  for (let i = 0; i < 1400 * k; i++) { g.fillStyle = `rgba(130,120,110,${R.r(0.1, 0.3)})`; g.fillRect(R.r(0, W), R.r(0, H), R.r(0.8, 1.6), R.r(0.8, 1.6)); }
  return (PAPEL_PIX = g.getImageData(0, 0, W, H).data);
}

// ---------------------------------------------------------------------------------------------------------------
// LAS TINTAS. Tres tintas planas; cualquier otro color es una sobreimpresión (se multiplican):
//   coral = rosa + amarillo, verde = turquesa + amarillo, azul tinta = turquesa + rosa, oscuro = las tres.
// ---------------------------------------------------------------------------------------------------------------
export const TINTAS = { turquesa: [54, 137, 171], rosa: [220, 68, 160], amarillo: [238, 222, 30] };
const NOMBRES = ['turquesa', 'rosa', 'amarillo'];
const ABSORBE = NOMBRES.map((n) => TINTAS[n].map((v, c) => 1 - v / PAPEL[c]));
// Los tonos con nombre. Un tono es { turquesa, rosa, amarillo } de 0 a 1; {} es papel (calado).
export const TONO = {
  oscuro: { turquesa: 1, rosa: 1, amarillo: 1 },   // el «negro» del riso: verde oliva muy oscuro, nunca #000
  coral: { rosa: 1, amarillo: 1 }, verde: { turquesa: 1, amarillo: 1 }, azul: { turquesa: 1, rosa: 1 },
  turquesa: { turquesa: 1 }, rosa: { rosa: 1 }, amarillo: { amarillo: 1 }, papel: {},
  naranja: { rosa: 0.55, amarillo: 1 }, melocoton: { rosa: 0.3, amarillo: 0.45 }, cielo: { turquesa: 0.45, rosa: 0.12 },
  lila: { turquesa: 0.35, rosa: 0.4 }, oliva: { turquesa: 0.55, rosa: 0.35, amarillo: 1 }, oxido: { turquesa: 0.3, rosa: 0.9, amarillo: 1 },
  piel: { rosa: 0.3, amarillo: 0.55 }, pielOscura: { turquesa: 0.22, rosa: 0.55, amarillo: 0.8 },
  gris: { turquesa: 0.28, rosa: 0.2, amarillo: 0.25 }, menta: { turquesa: 0.45, amarillo: 0.35 }, chicle: { rosa: 0.45 },
  limon: { amarillo: 0.7 }, marino: { turquesa: 0.95, rosa: 0.75, amarillo: 0.2 },
};
// un tono más oscuro (para la cara de sombra de un objeto o su borde): sube las tintas que ya tiene y añade algo de las otras
export const oscurece = (t, k = 0.35) => {
  const o = {}; for (const n of NOMBRES) { const v = t[n] || 0; o[n] = clamp(v > 0 ? v + k : k * 0.55); } return o;
};
// un tono más claro (la cara de luz): baja todas las tintas
export const aclara = (t, k = 0.45) => { const o = {}; for (const n of NOMBRES) if (t[n]) o[n] = clamp(t[n] * (1 - k)); return o; };
// el color impreso de unos tonos (lo que promedian los puntos), [r, g, b]
export function tinta(t) {
  const out = PAPEL.slice();
  NOMBRES.forEach((n, k) => { const v = typeof t[n] === 'number' ? t[n] : 0; for (let c = 0; c < 3; c++) out[c] *= 1 - v * ABSORBE[k][c]; });
  return out;
}
const TONOS_DE = new Map();
const leeRGB = (c) => (Array.isArray(c) ? c : c[0] === '#' ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : (c.match(/[\d.]+/g) || []).slice(0, 3).map(Number));
// cualquier color CSS -> los tonos más cercanos que las tres tintas pueden imprimir (rejilla de 20 niveles)
export function tonosDe(c) {
  const k = String(c); if (TONOS_DE.has(k)) return TONOS_DE.get(k);
  const q = leeRGB(c); let mejor = null, bd = 1e18;
  for (let a = 0; a <= 20; a++) for (let b = 0; b <= 20; b++) for (let y = 0; y <= 20; y++) {
    const t = { turquesa: a / 20, rosa: b / 20, amarillo: y / 20 }, rgb = tinta(t);
    const d = (rgb[0] - q[0]) ** 2 + (rgb[1] - q[1]) ** 2 + (rgb[2] - q[2]) ** 2;
    if (d < bd) { bd = d; mejor = t; }
  }
  TONOS_DE.set(k, mejor); return mejor;
}
export const hex = (rgb) => '#' + rgb.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');

// ---------------------------------------------------------------------------------------------------------------
// LAS TRAMAS. Cada plancha se trama a su ángulo (turquesa 15°, rosa 75°, amarillo 45°): al montarse hacen muaré, como
// en una impresión de verdad. 20 niveles de tono: hasta el 50 %, un punto de radio celda·√(tono/π); por encima, la
// tinta llena con agujeros de papel en las esquinas. Tono 1 es tinta llena (sin puntos): así letras y líneas salen
// nítidas. La trama es del dibujo y escala con él: fina 7 px (etiquetas, cosas pequeñas), mundo 10,8 px (un plano
// entero), campo 14 px (el fondo lejano, el cielo, una pared). Una capa, una trama.
// ---------------------------------------------------------------------------------------------------------------
const ANGULO = { turquesa: 15, rosa: 75, amarillo: 45 };
const NIVELES = 20;
const RADIO = Array.from({ length: NIVELES + 1 }, (_, l) => (l * 2 <= NIVELES ? Math.sqrt(l / NIVELES / Math.PI) : Math.sqrt((1 - l / NIVELES) / Math.PI)));
export const TRAMA = { fina: 7, mundo: 10.8, campo: 14, gorda: 26 };

// ---------------------------------------------------------------------------------------------------------------
// LAS PLANCHAS. Una capa = tres planchas grises + una máscara. Los rellenos calan (todas las planchas a su tono, las
// que no se nombran a papel); las líneas se sobreimprimen (solo suben las planchas que nombran). Cada plancha va un
// poco fuera de registro (rosa +4,-3; amarillo -3,+4 respecto al turquesa) con ±0,3 px que cambia a cada paso: flecos
// de color en los bordes. Desgaste: el 0,6 % de los píxeles pierde una plancha (motitas de color en los oscuros).
// ---------------------------------------------------------------------------------------------------------------
export const REGISTRO = { turquesa: [0, 0], rosa: [4, -3], amarillo: [-3, 4] };
const PL = {};
let CAPA = null, SALIDA = null, CAJA_HOJA = null;
const gris = (v) => { const u = Math.round(clamp(v) * 255); return `rgb(${u},${u},${u})`; };
function planchas() {
  if (PL.mascara) return PL;
  for (const n of [...NOMBRES, 'mascara']) { const c = document.createElement('canvas'); c.width = W; c.height = H; PL[n] = { c, g: c.getContext('2d', { willReadFrequently: true }) }; }
  return PL;
}
const enCaja = (b) => {
  if (!Array.isArray(b)) b = [b.x0, b.y0, b.x1, b.y1];
  return [Math.max(0, Math.floor(b[0])), Math.max(0, Math.floor(b[1])), Math.min(W, Math.ceil(b[2])), Math.min(H, Math.ceil(b[3]))];
};
// una hoja: papel limpio, o (con caja [x0, y0, x1, y1] en píxeles de pantalla) lo que ya enseña el lienzo dentro de esa
// caja, para imprimir encima (rótulos, la lupa, el borde de una transición)
export function hoja(cj) {
  const g = E.g;
  if (!SALIDA) SALIDA = new ImageData(W, H);
  if (!cj) { SALIDA.data.set(papelPixeles()); CAJA_HOJA = null; return; }
  const b = enCaja(cj); CAJA_HOJA = b; if (b[2] <= b[0] || b[3] <= b[1]) return;
  const m = g.getTransform(); g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const src = g.getImageData(b[0], b[1], b[2] - b[0], b[3] - b[1]).data, w4 = (b[2] - b[0]) * 4;
  for (let y = b[1]; y < b[3]; y++) SALIDA.data.set(src.subarray((y - b[1]) * w4, (y - b[1] + 1) * w4), (y * W + b[0]) * 4);
  g.restore(); g.setTransform(m);
}
export function finHoja() {
  const g = E.g, m = g.getTransform(); g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  if (!CAJA_HOJA) g.putImageData(SALIDA, 0, 0);
  else { const b = CAJA_HOJA; if (b[2] > b[0] && b[3] > b[1]) g.putImageData(SALIDA, 0, 0, b[0], b[1], b[2] - b[0], b[3] - b[1]); }
  g.restore(); g.setTransform(m); CAJA_HOJA = null;
}
// una capa. trama en px del dibujo. o.T = { s, x, y, rot } (del dibujo al mundo), compuesta con la cámara del lienzo;
// o.box = [x0, y0, x1, y1] en coordenadas del dibujo (por defecto, todo el fotograma); o.full = la máscara es toda la
// caja (un fondo); o.auto = la máscara es «donde haya tinta» (capas de solo líneas); o.shapes = cada relleno, línea y
// letra se añade a la máscara (cosas impresas encima de cualquier cosa); o.sobre = SOBREIMPRESIÓN de verdad: la capa no
// cala, su tinta se multiplica sobre lo que ya está impreso en la hoja (un cristal, un agua, una sombra de color, un velo
// que deja ver todo lo de detrás aunque esté en otra capa). En una capa sobre, lo calado (papel) no hace nada.
export function capa(trama = TRAMA.mundo, o = {}) {
  const P = planchas(), J = azar('reg', E.B % 3), m = E.g.getTransform(), T0 = o.T || { s: 1, x: 0, y: 0 };
  const T = { s: m.a * (T0.s ?? 1), x: m.e + m.a * (T0.x ?? 0), y: m.f + m.a * (T0.y ?? 0) };
  const cr = Math.cos(T0.rot || 0), sr = Math.sin(T0.rot || 0), dv = (x, y) => [T.x + T.s * (x * cr - y * sr), T.y + T.s * (x * sr + y * cr)];
  let b = [0, 0, W, H];
  if (o.box) { const bb = caja([dv(o.box[0], o.box[1]), dv(o.box[2], o.box[1]), dv(o.box[2], o.box[3]), dv(o.box[0], o.box[3])], 8); b = [bb.x0, bb.y0, bb.x1, bb.y1]; }
  b = enCaja(b);
  if (CAJA_HOJA) b = [Math.max(b[0], CAJA_HOJA[0]), Math.max(b[1], CAJA_HOJA[1]), Math.min(b[2], CAJA_HOJA[2]), Math.min(b[3], CAJA_HOJA[3])];
  for (const n of [...NOMBRES, 'mascara']) {
    const g = P[n].g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    g.fillStyle = '#000'; g.fillRect(b[0], b[1], Math.max(0, b[2] - b[0]), Math.max(0, b[3] - b[1]));
    const off = n === 'mascara' ? [0, 0] : [REGISTRO[n][0] + J.n(0.3), REGISTRO[n][1] + J.n(0.3)];
    const ca = cr * T.s, sa = sr * T.s;
    g.setTransform(ca, sa, -sa, ca, T.x + off[0], T.y + off[1]);
  }
  CAPA = { T, trama, box: b, auto: !!o.auto || !!o.sobre, sobre: !!o.sobre, shapes: !!o.shapes, clips: 0 };
  if (o.full) mascara((g) => g.rect(-1e5, -1e5, 2e5, 2e5));
  return CAPA;
}
const pinta = (tono, g) => (typeof tono === 'function' ? tono(g) : gris(tono));
// relleno(camino, tonos): cala (las planchas que no nombra van a papel). o.over: solo sube las planchas que nombra (un
// brillo, un velo); o.mask: añade la forma a la máscara; o.rule: 'evenodd' para formas con agujero; o.hueco: NO entra en
// la máscara aunque la capa sea shapes (el interior de un cristal: deja ver lo de las capas de debajo, y su velo solo
// tiñe lo que esta misma capa dibuje dentro)
export function relleno(camino, tonos = {}, o = {}) {
  for (const n of NOMBRES) {
    if (o.over && tonos[n] == null) continue;
    const g = PL[n].g;
    g.globalCompositeOperation = o.over ? 'lighten' : 'source-over';
    g.fillStyle = pinta(tonos[n] ?? 0, g); g.beginPath(); camino(g); g.fill(o.rule || 'nonzero');
    g.globalCompositeOperation = 'source-over';
  }
  if ((o.mask || CAPA.shapes) && !o.hueco) mascara(camino, o.rule);
}
function mascara(camino, rule) { const g = PL.mascara.g; g.fillStyle = '#fff'; g.beginPath(); camino(g); g.fill(rule || 'nonzero'); }
// recorta todas las planchas (y la máscara) a un camino hasta suelta(); se pueden anidar
export function recorta(camino) { for (const n of [...NOMBRES, 'mascara']) { const g = PL[n].g; g.save(); g.beginPath(); camino(g); g.clip(); } CAPA.clips++; }
export function suelta() { if (!CAPA.clips) return; for (const n of [...NOMBRES, 'mascara']) PL[n].g.restore(); CAPA.clips--; }
// girado(x, y, ang, fn, { sx, sy }): todo lo que fn dibuja sale girado ang radianes (y estirado sx, sy) alrededor de
// (x, y). Para lo que se tuerce, cae, vuelca, rebota o engorda (aplasta y estira). La trama no gira: sigue siendo la de
// la hoja, como en una impresión de verdad. Se puede anidar y usar recorta() dentro.
export function girado(x, y, ang, fn, o = {}) {
  const sx = o.sx ?? o.s ?? 1, sy = o.sy ?? o.s ?? 1, gs = [...NOMBRES, 'mascara'].map((n) => PL[n].g), clips = CAPA.clips;
  for (const g of gs) { g.save(); g.translate(x, y); g.rotate(ang || 0); g.scale(sx, sy); g.translate(-x, -y); }
  try { fn(); } finally { while (CAPA.clips > clips) suelta(); for (const g of gs) g.restore(); }
}
// estira(x, y, sx, sy, fn): aplasta y estira alrededor de (x, y) (el punto que no se mueve, normalmente la base)
export const estira = (x, y, sx, sy, fn) => girado(x, y, 0, fn, { sx, sy });
// funde(tono, k0, k1, geom): un tono que va perdiendo tinta (de k0 a k1 veces su valor) a lo largo de un degradado.
// geom = ['lin', x0, y0, x1, y1] o ['rad', x, y, r0, r1]. Es lo que hace que los puntos crezcan y mengüen en un fondo.
export function funde(tono, k0, k1, geom) {
  const t = {};
  for (const n of NOMBRES) {
    const v = tono[n] || 0; if (!v) continue;
    const par = [[0, Math.min(1, v * k0)], [1, Math.min(1, v * k1)]];
    t[n] = geom[0] === 'rad' ? rad(geom[1], geom[2], geom[3], geom[4], par) : lin(geom[1], geom[2], geom[3], geom[4], par);
  }
  return t;
}
// degradados de tono, en coordenadas del dibujo: paradas [[pos, tono], ...]. La trama los convierte en puntos que crecen.
export const lin = (x0, y0, x1, y1, paradas) => (g) => { const gr = g.createLinearGradient(x0, y0, x1, y1); for (const [p, v] of paradas) gr.addColorStop(p, gris(v)); return gr; };
export const rad = (x, y, r0, r1, paradas) => (g) => { const gr = g.createRadialGradient(x, y, r0, x, y, r1); for (const [p, v] of paradas) gr.addColorStop(p, gris(v)); return gr; };
// caminos (cada uno devuelve g => camino)
export const circ = (x, y, r) => (g) => g.arc(x, y, Math.max(0, r), 0, TAU);
export const elip = (x, y, rx, ry, rot = 0) => (g) => g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU);
export const poli = (P) => (g) => { g.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) g.lineTo(P[i][0], P[i][1]); g.closePath(); };
export const curvo = (P) => (g) => {
  const n = P.length; g.moveTo((P[n - 1][0] + P[0][0]) / 2, (P[n - 1][1] + P[0][1]) / 2);
  for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n]; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
  g.closePath();
};
export const rect = (x, y, w, h) => (g) => g.rect(x, y, w, h);
export const rred = (x, y, w, h, r) => (g) => { r = Math.min(r, w / 2, h / 2); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
// un contorno cortado a mano: P temblado a cada paso del dibujo y suavizado. Casi todo relleno del look va así.
export const aMano = (P, clave, amt = 1.4, paso = 6) => curvo(tiembla(P, true, amt, clave, paso));
export const cajaPts = (x, y, w, h) => remuestrea([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], true, 24);
export const anilloPts = (cx, cy, r, n = 0) => { const k = n || Math.max(24, Math.round(r / 5)); return Array.from({ length: k }, (_, i) => [cx + Math.cos((i / k) * TAU) * r, cy + Math.sin((i / k) * TAU) * r]); };

// ---------------------------------------------------------------------------------------------------------------
// EL DESGASTE Y LA PASADA DE IMPRESIÓN
// ---------------------------------------------------------------------------------------------------------------
const FALTAS = [];
function faltas(V) {
  if (FALTAS[V]) return FALTAS[V];
  const a = new Uint8Array(W * H), R = azar('drop', V), n = Math.round(W * H * 0.006);
  for (let i = 0; i < n; i++) {
    const x = R.i(0, W - 3), y = R.i(0, H - 3), bit = 1 << R.i(0, 2), s = R.f() < 0.25 ? 2 : 1;
    for (let dy = 0; dy < s; dy++) for (let dx = 0; dx < s; dx++) a[(y + dy) * W + x + dx] |= bit;
  }
  return (FALTAS[V] = a);
}
const NIVEL = Uint8Array.from({ length: 256 }, (_, v) => Math.round((v * NIVELES) / 255));
// imprime la capa en la hoja: trama cada plancha, multiplica las tintas y mezcla por la máscara
export function imprime() {
  while (CAPA.clips) suelta();
  const { T, trama, box: [x0, y0, x1, y1], auto, sobre } = CAPA, w = x1 - x0, h = y1 - y0;
  if (w <= 0 || h <= 0) return;
  const p0 = PL.turquesa.g.getImageData(x0, y0, w, h).data, p1 = PL.rosa.g.getImageData(x0, y0, w, h).data, p2 = PL.amarillo.g.getImageData(x0, y0, w, h).data;
  const m = auto ? null : PL.mascara.g.getImageData(x0, y0, w, h).data;
  const pp = papelPixeles(), out = SALIDA.data, falta = faltas(E.B % 3), p = trama * T.s;
  const c0 = Math.cos(ANGULO.turquesa * GRADO) / p, s0 = Math.sin(ANGULO.turquesa * GRADO) / p;
  const c1 = Math.cos(ANGULO.rosa * GRADO) / p, s1 = Math.sin(ANGULO.rosa * GRADO) / p;
  const c2 = Math.cos(ANGULO.amarillo * GRADO) / p, s2 = Math.sin(ANGULO.amarillo * GRADO) / p;
  const [a00, a01, a02] = ABSORBE[0], [a10, a11, a12] = ABSORBE[1], [a20, a21, a22] = ABSORBE[2];
  const LV = NIVEL, DR = RADIO;
  const cub = (l, u, v) => {
    if (l >= NIVELES) return 1;
    const fu = u - Math.floor(u) - 0.5, fv = v - Math.floor(v) - 0.5;
    let c;
    if (l * 2 <= NIVELES) c = (DR[l] - Math.sqrt(fu * fu + fv * fv)) * p + 0.5;
    else { const gu = 0.5 - Math.abs(fu), gv = 0.5 - Math.abs(fv); c = (Math.sqrt(gu * gu + gv * gv) - DR[l]) * p + 0.5; }
    return c < 0 ? 0 : c > 1 ? 1 : c;
  };
  for (let y = 0; y < h; y++) {
    const Y = y0 + y, dy = Y - T.y, dx0 = x0 - T.x, fila = Y * W;
    let u0 = dx0 * c0 + dy * s0, v0 = dy * c0 - dx0 * s0, u1 = dx0 * c1 + dy * s1, v1 = dy * c1 - dx0 * s1, u2 = dx0 * c2 + dy * s2, v2 = dy * c2 - dx0 * s2;
    for (let x = 0, i4 = y * w * 4; x < w; x++, i4 += 4, u0 += c0, v0 -= s0, u1 += c1, v1 -= s1, u2 += c2, v2 -= s2) {
      const t0 = p0[i4], t1 = p1[i4], t2 = p2[i4];
      const mk = m ? m[i4] : (t0 | t1 | t2) > 6 ? 255 : 0;
      if (mk === 0) continue;
      const X = x0 + x, o = (fila + X) * 4, dr = falta[fila + X];
      let r = sobre ? out[o] : pp[o], gg = sobre ? out[o + 1] : pp[o + 1], b = sobre ? out[o + 2] : pp[o + 2];
      if (t0 >= 7 && !(dr & 1)) { const k = cub(LV[t0], u0, v0); r *= 1 - k * a00; gg *= 1 - k * a01; b *= 1 - k * a02; }
      if (t1 >= 7 && !(dr & 2)) { const k = cub(LV[t1], u1, v1); r *= 1 - k * a10; gg *= 1 - k * a11; b *= 1 - k * a12; }
      if (t2 >= 7 && !(dr & 4)) { const k = cub(LV[t2], u2, v2); r *= 1 - k * a20; gg *= 1 - k * a21; b *= 1 - k * a22; }
      if (mk === 255) { out[o] = r; out[o + 1] = gg; out[o + 2] = b; }
      else { const a = mk / 255; out[o] += (r - out[o]) * a; out[o + 1] += (gg - out[o + 1]) * a; out[o + 2] += (b - out[o + 2]) * a; }
    }
  }
}
export function impreso(trama, o, fn) { capa(trama, o); fn(); imprime(); }
// unas motitas de una sola tinta caladas en un oscuro grande (el desgaste que se ve)
export function motas(x0, y0, x1, y1, n, clave) {
  const R = azar('speck', clave);
  for (let i = 0; i < n; i++) relleno(circ(R.r(x0, x1), R.r(y0, y1), R.r(1, 2.4)), [{ rosa: 1 }, { amarillo: 1 }, { turquesa: 1 }][i % 3]);
}

// ---------------------------------------------------------------------------------------------------------------
// EL TRAZO: remuestrear, temblar (a cada paso), una cinta con presión (más gruesa y más fina) e impresa por las
// planchas. Las líneas se sobreimprimen salvo knock: true (las demás planchas se quedan en papel bajo la línea).
// rough 0,15 es un pincel; 0,45 a 0,55, el borde de pincel seco que lleva todo círculo impreso.
// ---------------------------------------------------------------------------------------------------------------
function cinta(P, o = {}) {
  const cerrado = !!o.closed, clave = o.key ?? 'rib';
  const Q = o.amt === 0 ? remuestrea(P, cerrado, o.step ?? 5) : tiembla(P, cerrado, o.amt ?? 1.4, clave, o.step ?? 5);
  const n = Q.length, total = largo(cerrado ? [...Q, Q[0]] : Q) || 1, R = azar('press', clave, E.B % 3);
  const f1 = R.r(0.02, 0.05), f2 = R.r(0.12, 0.3), p1 = R.r(0, TAU), p2 = R.r(0, TAU), rough = o.rough ?? 0.15, w = o.w ?? 4;
  const L = [], Rt = []; let s = 0;
  for (let i = 0; i < n; i++) {
    const a = Q[cerrado ? (i - 1 + n) % n : Math.max(0, i - 1)], c = Q[cerrado ? (i + 1) % n : Math.min(n - 1, i + 1)];
    let nx = a[1] - c[1], ny = c[0] - a[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    if (i) s += dist(Q[i - 1], Q[i]);
    const t = s / total, tp = o.taper ? Math.max(0, Math.min(1, t / o.taper, (1 - t) / o.taper)) ** 0.7 : 1;
    const hw = Math.max(0, (w / 2) * tp * (1 + rough * (0.6 * Math.sin(s * f1 + p1) + 0.4 * Math.sin(s * f2 + p2))));
    L.push([Q[i][0] + nx * hw, Q[i][1] + ny * hw]); Rt.push([Q[i][0] - nx * hw, Q[i][1] - ny * hw]);
  }
  return cerrado ? { fuera: L, dentro: Rt } : [...L, ...Rt.reverse()];
}
// trazo(P, tonos, { w, taper, rough, amt, knock, closed, frac, key }): frac < 1 la escribe poco a poco
export function trazo(P, tonos, o = {}) {
  if (o.frac != null && o.frac < 1) { if (o.frac <= 0) return; P = trozo(o.closed ? [...P, P[0]] : P, o.frac); o = { ...o, closed: false }; }
  if (P.length < 2) return;
  const rb = cinta(P, o), camino = o.closed ? (g) => { poli(rb.fuera)(g); poli(rb.dentro)(g); } : poli(rb);
  relleno(camino, tonos, { over: !o.knock, mask: o.mask, rule: o.closed ? 'evenodd' : 'nonzero' });
}
// el borde de pincel seco alrededor de cualquier contorno cerrado: una cinta rugosa más una pasada fina que no coincide
export function borde(P, clave, o = {}) {
  const tonos = o.tones || { turquesa: 1 }, w = o.w ?? 9;
  trazo(P, tonos, { closed: true, w, rough: o.rough ?? 0.55, amt: o.amt ?? 2.2, key: clave, mask: o.mask, knock: o.knock });
  if (o.double === false) return;
  const Q = remuestrea(P, true, 8), R = azar('rim2', clave, E.B % 3), n = Q.length, i0 = R.i(0, n - 1), tira = Math.floor(n * R.r(0.2, 0.4));
  const S = Array.from({ length: tira }, (_, i) => Q[(i0 + i) % n]).map(([x, y]) => [x + R.n(1) + 3, y + 3]);
  if (S.length > 2) trazo(S, tonos, { w: w * 0.35, taper: 0.3, amt: 1.2, key: clave + '2', mask: o.mask });
}
export const aro = (cx, cy, r, clave, o = {}) => borde(anilloPts(cx, cy, r), clave, o);

// ---------------------------------------------------------------------------------------------------------------
// LAS LETRAS también se imprimen: tinta llena (tono 1, sin trama), así el desregistro se ve como flecos.
// letras(texto, x, y, tam, tonos, { knock (true: calan lo de debajo), frac (se escriben de izquierda a derecha),
//   align ('left' | 'center' | 'right'), weight (900), letra (LETRA, LETRA_CARTEL o LETRA_MONO), key })
// y es la línea base. anchoLetras(texto, tam, weight, letra) mide.
// ---------------------------------------------------------------------------------------------------------------
const fuente = (tam, peso = 900, letra = LETRA) => `${letra === LETRA ? peso : letra === LETRA_MONO ? 500 : 400} ${tam}px "${letra}"`;
export function anchoLetras(str, tam, peso = 900, letra = LETRA) {
  const g = E.g || planchas().turquesa.g; g.save(); g.font = fuente(tam, peso, letra); const w = g.measureText(str).width; g.restore(); return w;
}
export function letras(str, x, y, tam, tonos, o = {}) {
  const frac = clamp(o.frac ?? 1); if (frac <= 0 || !str) return;
  const R = azar('type', o.key ?? str, E.B % 3), letra = o.letra ?? LETRA, f = fuente(tam, o.weight ?? 900, letra);
  const w = anchoLetras(str, tam, o.weight ?? 900, letra), x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
  const knock = o.knock !== false, jx = R.n(0.7), jy = R.n(0.7), rot = R.n(0.004) + (o.rot || 0);
  const cada = (g, pon) => {
    g.save(); g.translate(x0 + jx, y + jy); g.rotate(rot);
    if (frac < 1) { g.beginPath(); g.rect(-4, -tam * 1.2, w * frac + 4, tam * 1.7); g.clip(); }
    g.font = f; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; pon(g); g.restore();
  };
  for (const n of NOMBRES) {
    if (!knock && tonos[n] == null) continue;
    const g = PL[n].g; g.globalCompositeOperation = knock ? 'source-over' : 'lighten';
    cada(g, (gg) => { gg.fillStyle = gris(tonos[n] ?? 0); gg.fillText(str, 0, 0); });
    g.globalCompositeOperation = 'source-over';
  }
  if (CAPA.shapes || o.mask) cada(PL.mascara.g, (gg) => { gg.fillStyle = '#fff'; gg.fillText(str, 0, 0); });
}
