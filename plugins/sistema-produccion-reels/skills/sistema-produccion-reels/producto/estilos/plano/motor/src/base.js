// base.js: los números del look «plano» y lo que usan todas las piezas: tiempos, azar con semilla, cámara y color.
// No dibuja nada de ningún tema. Las piezas están en papel.js, trazo.js, letra.js, anotaciones.js, lamina.js,
// proyeccion.js, figuras.js y datos.js; kit.js lo junta todo (import * as K from './kit.js').
//
// Reglas del kit (estilos/CONTRATO-LOOK.md):
//   - Todo sale del segundo t. Nada se guarda de un fotograma al siguiente. Lo único que se guarda es QUIETO y con
//     semilla: la textura del papel.
//   - Azar siempre con semilla: azar(7)() da lo mismo en cada fotograma. Nunca Math.random() ni el reloj.
//   - Ningún nombre de tema.

// ============ LOOK: los números del look ============
// Paleta del plano de cianotipo: azul de Prusia irregular, línea blanca azulada, un solo color que no es azul (el
// sello, una vez por vídeo como mucho). Los azules salen de la descripción de la fuente (#0F2350 → #2A58A6, línea
// #E7F0F9, mesa #0D1116), ajustados a ojo en el móvil.
export const LOOK = {
  mesa: '#0D1116',          // la mesa de dibujo alrededor de la hoja (solo se ve en un plano muy abierto)
  fondo: '#1B3F86',         // el azul medio de la hoja (y el color con el que main.js limpia el lienzo)
  papel: '#1B3F86',         // = fondo
  papelOscuro: '#122D66',   // el azul hondo de las manchas del baño
  papelClaro: '#2D5CAA',    // el azul lavado (centro de la hoja, bordes blanqueados)
  tinta: '#E7F0F9',         // la línea y la letra: blanco azulado, siempre el mismo tono
  apagado: '#9FBCE3',       // líneas de construcción, ejes y lo ya dicho (blanco con menos peso, no otro color)
  tinte: 'rgba(231,240,249,0.10)', // velo blanco para la cara de luz de un sólido (la luz es blanco, nunca otro tono)
  acento: '#E2483A',        // la tinta del sello de goma: UNA vez por vídeo, para el veredicto
  // los cuatro pesos de la pluma, en px de pantalla con zoom 1 (con zoom z se ven a peso × z^0,65: un primer plano no
  // los convierte en salchichas y un plano general no los pierde)
  pesos: { contorno: 4.6, detalle: 3.0, fina: 2.0, pelo: 1.3 },
  linea: 4.6,               // = pesos.contorno
  sangrado: 0.11,           // el halo blando de cada línea (la línea se «come» un poco el papel). 0: línea seca
  rayado: 13,               // separación del rayado de sección, en unidades del mundo
  grano: 0.07,              // grano final
  vineta: 0.38,             // oscuridad de los bordes
  luz: 0.12,                // la luz blanda del centro de la hoja
  letra: 'JetBrains Mono',  // solo para lo que la rotulación de un trazo no tiene (letra.js dibuja casi todo)
  paso: 2,                  // se mueve en doses: el tiempo salta cada 2 fotogramas de 60 (dibujo a mano a 30 fps)
};
export const ANCHO = 1080, ALTO = 1920;

// ============ TIEMPOS: curvas de 0 a 1 y lo que avanza desde un segundo ============
export const limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const suave = (x) => { x = limita(x); return x * x * (3 - 2 * x); };
/** Curvas de 0 a 1: entra, sale, suave, rebote (se pasa y vuelve), seno, escape (avanza a golpes de diente). */
export const curva = {
  entra: (x) => limita(x) ** 2,
  sale: (x) => 1 - (1 - limita(x)) ** 2,
  suave,
  rebote: (x, s = 1.70158) => { x = limita(x) - 1; return 1 + (s + 1) * x * x * x + s * x * x; },
  seno: (x) => 0.5 - 0.5 * Math.cos(Math.PI * limita(x)),
};
/** De 0 a 1, suave, desde t0 durante d segundos. */
export const avance = (t, t0, d = 0.4) => suave((t - t0) / d);
/** De 0 a 1 en línea recta (para lo que se dibuja: la pluma va a velocidad constante). */
export const tramo = (t, t0, d = 0.4) => limita((t - t0) / d);
/** De 0 a 1 en línea recta DE a HASTA (los dos son segundos: el principio y el FINAL). tramo(t, t0, d) toma lo que
 *  DURA; de(t, a, b) toma cuándo ACABA. de(t, 1.2, 2.0) es tramo(t, 1.2, 0.8). Con dudas, usa de(). */
export const de = (t, a, b) => limita((t - a) / (b - a || 1e-6));
/** Lo que salta al aparecer: 0 antes de t0; luego de 0 a 1 con un pequeño rebote. */
export const salta = (t, t0, d = 0.42) => (t < t0 ? 0 : curva.rebote((t - t0) / d, 2.2));
/** Un vaivén: amplitud a, f vueltas por segundo. */
export const flota = (t, a = 6, f = 0.6, fase = 0) => a * Math.sin(2 * Math.PI * f * t + fase);
/** Un golpe de d segundos desde t0: 0, sube a 1 y vuelve a 0. */
export const pulso = (t, t0, d = 0.35) => (t < t0 || t > t0 + d ? 0 : Math.sin((Math.PI * (t - t0)) / d));
/** El segundo en que sale el elemento i de una serie que empieza en t0, uno cada paso segundos. */
export const escalon = (t0, i, paso = 0.12) => t0 + i * paso;
/** Avance a golpes, como un escape de reloj: n pasos por segundo, cada uno con un frenazo corto. Devuelve pasos dados
 *  (con decimales en el frenazo). Para engranajes, agujas y contadores que «hacen clic». */
export const aGolpes = (t, n = 2, frena = 0.35) => { const k = t * n, e = Math.floor(k), f = k - e; return e + curva.sale(limita(f / frena)); };
/** El tiempo del look: con LOOK.paso 2, salta cada 2 fotogramas de 60 (en doses). main.js lo aplica solo. */
export const aPaso = (t) => (LOOK.paso > 1 ? Math.floor((t * 60) / LOOK.paso) * LOOK.paso / 60 : t);

// ============ AZAR con semilla ============
/** const r = azar(7); r() da de 0 a 1, siempre la misma serie con la misma semilla. */
export function azar(semilla) {
  let s = (Math.imul(semilla | 0, 2654435761) >>> 0) || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
/** Un número de a a b para la clave k (siempre el mismo). */
export const al = (k, a = 0, b = 1) => lerp(a, b, azar(k * 9973 + 17)());

// ============ LA HOJA: dónde está el papel en el mundo y en qué sitios de él se puede dibujar ============
// La hoja es mucho más grande que la pantalla (unas 3 × 2,3 pantallas): cada vídeo, y cada figura, puede vivir en un
// SITIO distinto del papel, con sus manchas y sus pliegues, para que dos vídeos no compartan decorado. La cámara nunca
// enseña el borde de la hoja (dentroDeHoja): ni mesa, ni franjas negras, ni en el plano más abierto.
export const HOJA = { x0: -1100, y0: -1250, w: 3300, h: 4400 };
/** Los sitios de la hoja: lo que se corre la cámara (y el dibujo con ella) desde el sitio de siempre (centro). Con
 *  zoom 1 y un empuje normal, todos quedan dentro del papel. Un vídeo elige uno (o uno por figura). */
export const SITIOS = {
  centro: [0, 0], norte: [-40, -1000], sur: [40, 980], este: [820, -80], oeste: [-820, 60],
  noreste: [780, -900], noroeste: [-800, -940], sureste: [800, 940], suroeste: [-780, 980],
};

// ============ CÁMARA: { x, y, z, r }: el punto de la hoja en el centro de la pantalla, el zoom y el giro ============
// La cámara es un ojo que lee la hoja: la hoja (y todo lo dibujado en ella) se mueve con la cámara; los subtítulos no.
export const cam = (x = 540, y = 960, z = 1, r = 0) => ({ x, y, z, r });
/** Mezcla dos cámaras (k de 0 a 1). Guarda el sitio (ox, oy) de la primera. */
export const entre = (A, B, k) => ({ ...A, x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), z: A.z * Math.pow(B.z / A.z, k), r: lerp(A.r || 0, B.r || 0, k) });
/** La cámara puesta en un sitio de la hoja (un nombre de SITIOS o [dx, dy]). La cámara y lo dibujado se corren juntos:
 *  dentro de conCamara se sigue dibujando en las MISMAS coordenadas de siempre (x 0-1080, y 0-1920), pero debajo queda
 *  otro trozo de papel. Ponlo lo último: sitio(sacude(deriva(...)), 'noreste'). */
export function sitio(c, s = 'centro') {
  const [dx, dy] = Array.isArray(s) ? s : SITIOS[s] || [0, 0];
  return { ...c, x: c.x + dx, y: c.y + dy, ox: (c.ox || 0) + dx, oy: (c.oy || 0) + dy };
}
/** La cámara corregida para que la pantalla entera caiga dentro de la hoja (nunca se ve la mesa ni un borde). La usan
 *  fondo, conCamara y aPantalla solas; no hace falta llamarla. Un zoom por debajo de lo que cabe se sube a lo que cabe. */
export function dentroDeHoja(c) {
  const m = 6, zmin = Math.max(ANCHO / (HOJA.w - 2 * m), ALTO / (HOJA.h - 2 * m)) * 1.0005;
  const z = Math.max(c.z, zmin), co = Math.abs(Math.cos(c.r || 0)), si = Math.abs(Math.sin(c.r || 0));
  const hw = (ANCHO * co + ALTO * si) / (2 * z), hh = (ANCHO * si + ALTO * co) / (2 * z);
  const x = limita(c.x, HOJA.x0 + m + hw, HOJA.x0 + HOJA.w - m - hw), y = limita(c.y, HOJA.y0 + m + hh, HOJA.y0 + HOJA.h - m - hh);
  return x === c.x && y === c.y && z === c.z ? c : { ...c, x, y, z };
}
/** De a a b durante el plano (lt: el segundo en el plano; T: lo que dura). Todo plano empuja o deriva un poco. */
export const deriva = (lt, T, a, b) => entre(a, b, curva.seno(lt / T));
/** La sacude un momento cuando algo golpea la hoja (el sello): desde t0, d segundos, f px. */
export function sacude(c, t, t0, d = 0.3, f = 10) {
  const k = t < t0 || t > t0 + d ? 0 : 1 - (t - t0) / d;
  return { ...c, x: c.x + f * k * Math.sin(t * 91), y: c.y + f * k * Math.cos(t * 77) };
}
// lo que está corrido el dibujo respecto al papel (el sitio): lo lee rellenoPapel para que el relleno case con la hoja
// (m: la matriz de la hoja, sin el sitio ni los giros que se pongan después)
export const corrido = { x: 0, y: 0, m: null };
/** Dibuja fn(g) con la cámara puesta (corregida para no salirse de la hoja). Si la cámara está en un sitio, fn sigue
 *  dibujando en las coordenadas de siempre. */
export function conCamara(g, c, fn) {
  c = dentroDeHoja(c);
  const ox = c.ox || 0, oy = c.oy || 0, antes = { ...corrido };
  g.save();
  g.translate(ANCHO / 2, ALTO / 2); g.rotate(c.r || 0); g.scale(c.z, c.z); g.translate(-c.x, -c.y);
  corrido.m = g.getTransform();
  g.translate(ox, oy);
  corrido.x = ox; corrido.y = oy;
  try { fn(g); } finally { Object.assign(corrido, antes); g.restore(); }
}
/** Dónde cae en la pantalla un punto dibujado (en las coordenadas de dentro de conCamara). Úsala para comprobar que lo
 *  importante queda en la zona útil con el zoom MÁS cerrado del plano. */
export function aPantalla(c, x, y) {
  c = dentroDeHoja(c);
  const dx = (x + (c.ox || 0) - c.x) * c.z, dy = (y + (c.oy || 0) - c.y) * c.z, co = Math.cos(c.r || 0), si = Math.sin(c.r || 0);
  return [ANCHO / 2 + dx * co - dy * si, ALTO / 2 + dx * si + dy * co];
}
/** Dibuja fn(g) girado ang radianes alrededor del pivote p (una puerta, una tapa, algo que se tuerce). El giro no cambia
 *  el grosor de la pluma. */
export function sobrePivote(g, p, ang, fn) {
  g.save(); g.translate(p[0], p[1]); g.rotate(ang); g.translate(-p[0], -p[1]);
  try { fn(g); } finally { g.restore(); }
}
/** El zoom que tiene ahora el contexto (1 fuera de la cámara). */
export const zoomDe = (g) => { const m = g.getTransform(); return Math.hypot(m.a, m.b) || 1; };

// ============ COLOR ============
/** '#rrggbb' → 'rgba(r,g,b,a)'. */
export function rgba(hex, a = 1) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
/** Mezcla dos colores '#rrggbb' (k de 0 a 1). */
export function mezcla(a, b, k) {
  const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), c = (s) => Math.round(lerp((x >> s) & 255, (y >> s) & 255, limita(k)));
  return '#' + [16, 8, 0].map((s) => c(s).toString(16).padStart(2, '0')).join('');
}
