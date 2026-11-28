// movimiento.js: cómo se mueve el look. Todo se asienta con un muelle (sin estado: cualquier fotograma sale solo) y
// luego se queda quieto. Las cosas CAEN en su sitio, SUBEN en onda por la diagonal, SE ABREN sobre su bisagra y SE
// DESLIZAN. Nada tiembla ni hierve.
//
// Adaptado de «animate» (cth9191, MIT: estilos/isometrico/LICENCIA-animate.txt).
import { L, lerp, limita, mod } from './trazo.js';
import { grupo } from './proyeccion.js';

/** Un muelle: de 0 a 1 desde t0, con un pequeño pasarse y volver. k: rigidez (más, más rápido); amort: 0,3 bota mucho,
    0,9 tranquilo (menos de 1). */
export function muelle(t, t0, o = {}) {
  if (t0 == null) return 1;
  if (t <= t0) return 0;
  const w0 = Math.sqrt(o.k ?? 170), z = Math.min(0.98, o.amort ?? 0.5), wd = w0 * Math.sqrt(1 - z * z), s = t - t0;
  return 1 - Math.exp(-z * w0 * s) * (Math.cos(wd * s) + (z * w0 / wd) * Math.sin(wd * s));
}
/** Un golpe: de 0 a +1 y vuelve a 0 bailando (aplastarse al caer, una antena que se balancea). */
export function golpe(t, t0, o = {}) {
  if (t0 == null || t <= t0) return 0;
  const w0 = Math.sqrt(o.k ?? 260), z = Math.min(0.98, o.amort ?? 0.3), wd = w0 * Math.sqrt(1 - z * z), s = t - t0;
  return Math.exp(-z * w0 * s) * Math.sin(wd * s);
}
export const muelleA = (t, t0, a, b, o) => lerp(a, b, muelle(t, t0, o));
/** Lo que le falta a algo que cae desde «alto» para llegar a su sitio (súmalo a su z). Antes de t0 no está (Infinity). */
export const cae = (t, t0, alto = 220, o = {}) => (t < t0 ? Infinity : (1 - muelle(t, t0, { k: 160, amort: 0.58, ...o })) * alto);
/** ¿Se ve ya? (para no dibujar lo que aún no ha caído) */
export const esta = (t, t0) => t >= t0;
/** El retraso de la pieza (i, j) de una rejilla que sube en onda por la diagonal: paso segundos entre una y la siguiente. */
export const onda = (t0, i, j, paso = 0.028) => t0 + (i + j) * paso;
/** Una luz que se enciende y se apaga (cada «periodo» segundos). */
export const parpadea = (t, periodo = 1, fase = 0) => mod(t + fase, periodo) < periodo / 2;
/** Un vaivén muy pequeño (la vida en reposo: respirar, una hoja). */
export const vaiven = (t, a = 3, f = 0.5, fase = 0) => a * Math.sin(2 * Math.PI * f * t + fase);
/** De 0 a 1 a velocidad constante entre t0 y t0 + d (un punto que viaja, una barra que se llena). */
export const tramo = (t, t0, d) => limita((t - t0) / d);
/** El segundo del vídeo ahora mismo (lo pone main.js en cada fotograma). */
export const ahora = () => L.t;
/** Lo que aparece creciendo en su sitio con un muelle (lo que no cae: un cartel, una burbuja, una pieza que brota):
    escala todo lo que dibuja fn() desde centro (un punto del mundo, su base). Antes de t0 no se dibuja. */
export function aparece(t, t0, centro, fn, o = {}) {
  if (t0 != null && t < t0) return;
  const s = t0 == null ? 1 : muelle(t, t0, { k: o.k ?? 200, amort: o.amort ?? 0.55 });
  if (s <= 0.01) return;
  return grupo({ centro, escala: Math.max(0.01, s) }, fn);
}
/** Lo que llega montándose pieza a pieza (un mueble, una pila, un edificio): el segundo en que cae la pieza i de n,
    repartidas entre t0 y t1. Úsalo con cae(t, monta(i, ...)) y dibuja las piezas en orden de pintor. */
export const monta = (i, t0, t1, n) => t0 + ((t1 - t0) * i) / Math.max(1, n - 1);

// ------------------------------------------------------------------ las formas de mover del look (1.2.0)
// La 1.1 solo dejaba caer las cosas y se quedaba quieta: la puerta medía 5 a 7 de movimiento (los demás looks, 15 a
// 40). Ahora, en cada plano pasa algo al menos cada 1,5 s: se monta, se despieza, se traza, encaja, cuenta o viaja.

/** Encaja: llega a su sitio con un pequeño rebote (más vivo que muelle). De 0 a 1, pasándose un poco. */
export const encaja = (t, t0, o = {}) => muelle(t, t0, { k: o.k ?? 260, amort: o.amort ?? 0.34 });
/** Por capas: lo que le falta a la capa i para llegar, cayendo una detrás de otra desde t0 (paso segundos entre una y
    la siguiente). Antes de su momento no está (Infinity): if (isFinite(dz)) se dibuja. */
export const porCapas = (t, t0, i, paso = 0.16, alto = 170) => cae(t, t0 + i * paso, alto, { k: 210, amort: 0.42 });
/** Despiece: de 0 (montado) a 1 (separado) desde tAbre y de vuelta a 0 desde tCierra (si se dice). Multiplica por la
    separación de cada pieza: pieza i a vsc(eje, i * hueco * despiece(...)). */
export function despiece(t, tAbre, tCierra, o = {}) {
  const a = muelle(t, tAbre, { k: o.k ?? 120, amort: o.amort ?? 0.6 });
  return tCierra == null ? a : a * (1 - encaja(t, tCierra));
}
/** Un latido: algo que crece un poco y vuelve (para señalar sin mover de sitio). De 1 a 1 + a, una vez, desde t0. */
export const latido = (t, t0, a = 0.08) => 1 + a * Math.max(0, golpe(t, t0, { k: 200, amort: 0.35 }));
