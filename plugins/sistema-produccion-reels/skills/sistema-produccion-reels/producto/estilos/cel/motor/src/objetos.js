// objetos.js: unos pocos objetos de todos los días, hechos SOLO con las formas base y pinta(). Están aquí como modelo
// de cómo se dibuja una cosa nueva en este look (mira GUIA.md, «Cómo se dibuja algo nuevo»): silueta con P.*, color
// plano descuadrado, contorno de tinta, una sombra en hachuras, un brillo, y dos o tres detalles de tinta fina.
//
//   caja(x, y, w, h, o)        una caja de cartón en tres cuartos (o: color, abierta 0..1, cinta, cara)
//   movil(x, y, h, o)          un móvil de pie (o: pantalla(x, y, w, h) dibuja dentro, color, giro)
//   pantalla(x, y, w, h, o)    un monitor con su pie (o: pantalla(...) dibuja dentro, oscura)
//   taza(x, y, r, o)           una taza con humo (o: color, humo)
//   moneda(x, y, r, o)         una moneda de canto o de frente (o: giro 0..1 de vuelta, simbolo '€')
//   bombilla(x, y, r, o)       una bombilla (o: encendida 0..1)
//   casa(x, y, w, o)           una casa (o: pared, tejado, luz en la ventana)
//   arbol(x, y, h, o)          un árbol de copa redonda (o: color, frutos)
//   reloj(x, y, r, o)          un reloj de pared (o: hora en horas, de 0 a 12)
//   mesa(x, y, w, o)           una mesa vista de frente (y: la altura del tablero; las patas bajan hasta y + o.alto)
import { S, PAL, TAU, lerp, mezcla, limita, hs } from './base.js';
import { pinta, trazo, sombraSuelo, hachura } from './tinta.js';
import { P, mueve } from './formas.js';
import { cara } from './figuras.js';
import { rotulo } from './texto.js';

export function caja(x, y, w, h, o = {}) {
  const c = o.color || '#d9a25f', sem = o.semilla ?? 101, q = P.cuarto(x, y, w, h, { fondo: o.fondo ?? 0.32 });
  sombraSuelo(x + w * 0.55, y + h + 14, w * 0.9, { semilla: sem });
  pinta(q.lado, { relleno: mezcla(c, PAL.tinta, 0.25), semilla: sem + 1, sombra: 0.6 });
  pinta(q.frente, { relleno: c, semilla: sem + 2, sombra: 0.22 });
  const ab = o.abierta ?? 0;
  if (ab > 0) {
    // las solapas se abren hacia arriba: la de atrás, el hueco oscuro y la de delante
    const dx = q.dx, dy = q.dy, hf = h * 0.42 * ab, inc = w * 0.08 * ab;
    pinta(P.poligono([[x + dx, y + dy], [x + w + dx, y + dy], [x + w + dx + inc, y + dy - hf], [x + dx + inc, y + dy - hf]]), { relleno: mezcla(c, PAL.blanco, 0.12), semilla: sem + 8 });
    pinta(q.tapa, { relleno: mezcla(c, PAL.tinta, 0.6), semilla: sem + 3, desfase: 0 });
    pinta(P.poligono([[x, y], [x + w, y], [x + w - inc, y - hf * 0.8], [x - inc, y - hf * 0.8]]), { relleno: mezcla(c, PAL.blanco, 0.22), semilla: sem + 4 });
  } else {
    pinta(q.tapa, { relleno: mezcla(c, PAL.blanco, 0.2), semilla: sem + 3 });
    if (o.cinta !== false) pinta(P.poligono([[x + w * 0.42, y], [x + w * 0.42 + q.dx, y + q.dy], [x + w * 0.58 + q.dx, y + q.dy], [x + w * 0.58, y]]), { relleno: '#efe0b0', grosor: 3.5, semilla: sem + 5, desfase: 0 });
  }
  if (o.cinta !== false && !(ab > 0)) pinta(P.rect(x + w * 0.42, y, w * 0.16, h * 0.42, 0), { relleno: '#efe0b0', grosor: 3.5, semilla: sem + 6, desfase: 0 });
  // la pegatina con flecha «este lado arriba»: el detalle que dice «caja de envío»
  pinta(P.rect(x + w * 0.1, y + h * 0.55, w * 0.24, h * 0.3, 4), { relleno: PAL.blanco, grosor: 3.5, semilla: sem + 7, desfase: 0 });
  for (const k of [0.16, 0.28]) trazo([[x + w * k, y + h * 0.8], [x + w * k, y + h * 0.62], [x + w * (k - 0.03), y + h * 0.66]], { grosor: 3.4, semilla: sem + k * 100 });
  if (o.cara) cara(x + w * 0.62, y + h * 0.58, Math.min(w, h) * 0.2, { animo: o.cara, semilla: sem + 9 });
  return q;
}

export function movil(x, y, h, o = {}) {
  const g = S.g, w = h * 0.5, sem = o.semilla ?? 111;
  g.save(); g.translate(x, y); g.rotate(o.giro || 0); g.translate(-x, -y);
  pinta(P.rect(x - w / 2, y - h / 2, w, h, w * 0.16), { relleno: o.color || PAL.tinta, semilla: sem, brillo: false, sombra: 0.12 });
  const m = w * 0.07, px = x - w / 2 + m, py = y - h / 2 + m * 1.8, pw = w - 2 * m, ph = h - m * 3.6;
  pinta(P.rect(px, py, pw, ph, w * 0.08), { relleno: o.fondoPantalla || PAL.blanco, tinta: null, desfase: 0, semilla: sem + 1 });
  if (o.pantalla) { g.save(); g.beginPath(); g.roundRect(px, py, pw, ph, w * 0.08); g.clip(); o.pantalla(px, py, pw, ph); g.restore(); }
  pinta(P.rect(x - w * 0.12, y - h / 2 + m * 0.6, w * 0.24, m * 0.5, 3), { relleno: '#3a302a', tinta: null, desfase: 0 });
  // el brillo del cristal: dos rayas blancas en diagonal
  g.save(); g.globalAlpha = 0.6;
  trazo([[px + pw * 0.62, py + ph * 0.05], [px + pw * 0.95, py + ph * 0.24]], { color: PAL.blanco, grosor: 6, semilla: sem + 3, ent: 6, sal: 6 });
  g.restore();
  g.restore();
  return { x: px, y: py, w: pw, h: ph };
}

export function pantalla(x, y, w, h, o = {}) {
  const g = S.g, sem = o.semilla ?? 121, m = w * 0.045;
  pinta(P.poligono([[x - w * 0.12, y + h / 2], [x + w * 0.12, y + h / 2], [x + w * 0.16, y + h / 2 + h * 0.22], [x - w * 0.16, y + h / 2 + h * 0.22]]), { relleno: PAL.gris, semilla: sem + 1, sombra: 0.4 });
  pinta(P.rect(x - w * 0.3, y + h / 2 + h * 0.2, w * 0.6, h * 0.07, 8), { relleno: mezcla(PAL.gris, PAL.tinta, 0.2), semilla: sem + 2 });
  pinta(P.rect(x - w / 2, y - h / 2, w, h, 18), { relleno: o.marco || '#3a3330', semilla: sem, sombra: 0.12 });
  const px = x - w / 2 + m, py = y - h / 2 + m, pw = w - 2 * m, ph = h - 2 * m;
  pinta(P.rect(px, py, pw, ph, 8), { relleno: o.oscura ? '#2a2330' : PAL.blanco, tinta: null, desfase: 0, semilla: sem + 3 });
  if (o.pantalla) { g.save(); g.beginPath(); g.rect(px, py, pw, ph); g.clip(); o.pantalla(px, py, pw, ph); g.restore(); }
  g.save(); g.globalAlpha = 0.5;
  trazo([[px + pw * 0.78, py + ph * 0.06], [px + pw * 0.96, py + ph * 0.3]], { color: PAL.blanco, grosor: 7, semilla: sem + 4 });
  g.restore();
  return { x: px, y: py, w: pw, h: ph };
}

export function taza(x, y, r, o = {}) {
  const sem = o.semilla ?? 131, c = o.color || PAL.rojo, t = o.t ?? S.tq;
  sombraSuelo(x, y + r * 1.05, r * 2, { semilla: sem });
  pinta(P.curva([[x + r * 0.85, y - r * 0.45], [x + r * 1.45, y - r * 0.4], [x + r * 1.45, y + r * 0.25], [x + r * 0.8, y + r * 0.4], [x + r * 0.85, y + r * 0.15], [x + r * 1.15, y + r * 0.05], [x + r * 1.15, y - r * 0.25], [x + r * 0.85, y - r * 0.2]]), { relleno: c, semilla: sem + 1 });
  pinta(P.curva([[x - r, y - r * 0.75, 1], [x + r, y - r * 0.75, 1], [x + r * 0.85, y + r * 0.85], [x, y + r], [x - r * 0.85, y + r * 0.85]]), { relleno: c, semilla: sem + 2, sombra: 0.3, brillo: true });
  pinta(P.elipse(x, y - r * 0.75, r, r * 0.22), { relleno: '#6b3f25', semilla: sem + 3, grosor: 5 });
  if (o.humo !== false) for (let i = 0; i < 2; i++) {
    const ph = t * 2.2 + i * 1.7, xx = x - r * 0.3 + i * r * 0.55;
    trazo([[xx, y - r * 1.05], [xx + Math.sin(ph) * r * 0.18, y - r * 1.45], [xx - Math.sin(ph) * r * 0.18, y - r * 1.85]], { grosor: 4.5, semilla: sem + 5 + i });
  }
}

export function moneda(x, y, r, o = {}) {
  const g = S.g, sem = o.semilla ?? 141, gi = o.giro ?? 0, k = Math.abs(Math.cos(gi * Math.PI)), canto = r * 0.16;
  const rx = Math.max(r * 0.1, r * k);
  pinta(P.elipse(x + canto * 0.6, y + canto * 0.4, rx, r), { relleno: '#d98e12', semilla: sem, sombra: 0.5 });
  pinta(P.elipse(x, y, rx, r), { relleno: PAL.amarillo, semilla: sem + 1, brillo: true });
  if (k > 0.35) {
    pinta(P.elipse(x, y, rx * 0.74, r * 0.74), { relleno: null, grosor: 4, semilla: sem + 2 });
    g.save(); g.translate(x, y); g.scale(k, 1);
    rotulo(o.simbolo ?? '€', 0, r * 0.03, { tam: r * 0.95, color: '#ffd760', sombra: false, hervor: 0.5 });
    g.restore();
  }
}

export function bombilla(x, y, r, o = {}) {
  const sem = o.semilla ?? 151, on = o.encendida ?? 1, t = o.t ?? S.tq;
  if (on > 0) for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + (i - 3.5) * 0.42, r0 = r * 1.35, r1 = r * (1.75 + 0.12 * Math.sin(t * 9 + i));
    trazo([[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * r1, y + Math.sin(a) * r1]], { grosor: 6, semilla: sem + i, u: on });
  }
  pinta(P.curva([[x, y - r], [x + r * 0.95, y - r * 0.15], [x + r * 0.45, y + r * 0.75], [x + r * 0.4, y + r * 1.05, 1], [x - r * 0.4, y + r * 1.05, 1], [x - r * 0.45, y + r * 0.75], [x - r * 0.95, y - r * 0.15]]), { relleno: mezcla(PAL.blanco, PAL.amarillo, on), semilla: sem + 10, brillo: true, sombra: 0.18 });
  trazo([[x - r * 0.22, y + r * 0.7], [x - r * 0.12, y + r * 0.1], [x, y + r * 0.35], [x + r * 0.12, y + r * 0.1], [x + r * 0.22, y + r * 0.7]], { grosor: 4, semilla: sem + 11 });
  pinta(P.rect(x - r * 0.42, y + r * 1.05, r * 0.84, r * 0.5, 6), { relleno: PAL.gris, semilla: sem + 12, sombra: 0.4 });
  for (const k of [0.2, 0.35]) trazo([[x - r * 0.42, y + r * (1.05 + k)], [x + r * 0.42, y + r * (1.05 + k)]], { grosor: 3.5, semilla: sem + 13 + k });
}

export function casa(x, y, w, o = {}) {
  const sem = o.semilla ?? 161, h = w * 0.62;
  sombraSuelo(x, y + 12, w * 1.1, { semilla: sem });
  pinta(P.rect(x - w / 2, y - h, w, h, 4), { relleno: o.pared || PAL.blanco, semilla: sem + 1, sombra: 0.22 });
  pinta(P.poligono([[x - w * 0.62, y - h], [x, y - h - w * 0.48], [x + w * 0.62, y - h]]), { relleno: o.tejado || PAL.rojo, semilla: sem + 2, brillo: true });
  pinta(P.rect(x - w * 0.12, y - h * 0.55, w * 0.24, h * 0.55, 6), { relleno: o.puerta || '#9a5a34', semilla: sem + 3 });
  pinta(P.rect(x + w * 0.2, y - h * 0.75, w * 0.2, w * 0.2, 4), { relleno: mezcla('#a8d4f0', PAL.amarillo, o.luz ?? 0), semilla: sem + 4 });
  trazo([[x + w * 0.3, y - h * 0.75], [x + w * 0.3, y - h * 0.75 + w * 0.2]], { grosor: 3.5, semilla: sem + 5 });
  pinta(P.rect(x - w * 0.4, y - h * 0.75, w * 0.2, w * 0.2, 4), { relleno: mezcla('#a8d4f0', PAL.amarillo, o.luz ?? 0), semilla: sem + 6 });
}

export function arbol(x, y, h, o = {}) {
  const sem = o.semilla ?? 171, c = o.color || PAL.verde;
  sombraSuelo(x, y + 10, h * 0.5, { semilla: sem });
  pinta(P.poligono([[x - h * 0.06, y], [x - h * 0.04, y - h * 0.5], [x + h * 0.04, y - h * 0.5], [x + h * 0.06, y]]), { relleno: '#8a5634', semilla: sem + 1 });
  const copa = [];
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU, rr = h * (0.3 + 0.04 * hs(sem, i)); copa.push([x + Math.cos(a) * rr, y - h * 0.66 + Math.sin(a) * rr * 0.9]); }
  pinta(P.curva(copa), { relleno: c, semilla: sem + 2, sombra: 0.3, brillo: true });
  if (o.frutos) for (let i = 0; i < 5; i++) pinta(P.circulo(x + (hs(sem, i, 1) - 0.5) * h * 0.4, y - h * 0.66 + (hs(sem, i, 2) - 0.5) * h * 0.35, h * 0.035), { relleno: PAL.rojo, grosor: 3.5, semilla: sem + 10 + i, desfase: 0 });
}

export function reloj(x, y, r, o = {}) {
  const sem = o.semilla ?? 181, hora = o.hora ?? 3;
  pinta(P.circulo(x, y, r * 1.12), { relleno: o.color || PAL.rojo, semilla: sem, sombra: 0.25 });
  pinta(P.circulo(x, y, r * 0.9), { relleno: PAL.blanco, semilla: sem + 1, desfase: [-3, 3] });
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, k = i % 3 ? 0.08 : 0.15; trazo([[x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78], [x + Math.cos(a) * r * (0.78 - k), y + Math.sin(a) * r * (0.78 - k)]], { grosor: i % 3 ? 3 : 5, semilla: sem + i }); }
  const ah = (hora / 12) * TAU - Math.PI / 2, am = ((hora % 1) * TAU) - Math.PI / 2;
  trazo([[x, y], [x + Math.cos(ah) * r * 0.42, y + Math.sin(ah) * r * 0.42]], { grosor: 8, semilla: sem + 20 });
  trazo([[x, y], [x + Math.cos(am) * r * 0.65, y + Math.sin(am) * r * 0.65]], { grosor: 5, semilla: sem + 21 });
  pinta(P.circulo(x, y, r * 0.07), { relleno: PAL.tinta, tinta: null, desfase: 0 });
}

export function mesa(x, y, w, o = {}) {
  const sem = o.semilla ?? 191, alto = o.alto ?? w * 0.45, c = o.color || '#c98a4f';
  sombraSuelo(x, y + alto + 10, w * 0.9, { semilla: sem });
  for (const l of [-1, 1]) pinta(P.rect(x + l * w * 0.4 - w * 0.03, y, w * 0.06, alto, 3), { relleno: mezcla(c, PAL.tinta, 0.2), semilla: sem + l });
  pinta(P.rect(x - w / 2, y - w * 0.035, w, w * 0.07, 6), { relleno: c, semilla: sem + 3, brillo: false, sombra: 0.4 });
}
