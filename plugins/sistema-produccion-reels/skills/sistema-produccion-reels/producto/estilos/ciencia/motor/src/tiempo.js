// tiempo.js: todo lo que se mueve sale del segundo t. Curvas de 0 a 1, lo que avanza desde un segundo, lo que salta al
// aparecer, el vaivén de lo que respira o flota, y el azar con semilla (siempre el mismo en el mismo fotograma).
import { limita } from './formas.js';

export const suave = (x) => { x = limita(x); return x * x * (3 - 2 * x); };
export const reboteSale = (x, s = 1.70158) => { x = limita(x) - 1; return 1 + (s + 1) * x * x * x + s * x * x; };
/** Curvas de 0 a 1: entra (arranca despacio), sale (frena), suave, rebote (se pasa y vuelve), seno, expo. */
export const curva = {
  entra: (x) => limita(x) ** 2, sale: (x) => 1 - (1 - limita(x)) ** 2, suave, rebote: reboteSale,
  expo: (x) => (x = limita(x), x === 1 ? 1 : 1 - Math.pow(2, -10 * x)), seno: (x) => 0.5 - 0.5 * Math.cos(Math.PI * limita(x)),
};
/** De 0 a 1, suave, desde t0 durante d segundos. t0 sin definir: ya está hecho. */
export const avance = (t, t0, d = 0.4) => t0 === undefined || t0 === null ? 1 : suave((t - t0) / d);
/** Lo que salta al aparecer: de 0 a 1 con un pequeño rebote, desde t0. Pásalo como p a las piezas. */
export const salta = (t, t0, d = 0.42) => t0 === undefined || t0 === null ? 1 : (t < t0 ? 0 : reboteSale((t - t0) / d, 2.2));
/** Un vaivén suave: amplitud a, f vueltas por segundo (respirar, flotar). */
export const flota = (t, a = 6, f = 0.6, ph = 0) => a * Math.sin(2 * Math.PI * f * t + ph);
/** Un golpe que dura d segundos desde t0: 0, sube a 1 y vuelve a 0 (un pulso, un apretón, un latido). */
export const pulso = (t, t0, d = 0.35) => t0 === undefined || t < t0 || t > t0 + d ? 0 : Math.sin(Math.PI * (t - t0) / d);
/** Escalonado: el segundo en que sale el elemento i de una serie que empieza en t0, uno cada paso segundos. */
export const escalon = (t0, i, paso = 0.12) => t0 + i * paso;
/** Azar con semilla: const r = azar(7); r() da de 0 a 1, siempre igual. */
export function azar(semilla) {
  let s = (semilla * 2654435761) >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
