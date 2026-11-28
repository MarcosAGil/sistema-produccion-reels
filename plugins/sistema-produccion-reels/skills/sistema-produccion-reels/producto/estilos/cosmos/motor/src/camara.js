// camara.js: la cámara del look cosmos y sus capas. Una cámara es { x, y, z, r }: el punto del mundo en el centro de la
// pantalla, el zoom y el giro. El look se mueve siempre: una deriva lenta (la fuente: 24 px en 4 s) o un empuje del
// 10 al 20 %, y las capas del fondo se mueven menos que las de delante (paralaje).
import { lerp, curva, ANCHO, ALTO } from './base.js';

export const cam = (x = 540, y = 960, z = 1, r = 0) => ({ x, y, z, r });
/** Mezcla dos cámaras (k de 0 a 1); el zoom, en escala geométrica. */
export const entre = (A, B, k) => ({ x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), z: A.z * Math.pow(B.z / A.z, k), r: lerp(A.r || 0, B.r || 0, k) });
/** De a a b durante el plano (lt: el segundo en el plano; T: lo que dura). Todo plano deriva o empuja. */
export const deriva = (lt, T, a, b) => entre(a, b, curva.seno(lt / Math.max(0.01, T)));
/** La sacude un momento cuando algo cae (desde t0, d segundos, f px). */
export function sacude(c, t, t0, d = 0.3, f = 12) {
  const k = t < t0 || t > t0 + d ? 0 : 1 - (t - t0) / d;
  return { ...c, x: c.x + f * k * Math.sin(t * 91), y: c.y + f * k * Math.cos(t * 77) };
}
/** El latido del remate en la cámara: un acercamiento de golpe que vuelve (escala de latido() de base.js). */
export const conLatido = (c, escala) => ({ ...c, z: c.z * escala });
/** Dibuja fn(g) con la cámara puesta. */
export function conCamara(g, c, fn) {
  g.save();
  g.translate(ANCHO / 2, ALTO / 2); g.rotate(c.r || 0); g.scale(c.z, c.z); g.translate(-c.x, -c.y);
  fn(g);
  g.restore();
}
/** La cámara de una capa: k 1 es la capa de la cosa; 0,2 el fondo lejano (casi quieto); 1,4 lo que pasa por delante. */
export const capa = (c, k) => ({ x: 540 + (c.x - 540) * k, y: 960 + (c.y - 960) * k, z: Math.pow(c.z, k), r: (c.r || 0) * k });
/** Dibuja fn(g) en la capa k de la cámara c (paralaje). */
export const enCapa = (g, c, k, fn) => conCamara(g, capa(c, k), fn);
/** Dónde cae en la pantalla un punto del mundo (para poner encima un rótulo que no se escala). */
export function aPantalla(c, x, y) {
  const dx = (x - c.x) * c.z, dy = (y - c.y) * c.z, co = Math.cos(c.r || 0), si = Math.sin(c.r || 0);
  return [ANCHO / 2 + dx * co - dy * si, ALTO / 2 + dx * si + dy * co];
}

// ============ CÓMO LLEGAN LAS COSAS (la firma del movimiento del look) ============
/** Dibuja fn(g) entrando desde un lado con giro, como caen los cuerpos de la fuente (760 px y 40° de lado, back.out
 *  1,25). p: de 0 a 1 (usa llega(t, t0)). o: { lado: -1 izquierda, 1 derecha, 0 desde arriba; dist; giro (grados);
 *  x, y: el centro de la cosa (para el giro) }. */
export function entrando(g, p, o, fn) {
  const { lado = -1, dist = 760, giro = 40, x = 540, y = 960 } = o;
  const q = 1 - p;
  g.save();
  if (lado === 0) g.translate(0, -dist * q); else g.translate(lado * dist * q, 0);
  g.translate(x, y); g.rotate(((lado || 1) * giro * q * Math.PI) / 180); g.translate(-x, -y);
  if (p > 0 || q < 1) fn(g);
  g.restore();
}
/** Dibuja fn(g) creciendo desde su centro (x, y) con escala s (usa salta(t, t0)). Con s 0 no dibuja nada. */
export function creciendo(g, s, x, y, fn) {
  if (s <= 0.001) return;
  g.save(); g.translate(x, y); g.scale(s, s); g.translate(-x, -y); fn(g); g.restore();
}
