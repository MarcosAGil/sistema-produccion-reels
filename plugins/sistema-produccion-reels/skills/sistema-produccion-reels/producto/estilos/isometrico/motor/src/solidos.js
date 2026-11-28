// solidos.js: las formas base del look. Con ellas se construye cualquier objeto: una forma plana (un rectángulo
// redondeado o cualquier contorno) que se estira a lo largo de un eje. Cada sólido se rellena de blanco antes de trazarse,
// así que lo que se dibuja después tapa lo de detrás (orden de pintor: de atrás adelante).
//
//   extruir(contorno, plano, n, h)   cualquier contorno 2D (también con entrantes: una L, una estrella, un engranaje)
//   losa(o, a, b, n, w, d, h, { r })  un rectángulo redondeado estirado: la pieza de casi todo
//   caja, panelY, panelX, cilindro, placas, peana, esfera, cono, capsula, cable, rejilla
//
// Adaptado de «animate» (cth9191, MIT: estilos/isometrico/LICENCIA-animate.txt). extruir, esfera, cono, capsula y
// peana son propias.
import { X, PAL, HAIR, hair, polyPath, pluma, rrectPts, elipsePts, hull2, limita, TAU } from './trazo.js';
import { iso, isoP, isoActual, VISTA, ESFERA, vadd, vsub, vsc, vdot, vcross, vnorm, fondo } from './proyeccion.js';

const area2 = (P) => { let s = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };

/**
 * Estira un contorno plano. contorno: puntos [u, v] del plano; o: la esquina del plano en el mundo; a, b: sus ejes
 * (vectores del mundo para u y v); n: hacia dónde se estira (unitario); h: cuánto.
 * Traza: la silueta, la tapa que mira a cámara entera, las líneas verticales donde la forma da la vuelta (contorno) y,
 * en las esquinas vivas que se ven, una línea clara. op: { cara, borde, interior, pliegue: false, tapa: false }
 * Devuelve { frente, at(u, v, s) }: at da el punto del mundo de (u, v) en la tapa s (0 la de abajo, 1 la de arriba).
 */
export function extruir(contorno, o, a, b, n, h, op = {}) {
  const c = X(), pen = pluma();
  const cara = op.cara ?? pen.cara, borde = op.borde ?? pen.borde, interior = op.interior ?? pen.interior;
  const at = (u, v, s = 0) => [o[0] + a[0] * u + b[0] * v + n[0] * h * s, o[1] + a[1] * u + b[1] * v + n[1] * h * s, o[2] + a[2] * u + b[2] * v + n[2] * h * s];
  const frente = vdot(n, VISTA) >= 0 ? 1 : 0, atras = 1 - frente;
  // el sentido del contorno, para saber hacia dónde mira cada lado
  const ab = vcross(a, b), sgn = (area2(contorno) >= 0 ? 1 : -1) * (vdot(ab, n) >= 0 ? 1 : -1);
  const N = contorno.length;
  if (h > 0.01) {
    const lados = [];
    for (let i = 0; i < N; i++) {
      const p = contorno[i], q = contorno[(i + 1) % N], du = q[0] - p[0], dv = q[1] - p[1];
      const fuera = vnorm(vsub(vsc(a, dv * sgn), vsc(b, du * sgn)));
      lados.push({ i, ve: vdot(fuera, VISTA) > 1e-4, dir: [du, dv], z: fondo(at((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0.5)) });
    }
    const vistos = lados.filter((l) => l.ve).sort((x, y) => x.z - y.z);
    for (const l of vistos) {
      const p = contorno[l.i], q = contorno[(l.i + 1) % N];
      polyPath([isoP(at(p[0], p[1], 0)), isoP(at(q[0], q[1], 0)), isoP(at(q[0], q[1], 1)), isoP(at(p[0], p[1], 1))], true);
      c.fillStyle = cara; c.fill();
      // el borde lejano de ese lado (el de la tapa que no se ve)
      polyPath([isoP(at(p[0], p[1], atras)), isoP(at(q[0], q[1], atras))], false); hair(borde); c.stroke();
    }
    // las verticales: donde la forma da la vuelta (borde) y en las esquinas vivas que se ven (claras)
    for (let j = 0; j < N; j++) {
      const l0 = lados[(j - 1 + N) % N], l1 = lados[j];
      const linea = (col) => { polyPath([isoP(at(contorno[j][0], contorno[j][1], 0)), isoP(at(contorno[j][0], contorno[j][1], 1))], false); hair(col); c.stroke(); };
      if (l0.ve !== l1.ve) linea(borde);
      else if (l0.ve && l1.ve) {
        const [x0, y0] = l0.dir, [x1, y1] = l1.dir, k = (x0 * x1 + y0 * y1) / ((Math.hypot(x0, y0) * Math.hypot(x1, y1)) || 1);
        if (k < 0.87) linea(op.vivas ?? borde);
      }
    }
    // el pliegue: en las esquinas redondeadas, una línea clara en la que más cerca está del que mira
    if (op.pliegue !== false && op.r > 2) {
      let mejor = -1, bz = -1e9;
      for (let j = 0; j < N; j++) { const z = fondo(at(contorno[j][0], contorno[j][1], frente)); if (z > bz) { bz = z; mejor = j; } }
      if (mejor >= 0) { polyPath([isoP(at(contorno[mejor][0], contorno[mejor][1], 0)), isoP(at(contorno[mejor][0], contorno[mejor][1], 1))], false); hair(interior); c.stroke(); }
    }
  }
  // la tapa que se ve, entera
  polyPath(contorno.map(([u, v]) => isoP(at(u, v, frente))), true);
  c.fillStyle = op.tapa ?? cara; c.fill(); hair(borde); c.stroke();
  return { frente, at, h };
}

/** Un rectángulo redondeado w × d en el plano (a, b) desde la esquina o, estirado h a lo largo de n. op.r: radio. */
export function losa(o, a, b, n, w, d, h, op = {}) {
  const r = Math.max(0, Math.min(op.r ?? 0, w / 2, d / 2));
  const P = r > 0.5 ? rrectPts(0, 0, w, d, r, op.seg ?? 6) : [[0, 0], [w, 0], [w, d], [0, d]];
  const S = extruir(P, o, a, b, n, h, { ...op, r });
  return Object.assign(S, { w, d });
}
/** Una caja sobre el suelo: (x, y, z) la esquina de atrás abajo; w a lo largo de x, d de y, h hacia arriba. */
export const caja = (x, y, z, w, d, h, op = {}) => losa([x, y, z], [1, 0, 0], [0, 1, 0], [0, 0, 1], w, d, h, op);
/** Un panel de pie en el plano x-z (su cara mira a +y, abajo a la izquierda); t: grosor hacia +y. */
export const panelY = (x, y, z, w, alto, t, op = {}) => losa([x, y, z], [1, 0, 0], [0, 0, 1], [0, 1, 0], w, alto, t, op);
/** Un panel de pie en el plano y-z (su cara mira a +x, abajo a la derecha); t: grosor hacia +x. */
export const panelX = (x, y, z, d, alto, t, op = {}) => losa([x, y, z], [0, 1, 0], [0, 0, 1], [1, 0, 0], d, alto, t, op);
/** Un cilindro: centro de la base (x, y, z), radio r, largo h a lo largo de su eje ('z' de pie, 'x' o 'y' tumbado). */
export function cilindro(x, y, z, r, h, op = {}) {
  const e = op.eje ?? 'z';
  const [o, a, b, n] = e === 'x' ? [[x, y - r, z - r], [0, 1, 0], [0, 0, 1], [1, 0, 0]] : e === 'y' ? [[x - r, y, z - r], [1, 0, 0], [0, 0, 1], [0, 1, 0]] : [[x - r, y - r, z], [1, 0, 0], [0, 1, 0], [0, 0, 1]];
  return losa(o, a, b, n, 2 * r, 2 * r, h, { seg: 10, ...op, r, pliegue: false });
}
/** Placas apiladas (de abajo arriba): capas [{ h, hueco, margen, r, dz }]. Devuelve la z de arriba. */
export function placas(x, y, z, w, d, capas, op = {}) {
  let zz = z;
  for (const c of capas) {
    const m = c.margen ?? 0; zz += c.hueco ?? 0;
    caja(x + m, y + m, zz + (c.dz ?? 0), w - 2 * m, d - 2 * m, c.h, { r: c.r ?? op.r ?? 18, ...op, ...(c.tapa ? { tapa: c.tapa } : {}), ...(c.cara ? { cara: c.cara } : {}) });
    zz += c.h + (c.dz ?? 0);
  }
  return zz;
}
/** La peana del look: tres placas redondeadas apiladas con su hueco, el suelo de cualquier grupo de objetos.
    caen(i): lo que le falta a la placa i para llegar (súmalo con movimiento.cae). Devuelve la z de arriba. */
export function peana(x, y, z, w, d, op = {}) {
  const r = op.r ?? Math.min(w, d) * 0.11, caen = op.caen ?? (() => 0);
  return placas(x, y, z, w, d, [
    { h: op.h0 ?? 16, r, dz: caen(0), cara: op.canto ?? PAL.canto },
    { h: op.h1 ?? 12, hueco: 6, margen: 10, r: r * 0.86, dz: caen(1) - caen(0) },
    { h: op.h2 ?? 20, hueco: 6, margen: 20, r: r * 0.72, dz: caen(2) - caen(1), tapa: op.tapa ?? PAL.suelo },
  ]) - caen(2);
}
/** Una rejilla de piezas repetidas en orden de pintor: fn(i, j) dibuja la de la columna i (x) y la fila j (y). */
export function rejilla(nx, ny, fn) {
  for (let s = 0; s <= nx + ny - 2; s++) for (let i = Math.max(0, s - ny + 1); i <= Math.min(nx - 1, s); i++) fn(i, s - i);
}
/** Una esfera: centro c, radio r. op.ecuador: la línea clara del ecuador (por defecto, sí). */
export function esfera(c3, r, op = {}) {
  const ctx = X(), pen = pluma(), [x, y] = isoP(c3), R = r * isoActual().u * ESFERA;
  ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fillStyle = op.cara ?? pen.cara; ctx.fill(); hair(op.borde ?? pen.borde); ctx.stroke();
  if (op.ecuador !== false) {
    // el medio círculo de delante (el que mira a cámara: de -45 a 135 grados)
    const lista = []; for (let i = 0; i <= 80; i++) { const a = -Math.PI / 4 + (i / 80) * Math.PI; lista.push(isoP([c3[0] + Math.cos(a) * r, c3[1] + Math.sin(a) * r, c3[2]])); }
    polyPath(lista, false); hair(op.interior ?? pen.interior); ctx.stroke();
  }
}
/** Un cono de pie: centro de la base (x, y, z), radio r, alto h (h negativo: con la punta abajo). */
export function cono(x, y, z, r, h, op = {}) {
  const ctx = X(), pen = pluma();
  const base = elipsePts(0, 0, r, r, 0, 40).map(([u, v]) => isoP([x + u, y + v, z]));
  polyPath(hull2(base.concat([iso(x, y, z + h)])), true);
  ctx.fillStyle = op.cara ?? pen.cara; ctx.fill(); hair(op.borde ?? pen.borde); ctx.stroke();
}
/** Una cápsula (un palo de punta redonda) entre dos puntos p y q, de radio r: brazos, piernas, asas, tubos cortos. */
export function capsula(p, q, r, op = {}) {
  const ctx = X(), pen = pluma(), R = r * isoActual().u * ESFERA, A = isoP(p), B = isoP(q);
  const pts = elipsePts(A[0], A[1], R, R, 0, 20).concat(elipsePts(B[0], B[1], R, R, 0, 20));
  polyPath(hull2(pts), true); ctx.fillStyle = op.cara ?? pen.cara; ctx.fill(); hair(op.borde ?? pen.borde); ctx.stroke();
}
/** Un cable: una curva suave por esos puntos del mundo, dos líneas con blanco en medio. op.w: grosor en px. */
export function cable(P3, op = {}) {
  const ctx = X(), pen = pluma(), S = [];
  for (let i = 0; i < P3.length - 1; i++) {
    const p0 = P3[Math.max(0, i - 1)], p1 = P3[i], p2 = P3[i + 1], p3 = P3[Math.min(P3.length - 1, i + 2)];
    for (let k = 0; k < 10; k++) {
      const t = k / 10, t2 = t * t, t3 = t2 * t;
      S.push([0, 1, 2].map((c) => 0.5 * ((2 * p1[c]) + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t3)));
    }
  }
  S.push(P3[P3.length - 1]);
  const Q = S.map(isoP), w = op.w ?? 9;
  polyPath(Q, false); hair(op.borde ?? pen.borde, w + HAIR * 2); ctx.stroke();
  polyPath(Q, false); hair(op.cara ?? pen.cara, w); ctx.stroke();
  return S;
}
/** Un aro de contacto en el suelo (una línea, nunca una sombra): lo que deja algo que salta o flota. */
export function aro(x, y, z, r) {
  const ctx = X(); polyPath(elipsePts(0, 0, r, r, 0, 32).map(([u, v]) => isoP([x + u, y + v, z])), true); hair(pluma().interior); ctx.stroke();
}
export { limita };
