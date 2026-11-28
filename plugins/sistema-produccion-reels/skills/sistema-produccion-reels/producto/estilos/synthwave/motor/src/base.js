// base.js: los números del look synthwave y lo que usan todas las piezas: tiempos, azar con semilla, color y caminos.
// Son ingredientes, no planos de un tema.
//
// Reglas del kit (estilos/CONTRATO-LOOK.md):
//   - Todo sale del segundo t. Nada se guarda de un fotograma al siguiente (se dibujan sueltos, en varias páginas y sin
//     orden). Se puede guardar algo QUIETO y con semilla (una textura de ruido), nunca un estado que avance.
//   - Azar siempre con semilla: azar(7)() da lo mismo en cada fotograma. Nunca Math.random() ni el reloj.
//   - Ningún nombre de tema: una pieza que solo sirve para un vídeo va en el shots.js de ese vídeo.

// ============ LOOK: los números del look (medidos en el código de la fuente, mg-styles-15, demo 10) ============
// La fuente pinta su cielo, su sol, su rejilla y su título cromado con estos valores (los de sus shaders y degradados,
// pasados de 0-1 a hex). La guía (apartado 3) dice para qué es cada uno.
export const LOOK = {
  // el cielo, de arriba al horizonte
  fondo: '#060212',        // lo más alto del cielo, casi negro violeta (shader del cielo: .022 .006 .07)
  fondo2: '#1a063d',       // el violeta de media altura (.10 .025 .24)
  cielo3: '#4d0d66',       // el morado que se acerca al horizonte (.30 .05 .40)
  horizonte: '#75125f',    // el ciruela del horizonte (.46 .07 .40)
  bruma: '#ff3d8c',        // la bruma rosa que sube del horizonte (uHaze 1 .24 .55)
  suelo: '#050010',        // el suelo, cerca (.018 0 .05)
  suelo2: '#170226',       // el suelo, lejos (.09 .01 .15)
  // el neón
  magenta: '#ff3dcf',      // el neón principal (rejilla 1 .16 .82 y el letrero #ff3dcf)
  magenta2: '#ff2fb8',     // el magenta más hondo del resplandor
  cian: '#3cf0ff',         // el segundo neón (el rótulo cian de la fuente #3cf0ff / #8ff9ff)
  // el sol, de arriba abajo
  sol: ['#fff59e', '#ffdb5c', '#ff9e38', '#ff6647', '#ff3d8f'],
  amarillo: '#ffdb5c',
  naranja: '#ff9e38',
  // la tinta y lo apagado
  tinta: '#f4f4ff',        // el blanco frío del texto de la cinta (OSD #f4f4ff)
  apagado: '#8c80a8',      // el lila gris de lo ya dicho
  oscuro: '#0a0014',       // el contorno oscuro del cromado y las siluetas (#0a0014 / #0a0118)
  // el cromado (degradado de la cara del título de la fuente, de arriba abajo)
  cromo: [[0, '#0b1a4d'], [0.12, '#1d4fae'], [0.30, '#5fb8ff'], [0.44, '#d8f6ff'], [0.494, '#ffffff'], [0.506, '#2b0a26'],
    [0.56, '#5a1438'], [0.70, '#c2452f'], [0.84, '#ff9a3c'], [0.94, '#ffd98a'], [1, '#fff6dc']],
  canto: [[0, '#ffffff'], [0.22, '#8ea4dc'], [0.47, '#ffffff'], [0.53, '#3a1830'], [0.78, '#ffab66'], [1, '#fff4e0']],
  // trazo y acabado
  linea: 6,                // el tubo de neón normal, en px del vídeo (la fuente: núcleo de 4 px a 1920 de ancho)
  halo: 30,                // el resplandor ancho, en px (la fuente: «doble resplandor, 4 px apretado + 30 px difuso»)
  halo2: 7,                // el resplandor apretado, en px
  redondeo: 14,            // esquinas de las tarjetas y ventanas
  grano: 0.05,             // ruido de cinta (la fuente: 0,05 de ruido en el pase VHS)
  vineta: 0.62,            // oscuridad de los bordes (la fuente: 0,62)
  separacion: 2,           // px que se separan el rojo y el azul (la fuente: de 1,2 a 2,2 px a 1920)
  barrido: 0.12,           // oscuridad de las líneas de barrido (la fuente: «2 px de intervalo, 10 % de negro»)
  letra: 'Inter Tight',    // titulares y subtítulos (de palo, muy negra, en cursiva sintética)
  mono: 'JetBrains Mono',  // la letra de la cinta y de las pantallas
  rotulo: 'Instrument Serif', // la palabra en letrero de neón (cursiva)
  inclina: -0.2,           // la cursiva sintética de los titulares (la fuente: Archivo Black cursiva)
  paso: 1,                 // se mueve en unos (cada fotograma)
};
export const ANCHO = 1080, ALTO = 1920;

// ============ TIEMPOS: curvas de 0 a 1 y lo que avanza desde un segundo ============
export const limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const suave = (x) => { x = limita(x); return x * x * (3 - 2 * x); };
/** Curvas de 0 a 1: entra (arranca despacio), sale (frena), suave, rebote (se pasa y vuelve), seno, expo (frena en seco). */
export const curva = {
  entra: (x) => limita(x) ** 2,
  sale: (x) => 1 - (1 - limita(x)) ** 3,
  suave,
  rebote: (x, s = 1.70158) => { x = limita(x) - 1; return 1 + (s + 1) * x * x * x + s * x * x; },
  seno: (x) => 0.5 - 0.5 * Math.cos(Math.PI * limita(x)),
  expo: (x) => { x = limita(x); return x === 1 ? 1 : 1 - Math.pow(2, -10 * x); },
};
/** De 0 a 1, suave, desde t0 durante d segundos. */
export const avance = (t, t0, d = 0.4) => suave((t - t0) / d);
/** Lo que salta al aparecer: 0 antes de t0; luego de 0 a 1 con un pequeño rebote. */
export const salta = (t, t0, d = 0.42) => (t < t0 ? 0 : curva.rebote((t - t0) / d, 2.2));
/** Un vaivén: amplitud a, f vueltas por segundo (respirar, flotar). */
export const flota = (t, a = 6, f = 0.6, fase = 0) => a * Math.sin(2 * Math.PI * f * t + fase);
/** Un golpe de d segundos desde t0: 0, sube a 1 y vuelve a 0. */
export const pulso = (t, t0, d = 0.35) => (t < t0 || t > t0 + d ? 0 : Math.sin((Math.PI * (t - t0)) / d));
/** El segundo en que sale el elemento i de una serie que empieza en t0, uno cada paso segundos. */
export const escalon = (t0, i, paso = 0.12) => t0 + i * paso;
/** El tiempo del look (LOOK.paso 1: cada fotograma). */
export const aPaso = (t) => (LOOK.paso > 1 ? Math.floor((t * 60) / LOOK.paso) * LOOK.paso / 60 : t);

// ============ AZAR con semilla ============
/** const r = azar(7); r() da de 0 a 1, siempre la misma serie con la misma semilla. */
export function azar(semilla) {
  let s = (Math.imul(semilla | 0, 2654435761) >>> 0) || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
/** Un número de a a b para la clave k (siempre el mismo). */
export const al = (k, a = 0, b = 1) => lerp(a, b, azar(k * 9973 + 17)());
/** Ruido suave de una dimensión (de 0 a 1) con semilla: sirve para crestas, temblores lentos y alturas. */
export function ruido(x, semilla = 1) {
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  return lerp(al(i * 131 + semilla * 7919), al((i + 1) * 131 + semilla * 7919), u);
}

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
/** Un degradado lineal de (x0, y0) a (x1, y1) con paradas [[0, '#..'], ...]. */
export function degradado(g, x0, y0, x1, y1, paradas) {
  const d = g.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of paradas) d.addColorStop(limita(o), c);
  return d;
}

// ============ CAMINOS base (devuelven un Path2D) ============
export const P = {
  circulo: (x, y, r) => { const p = new Path2D(); p.arc(x, y, Math.max(0, r), 0, Math.PI * 2); return p; },
  elipse: (x, y, rx, ry, giro = 0) => { const p = new Path2D(); p.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), giro, 0, Math.PI * 2); return p; },
  rect: (x, y, w, h, r = LOOK.redondeo) => { const p = new Path2D(); p.roundRect(x, y, w, h, Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2))); return p; },
  poligono: (pts, cerrado = true) => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); if (cerrado) p.closePath(); return p; },
  /** Un tubo redondeado de a a b, de radio r (brazos, patas, asas, cables). */
  capsula: ([ax, ay], [bx, by], r) => {
    const p = new Path2D(), an = Math.atan2(by - ay, bx - ax);
    p.arc(ax, ay, r, an + Math.PI / 2, an - Math.PI / 2);
    p.arc(bx, by, r, an - Math.PI / 2, an + Math.PI / 2);
    p.closePath(); return p;
  },
  /** Un arco de radio r de a0 a a1 (radianes), abierto. */
  arco: (x, y, r, a0, a1) => { const p = new Path2D(); p.arc(x, y, Math.max(0, r), a0, a1); return p; },
  /** Una curva suave que pasa por los puntos. */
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
  /** Varios caminos en uno (se pintan de una vez). */
  junta: (...caminos) => { const p = new Path2D(); for (const c of caminos.flat()) if (c) p.addPath(c); return p; },
};

/** Los puntos de una curva suave (como P.curva) muestreados: [{ x, y, d }] con d la distancia recorrida. Sirve para
 *  saber dónde está un punto que viaja por un camino (una luz por una flecha) y cuánto mide. */
export function recorrido(pts, porTramo = 16) {
  const n = pts.length, q = (i) => pts[limita(i, 0, n - 1)], out = [];
  if (n < 2) return [{ x: pts[0][0], y: pts[0][1], d: 0 }];
  for (let i = 0; i < n - 1; i++) {
    const [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)];
    const c1 = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], c2 = [c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6];
    for (let k = i ? 1 : 0; k <= porTramo; k++) {
      const u = k / porTramo, m = 1 - u;
      out.push({ x: m * m * m * b[0] + 3 * m * m * u * c1[0] + 3 * m * u * u * c2[0] + u * u * u * c[0], y: m * m * m * b[1] + 3 * m * m * u * c1[1] + 3 * m * u * u * c2[1] + u * u * u * c[1], d: 0 });
    }
  }
  for (let i = 1; i < out.length; i++) out[i].d = out[i - 1].d + Math.hypot(out[i].x - out[i - 1].x, out[i].y - out[i - 1].y);
  return out;
}
/** El punto a una fracción u (0 a 1) de un recorrido, con su dirección (ang). */
export function enRecorrido(r, u) {
  const L = r[r.length - 1].d, d = limita(u) * L;
  let i = 1; while (i < r.length - 1 && r[i].d < d) i++;
  const a = r[i - 1], b = r[i], k = b.d > a.d ? (d - a.d) / (b.d - a.d) : 0;
  return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), ang: Math.atan2(b.y - a.y, b.x - a.x), largo: L };
}
