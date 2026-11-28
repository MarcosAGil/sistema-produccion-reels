// procesos.js: lo que va de un sitio a otro y lo que pasa por pasos. El camino discontinuo con algo que avanza por él,
// el paso (un disco grande con su número y lo que dibujes dentro), el enlace curvo entre dos pasos y el engranaje.
import { el, g, en, f2, uid, limita, lerp, P } from './formas.js';
import { PAL, tono } from './paleta.js';
import { mancha, circulo } from './materiales.js';
import { suave } from './tiempo.js';
import { texto } from './texto.js';
import { flecha } from './senales.js';

/** Un punto del camino que pasa por pts (curva suave abierta) a la fracción k (0..1) del largo. Devuelve [x, y, grados]. */
export function puntoEn(pts, k) {
  // se muestrea la curva de Catmull-Rom (la misma que P.curva) y se busca por largo
  const n = pts.length, get = (i) => pts[limita(i, 0, n - 1)], m = [];
  for (let i = 0; i < n - 1; i++) {
    const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
    for (let j = 0; j < 24; j++) {
      const u = j / 24, u2 = u * u, u3 = u2 * u;
      const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3);
      m.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  m.push(pts[n - 1]);
  const L = [0]; for (let i = 1; i < m.length; i++) L.push(L[i - 1] + Math.hypot(m[i][0] - m[i - 1][0], m[i][1] - m[i - 1][1]));
  const obj = limita(k) * L[L.length - 1];
  let i = 1; while (i < L.length - 1 && L[i] < obj) i++;
  const a = m[i - 1], b = m[i], u = (obj - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]);
  return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI];
}
/** Un camino discontinuo por los puntos pts (una ruta, un recorrido, un flujo), dibujado hasta p (0..1). o: { p, color,
    w (grueso), raya, hueco, t (las rayas corren), recorrido (0..1: hasta dónde va lleno, de otro color), lleno (color) } */
export function camino(pts, o = {}) {
  const p = o.p !== undefined ? o.p : 1;
  if (p <= 0) return '';
  const d = P.curva(pts, false), w = o.w || 18, raya = o.raya || 34, hueco = o.hueco || 26;
  let s = el('path', { d, fill: 'none', stroke: '#1b1340', 'stroke-width': w + 14, 'stroke-linecap': 'round', opacity: 0.12, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': f2(1 - limita(p)), transform: 'translate(3 6)' });
  s += el('path', { d, fill: 'none', stroke: o.fondo || '#ffffff', 'stroke-width': w + 14, 'stroke-linecap': 'round', opacity: 0.35, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': f2(1 - limita(p)) });
  const id = uid('c');
  s += el('mask', { id, maskUnits: 'userSpaceOnUse', x: -6000, y: -6000, width: 14000, height: 14000 }, el('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': w + 20, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': f2(1 - limita(p)) }));
  s += el('path', { d, fill: 'none', stroke: o.color || '#ffffff', 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-dasharray': `${raya} ${hueco}`, 'stroke-dashoffset': f2(-(o.t || 0) * 60), mask: `url(#${id})` });
  if (o.recorrido) s += el('path', { d, fill: 'none', stroke: o.lleno || PAL.amarillo, 'stroke-width': w, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': f2(1 - limita(Math.min(o.recorrido, p))) });
  return s;
}
/** Un paso de un proceso: un disco grande de color en (x, y), radio r, con dentro() dibujado con (0, 0) en el centro y
    su número en una chapa. o: { p, color, numero, etiqueta (debajo), hecho (0..1: la marca de hecho), tam } */
export function paso(x, y, r, o = {}) {
  const p = o.p !== undefined ? o.p : 1;
  if (p <= 0) return '';
  const c = o.color || PAL.morado;
  let s = el('circle', { cx: 8, cy: 14, r, fill: '#1b1340', opacity: 0.2 }) + circulo(0, 0, r, c) + el('circle', { cx: 0, cy: 0, r: r * 0.8, fill: tono(c, 0.18), opacity: 0.55 });
  if (o.dentro) s += typeof o.dentro === 'function' ? o.dentro() : o.dentro;
  if (o.numero !== undefined) s += circulo(-r * 0.72, -r * 0.72, r * 0.27, PAL.amarillo, { k: 5, h: 2 }) + texto(String(o.numero), -r * 0.72, -r * 0.7, { tam: r * 0.32, color: PAL.tinta });
  if (o.hecho) s += en(r * 0.72, -r * 0.72, suave(limita(o.hecho)), 0, circulo(0, 0, r * 0.27, PAL.verde, { k: 5, h: 2 })
    + el('path', { d: `M${f2(-r * 0.12)} 0L${f2(-r * 0.03)} ${f2(r * 0.09)}L${f2(r * 0.13)} ${f2(-r * 0.09)}`, stroke: '#fff', 'stroke-width': r * 0.07, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' }));
  if (o.etiqueta) s += texto(o.etiqueta, 0, r + (o.tam || 50) * 0.95, { tam: o.tam || 50, borde: PAL.marino });
  return en(x, y, Math.max(0, p), 0, s);
}
/** Un enlace curvo con flecha entre dos pasos: de (x1, y1) con radio r1 a (x2, y2) con radio r2; curva (-1..1) lo
    abomba. o: { p, color, w, curva } */
export function enlace(x1, y1, r1, x2, y2, r2, o = {}) {
  const a = Math.atan2(y2 - y1, x2 - x1), d = Math.hypot(x2 - x1, y2 - y1), cu = o.curva !== undefined ? o.curva : 0.25;
  const s0 = [x1 + Math.cos(a) * (r1 + 18), y1 + Math.sin(a) * (r1 + 18)], e0 = [x2 - Math.cos(a) * (r2 + 40), y2 - Math.sin(a) * (r2 + 40)];
  const mx = (s0[0] + e0[0]) / 2 - Math.sin(a) * d * cu * 0.5, my = (s0[1] + e0[1]) / 2 + Math.cos(a) * d * cu * 0.5;
  return flecha([s0, [mx, my], e0], { p: o.p, color: o.color || '#ffffff', w: o.w || 16 });
}
/** Un engranaje en (x, y), radio r, n dientes, girado ang grados (ang = t * 60 para que gire). o: { color } */
export function engranaje(x, y, r, n = 10, ang = 0, o = {}) {
  const c = o.color || PAL.metal, pts = [], ri = r * 0.8;
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * 2 * Math.PI, w = Math.PI / n;
    for (const [aa, rr] of [[a0 - w * 0.55, ri], [a0 - w * 0.35, r], [a0 + w * 0.35, r], [a0 + w * 0.55, ri]]) pts.push([Math.cos(aa) * rr, Math.sin(aa) * rr]);
  }
  let s = mancha(P.poli(pts), c, { k: r * 0.12, h: r * 0.05 });
  s += el('circle', { cx: 0, cy: 0, r: r * 0.26, fill: tono(c, -0.4) }) + el('circle', { cx: 0, cy: 0, r: r * 0.52, fill: 'none', stroke: tono(c, -0.12), 'stroke-width': r * 0.06 });
  return en(x, y, 1, ang, s);
}

/** Lo que vuela de un sitio a otro con un arco (una pieza del montón a su sitio al montar algo, una moneda a la hucha,
    una foto a su carpeta). desde y hasta: [x, y, giro, escala]; k (0..1, mejor con avance o curva.suave). Devuelve
    [x, y, giro, escala] para F.en. o: { arco (140: lo que sube en medio; negativo, baja), gira (vueltas extra) }
    Montar algo pieza a pieza: cada pieza con su desde (el montón) y su hasta (su sitio), y su k desde escalon(t0, i, 0.2). */
export function vuela(desde, hasta, k, o = {}) {
  const e = limita(k), arco = o.arco !== undefined ? o.arco : 140;
  const d = [desde[0], desde[1], desde[2] || 0, desde[3] !== undefined ? desde[3] : 1], h = [hasta[0], hasta[1], hasta[2] || 0, hasta[3] !== undefined ? hasta[3] : 1];
  return [lerp(d[0], h[0], e), lerp(d[1], h[1], e) - arco * Math.sin(Math.PI * e), lerp(d[2], h[2], e) + (o.gira || 0) * 360 * e, lerp(d[3], h[3], e)];
}
