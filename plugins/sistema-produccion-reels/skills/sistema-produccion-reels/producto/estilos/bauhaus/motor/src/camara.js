// camara.js: la cámara del look. Un póster bauhaus no vuela: la cámara está casi quieta y, cuando se mueve, lo hace a
// golpes y en módulos enteros (de una celda de la rejilla a otra), con la curva del look. Tres movimientos:
//   empuje lento   todo el plano, del 0 al 8 % (deriva): el póster respira sin dejar de ser póster
//   salto          de un sitio a otro de la rejilla en 0,3 s (entre + golpe), en módulos enteros
//   golpe          un toque de 1,03 de zoom en un fotograma y vuelve (choque): cuando algo cae o la voz marca
import { ANCHO, ALTO, LOOK, M, io2, lerp, curva, limita } from './base.js';

/** { x, y, z, r }: el punto del mundo en el centro de la pantalla, el zoom y el giro (radianes). */
export const cam = (x = 540, y = 960, z = 1, r = 0) => ({ x, y, z, r });
export const entre = (A, B, k) => ({ x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), z: A.z * Math.pow(B.z / A.z, k), r: lerp(A.r || 0, B.r || 0, k) });
/** De a a b durante todo el plano (lt, el segundo en el plano; T, lo que dura), suave. */
export const deriva = (lt, T, a, b) => entre(a, b, curva.seno(lt / T));
/** Salta de a a b en t0 (0,3 s, io2). Para una serie de sitios, encadena: salto(t, t1, salto(t, t0, a, b), c). */
export const salto = (t, t0, a, b, d = 0.3) => entre(a, b, io2((t - t0) / d));
/** El golpe de cámara: zoom 1,03 en t0 y vuelve en 0,1 s; con dy, la hoja se sacude dy px hacia abajo. */
export function choque(c, t, t0, k = 0.03, dy = 3) {
  if (t < t0 || t > t0 + 0.12) return c;
  const u = 1 - (t - t0) / 0.12;
  return { ...c, z: c.z * (1 + k * u), y: c.y - dy * u };
}
/** Dibuja fn(g) con la cámara puesta. */
export function conCamara(g, c, fn) {
  g.save();
  g.translate(ANCHO / 2, ALTO / 2); g.rotate(c.r || 0); g.scale(c.z, c.z); g.translate(-c.x, -c.y);
  fn(g);
  g.restore();
}
/** Dónde cae en la pantalla un punto del mundo (para poner un rótulo fijo al lado de algo). */
export function aPantalla(c, x, y) {
  const dx = (x - c.x) * c.z, dy = (y - c.y) * c.z, co = Math.cos(c.r || 0), si = Math.sin(c.r || 0);
  return [ANCHO / 2 + dx * co - dy * si, ALTO / 2 + dx * si + dy * co];
}
