// base.js: los números del look tipografia (LOOK), la rejilla de columnas, los tiempos (la curva exacta, el golpe que
// cae en el pulso, la cuenta a escalones), el azar con semilla y el color. Ningún nombre de tema.
//
// Reglas del kit (estilos/CONTRATO-LOOK.md):
//   - Todo sale del segundo t. Nada se guarda de un fotograma al siguiente.
//   - Azar siempre con semilla: azar(7)() da lo mismo en cada fotograma. Nunca Math.random() ni el reloj.

// ============ LOOK ============
// Papel claro, tinta negra, tres grises y UN color de señal por vídeo. Sin degradados, sin sombras, sin grano.
export const SENALES = {
  rojo: '#E30613',       // lo que sube, lo que alarma, lo que se pierde
  naranja: '#FF5A00',    // lo que se mueve, lo que llega, el proceso
  azul: '#1F3FFF',       // la técnica, la pantalla, lo frío y exacto
  verde: '#00A04A',      // lo que se ahorra, lo que crece, lo que vale
};
export const LOOK = {
  papel: '#F2F0EA',      // el fondo de todo el vídeo
  hoja: '#FFFFFF',       // una hoja encima del papel (una tarjeta, una pantalla)
  tinta: '#111111',      // letra, barras, pictogramas
  gris1: '#E2DFD7',      // la rejilla a la vista, los filetes de fondo
  gris2: '#C8C4BA',      // la segunda voz: lo que va debajo, lo ya dicho, la palabra repetida de fondo
  gris3: '#77736B',      // las notas pequeñas
  senal: SENALES.rojo,   // el color de señal del vídeo: UNO; se cambia con ponSenal('azul') al principio de shots.js
  // la rejilla: 6 columnas de 136 px con calles de 24, márgenes de 72; línea base de 24 px
  margen: 72, columnas: 6, calle: 24, base: 24,
  filete: 3,             // grosor de un filete (la línea fina de la rejilla suiza), en px del vídeo
  barra: 28,             // grosor de una barra o de un trazo de pictograma de tamaño normal
  // las letras (todas OFL, en motor/fonts/ con su licencia)
  grande: 'Anton',       // la letra que ES la imagen: condensada, enorme, en mayúsculas
  rotulo: 'Inter Tight', // las frases y los rótulos (800 y 700)
  nota: 'Inter',         // las notas pequeñas (500 y 600)
  mono: 'JetBrains Mono',// las marcas técnicas (contadores, coordenadas)
  paso: 1,               // en unos: movimiento digital y suave, nunca en doses
};
export const ANCHO = 1080, ALTO = 1920;
/** Cambia el color de señal del vídeo: un nombre de SENALES o un '#hex'. Una vez, arriba de shots.js. */
export function ponSenal(s) { LOOK.senal = SENALES[s] || s; return LOOK.senal; }

// ============ REJILLA ============
const anchoCol = () => (ANCHO - 2 * LOOK.margen - (LOOK.columnas - 1) * LOOK.calle) / LOOK.columnas;   // 136
/** La x donde empieza la columna c (0 a 6; admite medias: 2.5). col(6) es el borde derecho del texto (1008). */
export const col = (c) => LOOK.margen + c * (anchoCol() + LOOK.calle) - (c >= LOOK.columnas ? LOOK.calle : 0);
/** El ancho de n columnas seguidas, con sus calles. */
export const cols = (n) => n * anchoCol() + Math.max(0, n - 1) * LOOK.calle;
/** Redondea y a la línea base de 24 px. */
export const enBase = (y) => Math.round(y / LOOK.base) * LOOK.base;
/** Las zonas del encuadre: subtítulos arriba (318-482), la zona útil (510-1440) y la esquina que tapa Instagram
 *  (x > 950 por debajo de y 1050; el kit deja margen: 940). Lo importante, dentro de UTIL. */
export const UTIL = { x0: 72, x1: 1008, y0: 510, y1: 1440, xAbajo: 940, yAbajo: 1050, yPlano: 568 };
// yPlano: la fila de las marcas técnicas (y 510 a 545) es de las marcas; lo del plano empieza por debajo de y 568.

// ============ TIEMPOS ============
export const limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
/** La curva exacta del look: cubic-bezier(.7,0,.2,1). Arranca seco y aterriza preciso, sin pasarse ni rebotar. */
export function exacta(x) {
  x = limita(x);
  if (x === 0 || x === 1) return x;
  const x1 = 0.7, y1 = 0, x2 = 0.2, y2 = 1;
  const bx = (s) => 3 * x1 * s * (1 - s) ** 2 + 3 * x2 * s * s * (1 - s) + s ** 3;
  const by = (s) => 3 * y1 * s * (1 - s) ** 2 + 3 * y2 * s * s * (1 - s) + s ** 3;
  let lo = 0, hi = 1, s = x;
  for (let i = 0; i < 22; i++) { s = (lo + hi) / 2; if (bx(s) < x) lo = s; else hi = s; }
  return by(s);
}
/** Lineal: para lo que se dibuja (una línea que crece), los cabezales y la excepción. */
export const lineal = (x) => limita(x);
/** El golpe: de 0 a 1 con la curva exacta, que ATERRIZA en t0 (empieza d segundos antes). Así cada llegada cae en su
 *  palabra. golpe(t, v.t('precio')) */
export const golpe = (t, t0, d = 0.32) => exacta((t - (t0 - d)) / d);
/** De 0 a 1 con la curva exacta desde t0 durante d (empieza en t0). */
export const avance = (t, t0, d = 0.4) => exacta((t - t0) / d);
/** De 0 a 1 lineal desde t0 durante d. */
export const recto = (t, t0, d = 0.4) => limita((t - t0) / d);
/** Una serie: el segundo en que llega el elemento i, uno cada paso segundos desde t0. */
export const escalon = (t0, i, paso = 0.12) => t0 + i * paso;
/** Escalones: k va de 0 a 1 en n saltos exactos (una cifra que sube «módulo a módulo»). */
export function escalones(t, t0, d, n = 6) {
  const u = limita((t - t0) / d); if (u >= 1) return 1;
  const i = Math.floor(u * n), f = u * n - i;
  return (i + exacta(Math.min(1, f * 2.2))) / n;
}
/** El tiempo del look (LOOK.paso 1: igual). */
export const aPaso = (t) => (LOOK.paso > 1 ? Math.floor((t * 60) / LOOK.paso) * LOOK.paso / 60 : t);

// ============ AZAR con semilla ============
export function azar(semilla) {
  let s = (Math.imul(semilla | 0, 2654435761) >>> 0) || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
export const al = (k, a = 0, b = 1) => lerp(a, b, azar(k * 9973 + 17)());

// ============ COLOR ============
export function rgba(hex, a = 1) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
export function mezcla(a, b, k) {
  const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), c = (s) => Math.round(lerp((x >> s) & 255, (y >> s) & 255, limita(k)));
  return '#' + [16, 8, 0].map((s) => c(s).toString(16).padStart(2, '0')).join('');
}
/** Un nombre de color del look ('tinta', 'senal', 'gris2', 'papel'...) o un '#hex' tal cual. */
export const tono = (c) => (c == null ? LOOK.tinta : c.startsWith('#') ? c : LOOK[c] ?? c);
