// base.js: los números del look aurora (LOOK), los tiempos, el azar con semilla, el ruido, el color y los caminos base.
// Todo lo demás del kit se apoya en esto. Ningún nombre de tema.
//
// Los colores salen del código de la fuente (mg-styles-15, demo 12, licencia MIT: LICENCIA-mg-styles-15.txt): la base
// índigo casi negra, las manchas de aurora, el orbe, los degradados del interruptor y del deslizador y la rampa cálida
// de la lente. Están en GUIA.md, apartado 3.

// ============ LOOK: los números del look ============
export const LOOK = {
  // el fondo y la aurora
  fondo: '#040312',        // la base índigo casi negra (PAL.base)
  violeta: '#7050ff',      // las manchas de luz (PAL.*)
  azul: '#2f46f2',
  cian: '#34cff0',
  magenta: '#b653f0',
  indigo: '#3320a8',
  pervinca: '#8c8cff',
  azul2: '#3036d8',
  // la luz y los acentos
  tinta: '#ffffff',        // el texto y las líneas: blanco, con alfa (0,95 lo principal, 0,5 lo secundario)
  apagado: 'rgba(255,255,255,0.5)',
  hielo: '#c9d2ff',        // el blanco frío de las cifras y el canto de la lente
  acento: '#43d3f2',       // el cian de la luz (interruptor, deslizador, halo de la onda)
  acento2: '#7a5cff',      // el violeta del principio de los degradados
  degradado: ['#7a5cff', '#43d3f2'],              // el degradado del look: de violeta a cian (deslizador)
  degradado2: ['#5b7cff', '#43d3f2'],             // el del interruptor encendido
  orbe: ['#e9e4ff', '#9a7cff', '#3f55f0', '#35c8ee'],   // la bola de aurora (de dentro a fuera)
  calido: ['#e07bd8', '#ffb3c7', '#ffd9a8'],     // la rampa cálida (magenta, rosa, melocotón): el acento caliente
  sombra: 'rgba(6,4,36,0.55)',                    // la sombra índigo de textos y cristales
  // el material
  linea: 5,                // grosor de la línea de luz en px del vídeo (objetos, flechas); iconos: tam × 0,075
  borde: 2,                // el filo de luz del cristal (1 px a 1920 en la fuente; 2 px aquí, por el móvil)
  redondeo: 44,            // radio de las tarjetas de cristal
  esmerilado: 30,          // desenfoque del cristal en px del vídeo (backdrop blur de la fuente: 20-40)
  blanco: 0.085,           // la luz blanca que suma el cristal (relleno blanco del 5-10 %)
  grano: 0.045,            // el grano (ruido del 3-5 % contra el banding)
  vineta: 0.38,            // oscuridad de los bordes
  subida: 12,              // lo que sube un texto al aparecer (8 px a 1080 en la fuente; 12 aquí, por el vertical)
  // la letra
  letra: 'Montserrat',     // títulos y cifras, ligera (300 y 200): la de la fuente (Sora 200) no está en la carpeta
  letraUI: 'Inter',        // la de la interfaz y las etiquetas (500 y 600), la misma que la fuente
  letraMono: 'JetBrains Mono', // la monoespaciada (500): terminal, código, una orden escrita (OFL, de estilos/kit/fonts)
  minimo: 44,              // el texto más pequeño que se lee en el móvil (px del vídeo); datos secundarios: 36
  paso: 1,                 // se mueve en unos: todo es lento y continuo
};
export const ANCHO = 1080, ALTO = 1920, TAU = Math.PI * 2;

// ============ TIEMPOS ============
export const limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const suave = (x) => { x = limita(x); return x * x * (3 - 2 * x); };
/** Curvas de 0 a 1. En este look manda `seno` (respiración): nada rápido, nada que rebote. */
export const curva = {
  seno: (x) => 0.5 - 0.5 * Math.cos(Math.PI * limita(x)),
  sale: (x) => 1 - (1 - limita(x)) ** 3,
  entra: (x) => limita(x) ** 2,
  suave,
};
/** De 0 a 1, en seno, desde t0 durante d segundos (por defecto 0,8 s: en este look todo entra despacio). */
export const avance = (t, t0, d = 0.8) => curva.seno((t - t0) / d);
/** La entrada del look: opacidad y una subida de LOOK.subida px. Devuelve { a, dy }: alfa de 0 a 1 y lo que falta
 *  por subir. Es la única forma de aparecer que tiene el look (la de la fuente: «opacity + 8 px»). */
export const aparece = (t, t0, d = 0.8, sube = LOOK.subida) => { const k = limita((t - t0) / d); return { a: curva.seno(k), dy: sube * (1 - curva.sale(k)) }; };
/** Una entrada que SE VE en la hoja y en el detector de quietud (revisar.mjs): la cosa llega desde lejos (desde: px de
 *  recorrido, 160 por defecto; positivo, desde abajo) frenando, sin rebote, en d segundos (0,9). Devuelve { a, dy }
 *  como aparece(). Para la cosa principal de un plano que, si no, empezaría casi quieta. */
export const llegaDesde = (t, t0, d = 0.9, desde = 160) => { const k = limita((t - t0) / d); return { a: curva.seno(Math.min(1, k * 1.6)), dy: desde * (1 - curva.sale(k)) }; };
/** Un vaivén lento (flotar, respirar): amplitud a, f vueltas por segundo. */
export const flota = (t, a = 8, f = 0.18, fase = 0) => a * Math.sin(TAU * f * t + fase);
/** Un golpe suave de d segundos desde t0: 0, sube a 1 y vuelve a 0 (en seno). */
export const pulso = (t, t0, d = 0.9) => (t < t0 || t > t0 + d ? 0 : Math.sin((Math.PI * (t - t0)) / d));
/** El segundo en que sale el elemento i de una serie que empieza en t0. */
export const escalon = (t0, i, paso = 0.14) => t0 + i * paso;
export const aPaso = (t) => (LOOK.paso > 1 ? Math.floor((t * 60) / LOOK.paso) * LOOK.paso / 60 : t);

// ============ AZAR con semilla ============
export function azar(semilla) {
  let s = (Math.imul(semilla | 0, 2654435761) >>> 0) || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
export const al = (k, a = 0, b = 1) => lerp(a, b, azar(k * 9973 + 17)());

// ============ RUIDO suave (de -1 a 1), con semilla fija: para la aurora y las cosas que respiran ============
const PERM = (() => { const r = azar(1312), p = Array.from({ length: 256 }, (_, i) => i); for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } return Uint8Array.from([...p, ...p]); })();
const VAL = (() => { const r = azar(77); return Float32Array.from({ length: 256 }, () => r() * 2 - 1); })();
const fade = (x) => x * x * x * (x * (x * 6 - 15) + 10);
/** Ruido de valor en 3D: ruido(x, y, z) de -1 a 1, continuo. */
export function ruido(x, y, z = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi, u = fade(xf), v = fade(yf), w = fade(zf);
  const X = xi & 255, Y = yi & 255, Z = zi & 255;
  const h = (a, b, c) => VAL[PERM[PERM[PERM[a] + b] + c]];
  const l = (a, b, k) => a + (b - a) * k;
  return l(
    l(l(h(X, Y, Z), h(X + 1, Y, Z), u), l(h(X, Y + 1, Z), h(X + 1, Y + 1, Z), u), v),
    l(l(h(X, Y, Z + 1), h(X + 1, Y, Z + 1), u), l(h(X, Y + 1, Z + 1), h(X + 1, Y + 1, Z + 1), u), v), w);
}

// ============ COLOR ============
export function aRgb(c) {
  if (c[0] === '#') { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  const m = c.match(/[\d.]+/g); return [+m[0], +m[1], +m[2]];
}
/** '#rrggbb' → 'rgba(r,g,b,a)'. */
export function rgba(c, a = 1) { const [r, g, b] = aRgb(c); return `rgba(${r},${g},${b},${a})`; }
/** Mezcla dos colores (k de 0 a 1). */
export function mezcla(a, b, k) {
  const x = aRgb(a), y = aRgb(b);
  return '#' + [0, 1, 2].map((i) => Math.round(lerp(x[i], y[i], limita(k))).toString(16).padStart(2, '0')).join('');
}
/** Un degradado lineal de (x0,y0) a (x1,y1) con una lista de colores repartidos (o [pos, color]). */
export function degradado(g, x0, y0, x1, y1, colores = LOOK.degradado, alfa = 1) {
  const d = g.createLinearGradient(x0, y0, x1, y1);
  colores.forEach((c, i) => { const [o, col] = Array.isArray(c) ? c : [i / Math.max(1, colores.length - 1), c]; d.addColorStop(o, rgba(col, alfa)); });
  return d;
}

// ============ CAMINOS BASE (Path2D) ============
export const P = {
  circulo: (x, y, r) => { const p = new Path2D(); p.arc(x, y, Math.max(0, r), 0, TAU); return p; },
  elipse: (x, y, rx, ry, giro = 0) => { const p = new Path2D(); p.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), giro, 0, TAU); return p; },
  rect: (x, y, w, h, r = LOOK.redondeo) => { const p = new Path2D(); p.roundRect(x, y, w, h, Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2))); return p; },
  /** Una píldora: rectángulo con los extremos redondos. */
  capsula: (x, y, w, h) => P.rect(x, y, w, h, Math.min(Math.abs(w), Math.abs(h)) / 2),
  /** Un palo redondeado de (x0,y0) a (x1,y1), de grueso gr (brazos, patas, asas). */
  palo: (x0, y0, x1, y1, gr) => {
    const a = Math.atan2(y1 - y0, x1 - x0), r = gr / 2, p = new Path2D();
    p.arc(x0, y0, r, a + Math.PI / 2, a - Math.PI / 2); p.arc(x1, y1, r, a - Math.PI / 2, a + Math.PI / 2); p.closePath(); return p;
  },
  poligono: (pts, cerrado = true) => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); if (cerrado) p.closePath(); return p; },
  arco: (x, y, r, a0, a1) => { const p = new Path2D(); p.arc(x, y, r, a0, a1); return p; },
  /** Una curva suave que pasa por los puntos (Catmull-Rom). */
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
  /** Un camino SVG ('M0 0 L10 10 ...') movido a (x, y) y escalado por k. */
  svg: (d, x = 0, y = 0, k = 1) => { const p = new Path2D(); p.addPath(new Path2D(d), new DOMMatrix([k, 0, 0, k, x, y])); return p; },
  /** Varios caminos en uno (para pintarlos con una sola llamada). CUIDADO: el relleno es «nonzero», así que dos formas
   *  que se solapan y van en sentido contrario (un círculo y un polígono dibujado al revés) dejan un AGUJERO donde se
   *  cruzan. Para una silueta, no las juntes: pásalas como partes separadas o usa P.une. */
  junta: (...ps) => { const p = new Path2D(); ps.flat().forEach((q) => p.addPath(q)); return p; },
  /** Varias formas que forman UNA parte de una silueta: devuelve la lista, y silueta() rellena cada una por su cuenta
   *  (sin agujeros aunque se solapen). Sirve como { c: P.une(a, b), luz: 0.1 }. */
  une: (...ps) => ps.flat(),
  /** Una gota con la punta arriba: (x, y) el centro de la parte redonda, r su radio; alto: de la punta al fondo (2,6 r). */
  gota: (x, y, r, alto = r * 2.6) => {
    const p = new Path2D(), yt = y + r - alto, a = Math.asin(Math.min(0.95, r / Math.max(r * 1.05, y - yt)));
    p.moveTo(x, yt);
    p.bezierCurveTo(x + r * 0.25, yt + (y - yt) * 0.35, x + r * Math.cos(a) * 1.02, y - r * Math.sin(a) - r * 0.2, x + r * Math.cos(a), y - r * Math.sin(a));
    p.arc(x, y, r, -a, Math.PI + a);
    p.bezierCurveTo(x - r * Math.cos(a) * 1.02, y - r * Math.sin(a) - r * 0.2, x - r * 0.25, yt + (y - yt) * 0.35, x, yt);
    p.closePath(); return p;
  },
  /** Una rueda dentada en silueta (solo el contorno de fuera; el agujero del eje, { c: P.circulo(x, y, r * 0.3),
   *  quita: true }). n dientes; diente: lo que sobresalen (r × 0,2); giro en radianes. */
  engranaje: (x, y, r, n = 8, diente = r * 0.2, giro = 0) => {
    const p = new Path2D(), ri = r - diente, paso = TAU / n;
    for (let i = 0; i < n; i++) {
      const a = giro + i * paso, pts = [[ri, a - paso * 0.5], [ri, a - paso * 0.24], [r, a - paso * 0.16], [r, a + paso * 0.16], [ri, a + paso * 0.24]];
      pts.forEach(([rr, aa], j) => (i === 0 && j === 0 ? p.moveTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr) : p.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr)));
    }
    p.closePath(); return p;
  },
  /** Un recipiente abierto de lado (vaso, taza, cubo, maceta, frasco): (x, yb) el centro del fondo; arriba y abajo: los
   *  anchos de la boca y del fondo; alto; r: el redondeo del fondo. La boca se dibuja aparte con P.elipse si se ve. */
  vaso: (x, yb, arriba, abajo, alto, r = abajo * 0.12) => {
    const p = new Path2D(), ya = yb - alto;
    p.moveTo(x - arriba / 2, ya); p.lineTo(x + arriba / 2, ya);
    p.arcTo(x + abajo / 2, yb, x, yb, r); p.arcTo(x - abajo / 2, yb, x - arriba / 2, ya, r);
    p.closePath(); return p;
  },
};
/** Puntos a lo largo de una polilínea: devuelve f(u) → [x, y, ángulo] (u de 0 a 1, por longitud). */
export function recorrido(pts) {
  const L = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = L[L.length - 1] || 1;
  const f = (u) => {
    const d = limita(u) * tot;
    let i = 1; while (i < L.length - 1 && L[i] < d) i++;
    const k = (d - L[i - 1]) / ((L[i] - L[i - 1]) || 1), a = pts[i - 1], b = pts[i];
    return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), Math.atan2(b[1] - a[1], b[0] - a[0])];
  };
  f.largo = tot;
  return f;
}
/** Una curva suave muestreada en puntos (para recorrido y para dibujarla a trozos). */
export function muestrea(pts, n = 48) {
  if (pts.length < 3) return pts;
  const out = [], m = pts.length;
  const q = (i) => pts[limita(i, 0, m - 1)];
  for (let i = 0; i < m - 1; i++) {
    const [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)];
    const c1 = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], c2 = [c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6];
    const k = Math.ceil(n / (m - 1));
    for (let j = 0; j < k; j++) {
      const s = j / k, r = 1 - s;
      out.push([0, 1].map((e) => r * r * r * b[e] + 3 * r * r * s * c1[e] + 3 * r * s * s * c2[e] + s * s * s * c[e]));
    }
  }
  out.push(pts[m - 1]);
  return out;
}

// ============ LIENZOS DE TRABAJO (se reutilizan; nunca guardan nada de un fotograma al siguiente) ============
const lienzos = {};
export function lienzo(nombre, w, h) {
  let c = lienzos[nombre];
  if (!c) { c = lienzos[nombre] = document.createElement('canvas'); }
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  const g = c.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none';
  g.shadowBlur = 0; g.shadowColor = 'rgba(0,0,0,0)'; g.shadowOffsetX = g.shadowOffsetY = 0;
  g.clearRect(0, 0, w, h);
  return [c, g];
}
