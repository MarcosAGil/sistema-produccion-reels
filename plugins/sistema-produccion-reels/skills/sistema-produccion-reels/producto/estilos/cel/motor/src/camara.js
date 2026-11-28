// camara.js: la cámara de un dibujo animado. Se mueve en doses como todo lo demás (el tiempo ya llega en doses), empuja
// despacio dentro del plano, da golpes de zoom en lo que la voz marca y se sacude cuando algo cae.
// La tinta pesa igual de cerca y de lejos: conCamara pone S.z y el pincel divide su grosor y su hervor entre el zoom.
//
//   cam(x, y, z, giro)                  el punto del mundo que queda en el centro, el zoom y el giro
//   deriva(lt, T, a, b)                 de la cámara a a la b durante el plano (todo plano se mueve un poco)
//   golpe(c, t, t0, k)                  un golpe de zoom (k = 0,08: un 8 % más cerca) que entra en 2 dibujos y se queda
//   sacude(c, t, t0, d, f)              tiembla f px durante d segundos desde t0
//   conCamara(c, fn)                    dibuja fn() con la cámara puesta
//   aPantalla(c, x, y)                  dónde cae en la pantalla un punto del mundo (para poner un rótulo encima)
import { S, W, H, lerp, curva, hs } from './base.js';

export const cam = (x = 540, y = 960, z = 1, giro = 0) => ({ x, y, z, giro });
export const entre = (A, B, k) => ({ x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), z: A.z * Math.pow(B.z / A.z, k), giro: lerp(A.giro || 0, B.giro || 0, k) });
export const deriva = (lt, T, a, b) => entre(a, b, curva.seno(lt / T));
export function golpe(c, t, t0, k = 0.08) {
  if (t < t0) return c;
  const u = Math.min(1, (t - t0) / (2 / 12));
  return { ...c, z: c.z * (1 + k * curva.rebote(u, 3)) };
}
export function sacude(c, t, t0, d = 0.3, f = 12) {
  if (t < t0 || t > t0 + d) return c;
  const k = 1 - (t - t0) / d, b = Math.floor(t * 24);
  return { ...c, x: c.x + f * k * (hs(b, 1) * 2 - 1), y: c.y + f * k * (hs(b, 2) * 2 - 1) };
}
export function conCamara(c, fn) {
  const g = S.g, z0 = S.z;
  g.save();
  g.translate(W / 2, H / 2); g.rotate(c.giro || 0); g.scale(c.z, c.z); g.translate(-c.x, -c.y);
  S.z = c.z;
  try { fn(g); } finally { S.z = z0; g.restore(); }
}
export function aPantalla(c, x, y) {
  const dx = (x - c.x) * c.z, dy = (y - c.y) * c.z, co = Math.cos(c.giro || 0), si = Math.sin(c.giro || 0);
  return [W / 2 + dx * co - dy * si, H / 2 + dx * si + dy * co];
}
