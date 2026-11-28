// camara.js: la cámara del teatro. { x, y, z, r }: el punto de la tela en el centro de la pantalla, el zoom y el giro.
// La tela no se mueve nunca; la cámara sí: empuja despacio, viaja de lado por una tela larga y, en un golpe de la voz,
// da un zoom de golpe (golpe()). Las capas de atrás se mueven menos que la de delante (lo hace capa(), con prof).
import { ANCHO, ALTO, lerp } from './base.js';
import { curva } from './tiempo.js';

export const cam = (x = 540, y = 960, z = 1, r = 0) => ({ x, y, z, r });
/** Mezcla dos cámaras (k de 0 a 1). */
export const entre = (A, B, k) => ({ x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), z: A.z * Math.pow(B.z / A.z, k), r: lerp(A.r || 0, B.r || 0, k) });
/** De a a b durante el plano (lt: el segundo en el plano; T: lo que dura). Todo plano empuja o deriva un poco. */
export const deriva = (lt, T, a, b) => entre(a, b, curva.seno(lt / Math.max(0.01, T)));
/** El zoom de golpe en un acento de la voz (desde t0, d segundos): entra un 12 % de golpe y vuelve despacio. */
export function golpe(c, t, t0, d = 0.7, cuanto = 0.12) {
  if (t < t0 || t > t0 + d) return c;
  const u = (t - t0) / d, k = u < 0.12 ? curva.sale(u / 0.12) : 1 - curva.seno((u - 0.12) / 0.88);
  return { ...c, z: c.z * (1 + cuanto * k) };
}
/** La sacude un momento cuando algo cae (desde t0, d segundos, f px). */
export function sacude(c, t, t0, d = 0.3, f = 12) {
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
/** Dónde cae en la pantalla un punto de la tela (para poner encima un texto que no se escala). prof como en capa(). */
export function aPantalla(c, x, y, prof = 0) {
  const k = paralaje(c, prof);
  const dx = (x - k.x) * k.z, dy = (y - k.y) * k.z, co = Math.cos(k.r || 0), si = Math.sin(k.r || 0);
  return [ANCHO / 2 + dx * co - dy * si, ALTO / 2 + dx * si + dy * co];
}
/** La cámara que ve una capa a la profundidad prof (0: pegada a la tela; 1: lejos): se mueve menos. */
export function paralaje(c, prof = 0) {
  const k = 1 - 0.5 * prof;
  return { x: 540 + (c.x - 540) * k, y: 960 + (c.y - 960) * k, z: 1 + (c.z - 1) * k, r: (c.r || 0) * k };
}
