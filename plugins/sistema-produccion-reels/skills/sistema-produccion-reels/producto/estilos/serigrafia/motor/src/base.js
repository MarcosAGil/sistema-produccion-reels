// base.js: cuentas, tiempos, azar con semilla y color. Ingredientes sin dibujo; los usan todas las piezas.
//
// Reglas (estilos/CONTRATO-LOOK.md):
//   - Todo sale del segundo t. Nada se guarda de un fotograma al siguiente (se dibujan sueltos y sin orden).
//   - Azar siempre con semilla: azar(7)() da lo mismo en cada fotograma. Nunca Math.random() ni el reloj.
//   - En serigrafía nada se desvanece: lo que aparece lo hace con una pasada (tira) o de golpe (sello). Por eso aquí
//     no hay ninguna curva de opacidad.

export const W = 1080, H = 1920;

export const limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
/** Curvas de 0 a 1. La rasqueta NO usa curvas (va lineal); la cámara y lo que se mueve en el dibujo, sí. */
export const curva = {
  lineal: (x) => limita(x),
  entra: (x) => limita(x) ** 2,
  sale: (x) => 1 - (1 - limita(x)) ** 2,
  suave: (x) => { x = limita(x); return x * x * (3 - 2 * x); },
  seno: (x) => 0.5 - 0.5 * Math.cos(Math.PI * limita(x)),
  rebote: (x, s = 1.70158) => { x = limita(x) - 1; return 1 + (s + 1) * x * x * x + s * x * x; },
};
/** Lo que lleva una pasada de rasqueta desde t0, en d segundos: LINEAL (una rasqueta no acelera ni frena). */
export const tira = (t, t0, d = 0.45) => limita((t - t0) / d);
/** De 0 a 1 suave desde t0 durante d (para la cámara y para lo que se mueve dentro del dibujo). */
export const avance = (t, t0, d = 0.4) => curva.suave((t - t0) / d);
/** Lo que sale de golpe (un sello): 0 antes de t0 y 1 desde t0. Con prensa(t, t0) se le da el golpe de prensa (escala). */
export const deGolpe = (t, t0) => (t >= t0 ? 1 : 0);
/** El golpe de prensa de un sello: 1,06 en el primer fotograma, 1 a los 0,12 s. Multiplica la escala. */
export const prensa = (t, t0, d = 0.12) => (t < t0 || t > t0 + d ? 1 : 1 + 0.06 * (1 - (t - t0) / d));
/** Un vaivén: amplitud a, f vueltas por segundo. */
export const flota = (t, a = 6, f = 0.6, fase = 0) => a * Math.sin(2 * Math.PI * f * t + fase);
/** Un golpe de d segundos desde t0: 0, sube a 1 y vuelve a 0. */
export const pulso = (t, t0, d = 0.35) => (t < t0 || t > t0 + d ? 0 : Math.sin((Math.PI * (t - t0)) / d));
/** El segundo en que sale el elemento i de una serie (una pasada por golpe de ritmo). */
export const escalon = (t0, i, paso = 0.18) => t0 + i * paso;

// ============ AZAR con semilla ============
const hash = (s) => { if (typeof s === 'number') return s | 0; let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h | 0; };
/** const r = azar('clave'); r() da de 0 a 1, siempre la misma serie con la misma semilla (número o texto). */
export function azar(semilla, extra = 0) {
  let s = (Math.imul(hash(semilla) ^ Math.imul(extra | 0, 374761393), 2654435761) >>> 0) || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
/** Un número de a a b para la clave k (siempre el mismo). */
export const al = (k, a = 0, b = 1) => lerp(a, b, azar(k)());
/** Ruido suave de 0 a 1 a lo largo de x (para bordes rasgados y siluetas): interpola valores con semilla. */
export function ruido(x, semilla = 1) {
  const i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f);
  return lerp(azar(semilla, i)(), azar(semilla, i + 1)(), k);
}

// ============ COLOR ============
const hex = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
/** '#rrggbb' → 'rgba(r,g,b,a)'. */
export const rgba = (h, a = 1) => { const [r, g, b] = hex(h); return `rgba(${r},${g},${b},${a})`; };
/** Mezcla dos colores '#rrggbb' (k de 0 a 1). Solo para los cantos de la tinta y para elegir; nunca para inventar
 *  una tinta nueva en un dibujo (las tintas son las de la paleta). */
export function mezcla(a, b, k) {
  const x = hex(a), y = hex(b);
  return '#' + x.map((v, i) => Math.round(lerp(v, y[i], limita(k))).toString(16).padStart(2, '0')).join('');
}
/** Luminancia relativa (WCAG) de '#rrggbb'. */
export function luz(h) {
  const c = hex(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
/** Contraste WCAG entre dos colores (1 a 21). */
export const contraste = (a, b) => { const x = luz(a), y = luz(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
