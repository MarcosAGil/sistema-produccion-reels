// base.js: los números del look (LOOK), los tiempos, el azar con semilla, el ruido y el color. Lo usan todas las piezas.
// Reglas del kit (estilos/CONTRATO-LOOK.md):
//   - Todo sale del segundo t. Nada se guarda de un fotograma al siguiente: se puede guardar algo QUIETO y con semilla
//     (la textura del papel, el grano del pigmento), nunca un estado que avance.
//   - Azar siempre con semilla: azar(7)() da lo mismo en cada fotograma. Nunca Math.random() ni el reloj.
//   - Ningún nombre de tema: una pieza que solo sirve para un vídeo va en el shots.js de ese vídeo.

// ============ LOOK: los números del look ============
export const LOOK = {
  // el papel de algodón: es el blanco del look (nunca se pinta blanco puro; la luz es papel sin pintar)
  papel: '#f3ead9',        // el papel, donde le da la luz
  papel2: '#e6d8bf',       // el papel en los bordes y en las fibras
  // la tinta: solo para líneas de pluma, letras, bordes y tallos
  tinta: '#3a2c25',        // casi negro cálido
  tinta2: '#7b5a43',       // marrón de pluma (notas y líneas de guía)
  lapiz: '#8d867c',        // el grafito del boceto de debajo
  acento: '#c8442a',       // bermellón: UNA cosa por vídeo (un sello, una marca, la cosa clave)
  // los pigmentos (se eligen de 3 a 5 por vídeo, más la tinta y el acento; GUIA.md, apartado 3)
  pig: {
    ocre: '#d9a441', siena: '#c06c3c', rosa: '#d98e86', bermellon: '#c8442a', salvia: '#8fae7e', verde: '#4e7c4c',
    turquesa: '#5f9e98', azul: '#5b87b5', anil: '#3e5b86', pizarra: '#83919d', lila: '#9b86b5', sombra: '#76708c',
    piel: '#ecb995', piel2: '#c98f68', piel3: '#8c5a3f', pelo: '#4a3328', pelo2: '#a8743e', gris: '#9a958d',
  },
  opacidad: 0.6,           // lo que cubre una mancha entera (las pasadas suman; más oscuro = más pasadas, no otro color)
  borde: 2.6,              // el borde oscuro de una mancha donde se seca, en px de pantalla
  cerdas: 6,               // pistas de cerdas de una pincelada (3-9)
  grano: 0.26,             // cuánto se ve el grano del papel a través del pigmento (0: liso)
  lineaLapiz: 2.2,         // el lápiz de debajo, en px de pantalla
  lineaTinta: 3.4,         // la pluma (guías de las notas, flechas finas), en px de pantalla
  letraTitulo: 'Lora',               // con remate: títulos y cifras
  letraNota: 'Instrument Serif',     // cursiva con remate: notas al lado, como escritas con plumilla
  letraMedida: 'JetBrains Mono',     // las medidas: pequeñas, en mayúsculas, muy espaciadas
  paso: 1,                 // 1: se mueve en unos (cada fotograma de 60); el pincel es lento y fluido, nada tiembla
};
export const ANCHO = 1080, ALTO = 1920, TAU = Math.PI * 2;

// ============ TIEMPOS ============
export const limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const suave = (x) => { x = limita(x); return x * x * (3 - 2 * x); };
/** El tramo de u entre a y b, de 0 a 1. */
export const tramo = (u, a, b) => limita((u - a) / (b - a));
export const curva = {
  entra: (x) => limita(x) ** 2,
  sale: (x) => 1 - (1 - limita(x)) ** 2,
  sale3: (x) => 1 - (1 - limita(x)) ** 3,
  suave,
  rebote: (x, s = 1.70158) => { x = limita(x) - 1; return 1 + (s + 1) * x * x * x + s * x * x; },
  seno: (x) => 0.5 - 0.5 * Math.cos(Math.PI * limita(x)),
};
/** De 0 a 1, suave, desde t0 durante d segundos. Es la «u» de casi todas las piezas: cuánto está pintada. */
export const avance = (t, t0, d = 0.8) => suave((t - t0) / d);
/** Un vaivén: amplitud a, f vueltas por segundo. */
export const flota = (t, a = 6, f = 0.5, fase = 0) => a * Math.sin(TAU * f * t + fase);
/** Un golpe de d segundos desde t0: 0, sube a 1 y vuelve a 0. */
export const pulso = (t, t0, d = 0.35) => (t < t0 || t > t0 + d ? 0 : Math.sin((Math.PI * (t - t0)) / d));
/** El balanceo de lo que ya está pintado (una planta, una tela): el de la referencia, sin(1,15t+φ) + 0,4 sin(2,7t+2φ). */
export const balanceo = (t, fase = 0) => Math.sin(1.15 * t + fase) + 0.4 * Math.sin(2.7 * t + 2 * fase);
/** La u del elemento i de n que se pintan en orden con solape (0: uno detrás de otro; 0,9: casi a la vez). La
 *  estructura sale primero: lo que va antes en la lista se pinta antes. */
export function enSerie(u, i, n, solape = 0.5) {
  if (n <= 1) return limita(u);
  const d = 1 / (n - (n - 1) * solape), t0 = i * d * (1 - solape);
  return limita((u - t0) / d);
}
export const aPaso = (t) => (LOOK.paso > 1 ? Math.floor((t * 60) / LOOK.paso) * LOOK.paso / 60 : t);

// ============ AZAR Y RUIDO con semilla ============
/** const r = azar(7); r() da de 0 a 1, siempre la misma serie con la misma semilla. */
export function azar(semilla) {
  let s = (Math.imul((semilla * 1000) | 0, 2654435761) >>> 0) || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
/** Un número de a a b para la clave k (siempre el mismo). */
export const al = (k, a = 0, b = 1) => lerp(a, b, azar(k * 9973 + 17)());
const hash = (i, s) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
/** Ruido suave de 1 dimensión, de 0 a 1 (el temblor de un borde, el grosor de una pincelada). */
export function ruido(x, s = 0) { const i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f); return lerp(hash(i, s), hash(i + 1, s), k); }

// ============ COLOR ============
export function rgba(hex, a = 1) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
export function mezcla(a, b, k) {
  const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), c = (s) => Math.round(lerp((x >> s) & 255, (y >> s) & 255, limita(k)));
  return '#' + [16, 8, 0].map((s) => c(s).toString(16).padStart(2, '0')).join('');
}
/** El mismo pigmento más cargado (k > 0) o más aguado (k < 0). Más aguado tira al papel, nunca al blanco. */
export const carga = (hex, k) => (k >= 0 ? mezcla(hex, LOOK.tinta, k * 0.6) : mezcla(hex, LOOK.papel, -k));
/** Una rampa de datos en bandas (4-6): el valor v de 0 a 1 cae en una banda de colores, nunca en un degradado seguido
 *  (las bandas se leen como pintura; un degradado continuo, como un programa). */
export function enBandas(v, colores) { const i = Math.min(colores.length - 1, Math.floor(limita(v) * colores.length)); return colores[i]; }

// ============ LOS LIENZOS DE TRABAJO (uno de cada, del tamaño del lienzo en que se pinta) ============
const lienzos = new Map();
export function lienzoDe(g, nombre) {
  const W = g.canvas.width, H = g.canvas.height, k = nombre + W + 'x' + H;
  if (!lienzos.has(k)) { const c = document.createElement('canvas'); c.width = W; c.height = H; lienzos.set(k, c); }
  return lienzos.get(k);
}
