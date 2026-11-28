// Los objetos: cómo se dibuja una cosa de verdad (un móvil, una caja, una ventana de un programa, una casa, una moneda)
// solo con línea fina, sin dejar de ser este estilo. Dos herramientas para construir cualquier cosa (redondeado y
// forma) y unos pocos objetos muy comunes hechos con ellas, que sirven de modelo de cómo se hace uno nuevo.
// Todo en coordenadas del mundo 2D (con la vista puesta), dibujado hasta u (0 a 1) y con las opciones de trazo
// (ancho, color, al, brillo...) más:
//   velo   un relleno muy tenue del mismo color (0 sin relleno; 0,05 lo normal; 0,12 lo encendido): da cuerpo a la
//          cosa y la separa de la rejilla sin dejar de ser línea. Aparece con u.
import { azar } from "#kit";
import { TINTA, c } from "./tinta.js";
import { trazo, circulo, linea, ola, flecha } from "./trazo.js";
import { punto } from "./puntos.js";
import { rotulo } from "./texto.js";

const tr = (u, a, b) => Math.max(0, Math.min(1, (u - a) / (b - a)));

// ---------------------------------------------------------------- construir
// Las esquinas de un contorno de rectas, redondeadas con radio r (px del mundo). Devuelve los puntos para trazo() o
// forma(). Una esquina viva no existe en las cosas de verdad: con r 6-20 una caja parece una caja y no un esquema.
export function redondeado(pts, r = 14, cerrado = true) {
  const n = pts.length, out = [];
  const esquina = (p, a, b) => {
    const d1 = Math.hypot(a[0] - p[0], a[1] - p[1]) || 1, d2 = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1;
    const r1 = Math.min(r, d1 / 2), r2 = Math.min(r, d2 / 2);
    const A = [p[0] + ((a[0] - p[0]) / d1) * r1, p[1] + ((a[1] - p[1]) / d1) * r1], B = [p[0] + ((b[0] - p[0]) / d2) * r2, p[1] + ((b[1] - p[1]) / d2) * r2];
    for (let i = 0; i <= 6; i++) { const q = i / 6, s = 1 - q; out.push([s * s * A[0] + 2 * s * q * p[0] + q * q * B[0], s * s * A[1] + 2 * s * q * p[1] + q * q * B[1]]); }
  };
  if (!cerrado) out.push(pts[0]);
  for (let i = cerrado ? 0 : 1; i < (cerrado ? n : n - 1); i++) esquina(pts[i], pts[(i - 1 + n) % n], pts[(i + 1) % n]);
  out.push(cerrado ? out[0] : pts[n - 1]);
  return out;
}

// Una forma: un contorno cerrado (o abierto con cerrada: false) que se dibuja hasta u, con sus esquinas redondeadas
// (redondeo, px) y su velo. Es la pieza con la que se hace todo lo que el kit no tiene. Devuelve la punta del trazo.
export function forma(g, pts, u = 1, o = {}) {
  const cerrada = o.cerrada ?? true, P = o.redondeo ? redondeado(pts, o.redondeo, cerrada) : cerrada ? [...pts, pts[0]] : pts;
  if ((o.velo || 0) > 0 && cerrada && u > 0) {
    g.save();
    g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath();
    g.fillStyle = c(o.colorVelo || o.color || TINTA.linea, o.velo * (o.al ?? 1) * Math.min(1, u * 1.4));
    g.fill();
    g.restore();
  }
  return trazo(g, P, u, o);
}

// Un rectángulo de esquinas redondeadas (x, y: arriba a la izquierda). r: el radio de las esquinas.
export const rectR = (g, x, y, w, h, r = 14, u = 1, o = {}) => forma(g, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], u, { redondeo: r, ...o });

// ---------------------------------------------------------------- caja
// Un volumen de frente y tres cuartos: la cara de delante (x, y, w, h; x, y arriba a la izquierda) y fondo hacia
// arriba a la derecha. Sirve para una caja, un mueble, un edificio, un electrodoméstico, un bloque de algo.
// La luz viene de arriba a la izquierda: la tapa lleva más velo que el frente y el lado, menos.
//   o.velo (0,05), o.ang (inclinación del fondo, 0,6 rad), o.ocultas (las aristas de detrás, discontinuas)
// Devuelve { frente: [x, y, w, h], tapa: [4 puntos], centroTapa: [x, y] } para poner cosas encima o dentro.
export function caja(g, x, y, w, h, fondo = w * 0.4, u = 1, o = {}) {
  const ang = o.ang ?? 0.6, dx = Math.cos(ang) * fondo, dy = -Math.sin(ang) * fondo, v = o.velo ?? 0.05;
  const F = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const tapa = [[x, y], [x + dx, y + dy], [x + w + dx, y + dy], [x + w, y]];
  const lado = [[x + w, y], [x + w + dx, y + dy], [x + w + dx, y + h + dy], [x + w, y + h]];
  const r = o.redondeo ?? 4;
  if (o.ocultas) {
    const s = tr(u, 0.7, 1);
    linea(g, x + dx, y + dy, x + dx, y + h + dy, s, { ...o, ancho: 1.2, discontinua: [8, 10], al: 0.5 * (o.al ?? 1), brillo: 0 });
    linea(g, x + dx, y + h + dy, x + w + dx, y + h + dy, s, { ...o, ancho: 1.2, discontinua: [8, 10], al: 0.5 * (o.al ?? 1), brillo: 0 });
    linea(g, x + dx, y + h + dy, x, y + h, s, { ...o, ancho: 1.2, discontinua: [8, 10], al: 0.5 * (o.al ?? 1), brillo: 0 });
  }
  forma(g, lado, tr(u, 0.45, 0.9), { redondeo: r, ...o, velo: v * 0.4 });
  forma(g, tapa, tr(u, 0.35, 0.8), { redondeo: r, ...o, velo: v * 1.7 });
  forma(g, F, tr(u, 0, 0.55), { redondeo: r, ...o, velo: v });
  return { frente: [x, y, w, h], tapa, centroTapa: [x + w / 2 + dx / 2, y + dy / 2] };
}

// ---------------------------------------------------------------- móvil
// Un móvil de pie con el centro en (x, y) y alto alto: el cuerpo, la pantalla, la isla de la cámara y los botones.
//   o.encendida (0 a 1): la pantalla se ilumina del color o.luz (TINTA.frio)
// Devuelve la pantalla { x, y, w, h } para dibujar dentro (renglones, una ventana, una cifra).
export function movil(g, x, y, alto, u = 1, o = {}) {
  const w = alto * 0.49, x0 = x - w / 2, y0 = y - alto / 2, m = w * 0.055;
  rectR(g, x0, y0, w, alto, w * 0.17, tr(u, 0, 0.6), { velo: 0.03, ...o, ancho: o.ancho || 2.6 });
  const P = { x: x0 + m, y: y0 + m, w: w - 2 * m, h: alto - 2 * m };
  const enc = o.encendida || 0;
  if (enc > 0) {
    g.save();
    const gr = g.createLinearGradient(0, P.y, 0, P.y + P.h);
    gr.addColorStop(0, c(o.luz || TINTA.frio, 0.16 * enc)); gr.addColorStop(1, c(o.luz || TINTA.frio, 0.04 * enc));
    g.beginPath(); redondeado([[P.x, P.y], [P.x + P.w, P.y], [P.x + P.w, P.y + P.h], [P.x, P.y + P.h]], w * 0.13).forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
    g.fillStyle = gr; g.fill();
    g.restore();
  }
  rectR(g, P.x, P.y, P.w, P.h, w * 0.13, tr(u, 0.3, 0.85), { ...o, ancho: 1.3, al: 0.55 * (o.al ?? 1), brillo: 0.3 });
  const s = tr(u, 0.75, 1);
  rectR(g, x - w * 0.15, P.y + w * 0.05, w * 0.3, w * 0.085, w * 0.04, s, { ...o, ancho: 1.6 });
  linea(g, x0 + w, y0 + alto * 0.2, x0 + w, y0 + alto * 0.3, s, { ...o, ancho: 4.5, brillo: 0.4 });
  linea(g, x0, y0 + alto * 0.17, x0, y0 + alto * 0.22, s, { ...o, ancho: 4.5, brillo: 0.4 });
  linea(g, x0, y0 + alto * 0.25, x0, y0 + alto * 0.33, s, { ...o, ancho: 4.5, brillo: 0.4 });
  return P;
}

// ---------------------------------------------------------------- ventana
// Una ventana de un programa o una web (x, y arriba a la izquierda): el marco, la barra con sus tres botones y lo de
// dentro vacío. o.velo (0,04). Devuelve el hueco de dentro { x, y, w, h } para dibujar el contenido.
export function ventana(g, x, y, w, h, u = 1, o = {}) {
  const barra = Math.max(40, Math.min(70, h * 0.1));
  rectR(g, x, y, w, h, 18, tr(u, 0, 0.6), { velo: 0.04, ...o });
  const s = tr(u, 0.45, 0.9);
  linea(g, x, y + barra, x + w, y + barra, s, { ...o, ancho: 1.4, al: 0.6 * (o.al ?? 1) });
  for (let i = 0; i < 3; i++) circulo(g, x + 32 + i * 30, y + barra / 2, 8, tr(u, 0.55 + i * 0.1, 0.8 + i * 0.1), { ...o, ancho: 1.6, color: i === 0 ? (o.color || TINTA.acento) : o.color });
  return { x: x + 24, y: y + barra + 24, w: w - 48, h: h - barra - 48 };
}

// ---------------------------------------------------------------- renglones
// n renglones de texto que no se lee (un documento, un mensaje, un código), uno debajo de otro desde (x, y), de
// ancho como mucho w. u: cuántos se han escrito. o.paso (34), o.codigo (true: con sangrías, como un programa),
// o.semilla (cambia los largos), o.marca (índice de un renglón que va en acento), o.saltos (true: cada renglón crece
// letra a letra, a saltos, como al teclear; sin saltos, crece seguido).
export function renglones(g, x, y, w, n = 5, u = 1, o = {}) {
  const az = azar(o.semilla || 7), paso = o.paso || 34;
  for (let i = 0; i < n; i++) {
    const sangria = o.codigo ? [0, 1, 2, 2, 1, 0, 1, 2][Math.floor(az() * 8)] * 42 : 0, largo = (i === n - 1 ? 0.35 + az() * 0.2 : 0.55 + az() * 0.45) * (w - sangria);
    let s = tr(u * n, i, i + 1);
    if (o.saltos && s > 0 && s < 1) { const letras = Math.max(1, Math.round(largo / 15)); s = Math.floor(s * letras) / letras; } // a saltos: letra a letra
    if (s > 0) linea(g, x + sangria, y + i * paso, x + sangria + largo, y + i * paso, s, { ancho: 2.2, brillo: 0.4, ...o, color: o.marca === i ? TINTA.acento : o.color, al: (o.al ?? 1) * (o.marca === i ? 1 : 0.75) });
  }
}

// ---------------------------------------------------------------- cursor
// La flecha del ratón con la punta en (x, y), de tamaño tam. o.clic (0 a 1): el aro que sale al pulsar.
export function cursor(g, x, y, tam = 60, o = {}) {
  const s = tam / 60, P = [[0, 0], [0, 46], [12, 35], [21, 55], [29, 51], [20, 32], [36, 32]].map(([a, b]) => [x + a * s, y + b * s]);
  forma(g, P, 1, { redondeo: 2, velo: 0.85, ancho: 2, colorVelo: "10,10,12", ...o });
  const k = o.clic || 0;
  if (k > 0 && k < 1) { circulo(g, x, y, (10 + 40 * k) * s, 1, { ...o, al: (1 - k) * (o.al ?? 1), ancho: 2 }); }
}

// ---------------------------------------------------------------- casa
// Una casa de frente con la base en (x, y) (el centro del suelo) y ancho w: paredes, tejado, puerta y ventana.
export function casa(g, x, y, w, u = 1, o = {}) {
  const h = w * 0.62, x0 = x - w / 2, techo = y - h;
  forma(g, [[x0, y], [x0, techo], [x0 + w, techo], [x0 + w, y]], tr(u, 0, 0.45), { cerrada: false, redondeo: 6, velo: 0, ...o });
  forma(g, [[x0 - w * 0.09, techo + 4], [x, techo - w * 0.46], [x0 + w * 1.09, techo + 4]], tr(u, 0.3, 0.7), { cerrada: false, redondeo: 10, ...o });
  linea(g, x0 - w * 0.12, y, x0 + w * 1.12, y, tr(u, 0, 0.45), { ...o, color: o.color || TINTA.tenue, ancho: 1.6 });
  rectR(g, x - w * 0.3, y - h * 0.62, w * 0.2, h * 0.62, 6, tr(u, 0.6, 0.9), { velo: 0.06, ...o });
  rectR(g, x + w * 0.08, y - h * 0.7, w * 0.26, w * 0.2, 6, tr(u, 0.7, 1), { velo: 0.1, ...o, colorVelo: TINTA.oro });
  if (u >= 1) punto(g, x - w * 0.14, y - h * 0.3, 4, { color: o.color, halo: 0 });
}

// ---------------------------------------------------------------- moneda
// Una moneda de frente en (x, y), radio r: el canto, el aro de dentro y su signo (o.signo, "€" si no dices nada; ""
// para ninguno). Color oro si no dices otro. o.gira (0 a 1): se aplasta como si girara sobre su eje.
export function moneda(g, x, y, r, u = 1, o = {}) {
  const col = o.color || TINTA.oro, gira = Math.abs(Math.cos((o.gira || 0) * Math.PI)), rx = Math.max(2, r * gira);
  const elip = (R, RX) => Array.from({ length: 73 }, (_, i) => { const a = -Math.PI / 2 + (i / 72) * 6.2832; return [x + Math.cos(a) * RX, y + Math.sin(a) * R]; });
  forma(g, elip(r, rx).slice(0, -1), u, { velo: 0.08, ...o, color: col, ancho: o.ancho || 2.6 });
  trazo(g, elip(r * 0.78, rx * 0.78), tr(u, 0.4, 1), { ...o, color: col, ancho: 1.3, al: 0.6 * (o.al ?? 1) });
  const signo = o.signo ?? "€";
  if (signo && u >= 1 && gira > 0.35) rotulo(g, signo, x, y + r * 0.03, { tam: r * 0.95, color: col, al: (o.al ?? 1) * Math.min(1, (gira - 0.35) * 3) });
}

// ---------------------------------------------------------------- velo (relleno sin contorno)
// Un relleno tenue sin línea: el agua bajo una superficie, la sombra de algo, una zona encendida, la luz de una
// pantalla. pts: el contorno (no hace falta cerrarlo). o: al (0,06), color (hueso), u (lo que ha aparecido, 0 a 1),
// degradado: [y0, y1] (de arriba a abajo se apaga hasta o.fin × al: el agua más clara arriba, una luz que cae).
export function velo(g, pts, o = {}) {
  const { al = 0.06, color = TINTA.linea, u = 1 } = o;
  if (al * u <= 0.002 || pts.length < 3) return;
  g.save();
  g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath();
  if (o.degradado) {
    const [y0, y1] = o.degradado, gr = g.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(0, c(color, al * u)); gr.addColorStop(1, c(color, al * u * (o.fin ?? 0.3)));
    g.fillStyle = gr;
  } else g.fillStyle = c(color, al * u);
  g.fill();
  g.restore();
}

// ---------------------------------------------------------------- vaso
// Un vaso (o un tarro, una jarra, un depósito) de lado con su líquido: las paredes que se abren un poco hacia arriba,
// el culo grueso, la superficie que ondea y el líquido como velo. (x, y): el centro del culo; w × h: lo ancho arriba y
// lo alto. o: nivel (0 a 1, lo lleno: 0,7), t (para la ola), ola (0 a 1: lo agitada tras un golpe), liquido (color,
// TINTA.frio), velo (0,08 el líquido), abre (lo que se estrecha abajo, 0,1). Devuelve { sup, y, x0, x1 }: la superficie
// (para poner algo que flota) y las paredes a esa altura.
export function vaso(g, x, y, w, h, u = 1, o = {}) {
  const { nivel = 0.7, t = 0, liquido = TINTA.frio, abre = 0.1 } = o, agit = o.ola || 0;
  const arr = y - h, wb = w * (1 - abre), pared = (yy, lado) => x + lado * (wb / 2 + (w - wb) / 2 * ((y - yy) / h));
  const culo = Math.max(14, h * 0.05), ys = y - culo - (h - culo) * nivel;
  const sup = ola(pared(ys, -1) + 4, pared(ys, 1) - 4, ys, t, { amp: 3 + 16 * agit, largo: w * 0.55, vel: 4 + 4 * agit });
  if (nivel > 0) {
    velo(g, [...sup, [pared(y - culo, 1) - 4, y - culo], [pared(y - culo, -1) + 4, y - culo]], { al: o.velo ?? 0.08, color: liquido, u: Math.min(1, u * 1.5), degradado: [ys, y], fin: 0.55 });
    trazo(g, sup, tr(u, 0.3, 1), { color: liquido, ancho: 2.4 });
  }
  forma(g, [[x - w / 2 - 2, arr], [x - wb / 2, y], [x + wb / 2, y], [x + w / 2 + 2, arr]], tr(u, 0, 0.7), { cerrada: false, redondeo: 20, ancho: 2.8, ...o, velo: 0 });
  linea(g, x - wb / 2 + 10, y - culo, x + wb / 2 - 10, y - culo, tr(u, 0.5, 1), { ancho: 1.6, al: 0.6 });
  linea(g, x - w / 2 + 26, arr + h * 0.08, x - wb / 2 + 30, arr + h * 0.6, tr(u, 0.6, 1), { ancho: 1.4, al: 0.45 }); // el brillo del cristal
  return { sup, y: ys, x0: pared(ys, -1), x1: pared(ys, 1) };
}

// ---------------------------------------------------------------- tecla y teclado
// Una tecla vista de frente y un poco desde arriba (x, y: el centro de la cara): la cara redondeada con su velo y,
// debajo, el faldón que le da altura. o: pulsa (0 a 1: hundida), signo (un texto corto: "a", "⏎", "esc"; o una
// función (g, x, y, tam) que lo dibuja), luz (0 a 1: se enciende del color o.colorLuz), tam (del signo).
export function tecla(g, x, y, w, h, u = 1, o = {}) {
  const alto = Math.max(6, h * 0.22), hund = (o.pulsa || 0) * alto * 0.75, r = Math.min(w, h) * 0.2;
  const F = (dy) => [[x - w / 2, y - h / 2 + dy], [x + w / 2, y - h / 2 + dy], [x + w / 2, y + h / 2 + dy], [x - w / 2, y + h / 2 + dy]];
  forma(g, F(alto), tr(u, 0.2, 0.8), { redondeo: r, ancho: 1.4, al: 0.5 * (o.al ?? 1), velo: 0.02, brillo: 0.3, color: o.color });
  forma(g, F(hund), tr(u, 0, 0.6), { redondeo: r, ancho: o.ancho || 2.2, color: o.color, al: o.al, velo: 0.05 + 0.12 * (o.luz || 0), colorVelo: (o.luz || 0) > 0 ? o.colorLuz || TINTA.acento : undefined });
  const sg = o.signo, s = tr(u, 0.6, 1);
  if (!sg || s <= 0) return;
  if (typeof sg === "function") sg(g, x, y + hund, o.tam || h * 0.4, s);
  else rotulo(g, sg, x, y + hund, { tam: o.tam || h * 0.42, color: o.colorSigno || o.color || TINTA.linea, al: s * (o.al ?? 1), sube: 0 });
}
// Un teclado de frente (x, y: arriba a la izquierda; w: lo ancho): filas de teclas y la barra espaciadora. u: lo
// dibujado (tecla a tecla). o: filas (4), por fila (11), pulsa ({ índice: 0 a 1 } o una función (i) => 0 a 1), luz
// (igual, para encender teclas), color. Devuelve las teclas [{ x, y, w, h }] (la última, la barra) para colocar cosas.
export function teclado(g, x, y, w, u = 1, o = {}) {
  const filas = o.filas || 4, n = o.porFila || 11, paso = w / n, tw = paso * 0.84, th = paso * 0.78, teclas = [];
  for (let f = 0; f < filas; f++) for (let i = 0; i < n - (f === filas - 1 ? 0 : 0); i++) {
    const dx = (f % 2) * paso * 0.25 * (f > 0 ? 1 : 0);
    if (dx && i === n - 1) continue;
    teclas.push({ x: x + dx + paso * i + paso / 2, y: y + f * paso * 0.92 + th / 2, w: tw, h: th });
  }
  teclas.push({ x: x + w / 2, y: y + filas * paso * 0.92 + th / 2, w: paso * 5.2, h: th });
  const val = (q, i) => (typeof q === "function" ? q(i) : (q && q[i]) || 0);
  teclas.forEach((T, i) => {
    const s = tr(u * (teclas.length * 0.4 + 1.6), i * 0.4, i * 0.4 + 1.6);
    if (s > 0) tecla(g, T.x, T.y, T.w, T.h, s, { color: o.color, pulsa: val(o.pulsa, i), luz: val(o.luz, i), colorLuz: o.colorLuz, ancho: 1.8 });
  });
  return teclas;
}
