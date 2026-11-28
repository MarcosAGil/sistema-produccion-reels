// camara.js: la cámara del look. Una cámara es { x, y, z, r }: el punto del mundo en el centro de la pantalla, el zoom
// y el giro. El fondo (cielo, sol, rejilla) se pinta en la pantalla y se mueve solo (la rejilla corre hacia la cámara);
// las cosas se pintan dentro de conCamara y la cámara empuja o deriva sobre ellas.
import { ANCHO, ALTO, lerp, curva } from './base.js';

export const cam = (x = 540, y = 960, z = 1, r = 0) => ({ x, y, z, r });
/** Mezcla dos cámaras (k de 0 a 1). */
export const entre = (A, B, k) => ({ x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), z: A.z * Math.pow(B.z / A.z, k), r: lerp(A.r || 0, B.r || 0, k) });
/** De a a b durante el plano (lt: el segundo en el plano; T: lo que dura). Todo plano empuja o deriva un poco. */
export const deriva = (lt, T, a, b) => entre(a, b, curva.seno(lt / Math.max(0.001, T)));
/** El golpe del look: llega de b a a en d segundos desde t0 y frena en seco (un titular que cae, una cifra). */
export const golpe = (t, t0, a, b, d = 0.45) => entre(a, b, curva.expo((t - t0) / d));
/** La sacude un momento cuando algo cae (desde t0, d segundos, f px). */
export function sacude(c, t, t0, d = 0.3, f = 14) {
  const k = t < t0 || t > t0 + d ? 0 : 1 - (t - t0) / d;
  return { ...c, x: c.x + f * k * Math.sin(t * 91), y: c.y + f * k * Math.cos(t * 77) };
}
/** Dibuja fn(g) con la cámara puesta. */
export function conCamara(g, c, fn) {
  g.save();
  g.translate(ANCHO / 2, ALTO / 2); g.rotate(c.r || 0); g.scale(c.z, c.z); g.translate(-c.x, -c.y);
  fn(g);
  g.restore();
}
/** Dónde cae en la pantalla un punto del mundo (para poner encima un texto que no se escala). */
export function aPantalla(c, x, y) {
  const dx = (x - c.x) * c.z, dy = (y - c.y) * c.z, co = Math.cos(c.r || 0), si = Math.sin(c.r || 0);
  return [ANCHO / 2 + dx * co - dy * si, ALTO / 2 + dx * si + dy * co];
}
