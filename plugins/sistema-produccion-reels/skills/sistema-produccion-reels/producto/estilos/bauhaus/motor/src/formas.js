// formas.js: las formas base del look y cómo se imprimen. Todo lo que sale en un plano bauhaus está hecho con estas:
// círculo, cuarto de círculo, medio círculo, cuadrado o barra, triángulo, anillo y sector. Tinta plena, cantos vivos,
// sin degradados, sin sombras, sin contorno en lo relleno y sin transparencias entre formas (la de arriba tapa).
import { LOOK, M, TAU, col, io2, in2, lerp, limita } from './base.js';
import { registro } from './prensa.js';

const Q = Math.PI / 2;   // un cuarto de vuelta

// ============ CAMINOS (devuelven un Path2D) ============
export const P = {
  circulo: (x, y, r) => { const p = new Path2D(); p.arc(x, y, Math.max(0, r), 0, TAU); return p; },
  /** Rectángulo de esquinas vivas (x, y: arriba a la izquierda). */
  rect: (x, y, w, h) => { const p = new Path2D(); p.rect(x, y, w, h); return p; },
  /** Cuadrado de lado l centrado en x, y. */
  cuadrado: (x, y, l) => P.rect(x - l / 2, y - l / 2, l, l),
  /** Cuarto de círculo con el vértice (el eje) en px, py y radio r. a: en cuartos de vuelta (0: abre hacia abajo a la
   *  derecha; 1: abajo a la izquierda; 2: arriba a la izquierda; 3: arriba a la derecha). Girar = sumar 1 a a. */
  cuarto: (px, py, r, a = 0) => { const p = new Path2D(), a0 = a * Q; p.moveTo(px, py); p.arc(px, py, Math.max(0, r), a0, a0 + Q); p.closePath(); return p; },
  /** Medio círculo con el lado recto pasando por cx, cy. a en cuartos (0: la curva abajo; 1: a la izquierda; 2: arriba; 3: a la derecha). */
  medio: (cx, cy, r, a = 0) => { const p = new Path2D(), a0 = a * Q; p.moveTo(cx + r * Math.cos(a0), cy + r * Math.sin(a0)); p.arc(cx, cy, Math.max(0, r), a0, a0 + Math.PI); p.closePath(); return p; },
  /** Triángulo dentro de la caja x, y, w, h, que apunta 'arriba', 'abajo', 'izq' o 'der'. */
  triangulo: (x, y, w, h, apunta = 'arriba') => {
    const v = { arriba: [[x, y + h], [x + w, y + h], [x + w / 2, y]], abajo: [[x, y], [x + w, y], [x + w / 2, y + h]],
      izq: [[x + w, y], [x + w, y + h], [x, y + h / 2]], der: [[x, y], [x, y + h], [x + w, y + h / 2]] }[apunta];
    return P.poligono(v);
  },
  /** Medio cuadrado cortado por la diagonal (la pieza de esquina). k en cuartos: qué esquina queda llena. */
  esquina: (x, y, l, k = 0) => {
    const c = [[x, y], [x + l, y], [x + l, y + l], [x, y + l]], i = ((Math.round(k) % 4) + 4) % 4;
    return P.poligono([c[i], c[(i + 1) % 4], c[(i + 3) % 4]]);
  },
  anillo: (x, y, r0, r1) => { const p = new Path2D(); p.arc(x, y, r1, 0, TAU); p.moveTo(x + r0, y); p.arc(x, y, Math.max(0, r0), 0, TAU, true); return p; },
  /** Sector (porción de tarta) desde a0 hasta a1 en radianes; 0 es arriba y crece en el sentido del reloj. */
  sector: (x, y, r, a0, a1) => { const p = new Path2D(); p.moveTo(x, y); p.arc(x, y, r, a0 - Q, a1 - Q); p.closePath(); return p; },
  /** Una barra de grosor w de un punto a otro, de cantos rectos (brazos, piernas, palos, ejes). */
  barra: (x1, y1, x2, y2, w) => {
    const L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = (-(y2 - y1) / L) * w / 2, ny = ((x2 - x1) / L) * w / 2;
    return P.poligono([[x1 + nx, y1 + ny], [x2 + nx, y2 + ny], [x2 - nx, y2 - ny], [x1 - nx, y1 - ny]]);
  },
  poligono: (pts, cerrado = true) => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); if (cerrado) p.closePath(); return p; },
  /** Una línea abierta por los puntos (para trazo). */
  linea: (pts) => P.poligono(pts, false),
  /** Un arco abierto (para trazo): centro, radio, de a0 a a1 (0 arriba, sentido del reloj). */
  arco: (x, y, r, a0, a1) => { const p = new Path2D(); p.arc(x, y, r, a0 - Q, a1 - Q, a1 < a0); return p; },
};

// ============ IMPRIMIR ============
/** Dibuja fn() con la plancha de una tinta (su desregistro). Para lo que no es un camino: letras, imágenes. */
export function conRegistro(g, tinta, fn) {
  const [dx, dy] = registro(tinta), m = g.getTransform();
  g.save();
  g.setTransform(new DOMMatrix([1, 0, 0, 1, dx, dy]).multiply(m));
  fn();
  g.restore();
}
/** Imprime un camino relleno con una tinta: 'rojo', 'amarillo', 'azul', 'negro' o 'papel' (papel = un hueco, una
 *  letra calada). La plancha de cada tinta cae un poco movida (REGISTRO): no se corrige, es el look. */
export function forma(g, camino, tinta = 'negro', regla = 'nonzero') {
  if (!tinta) return;
  conRegistro(g, tinta, () => { g.fillStyle = col(tinta); g.fill(camino, regla); });
}
/** Un trazo (una línea de camino, una guía, una flecha). o: { tinta ('negro'), grosor (LOOK.linea, en px de pantalla:
 *  no engorda con el zoom), u (0 a 1: lo dibujado), largo (lo que mide el camino, para u), cabo ('butt' | 'square') }. */
export function trazo(g, camino, o = {}) {
  const { tinta = 'negro', grosor = LOOK.linea, u = 1, largo = 2000, cabo = 'butt' } = o;
  if (u <= 0) return;
  const z = Math.hypot(g.getTransform().a, g.getTransform().b) || 1;
  conRegistro(g, tinta, () => {
    g.lineCap = cabo; g.lineJoin = 'miter'; g.strokeStyle = col(tinta); g.lineWidth = grosor / z;
    if (u < 1) g.setLineDash([largo * u, 1e5]);
    g.stroke(camino);
  });
}

// ============ COLOCAR Y APARECER ============
/** Dibuja fn(g) movido a x, y, girado `giro` (radianes) y escalado `s` (o sx, sy). */
export function en(g, x, y, fn, giro = 0, s = 1, sy = s) {
  g.save(); g.translate(x, y); if (giro) g.rotate(giro); if (s !== 1 || sy !== s) g.scale(s, sy); fn(g); g.restore();
}
/** Cómo aparece una pieza, con la curva del look y sin rebote. u de 0 a 1 (golpe(t, t0)). ax, ay: su eje (la
 *  esquina o la base sobre la que se apoya). modo:
 *   'crece'    escala desde el eje (un cuadrado que sale de su esquina)
 *   'voltea'   se da la vuelta en vertical sobre su eje (un triángulo que se voltea)
 *   'gira'     gira un cuarto de vuelta sobre el eje hasta su sitio (un cuarto de círculo)
 *   'cae'      cae n módulos desde arriba y se queda clavada (power2.in, sin botar)
 *   'desliza'  entra n módulos desde la izquierda (n negativo: desde la derecha)
 *   'sube'     sube desde debajo de su base, recortada por ella (como una letra que sale de su ranura)
 *   'abre'     se destapa de abajo arriba, recortada (una barra que se extiende) */
export function aparece(g, u, modo, ax, ay, fn, n = 2, caja = null) {
  if (u <= 0) return;
  if (u >= 1) { fn(g); return; }
  g.save();
  if (modo === 'crece') { const k = io2(u); g.translate(ax, ay); g.scale(k, k); g.translate(-ax, -ay); }
  else if (modo === 'voltea') { const k = lerp(-1, 1, io2(u)); if (Math.abs(k) < 0.02) { g.restore(); return; } g.translate(ax, ay); g.scale(1, k); g.translate(-ax, -ay); }
  else if (modo === 'gira') { g.translate(ax, ay); g.rotate(-Q * (1 - io2(u))); g.translate(-ax, -ay); }
  else if (modo === 'cae') { g.translate(0, -n * M * (1 - in2(u))); }
  else if (modo === 'desliza') { g.translate(-n * M * (1 - io2(u)), 0); }
  else if (modo === 'sube' || modo === 'abre') {
    const [x0, y0, w, h] = caja || [ax - 2000, ay - 2000, 4000, 2000];
    g.beginPath(); g.rect(x0, y0, w, h); g.clip();
    if (modo === 'sube') g.translate(0, h * (1 - io2(u)));
    else { g.beginPath(); g.rect(x0, y0 + h * (1 - io2(u)), w, h * io2(u) + 1); g.clip(); }
  }
  fn(g);
  g.restore();
}
/** Lo que gira a golpes: cuartos de vuelta enteros que se dan con la curva del look. */
export const cuartos = (k) => k * Q;
