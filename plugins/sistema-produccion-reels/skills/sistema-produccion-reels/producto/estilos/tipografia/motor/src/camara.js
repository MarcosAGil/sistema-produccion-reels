// camara.js: la cámara 2D del look. Se mueve de dos maneras y nada más:
//   - a golpes (saltos): cambia de sitio con la curva exacta y aterriza en una palabra (paneo de una columna, empuje a
//     un módulo, giro de 90 grados y parada, alejarse hasta ver el muro entero);
//   - deriva: un acercamiento lineal muy lento (del 3 al 6 % en el plano) para que nada esté quieto entre golpe y golpe.
// Nunca tiembla, nunca rebota, nunca da vueltas.
import { ANCHO, ALTO, lerp, exacta, limita } from './base.js';

/** { x, y, z, r }: el punto del mundo que cae en el centro de la pantalla, el zoom y el giro (radianes). */
export const cam = (x = 540, y = 960, z = 1, r = 0) => ({ x, y, z, r });
export const entre = (A, B, k) => ({ x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), z: A.z * Math.pow(B.z / A.z, k), r: lerp(A.r || 0, B.r || 0, k) });
/** Deriva lineal de a a b durante el plano (lt de 0 a T). */
export const deriva = (lt, T, a, b) => entre(a, b, limita(lt / Math.max(0.01, T)));
/** A golpes: pasos = [[t0, cam], [t1, cam], ...]; antes de t1 está en la primera; en cada ti llega (d s de viaje, con
 *  la curva exacta, aterrizando en ti). Encima se le puede sumar una deriva con mas (multiplica el zoom). */
export function saltos(t, pasos, d = 0.42, mas = 1) {
  let c = pasos[0][1];
  for (let i = 1; i < pasos.length; i++) {
    const [ti, ci] = pasos[i];
    const k = exacta((t - (ti - d)) / d);
    if (k <= 0) break;
    c = entre(c, ci, k);
  }
  return { ...c, z: c.z * mas };
}
/** Dibuja fn(g) con la cámara puesta. */
export function conCamara(g, c, fn) {
  g.save();
  g.translate(ANCHO / 2, ALTO / 2); g.rotate(c.r || 0); g.scale(c.z, c.z); g.translate(-c.x, -c.y);
  fn(g);
  g.restore();
}
/** Dónde cae en la pantalla un punto del mundo (para poner una nota que no se escala). */
export function aPantalla(c, x, y) {
  const dx = (x - c.x) * c.z, dy = (y - c.y) * c.z, co = Math.cos(c.r || 0), si = Math.sin(c.r || 0);
  return [ANCHO / 2 + dx * co - dy * si, ALTO / 2 + dx * si + dy * co];
}
