// proyeccion.js: el isométrico 2:1 (dimétrico) del look. Las aristas del suelo suben o bajan con pendiente 0,5 (26,57
// grados) y las verticales son verticales. Es una proyección ortográfica de verdad (cámara a 30 grados sobre el suelo
// y 45 de lado): nada se hace pequeño con la distancia y una esfera se ve como un círculo.
//
//   x va hacia abajo a la derecha, y hacia abajo a la izquierda, z hacia arriba.
//   Una unidad del mundo en x o y = u píxeles de ancho en la pantalla. Con u = 1, el mundo está en «píxeles».
//
// Adaptado de «animate» (cth9191, MIT: estilos/isometrico/LICENCIA-animate.txt).
import { L } from './trazo.js';

export const ZK = 1.2247;                        // lo que se acorta z respecto a u (cos 30 / cos 45)
const VISTA0 = [0.6124, 0.6124, 0.5];
// hacia dónde está el que mira (para saber qué cara se ve). Dentro de un grupo() girado, se gira con él: así las
// piezas del kit saben qué caras se ven aunque estén ladeadas.
export const VISTA = VISTA0.slice();
export const ESFERA = Math.SQRT2;                 // una esfera de radio r se ve como un círculo de radio r · u · √2

let ISO = { ox: 540, oy: 960, u: 1 };
// El marco del grupo() en el que se dibuja ahora (null: el mundo tal cual). mundo = M · p + T, con M = escala · giro.
let MARCO = null;
/** El origen del mundo en la pantalla (ox, oy) y su escala u. Cada plano empieza poniéndolo (y sale de cualquier grupo). */
export function ponIso(o = {}) { ISO = { ox: o.ox ?? 540, oy: o.oy ?? 960, u: o.u ?? 1 }; MARCO = null; VISTA.splice(0, 3, ...VISTA0); return ISO; }
/** La escala de ahora: u por la escala del grupo en el que se está (para radios de esferas y cápsulas). */
export const isoActual = () => ({ ox: ISO.ox, oy: ISO.oy, u: ISO.u * (MARCO ? MARCO.s : 1) });
/** Del mundo (x, y, z) a la pantalla [px, py] (antes de la cámara). Dentro de un grupo(), (x, y, z) son del grupo. */
export function iso(x, y, z = 0) {
  if (MARCO) { const M = MARCO.M, T = MARCO.T; const X = M[0] * x + M[1] * y + M[2] * z + T[0], Y = M[3] * x + M[4] * y + M[5] * z + T[1], Z = M[6] * x + M[7] * y + M[8] * z + T[2]; x = X; y = Y; z = Z; }
  return [ISO.ox + (x - y) * ISO.u, ISO.oy + ((x + y) * 0.5 - z * ZK) * ISO.u];
}
export const isoP = (p) => iso(p[0], p[1], p[2]);
/** Lo que está más cerca del que mira tiene más fondo: se pinta después. */
export const fondo = (p) => p[0] * VISTA[0] + p[1] * VISTA[1] + p[2] * VISTA[2];

export const vadd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const vsub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const vsc = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const vdot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const vcross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const vlen = (a) => Math.hypot(a[0], a[1], a[2]);
export const vnorm = (a) => { const l = vlen(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const vlerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** Gira p alrededor del eje vertical que pasa por c, ang en radianes. */
export function giraZ(p, c, ang) {
  const s = Math.sin(ang), k = Math.cos(ang), dx = p[0] - c[0], dy = p[1] - c[1];
  return [c[0] + dx * k - dy * s, c[1] + dx * s + dy * k, p[2]];
}
/** Gira p alrededor de un eje cualquiera (por el punto c, con dirección e unitaria). */
export function giraEje(p, c, e, ang) {
  const v = vsub(p, c), k = Math.cos(ang), s = Math.sin(ang), d = vdot(e, v), cr = vcross(e, v);
  return vadd(c, [v[0] * k + cr[0] * s + e[0] * d * (1 - k), v[1] * k + cr[1] * s + e[1] * d * (1 - k), v[2] * k + cr[2] * s + e[2] * d * (1 - k)]);
}

// ------------------------------------------------------------------ grupos: girar, mover y escalar un objeto entero
const mmul = (A, B) => { const C = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) C[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]; return C; };
const mvec = (A, v) => [A[0] * v[0] + A[1] * v[1] + A[2] * v[2], A[3] * v[0] + A[4] * v[1] + A[5] * v[2], A[6] * v[0] + A[7] * v[1] + A[8] * v[2]];
function giroM(e, ang) {
  const [x, y, z] = vnorm(e), c = Math.cos(ang), s = Math.sin(ang), k = 1 - c;
  return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
}
/**
 * Dibuja fn() con todo girado, movido y escalado como UNA pieza: una estantería ladeada, una tapa que se abre con lo
 * que lleva encima, algo que aparece creciendo. Las piezas del kit siguen sabiendo qué caras se ven.
 *   op.centro  [x, y, z] el punto del mundo sobre el que se gira y se escala (por defecto [0, 0, 0])
 *   op.a       [x, y, z] adónde va ese punto (por defecto, el mismo: gira en su sitio)
 *   op.giro    grados alrededor de op.eje (por defecto [0, 0, 1], vertical). [1, 0, 0] o [0, 1, 0]: ladear.
 *   op.escala  1 tal cual; de 0 a 1 para que aparezca creciendo (mejor con aparece(), en movimiento.js)
 * Dentro, las coordenadas son las de siempre (del mundo): el grupo solo cambia dónde acaban. Se pueden anidar.
 */
export function grupo(op, fn) {
  const c = op.centro ?? [0, 0, 0], a = op.a ?? c, s = op.escala ?? 1;
  const R = op.giro ? giroM(op.eje ?? [0, 0, 1], (op.giro * Math.PI) / 180) : [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const Ml = R.map((x) => x * s), Tl = vsub(a, mvec(Ml, c));
  const antes = MARCO, V = VISTA.slice();
  MARCO = antes ? { M: mmul(antes.M, Ml), T: vadd(mvec(antes.M, Tl), antes.T), s: antes.s * s } : { M: Ml, T: Tl, s };
  // la vista, en las coordenadas del grupo: Mᵀ · vista (solo cuenta su dirección)
  const M = MARCO.M, v = vnorm([M[0] * VISTA0[0] + M[3] * VISTA0[1] + M[6] * VISTA0[2], M[1] * VISTA0[0] + M[4] * VISTA0[1] + M[7] * VISTA0[2], M[2] * VISTA0[0] + M[5] * VISTA0[1] + M[8] * VISTA0[2]]);
  VISTA.splice(0, 3, ...v);
  try { return fn(); } finally { MARCO = antes; VISTA.splice(0, 3, ...V); }
}
/** Del sistema del grupo de ahora al mundo (para saber dónde ha acabado un punto: poner un rótulo, apoyar algo). */
export const enMundo = (p) => (MARCO ? vadd(mvec(MARCO.M, p), MARCO.T) : p);

/** De un punto del mundo a la pantalla de verdad (con la cámara del cuadro): para rótulos y etiquetas encima. */
export function aPantalla(p3) {
  const [x, y] = isoP(p3), m = L.camara;
  if (!m) return [x, y];
  return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f];
}
