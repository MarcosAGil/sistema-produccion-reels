// caras.js: lo que se dibuja SOBRE una cara: teclas, rejillas, pantallas, letras, botones, una luz. Una cara es una
// función fp(u, v) -> punto del mundo, con u a la derecha y v hacia ABAJO (para que las letras se lean bien). Así lo
// pequeño se tuerce con el objeto y queda pegado a él.
//
//   const tapa = caraDe([x, y, z + h], [1, 0, 0], [0, 1, 0]);     la cara de arriba de una caja (u a lo largo de x)
//   const frente = caraDe([x, y + d, z + h], [1, 0, 0], [0, 0, -1]);  la de delante a la izquierda (mira a +y)
//   const lado = caraDe([x + w, y + d, z + h], [0, -1, 0], [0, 0, -1]); la de delante a la derecha (mira a +x)
//
// Adaptado de «animate» (cth9191, MIT: estilos/isometrico/LICENCIA-animate.txt).
import { X, PAL, HAIR, hair, polyPath, pluma, rrectPts, elipsePts, MONO } from './trazo.js';
import { isoP, VISTA, vsub, vsc, vdot, vcross, vadd, vnorm } from './proyeccion.js';
import { losa } from './solidos.js';

export const caraDe = (o, a, b) => (u, v) => [o[0] + a[0] * u + b[0] * v, o[1] + a[1] * u + b[1] * v, o[2] + a[2] * u + b[2] * v];
/** La tapa que se ve de una losa devuelta por losa()/caja(): v medida hacia abajo desde arriba. */
export const caraLosa = (S, darVuelta = true) => (u, v) => S.at(u, darVuelta ? S.d - v : v, S.frente);
/** Las tres caras que se ven de una caja (x, y, z, w, d, h): arriba, la de la izquierda (+y) y la de la derecha (+x). */
export function carasCaja(x, y, z, w, d, h) {
  return {
    arriba: caraDe([x, y, z + h], [1, 0, 0], [0, 1, 0]),
    izquierda: caraDe([x, y + d, z + h], [1, 0, 0], [0, 0, -1]),
    derecha: caraDe([x + w, y + d, z + h], [0, -1, 0], [0, 0, -1]),
  };
}
export function caraCamino(fp, P2, cerrado = true) { polyPath(P2.map(([u, v]) => isoP(fp(u, v))), cerrado); }
/** Un rectángulo redondeado sobre la cara: { relleno, trazo (false: sin línea; por defecto la clara), w } */
export function caraRect(fp, x, y, w, h, r = 0, o = {}) {
  const c = X();
  caraCamino(fp, r > 0.01 ? rrectPts(x, y, w, h, Math.min(r, w / 2, h / 2), o.seg ?? 5) : [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
  if (o.relleno) { c.fillStyle = o.relleno; c.fill(); }
  if (o.trazo !== false) { hair(o.trazo ?? pluma().interior, o.w ?? HAIR); c.stroke(); }
}
export function caraElipse(fp, u, v, rx, ry, o = {}) {
  const c = X();
  caraCamino(fp, elipsePts(u, v, rx, ry, 0, o.n ?? 28));
  if (o.relleno) { c.fillStyle = o.relleno; c.fill(); }
  if (o.trazo !== false) { hair(o.trazo ?? pluma().interior, o.w ?? HAIR); c.stroke(); }
}
export function caraLinea(fp, P2, color, w = HAIR) { caraCamino(fp, P2, false); hair(color ?? pluma().interior, w); X().stroke(); }
/** Una pieza que sobresale de la cara t unidades hacia el que mira: una tecla, un botón, una pastilla. op: losa(). */
export function caraBoton(fp, x, y, w, h, t, op = {}) {
  const p0 = fp(0, 0), a = vsub(fp(1, 0), p0), b = vsub(fp(0, 1), p0);
  let n = vcross(a, b); const l = Math.hypot(...n) || 1; n = vsc(n, (vdot(n, VISTA) < 0 ? -1 : 1) / l);
  return losa(fp(x, y), a, b, n, w, h, t, { r: Math.min(w, h) / 2, seg: 4, ...op });
}
/** Letras metidas en la cara (se tuercen con ella). tam y (u, v) en unidades de la cara. o: { letra, peso, color,
    alinea, cuantas (las que se ven ya: para escribir letra a letra), alfa } Devuelve el ancho. */
export function textoCara(fp, str, u, v, tam, o = {}) {
  const c = X(), p0 = isoP(fp(0, 0)), pu = isoP(fp(1, 0)), pv = isoP(fp(0, 1));
  c.save(); c.transform(pu[0] - p0[0], pu[1] - p0[1], pv[0] - p0[0], pv[1] - p0[1], p0[0], p0[1]);
  c.font = `${o.peso ?? 500} ${tam}px ${o.letra ?? MONO}`; c.fillStyle = o.color ?? PAL.texto;
  c.textAlign = o.alinea ?? 'left'; c.textBaseline = 'alphabetic'; c.globalAlpha = o.alfa ?? 1;
  const w = c.measureText(str).width;
  c.fillText(o.cuantas != null ? str.slice(0, Math.max(0, Math.floor(o.cuantas))) : str, u, v);
  c.restore();
  return w;
}
/** El acento: un punto lleno (una luz encendida, el estado). Uno por fotograma: marca el foco. */
export const punto = (fp, u, v, r) => caraElipse(fp, u, v, r, r, { relleno: PAL.acento, trazo: PAL.acento });
/** Una luz pequeña: encendida, gris; apagada, solo la línea (el oscuro se guarda para el acento). */
export const luz = (fp, u, v, r, encendida) => caraElipse(fp, u, v, r, r, { relleno: encendida ? PAL.borde : PAL.cara, trazo: PAL.borde });
/** Lo mismo repetido en la cara: nx × ny piezas de w × h cada «paso»: rejillas de ventilación, puertos, ranuras. */
export function repite(fp, x, y, nx, ny, w, h, pasoX, pasoY, o = {}) {
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) caraRect(fp, x + i * pasoX, y + j * pasoY, w, h, o.r ?? Math.min(w, h) / 2, o);
}

/** El ancho de un texto en unidades de la cara (lo que mediría con textoCara): para poner algo justo detrás. */
export function anchoTexto(str, tam, o = {}) {
  const c = X(); c.save(); c.font = `${o.peso ?? 500} ${tam}px ${o.letra ?? MONO}`; const w = c.measureText(str).width; c.restore(); return w;
}
/**
 * Un hueco con fondo en una cara: la boca de un vaso, una caja abierta, el alvéolo de una cubitera, un cajón, un
 * enchufe, un bolsillo. Se ve la boca (borde), las paredes de dentro que quedan al fondo y el suelo del hueco; lo de
 * delante lo tapa la propia cara. (x, y, w, h) en la cara, como caraRect; prof: lo hondo que es.
 *   op.r       radio de las esquinas (w / 2 con w = h: un hueco redondo)
 *   op.nivel   lo que sube un líquido desde el fondo (0..prof): su superficie, plana, del color de líquido
 *   op.dentro(fondo, prof)  dibuja lo que hay dentro (recortado a la boca): fondo es la cara del suelo del hueco
 *   op.borde   el color de la boca
 * Devuelve la cara del fondo.
 */
export function hueco(fp, x, y, w, h, prof, op = {}) {
  const c = X(), pen = pluma(), r = Math.max(0, Math.min(op.r ?? 0, w / 2, h / 2));
  const p0 = fp(0, 0);
  let n = vnorm(vcross(vsub(fp(1, 0), p0), vsub(fp(0, 1), p0))); if (vdot(n, VISTA) > 0) n = vsc(n, -1);   // hacia dentro
  const a = (d) => (u, v) => vadd(fp(u, v), vsc(n, d));
  const fondo = a(prof);
  const P = r > 0.5 ? rrectPts(x, y, w, h, r, 6) : [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const camino = (f) => { const Q = P.map(([u, v]) => isoP(f(u, v))); c.beginPath(); c.moveTo(Q[0][0], Q[0][1]); for (const q of Q) c.lineTo(q[0], q[1]); c.closePath(); };
  c.save();
  camino(fp); c.fillStyle = pen.cara; c.fill(); c.clip();
  // el suelo del hueco y las aristas de las esquinas (solo se ven las del fondo: lo demás queda fuera de la boca)
  camino(fondo); hair(pen.interior); c.stroke();
  if (r < Math.min(w, h) / 2 - 0.5) {
    const k = r * 0.29;
    for (const [u, v] of [[x + k, y + k], [x + w - k, y + k], [x + w - k, y + h - k], [x + k, y + h - k]]) {
      const A = isoP(fp(u, v)), B = isoP(fondo(u, v)); c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); hair(pen.interior); c.stroke();
    }
  }
  if (op.nivel > 0.5) { camino(a(prof - Math.min(op.nivel, prof))); c.fillStyle = op.liquido ?? PAL.liquido; c.fill(); hair(pen.interior); c.stroke(); }
  if (op.dentro) op.dentro(fondo, prof, a);
  c.restore();
  camino(fp); hair(op.borde ?? pen.borde); c.stroke();
  return fondo;
}
