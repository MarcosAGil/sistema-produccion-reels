// Las cosas del look pixel: formas base con volumen (caja, cilindro, bola, losa) y unos pocos objetos muy comunes
// hechos con ellas, como modelo de cómo se construye cualquier otro. Todo con luz arriba a la izquierda en pasos duros,
// contorno de tinta de 1 px (pieza) y, si brilla, luz que se suma (pantallas, bombillas, monedas).
//
// Formas: caja, cilindro, esfera, losa. Objetos: pantalla, movil, monitor, mesa, moneda, monedas (pila de canto),
// billete, casa, arbol, planta, bombilla, paquete, vehiculo, reloj, vidrio (tarro, vaso, pecera: lo transparente),
// estanteria (mueble con baldas), tecla, teclado, engranaje, pajaro (posado).
// (x, y) es siempre la base de la cosa, en el suelo, en el centro (salvo que se diga otra cosa).
import { hex, mix, clamp, rand, WHITE } from "../pixelfx/core/index.js";
import { TINTA, RAMPA, rampa, pieza, npaso, bayer, recorte, luzDe, pasoDe } from "./pantalla.js";
import { bola, tubo } from "./figuras.js";

const sinPieza = (o) => o.suelta === true; // dentro de otra pieza: se dibuja sin contorno propio

/**
 * Una caja en vista de tres cuartos: frente, tapa (más clara) y costado (más oscuro), con el canto de arriba iluminado.
 * (x, y): el centro de la base del frente. w, h: el frente; f: el fondo (cuánto se ve la tapa y el costado).
 * o: { rampa, tapa (otra rampa para la tapa), detalle(q, x0, y0, w, h): lo que va pintado en el frente, luz }.
 */
export function caja(p, x, y, w, h, f = 8, o = {}) {
  // (todo lo que se pasa en o llega a pieza: sesgo, angulo y pivote tuercen la caja entera)
  const R = rampa(o.rampa ?? "madera"), T = o.tapa ? rampa(o.tapa) : R;
  const x0 = Math.round(x - w / 2), y0 = Math.round(y - h), dx = Math.round(f), dy = Math.round(f / 2);
  const dibuja = (q) => {
    q.place(0, 0);
    // costado
    q.poly([[x0 + w, y0], [x0 + w + dx, y0 - dy], [x0 + w + dx, y0 + h - dy], [x0 + w, y0 + h]], R[1]);
    // tapa
    q.poly([[x0, y0], [x0 + dx, y0 - dy], [x0 + w + dx, y0 - dy], [x0 + w, y0]], T[3]);
    q.rect(x0, y0, w, h, R[2]);
    q.rect(x0, y0, w, 1, T[4]); // canto iluminado
    q.rect(x0, y0, 1, h, R[3]);
    q.rect(x0, y0 + h - 1, w, 1, R[1]);
    if (o.detalle) o.detalle(q, x0, y0, w, h);
  };
  if (sinPieza(o)) return dibuja(p);
  pieza(p, [x0 - 1, y0 - dy - 1, x0 + w + dx + 1, y0 + h + 1], dibuja, o);
  return [x0, y0 - dy, x0 + w + dx, y0 + h];
}

/** Un cilindro de pie (vaso, lata, bote, pila, torre): bandas verticales de luz y su tapa elíptica. */
export function cilindro(p, x, y, r, h, o = {}) {
  const R = rampa(o.rampa ?? "metal"), ry = Math.max(2, Math.round(r * 0.35));
  const dibuja = (q) => {
    q.place(0, 0);
    q.shade(x - r, y - h, x + r, y + ry, (px, py, oo) => {
      const n = (px - x) / r;
      if (Math.abs(n) > 1) return;
      const yb = y + ry * Math.sqrt(1 - n * n) - ry;
      if (py > yb + ry * 0.0 + 0.5 && py > y) return;
      if (py > y + ry * Math.sqrt(Math.max(0, 1 - n * n))) return;
      const lam = -0.55 * n + 0.6 * Math.sqrt(1 - n * n);
      oo.c = Math.abs(n) > 0.92 ? R[0] : lam > 0.62 ? R[4] : lam > 0.35 ? R[3] : lam > -0.05 ? R[2] : R[1];
    });
    q.ellipse(x, y - h, r, ry, (d) => (d > 0.78 ? R[2] : R[3]));
    if (o.liquido) q.ellipse(x, y - h + 1, r - 1, ry - 1, rampa(o.liquido)[2]);
    if (o.detalle) o.detalle(q, x - r, y - h, 2 * r, h);
  };
  if (sinPieza(o)) return dibuja(p);
  pieza(p, [x - r - 1, y - h - ry - 1, x + r + 1, y + ry + 1], dibuja, o);
}

/** Una esfera con su brillo (pelota, fruta, planeta, burbuja). (x, y): el centro. */
export function esfera(p, x, y, r, o = {}) {
  const dibuja = (q) => { q.place(0, 0); bola(q, x, y, r, r, o.rampa ?? "rojo"); if (r >= 5) q.px(Math.round(x - r * 0.45), Math.round(y - r * 0.45), WHITE); };
  if (sinPieza(o)) return dibuja(p);
  pieza(p, [x - r - 1, y - r - 1, x + r + 1, y + r + 1], dibuja, o);
}

/** Una losa: un polígono plano con su canto de arriba iluminado y el de abajo oscuro (puertas, señales, flechas gordas). */
export function losa(p, pts, o = {}) {
  const R = rampa(o.rampa ?? "gris");
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  pieza(p, [x0, y0, x1, y1], (q) => {
    q.place(0, 0);
    q.poly(pts, R[2]);
    q.polyline([...pts, pts[0]].slice(0, Math.ceil(pts.length / 2) + 1), R[4]);
  }, o);
}

/**
 * Una pantalla que se enciende: marco, cristal oscuro y lo que muestra (contenido(q, x0, y0, w, h)), con su luz que se
 * suma alrededor y una línea de barrido. Base del móvil, el monitor, la tele o un cajero. (x0, y0): arriba a la izquierda.
 * o: { marco (rampa), brillo (color de la luz que echa; «luz» como color suelto también vale), k (fuerza),
 * encendida (0..1), fondo (color del cristal encendido), borde (grosor del marco) }. Para el borde de luz de la pieza
 * (una luz fuerte al lado), luz: { color, lado } como en cualquier pieza.
 * Lo que se escribe dentro con K.linea o K.parrafo se mide bien para la zona segura. Si el texto es lo principal del
 * plano, a escala 2 (K.parrafo(..., { escala: 2 })): a escala 1 se queda pequeño en una pantalla grande.
 */
export function pantalla(p, x0, y0, w, h, contenido, o = {}) {
  const M = rampa(o.marco ?? "negro"), luz = hex(o.brillo ?? (typeof o.luz === "string" ? o.luz : "#4ce8d8")), on = o.encendida ?? 1, b = o.borde ?? 2;
  pieza(p, [x0 - b, y0 - b, x0 + w + b, y0 + h + b], (q) => {
    q.place(0, 0);
    q.rect(x0 - b, y0 - b, w + 2 * b, h + 2 * b, M[2]);
    q.rect(x0 - b, y0 - b, w + 2 * b, 1, M[4]);
    q.rect(x0 - b, y0 - b, 1, h + 2 * b, M[3]);
    q.rect(x0, y0, w, h, hex("#07060d"));
    if (on > 0) {
      // el cristal se enciende de arriba abajo
      const hh = Math.round(h * Math.min(1, on));
      const fondo = hex(o.fondo ?? "#0c1a2e");
      q.rect(x0, y0, w, hh, fondo);
      if (contenido) contenido(q, x0, y0, w, h);
      if (hh < h) q.rect(x0, y0 + hh, w, h - hh, hex("#07060d"));
      q.rect(x0, y0, w, 1, mix(fondo, WHITE, 0.25));
    }
  }, o);
  if (on > 0) { p.place(0, 0); p.glow(x0 + w / 2, y0 + h / 2, Math.max(w, h) * 0.9, luz, 0.22 * (o.k ?? 1) * Math.min(1, on)); }
}

/** Un móvil de pie o en la mano: (x, y) es el centro de abajo; alto en píxeles. contenido como en pantalla. */
export function movil(p, x, y, alto = 40, contenido, o = {}) {
  const w = Math.round(alto * 0.5), x0 = Math.round(x - w / 2), y0 = Math.round(y - alto);
  pantalla(p, x0 + 2, y0 + 4, w - 4, alto - 9, contenido, { borde: 2, marco: o.marco ?? "negro", ...o });
  p.place(0, 0);
  p.rect(Math.round(x - 2), y - 3, 4, 1, hex("#6e7a90"));
  p.rect(Math.round(x - 3), y0 + 1, 6, 1, hex("#2c2c38"));
}

/** Un monitor con su pie, o un portátil (o.portatil). (x, y): la base. */
export function monitor(p, x, y, ancho = 60, contenido, o = {}) {
  const h = Math.round(ancho * 0.62), x0 = Math.round(x - ancho / 2);
  if (o.portatil) {
    caja(p, x + 4, y, ancho + 8, 3, 8, { rampa: o.marco ?? "metal" });
    pantalla(p, x0, y - h - 6, ancho, h, contenido, { borde: 3, marco: o.marco ?? "metal", ...o });
  } else {
    caja(p, x, y, Math.round(ancho * 0.4), 2, 6, { rampa: "negro" });
    caja(p, x, y - 2, 6, 8, 2, { rampa: "negro" });
    pantalla(p, x0, y - h - 13, ancho, h, contenido, { borde: 3, ...o });
  }
}

/** Una mesa de madera (o del material que digas) vista de tres cuartos. (x, y): el centro de las patas de delante. */
export function mesa(p, x, y, ancho = 90, alto = 34, o = {}) {
  const R = rampa(o.rampa ?? "madera"), f = o.fondo ?? 14, x0 = Math.round(x - ancho / 2);
  pieza(p, [x0 - 2, y - alto - f / 2 - 3, x0 + ancho + f + 2, y + 1], (q) => {
    q.place(0, 0);
    for (const lx of [x0 + 3 + f, x0 + ancho - 1]) q.rect(lx, y - alto - f / 2, 3, alto, R[0]);
    q.poly([[x0, y - alto], [x0 + f, y - alto - f / 2], [x0 + ancho + f, y - alto - f / 2], [x0 + ancho, y - alto]], R[3]);
    q.rect(x0, y - alto, ancho, 4, R[2]);
    q.rect(x0, y - alto, ancho, 1, R[4]);
    q.rect(x0, y - alto + 3, ancho, 1, R[1]);
    for (const lx of [x0 + 2, x0 + ancho - 6]) { q.rect(lx, y - alto + 4, 4, alto - 4, R[1]); q.rect(lx, y - alto + 4, 1, alto - 4, R[2]); }
  }, o);
  return y - alto; // la altura del tablero, para poner cosas encima
}

/**
 * Una moneda que gira (cambia de ancho a 12 fps) con su brillo. (x, y): el centro; r: el radio; t: el segundo.
 * o: { gira (true), rampa ("oro"), signo ("€", "$" o un carácter de la letra pequena) }.
 */
export function moneda(p, x, y, r = 8, t = 0, o = {}) {
  const R = rampa(o.rampa ?? "oro"), anchos = [1, 0.75, 0.3, 0.75], f = o.gira === false ? 0 : npaso(t, 10) % 4, k = anchos[f];
  const rx = Math.max(1.2, r * k);
  pieza(p, [x - r - 1, y - r - 1, x + r + 1, y + r + 1], (q) => {
    q.place(0, 0);
    q.ellipse(x, y, rx, r, (d, a) => (d > 0.8 ? (Math.cos(a + 0.8) < 0 ? R[3] : R[1]) : d > 0.62 ? R[2] : Math.cos(a + 2.3) * d > 0.2 ? R[4] : R[3]));
    if (k > 0.7 && r >= 6) {
      const s = o.signo ?? "€";
      if (s === "€") { q.rect(Math.round(x - 1), Math.round(y - 3), 3, 1, R[1]); q.rect(Math.round(x - 2), Math.round(y - 2), 1, 5, R[1]); q.rect(Math.round(x - 1), Math.round(y + 3), 3, 1, R[1]); q.rect(Math.round(x - 3), Math.round(y - 1), 4, 1, R[1]); q.rect(Math.round(x - 3), Math.round(y + 1), 4, 1, R[1]); }
      else q.rect(Math.round(x - 1), Math.round(y - 3), 2, 7, R[1]);
    }
  }, o);
  p.place(0, 0);
  if (f === 0) p.glow(x - r * 0.4, y - r * 0.4, r * 1.3, R[4], 0.35);
  p.glow(x, y, r * 2.2, R[3], 0.16);
}

/** Un billete (o un papel, un ticket, una carta): rectángulo con su marco y su dibujo. */
export function billete(p, x, y, w = 30, h = 15, o = {}) {
  const R = rampa(o.rampa ?? "verde"), x0 = Math.round(x - w / 2), y0 = Math.round(y - h / 2);
  pieza(p, [x0, y0, x0 + w, y0 + h], (q) => {
    q.place(0, 0);
    q.rect(x0, y0, w, h, R[3]);
    q.rect(x0 + 1, y0 + 1, w - 2, h - 2, R[2]);
    q.rect(x0 + 2, y0 + 2, w - 4, h - 4, R[3]);
    q.ellipse(x0 + w / 2, y0 + h / 2, h * 0.28, h * 0.28, R[1]);
    q.rect(x0, y0, w, 1, R[4]);
  }, o);
}

/** Una casa: paredes, tejado a dos aguas, puerta y ventanas con luz (o.luz: las ventanas encendidas). (x, y): la base. */
export function casa(p, x, y, w = 60, h = 40, o = {}) {
  const R = rampa(o.rampa ?? "papel"), T = rampa(o.tejado ?? "rojo"), luz = hex(typeof o.luz === "string" ? o.luz : "#ffd27a"), x0 = Math.round(x - w / 2), y0 = y - h, th = Math.round(w * 0.42);
  pieza(p, [x0 - 4, y0 - th - 1, x0 + w + 4, y], (q) => {
    q.place(0, 0);
    q.shade(x0, y0, x0 + w, y, (px, py) => (px - x0 < 2 ? R[3] : px - x0 > w - 3 ? R[1] : (py - y0) % 6 === 5 ? R[1] : R[2]));
    q.poly([[x0 - 4, y0 + 1], [x0 + w / 2, y0 - th], [x0 + w + 4, y0 + 1]], (px, py) => (px < x0 + w / 2 ? ((py + Math.floor(px / 2)) % 4 === 0 ? T[1] : T[3]) : (py % 4 === 0 ? T[0] : T[2])));
    const pw = Math.round(w * 0.2), ph = Math.round(h * 0.55);
    q.rect(Math.round(x - pw / 2), y - ph, pw, ph, hex("#4a2c14"));
    q.rect(Math.round(x - pw / 2), y - ph, pw, 1, hex("#8e5c2c"));
    q.px(Math.round(x + pw / 2 - 2), y - Math.round(ph / 2), RAMPA.oro[3]);
    for (const vx of [x0 + Math.round(w * 0.12), x0 + Math.round(w * 0.7)]) {
      const vw = Math.round(w * 0.18), vh = Math.round(h * 0.3), vy = y0 + Math.round(h * 0.2);
      q.rect(vx - 1, vy - 1, vw + 2, vh + 2, TINTA);
      q.rect(vx, vy, vw, vh, o.luz === false ? hex("#1b1734") : luz);
      q.rect(vx + Math.floor(vw / 2), vy, 1, vh, TINTA); q.rect(vx, vy + Math.floor(vh / 2), vw, 1, TINTA);
      if (o.luz !== false) { q.glow(vx + vw / 2, vy + vh / 2, vw * 2, luz, 0.25); }
    }
  }, o);
}

/** Un árbol: tronco y copa de bolas con luz arriba a la izquierda; la copa se mece a 12 fps. (x, y): la base. */
export function arbol(p, x, y, alto = 70, t = 0, o = {}) {
  const C = rampa(o.rampa ?? "verde"), M = rampa("madera"), r = alto * 0.26, mece = (npaso(t, 4) % 2) * (o.viento ?? 1);
  pieza(p, [x - r * 1.6 - 2, y - alto - 2, x + r * 1.6 + 2, y + 1], (q) => {
    q.place(0, 0);
    tubo(q, x, y, x, y - alto * 0.5, Math.max(3, alto * 0.1), M);
    const bolas = [[-0.7, -0.55, 0.75], [0.7, -0.5, 0.75], [0, -0.85, 0.85], [-0.35, -0.2, 0.7], [0.4, -0.15, 0.7]];
    for (const [bx, by, br] of bolas) bola(q, x + bx * r + mece, y - alto * 0.62 + by * r, r * br, r * br, C);
  }, o);
}

/** Una planta en maceta (para interiores). (x, y): la base de la maceta. */
export function planta(p, x, y, alto = 30, t = 0, o = {}) {
  const C = rampa(o.rampa ?? "verde"), M = rampa(o.maceta ?? "naranja"), mece = npaso(t, 3) % 2;
  pieza(p, [x - alto * 0.6, y - alto - 2, x + alto * 0.6, y + 1], (q) => {
    q.place(0, 0);
    for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.45; tubo(q, x, y - alto * 0.3, x + Math.sin(a) * alto * 0.55 + (i % 2 ? mece : 0), y - alto * 0.3 - Math.cos(a) * alto * 0.65, Math.max(3, alto * 0.13), C); }
    q.poly([[x - alto * 0.28, y - alto * 0.35], [x + alto * 0.28, y - alto * 0.35], [x + alto * 0.2, y], [x - alto * 0.2, y]], (px) => (px < x - alto * 0.12 ? M[3] : px > x + alto * 0.12 ? M[1] : M[2]));
    q.rect(Math.round(x - alto * 0.3), Math.round(y - alto * 0.38), Math.round(alto * 0.6), 2, M[3]);
  }, o);
}

/** Una bombilla (la idea, la luz): encendida brilla con núcleo blanco y luz que se suma. (x, y): la base del casquillo. */
export function bombilla(p, x, y, r = 10, o = {}) {
  const on = o.encendida ?? 1, Rv = on ? ["#5a3e10", "#d8a428", "#ffd84a", "#fff09a", "#ffffff"] : ["#2c2c38", "#42424f", "#5c5c6b", "#7d7d8c", "#a4a4b2"];
  pieza(p, [x - r - 1, y - r * 2.4 - 1, x + r + 1, y + 1], (q) => {
    q.place(0, 0);
    bola(q, x, y - r * 1.6, r, r, Rv);
    q.poly([[x - r * 0.5, y - r * 0.9], [x + r * 0.5, y - r * 0.9], [x + r * 0.4, y - r * 0.5], [x - r * 0.4, y - r * 0.5]], hex(Rv[2]));
    for (let k = 0; k < 3; k++) q.rect(Math.round(x - r * 0.4), Math.round(y - r * 0.5 + k * 2), Math.round(r * 0.8), 1, k % 2 ? RAMPA.metal[1] : RAMPA.metal[3]);
    q.rect(Math.round(x - r * 0.25), Math.round(y - 1), Math.round(r * 0.5), 1, RAMPA.metal[0]);
    if (on) { q.rect(Math.round(x - 1), Math.round(y - r * 1.9), 3, Math.round(r * 0.6), WHITE); }
  }, o);
  if (on) { p.place(0, 0); p.glow(x, y - r * 1.6, r * 4, hex("#ffd84a"), 0.4 * on); p.glow(x, y - r * 1.6, r * 1.5, WHITE, 0.3 * on); }
}

/** Un paquete de cartón con su cinta: una caja con detalle. */
export function paquete(p, x, y, w = 30, h = 22, f = 10, o = {}) {
  const cinta = hex(o.cinta ?? "#c9a46a");
  return caja(p, x, y, w, h, f, {
    rampa: o.rampa ?? ["#4a2c14", "#8e5c2c", "#c48a4a", "#e0aa66", "#f6d09a"], ...o,
    detalle: (q, x0, y0, ww, hh) => { q.rect(x0 + Math.floor(ww / 2) - 1, y0, 3, hh, cinta); q.rect(x0 + Math.floor(ww / 2) - 1, y0, 3, 1, WHITE); if (o.etiqueta !== false) { q.rect(x0 + 3, y0 + hh - 9, 9, 6, hex("#f4f0e6")); q.rect(x0 + 4, y0 + hh - 7, 6, 1, TINTA); q.rect(x0 + 4, y0 + hh - 5, 4, 1, TINTA); } },
  });
}

/**
 * Un vehículo de lado (furgoneta, coche): carrocería con su ventanilla, faros con luz y ruedas que giran a 12 fps.
 * (x, y): el centro de abajo. o: { rampa, largo, tipo ("furgoneta" | "coche"), t, dir, faros }.
 */
export function vehiculo(p, x, y, o = {}) {
  const R = rampa(o.rampa ?? "rojo"), L = o.largo ?? 70, dir = o.dir ?? 1, t = o.t ?? 0, furgo = (o.tipo ?? "furgoneta") === "furgoneta";
  const h = Math.round(L * (furgo ? 0.5 : 0.36)), rr = Math.max(4, Math.round(L * 0.09)), x0 = Math.round(x - L / 2);
  const bote = npaso(t) % 2 && o.anda ? 1 : 0;
  pieza(p, [x0 - 2, y - h - 4, x0 + L + 2, y + 1], (q) => {
    q.place(x, 0, dir < 0);
    const X = (v) => v - L / 2, top = y - rr - h - bote, mid = y - rr - bote;
    if (furgo) {
      q.poly([[X(0), mid], [X(0), top + 2], [X(L * 0.66), top + 2], [X(L * 0.66), top + h * 0.3], [X(L * 0.86), top + h * 0.34], [X(L), mid - h * 0.4], [X(L), mid]], R[2]);
      q.rect(X(L * 0.68), top + h * 0.38, L * 0.15, h * 0.26, hex("#58b4ec"));
      q.rect(X(L * 0.68), top + h * 0.38, L * 0.15, 1, hex("#c4ecff"));
      q.rect(X(2), top + 2, L * 0.64, 1, R[4]);
      q.rect(X(L * 0.64), top + 4, 1, h - 6, R[1]);
    } else {
      q.poly([[X(0), mid], [X(2), mid - h * 0.55], [X(L * 0.22), mid - h * 0.6], [X(L * 0.34), top], [X(L * 0.7), top], [X(L * 0.84), mid - h * 0.6], [X(L), mid - h * 0.45], [X(L), mid]], R[2]);
      q.poly([[X(L * 0.37), top + 2], [X(L * 0.67), top + 2], [X(L * 0.78), mid - h * 0.6], [X(L * 0.3), mid - h * 0.6]], hex("#58b4ec"));
      q.rect(X(L * 0.52), top + 2, 1, h * 0.4, R[1]);
    }
    q.rect(X(0), mid - 3, L, 3, R[1]);
    q.rect(X(L - 3), mid - h * 0.3, 3, 2, hex("#fff3a6"));
    for (const wx of [X(L * 0.2), X(L * 0.8)]) {
      q.circle(wx, y - rr, rr, (d, a) => (d > 0.6 ? hex("#17121f") : d > 0.3 ? RAMPA.metal[3] : RAMPA.metal[1]));
      const g = npaso(t, 12) * 0.8 * (o.anda ? 1 : 0);
      q.px(Math.round(wx + Math.cos(g) * rr * 0.45), Math.round(y - rr + Math.sin(g) * rr * 0.45), TINTA);
    }
  }, o);
  if (o.faros !== false) { p.place(0, 0); p.glow(x + dir * (L / 2), y - rr - h * 0.3, 14, hex("#fff3a6"), 0.3); }
}

/** Un reloj de pared o de pulsera: esfera con sus marcas y las agujas que avanzan (h: horas de 0 a 12). */
export function reloj(p, x, y, r = 14, horas = 3, o = {}) {
  const R = rampa(o.rampa ?? "papel"), M = rampa(o.marco ?? "rojo");
  pieza(p, [x - r - 1, y - r - 1, x + r + 1, y + r + 1], (q) => {
    q.place(0, 0);
    q.circle(x, y, r, (d, a) => (d > 0.82 ? (Math.cos(a + 2.3) > 0 ? M[3] : M[1]) : R[3]));
    for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; q.px(Math.round(x + Math.sin(a) * r * 0.68), Math.round(y - Math.cos(a) * r * 0.68), k % 3 ? R[1] : TINTA); }
    const ah = (horas / 12) * Math.PI * 2, am = (horas % 1) * Math.PI * 2;
    q.line(x, y, x + Math.sin(ah) * r * 0.45, y - Math.cos(ah) * r * 0.45, TINTA);
    q.line(x, y, x + Math.sin(am) * r * 0.7, y - Math.cos(am) * r * 0.7, RAMPA.rojo[2]);
    q.px(Math.round(x), Math.round(y), TINTA);
  }, o);
}


// ---------------------------------------------------------------------------------------------------------------
// Lo transparente, los muebles con baldas, las teclas y los engranajes: modelos de casa y oficina.

const GLASS = { claro: hex("#c4ecff"), medio: hex("#7fc4e8"), oscuro: hex("#3a6a8c"), brillo: WHITE };

/**
 * Un recipiente de cristal (tarro, vaso, pecera, botella ancha): lo de dentro se ve tal cual, sin tramar. El cristal es
 * solo su canto (1 px claro a la izquierda, 1 px frío a la derecha, el culo más grueso), su contorno de tinta por fuera,
 * una raya de brillo blanca vertical, la boca en elipse y un velo de luz muy suave que se suma. Así se lee como cristal
 * y no como una mosquitera (nunca se trama el cristal con Bayer).
 * (x, y): el centro de la base; w, h: el ancho y el alto. o: { forma ("tarro" | "vaso" | "pecera"), tapa (rampa, o
 * false: sin tapa; el tarro la lleva de metal), dentro(q, x0, y0, x1, y1): lo que hay dentro, recortado al hueco,
 * liquido: { nivel (0..1), rampa, t } (agua con su superficie que se mueve), tinte (color del velo), k (fuerza del velo) }.
 * Devuelve el hueco de dentro [x0, y0, x1, y1] para poner cosas.
 */
export function vidrio(p, x, y, w, h, o = {}) {
  const forma = o.forma ?? "tarro", hw = w / 2, top = Math.round(y - h), cuello = forma === "tarro" ? 5 : 0;
  const R = 3, culo = forma === "pecera" ? 2 : 3;
  // medio ancho del cuerpo en la fila py (por dentro del canto incluido)
  const medio = (py) => {
    if (py < top || py >= y) return -1;
    if (forma === "pecera") { const cy = y - h * 0.48, ry = h * 0.52, d = (py + 0.5 - cy) / ry; if (py < top + h * 0.12) return -1; return Math.abs(d) > 1 ? -1 : hw * Math.sqrt(1 - d * d); }
    let m = forma === "vaso" ? hw - Math.round(((py - top) / h) * 3) : hw; // el vaso se estrecha hacia abajo
    if (cuello && py < top + cuello) m = hw - 3;
    const rb = y - 1 - py; if (rb < R) m -= R - Math.round(Math.sqrt(R * R - (R - rb) * (R - rb)));
    return m;
  };
  const en = (px, py) => { const Y = Math.floor(py), m = medio(Y); return m >= 0 && Math.abs(Math.floor(px) + 0.5 - x) <= m; };
  const pared = (px, py) => en(px, py) && (!en(px - 1, py) || !en(px + 1, py) || py >= y - culo || (cuello && py === top + cuello) || py === top);
  const hx0 = Math.round(x - hw + 1), hx1 = Math.round(x + hw - 1), hy0 = top + (cuello ? cuello + 1 : 1), hy1 = y - culo;
  // 1. lo de dentro (y el líquido), recortado al hueco
  const ox = p.frame.ox | 0, oy = p.frame.oy | 0;
  recorte(p, [hx0 - ox, hy0 - oy, hx1 - ox, hy1 - oy], (q) => {
    if (o.liquido) {
      const L = rampa(o.liquido.rampa ?? "azul"), lt = o.liquido.t ?? 0, sup = Math.round(hy1 - (hy1 - hy0) * (o.liquido.nivel ?? 0.6));
      q.place(0, 0);
      q.shade(hx0, sup - 2, hx1, hy1, (px, py) => {
        if (!en(px, py)) return;
        const ola = sup + Math.round(Math.sin(px * 0.4 + npaso(lt, 8) * 0.9) * 0.8);
        if (py < ola) return;
        return py === ola ? L[4] : py < ola + 3 ? L[3] : (px + py * 3) % 23 === 0 ? L[3] : py > hy1 - 4 ? L[1] : L[2];
      });
    }
    if (o.dentro) o.dentro(q, hx0, hy0, hx1, hy1);
  });
  // 2. el canto del cristal y su contorno de tinta (solo por fuera)
  p.place(0, 0);
  p.shade(Math.floor(x - hw) - 2, top - 2, Math.ceil(x + hw) + 2, y + 2, (px, py) => {
    if (en(px, py)) {
      if (!pared(px, py)) return;
      if (py >= y - culo) return py === y - culo ? GLASS.claro : GLASS.oscuro;
      if (!en(px - 1, py)) return GLASS.claro;
      if (!en(px + 1, py)) return GLASS.oscuro;
      return GLASS.medio;
    }
    if (en(px - 1, py) || en(px + 1, py) || en(px, py - 1) || en(px, py + 1)) return TINTA;
  });
  // 3. la boca: el borde de atrás (más oscuro) y el de delante (claro)
  const bw = Math.round(hw - (cuello ? 3 : 0));
  if (o.tapa === false || (forma !== "tarro" && !o.tapa)) {
    p.rect(Math.round(x - bw) + 1, top, bw * 2 - 1, 1, GLASS.claro);
    p.rect(Math.round(x - bw) + 2, top - 1, bw * 2 - 3, 1, GLASS.oscuro);
  } else {
    const T = rampa(o.tapa ?? "metal"), tx0 = Math.round(x - bw - 1), tw = bw * 2 + 2;
    pieza(p, [tx0, top - 5, tx0 + tw, top + 1], (q) => {
      q.place(0, 0);
      q.rect(tx0, top - 4, tw, 5, T[2]);
      q.rect(tx0, top - 4, tw, 1, T[4]);
      q.rect(tx0, top, tw, 1, T[0]);
      for (let k = tx0 + 2; k < tx0 + tw - 1; k += 3) q.rect(k, top - 3, 1, 3, T[1]); // el moleteado
      q.rect(tx0, top - 3, 1, 3, T[3]);
    });
  }
  // 4. el brillo: una raya blanca y otra fría, sin contorno, y un velo de luz que se suma
  const bx = Math.round(x - hw * 0.55), by0 = hy0 + 2, by1 = hy1 - 3;
  for (let py = by0; py < by1; py++) {
    if (!en(bx, py)) continue;
    p.px(bx, py, (py - by0) % 11 < 9 ? GLASS.brillo : GLASS.claro);
    if (py < by0 + (by1 - by0) * 0.45) p.px(bx + 1, py, GLASS.claro);
  }
  for (let py = by0 + 2; py < by0 + Math.min(10, (by1 - by0) * 0.3); py++) if (en(Math.round(x + hw * 0.6), py)) p.px(Math.round(x + hw * 0.6), py, GLASS.claro);
  const tinte = hex(o.tinte ?? "#58b4ec"), kk = o.k ?? 0.06;
  p.shade(hx0, hy0, hx1, hy1, (px, py, oo) => { if (!en(px, py)) return; oo.k = kk; oo.l = tinte; oo.a = 0; return 0; });
  p.glow(bx, (by0 + by1) / 2, Math.max(6, h * 0.3), GLASS.claro, 0.12);
  return [hx0, hy0, hx1, hy1];
}

/**
 * Un mueble de baldas (estantería, librería, aparador, armario abierto) de pie, visto de frente con su costado y su
 * tapa de tres cuartos. (x, y): el centro de la base; w, h: frente. o: { rampa ("madera"), baldas (4: los huecos),
 * fondo (8: la profundidad), libros (true: llena los huecos de libros de colores), dentro(q, k, x0, y0, x1, y1): lo que
 * va en el hueco k (si se da, en vez de libros), sesgo, angulo, pivote (como en pieza: torcida, inclinada, cayéndose),
 * semilla }. Devuelve los huecos [[x0, y0, x1, y1], ...] (sin torcer).
 */
export function estanteria(p, x, y, w, h, o = {}) {
  const R = rampa(o.rampa ?? "madera"), n = o.baldas ?? 4, f = o.fondo ?? 8, x0 = Math.round(x - w / 2), top = Math.round(y - h), lado = 4;
  const COL = ["rojo", "azul", "verde", "oro", "morado", "cian", "naranja", "rosa"].map((c) => RAMPA[c]);
  const huecos = [];
  for (let k = 0; k < n; k++) huecos.push([x0 + lado, Math.round(top + 3 + (k * (h - 3)) / n) + 2, x0 + w - lado, Math.round(top + 3 + ((k + 1) * (h - 3)) / n)]);
  pieza(p, [x0 - 1, top - f / 2 - 1, x0 + w + f + 1, y + 1], (q) => {
    q.place(0, 0);
    q.poly([[x0 + w, top], [x0 + w + f, top - f / 2], [x0 + w + f, y - f / 2], [x0 + w, y]], R[1]);           // costado
    q.poly([[x0, top], [x0 + f, top - f / 2], [x0 + w + f, top - f / 2], [x0 + w, top]], R[3]);                // tapa
    q.rect(x0, top, w, h, R[0]);                                                                                // el fondo
    for (let yy = top + 3; yy < y; yy += 4) q.rect(x0 + lado, yy, w - 2 * lado, 1, mix(R[0], R[1], 0.5));   // vetas
    q.rect(x0, top, lado, h, R[2]); q.rect(x0, top, 1, h, R[3]);                                              // laterales
    q.rect(x0 + w - lado, top, lado, h, R[1]); q.rect(x0 + w - lado, top, 1, h, R[2]);
    q.rect(x0, top, w, 3, R[2]); q.rect(x0, top, w, 1, R[4]);                                                  // tapa de frente
    huecos.forEach(([a, b, c, d], k) => {
      q.place(0, 0);
      if (o.dentro) o.dentro(q, k, a, b, c, d);
      else if (o.libros !== false) {
        let lx = a + 1, i = 0;
        while (lx < c - 3) {
          const s = (o.semilla ?? 1) * 31 + k * 7 + i, bw = 3 + Math.floor(rand(s, 1) * 3), bh = Math.max(4, d - b - 1 - Math.floor(rand(s, 2) * 4));
          if (lx + bw > c - 1) break;
          const L = COL[Math.floor(rand(s, 3) * COL.length)];
          if (rand(s, 4) > 0.86 && lx + bh < c - 2) { q.rect(lx, d - bw, bh, bw, L[2]); q.rect(lx, d - bw, bh, 1, L[3]); lx += bh + 1; i++; continue; } // uno tumbado
          q.rect(lx, d - bh, bw, bh, L[2]); q.rect(lx, d - bh, 1, bh, L[3]); q.rect(lx, d - bh, bw, 1, L[4]);
          if (bh > 6) q.rect(lx, d - bh + 2, bw, 1, L[1]);
          lx += bw + (rand(s, 5) > 0.8 ? 2 : 0); i++;
        }
      }
      // la balda de debajo del hueco: canto claro arriba y sombra abajo
      q.rect(x0 + lado, d, w - 2 * lado, 3, R[2]); q.rect(x0 + lado, d, w - 2 * lado, 1, R[4]); q.rect(x0 + lado, d + 3, w - 2 * lado, 1, R[0]);
    });
    q.rect(x0, y - 2, w, 2, R[1]);                                                                              // el zócalo
  }, o);
  return huecos;
}

/**
 * Una tecla de tres cuartos (de teclado, de máquina, un botón grande): tapa clara, frente oscuro y su letrero. u (0..1):
 * cuánto está pulsada (baja 2 px y se enciende). (x, y): el centro de la base. o: { rampa ("blanco"), letra (texto con
 * la letra pequena), color (de la letra), luz (color al pulsar), suelta (sin contorno propio, dentro de otra pieza) }.
 */
export function tecla(p, x, y, w, h, u = 0, o = {}) {
  const R = rampa(o.rampa ?? "blanco"), baja = Math.round(Math.min(1, u) * 2), fr = Math.max(2, Math.round(h * 0.3)), x0 = Math.round(x - w / 2), y0 = Math.round(y - h) + baja;
  const dibuja = (q) => {
    q.place(0, 0);
    q.rect(x0, y0 + h - fr - baja, w, fr, R[1]);                    // frente
    q.rect(x0, y0, w, h - fr - baja, R[3]);                          // tapa
    q.rect(x0 + 1, y0 + 1, w - 2, h - fr - baja - 2, R[2]);          // el hueco cóncavo de la tapa
    q.rect(x0, y0, w, 1, R[4]); q.rect(x0, y0, 1, h - fr - baja, R[4]);
    if (o.letra) q.text(o.letra, x0 + w / 2, y0 + Math.round((h - fr - baja) / 2) - 2, hex(o.color ?? "#2c2c38"), { font: "mini", align: "center" });
  };
  if (o.suelta) dibuja(p); else pieza(p, [x0, y0 - 1, x0 + w, y + 1], dibuja, o);
  if (u > 0.05) { p.place(0, 0); p.glow(x, y0 + h / 3, Math.max(w, h) * 1.2, hex(o.luz ?? "#ffe066"), 0.35 * Math.min(1, u)); }
}

/**
 * Un teclado de tres cuartos: base con su canto y filas de teclas pequeñas; una de ellas puede estar pulsada.
 * (x, y): el centro de abajo; w: el ancho. o: { rampa ("negro"), teclas ("blanco"), filas (4), pulsada (índice
 * [fila, col] o "intro"), u (0..1 de la pulsación), luz }.
 */
export function teclado(p, x, y, w, o = {}) {
  const B = rampa(o.rampa ?? "negro"), T = rampa(o.teclas ?? "gris"), filas = o.filas ?? 4, kw = 5, kh = 4, gap = 1;
  const h = filas * (kh + gap) + 4, x0 = Math.round(x - w / 2), y0 = y - h, cols = Math.floor((w - 4) / (kw + gap));
  const pul = o.pulsada === "intro" ? [1, cols - 2] : o.pulsada, u = o.u ?? 0;
  pieza(p, [x0, y0 - 2, x0 + w, y + 1], (q) => {
    q.place(0, 0);
    q.rect(x0, y0, w, h, B[2]); q.rect(x0, y0, w, 1, B[4]); q.rect(x0, y - 2, w, 2, B[1]);
    for (let j = 0; j < filas; j++)
      for (let i = 0; i < cols; i++) {
        let kx = x0 + 2 + i * (kw + gap) + (j % 2), ky = y0 + 2 + j * (kh + gap), ww = kw;
        if (pul && pul[0] === j && i === pul[1]) { ww = kw * 2 + gap; }
        if (pul && pul[0] === j && i === pul[1] + 1) continue;
        if (j === filas - 1 && i > 2 && i < cols - 3) { if (i === 3) ww = (cols - 6) * (kw + gap) - gap; else continue; } // la barra
        if (kx + ww > x0 + w - 2) continue;
        const es = pul && pul[0] === j && i === pul[1], d = es ? Math.round(u * 1) : 0, C = es ? rampa("oro") : T;
        q.rect(kx, ky + d, ww, kh - 1, C[3]); q.rect(kx, ky + kh - 1, ww, 1, C[1]); q.px(kx, ky + d, C[4]);
      }
  }, o);
  if (pul && u > 0.05) { p.place(0, 0); p.glow(x0 + 2 + pul[1] * (kw + gap) + kw, y0 + 2 + pul[0] * (kh + gap), 10, hex(o.luz ?? "#ffe066"), 0.4 * u); }
  return [x0, y0, x0 + w, y];
}

/**
 * Un engranaje que gira a 12 fps (avanza un diente cada pocos pasos, nunca medio píxel de giro raro): dientes, aro,
 * radios y eje, con luz arriba a la izquierda. (x, y): el centro; r: el radio con dientes. o: { dientes (10), rampa
 * ("metal"), t, vel (vueltas por segundo, negativo al revés), giro (radianes de partida), luz }.
 */
export function engranaje(p, x, y, r, o = {}) {
  const R = rampa(o.rampa ?? "metal"), n = o.dientes ?? Math.max(6, Math.round(r * 0.7)), ri = r - Math.max(2, Math.round(r * 0.2));
  const ang = (o.giro ?? 0) + npaso(o.t ?? 0) / 12 * (o.vel ?? 0.25) * Math.PI * 2, eje = Math.max(1.5, r * 0.22), aro = r * 0.62;
  pieza(p, [x - r - 1, y - r - 1, x + r + 1, y + r + 1], (q) => {
    q.place(0, 0);
    q.shade(x - r - 1, y - r - 1, x + r + 1, y + r + 1, (px, py) => {
      const dx = px - x, dy = py - y, d = Math.sqrt(dx * dx + dy * dy), a = Math.atan2(dy, dx) - ang;
      const diente = ((a / (Math.PI * 2)) * n % 1 + 1) % 1 < 0.5;
      if (d > (diente ? r : ri)) return;
      if (d < eje) return d < eje - 1 ? R[0] : R[4];
      const radio = Math.abs(Math.sin((a) * 2.5)) < 0.28; // cinco radios
      if (d > eje + 1 && d < aro - 1 && !radio && r >= 10) return R[0];
      const v = luzDe(dx / Math.max(1, d), dy / Math.max(1, d));
      if (d > ri - 1) return v > 0.6 ? R[4] : v > 0.4 ? R[3] : R[1];
      if (Math.abs(d - aro) < 1) return R[1];
      return v > 0.62 ? R[3] : R[2];
    });
  }, o);
}

/**
 * Una pila de monedas vistas de canto: cada moneda es una banda de 2 px con su canto estriado, la de arriba enseña su
 * cara en elipse con el brillo y el signo. Se ladean un poco al azar (con semilla). (x, y): el centro de la base; n:
 * cuántas; r: el radio. o: { rampa ("oro"), semilla, signo }. Devuelve la y de la cara de arriba.
 */
export function monedas(p, x, y, n, r = 7, o = {}) {
  const R = rampa(o.rampa ?? "oro"), ry = Math.max(2, Math.round(r * 0.35)), alto = 2;
  const off = (k) => Math.round((rand(k, o.semilla ?? 3) - 0.5) * 2.4);
  const topY = y - n * alto;
  pieza(p, [x - r - 3, topY - ry - 1, x + r + 3, y + ry + 1], (q) => {
    q.place(0, 0);
    for (let k = 0; k < n; k++) {
      const cx = x + off(k), cy = y - k * alto;
      // el canto: una banda con estrías verticales, más clara a la izquierda
      for (let px = Math.round(cx - r); px <= Math.round(cx + r); px++) {
        const u = (px - (cx - r)) / (2 * r), curva = Math.round(Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2)) * ry);
        const c = u < 0.2 ? R[3] : u > 0.8 ? R[1] : (px % 2 ? R[2] : R[3]);
        q.rect(px, cy - 1 + curva - ry + ry, 1, alto, c);
        q.px(px, cy + curva, R[0]);
      }
    }
    // la cara de arriba
    const cx = x + off(n - 1), cy = topY;
    q.ellipse(cx, cy, r, ry, (d, a) => (d > 0.78 ? (Math.cos(a + 0.6) < 0 ? R[4] : R[2]) : Math.sin(a) < 0 && Math.cos(a) < 0.2 && d > 0.3 ? R[4] : R[3]));
    if (r >= 6) { q.rect(Math.round(cx - 1), cy - 1, 3, 1, R[1]); q.rect(Math.round(cx - 2), cy, 1, 1, R[1]); q.rect(Math.round(cx - 1), cy + 1, 3, 1, R[1]); }
  }, o);
  p.place(0, 0);
  p.px(Math.round(x + off(n - 1) - r * 0.4), topY - 1, WHITE);
  p.glow(x, topY, r * 1.6, R[3], 0.18);
  return topY;
}

/**
 * Un pájaro posado (en una rama, un cable, un tejado, el borde de algo): cuerpo de bola, cabeza que se mueve a
 * saltitos, pico, ala, cola y patas que agarran. (x, y): donde se agarran las patas. o: { rampa ("azul"), pecho
 * ("naranja"), alto (10), t, dir (1 mira a la derecha) }. Para un pájaro que vuela, K.fx(p, "pajaro", ...).
 */
export function pajaro(p, x, y, o = {}) {
  const R = rampa(o.rampa ?? "azul"), Pc = rampa(o.pecho ?? "naranja"), h = o.alto ?? 10, t = o.t ?? 0, dir = o.dir ?? 1;
  const f = npaso(t, 6) % 8, cabeza = f === 3 ? 1 : f === 6 ? -1 : 0, picotea = f === 5 ? 1 : 0;
  pieza(p, [x - h, y - h * 1.3, x + h, y + 1], (q) => {
    q.place(x, y, dir < 0);
    const by = -h * 0.45;
    q.poly([[-h * 0.35, by], [-h * 0.95, by + h * 0.25], [-h * 0.85, by + h * 0.38], [-h * 0.2, by + h * 0.2]], R[1]); // cola
    bola(q, 0, by, h * 0.45, h * 0.36, R);
    q.ellipse(h * 0.12, by + h * 0.12, h * 0.26, h * 0.2, Pc[3]);                                                   // pecho
    q.poly([[-h * 0.35, by - h * 0.1], [h * 0.12, by - h * 0.06], [-h * 0.1, by + h * 0.2], [-h * 0.45, by + h * 0.12]], R[1]); // ala
    const hx = h * 0.32 + cabeza, hy = by - h * 0.38 + picotea;
    bola(q, hx, hy, h * 0.27, h * 0.25, R);
    q.tri(hx + h * 0.24, hy - 1, hx + h * 0.5, hy + picotea, hx + h * 0.24, hy + 1, hex("#f6d64a"));           // pico
    q.px(Math.round(hx + h * 0.1), Math.round(hy - 1), f === 7 ? R[1] : TINTA);                                    // ojo que parpadea
    q.rect(-1, by + h * 0.3, 1, Math.max(1, Math.round(-by - h * 0.3)), hex("#d8a428"));                          // patas
    q.rect(2, by + h * 0.3, 1, Math.max(1, Math.round(-by - h * 0.3)), hex("#d8a428"));
    q.rect(-2, -1, 6, 1, hex("#d8a428"));
  }, o);
}
