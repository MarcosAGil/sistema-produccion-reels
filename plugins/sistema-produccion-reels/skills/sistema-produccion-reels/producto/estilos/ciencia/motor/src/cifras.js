// cifras.js: los números que se ven. La cifra que corre en su caja, las barras que crecen, el anillo de porcentaje y la
// rejilla de iconos («1 de cada 10»). Las cifras con sus puntos de miles a la española (miles de texto.js).
import { el, g, en, f2, limita, lerp, P } from './formas.js';
import { PAL, tono } from './paleta.js';
import { mancha } from './materiales.js';
import { suave, salta } from './tiempo.js';
import { texto, mide, miles } from './texto.js';
import { cara } from './caras.js';

/** Un número en su caja blanca con borde de color; o: { p, tam, antes ('×', '+'), unidad, borde, tinta, minw, dec, rot }.
    Para que corra: contador(1000 * curva.sale(avance(t, t0, 1)), ...). */
export function contador(valor, x, y, o = {}) {
  const p = o.p !== undefined ? o.p : 1;
  if (p <= 0) return '';
  const tam = o.tam || 64, str = typeof valor === 'number' ? (o.antes || '') + miles(valor, o.dec || 0) : valor;
  const uw = o.unidad ? mide(o.unidad, tam * 0.5, 900) + tam * 0.2 : 0;
  const w = Math.max(mide(str.replace(/[0-9]/g, '0'), tam, 900) + uw + tam * 0.9, o.minw || 0), h = tam * 1.55;
  return en(x, y, Math.max(0, p), o.rot || 0, el('rect', { x: -w / 2 - 2, y: -h / 2 + 4, width: w + 16, height: h + 16, rx: 22, fill: '#1b1340', opacity: 0.18 })
    + el('rect', { x: -w / 2 - 8, y: -h / 2 - 8, width: w + 16, height: h + 16, rx: 22, fill: o.borde || PAL.morado })
    + el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 16, fill: '#fff' })
    + texto(str, -uw / 2, 3, { tam, color: o.tinta || PAL.marino })
    + (o.unidad ? texto(o.unidad, w / 2 - tam * 0.45, tam * 0.12, { tam: tam * 0.5, color: o.tinta || PAL.marino, ancla: 'end' }) : ''));
}
/** Barras que crecen desde el suelo: datos = [{ valor, color, etiqueta, texto (lo que va encima; si no, el valor) }].
    (x, y) la esquina de abajo a la izquierda, w el ancho de todo, h el alto de la barra mayor (o de o.max).
    o: { t, t0 (el segundo en que empieza a crecer la primera), paso (0.15 entre barras), d (0.7: lo que tarda cada una),
    max, cara (índice de la barra que lleva cara), animo, tam, unidad } */
export function barras(datos, x, y, w, h, o = {}) {
  const n = datos.length, hueco = w / n, bw = hueco * 0.62, max = o.max || Math.max(...datos.map((d) => d.valor)), t = o.t !== undefined ? o.t : 99;
  let s = el('rect', { x: x - 20, y: y - 3, width: w + 40, height: 12, rx: 6, fill: '#ffffff', opacity: 0.85 });
  datos.forEach((d, i) => {
    const t0 = (o.t0 || 0) + i * (o.paso !== undefined ? o.paso : 0.15), k = suave((t - t0) / (o.d || 0.7)), bh = Math.max(0, h * d.valor / max * k);
    const cx = x + hueco * (i + 0.5), c = d.color || [PAL.cielo, PAL.coral, PAL.ambar, PAL.verde, PAL.violeta, PAL.rosa][i % 6];
    if (bh > 2) s += mancha(P.rrect(cx - bw / 2, y - bh, bw, bh + 4, Math.min(bw * 0.18, bh / 2)), c, { k: bw * 0.16, h: bw * 0.05 });
    if (o.cara === i && bh > bw * 0.5) s += cara(cx, y - Math.min(bh - bw * 0.36, bh * 0.5), bw / 170, { animo: o.animo || 'contenta', base: c });
    const tam = o.tam || Math.min(64, bw * 0.42);
    if (k > 0.05) s += texto(d.texto || (miles(d.valor * (d.texto ? 1 : k), o.dec || 0) + (o.unidad || '')), cx, y - bh - tam * 0.75, { tam, borde: PAL.marino, opacidad: f2(limita(k * 3)) });
    if (d.etiqueta) s += texto(d.etiqueta, cx, y + tam * 0.9, { tam: tam * 0.8, borde: PAL.marino, peso: 800 });
  });
  return s;
}
/** El anillo de porcentaje: un aro grueso que se llena hasta k (0..1) con la cifra en medio. (x, y) el centro, r el radio.
    o: { color, fondo, w (grueso), texto (en medio; si no, el %), tam, sub (una línea pequeña debajo) } */
export function anillo(x, y, r, k, o = {}) {
  const c = o.color || PAL.coral, w = o.w || r * 0.3, kk = limita(k);
  let s = el('circle', { cx: x + 6, cy: y + 10, r, fill: 'none', stroke: '#1b1340', 'stroke-width': w, opacity: 0.14 });
  s += el('circle', { cx: x, cy: y, r, fill: 'none', stroke: o.fondo || '#ffffff', 'stroke-width': w, opacity: o.fondo ? 1 : 0.3 });
  if (kk > 0) {
    s += el('circle', { cx: x, cy: y, r, fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', pathLength: 100, 'stroke-dasharray': `${f2(kk * 100)} 100`, transform: `rotate(-90 ${f2(x)} ${f2(y)})` });
    s += el('circle', { cx: x, cy: y, r: r + w * 0.3, fill: 'none', stroke: tono(c, 0.45), 'stroke-width': w * 0.14, 'stroke-linecap': 'round', pathLength: 100, 'stroke-dasharray': `${f2(kk * 100 * 0.9)} 100`, transform: `rotate(-86 ${f2(x)} ${f2(y)})`, opacity: 0.8 });
  }
  const tam = o.tam || r * 0.62;
  s += texto(o.texto !== undefined ? o.texto : `${Math.round(kk * 100)} %`, x, y - (o.sub ? tam * 0.15 : 0), { tam, borde: PAL.marino });
  if (o.sub) s += texto(o.sub, x, y + tam * 0.62, { tam: tam * 0.38, borde: PAL.marino, peso: 800 });
  return s;
}
/** Una rejilla de n iconos (n de cada total): cols columnas, cada celda de lado paso; dibuja(cx, cy, marcado, i) dibuja
    cada uno. (x, y) el centro de la primera celda. o: { marcados (cuántos van marcados), t, t0, escalon (0.05) } */
export function iconos(n, x, y, cols, paso, dibuja, o = {}) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const p = o.t !== undefined ? salta(o.t, (o.t0 || 0) + i * (o.escalon || 0.05), 0.35) : 1;
    if (p <= 0) continue;
    const cx = x + (i % cols) * paso, cy = y + Math.floor(i / cols) * paso;
    s += en(cx, cy, p, 0, dibuja(0, 0, i < (o.marcados || 0), i));
  }
  return s;
}
