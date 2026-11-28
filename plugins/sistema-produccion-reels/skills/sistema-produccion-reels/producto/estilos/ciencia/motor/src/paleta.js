// paleta.js: los colores del look. Viva, saturada, nunca negro puro: la tinta es un azul noche (#1b1340) y las sombras
// tiran un poco al morado. Un fondo de degradado de arriba abajo por cada clase de sitio.
import { W, H, el, f2, uid, limita, lerp } from './formas.js';

export const PAL = {
  noche: '#0d0a33', marino: '#16115a', anil: '#2a1f8f', morado: '#6a2ed8', violeta: '#8f55ff', lila: '#c4b5ff',
  magenta: '#d92c8a', rosa: '#ff5fa8', coral: '#ff6b5b', rojo: '#ff4d5e', naranja: '#ff8a1e', ambar: '#ffb51c', amarillo: '#ffe23a',
  lima: '#a6e85a', verde: '#2fbf6f', bosque: '#167a52', turquesa: '#11c2b8', cian: '#2fd8f2', cielo: '#39a8ff',
  azul: '#2c5cf2', blanco: '#ffffff', nube: '#f3f0ff', crema: '#fff3d9', tinta: '#1b1340', gris: '#b9b4d6', grisOscuro: '#5d5788',
  piel: '#f2b48c', piel2: '#c98358', piel3: '#8a5233', pelo: '#2a1d4a', pelo2: '#7a3b1e', pelo3: '#e6b54a',
  madera: '#d98a4e', oro: '#ffc42e', metal: '#c9d3ea',
};
/** Un fondo por cada clase de sitio (de arriba abajo). Cambiar de fondo es cambiar de sitio: va con un corte. */
export const FONDOS = {
  cielo: ['#1683f5', '#45b8ff', '#a8ecff'],          // fuera, el mundo de verdad
  noche: ['#0d0a3a', '#1d1677', '#3a2bb0'],          // lo pequeño, lo de dentro, los datos
  violeta: ['#2b1491', '#6a2ed8', '#b43fd6'],        // comparaciones
  magenta: ['#4a1aa8', '#9b2fc9', '#e0338f'],        // comparaciones fuertes, la cifra que asusta
  calido: ['#ff7a1e', '#ffae2e', '#ffd94a'],         // bromas, remates, lo que sale bien
  turquesa: ['#0a3f8f', '#0f7fbf', '#16c2c8'],       // por dentro, lo técnico, las pantallas
  menta: ['#0d6e6a', '#1fae8a', '#9ff0c2'],          // dinero, plantas, lo que crece
  casa: ['#ff9a6b', '#ffc48a', '#ffe9c4'],           // dentro de casa, la gente
  lluvia: ['#3e4f9e', '#6f86c9', '#a9c3e8'],
  atardecer: ['#3a6cf0', '#ff9f5a', '#ffd36b'],
};

const hex = (c) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const aHex = (r, gg, b) => '#' + ((1 << 24) + (Math.round(limita(r, 0, 255)) << 16) + (Math.round(limita(gg, 0, 255)) << 8) + Math.round(limita(b, 0, 255))).toString(16).slice(1);
/** k < 0 más oscuro (y un poco hacia el morado, como sombrea este look); k > 0 más claro. */
export const tono = (c, k) => {
  const [r, gg, b] = hex(c);
  if (k < 0) { const m = 1 + k; return aHex(r * m * 0.96, gg * m * 0.92, b * m + (1 - m) * 40); }
  return aHex(r + (255 - r) * k, gg + (255 - gg) * k, b + (255 - b) * k);
};
/** Mezcla dos colores: k 0 es a, k 1 es b. */
export const mezcla = (a, b, k) => { const p = hex(a), q = hex(b); return aHex(lerp(p[0], q[0], k), lerp(p[1], q[1], k), lerp(p[2], q[2], k)); };
/** Un degradado lineal con id propio; devuelve [defs, 'url(#id)']. vertical: de arriba abajo. */
export function degradado(colores, vertical = true) {
  const id = uid('d');
  return [el('linearGradient', { id, x1: 0, y1: 0, x2: vertical ? 0 : 1, y2: vertical ? 1 : 0 },
    colores.map((c, i) => el('stop', { offset: f2(i / Math.max(1, colores.length - 1)), 'stop-color': c })).join('')), `url(#${id})`];
}
/** El fondo de la pantalla entera: un degradado de FONDOS (o tres colores tuyos, o uno liso). */
export function fondo(f) {
  if (!f) f = FONDOS.cielo;
  if (typeof f === 'string') return el('rect', { x: 0, y: 0, width: W, height: H, fill: f });
  const [defs, url] = degradado(f);
  return defs + el('rect', { x: 0, y: 0, width: W, height: H, fill: url });
}
