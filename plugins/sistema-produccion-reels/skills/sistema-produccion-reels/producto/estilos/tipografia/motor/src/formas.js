// formas.js: lo que no es letra. Rectángulos, barras, filetes, círculos y triángulos planos, en tinta, gris o señal,
// con esquinas vivas. Entran por barrido o creciendo a lo largo (nunca con fundido) y se borran con la cuchilla.
import { LOOK, limita, tono, lineal, exacta } from './base.js';

/** Un bloque plano que entra por barrido. o: { u (0 a 1), desde ('izq', 'der', 'arriba', 'abajo': por dónde
 *  empieza el barrido), color }. */
export function bloque(g, x, y, w, h, o = {}) {
  const u = limita(o.u ?? 1); if (u <= 0) return;
  g.save(); g.fillStyle = tono(o.color || 'tinta');
  const d = o.desde || 'izq';
  if (d === 'izq') g.fillRect(x, y, w * u, h);
  else if (d === 'der') g.fillRect(x + w * (1 - u), y, w * u, h);
  else if (d === 'arriba') g.fillRect(x, y, w, h * u);
  else g.fillRect(x, y + h * (1 - u), w, h * u);
  g.restore();
}
/** Un marco: el borde de un rectángulo (sin relleno), con esquinas vivas. Para una caja vacía, un campo de texto, un
 *  cubo visto de frente o el contorno de algo que todavía no está. o: { grosor (LOOK.filete * 2), color, u (el borde
 *  se dibuja lineal, en el sentido de las agujas del reloj, desde arriba a la izquierda), relleno (un color: el
 *  interior liso debajo del borde) }. */
export function marco(g, x, y, w, h, o = {}) {
  const u = limita(o.u ?? 1); if (u <= 0) return;
  const gr = o.grosor ?? LOOK.filete * 2, c = tono(o.color || 'tinta');
  if (o.relleno) { g.save(); g.fillStyle = tono(o.relleno); g.fillRect(x, y, w, h); g.restore(); }
  const lados = [[x, y, w, gr], [x + w - gr, y, gr, h], [x, y + h - gr, w, gr], [x, y, gr, h]], per = 2 * (w + h);
  let resta = per * u;
  g.save(); g.fillStyle = c;
  lados.forEach(([lx, ly, lw, lh], i) => {
    const l = i % 2 ? h : w, k = Math.min(1, Math.max(0, resta / l)); resta -= l; if (k <= 0) return;
    if (i === 0) g.fillRect(lx, ly, lw * k, lh); else if (i === 1) g.fillRect(lx, ly, lw, lh * k);
    else if (i === 2) g.fillRect(lx + lw * (1 - k), ly, lw * k, lh); else g.fillRect(lx, ly + lh * (1 - k), lw, lh * k);
  });
  g.restore();
}
/** Un filete: una línea fina recta (LOOK.filete) que crece a lo largo, lineal. o: { u, grosor, color }. */
export function filete(g, x0, y0, x1, y1, o = {}) {
  const u = limita(o.u ?? 1); if (u <= 0) return;
  g.save(); g.strokeStyle = tono(o.color || 'tinta'); g.lineWidth = o.grosor || LOOK.filete; g.lineCap = 'butt';
  g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u); g.stroke(); g.restore();
}
/** Una barra gruesa de (x0, y0) a (x1, y1) que crece a lo largo. o: { u, grosor (LOOK.barra), color }. */
export function barra(g, x0, y0, x1, y1, o = {}) { filete(g, x0, y0, x1, y1, { grosor: LOOK.barra, ...o }); }
/** Un círculo plano (relleno) o un anillo (o.aro: grosor). o.u: crece desde el centro (exacta). */
export function circulo(g, x, y, r, o = {}) {
  const k = o.u == null ? 1 : exacta(o.u); if (k <= 0) return;
  g.save(); g.beginPath(); g.arc(x, y, Math.max(0, r * k), 0, Math.PI * 2);
  if (o.aro) { g.strokeStyle = tono(o.color || 'tinta'); g.lineWidth = o.aro; g.stroke(); } else { g.fillStyle = tono(o.color || 'tinta'); g.fill(); }
  g.restore();
}
/** Un triángulo plano por sus tres puntos. */
export function triangulo(g, pts, o = {}) {
  g.save(); g.fillStyle = tono(o.color || 'tinta'); g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.restore();
}
/** Un polígono plano (relleno) por sus puntos. */
export const poligono = triangulo;

/** Una flecha rígida: tramos rectos (en ángulo recto si se dan así) que se dibujan lineales y una punta triangular
 *  maciza que aparece al llegar. pts: [[x, y], ...]. o: { u, grosor (LOOK.barra * 0.6), color, punta (px) }. */
export function flecha(g, pts, o = {}) {
  const u = limita(o.u ?? 1); if (u <= 0) return;
  const gr = o.grosor ?? LOOK.barra * 0.6, punta = o.punta ?? gr * 2.6, col = tono(o.color || 'tinta');
  const tramos = []; let total = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); tramos.push(l); total += l; }
  const hasta = (total - punta * 0.9) * u;
  g.save(); g.strokeStyle = col; g.lineWidth = gr; g.lineCap = 'butt'; g.lineJoin = 'miter';
  g.beginPath(); g.moveTo(...pts[0]);
  let r = hasta, fin = pts[0], dir = [1, 0];
  for (let i = 1; i < pts.length && r > 0; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], l = tramos[i - 1], k = Math.min(1, r / l);
    dir = [(bx - ax) / l, (by - ay) / l];
    fin = [ax + (bx - ax) * k, ay + (by - ay) * k];
    g.lineTo(...fin); r -= l;
  }
  g.stroke();
  const pk = limita((u - 0.82) / 0.18);
  if (pk > 0) {
    const [dx, dy] = dir, [px, py] = [-dy, dx], L = punta * pk, W = punta * 0.62 * pk;
    g.fillStyle = col; g.beginPath();
    g.moveTo(fin[0] + dx * L, fin[1] + dy * L); g.lineTo(fin[0] + px * W, fin[1] + py * W); g.lineTo(fin[0] - px * W, fin[1] - py * W); g.closePath(); g.fill();
  }
  g.restore();
}

/** La cuchilla: lo que se borra. Primero un filete en señal cruza de lado a lado por y (u de 0 a 0,5), luego lo de
 *  fn se aplasta hacia esa línea hasta desaparecer (u de 0,5 a 1). Dibuja fn(g) dentro. o: { x0, x1, color }. */
export function cuchilla(g, u, y, fn, o = {}) {
  u = limita(u);
  const corta = lineal(u * 2), aplasta = exacta(u * 2 - 1);
  if (aplasta < 1) { g.save(); g.translate(0, y); g.scale(1, 1 - aplasta); g.translate(0, -y); fn(g); g.restore(); }
  if (u > 0 && u < 1) {
    const x0 = o.x0 ?? 0, x1 = o.x1 ?? 1080;
    g.save(); g.fillStyle = tono(o.color || 'senal'); g.fillRect(x0, y - 2, (x1 - x0) * corta, 4); g.restore();
  }
}
/** Lo de fn, tachado: una barra en señal que cruza en diagonal (u), sin borrar lo de debajo. */
export function tacha(g, x0, y0, x1, y1, o = {}) { barra(g, x0, y0, x1, y1, { color: 'senal', grosor: LOOK.barra * 0.55, ...o }); }
