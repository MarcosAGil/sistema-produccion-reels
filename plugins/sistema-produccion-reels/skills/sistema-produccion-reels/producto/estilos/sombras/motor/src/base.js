// base.js: los números del look sombras y lo que usan todas las piezas: el color, el azar con semilla, los tiempos y
// los caminos base. Nada de un tema.
//
// Reglas del kit (estilos/CONTRATO-LOOK.md):
//   - Todo sale del segundo t. Nada se guarda de un fotograma al siguiente (se dibujan sueltos, en varias páginas y sin
//     orden). Se puede guardar algo QUIETO y con semilla (la trama de la tela), nunca un estado que avance.
//   - Azar siempre con semilla: azar(7)() da lo mismo en cada fotograma. Nunca Math.random() ni el reloj.
//   - Ningún nombre de tema: una pieza que solo sirve para un vídeo va en el shots.js de ese vídeo.

// ============ LOOK: los números del look ============
// Teatro de sombras: una pantalla de tela iluminada por detrás con una lámpara cálida (más clara en el centro), las
// figuras como siluetas casi negras con calados por donde pasa la luz, capas de atrás más claras y borrosas, y un
// único tinte que brilla (piel teñida) para lo que la voz marca.
export const LOOK = {
  // la pantalla (la luz que pasa por la tela)
  centro: '#ffe7ad',       // el foco de la lámpara, lo más claro del fotograma
  pantalla: '#f5ae55',     // ámbar: la tela iluminada a media distancia del foco
  borde: '#bd5a1e',        // la tela lejos del foco, ya naranja tostado
  fondo: '#2b0e05',        // lo que no recibe luz: las esquinas, la sala
  // las siluetas
  tinta: '#150b06',        // la silueta pegada a la tela: casi negro, cálido (nunca #000)
  lejos: '#c9773a',        // a qué color tiende una capa lejana (prof 1): más clara, nunca más que la tela
  // el tinte (piel teñida): el único color vivo. acento2 solo si la historia tiene dos lados.
  acento: '#e5301c',       // bermellón
  acento2: '#1d9a86',      // jade
  claro: '#fff1cc',        // la luz de un calado grande o de una letra recortada, cuando se pinta a propósito
  // placa de los subtítulos y del texto
  laca: '#1d0f08',         // tabla lacada
  oro: '#d9a44a',          // el filete fino de la placa
  // trazo y textura
  linea: 5,                // grosor del filo tallado (el borde macizo que deja un calado), px a 1080
  varilla: 3.5,            // grosor de una varilla
  desenfoque: 9,           // px de desenfoque de una capa a prof 1
  tela: 0.13,              // fuerza de la trama de la tela (multiply)
  grano: 0.05,             // grano fino encima de todo
  vineta: 0.62,            // viñeta cálida (hacia marrón, nunca gris)
  halo: 0.22,              // el resplandor de la luz alrededor de los calados (bloom barato)
  letra: 'Lora Sombras',   // Lora (OFL), con remate: la de las placas
  mono: 'Mono Sombras',    // JetBrains Mono (OFL): solo para texto de máquina dentro de una interfaz
  paso: 1,                 // 1: en unos (el teatro se mueve seguido); las llamas y el agua van a 12 por segundo
};
export const ANCHO = 1080, ALTO = 1920, TAU = Math.PI * 2;

// ============ números ============
export const limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const suave = (x) => { x = limita(x); return x * x * (3 - 2 * x); };

// ============ azar con semilla ============
/** const r = azar(7); r() da de 0 a 1, siempre la misma serie con la misma semilla. */
export function azar(semilla) {
  let s = (Math.imul((semilla | 0) + 0x9e37, 2654435761) >>> 0) || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
/** Un número de a a b para la clave k (siempre el mismo). */
export const al = (k, a = 0, b = 1) => lerp(a, b, azar(k * 9973 + 17)());
/** Ruido suave de 1 dimensión (de -1 a 1) con semilla: para el temblor de la mano y el parpadeo de la lámpara. */
export function ruido(x, semilla = 0) {
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  const h = (n) => { const r = Math.sin((n + semilla * 131.7) * 127.1) * 43758.5453; return (r - Math.floor(r)) * 2 - 1; };
  return lerp(h(i), h(i + 1), u);
}

// ============ color ============
const hex = (c) => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
/** '#rrggbb' → 'rgba(r,g,b,a)'. */
export function rgba(c, a = 1) { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; }
/** Mezcla dos colores '#rrggbb' (k de 0 a 1). */
export function mezcla(a, b, k) {
  const x = hex(a), y = hex(b);
  return '#' + x.map((v, i) => Math.round(lerp(v, y[i], limita(k))).toString(16).padStart(2, '0')).join('');
}
/** Un color con más o menos luz (k 1: igual; 0,5: la mitad; 1,2: más claro, sin pasar de 255). */
export function luzDe(c, k) { return '#' + hex(c).map((v) => Math.round(limita(v * k, 0, 255)).toString(16).padStart(2, '0')).join(''); }

// ============ caminos base (Path2D) ============
export const P = {
  circulo: (x, y, r) => { const p = new Path2D(); p.arc(x, y, Math.max(0, r), 0, TAU); return p; },
  elipse: (x, y, rx, ry, giro = 0) => { const p = new Path2D(); p.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), giro, 0, TAU); return p; },
  rect: (x, y, w, h, r = 0) => { const p = new Path2D(); p.roundRect(x, y, w, h, Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2))); return p; },
  poligono: (pts, cerrado = true) => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); if (cerrado) p.closePath(); return p; },
  /** Una curva suave que pasa por los puntos (cerrada o abierta). */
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
  /** Una almendra (ojo, hoja, rendija) de largo l y ancho a, girada. */
  almendra: (x, y, l, a, giro = 0) => {
    const p = new Path2D(), c = Math.cos(giro), s = Math.sin(giro), pt = (u, v) => [x + u * c - v * s, y + u * s + v * c];
    p.moveTo(...pt(-l / 2, 0)); p.quadraticCurveTo(...pt(0, -a), ...pt(l / 2, 0)); p.quadraticCurveTo(...pt(0, a), ...pt(-l / 2, 0)); p.closePath();
    return p;
  },
  /** Un rombo de centro (x, y) y semiejes rx, ry. */
  rombo: (x, y, rx, ry = rx) => P.poligono([[x, y - ry], [x + rx, y], [x, y + ry], [x - rx, y]]),
  /** Una media luna (escama) que se abre hacia abajo. */
  medialuna: (x, y, r) => { const p = new Path2D(); p.arc(x, y, r, 0.08 * Math.PI, 0.92 * Math.PI); p.arc(x, y - r * 0.42, r * 0.86, 0.86 * Math.PI, 0.14 * Math.PI, true); p.closePath(); return p; },
  /** Una banda gruesa que sigue una línea de puntos (para varillas gruesas, ramas, el cuerpo de una flecha). */
  banda: (pts, ancho0, ancho1 = ancho0) => {
    const izq = [], der = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
      const w = lerp(ancho0, ancho1, n > 1 ? i / (n - 1) : 0) / 2, nx = -dy / L * w, ny = dx / L * w;
      izq.push([pts[i][0] + nx, pts[i][1] + ny]); der.push([pts[i][0] - nx, pts[i][1] - ny]);
    }
    return P.poligono([...izq, ...der.reverse()]);
  },
};
/** Puntos de una curva cuadrática de a a b con el control c (n puntos), para bandas y flechas. */
export function puntosCurva(a, c, b, n = 24, hasta = 1) {
  const r = [];
  for (let i = 0; i <= n; i++) {
    const u = (i / n) * hasta, v = 1 - u;
    r.push([v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], v * v * a[1] + 2 * v * u * c[1] + u * u * b[1]]);
  }
  return r;
}
