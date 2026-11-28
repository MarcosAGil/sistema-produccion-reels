// medir.js: los aparatos de comparar y medir. La balanza con algo en cada plato, el cubo transparente con su rejilla, la
// regla y el cronómetro. Sirven para cualquier comparación (pesos, volúmenes, tiempos, tamaños).
import { el, en, f2, limita, P } from './formas.js';
import { PAL, tono } from './paleta.js';
import { mancha, circulo, caja } from './materiales.js';
import { sombra } from './luz.js';

/** Una balanza: el pie en (x, y), el brazo inclinado tilt grados (+: baja la derecha). izq(px, py) y der(px, py)
    dibujan lo que va en cada plato (py, el suelo del plato). o: { s, color, brazo } */
export function balanza(x, y, tilt, izq, der, o = {}) {
  const s = o.s || 1, span = o.brazo || 330, c = o.color || '#ffcf4a', poste = 560;
  const a = tilt * Math.PI / 180, top = [0, -poste];
  const fin = (sx) => [top[0] + sx * span * Math.cos(a), top[1] + sx * span * Math.sin(a)];
  const L = fin(-1), R2 = fin(1), cae = 190;
  let b = sombra(0, 8, 200, 0.22);
  b += mancha(P.rrect(-150, -40, 300, 48, 24), tono(c, -0.15), { k: 10, h: 4 });
  b += mancha(P.rrect(-22, -poste, 44, poste - 20, 18), c, { k: 10, h: 4 });
  for (const e of [L, R2]) b += el('path', { d: `M${f2(e[0])} ${f2(e[1])}L${f2(e[0] - 120)} ${f2(e[1] + cae)}M${f2(e[0])} ${f2(e[1])}L${f2(e[0] + 120)} ${f2(e[1] + cae)}`, stroke: tono(c, -0.35), 'stroke-width': 6 });
  b += el('path', { d: `M${f2(L[0])} ${f2(L[1])}L${f2(R2[0])} ${f2(R2[1])}`, stroke: c, 'stroke-width': 30, 'stroke-linecap': 'round' });
  b += circulo(0, -poste, 30, tono(c, -0.08), { k: 8, h: 3 });
  for (const [e, fn] of [[L, izq], [R2, der]]) {
    const px = e[0], py = e[1] + cae;
    b += fn ? fn(px, py - 4) : '';
    b += mancha(`M${f2(px - 150)} ${f2(py - 6)}Q${f2(px)} ${f2(py + 80)} ${f2(px + 150)} ${f2(py - 6)}Z`, c, { k: 14, h: 4 });
  }
  return en(x, y, s, 0, b);
}
/** Un cubo isométrico transparente; (x, y) la esquina de abajo y delante; a el lado. o: { color, rejilla, rp (0..1), alfa, borde, p } */
export function cubo(x, y, a, o = {}) {
  const c = o.color || '#ffffff', p = o.p !== undefined ? o.p : 1, al = o.alfa !== undefined ? o.alfa : 0.16;
  if (p <= 0) return '';
  const cx = a * 0.866, cy = a * 0.5, pt = (i, j, k) => [x + (i - j) * cx, y - (i + j) * cy - k * a];
  const cara4 = (q, fill, op) => el('path', { d: P.poli(q), fill, opacity: op * p });
  let s = cara4([pt(0, 0, 0), pt(1, 0, 0), pt(1, 0, 1), pt(0, 0, 1)], c, al * 0.9) + cara4([pt(0, 0, 0), pt(0, 1, 0), pt(0, 1, 1), pt(0, 0, 1)], c, al * 0.6)
    + cara4([pt(0, 0, 1), pt(1, 0, 1), pt(1, 1, 1), pt(0, 1, 1)], c, al * 1.3);
  const ar = (u, v) => `M${f2(u[0])} ${f2(u[1])}L${f2(v[0])} ${f2(v[1])}`;
  if (o.rejilla && (o.rp || 0) > 0) {
    const n = o.rejilla, rp = limita(o.rp); let d = '';
    for (let k = 1; k < n; k++) {
      const f = k / n;
      if (rp * n >= k - 1) d += ar(pt(f, 0, 0), pt(f, 0, 1)) + ar(pt(0, 0, f), pt(1, 0, f)) + ar(pt(0, f, 0), pt(0, f, 1)) + ar(pt(0, 0, f), pt(0, 1, f)) + ar(pt(f, 0, 1), pt(f, 1, 1)) + ar(pt(0, f, 1), pt(1, f, 1));
    }
    s += el('path', { d, stroke: c, 'stroke-width': 2, opacity: 0.55 * p, fill: 'none' });
  }
  const E = [[pt(0, 0, 0), pt(1, 0, 0)], [pt(0, 0, 0), pt(0, 1, 0)], [pt(0, 0, 0), pt(0, 0, 1)], [pt(1, 0, 0), pt(1, 0, 1)], [pt(0, 1, 0), pt(0, 1, 1)],
    [pt(0, 0, 1), pt(1, 0, 1)], [pt(0, 0, 1), pt(0, 1, 1)], [pt(1, 0, 1), pt(1, 1, 1)], [pt(0, 1, 1), pt(1, 1, 1)]];
  s += el('path', { d: E.map(([u, v]) => ar(u, v)).join(''), stroke: c, 'stroke-width': o.borde || 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none', pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': f2(1 - p) });
  return s;
}
/** Una regla horizontal, el extremo izquierdo en (x, y), largo l con n marcas. */
export function regla(x, y, l, n = 10, o = {}) {
  const c = o.color || PAL.ambar;
  let s = mancha(P.rrect(x, y - 40, l, 80, 10), c, { k: 10, h: 4 }), d = '';
  for (let i = 0; i <= n * 2; i++) { const xx = x + 20 + (l - 40) * i / (n * 2); d += `M${f2(xx)} ${f2(y - 40)}v${i % 2 ? 22 : 40}`; }
  return s + el('path', { d, stroke: tono(c, -0.45), 'stroke-width': 5 });
}
/** Un cronómetro en (x, y), radio r, con la aguja en `seg`. */
export function cronometro(x, y, r, seg, o = {}) {
  const a = seg * 6 * Math.PI / 180;
  return caja(x - r * 0.18, y - r * 1.32, r * 0.36, r * 0.3, 6, PAL.coral) + circulo(x, y, r, o.color || PAL.coral)
    + el('circle', { cx: x, cy: y, r: r * 0.8, fill: '#fff' })
    + el('path', { d: Array.from({ length: 12 }, (_, i) => { const b = i * Math.PI / 6; return `M${f2(x + Math.sin(b) * r * 0.68)} ${f2(y - Math.cos(b) * r * 0.68)}L${f2(x + Math.sin(b) * r * 0.76)} ${f2(y - Math.cos(b) * r * 0.76)}`; }).join(''), stroke: PAL.tinta, 'stroke-width': 5 })
    + el('path', { d: `M${f2(x)} ${f2(y)}L${f2(x + Math.sin(a) * r * 0.62)} ${f2(y - Math.cos(a) * r * 0.62)}`, stroke: PAL.coral, 'stroke-width': 8, 'stroke-linecap': 'round' })
    + el('circle', { cx: x, cy: y, r: 9, fill: PAL.tinta });
}

