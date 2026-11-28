// camara.js: la cámara del look riso y el tiempo de la voz.
//
// Una cámara es { x, y, z }: el punto (x, y) del mundo que queda en el centro de la pantalla (540, 960), con zoom z. El mundo de un plano mide lo que quieras; lo normal es dibujarlo en 1080 × 1920 y mirar a su centro.
// La trama va pegada al dibujo: si la cámara se acerca, los puntos crecen con él (como filmar una lámina impresa).
// Todo va a doses (12 veces por segundo): la cámara también avanza a saltitos, como el resto del dibujo.
//
// En cada plano: camara: quieta(...), acerca(...), paneo(...), claves(...), o una función (lt, u) => { x, y, z }.
// A cualquiera se le suma un empujón (empujon) o una sacudida (golpe) en un segundo concreto.
import { clamp, lerp, curva, azar } from './base.js';

// la voz: en un proyecto, el motor sirve /escena/voz.js (v.t('palabra'), v.frase(2), v.duracion...). Sin voz (la hoja
// de muestras, abrir la plantilla sola) v es null y los planos usan sus segundos escritos a mano.
export const v = await (async () => { try { return (await import('/escena/voz.js')).v; } catch { return null; } })();
// cuándo se dice una palabra, o un segundo de reserva si no hay voz: cuando('caja', 1.2)
export const cuando = (palabra, reserva, n) => { if (!v) return reserva; try { return v.t(palabra, n); } catch { return reserva; } };

const C = (c) => ({ x: c.x ?? 540, y: c.y ?? 960, z: c.z ?? 1, r: c.r ?? 0 });
// una cámara fija (con una deriva mínima para que la lámina nunca esté muerta: 1,5 % de zoom en el plano)
export const quieta = (x = 540, y = 960, z = 1) => (lt, u) => C({ x, y, z: z * (1 + 0.015 * u) });
// se acerca (o se aleja) del punto [x, y]: de z0 a z1 a lo largo del plano, suave
export const acerca = ([x, y], z0 = 1, z1 = 1.12, fn = curva.suave) => (lt, u) => C({ x: lerp(540, x, fn(u)), y: lerp(960, y, fn(u)), z: lerp(z0, z1, fn(u)) });
export const aleja = ([x, y], z0 = 1.25, z1 = 1) => (lt, u) => C({ x: lerp(x, 540, curva.suave(u)), y: lerp(y, 960, curva.suave(u)), z: lerp(z0, z1, curva.sale(u)) });
// paneo de un punto a otro con el mismo zoom
export const paneo = ([x0, y0], [x1, y1], z = 1.1) => (lt, u) => C({ x: lerp(x0, x1, curva.suave(u)), y: lerp(y0, y1, curva.suave(u)), z });
// por claves de tiempo (segundos del plano): claves([[0, { x, y, z }], [1.2, { x, y, z }], ...])
export const claves = (ks) => (lt) => {
  if (lt <= ks[0][0]) return C(ks[0][1]);
  for (let i = 0; i < ks.length - 1; i++) {
    const [t0, a] = ks[i], [t1, b] = ks[i + 1];
    if (lt <= t1) { const k = curva.suave((lt - t0) / (t1 - t0)), A = C(a), B = C(b); return { x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), z: lerp(A.z, B.z, k), r: lerp(A.r, B.r, k) }; }
  }
  return C(ks[ks.length - 1][1]);
};
// un empujón de zoom en el segundo t0 del plano (sube y vuelve): se suma a z
export const empujon = (lt, t0, cuanto = 0.06, dura = 0.5) => (lt < t0 ? 0 : cuanto * Math.sin(Math.PI * clamp((lt - t0) / dura)));
// una sacudida en t0 (un golpe, un sello que cae): [dx, dy] en píxeles, se apaga en dura
export function golpe(lt, t0, fuerza = 18, dura = 0.33) {
  const k = lt - t0; if (k < 0 || k > dura) return [0, 0];
  const R = azar('golpe', Math.floor(lt * 12)), a = fuerza * (1 - k / dura);
  return [R.n(a), R.n(a)];
}
// aplica la cámara al lienzo (lo hace main.js). Sin giro: las capas de la imprenta solo leen zoom y posición del
// lienzo; lo que tenga que girar se gira en su capa (T.rot) o en sus puntos (mueve()).
export function ponCamara(g, c) {
  g.setTransform(c.z, 0, 0, c.z, 540 - c.x * c.z, 960 - c.y * c.z);
}
