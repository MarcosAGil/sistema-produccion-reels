// objetos.js: cosas muy comunes hechas SOLO con las formas base (caja, losa, cilindro, esfera, extruir) y las caras.
// No son un catálogo: son el modelo de cómo se construye cualquier otra cosa (mira «Cómo se dibuja algo nuevo» en la
// GUIA). Las medidas van en unidades del mundo, a escala real con una persona de 170: una mesa mide 75 de alto.
//
// Cada una dibuja de atrás adelante y devuelve lo que hace falta para poner algo encima o dentro (la z de arriba, la
// cara de la pantalla...). Ninguna lleva texto de un tema: lo que va en una pantalla lo pone quien la usa.
//
// Taza, planta y portátil están adaptados de «animate» (cth9191, MIT: estilos/isometrico/LICENCIA-animate.txt); el resto
// son propios.
import { X, PAL, HAIR, hair, polyPath, pluma, rrectPts, elipsePts, TAU, limita, L } from './trazo.js';
import { iso, isoP, VISTA, vadd, vsc, vdot, fondo } from './proyeccion.js';
import { losa, caja, panelY, panelX, cilindro, esfera, extruir, rejilla, capsula } from './solidos.js';
import { caraDe, caraRect, caraElipse, caraLinea, caraBoton, carasCaja, luz, hueco } from './caras.js';
import { sumergido } from './trazo.js';
import { muelle, onda } from './movimiento.js';

const R = (g) => (g * Math.PI) / 180;

/** Una mesa: (x, y, z) la esquina de atrás; w × d de tablero, h de alto. Devuelve { arriba (z), tapa (cara) }. */
export function mesa(x, y, z, w = 220, d = 120, h = 75, o = {}) {
  const pt = o.pata ?? Math.max(7, w * 0.035), m = o.margen ?? 10, g = o.grosor ?? 7;
  const patas = [[x + m, y + m], [x + w - m - pt, y + m], [x + m, y + d - m - pt], [x + w - m - pt, y + d - m - pt]];
  patas.sort((a, b) => a[0] + a[1] - b[0] - b[1]).forEach(([px, py]) => caja(px, py, z, pt, pt, h - g));
  caja(x, y, z + h - g, w, d, g, { r: o.r ?? 6, tapa: o.tapa ?? PAL.suelo, cara: o.canto ?? PAL.canto });
  return { arriba: z + h, tapa: caraDe([x, y, z + h], [1, 0, 0], [0, 1, 0]) };
}
/** Una silla mirando a +x (respaldo atrás, en x pequeña) o a +y (o.mira = 'y'). (x, y, z): esquina de atrás del asiento. */
export function silla(x, y, z, o = {}) {
  const a = o.ancho ?? 46, hs = o.asiento ?? 45, pt = 5, g = 5, hr = o.respaldo ?? 42;
  [[x + 3, y + 3], [x + a - 8, y + 3], [x + 3, y + a - 8], [x + a - 8, y + a - 8]].sort((p, q) => p[0] + p[1] - q[0] - q[1]).forEach(([px, py]) => caja(px, py, z, pt, pt, hs - g));
  if (o.mira === 'y') panelY(x, y, z + hs - g, a, hr + g, 5, { r: 4 }); else panelX(x, y, z + hs - g, a, hr + g, 5, { r: 4 });
  caja(x, y, z + hs - g, a, a, g, { r: 5 });
  return { asiento: z + hs };
}
/** Una caja de cartón con su cinta. abre: de 0 (cerrada) a 1 (solapas abiertas hacia fuera). */
export function cajaCarton(x, y, z, w = 120, d = 90, h = 80, o = {}) {
  const ab = limita(o.abre ?? 0), th = R(200 * ab), c = X();
  // una solapa: bisagra desde p, a lo largo de e (largo), hacia dentro «dentro»; gira th hacia fuera
  const solapa = (p, e, dentro, largo, ancho) => {
    const b = vadd(vsc(dentro, Math.cos(th)), vsc([0, 0, 1], Math.sin(th))), n = [e[1] * b[2] - e[2] * b[1], e[2] * b[0] - e[0] * b[2], e[0] * b[1] - e[1] * b[0]];
    losa(p, e, b, n, largo, ancho, 2, { r: 2 });
  };
  const zt = z + h;
  if (ab > 0.02) { solapa([x, y, zt], [1, 0, 0], [0, 1, 0], w, d / 2 - 2); solapa([x, y + d, zt], [0, -1, 0], [1, 0, 0], d, w / 2 - 2); }
  caja(x, y, z, w, d, h, { r: 3, tapa: ab > 0.02 ? PAL.cara : undefined });
  const F = carasCaja(x, y, z, w, d, h);
  if (ab > 0.02) {   // dentro: las paredes de atrás
    const zi = z + h * 0.35;
    polyPath([isoP([x, y + d, zt]), isoP([x, y + d, zi]), isoP([x, y, zi]), isoP([x + w, y, zi]), isoP([x + w, y, zt])], false); hair(pluma().interior); c.stroke();
    polyPath([isoP([x, y, zi]), isoP([x, y, zt])], false); c.stroke();
    solapa([x + w, y + d, zt], [-1, 0, 0], [0, -1, 0], w, d / 2 - 2); solapa([x + w, y, zt], [0, 1, 0], [-1, 0, 0], d, w / 2 - 2);
  } else if (o.cinta !== false) {
    caraLinea(F.arriba, [[0, d / 2 - 9], [w, d / 2 - 9]]); caraLinea(F.arriba, [[0, d / 2 + 9], [w, d / 2 + 9]]);
    caraLinea(F.derecha, [[d / 2 - 9, 0], [d / 2 - 9, h * 0.32]]); caraLinea(F.derecha, [[d / 2 + 9, 0], [d / 2 + 9, h * 0.32]]);
  }
  if (o.etiqueta !== false) caraRect(F.izquierda, w * 0.58, h * 0.38, w * 0.3, h * 0.34, 3);
  return { arriba: zt, caras: F };
}
/** Un móvil. de: 'suelo' (tumbado, la pantalla arriba) o 'pie' (de pie, la pantalla mira a +y). contenido(fp, w, h):
    lo que hay en la pantalla (u a lo ancho, v hacia abajo). Devuelve { pantalla: fp, w, h }. */
export function movil(x, y, z, o = {}) {
  const w = o.ancho ?? 74, h = o.alto ?? 150, g = o.grosor ?? 8, de = o.de ?? 'pie';
  let fp;
  if (de === 'suelo') { losa([x, y, z], [1, 0, 0], [0, 1, 0], [0, 0, 1], w, h, g, { r: 12 }); fp = caraDe([x, y, z + g], [1, 0, 0], [0, 1, 0]); }
  else { panelY(x, y, z, w, h, g, { r: 12 }); fp = caraDe([x, y + g, z + h], [1, 0, 0], [0, 0, -1]); }
  caraRect(fp, 5, 5, w - 10, h - 10, 8);
  caraRect(fp, w / 2 - 10, 10, 20, 5, 2.5, { trazo: pluma().borde });
  if (o.contenido) o.contenido(fp, w, h);
  return { pantalla: fp, w, h };
}
/** Un portátil. abre: de 0 a 1 (la tapa sobre su bisagra); teclas: el segundo en que suben las teclas en onda (o null).
    contenido(fp, w, h): la pantalla. Devuelve { arriba, pantalla }. */
export function portatil(x, y, z, o = {}) {
  const w = o.ancho ?? 320, d = o.fondo ?? 215, hb = 14, tapa = o.tapa ?? 210, t = o.t ?? L.t;
  caja(x, y, z, w, d, hb, { r: 20 });
  const top = caraDe([x, y, z + hb], [1, 0, 0], [0, 1, 0]), kp = (w - 28) / 12;
  rejilla(12, 4, (i, j) => {
    const s = o.teclas == null ? 1 : muelle(t, onda(o.teclas, i, j), { k: 220, amort: 0.5 });
    if (s <= 0.01) { caraRect(top, 14 + i * kp, 30 + j * kp, kp - 4, kp - 4, 4); return; }
    caja(x + 14 + i * kp, y + 30 + j * kp, z + hb, kp - 4, kp - 4, 5 * s, { r: 4, seg: 3 });
  });
  caraRect(top, w / 2 - 55, 30 + 4 * kp + 12, 110, 62, 8);
  const al = R(105) * limita(o.abre ?? 1), og = [x, y, z + hb], a = [1, 0, 0], b = [0, Math.cos(al), Math.sin(al)], n = [0, -Math.sin(al), Math.cos(al)];
  const S = losa(og, a, b, n, w, tapa, 9, { r: 22 });
  const fp = (u, v) => vadd(vadd(og, vsc(a, u)), vsc(b, tapa - v));
  if (S.frente === 0) { caraRect(fp, 12, 12, w - 24, tapa - 24, 12); if (o.contenido) o.contenido((u, v) => fp(u + 12, v + 12), w - 24, tapa - 24); }
  return { arriba: z + hb, pantalla: fp };
}
/** Una pantalla de mesa (monitor) mirando a +y: peana, pie y panel. contenido(fp, w, h). */
export function pantalla(x, y, z, o = {}) {
  const w = o.ancho ?? 300, h = o.alto ?? 190, cx = x + w / 2;
  caja(cx - 50, y - 20, z, 100, 60, 6, { r: 14 });
  caja(cx - 9, y - 4, z + 6, 18, 10, 70, { r: 4 });
  panelY(x, y + 6, z + 60, w, h, 10, { r: 12 });
  const fp = caraDe([x, y + 16, z + 60 + h], [1, 0, 0], [0, 0, -1]);
  caraRect(fp, 10, 10, w - 20, h - 20, 8);
  if (o.contenido) o.contenido((u, v) => fp(u + 10, v + 10), w - 20, h - 20);
  return { pantalla: fp };
}
/** Una pila de n monedas (cilindros finos con su canto). caen(i): lo que le falta a la moneda i (movimiento.cae). */
export function monedas(x, y, z, n = 5, o = {}) {
  const r = o.r ?? 42, g = o.grosor ?? 10, caen = o.caen ?? (() => 0);
  let zz = z;
  for (let i = 0; i < n; i++) {
    const dz = caen(i); if (!isFinite(dz)) break;
    cilindro(x, y, zz + dz, r, g);
    const top = caraDe([x, y, zz + dz + g], [1, 0, 0], [0, 1, 0]);
    caraElipse(top, 0, 0, r * 0.74, r * 0.74);
    zz += g;
  }
  return { arriba: zz };
}
/** Una casa: cuerpo w × d × h, tejado a dos aguas a lo largo de x, puerta y ventanas. */
export function casa(x, y, z, w = 160, d = 130, h = 110, o = {}) {
  const rt = o.tejado ?? d * 0.42, v = 10;
  caja(x, y, z, w, d, h, { r: 2 });
  const F = carasCaja(x, y, z, w, d, h);
  caraRect(F.izquierda, w * 0.16, h * 0.42, 34, h * 0.58, 3, { trazo: pluma().borde });
  caraRect(F.izquierda, w * 0.56, h * 0.25, 44, 36, 3); caraLinea(F.izquierda, [[w * 0.56 + 22, h * 0.25], [w * 0.56 + 22, h * 0.25 + 36]]);
  caraRect(F.derecha, d * 0.3, h * 0.25, 44, 36, 3); caraLinea(F.derecha, [[d * 0.3 + 22, h * 0.25], [d * 0.3 + 22, h * 0.25 + 36]]);
  extruir([[-v, 0], [d / 2, rt], [d + v, 0], [d + v, -6], [-v, -6]], [x - v, y, z + h + 6], [0, 1, 0], [0, 0, 1], [1, 0, 0], w + 2 * v, { vivas: pluma().borde });
  return { arriba: z + h + rt, caras: F };
}
/** Un árbol: tronco y copa de tres esferas que se mecen un poco. s: escala (1 = 140 de alto). */
export function arbol(x, y, z, s = 1, o = {}) {
  const t = o.t ?? L.t, m = Math.sin(t * 1.3 + x * 0.01) * 2 * s;
  cilindro(x, y, z, 7 * s, 62 * s);
  const c = [x + m, y + m, z + 62 * s + 32 * s];
  esfera(vadd(c, [-14 * s, -12 * s, 10 * s]), 26 * s, { ecuador: false });
  esfera(vadd(c, [16 * s, -4 * s, -2 * s]), 24 * s, { ecuador: false });
  esfera(vadd(c, [-2 * s, 14 * s, -8 * s]), 27 * s, { ecuador: false });
}
/** Una planta en su maceta, con hojas que se mecen. */
export function planta(x, y, z, s = 1, o = {}) {
  const c = X(), t = o.t ?? L.t;
  cilindro(x, y, z, 22 * s, 30 * s); cilindro(x, y, z + 30 * s, 25 * s, 7 * s);
  const top = z + 37 * s, mece = Math.sin(t * TAU * 0.35 + (o.fase ?? 0)) * 0.08;
  const hojas = [0.3, 1.5, 2.6, 3.7, 4.9].map((a, i) => ({ a: a + mece, L: (54 + (i % 3) * 14) * s, sube: 0.35 + (i % 2) * 0.25 }));
  hojas.sort((p, q) => vdot([Math.cos(p.a), Math.sin(p.a), 0], VISTA) - vdot([Math.cos(q.a), Math.sin(q.a), 0], VISTA));
  for (const h of hojas) {
    const dir = [Math.cos(h.a), Math.sin(h.a), 0], P = [];
    for (let k = 0; k <= 16; k++) { const q = k / 16; P.push([q, Math.sin(q * Math.PI) * 0.22]); }
    for (let k = 16; k >= 0; k--) { const q = k / 16; P.push([q, -Math.sin(q * Math.PI) * 0.12]); }
    const W3 = ([q, lado]) => { const al = q * h.L, sube = al * h.sube + al * al * 0.004 * s; return vadd(vadd([x, y, top], vsc(dir, al * 0.8)), vadd([0, 0, sube + lado * h.L * 0.5], vsc([-dir[1], dir[0], 0], lado * h.L * 0.25))); };
    polyPath(P.map((p) => isoP(W3(p))), true); c.fillStyle = pluma().cara; c.fill(); hair(pluma().borde); c.stroke();
    polyPath([0.08, 0.5, 0.85].map((q) => isoP(W3([q, 0.03]))), false); hair(pluma().interior); c.stroke();
  }
}
/** Una taza con asa y su vapor. */
export function taza(x, y, z, r = 30, h = 52, o = {}) {
  const c = X(), t = o.t ?? L.t;
  cilindro(x, y, z, r, h);
  polyPath(elipsePts(0, 0, r * 0.8, r * 0.8, 0, 28).map(([u, v]) => isoP([x + u, y + v, z + h])), true); hair(pluma().interior); c.stroke();
  const hw = r, hh = h * 0.62, dir = [0.7071, -0.7071, 0], c0 = vadd([x, y, z + h * 0.82], vsc(dir, r * 0.72));
  const fp = caraDe(c0, dir, [0, 0, -1]);
  polyPath(rrectPts(0, 0, hw, hh, hw * 0.5, 6).map(([u, v]) => isoP(fp(u, v))), true);
  const dentro = rrectPts(hw * 0.02, hh * 0.22, hw * 0.66, hh * 0.56, hw * 0.26, 6).reverse().map(([u, v]) => isoP(fp(u, v)));
  c.moveTo(dentro[0][0], dentro[0][1]); for (const p of dentro) c.lineTo(p[0], p[1]); c.closePath();
  c.fillStyle = pluma().cara; c.fill('evenodd'); hair(pluma().borde); c.stroke();
  if (o.vapor !== false) for (let i = 0; i < 2; i++) {
    const P = []; for (let k = 0; k <= 12; k++) { const q = k / 12; P.push(isoP([x - 8 + i * 16 + Math.sin(q * 5 + t * 3 + i * 2) * 6 * q, y - 8 + i * 16, z + h + 12 + q * 70])); }
    polyPath(P, false); hair(pluma().interior); c.stroke();
  }
}
/** Una puerta en una pared que mira a +y: marco y hoja sobre su bisagra (izquierda). abre: de 0 a 1. */
export function puerta(x, y, z, o = {}) {
  const w = o.ancho ?? 92, h = o.alto ?? 210, m = 8, th = R(78) * limita(o.abre ?? 0);
  caja(x - m, y, z, m, 14, h + m); caja(x + w, y, z, m, 14, h + m); caja(x - m, y, z + h, w + 2 * m, 14, m);
  const a = [Math.cos(th), Math.sin(th), 0], n = [-Math.sin(th), Math.cos(th), 0], o0 = [x, y + 10, z];
  losa(o0, a, [0, 0, 1], n, w, h, 5, { r: 2 });
  const fp = caraDe(vadd(vadd(o0, vsc(n, 5)), [0, 0, h]), a, [0, 0, -1]);
  caraRect(fp, 12, 16, w - 24, h * 0.36, 2); caraRect(fp, 12, h * 0.36 + 30, w - 24, h * 0.48, 2);
  const pm = vadd(fp(w - 14, h * 0.52), vsc(n, 4));
  capsula(pm, vadd(pm, vsc(a, -16)), 2.6);
}
/** Un engranaje (un contorno con entrantes, estirado: el ejemplo de extruir). giro en grados; de: 'suelo' o 'pie'. */
export function engranaje(x, y, z, r = 60, o = {}) {
  const n = o.dientes ?? 10, g = o.grosor ?? 14, gi = R(o.giro ?? 0), P = [];
  for (let i = 0; i < n; i++) for (const [k, rr] of [[0, r * 0.8], [0.14, r * 0.8], [0.22, r], [0.43, r], [0.5, r * 0.8]]) {
    const a = gi + ((i + k + 0.04) / n) * TAU; P.push([Math.cos(a) * rr, Math.sin(a) * rr]);
  }
  let fp;
  if ((o.de ?? 'pie') === 'suelo') { extruir(P, [x, y, z], [1, 0, 0], [0, 1, 0], [0, 0, 1], g); fp = caraDe([x, y, z + g], [1, 0, 0], [0, 1, 0]); }
  else { extruir(P, [x, y, z], [1, 0, 0], [0, 0, -1], [0, 1, 0], g); fp = caraDe([x, y + g, z], [1, 0, 0], [0, 0, -1]); }
  caraElipse(fp, 0, 0, r * 0.32, r * 0.32, { trazo: pluma().borde }); caraElipse(fp, 0, 0, r * 0.55, r * 0.55);
}

// ------------------------------------------------------------------ recipientes y suelos
/**
 * Un recipiente abierto por arriba: una caja abierta, una bandeja, un cajón, una maceta, un vaso, una cubeta, una
 * pecera. (x, y, z) la esquina de atrás abajo; w × d de planta y h de alto (redondo: w es el diámetro).
 *   op.redondo  true: de planta redonda (vaso, cubo, olla)
 *   op.pared    el grosor de la pared (por defecto, el 5 % del lado corto)
 *   op.r        el radio de las esquinas
 *   op.nivel    el alto del líquido desde el fondo (0: vacío)
 *   op.cristal  true: transparente. Se ve lo de dentro: aristas de atrás claras, el líquido como un bloque de gris
 *               frío, lo de dentro y, encima de todo, la línea del agua y las aristas de delante.
 *   op.dentro({ fondo, nivel, sumergido })  dibuja lo que hay dentro, de atrás adelante. fondo y nivel son las z del
 *               suelo y de la superficie; sumergido(fn) dibuja fn como visto a través del líquido (en un cristal).
 *               En uno opaco va recortado a la boca: lo que asoma por encima del borde dibújalo después, otra vez.
 * Devuelve { arriba, fondo, nivel }.
 */
export function recipiente(x, y, z, w, d, h, op = {}) {
  const red = !!op.redondo, g = op.pared ?? Math.max(2, Math.min(w, d) * 0.05);
  const r = red ? Math.min(w, d) / 2 : (op.r ?? Math.min(w, d) * 0.08), zf = z + (op.suelo ?? g), nivel = Math.min(op.nivel ?? 0, h - (zf - z) - 1);
  const info = { arriba: z + h, fondo: zf, nivel: zf + Math.max(0, nivel), sumergido };
  if (!op.cristal) {
    losa([x, y, z], [1, 0, 0], [0, 1, 0], [0, 0, 1], w, d, h, { r, seg: red ? 12 : 6, pliegue: !red });
    const tapa = caraDe([x, y, z + h], [1, 0, 0], [0, 1, 0]);
    hueco(tapa, g, g, w - 2 * g, d - 2 * g, z + h - zf, { r: Math.max(0, r - g), nivel: Math.max(0, nivel), dentro: op.dentro ? () => op.dentro(info) : null });
    return info;
  }
  // de cristal: nada se rellena de blanco por fuera (se ve lo de detrás y lo de dentro)
  const c = X(), pen = pluma();
  const C = red ? elipsePts(x + w / 2, y + d / 2, w / 2, d / 2, 0, 40) : (r > 0.5 ? rrectPts(x, y, w, d, r, 6) : [[x, y], [x + w, y], [x + w, y + d], [x, y + d]]);
  const Ci = red ? elipsePts(x + w / 2, y + d / 2, w / 2 - g, d / 2 - g, 0, 40) : rrectPts(x + g, y + g, w - 2 * g, d - 2 * g, Math.max(0, r - g), 6);
  const cx = x + w / 2, cy = y + d / 2, N = C.length;
  // qué lados miran al que mira (normal hacia fuera desde el centro)
  const delante = C.map((p, i) => { const q = C[(i + 1) % N], mx = (p[0] + q[0]) / 2 - cx, my = (p[1] + q[1]) / 2 - cy, nx = q[1] - p[1], ny = -(q[0] - p[0]), sg = nx * mx + ny * my >= 0 ? 1 : -1; return (nx * sg * VISTA[0] + ny * sg * VISTA[1]) > 0; });
  const linea = (P, col) => { polyPath(P, false); hair(col); c.stroke(); };
  const anillo = (zz, cual, col) => { for (let i = 0; i < N; i++) if (cual === null || delante[i] === cual) linea([isoP([C[i][0], C[i][1], zz]), isoP([C[(i + 1) % N][0], C[(i + 1) % N][1], zz])], col); };
  const verticales = (col) => { for (let i = 0; i < N; i++) if (delante[i] !== delante[(i - 1 + N) % N]) linea([isoP([C[i][0], C[i][1], z]), isoP([C[i][0], C[i][1], z + h])], col); };
  // 1. lo de atrás, claro
  anillo(z, false, pen.interior);
  if (!red) for (let i = 0; i < N; i++) if (!delante[i] && !delante[(i - 1 + N) % N] && r <= 0.5) linea([isoP([C[i][0], C[i][1], z]), isoP([C[i][0], C[i][1], z + h])], pen.interior);
  // 2. el líquido: un bloque del gris de líquido
  if (nivel > 0.5) extruir(Ci, [0, 0, zf], [1, 0, 0], [0, 1, 0], [0, 0, 1], nivel, { cara: PAL.liquido, borde: pen.interior, tapa: PAL.liquido, pliegue: false, r: 0 });
  // 3. lo de dentro
  if (op.dentro) op.dentro(info);
  // 4. la línea del agua en el cristal de delante, y las aristas de delante y la boca, encima de todo
  if (nivel > 0.5) anillo(zf + nivel, true, pen.borde);
  anillo(z, true, pen.borde); verticales(pen.borde);
  polyPath(C.map(([u, v]) => isoP([u, v, z + h])), true); hair(pen.borde); c.stroke();
  polyPath(Ci.map(([u, v]) => isoP([u, v, z + h])), true); hair(pen.interior); c.stroke();
  return info;
}
/**
 * Un suelo: el decorado de un plano que no es la peana. Una placa fina con su rejilla de baldosas (o de tablas) y, si
 * se pide, las dos paredes bajas de atrás (un rincón de habitación).
 *   op.baldosa  el lado de una baldosa (0: lisa); op.tablas: true, tablas a lo largo de x
 *   op.paredes  el alto de las paredes de atrás (0: sin paredes); op.grosor: el de la placa
 *   op.caen(i)  como en peana: lo que le falta a la placa para llegar; op.tapa: el color de arriba (PAL.suelo)
 * Devuelve la z de arriba.
 */
export function suelo(x, y, z, w, d, op = {}) {
  const g = op.grosor ?? 10, dz = op.caen ? op.caen(0) : 0, zt = z + g + dz, alto = op.paredes ?? 0, e = 10;
  if (!isFinite(dz)) return z + g;
  if (alto > 0) { caja(x - e, y - e, z + dz, e, d + e, g + alto, { r: 2, cara: PAL.pared, tapa: PAL.canto }); caja(x, y - e, z + dz, w, e, g + alto, { r: 2, cara: PAL.pared, tapa: PAL.canto }); }
  caja(x, y, z + dz, w, d, g, { r: alto > 0 ? 2 : (op.r ?? 8), tapa: op.tapa ?? PAL.suelo, cara: op.canto ?? PAL.canto });
  const top = caraDe([x, y, zt], [1, 0, 0], [0, 1, 0]), b = op.baldosa ?? 0;
  if (op.tablas) for (let v = b || 40; v < d - 4; v += b || 40) caraLinea(top, [[0, v], [w, v]]);
  else if (b > 0) { for (let u = b; u < w - 4; u += b) caraLinea(top, [[u, 0], [u, d]]); for (let v = b; v < d - 4; v += b) caraLinea(top, [[0, v], [w, v]]); }
  return zt - dz;
}
