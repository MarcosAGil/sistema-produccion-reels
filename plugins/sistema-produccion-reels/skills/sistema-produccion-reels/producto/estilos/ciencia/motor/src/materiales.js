// materiales.js: el relleno del look. Color plano con una media luna más oscura en el lado contrario a la luz y un borde
// claro del lado de la luz (mancha). Con eso, cualquier camino de formas.js parece de este look. Además: el vidrio
// (transparente con reflejos blancos) y el volumen (una caja vista un poco desde arriba, con su tapa clara y su lado
// oscuro). La luz viene siempre de arriba a la izquierda (-125 grados).
import { el, g, f2, uid, P } from './formas.js';
import { tono } from './paleta.js';

/** Una forma plana con su lado de sombra y su borde de luz.
    d: camino (varios cerrados se suman). o: { k: ancho de la sombra, h: ancho del borde de luz, luz: grados hacia la
    luz (-125, arriba a la izquierda), oscuro, claro: colores, sombra: 0..1 más oscuro, brillo: 0..1 más claro, opacidad } */
export function mancha(d, color, o = {}) {
  const k = o.k !== undefined ? o.k : 16, hk = o.h !== undefined ? o.h : 7;
  const a = (o.luz !== undefined ? o.luz : -125) * Math.PI / 180, lx = Math.cos(a), ly = Math.sin(a);
  let s = el('path', { d, fill: color });
  if (k > 0 && o.sombra !== 0) {
    const id = uid('m');
    s += el('mask', { id, maskUnits: 'userSpaceOnUse', x: -6000, y: -6000, width: 14000, height: 14000 },
      el('path', { d, fill: '#fff' }) + el('path', { d, fill: '#000', transform: `translate(${f2(lx * k)} ${f2(ly * k)})` }));
    s += el('path', { d, fill: o.oscuro || tono(color, -(o.sombra || 0.2)), mask: `url(#${id})` });
  }
  if (hk > 0 && o.brillo !== 0) {
    const id = uid('m');
    s += el('mask', { id, maskUnits: 'userSpaceOnUse', x: -6000, y: -6000, width: 14000, height: 14000 },
      el('path', { d, fill: '#fff' }) + el('path', { d, fill: '#000', transform: `translate(${f2(-lx * hk)} ${f2(-ly * hk)})` }));
    s += el('path', { d, fill: o.claro || tono(color, o.brillo || 0.32), mask: `url(#${id})`, opacity: 0.9 });
  }
  return o.opacidad !== undefined && o.opacidad < 1 ? g(s, { opacity: o.opacidad }) : s;
}
/** Un círculo con el relleno del look. */
export const circulo = (cx, cy, r, color, o) => mancha(P.circulo(cx, cy, r), color, Object.assign({ k: r * 0.22, h: r * 0.08 }, o || {}));
/** Un rectángulo redondeado con el relleno del look: esquina (x, y), w × h, radio r. */
export const caja = (x, y, w, h, r, color, o) => mancha(P.rrect(x, y, w, h, r), color, Object.assign({ k: Math.min(w, h) * 0.12, h: Math.min(w, h) * 0.05 }, o || {}));

/** Vidrio: el camino d casi transparente, con borde blanco y un reflejo. o: { reflejo: [[x1, y1], [x2, y2]] (la raya
    de luz grande), reflejo2 (otra más fina), tinte (color, muy suave), w (ancho del borde) } */
export function vidrio(d, o = {}) {
  let s = el('path', { d, fill: o.tinte || '#ffffff', opacity: 0.16 });
  s += el('path', { d, fill: 'none', stroke: '#ffffff', 'stroke-width': o.w || 10, 'stroke-linejoin': 'round', opacity: 0.9 });
  for (const [r, w, a] of [[o.reflejo, 16, 0.55], [o.reflejo2, 8, 0.4]]) if (r) s += el('path', { d: `M${f2(r[0][0])} ${f2(r[0][1])}L${f2(r[1][0])} ${f2(r[1][1])}`, stroke: '#ffffff', 'stroke-width': (o.w || 10) * w / 10, 'stroke-linecap': 'round', opacity: a });
  return s;
}

/** Un volumen: una caja vista de frente y un poco desde arriba. La cara de delante va de (x, y) (esquina de arriba a la
    izquierda) con w × h; la tapa y el lado derecho se van hacia atrás prof. o: { r (redondeo de la cara), tapa, lado
    (colores), sinLado } */
export function volumen(x, y, w, h, prof, color, o = {}) {
  const dx = prof * 0.55, dy = -prof * 0.6;
  let s = '';
  s += el('path', { d: P.poli([[x, y], [x + dx, y + dy], [x + w + dx, y + dy], [x + w, y]]), fill: o.tapa || tono(color, 0.3) });
  if (!o.sinLado) s += el('path', { d: P.poli([[x + w, y], [x + w + dx, y + dy], [x + w + dx, y + h + dy], [x + w, y + h]]), fill: o.lado || tono(color, -0.28) });
  s += mancha(P.rrect(x, y, w, h, o.r || 0), color, { k: Math.min(w, h) * 0.08, h: Math.min(w, h) * 0.03 });
  return s;
}

/** De una cosa a otra (una gota que se vuelve cristal, una semilla que se vuelve árbol, un boceto que se vuelve foto):
    a y b son SVG ya dibujados; k (0..1) pasa de a a b encogiendo un poco a y creciendo b alrededor de centro, con un
    destello en medio. o: { centro: [x, y], encoge (0.15), destello (true), r (el tamaño del destello: 200) } */
export function transforma(a, b, k, o = {}) {
  const kk = Math.max(0, Math.min(1, k)), e = kk * kk * (3 - 2 * kk), [cx, cy] = o.centro || [0, 0], en2 = o.encoge !== undefined ? o.encoge : 0.15;
  const esc = (s) => `translate(${f2(cx)} ${f2(cy)}) scale(${f2(s)}) translate(${f2(-cx)} ${f2(-cy)})`;
  let s = '';
  if (e < 1) s += g(a, { opacity: f2(1 - e), transform: esc(1 - en2 * e) });
  if (e > 0) s += g(b, { opacity: f2(Math.min(1, e * 1.6)), transform: esc(1 - en2 * (1 - e)) });
  if (o.destello !== false && kk > 0.15 && kk < 0.85) {
    const u = (kk - 0.15) / 0.7, r = (o.r || 200) * (0.4 + 0.8 * u);
    s += el('circle', { cx, cy, r, fill: '#ffffff', opacity: f2(0.35 * Math.sin(Math.PI * u)) });
  }
  return s;
}
