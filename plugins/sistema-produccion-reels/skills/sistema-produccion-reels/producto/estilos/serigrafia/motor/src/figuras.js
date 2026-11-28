// figuras.js: las formas con volumen del look y unos pocos modelos hechos con ellas. El volumen NUNCA es un degradado:
// sale de caras planas (la de luz un paso más clara de la paleta, la de sombra un paso más oscura) y de bandas.
//
// Formas base: caja (2,5D con tapa y lado), cilindro, bola, placa, sombra.
// Modelos (cómo se dibuja algo común con las formas base; sirven de ejemplo para lo que no está): pino, arbol, casa,
// taza, planta, moneda, lampara, nube.
// (x, y) es el punto donde la cosa toca el suelo, salvo lo que flota (bola, moneda, nube), que va por su centro.
import { azar, lerp } from './base.js';
import { TI, P, tinta, cala, paso, letras } from './imprenta.js';

/** Una sombra plana en el suelo: un óvalo de tinta oscura, sin difuminar. */
export function sombra(g, x, y, w, o = {}) { tinta(g, P.elipse(x + (o.dx ?? w * 0.08), y, w / 2, w * 0.09), o.color || paso(o.sobre || TI.lejos, 1), { canto: false }); }

/** Una caja vista un poco desde arriba y de lado: frente, tapa (un paso más clara) y lado (un paso más oscuro).
 *  (x, y) el centro de abajo del frente. o: { color, prof (60), lado (1 a la derecha, -1 a la izquierda), cinta
 *  (una banda de otra tinta en la tapa y el frente), detalle(g, caja) (lo que lleva en el frente) } */
export function caja(g, x, y, w, h, o = {}) {
  const c = o.color || TI.medio, d = o.prof ?? Math.min(w, h) * 0.28, s = o.lado ?? 1, x0 = x - w / 2, y0 = y - h;
  const dx = d * 0.75 * s, dy = -d * 0.6;
  tinta(g, P.poli([[x0, y0], [x0 + w, y0], [x0 + w + dx, y0 + dy], [x0 + dx, y0 + dy]]), o.tapa || paso(c, -1));
  const lx = s > 0 ? x0 + w : x0;
  tinta(g, P.poli([[lx, y0], [lx + dx, y0 + dy], [lx + dx, y + dy], [lx, y]]), o.sombra || paso(c, 1));
  tinta(g, P.rect(x0, y0, w, h), c);
  if (o.cinta) { tinta(g, P.junta(P.rect(x - w * 0.09, y0, w * 0.18, h * 0.42), P.poli([[x - w * 0.09, y0], [x + w * 0.09, y0], [x + w * 0.09 + dx, y0 + dy], [x - w * 0.09 + dx, y0 + dy]])), o.cinta, { canto: 1.6 }); }
  if (o.detalle) o.detalle(g, [x0, y0, x0 + w, y]);
}
/** Un cilindro de pie (un bote, una columna, un vaso opaco): el cuerpo con una banda de luz a la izquierda y otra
 *  de sombra a la derecha, y la tapa elíptica. o: { color, tapa } */
export function cilindro(g, x, y, w, h, o = {}) {
  const c = o.color || TI.medio, e = w * 0.16;
  const cuerpo = new Path2D(); cuerpo.moveTo(x - w / 2, y - h); cuerpo.lineTo(x - w / 2, y); cuerpo.ellipse(x, y, w / 2, e, 0, Math.PI, 0, true); cuerpo.lineTo(x + w / 2, y - h); cuerpo.closePath();
  tinta(g, cuerpo, c);
  g.save(); g.clip(cuerpo);
  tinta(g, P.rect(x + w * 0.22, y - h - e, w * 0.3, h + 2 * e), paso(c, 1), { canto: false });
  tinta(g, P.rect(x - w * 0.36, y - h - e, w * 0.12, h + 2 * e), paso(c, -1), { canto: false });
  g.restore();
  tinta(g, P.elipse(x, y - h, w / 2, e), o.tapa || paso(c, -1));
}
/** Una bola: disco con su media luna de sombra (abajo a la derecha) y un casquete de luz en bandas. o: { color } */
export function bola(g, x, y, r, o = {}) {
  const c = o.color || TI.medio, disco = P.circulo(x, y, r);
  tinta(g, disco, c);
  g.save(); g.clip(disco);
  const sombraLuna = new Path2D(); sombraLuna.addPath(P.circulo(x, y, r * 1.02)); sombraLuna.addPath(P.circulo(x - r * 0.24, y - r * 0.24, r * 0.98));
  tinta(g, sombraLuna, paso(c, 1), { regla: 'evenodd', canto: false });
  tinta(g, P.circulo(x - r * 0.34, y - r * 0.34, r * 0.3), paso(c, -1), { canto: false });
  tinta(g, P.circulo(x - r * 0.42, y - r * 0.42, r * 0.1), TI.papel, { canto: false });
  g.restore();
}
/** Una placa: un panel plano (un cartel, una tarjeta, una puerta) con su canto de sombra abajo. o: { color, r } */
export function placa(g, x, y, w, h, o = {}) {
  const c = o.color || TI.medio;
  tinta(g, P.rred(x - w / 2 + 10, y - h + 14, w, h, o.r ?? 6), paso(c, 1));
  tinta(g, P.rred(x - w / 2, y - h, w, h, o.r ?? 6), c);
}

// ============ MODELOS ============
/** Un pino: un solo contorno de pisos que cuelgan, con su mitad de luz. o: { luz, pisos (5), tronco } */
export function pino(g, x, y, h, color, o = {}) {
  const n = o.pisos ?? 5, w = h * 0.42, pts = [[x, y - h]], dch = [];
  for (let i = 1; i <= n; i++) { const k = i / n, yy = y - h * 0.12 - (h * 0.88) * (1 - k), ww = w * (0.35 + 0.65 * k) / 2; pts.push([x - ww, yy + h * 0.03], [x - ww * 0.55, yy - h * 0.035]); dch.unshift([x + ww * 0.55, yy - h * 0.035], [x + ww, yy + h * 0.03]); }
  const p = P.poli([...pts, ...dch]);
  tinta(g, P.rect(x - h * 0.03, y - h * 0.16, h * 0.06, h * 0.16), o.tronco || TI.cerca);
  tinta(g, p, color);
  if (o.luz) { g.save(); g.clip(p); tinta(g, P.poli([[x, y - h], [x - w, y], [x - w * 0.1, y]]), o.luz, { canto: false }); g.restore(); }
}
/** Un árbol de copa redonda (racimo de círculos) y tronco, con un casquete de luz. o: { luz, semilla } */
export function arbol(g, x, y, h, color, o = {}) {
  const r = azar(o.semilla || 'arbol' + x), R = h * 0.3, copa = new Path2D();
  for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.55, rr = R * (0.55 + 0.25 * r()); const cx = x + Math.cos(a) * R * 0.55, cy = y - h + R + Math.sin(a) * R * 0.5 + R * 0.4; copa.moveTo(cx + rr, cy); copa.arc(cx, cy, rr, 0, Math.PI * 2); }
  copa.moveTo(x + R * 0.8, y - h + R * 1.2); copa.arc(x, y - h + R * 1.2, R * 0.8, 0, Math.PI * 2);
  tinta(g, P.rect(x - h * 0.035, y - h * 0.35, h * 0.07, h * 0.35), o.tronco || TI.cerca);
  tinta(g, copa, color);
  if (o.luz) { g.save(); g.clip(copa); tinta(g, P.circulo(x - R * 0.55, y - h + R * 0.5, R * 0.75), o.luz, { canto: false }); g.restore(); }
}
/** Una casa de frente: fachada, tejado, puerta y ventanas (de papel, o de acento si hay luz dentro). (x, y) el
 *  centro de abajo. o: { color, tejado, luz (ventanas encendidas: true) } */
export function casa(g, x, y, w, h, o = {}) {
  const c = o.color || TI.lejos, x0 = x - w / 2, y0 = y - h;
  tinta(g, P.rect(x0, y0, w, h), c);
  tinta(g, P.rect(x0 + w * 0.62, y0 - h * 0.45, w * 0.12, h * 0.4), paso(c, 1));
  tinta(g, P.poli([[x0 - w * 0.08, y0 + 6], [x, y0 - h * 0.55], [x0 + w * 1.08, y0 + 6]]), o.tejado || TI.cerca);
  const vent = P.junta(P.rect(x0 + w * 0.12, y0 + h * 0.2, w * 0.22, h * 0.26), P.rect(x0 + w * 0.66, y0 + h * 0.2, w * 0.22, h * 0.26));
  tinta(g, vent, o.luz ? TI.acento : TI.papel, { canto: 1.5 });
  tinta(g, P.rect(x - w * 0.11, y - h * 0.5, w * 0.22, h * 0.5), paso(c, 1));
}
/** Una taza de lado (s: su alto). o: { color, humo (t: el vapor sube en cintas de papel) } */
export function taza(g, x, y, s, o = {}) {
  const c = o.color || TI.acento, w = s * 0.9;
  tinta(g, P.anillo(x + w * 0.52, y - s * 0.55, s * 0.16, s * 0.28), paso(c, 1), { regla: 'evenodd' });
  const cuerpo = P.poli([[x - w / 2, y - s], [x + w / 2, y - s], [x + w * 0.42, y - s * 0.12], [x + w * 0.3, y], [x - w * 0.3, y], [x - w * 0.42, y - s * 0.12]]);
  tinta(g, cuerpo, c);
  g.save(); g.clip(cuerpo); tinta(g, P.rect(x + w * 0.16, y - s, w * 0.4, s), paso(c, 1), { canto: false }); g.restore();
  tinta(g, P.elipse(x, y - s, w / 2, s * 0.08), paso(c, 1));
  if (o.humo != null) for (let i = 0; i < 2; i++) {
    const k = (o.humo * 0.6 + i * 0.5) % 1, pts = [];
    for (let j = 0; j <= 6; j++) pts.push([x - w * 0.15 + i * w * 0.3 + Math.sin(j * 1.2 + o.humo * 3 + i) * s * 0.08, y - s * 1.1 - j * s * 0.12 - k * s * 0.3]);
    tinta(g, P.cinta(pts, s * 0.06), TI.papel, { canto: false });
  }
}
/** Una planta en maceta: hojas en punta en dos tintas (luz y sombra) y la maceta en otra. o: { color, maceta, t } */
export function planta(g, x, y, s, o = {}) {
  const c = o.color || TI.medio, r = azar('planta'), t = o.t || 0;
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.36 + 0.04 * Math.sin(t * 2 + i), l = s * (0.55 + 0.35 * r()), bx = x, by = y - s * 0.42;
    const px = bx + Math.cos(a) * l, py = by + Math.sin(a) * l, nx = -Math.sin(a) * l * 0.18, ny = Math.cos(a) * l * 0.18;
    tinta(g, P.curva([[bx, by], [lerp(bx, px, 0.5) + nx, lerp(by, py, 0.5) + ny], [px, py], [lerp(bx, px, 0.5) - nx, lerp(by, py, 0.5) - ny]]), i % 2 ? c : paso(c, -1), { canto: 1.5 });
  }
  tinta(g, P.poli([[x - s * 0.3, y - s * 0.45], [x + s * 0.3, y - s * 0.45], [x + s * 0.22, y], [x - s * 0.22, y]]), o.maceta || TI.acento);
  tinta(g, P.rect(x - s * 0.34, y - s * 0.5, s * 0.68, s * 0.1), paso(o.maceta || TI.acento, 1));
}
/** Una moneda (o una ficha, un botón redondo, un sello) por su centro: canto, cara y un signo calado. o: { color,
 *  signo ('€'), giro (0 a 1: de canto a de frente, para que gire) } */
export function moneda(g, x, y, r, o = {}) {
  const c = o.color || TI.acento, k = o.giro == null ? 1 : Math.max(0.08, Math.abs(Math.cos(o.giro * Math.PI)));
  tinta(g, P.elipse(x + r * 0.08, y + r * 0.06, r * k, r), paso(c, 1));
  tinta(g, P.elipse(x, y, r * k, r), c);
  tinta(g, P.elipse(x, y, r * k * 0.8, r * 0.8), paso(c, 1), { canto: false });
  tinta(g, P.elipse(x, y, r * k * 0.72, r * 0.72), c, { canto: false });
  if (k > 0.5) { g.save(); g.translate(x, y); g.scale(k, 1); letras(g, o.signo ?? '€', 0, r * 0.04, { tam: r * 1.05, color: paso(c, 1), hueco: false, canto: false }); g.restore(); }
}
/** Una lámpara que cuelga, con su haz de luz de PAPEL (lo más brillante del cartel). (x, y) el punto de la lámpara;
 *  o: { color, haz (largo del haz en px; 0 sin haz), cable (largo del cable hacia arriba) } */
export function lampara(g, x, y, s, o = {}) {
  const c = o.color || TI.cerca, haz = o.haz ?? s * 4;
  if (haz) tinta(g, P.poli([[x - s * 0.35, y], [x + s * 0.35, y], [x + s * 1.6, y + haz], [x - s * 1.6, y + haz]]), TI.papel, { canto: false });
  tinta(g, P.rect(x - 3, y - s * 0.4 - (o.cable ?? 600), 6, o.cable ?? 600), TI.cerca, { canto: false });
  tinta(g, P.poli([[x - s * 0.18, y - s * 0.45], [x + s * 0.18, y - s * 0.45], [x + s * 0.55, y], [x - s * 0.55, y]]), c);
  tinta(g, P.elipse(x, y + 2, s * 0.2, s * 0.08), TI.acento, { canto: false });
}
/** Una nube plana en una tinta (o en papel), con su base recta. */
export function nube(g, x, y, s, color) {
  const p = new Path2D();
  [[-0.5, 0, 0.32], [-0.15, -0.18, 0.42], [0.25, -0.08, 0.36], [0.55, 0.04, 0.26]].forEach(([dx, dy, r]) => { p.moveTo(x + dx * s + r * s, y + dy * s); p.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); });
  g.save(); g.clip(P.rect(x - s * 2, y - s * 2, s * 4, s * 2.15)); tinta(g, p, color || TI.papel); g.restore();
}
