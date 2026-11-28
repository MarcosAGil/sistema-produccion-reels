// camara.js: la cámara del look y el tiempo de la voz.
//
// Una cámara es { x, y, z, r }: el punto (x, y) del dibujo que queda en el centro de la pantalla (540, 960), su zoom z y
// un giro r pequeño (en radianes; una rasqueta que acompaña puede rodar 0,02). El cartel se filma: el papel, su textura
// y su registro se acercan con él.
//
// En cada plano: camara: quieta(...), acerca(...), aleja(...), paneo(...), claves(...), o una función (lt, u) => cam.
// Movimientos con sentido en este look (la guía los explica): acompañar a la rasqueta, cenital quieto sobre la hoja
// entera, alejarse de golpe cuando se levanta la pantalla, empujar hacia la banda de información, cruzar una silueta.
import { W, H, limita, lerp, curva, azar } from './base.js';

// la voz: en un proyecto, el motor sirve /escena/voz.js (v.t('palabra'), v.frase(2), v.duracion...). Sin voz (la hoja
// de muestras) v es null y los planos usan sus segundos escritos a mano.
export const v = await (async () => { try { return (await import('/escena/voz.js')).v; } catch { return null; } })();
/** Cuándo se dice una palabra (la primera vez que suena; n para la n-ésima), o un segundo de reserva sin voz. */
export const cuando = (palabra, reserva, n) => { if (!v) return reserva; try { return v.t(palabra, n); } catch { return reserva; } };

const C = (c) => ({ x: c.x ?? 540, y: c.y ?? 960, z: c.z ?? 1, r: c.r ?? 0 });
export const cam = (x = 540, y = 960, z = 1, r = 0) => ({ x, y, z, r });
/** Fija, con una deriva mínima (un 2 % de zoom en el plano) para que el cartel nunca esté muerto. */
export const quieta = (x = 540, y = 960, z = 1) => (lt, u) => C({ x, y, z: z * (1 + 0.02 * u) });
/** Se acerca al punto [x, y]: de z0 a z1 a lo largo del plano. */
export const acerca = ([x, y], z0 = 1, z1 = 1.12) => (lt, u) => { const k = curva.seno(u); return C({ x: lerp(540, x, k), y: lerp(960, y, k), z: z0 * Math.pow(z1 / z0, k) }); };
/** Se aleja desde [x, y] (de z0 a z1) hasta ver la hoja entera. Rápido al principio (el «levantar la pantalla»). */
export const aleja = ([x, y], z0 = 1.3, z1 = 1) => (lt, u) => { const k = curva.sale(u); return C({ x: lerp(x, 540, k), y: lerp(y, 960, k), z: z0 * Math.pow(z1 / z0, k) }); };
/** De un punto a otro con el mismo zoom (acompañar a la rasqueta, recorrer una fila). */
export const paneo = ([x0, y0], [x1, y1], z = 1.1, r = 0) => (lt, u) => { const k = curva.seno(u); return C({ x: lerp(x0, x1, k), y: lerp(y0, y1, k), z, r: r * (k - 0.5) }); };
/** Por claves en segundos del plano: claves([[0, { x, y, z }], [1.2, { x, y, z }]]). */
export const claves = (ks) => (lt) => {
  if (lt <= ks[0][0]) return C(ks[0][1]);
  for (let i = 0; i < ks.length - 1; i++) {
    const [t0, a] = ks[i], [t1, b] = ks[i + 1];
    if (lt <= t1) { const k = curva.suave((lt - t0) / (t1 - t0)), A = C(a), B = C(b); return { x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), z: A.z * Math.pow(B.z / A.z, k), r: lerp(A.r, B.r, k) }; }
  }
  return C(ks[ks.length - 1][1]);
};
/** Un empujón de zoom en el segundo t0 del plano (sube y vuelve): se suma a z. */
export const empujon = (lt, t0, cuanto = 0.05, dura = 0.45) => (lt < t0 ? 0 : cuanto * Math.sin(Math.PI * limita((lt - t0) / dura)));
/** Una sacudida en t0 (el golpe de la prensa, el registro que encaja): [dx, dy] en px que se apaga en dura. */
export function golpe(lt, t0, fuerza = 14, dura = 0.25) {
  const k = lt - t0; if (k < 0 || k > dura) return [0, 0];
  const r = azar('golpe', Math.floor(lt * 30)), a = fuerza * (1 - k / dura);
  return [(r() - 0.5) * 2 * a, (r() - 0.5) * 2 * a];
}
/** Pone la cámara en el lienzo (lo hace main.js). */
export function ponCamara(g, c) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.translate(W / 2, H / 2); g.rotate(c.r || 0); g.scale(c.z, c.z); g.translate(-c.x, -c.y);
}
/** Dónde cae en la pantalla un punto del dibujo. */
export function aPantalla(c, x, y) {
  const dx = (x - c.x) * c.z, dy = (y - c.y) * c.z, co = Math.cos(c.r || 0), si = Math.sin(c.r || 0);
  return [W / 2 + dx * co - dy * si, H / 2 + dx * si + dy * co];
}
/** Dibuja fn(g) en coordenadas de pantalla (sin la cámara): un rótulo que no debe crecer con el zoom. */
export function enPantalla(g, fn) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); fn(g); g.restore(); }
