// base.js: los números del look bauhaus y lo que usan todas las piezas: tiempos, golpes, azar con semilla y color.
// Ingredientes, no temas. Todo sale del segundo t: nada se guarda de un fotograma al siguiente.
//
// Los números salen de la fuente (mg-styles-15, demos/09-bauhaus, licencia MIT: ../LICENCIA-mg-styles-15.txt):
// papel #F1E9DA, rojo #E03C31, amarillo #F2B705, azul #1E4FA3, negro #111; módulo de 120 px; un golpe cada 0,5 s
// (120 por minuto); curva power2.inOut sin rebote; registro de imprenta movido de 1 a 2 px; dientes del papel.

// ============ LOOK ============
export const LOOK = {
  papel: '#F1E9DA',        // el fondo: papel crema mate (nunca blanco, nunca oscuro)
  rojo: '#E03C31',
  amarillo: '#F2B705',
  azul: '#1E4FA3',
  negro: '#111111',        // tinta negra: barras, letra, cabezas, ruedas
  rejilla: '#CDC5B6',      // la línea fina de la rejilla (negro al 17 % sobre el papel)
  eje: '#B9B1A2',          // los dos ejes de la rejilla, un poco más marcados (negro al 28 %)
  modulo: 120,             // el módulo de la rejilla en px: 9 de ancho, 16 de alto
  x0: 60,                  // la rejilla empieza en x 60 (8 módulos centrados: 60 .. 1020)
  golpe: 0.5,              // un golpe cada 0,5 s (120 por minuto): el campo se mueve a este paso
  registro: 1.4,           // cuánto se mueve cada plancha (px): 0, en registro perfecto
  linea: 6,                // la línea gruesa (flechas, caminos) en px de pantalla
  fina: 2.5,               // la línea fina (guías, cotas, etiquetas)
  letra: 'Poppins',        // geométrica (OFL): 700 para lo grande, 400 para lo pequeño en versalitas espaciadas
  paso: 2,                 // en doses: el dibujo cambia 30 veces por segundo, como la fuente
};
export const ANCHO = 1080, ALTO = 1920, M = LOOK.modulo, TAU = Math.PI * 2;

/** Las tintas por su nombre. Un color fuera de aquí no es del look. */
export const TINTA = { papel: LOOK.papel, rojo: LOOK.rojo, amarillo: LOOK.amarillo, azul: LOOK.azul, negro: LOOK.negro };
/** De nombre a color: 'rojo' -> '#E03C31'. Un '#rrggbb' pasa tal cual (solo con motivo). */
export const col = (n) => (n && n[0] === '#' ? n : TINTA[n] || n);

// ============ La rejilla: de módulo a px ============
/** La x de la columna c (0 = x 60; 8 = x 1020). Se puede usar con medios: X(3.5) es el centro de la cuarta. */
export const X = (c) => LOOK.x0 + c * M;
/** La y de la fila f (0 = y 0; 4 = y 480, donde empieza el escenario; 12 = y 1440, donde acaba). */
export const Y = (f) => f * M;
/** Lleva un valor en px a la línea de rejilla más cercana. */
export const aRejilla = (v, origen = 0) => origen + Math.round((v - origen) / M) * M;

// ============ TIEMPOS ============
export const limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
/** power2.inOut: la curva del look. Arranca y frena, sin pasarse nunca (sin rebote: lo mecánico es el look). */
export const io2 = (u) => { u = limita(u); return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; };
/** power2.in: lo que cae y se queda clavado al llegar. */
export const in2 = (u) => limita(u) ** 2;
export const out2 = (u) => 1 - (1 - limita(u)) ** 2;
export const curva = { io2, in2, out2, lineal: (u) => limita(u), seno: (u) => 0.5 - 0.5 * Math.cos(Math.PI * limita(u)) };
/** De 0 a 1 entre t0 y t0 + d, con la curva del look. Es la forma de mover cualquier cosa en este look. */
export const golpe = (t, t0, d = 0.3, c = io2) => c((t - t0) / d);
/** Lo mismo, lineal (para contar, para un trazo que avanza). */
export const tramo = (t, t0, d) => limita((t - t0) / d);
/** Pasos enteros: 0 antes de t0; luego sube de uno en uno cada `cada` s (cada paso dura d) hasta n. Para mover algo
 *  módulo a módulo: x = X(1) + M * pasos(t, t0, 4). */
export function pasos(t, t0, n, cada = LOOK.golpe, d = 0.3) {
  if (t < t0) return 0;
  const k = Math.floor((t - t0) / cada);
  if (k >= n) return n;
  return k + io2((t - t0 - k * cada) / Math.min(d, cada));
}
/** El número de golpe del segundo t (0, 1, 2...) y lo que va del golpe (0 a 1). */
export const compas = (t) => { const b = t / LOOK.golpe; return { n: Math.floor(b), u: b - Math.floor(b) }; };
/** Un destello de un golpe: 1 justo en t0 y baja a 0 en d s (para un aro que se marca, un salto de cámara). */
export const marca = (t, t0, d = 0.2) => (t < t0 || t > t0 + d ? 0 : 1 - (t - t0) / d);
/** El segundo en que sale el elemento i de una serie, uno por golpe (o cada `paso`). */
export const escalon = (t0, i, paso = LOOK.golpe / 2) => t0 + i * paso;
/** El tiempo del look en doses (30 por segundo). main.js ya lo aplica antes de dibujar. */
export const aPaso = (t) => (LOOK.paso > 1 ? Math.floor((t * 60) / LOOK.paso) * LOOK.paso / 60 : t);

// ============ AZAR con semilla ============
/** const r = azar(7); r() da de 0 a 1, siempre la misma serie con la misma semilla. Nunca Math.random(). */
export function azar(semilla) {
  let s = (Math.imul((semilla | 0) + 1, 2654435761) >>> 0) || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
/** Un número de a a b para la clave k (siempre el mismo). */
export const al = (k, a = 0, b = 1) => lerp(a, b, azar(k * 9973 + 17)());
/** Uno de la lista para la clave k. */
export const uno = (k, lista) => lista[Math.floor(al(k, 0, lista.length - 1e-6))];

// ============ COLOR ============
export function rgba(hex, a = 1) {
  const n = parseInt(col(hex).slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
/** Mezcla dos colores (solo para la rejilla y las guías: las formas van en tinta plena). */
export function mezcla(a, b, k) {
  const x = parseInt(col(a).slice(1), 16), y = parseInt(col(b).slice(1), 16), c = (s) => Math.round(lerp((x >> s) & 255, (y >> s) & 255, limita(k)));
  return '#' + [16, 8, 0].map((s) => c(s).toString(16).padStart(2, '0')).join('');
}
