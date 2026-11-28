// objetos.js: unos pocos objetos muy comunes, pintados con las formas base y las capas de siempre. Son el modelo de
// CÓMO se pinta un objeto nuevo (GUIA.md, «Cómo se dibuja algo nuevo»): el lápiz del contorno, la aguada clara de la
// forma con su luz, la sombra del mismo pigmento más cargado en el lado contrario a la luz (la luz viene de arriba a la
// izquierda), dos o tres detalles y, si hace falta, la tinta. Todos se apoyan en (x, y), el centro de su base, y
// aceptan u (0 a 1), color y semilla. Devuelven los puntos útiles para poner una nota al lado.
//   caja · movil · ventana · documento · moneda · taza · bombilla · casa · arbol
import { LOOK, limita, mezcla, carga, flota, balanceo, tramo, enSerie, azar, TAU } from './base.js';
import { pinta, mancha, trazo, lapiz, pluma } from './pincel.js';
import { circulo, elipse, rect, poligono, hoja, deforma } from './formas.js';
import { sombra } from './papel.js';
import { nota, medida, titulo } from './texto.js';

/** Una caja de cartón en tres cuartos: tres caras con tres valores del mismo pigmento. (x, y): el centro de la base de
 *  la cara de delante; s: su ancho. o: { color (ocre), cinta (true), u, semilla } */
export function caja(g, x, y, s, o = {}) {
  const c = o.color || LOOK.pig.ocre, w = s, h = s * 0.72, dx = s * 0.3, dy = s * 0.22, L = x - w / 2, R = x + w / 2, T = y - h;
  const frente = poligono([[L, T], [R, T], [R, y], [L, y]]), tapa = poligono([[L, T], [R, T], [R + dx, T - dy], [L + dx, T - dy]]), lado = poligono([[R, T], [R + dx, T - dy], [R + dx, y - dy], [R, y]]);
  sombra(g, x + dx * 0.6, y + 4, w * 1.4, { u: o.u, semilla: 31 });
  pinta(g, [
    { tipo: 'lapiz', pts: [[L, y], [L, T], [L + dx, T - dy], [R + dx, T - dy], [R + dx, y - dy], [R, y], [L, y]] },
    { tipo: 'lapiz', pts: [[L, T], [R, T], [R + dx, T - dy]], pasa: 6 },
    { tipo: 'mancha', pts: tapa, color: c, alfa: 0.3, tiembla: 2.5 },
    { tipo: 'mancha', pts: frente, color: c, alfa: 0.58, tiembla: 3, luz: [L + w * 0.2, T + h * 0.2, w * 0.6] },
    { tipo: 'mancha', pts: lado, color: carga(c, 0.3), alfa: 0.68, tiembla: 2.5 },
    o.cinta !== false && { tipo: 'trazo', pts: [[x + dx * 0.5 - w * 0.02, T - dy * 0.5], [x, T], [x, T + h * 0.38]], color: carga(c, 0.35), ancho: s * 0.1, perfil: 'igual', alfa: 0.5, seco: 0.3 },
    { tipo: 'lapiz', pts: poligono([[L + w * 0.1, y - h * 0.32], [L + w * 0.38, y - h * 0.32], [L + w * 0.38, y - h * 0.12], [L + w * 0.1, y - h * 0.12]], 40), cerrado: true },
  ], o.u ?? 1, { semilla: o.semilla ?? 12, solape: 0.6 });
  return { tapa: [x + dx / 2, T - dy / 2], frente: [x, y - h / 2], lado: [R + dx / 2, y - h / 2] };
}

/** Un móvil de frente. (x, y): el centro de su base; h: su alto. o: { color (el marco, LOOK.pig.anil), pantalla
 *  (fn(g, x0, y0, w, h, u): lo que sale dentro, ya recortado), u, semilla }. La pantalla es papel con un velo frío. */
export function movil(g, x, y, h, o = {}) {
  const u = o.u ?? 1, w = h * 0.5, x0 = x - w / 2, y0 = y - h, m = h * 0.045, c = o.color || LOOK.pig.anil;
  const caja0 = rect(x0, y0, w, h, h * 0.08), pant = rect(x0 + m, y0 + m * 1.6, w - 2 * m, h - m * 3.2, h * 0.035);
  sombra(g, x + w * 0.1, y + 6, w * 1.3, { u, semilla: 32 });
  pinta(g, [
    { tipo: 'lapiz', pts: caja0, cerrado: true },
    { tipo: 'mancha', pts: pant, color: LOOK.pig.azul, alfa: 0.13, tiembla: 2 },
    { tipo: 'trazo', pts: [...rect(x0 + m * 0.5, y0 + m * 0.5, w - m, h - m, h * 0.075), [x0 + m * 0.5 + h * 0.075, y0 + m * 0.5]], color: c, ancho: m * 1.25, perfil: 'igual', alfa: 0.75, seco: 0.2 },
    { tipo: 'mancha', pts: rect(x - w * 0.13, y0 + m * 0.45, w * 0.26, m * 0.6, m * 0.3), color: LOOK.tinta, alfa: 0.55, tiembla: 1 },
  ], tramo(u, 0, 0.7), { semilla: o.semilla ?? 13, solape: 0.5 });
  if (o.pantalla && u > 0.55) {
    g.save(); g.beginPath(); g.rect(x0 + m, y0 + m * 1.6, w - 2 * m, h - m * 3.2); g.clip();
    o.pantalla(g, x0 + m, y0 + m * 1.6, w - 2 * m, h - m * 3.2, tramo(u, 0.55, 1));
    g.restore();
  }
  return { pantalla: [x, y0 + h / 2], arriba: [x, y0], derecha: [x0 + w, y0 + h * 0.4] };
}

/** Una ventana de un programa o una web (interfaz): marco a lápiz, barra de título en aguada, líneas de texto como
 *  pinceladas grises o como notas, y un botón. (x, y): la esquina de arriba a la izquierda. o: { titulo, lineas (lista:
 *  texto, o un número de 0 a 1 que es el largo de una línea sin texto), boton (texto), color (la barra), acento (el
 *  botón), oscura (true: un terminal, la ventana de aguada oscura y el texto en papel), u, semilla } */
export function ventana(g, x, y, w, h, o = {}) {
  const u = o.u ?? 1, c = o.color || LOOK.pig.pizarra, bar = Math.min(84, h * 0.16), osc = !!o.oscura;
  const lineas = o.lineas || [0.8, 0.6, 0.7];
  const capas = [
    { tipo: 'lapiz', pts: rect(x, y, w, h, 16), cerrado: true },
    osc ? { tipo: 'mancha', pts: rect(x, y, w, h, 16), color: LOOK.tinta, alfa: 0.82, tiembla: 3 } : { tipo: 'mancha', pts: rect(x, y + bar, w, h - bar, 14), color: c, alfa: 0.08, tiembla: 3 },
    { tipo: 'mancha', pts: rect(x, y, w, bar, 14), color: osc ? LOOK.pig.pizarra : c, alfa: osc ? 0.5 : 0.42, tiembla: 2.5 },
    ...[0, 1, 2].map((i) => ({ tipo: 'mancha', pts: circulo(x + bar * 0.45 + i * bar * 0.42, y + bar / 2, bar * 0.13), color: [LOOK.pig.bermellon, LOOK.pig.ocre, LOOK.pig.salvia][i], alfa: 0.6, tiembla: 1 })),
  ];
  pinta(g, capas, tramo(u, 0, 0.5), { semilla: o.semilla ?? 14, solape: 0.5 });
  if (o.titulo) medida(g, o.titulo, x + bar * 1.6, y + bar * 0.66, { tam: Math.min(44, bar * 0.5), u: tramo(u, 0.3, 0.6), color: osc ? LOOK.papel : LOOK.tinta, halo: !osc });
  const lh = Math.min(92, (h - bar - (o.boton ? 140 : 40)) / Math.max(1, lineas.length));
  lineas.forEach((l, i) => {
    const k = enSerie(tramo(u, 0.4, 0.95), i, lineas.length, 0.4), ly = y + bar + 30 + lh * (i + 0.6);
    if (typeof l === 'number') trazo(g, [[x + 40, ly], [x + 40 + (w - 80) * l, ly]], { color: osc ? LOOK.pig.salvia : LOOK.pig.gris, ancho: lh * 0.28, perfil: 'igual', u: k, alfa: 0.55, semilla: 140 + i, seco: 0.3 });
    else nota(g, l, x + 40, ly + lh * 0.18, { tam: Math.min(58, lh * 0.62), u: k, color: osc ? (i === lineas.length - 1 ? LOOK.pig.salvia : LOOK.papel) : LOOK.tinta, halo: !osc });
  });
  if (o.boton) {
    const bw = Math.min(w * 0.42, 300), bx = x + w - bw - 36, by = y + h - 120;
    mancha(g, rect(bx, by, bw, 84, 40), { color: o.acento || LOOK.acento, alfa: 0.62, u: tramo(u, 0.75, 1), tiembla: 2, semilla: 149 });
    nota(g, o.boton, bx + bw / 2, by + 58, { tam: 50, alinea: 'center', color: LOOK.tinta, u: tramo(u, 0.85, 1), halo: false });
  }
  return { barra: [x + w / 2, y + bar / 2], centro: [x + w / 2, y + h / 2], boton: [x + w - 180, y + h - 78] };
}

/** Una hoja de papel con texto (una factura, un contrato, una receta): papel algo más frío, renglones de pincel y una
 *  esquina doblada. (x, y): el centro de su base; h: su alto. o: { lineas (número de renglones, 6), marca (índice del
 *  renglón subrayado en acento), u, semilla } */
export function documento(g, x, y, h, o = {}) {
  const u = o.u ?? 1, w = h * 0.74, x0 = x - w / 2, y0 = y - h, d = w * 0.18, n = o.lineas ?? 6;
  sombra(g, x + w * 0.08, y + 6, w * 1.2, { u, semilla: 33 });
  pinta(g, [
    { tipo: 'lapiz', pts: [[x0, y0], [x0 + w - d, y0], [x0 + w, y0 + d], [x0 + w, y], [x0, y], [x0, y0]] },
    { tipo: 'mancha', pts: poligono([[x0, y0], [x0 + w - d, y0], [x0 + w, y0 + d], [x0 + w, y], [x0, y]]), color: LOOK.pig.pizarra, alfa: 0.12, tiembla: 2, luz: [x0, y0, w] },
    { tipo: 'mancha', pts: poligono([[x0 + w - d, y0], [x0 + w - d, y0 + d], [x0 + w, y0 + d]]), color: LOOK.pig.pizarra, alfa: 0.38, tiembla: 1 },
  ], tramo(u, 0, 0.5), { semilla: o.semilla ?? 15 });
  for (let i = 0; i < n; i++) {
    const ly = y0 + h * 0.2 + (i * h * 0.72) / n, largo = i === 0 ? 0.5 : 0.62 + 0.3 * ((i * 37) % 10) / 10;
    trazo(g, [[x0 + w * 0.12, ly], [x0 + w * (0.12 + 0.76 * largo), ly]], { color: i === o.marca ? LOOK.acento : i === 0 ? LOOK.tinta2 : LOOK.pig.gris, ancho: h * (i === 0 ? 0.04 : 0.024), perfil: 'igual', alfa: i === o.marca ? 0.6 : 0.5, u: enSerie(tramo(u, 0.4, 1), i, n, 0.5), semilla: 150 + i, seco: 0.3 });
  }
  return { centro: [x, y - h / 2], arriba: [x, y0], derecha: [x0 + w, y - h / 2] };
}

/** Una moneda: aguada de ocre con su luz, el canto más cargado y un aro de pincel. (x, y): su centro; r: su radio.
 *  o: { color, signo ('€', o '' para ninguno), u, semilla } */
export function moneda(g, x, y, r, o = {}) {
  const c = o.color || LOOK.pig.ocre, u = o.u ?? 1;
  pinta(g, [
    { tipo: 'lapiz', pts: circulo(x, y, r, 30), cerrado: true },
    { tipo: 'mancha', pts: elipse(x + r * 0.06, y + r * 0.05, r * 1.0, r * 1.0), color: carga(c, 0.3), alfa: 0.6, tiembla: 2 },
    { tipo: 'mancha', pts: circulo(x - r * 0.03, y - r * 0.03, r * 0.94), color: c, alfa: 0.55, tiembla: 2, luz: [x - r * 0.4, y - r * 0.45, r * 0.9] },
    { tipo: 'trazo', pts: circulo(x - r * 0.03, y - r * 0.03, r * 0.72, 30).concat([[x - r * 0.03 + r * 0.72, y - r * 0.03]]), color: carga(c, 0.3), ancho: r * 0.07, perfil: 'punta', alfa: 0.55, seco: 0.6 },
  ], tramo(u, 0, 0.85), { semilla: o.semilla ?? 16 });
  if (o.signo !== '') titulo(g, o.signo || '€', x - r * 0.03, y + r * 0.3, { tam: r * 0.9, alinea: 'center', color: carga(c, 0.55), u: tramo(u, 0.7, 1), halo: false });
  return { centro: [x, y], arriba: [x, y - r], derecha: [x + r, y] };
}

/** Una taza (o un vaso: o.asa false) con su líquido y su vapor. (x, y): el centro de su base; s: su alto.
 *  o: { color (la taza), liquido (color), vapor (true), t (para el vapor), u, semilla } */
export function taza(g, x, y, s, o = {}) {
  const u = o.u ?? 1, c = o.color || LOOK.pig.turquesa, wt = s * 0.46, wb = s * 0.38, T = y - s, t = o.t ?? 0;
  const cuerpo = poligono([[x - wt, T], [x + wt, T], [x + wb, y - s * 0.06], [x + wb * 0.8, y], [x - wb * 0.8, y], [x - wb, y - s * 0.06]]);
  sombra(g, x + s * 0.06, y + 4, s * 1.1, { u, semilla: 34 });
  pinta(g, [
    { tipo: 'lapiz', pts: cuerpo, cerrado: true },
    o.asa !== false && { tipo: 'trazo', pts: [[x + wt * 0.92, T + s * 0.22], [x + wt * 1.45, T + s * 0.3], [x + wt * 1.42, T + s * 0.6], [x + wb * 0.98, T + s * 0.72]], color: carga(c, 0.15), ancho: s * 0.09, perfil: 'igual', alfa: 0.6 },
    { tipo: 'mancha', pts: cuerpo, color: c, alfa: 0.55, tiembla: 2.5, luz: [x - wt * 0.5, T + s * 0.3, s * 0.45] },
    { tipo: 'mancha', pts: poligono([[x + wt * 0.35, T], [x + wt, T], [x + wb, y - s * 0.06], [x + wb * 0.8, y], [x + wb * 0.25, y]]), color: carga(c, 0.25), alfa: 0.35, tiembla: 2 },
    { tipo: 'mancha', pts: elipse(x, T + s * 0.02, wt * 0.98, s * 0.075), color: o.liquido || LOOK.pig.siena, alfa: 0.72, tiembla: 1.5 },
  ], tramo(u, 0, 0.85), { semilla: o.semilla ?? 17 });
  if (o.vapor !== false) for (let i = 0; i < 3; i++) {
    const bx = x + (i - 1) * wt * 0.45, pts = []; for (let k = 0; k <= 8; k++) pts.push([bx + Math.sin(k * 0.9 + t * 2 + i) * s * 0.06, T - s * 0.12 - k * s * 0.07]);
    lapiz(g, pts, { u: tramo(u, 0.75 + i * 0.05, 1), alfa: 0.5, pasa: 0 });
  }
  return { arriba: [x, T], centro: [x, y - s / 2], derecha: [x + wt * 1.4, T + s * 0.4] };
}

/** Una bombilla (una idea, la luz, la energía): cristal de aguada ocre muy clara con su luz, casquillo gris y rayos de
 *  pincel. (x, y): el centro de su base; s: su alto. o: { encendida (0 a 1), u, semilla } */
export function bombilla(g, x, y, s, o = {}) {
  const u = o.u ?? 1, on = o.encendida ?? 1, r = s * 0.34, cy = y - s + r;
  const cristal = poligono([...circulo(x, cy, r, 40).filter(([, py]) => py < cy + r * 0.55), [x + r * 0.42, y - s * 0.3], [x - r * 0.42, y - s * 0.3]]);
  pinta(g, [
    { tipo: 'lapiz', pts: circulo(x, cy, r, 30), cerrado: true },
    { tipo: 'mancha', pts: deforma(cristal, 2, 3), color: LOOK.pig.ocre, alfa: 0.22 + 0.3 * on, tiembla: 2.5, luz: [x - r * 0.3, cy - r * 0.35, r * 0.6] },
    ...[0, 1, 2].map((i) => ({ tipo: 'trazo', pts: [[x - r * 0.42, y - s * 0.27 + i * s * 0.075], [x + r * 0.42, y - s * 0.25 + i * s * 0.075]], color: LOOK.pig.gris, ancho: s * 0.06, perfil: 'igual', alfa: 0.65, seco: 0.2 })),
    { tipo: 'pluma', pts: [[x - r * 0.2, y - s * 0.32], [x - r * 0.15, cy + r * 0.05], [x, cy - r * 0.1], [x + r * 0.15, cy + r * 0.05], [x + r * 0.2, y - s * 0.32]], grosor: 2.4 },
  ], tramo(u, 0, 0.8), { semilla: o.semilla ?? 18 });
  if (on > 0) for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.42, r0 = r * 1.3, r1 = r * (1.62 + 0.1 * (i % 2));
    trazo(g, [[x + Math.cos(a) * r0, cy + Math.sin(a) * r0], [x + Math.cos(a) * r1, cy + Math.sin(a) * r1]], { color: LOOK.pig.ocre, ancho: s * 0.05, perfil: 'punta', alfa: 0.7 * on, u: tramo(u, 0.7 + i * 0.03, 0.95 + i * 0.01), semilla: 180 + i, cerdas: 2 });
  }
  return { centro: [x, cy], arriba: [x, cy - r], derecha: [x + r, cy] };
}

/** Una casa (o una tienda, un edificio bajo): paredes de aguada clara, tejado de siena, puerta y ventanas.
 *  (x, y): el centro de su base; s: su ancho. o: { pared, tejado, u, semilla } */
export function casa(g, x, y, s, o = {}) {
  const u = o.u ?? 1, w = s, h = s * 0.62, L = x - w / 2, R = x + w / 2, T = y - h, tj = s * 0.42;
  const pared = poligono([[L, T], [R, T], [R, y], [L, y]]), tejado = poligono([[L - s * 0.07, T + 4], [x, T - tj], [R + s * 0.07, T + 4]]);
  sombra(g, x, y + 4, w * 1.3, { u, semilla: 35 });
  pinta(g, [
    { tipo: 'lapiz', pts: [[L, y], [L, T], [x, T - tj], [R, T], [R, y]] },
    { tipo: 'mancha', pts: pared, color: o.pared || LOOK.pig.rosa, alfa: 0.4, tiembla: 3, luz: [L + w * 0.2, T + h * 0.2, w * 0.5] },
    { tipo: 'mancha', pts: poligono([[x + w * 0.15, T], [R, T], [R, y], [x + w * 0.15, y]]), color: carga(o.pared || LOOK.pig.rosa, 0.2), alfa: 0.25, tiembla: 2 },
    { tipo: 'mancha', pts: tejado, color: o.tejado || LOOK.pig.siena, alfa: 0.62, tiembla: 3 },
    { tipo: 'mancha', pts: rect(x - w * 0.09, y - h * 0.52, w * 0.18, h * 0.52, 6), color: LOOK.pig.anil, alfa: 0.6, tiembla: 2 },
    { tipo: 'mancha', pts: rect(L + w * 0.1, T + h * 0.22, w * 0.2, h * 0.26, 4), color: LOOK.pig.azul, alfa: 0.42, tiembla: 1.5 },
    { tipo: 'mancha', pts: rect(R - w * 0.3, T + h * 0.22, w * 0.2, h * 0.26, 4), color: LOOK.pig.azul, alfa: 0.42, tiembla: 1.5 },
  ], tramo(u, 0, 1), { semilla: o.semilla ?? 19, solape: 0.6 });
  return { tejado: [x, T - tj], puerta: [x, y - h * 0.26], derecha: [R, T + h / 2] };
}

/** Un árbol (o cualquier planta): el tronco de un pincelazo que se afina, dos ramas y la copa hecha de pinceladas de
 *  hoja en tres verdes, de dentro afuera. Cuando está pintado se balancea un poco (o.t). (x, y): el pie del tronco;
 *  h: su alto. o: { verdes ([claro, medio, oscuro]), tronco (color), hojas (60), t, u, semilla } */
export function arbol(g, x, y, h, o = {}) {
  const u = o.u ?? 1, sem = o.semilla ?? 20, r = azar(sem), verdes = o.verdes || [LOOK.pig.salvia, LOOK.pig.verde, carga(LOOK.pig.verde, 0.3)];
  const cy = y - h * 0.68, rx = h * 0.34, ry = h * 0.3, n = o.hojas ?? 60;
  sombra(g, x, y + 4, h * 0.55, { u, semilla: sem + 1 });
  g.save();
  const sk = u >= 1 ? 0.012 * balanceo(o.t ?? 0, sem) : 0;
  g.translate(x, y); g.transform(1, 0, sk, 1, 0, 0); g.translate(-x, -y);
  mancha(g, elipse(x, cy, rx * 0.92, ry * 0.88), { color: verdes[0], alfa: 0.28, u: tramo(u, 0.2, 0.55), tiembla: 14, semilla: sem + 2 });
  pinta(g, [
    { tipo: 'trazo', pts: [[x, y], [x - h * 0.01, y - h * 0.3], [x + h * 0.01, cy]], color: o.tronco || LOOK.pig.piel3, ancho: h * 0.065, perfil: 'tronco', alfa: 0.72 },
    { tipo: 'trazo', pts: [[x, y - h * 0.38], [x - h * 0.12, cy - h * 0.06], [x - h * 0.2, cy - h * 0.12]], color: o.tronco || LOOK.pig.piel3, ancho: h * 0.03, perfil: 'punta', alfa: 0.7 },
    { tipo: 'trazo', pts: [[x, y - h * 0.45], [x + h * 0.12, cy - h * 0.1], [x + h * 0.18, cy - h * 0.18]], color: o.tronco || LOOK.pig.piel3, ancho: h * 0.028, perfil: 'punta', alfa: 0.7 },
  ], tramo(u, 0, 0.4), { semilla: sem + 3 });
  const hojas = [];
  for (let i = 0; i < n; i++) {
    const a = r() * TAU, d = Math.sqrt(r()), px = x + Math.cos(a) * rx * d, py = cy + Math.sin(a) * ry * d, l = h * (0.06 + 0.04 * r()), giro = r() * TAU;
    hojas.push({ px, py, l, giro, c: verdes[d > 0.75 ? 0 : py > cy + ry * 0.2 ? 2 : Math.floor(r() * 2)], d });
  }
  hojas.sort((a, b) => a.d - b.d);   // de dentro afuera
  const uh = tramo(u, 0.3, 1);
  hojas.forEach((f, i) => {
    const k = enSerie(uh, i, n, 0.92);
    if (k > 0) trazo(g, [[f.px - Math.cos(f.giro) * f.l / 2, f.py - Math.sin(f.giro) * f.l / 2], [f.px + Math.cos(f.giro) * f.l / 2, f.py + Math.sin(f.giro) * f.l / 2]], { color: f.c, ancho: f.l * 0.55, perfil: 'hoja', u: k, alfa: 0.62, cerdas: 2, seco: 0.15, semilla: sem * 7 + i });
  });
  g.restore();
  return { copa: [x, cy - ry], tronco: [x, y - h * 0.2], derecha: [x + rx, cy] };
}
