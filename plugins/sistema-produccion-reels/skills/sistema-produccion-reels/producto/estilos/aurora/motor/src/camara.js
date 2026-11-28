// camara.js: la cámara del look aurora. Lenta y continua: empuja o deriva en seno durante el plano, y las capas se
// mueven distinto según su profundidad (parallax), que es lo que hace que las tarjetas de cristal floten.
//   c = { x, y, z, r }: el punto del mundo en el centro de la pantalla, el zoom y el giro (en radianes)
import { ANCHO, ALTO, lerp, curva, limita } from './base.js';

export const cam = (x = 540, y = 960, z = 1, r = 0) => ({ x, y, z, r });
/** Mezcla dos cámaras (k de 0 a 1). */
export const entre = (A, B, k) => ({ x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), z: A.z * Math.pow(B.z / A.z, k), r: lerp(A.r || 0, B.r || 0, k) });
/** De a a b durante el plano, en seno (lt: el segundo en el plano; T: lo que dura). Todo plano empuja o deriva. */
export const deriva = (lt, T, a, b) => entre(a, b, curva.seno(lt / Math.max(0.01, T)));
/** Una cámara que llega frenando (en d segundos desde t0) a b desde a: para cuando entra lo importante. */
export const llega = (t, t0, d, a, b) => entre(a, b, curva.sale(limita((t - t0) / d)));

/** Dibuja fn(g) con la cámara puesta. prof: la profundidad de la capa (1: la de la cosa; 0,6: más lejos, se mueve
 *  menos; 1,4: más cerca, se mueve más). Con varias capas a distinta prof sale el parallax del look. */
export function conCamara(g, c, fn, prof = 1) {
  const z = Math.pow(c.z, prof), cx = 540 + (c.x - 540) * prof, cy = 960 + (c.y - 960) * prof;
  g.save();
  g.translate(ANCHO / 2, ALTO / 2); g.rotate((c.r || 0) * prof); g.scale(z, z); g.translate(-cx, -cy);
  fn(g);
  g.restore();
}
/** Dónde cae en la pantalla un punto del mundo (para poner encima un texto que no se escala). */
export function aPantalla(c, x, y, prof = 1) {
  const z = Math.pow(c.z, prof), cx = 540 + (c.x - 540) * prof, cy = 960 + (c.y - 960) * prof;
  const dx = (x - cx) * z, dy = (y - cy) * z, co = Math.cos((c.r || 0) * prof), si = Math.sin((c.r || 0) * prof);
  return [ANCHO / 2 + dx * co - dy * si, ALTO / 2 + dx * si + dy * co];
}

/** Ladea (tuerce) lo que dibuje fn alrededor de un punto: una esquina, una bisagra, la base de algo que se cae. ang en
 *  radianes (negativo: hacia la izquierda). Va dentro de conCamara, con las medidas del mundo. */
export function ladea(g, x, y, ang, fn) {
  g.save(); g.translate(x, y); g.rotate(ang); g.translate(-x, -y); fn(g); g.restore();
}
/** Dónde queda el punto (px, py) después de ladearlo ang alrededor de (x, y): para colgarle algo a lo ladeado. */
export function ladeado(x, y, ang, px, py) {
  const dx = px - x, dy = py - y, c = Math.cos(ang), s = Math.sin(ang);
  return [x + dx * c - dy * s, y + dx * s + dy * c];
}
