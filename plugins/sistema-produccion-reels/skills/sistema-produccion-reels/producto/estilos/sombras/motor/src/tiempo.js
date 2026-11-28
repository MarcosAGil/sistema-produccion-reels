// tiempo.js: cómo se mueve el teatro. Curvas de 0 a 1, lo que llega en su palabra y, sobre todo, lo propio del look:
// la mano que tiembla (toda marioneta está sostenida), las piezas sueltas que se columpian en su remache, la pieza que
// se pega a la tela (llega grande y borrosa y se enfoca) y la que se despega (crece, se emborrona y se va).
import { LOOK, limita, lerp, suave, ruido, TAU } from './base.js';

/** Curvas de 0 a 1: entra (arranca despacio), sale (frena), suave, rebote (se pasa y vuelve), seno. */
export const curva = {
  entra: (x) => limita(x) ** 2,
  sale: (x) => 1 - (1 - limita(x)) ** 2,
  suave,
  rebote: (x, s = 1.70158) => { x = limita(x) - 1; return 1 + (s + 1) * x * x * x + s * x * x; },
  seno: (x) => 0.5 - 0.5 * Math.cos(Math.PI * limita(x)),
};
/** De 0 a 1, suave, desde t0 durante d segundos. */
export const avance = (t, t0, d = 0.4) => suave((t - t0) / d);
/** Lo que salta al aparecer: 0 antes de t0; luego de 0 a 1 con un pequeño rebote. */
export const salta = (t, t0, d = 0.42) => (t < t0 ? 0 : curva.rebote((t - t0) / d, 2.2));
/** Un vaivén: amplitud a, f vueltas por segundo. */
export const flota = (t, a = 6, f = 0.6, fase = 0) => a * Math.sin(TAU * f * t + fase);
/** Un golpe de d segundos desde t0: 0, sube a 1 y vuelve a 0. */
export const pulso = (t, t0, d = 0.35) => (t < t0 || t > t0 + d ? 0 : Math.sin((Math.PI * (t - t0)) / d));
/** El segundo en que sale el elemento i de una serie que empieza en t0, uno cada paso segundos. */
export const escalon = (t0, i, paso = 0.12) => t0 + i * paso;
/** El tiempo del look (LOOK.paso 2: en doses). */
export const aPaso = (t) => (LOOK.paso > 1 ? Math.floor((t * 60) / LOOK.paso) * LOOK.paso / 60 : t);
/** El tiempo de lo que se cambia a mano (llamas, agua, lluvia): 12 dibujos por segundo. */
export const a12 = (t) => Math.floor(t * 12 + 1e-6) / 12;

/** El temblor de la mano que sostiene la marioneta: { x, y, r } de unos px y unas centésimas de radián, lento.
 *  fuerza 1 normal; 2 o 3 con tensión (miedo, prisa, algo que pesa). Cada marioneta con su semilla. */
export function temblor(t, semilla = 1, fuerza = 1) {
  const f = fuerza;
  return { x: 3.2 * f * ruido(t * 1.3, semilla), y: 2.4 * f * ruido(t * 1.1, semilla + 7), r: 0.018 * f * ruido(t * 0.9, semilla + 3) };
}
/** Una pieza suelta que se columpia en su remache (borla, pierna colgando, cartel de un hilo): el ángulo en radianes.
 *  Desde el golpe t0 oscila con amplitud a, f vueltas por segundo, y se calma (amort por segundo). Antes de t0, un
 *  vaivén pequeño de la mano. */
export function pendulo(t, t0 = 0, a = 0.35, f = 1.1, amort = 2.2, semilla = 1) {
  const base = 0.03 * ruido(t * 1.4, semilla);
  if (t < t0) return base;
  const u = t - t0;
  return base + a * Math.exp(-amort * u) * Math.sin(TAU * f * u);
}
/** Pegarse a la tela: de 1 (lejos de la tela, junto a la lámpara: grande y borrosa) a 0 (pegada, nítida) en d
 *  segundos desde t0. Antes de t0 vale 1 (aún no se ve: dibújala con alfa 0 o fuera). Se usa como o.despega de capa(). */
export function pega(t, t0, d = 0.5) { return t < t0 ? 1 : 1 - curva.sale((t - t0) / d); }
/** Despegarse: de 0 (pegada) a 1 (ida hacia la lámpara) en d segundos desde t0. */
export function despega(t, t0, d = 0.9) { return t < t0 ? 0 : curva.entra((t - t0) / d); }
/** La fase de un paso al andar (0 a 1 por zancada): para persona({ paso }). */
export const zancada = (t, porSegundo = 1.6) => (t * porSegundo) % 1;
/** Ida y vuelta entre a y b, con pausas en los extremos (una pieza que va y viene en su varilla). */
export function vaiven(t, a, b, periodo = 2) { const u = (t / periodo) % 2, k = u < 1 ? u : 2 - u; return lerp(a, b, curva.seno(k)); }
