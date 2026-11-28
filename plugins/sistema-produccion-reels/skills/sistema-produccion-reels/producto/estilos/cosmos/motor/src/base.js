// base.js: los números del look cosmos y las primitivas que usan todas las piezas: tiempos, azar con semilla, color y
// caminos base (P.*). Son ingredientes, no planos de un tema.
//
// Reglas del kit (estilos/CONTRATO-LOOK.md):
//   - Todo sale del segundo t. Nada se guarda de un fotograma al siguiente (se dibujan sueltos, en varias páginas y sin
//     orden). Se puede guardar algo QUIETO y con semilla, nunca un estado que avance.
//   - Azar siempre con semilla: azar(7)() da lo mismo en cada fotograma. Nunca Math.random() ni el reloj.
//   - Ningún nombre de tema: una pieza que solo sirve para un vídeo va en el shots.js de ese vídeo.

// ============ LOOK: los números del look ============
// La paleta sale del código de la fuente (claude-animation-skills, skill de vector plano espacial, MIT): el degradado de
// noche, la neblina violeta, el lado de noche de los cuerpos y los colores de las píldoras. Lo demás (piel, tierra,
// madera) se ha añadido en la misma familia: saturado, sin grises puros, las sombras hacia el violeta y no hacia el negro.
export const LOOK = {
  // el fondo de noche: degradado vertical de tres paradas y una neblina violeta encima
  cielo1: '#140c3f',     // arriba
  fondo: '#0c0830',      // en el centro (y el color con el que main.js limpia)
  cielo3: '#26103f',     // abajo, algo más morado
  neblina: '#3a1f86',    // la neblina, al 45 % en el centro
  noche: '#1c1653',      // EL color de la sombra: el lado de noche de todo cuerpo (nunca negro)
  estrella: '#6f5fd6', estrella2: '#d9d2ff', destello: '#b9aaff',
  // los vivos (las píldoras, las flechas, lo que la voz marca)
  verde: '#3cf2a0', naranja: '#ff7a5c', rosa: '#ff3d6e', violeta: '#8d7dff', amarillo: '#ffc93b',
  azul: '#2f8cff', cian: '#2fc6c9', lila: '#7d7aa8',
  // los cuerpos (rellenos de cosas, ya un punto menos vivos que los acentos)
  cielo: '#3aa0ff', hierba: '#3fd28f', arena: '#f7cf9b', teja: '#e39b67', crema: '#ddd7f0', rojo: '#e8505b',
  madera: '#c4835a', piedra: '#9a93c4', agua: '#4fc3ff',
  pieles: ['#ffd2b0', '#f0b48a', '#c98a62', '#8e5a3f'],
  tinta: '#ffffff',      // el texto
  apagado: '#8f88c4',    // lo de fondo, lo ya dicho (lila apagado)
  sombraTexto: 'rgba(10,5,40,0.6)',
  redondeo: 28,          // las esquinas: todo redondeado (radio de una caja de 200 px)
  luz: 0.11,             // cuánto se desplaza el lado de noche, en fracción del tamaño (la luz viene de la derecha y arriba)
  grano: 0.035,          // un grano muy fino (la fuente es limpia; solo quita el plano de ordenador)
  letra: 'Poppins',      // Poppins 700 (rótulos, cifras) y 400 (texto suelto). OFL, en ../fonts
  paso: 1,               // se mueve en unos (cada fotograma)
};
export const ANCHO = 1080, ALTO = 1920;
/** Los vivos, en el orden en que se reparten (píldoras, series, barras). */
export const VIVOS = ['azul', 'rosa', 'verde', 'amarillo', 'violeta', 'naranja', 'cian'];
export const vivo = (i) => LOOK[VIVOS[((i % VIVOS.length) + VIVOS.length) % VIVOS.length]];

// ============ TIEMPOS ============
export const limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const suave = (x) => { x = limita(x); return x * x * (3 - 2 * x); };
/** Curvas de 0 a 1. rebote(x, s): se pasa y vuelve (s 1,25 para lo que cae, 2,5 para lo que salta). */
export const curva = {
  entra: (x) => limita(x) ** 2,
  sale: (x) => 1 - (1 - limita(x)) ** 2,
  suave,
  rebote: (x, s = 1.70158) => { x = limita(x) - 1; return 1 + (s + 1) * x * x * x + s * x * x; },
  seno: (x) => 0.5 - 0.5 * Math.cos(Math.PI * limita(x)),
};
/** De 0 a 1, suave, desde t0 durante d segundos. */
export const avance = (t, t0, d = 0.4) => suave((t - t0) / d);
/** Lo que salta al aparecer (back.out(2,5) de la fuente): 0 antes de t0; luego de 0 a 1 pasándose un poco. */
export const salta = (t, t0, d = 0.35, s = 2.5) => (t < t0 ? 0 : curva.rebote((t - t0) / d, s));
/** Lo que llega deslizando o cae (back.out(1,25)): 0 antes de t0; luego de 0 a 1 con un rebote corto. */
export const llega = (t, t0, d = 0.34) => (t < t0 ? 0 : curva.rebote((t - t0) / d, 1.25));
/** Un vaivén: amplitud a, f vueltas por segundo (flotar, respirar). */
export const flota = (t, a = 6, f = 0.5, fase = 0) => a * Math.sin(2 * Math.PI * f * t + fase);
/** Un golpe de d segundos desde t0: 0, sube a 1 y vuelve a 0. */
export const pulso = (t, t0, d = 0.35) => (t < t0 || t > t0 + d ? 0 : Math.sin((Math.PI * (t - t0)) / d));
/** El latido del remate (la fuente: escala 1,035 en 0,12 s y vuelve con rebote en 0,45 s). Devuelve la escala. */
export function latido(t, t0, fuerza = 0.035) {
  if (t < t0) return 1;
  if (t < t0 + 0.12) return 1 + fuerza * curva.sale((t - t0) / 0.12);
  return 1 + fuerza * (1 - curva.rebote((t - t0 - 0.12) / 0.45, 2));
}
/** El segundo en que sale el elemento i de una serie que empieza en t0, uno cada paso segundos (la fuente: 0,29). */
export const escalon = (t0, i, paso = 0.29) => t0 + i * paso;
/** El tiempo del look (LOOK.paso 1: en unos). */
export const aPaso = (t) => (LOOK.paso > 1 ? Math.floor((t * 60) / LOOK.paso) * LOOK.paso / 60 : t);

// ============ AZAR con semilla ============
/** const r = azar(7); r() da de 0 a 1, siempre la misma serie con la misma semilla. */
export function azar(semilla) {
  let s = (Math.imul(semilla | 0, 2654435761) >>> 0) || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
/** Un número de a a b para la clave k (siempre el mismo). */
export const al = (k, a = 0, b = 1) => lerp(a, b, azar(k * 9973 + 17)());

// ============ COLOR ============
const hex = (c) => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
/** '#rrggbb' → 'rgba(r,g,b,a)'. */
export const rgba = (c, a = 1) => { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; };
/** Mezcla dos colores '#rrggbb' (k de 0 a 1). */
export function mezcla(a, b, k) {
  const x = hex(a), y = hex(b);
  return '#' + x.map((v, i) => Math.round(lerp(v, y[i], limita(k))).toString(16).padStart(2, '0')).join('');
}
/** El tono de un color en este look: k < 0 lo lleva hacia la noche violeta (la sombra), k > 0 hacia la luz cálida.
 *  tono(c, -0.45) es el lado de noche; tono(c, 0.3) el canto que da a la luz. Nunca se oscurece hacia el negro. */
export const tono = (c, k) => (k < 0 ? mezcla(c, LOOK.noche, -k) : mezcla(c, '#fff4e6', k));

// ============ CAMINOS BASE (Path2D) ============
export const P = {
  circulo: (x, y, r) => { const p = new Path2D(); p.arc(x, y, Math.max(0.01, r), 0, Math.PI * 2); return p; },
  elipse: (x, y, rx, ry, giro = 0) => { const p = new Path2D(); p.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), giro, 0, Math.PI * 2); return p; },
  /** Una caja redondeada (r: el radio de las esquinas; por defecto, el del look a escala de la caja). */
  rect: (x, y, w, h, r) => {
    const p = new Path2D(), rr = r ?? LOOK.redondeo * Math.min(Math.abs(w), Math.abs(h)) / 200;
    p.roundRect(Math.min(x, x + w), Math.min(y, y + h), Math.abs(w), Math.abs(h), Math.min(rr, Math.abs(w) / 2, Math.abs(h) / 2));
    return p;
  },
  /** Una cápsula entre dos puntos (brazos, piernas, tubos): grosor a. */
  capsula: (x1, y1, x2, y2, a) => {
    const p = new Path2D(), an = Math.atan2(y2 - y1, x2 - x1), r = a / 2;
    p.arc(x1, y1, r, an + Math.PI / 2, an - Math.PI / 2); p.arc(x2, y2, r, an - Math.PI / 2, an + Math.PI / 2); p.closePath();
    return p;
  },
  poligono: (pts, cerrado = true) => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); if (cerrado) p.closePath(); return p; },
  /** Un polígono con las esquinas redondeadas (radio r): el modo de hacer cualquier silueta sin picos. */
  blando: (pts, r = 24) => {
    const p = new Path2D(), n = pts.length;
    const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    p.moveTo(...m(pts[n - 1], pts[0]));
    for (let i = 0; i < n; i++) p.arcTo(pts[i][0], pts[i][1], ...m(pts[i], pts[(i + 1) % n]), r);
    p.closePath();
    return p;
  },
  /** Una curva suave que pasa por los puntos (cerrada: una mancha, una nube, un continente). */
  curva: (pts, cerrado = false) => {
    const p = new Path2D(), n = pts.length;
    if (n < 3) return P.poligono(pts, cerrado);
    const q = (i) => pts[cerrado ? (i + n) % n : limita(i, 0, n - 1)];
    p.moveTo(...q(0));
    for (let i = 0; i < (cerrado ? n : n - 1); i++) {
      const [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)];
      p.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
    }
    if (cerrado) p.closePath();
    return p;
  },
  /** Una mancha redonda irregular con semilla (k: cuánto se deforma, 0,1 a 0,3). */
  mancha: (x, y, r, semilla = 1, k = 0.18, n = 9) => {
    const az = azar(semilla), pts = [];
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, rr = r * (1 - k + 2 * k * az()); pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.92]); }
    return P.curva(pts, true);
  },
  arco: (x, y, r, a0, a1) => { const p = new Path2D(); p.arc(x, y, r, a0, a1); return p; },
  /** Varios caminos en uno (una silueta hecha de piezas). */
  junta: (...ps) => { const p = new Path2D(); ps.forEach((q) => p.addPath(q)); return p; },
};
/** Lo que mide más o menos un camino de puntos (para dibujarlo con u de 0 a 1). */
export const largo = (pts) => pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);
