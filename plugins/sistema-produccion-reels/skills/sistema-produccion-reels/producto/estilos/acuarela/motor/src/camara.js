// camara.js: la cámara del look. La imagen es UNA hoja pintada: se corta poco. La cámara se acerca despacio a un
// detalle, se aleja para enseñar el todo o viaja de lado por un mundo seguido; nunca da golpes ni tiembla.
//   cam(x, y, z, r)              el punto del mundo en el centro de la pantalla, el zoom y el giro
//   entre(A, B, k), deriva(lt, T, A, B)   mezclar dos cámaras; ir de A a B durante el plano (todo plano se mueve un poco)
//   recorrido(lt, T, [A, B, C...])        un viaje por varias paradas (un travelling lateral, una panorámica vertical)
//   conCamara(g, c, fn), aPantalla(c, x, y)
import { ANCHO, ALTO, lerp, curva, limita } from './base.js';

export const cam = (x = 540, y = 960, z = 1, r = 0) => ({ x, y, z, r });
export const entre = (A, B, k) => ({ x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), z: A.z * Math.pow(B.z / A.z, k), r: lerp(A.r || 0, B.r || 0, k) });
/** De A a B durante el plano, con un seno (arranca y llega despacio). */
export const deriva = (lt, T, A, B) => entre(A, B, curva.seno(lt / T));
/** Por varias paradas, el mismo tiempo en cada tramo, seguido y suave. */
export function recorrido(lt, T, paradas) {
  const n = paradas.length - 1; if (n < 1) return paradas[0];
  const k = curva.seno(limita(lt / T)) * n, i = Math.min(n - 1, Math.floor(k));
  return entre(paradas[i], paradas[i + 1], k - i);
}
export function conCamara(g, c, fn) {
  g.save();
  g.translate(ANCHO / 2, ALTO / 2); g.rotate(c.r || 0); g.scale(c.z, c.z); g.translate(-c.x, -c.y);
  fn(g);
  g.restore();
}
export function aPantalla(c, x, y) {
  const dx = (x - c.x) * c.z, dy = (y - c.y) * c.z, co = Math.cos(c.r || 0), si = Math.sin(c.r || 0);
  return [ANCHO / 2 + dx * co - dy * si, ALTO / 2 + dx * si + dy * co];
}

/** La deriva que no se para: de A a B durante el plano, arrancando suave y llegando SIN frenar (la cámara sigue
 *  viva hasta el corte), con una respiración leve de zoom (±1,5 %) encima. Es la cámara por defecto de un plano de
 *  acuarela: con ella nunca hay más de 1,5 s quieto aunque lo pintado ya esté terminado. */
export function vaiven(lt, T, A, B, o = {}) {
  // arranca acelerando el primer 25 % y luego sigue a velocidad constante hasta el final (f(1) = 1, sin frenar)
  const k = limita(lt / T), a = 0.25, v = 1 / (1 - a / 2), f = k < a ? (v * k * k) / (2 * a) : v * (k - a / 2);
  const c = entre(A, B, f), resp = 1 + (o.respira ?? 0.015) * Math.sin(lt * 1.3 + (o.fase ?? 0));
  return { ...c, z: c.z * resp };
}
/** Empuje de cámara: se acerca a (x, y) de z0 a z1 durante el plano, a velocidad constante. */
export const empuje = (lt, T, x, y, z0 = 1, z1 = 1.25) => entre(cam(x, y, z0), cam(x, y, z1), limita(lt / T));
