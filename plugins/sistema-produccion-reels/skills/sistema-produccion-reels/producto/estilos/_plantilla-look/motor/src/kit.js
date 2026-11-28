// kit.js: las primitivas base de un look nuevo, en canvas 2D. Son ingredientes, no planos de un tema: el fondo, la
// forma, el texto, la cámara, los tiempos y el azar con semilla. Un look nuevo cambia LOOK (los números medidos de su
// referencia, estilos/NUEVO-LOOK.md) y va sumando aquí sus piezas, dibujadas con estas primitivas.
//
// Reglas del kit (estilos/CONTRATO-LOOK.md):
//   - Todo sale del segundo t. Nada se guarda de un fotograma al siguiente (se dibujan sueltos, en varias páginas y sin
//     orden). Se puede guardar algo QUIETO y con semilla (una textura de grano), nunca un estado que avance.
//   - Azar siempre con semilla: azar(7)() da lo mismo en cada fotograma. Nunca Math.random() ni el reloj.
//   - Ningún nombre de tema: una pieza que solo sirve para un vídeo va en el shots.js de ese vídeo.

// ============ LOOK: los números del look (de referencia.mjs y movimiento.mjs; la tabla está en NUEVO-LOOK.md) ============
export const LOOK = {
  fondo: '#14161b',        // el primer color de la paleta medida (el que más ocupa)
  fondo2: '#1d2027',       // el segundo tono del fondo, si es un degradado (si no, igual que fondo)
  tinta: '#f1ede4',        // el color de las líneas y del texto: el frecuente que más contrasta con el fondo
  apagado: '#6f747e',      // lo de fondo, lo ya dicho
  acento: '#ff7a45',       // el puro de la familia viva con más peso (uno por vídeo, dos como mucho)
  acento2: '#5fb8ff',      // el segundo acento, si la referencia lo tiene
  linea: 6,                // grosor de línea normal en px del vídeo (la medida a 1080, escalada al tamaño del dibujo)
  redondeo: 18,            // radio de las esquinas de las formas (0: esquinas vivas)
  grano: 0.05,             // intensidad del grano (0: limpio). Medido < 1: 0; de 1 a 3: 0,04-0,08; más: 0,1-0,15
  vineta: 0.35,            // oscuridad de los bordes (0: sin viñeta)
  letra: 'Inter',          // la letra (la carga main.js desde ../fonts; solo letras con licencia OFL)
  paso: 1,                 // 1: se mueve en unos (cada fotograma); 2: en doses (el tiempo salta cada 2 de 60)
};
export const ANCHO = 1080, ALTO = 1920;

// ============ TIEMPOS: curvas de 0 a 1 y lo que avanza desde un segundo ============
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
/** Un vaivén: amplitud a, f vueltas por segundo (respirar, flotar). */
export const flota = (t, a = 6, f = 0.6, fase = 0) => a * Math.sin(2 * Math.PI * f * t + fase);
/** Un golpe de d segundos desde t0: 0, sube a 1 y vuelve a 0. */
export const pulso = (t, t0, d = 0.35) => (t < t0 || t > t0 + d ? 0 : Math.sin((Math.PI * (t - t0)) / d));
/** El segundo en que sale el elemento i de una serie que empieza en t0, uno cada paso segundos. */
export const escalon = (t0, i, paso = 0.12) => t0 + i * paso;
/** El tiempo del look: con LOOK.paso 2, salta cada 2 fotogramas de 60 (en doses). Llámalo al principio de cada plano. */
export const aPaso = (t) => (LOOK.paso > 1 ? Math.floor((t * 60) / LOOK.paso) * LOOK.paso / 60 : t);

// ============ AZAR con semilla ============
/** const r = azar(7); r() da de 0 a 1, siempre la misma serie con la misma semilla. */
export function azar(semilla) {
  let s = (Math.imul(semilla | 0, 2654435761) >>> 0) || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
/** Un número de a a b para la clave k (siempre el mismo). */
export const al = (k, a = 0, b = 1) => lerp(a, b, azar(k * 9973 + 17)());

// ============ CÁMARA: { x, y, z, r }: el punto del mundo en el centro de la pantalla, el zoom y el giro ============
export const cam = (x = 540, y = 960, z = 1, r = 0) => ({ x, y, z, r });
/** Mezcla dos cámaras (k de 0 a 1). */
export const entre = (A, B, k) => ({ x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), z: A.z * Math.pow(B.z / A.z, k), r: lerp(A.r || 0, B.r || 0, k) });
/** De a a b durante el plano (lt: el segundo en el plano; T: lo que dura). Todo plano empuja o deriva un poco. */
export const deriva = (lt, T, a, b) => entre(a, b, curva.seno(lt / T));
/** La sacude un momento cuando algo cae (desde t0, d segundos, f px). */
export function sacude(c, t, t0, d = 0.3, f = 14) {
  const k = t < t0 || t > t0 + d ? 0 : 1 - (t - t0) / d;
  return { ...c, x: c.x + f * k * Math.sin(t * 91), y: c.y + f * k * Math.cos(t * 77) };
}
/** Dibuja fn(g) con la cámara puesta. */
export function conCamara(g, c, fn) {
  g.save();
  g.translate(ANCHO / 2, ALTO / 2); g.rotate(c.r || 0); g.scale(c.z, c.z); g.translate(-c.x, -c.y);
  fn(g);
  g.restore();
}
/** Dónde cae en la pantalla un punto del mundo (para poner encima un texto que no se escala). */
export function aPantalla(c, x, y) {
  const dx = (x - c.x) * c.z, dy = (y - c.y) * c.z, co = Math.cos(c.r || 0), si = Math.sin(c.r || 0);
  return [ANCHO / 2 + dx * co - dy * si, ALTO / 2 + dx * si + dy * co];
}

// ============ FONDO ============
/** El fondo del look: un degradado de arriba abajo (fondo2 → fondo), una luz grande detrás de lo importante y la
 *  viñeta. o.luz: { x, y, r, color, a } (null: sin luz). */
export function fondo(g, o = {}) {
  const arriba = o.arriba || LOOK.fondo2, abajo = o.abajo || LOOK.fondo;
  const d = g.createLinearGradient(0, 0, 0, ALTO);
  d.addColorStop(0, arriba); d.addColorStop(1, abajo);
  g.fillStyle = d; g.fillRect(0, 0, ANCHO, ALTO);
  const luz = o.luz === null ? null : { x: 540, y: 1000, r: 900, color: LOOK.tinta, a: 0.06, ...(o.luz || {}) };
  if (luz) {
    const l = g.createRadialGradient(luz.x, luz.y, 0, luz.x, luz.y, luz.r);
    l.addColorStop(0, rgba(luz.color, luz.a)); l.addColorStop(1, rgba(luz.color, 0));
    g.fillStyle = l; g.fillRect(0, 0, ANCHO, ALTO);
  }
  const v = o.vineta ?? LOOK.vineta;
  if (v > 0) {
    const r = g.createRadialGradient(540, 960, 600, 540, 960, 1250);
    r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, `rgba(0,0,0,${v})`);
    g.fillStyle = r; g.fillRect(0, 0, ANCHO, ALTO);
  }
}
// El grano: una textura quieta con semilla (se hace una vez) que se desplaza cada fotograma según t.
let texturaGrano = null;
export function grano(g, t, cantidad = LOOK.grano) {
  if (!(cantidad > 0)) return;
  if (!texturaGrano) {
    texturaGrano = document.createElement('canvas'); texturaGrano.width = texturaGrano.height = 256;
    const gg = texturaGrano.getContext('2d'), im = gg.createImageData(256, 256), r = azar(4242);
    for (let i = 0; i < im.data.length; i += 4) { const v = r() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
    gg.putImageData(im, 0, 0);
  }
  const k = Math.floor(t * 30), ox = (k * 97) % 256, oy = (k * 57) % 256;
  g.save(); g.globalAlpha = cantidad; g.globalCompositeOperation = 'overlay';
  g.fillStyle = g.createPattern(texturaGrano, 'repeat');
  g.translate(-ox, -oy); g.fillRect(0, 0, ANCHO + 256, ALTO + 256);
  g.restore();
}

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

// ============ FORMA: caminos y cómo se pintan ============
/** Los caminos base (devuelven un Path2D). */
export const P = {
  circulo: (x, y, r) => { const p = new Path2D(); p.arc(x, y, Math.max(0, r), 0, Math.PI * 2); return p; },
  elipse: (x, y, rx, ry, giro = 0) => { const p = new Path2D(); p.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), giro, 0, Math.PI * 2); return p; },
  rect: (x, y, w, h, r = LOOK.redondeo) => { const p = new Path2D(); p.roundRect(x, y, w, h, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2)); return p; },
  poligono: (pts, cerrado = true) => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); if (cerrado) p.closePath(); return p; },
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
};
/** Pinta un camino con el material del look.
 *  o: { relleno, trazo, grosor, alfa, sombra (px de desplazamiento), brillo (px de resplandor), fijo (el grosor no
 *  cambia con el zoom de la cámara: true por defecto), u (0 a 1: lo dibujado del trazo), largo (lo que mide el
 *  camino, más o menos: con u, se dibuja u × largo) } */
export function forma(g, camino, o = {}) {
  const { relleno = null, trazo = LOOK.tinta, alfa = 1, sombra = 0, brillo = 0, fijo = true } = o;
  const zoom = fijo ? Math.hypot(g.getTransform().a, g.getTransform().b) || 1 : 1;
  const grosor = (o.grosor ?? LOOK.linea) / zoom;
  g.save(); g.globalAlpha *= alfa; g.lineJoin = 'round'; g.lineCap = 'round';
  if (sombra && relleno) { g.save(); g.translate(sombra * 0.4, sombra); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fill(camino); g.restore(); }
  if (relleno) { g.fillStyle = relleno; g.fill(camino); }
  if (trazo && grosor > 0 && !(o.u != null && o.u <= 0)) {
    if (o.u != null && o.u < 1) { g.setLineDash([(o.largo || 1000) * o.u, 1e5]); }
    if (brillo) { g.shadowColor = trazo; g.shadowBlur = brillo; }
    g.strokeStyle = trazo; g.lineWidth = grosor; g.stroke(camino);
  }
  g.restore();
}

// ============ TEXTO ============
/** Escribe un texto con la letra del look. o: { tam, peso, color, alinea ('center', 'left', 'right'), p (0 a 1: cuánto
 *  ha aparecido; sube un poco y se aclara), letras (0 a 1: se escribe letra a letra), max (ancho máximo) }. Devuelve
 *  su ancho. Un texto va en su hueco, sin tocar nada, dentro de la zona útil (x 60-950, y 510-1440). */
export function texto(g, str, x, y, o = {}) {
  const { tam = 56, peso = 700, color = LOOK.tinta, alinea = 'center', p = 1, letras = 1 } = o;
  if (p <= 0 || letras <= 0) return 0;
  g.save();
  g.font = `${peso} ${tam}px "${o.letra || LOOK.letra}", sans-serif`;
  g.textAlign = alinea; g.textBaseline = 'middle'; g.fillStyle = color;
  g.globalAlpha *= limita(p * 1.6);
  const s = letras < 1 ? str.slice(0, Math.ceil(str.length * letras)) : str;
  const w = g.measureText(str).width;
  g.fillText(s, x, y + (1 - limita(p)) * tam * 0.4, o.max);
  g.restore();
  return w;
}
