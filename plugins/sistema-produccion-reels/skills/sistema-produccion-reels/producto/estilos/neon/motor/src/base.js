// base.js: los números del look neón y lo que usan todas las piezas: tiempos, azar con semilla, color y cámara.
// Ingredientes, no planos de un tema. Reglas del kit (estilos/CONTRATO-LOOK.md):
//   - Todo sale del segundo t. Nada se guarda de un fotograma al siguiente (se dibujan sueltos y sin orden). Se puede
//     guardar algo QUIETO y con semilla (una textura de pared, un contorno ya calculado), nunca un estado que avance.
//   - Azar siempre con semilla: azar(7)() da lo mismo en cada fotograma. Nunca Math.random() ni el reloj.

// ============ LOOK: los números del neón ============
// Los gases y los fósforos de un letrero de verdad. Cada letrero (cada cosa) tiene SU color; dos colores por plano,
// tres como mucho. Los nombres dicen el color, no el uso.
export const GAS = {
  rosa: '#ff3d9e',      // fósforo rosa: el color de la casa
  cian: '#1ff2d9',      // fósforo turquesa
  ambar: '#ffb02e',     // fósforo ámbar (lo que se resalta, las cifras)
  violeta: '#a45bff',   // fósforo violeta
  rojo: '#ff3a14',      // neón en vidrio claro: rojo anaranjado
  azul: '#3d75ff',      // argón con mercurio: azul
  blanco: '#fff1dc',    // fósforo blanco cálido (texto largo, interfaz)
  verde: '#5cff8a',     // fósforo verde (solo para «sí», «bien», «hecho»)
};
export const LOOK = {
  fondo: '#07080b',      // el casi negro de la noche (lo que hay detrás de todo)
  pared: '#14110f',      // el tono medio de una pared sin luz
  tinta: GAS.blanco,     // el texto y la línea por defecto
  apagado: '#3a3f4a',    // el cristal de un tubo apagado
  acento: GAS.rosa,      // el color principal de un vídeo si no se dice otro
  acento2: GAS.cian,     // el segundo (frío contra cálido se lee mejor)
  tubo: 15,              // grosor del tubo en px del mundo (a zoom 1); escala con la cámara: es un objeto
  halo: 1,               // fuerza del resplandor (luz.js); 0,6 si hay mucho tubo junto
  grano: 0.06,           // grano de la imagen
  vineta: 0.55,          // oscuridad de los bordes
  letra: 'Nunito',       // la letra PINTADA (solo para lo que no es tubo: una placa, una etiqueta); los rótulos son tubo
  paso: 1,               // 1: se mueve en unos. El neón no hace intermedios: las figuras CAMBIAN de pose, no se deforman
};
export const ANCHO = 1080, ALTO = 1920;

// ============ TIEMPOS ============
export const limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const suave = (x) => { x = limita(x); return x * x * (3 - 2 * x); };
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
export const flota = (t, a = 6, f = 0.6, fase = 0) => a * Math.sin(2 * Math.PI * f * t + fase);
/** Un golpe de d segundos desde t0: 0, sube a 1 y vuelve a 0. */
export const pulso = (t, t0, d = 0.35) => (t < t0 || t > t0 + d ? 0 : Math.sin((Math.PI * (t - t0)) / d));
/** El segundo en que sale el elemento i de una serie que empieza en t0, uno cada paso segundos. */
export const escalon = (t0, i, paso = 0.12) => t0 + i * paso;
/** El paso de un conmutador: qué cuadro (0, 1, 2...) toca en el segundo t si cambia cada `cada` segundos. */
export const toca = (t, cada = 0.25, n = 2, t0 = 0) => ((Math.floor((t - t0) / cada) % n) + n) % n;
export const aPaso = (t) => (LOOK.paso > 1 ? Math.floor((t * 60) / LOOK.paso) * LOOK.paso / 60 : t);

// ============ AZAR con semilla ============
/** const r = azar(7); r() da de 0 a 1, siempre la misma serie con la misma semilla. */
export function azar(semilla) {
  let s = (Math.imul(semilla | 0, 2654435761) >>> 0) || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
/** Un número de a a b para la clave k (siempre el mismo). */
export const al = (k, a = 0, b = 1) => lerp(a, b, azar(Math.floor(k) * 9973 + 17)());

// ============ COLOR ============
/** '#rrggbb' → 'rgba(r,g,b,a)'. */
export function rgba(hex, a = 1) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${limita(a)})`;
}
/** Mezcla dos colores '#rrggbb' (k de 0 a 1). */
export function mezcla(a, b, k) {
  const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), c = (s) => Math.round(lerp((x >> s) & 255, (y >> s) & 255, limita(k)));
  return '#' + [16, 8, 0].map((s) => c(s).toString(16).padStart(2, '0')).join('');
}
/** El tablero de un color: la versión honda y apagada del color de su tubo (azul marino, burdeos, berenjena...). */
export function hondo(color, k = 0.86) {
  const n = parseInt(color.slice(1), 16), r = (n >> 16) & 255, gg = (n >> 8) & 255, b = n & 255, m = (r + gg + b) / 3;
  const d = (v) => Math.round(lerp(v, m, 0.45) * (1 - k)).toString(16).padStart(2, '0');
  return '#' + d(r) + d(gg) + d(b);
}

// ============ CÁMARA: { x, y, z, r }: el punto del mundo en el centro de la pantalla, el zoom y el giro ============
export const cam = (x = 540, y = 960, z = 1, r = 0) => ({ x, y, z, r });
export const entre = (A, B, k) => ({ x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), z: A.z * Math.pow(B.z / A.z, k), r: lerp(A.r || 0, B.r || 0, k) });
/** De a a b durante el plano (lt: el segundo en el plano; T: lo que dura). Todo plano empuja o deriva un poco. */
export const deriva = (lt, T, a, b) => entre(a, b, curva.seno(lt / T));
/** La sacude un momento (desde t0, d segundos, f px). */
export function sacude(c, t, t0, d = 0.3, f = 14) {
  const k = t < t0 || t > t0 + d ? 0 : 1 - (t - t0) / d;
  return { ...c, x: c.x + f * k * Math.sin(t * 91), y: c.y + f * k * Math.cos(t * 77) };
}
/** Barrido de látigo: de A a B en d segundos desde t0, con frenada (para «allí»). */
export const latigo = (t, t0, A, B, d = 0.35) => entre(A, B, curva.sale(limita((t - t0) / d)) ** 0.6);
/** Dibuja fn(g) con la cámara puesta. */
export function conCamara(g, c, fn) {
  g.save();
  g.translate(ANCHO / 2, ALTO / 2); g.rotate(c.r || 0); g.scale(c.z, c.z); g.translate(-c.x, -c.y);
  fn(g);
  g.restore();
}
/** Dónde cae en la pantalla un punto del mundo. */
export function aPantalla(c, x, y) {
  const dx = (x - c.x) * c.z, dy = (y - c.y) * c.z, co = Math.cos(c.r || 0), si = Math.sin(c.r || 0);
  return [ANCHO / 2 + dx * co - dy * si, ALTO / 2 + dx * si + dy * co];
}
export const zoomDe = (g) => { const m = g.getTransform(); return Math.hypot(m.a, m.b) || 1; };
