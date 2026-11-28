// prensa.js: lo que hace que el plano parezca IMPRESO y no dibujado en pantalla. Es la mitad del look.
//   - papel(g): el papel crema liso (lo primero de cada plano).
//   - REGISTRO: cada tinta (plancha) cae 1 o 2 px movida respecto a las otras. Lo aplica forma() sola.
//   - acabado(g, t): la pasada de prensa, una vez por fotograma (la llama main.js, no los planos): bordes con dientes
//     de papel (los cantos de cada forma tiemblan 1 o 2 px, quietos), la textura del papel en lo vacío, la tinta un
//     poco desigual dentro de cada mancha, una viñeta muy suave y grano fino que cambia cada fotograma.
// Adaptado de la pasada «press» de demos/09-bauhaus/film.js de mg-styles-15 (licencia MIT, ../../LICENCIA-mg-styles-15.txt):
// allí es un shader de WebGL; aquí es una pasada por píxel en canvas 2D con los mismos números (papel 241,233,218;
// densidad de tinta 0,955; manchas a 9 y 37 px; viñeta 0,10; grano 0,045; desregistro de las planchas).
import { ANCHO as W, ALTO as H, LOOK, col } from './base.js';

/** Lo que se mueve cada plancha, en px de pantalla (por LOOK.registro). El amarillo es la referencia. */
export const REGISTRO = { amarillo: [0, 0], rojo: [1.3, -0.9], azul: [-1.0, 1.2], negro: [0.5, 0.4], papel: [0, 0] };
/** El desplazamiento de la plancha de una tinta (por nombre o por color). */
export function registro(tinta) {
  const n = Object.keys(REGISTRO).find((k) => k === tinta || col(k).toLowerCase() === String(tinta).toLowerCase());
  const r = REGISTRO[n] || [0, 0];
  return [r[0] * LOOK.registro, r[1] * LOOK.registro];
}

/** El papel: el fondo de todo plano. */
export function papel(g) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = LOOK.papel; g.fillRect(0, 0, W, H);
  g.restore();
}

// ---------------------------------------------------------------- ruido de valor con semilla (para la prensa)
function hash(x, y, s) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function vruido(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

// ---------------------------------------------------------------- lo que no cambia (se hace una vez)
let PRE = null;
function prepara() {
  const N = W * H;
  const D = new Int32Array(N);        // de dónde se lee cada píxel (el diente del canto)
  const F = new Float32Array(N);      // el papel: textura × viñeta
  const K = new Float32Array(N);      // la densidad de la tinta en cada sitio
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      let dx = Math.round((vruido(x / 5, y / 5, 1) - 0.5) * 3.2 + (vruido(x / 1.6 + 3.1, y / 1.6, 2) - 0.5) * 1.2);
      let dy = Math.round((vruido(x / 5 + 17.3, y / 5, 3) - 0.5) * 3.2 + (vruido(x / 1.6 + 8.7, y / 1.6, 4) - 0.5) * 1.2);
      const sx = Math.min(W - 1, Math.max(0, x + dx)), sy = Math.min(H - 1, Math.max(0, y + dy));
      D[i] = sy * W + sx - i;
      const diente = (vruido(x / 2.2, y / 2.2, 5) - 0.5) * 0.05 + (vruido(x / 0.9, y / 0.9, 6) - 0.5) * 0.022;
      const grande = vruido(x / 340, y / 340, 7) - 0.5;
      const vx = x / W - 0.5, vy = y / H - 0.5;
      F[i] = (1 + diente + grande * 0.018) * (1 - (vx * vx + vy * vy) * 0.10);
      const mancha = vruido(x / 9, y / 9, 8) * 0.5 + vruido(x / 37, y / 37, 9) * 0.5;
      K[i] = Math.min(1, 0.955 + 0.07 * (mancha - 0.5) + diente * 1.4);
    }
  }
  // fibras sueltas del papel: trazos muy finos y algo más oscuros
  let s = 99;
  const r = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  for (let k = 0; k < 900; k++) {
    let x = r() * W, y = r() * H, a = r() * Math.PI * 2;
    const L = 8 + r() * 16, osc = 0.012 + r() * 0.02;
    for (let j = 0; j < L; j++) {
      a += (r() - 0.5) * 0.5; x += Math.cos(a); y += Math.sin(a);
      const xi = x | 0, yi = y | 0;
      if (xi >= 0 && xi < W && yi >= 0 && yi < H) F[yi * W + xi] *= 1 - osc;
    }
  }
  const G = new Float32Array(256 * 256);
  for (let i = 0; i < G.length; i++) G[i] = (hash(i & 255, i >> 8, 11) - 0.5) * 0.045 * 255;
  PRE = { D, F, K, G };
  return PRE;
}

let SALIDA = null;
const PB = [241, 233, 218];   // el papel en números (= LOOK.papel)
/** La pasada de prensa sobre todo el lienzo. La llama main.js después de dibujar el plano y su transición. */
export function acabado(g, t) {
  const { D, F, K, G } = PRE || prepara();
  const src = g.getImageData(0, 0, W, H).data;
  if (!SALIDA) SALIDA = g.createImageData(W, H);
  const o = SALIDA.data, f = Math.round(t * 30), gx = (f * 97) & 255, gy = (f * 57) & 255;
  for (let y = 0; y < H; y++) {
    const fila = ((y + gy) & 255) << 8;
    for (let x = 0; x < W; x++) {
      const i = y * W + x, j = (i + D[i]) * 4, p = i * 4;
      const tooth = F[i], dens = K[i], gr = G[fila | ((x + gx) & 255)];
      o[p] = tooth * (PB[0] - (PB[0] - src[j]) * dens) + gr;
      o[p + 1] = tooth * (PB[1] - (PB[1] - src[j + 1]) * dens) + gr;
      o[p + 2] = tooth * (PB[2] - (PB[2] - src[j + 2]) * dens) + gr;
      o[p + 3] = 255;
    }
  }
  g.putImageData(SALIDA, 0, 0);
}
/** Para que la primera pasada no se note en el primer fotograma: main.js la prepara mientras carga la letra. */
export const preparaPrensa = () => { if (!PRE) prepara(); };
