// decorado.js: lo que hace que un sitio sea un sitio sin robarle la pantalla a la cosa principal. La pared de dentro
// (rayas o ladrillo encima del degradado del fondo, con su zócalo), la ventana con el cielo de fuera, el cuadro colgado y
// el líquido con olas (agua, leche, aceite, café: el color lo dice) con su capa de delante para lo que está hundido.
// Todo es suave y va DETRÁS (o, el líquido de delante, encima de lo hundido): no lleva cara ni rótulo.
import { el, g, en, f2, uid, lerp, P } from './formas.js';
import { PAL, tono } from './paleta.js';
import { mancha, caja, vidrio } from './materiales.js';
import { brillo } from './luz.js';
import { azar } from './tiempo.js';

/** La pared de un sitio de dentro, desde arriba hasta y (donde empieza el suelo). No tapa el degradado del fondo: le
    pone encima una textura clara y abajo el zócalo. o: { textura: 'rayas' | 'ladrillo' | 'cuadros' | 'liso', zocalo
    (color; false sin zócalo), a (0.09: lo que se nota la textura), x0, x1 } */
export function pared(y, o = {}) {
  const x0 = o.x0 !== undefined ? o.x0 : -700, x1 = o.x1 !== undefined ? o.x1 : 1800, a = o.a !== undefined ? o.a : 0.09, tex = o.textura || 'rayas';
  let s = '', d = '';
  if (tex === 'rayas') { for (let x = x0; x < x1; x += 120) d += P.rrect(x, -2000, 46, y + 2000, 0); s += el('path', { d, fill: '#ffffff', opacity: a }); }
  else if (tex === 'ladrillo') {
    for (let fila = 0, yy = y - 70; yy > -600; yy -= 70, fila++) for (let x = x0 + (fila % 2) * 75; x < x1; x += 150) d += P.rrect(x + 6, yy + 6, 138, 58, 10);
    s += el('path', { d, fill: '#ffffff', opacity: a });
  } else if (tex === 'cuadros') {
    for (let x = x0; x < x1; x += 160) d += P.rrect(x, -2000, 20, y + 2000, 0);
    for (let yy = y - 160; yy > -800; yy -= 160) d += P.rrect(x0, yy, x1 - x0, 20, 0);
    s += el('path', { d, fill: '#ffffff', opacity: a });
  }
  if (o.zocalo !== false) {
    const zc = o.zocalo || '#ffffff';
    s += el('rect', { x: x0, y: y - 46, width: x1 - x0, height: 46, fill: zc, opacity: o.zocalo ? 1 : 0.35 })
      + el('rect', { x: x0, y: y - 46, width: x1 - x0, height: 8, fill: '#ffffff', opacity: 0.35 });
  }
  return s;
}

/** Una ventana en la pared con el cielo de fuera: esquina (x, y), w × h. o: { cielo: [arriba, abajo], marco (color),
    nube (true), sol (false), cortina (color o false), t (la nube se mueve), luz (0.25: el rectángulo de luz que entra) } */
export function ventanal(x, y, w, h, o = {}) {
  const marco = o.marco || '#ffffff', id = uid('c'), [ca, cb] = o.cielo || ['#55b8ff', '#c4ecff'], gid = uid('d'), t = o.t || 0;
  let s = el('linearGradient', { id: gid, x1: 0, y1: 0, x2: 0, y2: 1 }, el('stop', { offset: 0, 'stop-color': ca }) + el('stop', { offset: 1, 'stop-color': cb }));
  if (o.luz !== 0) s += el('path', { d: P.poli([[x, y + h], [x + w, y + h], [x + w * 1.5, y + h * 2.1], [x + w * 0.3, y + h * 2.1]]), fill: '#ffffff', opacity: o.luz || 0.12 });
  s += el('rect', { x: x + 10, y: y + 16, width: w, height: h, rx: 18, fill: '#1b1340', opacity: 0.16 });
  s += el('clipPath', { id }, el('path', { d: P.rrect(x, y, w, h, 16) }));
  const fuera = [el('rect', { x, y, width: w, height: h, fill: `url(#${gid})` })];
  if (o.sol) fuera.push(el('circle', { cx: x + w * 0.72, cy: y + h * 0.3, r: w * 0.12, fill: PAL.amarillo }));
  if (o.nube !== false) {
    const nx = x + ((w * 0.3 + t * 18) % (w * 1.4)) - w * 0.2, ny = y + h * 0.35;
    fuera.push(el('path', { d: P.circulo(nx, ny, w * 0.09) + P.circulo(nx + w * 0.12, ny - w * 0.04, w * 0.11) + P.circulo(nx + w * 0.24, ny, w * 0.08) + P.rrect(nx - w * 0.06, ny, w * 0.36, w * 0.08, w * 0.04), fill: '#ffffff', opacity: 0.9 }));
  }
  fuera.push(el('path', { d: P.poli([[x + w * 0.15, y], [x + w * 0.4, y], [x, y + h * 0.55], [x, y + h * 0.2]]), fill: '#ffffff', opacity: 0.18 }));
  s += g(fuera, { 'clip-path': `url(#${id})` });
  s += el('path', { d: P.rrect(x, y, w, h, 16), fill: 'none', stroke: marco, 'stroke-width': 20 });
  s += el('path', { d: `M${f2(x + w / 2)} ${f2(y)}V${f2(y + h)}M${f2(x)} ${f2(y + h * 0.45)}H${f2(x + w)}`, stroke: marco, 'stroke-width': 14 });
  s += caja(x - 24, y + h - 4, w + 48, 30, 10, marco, { k: 6, h: 2 });
  if (o.cortina) for (const sx of [0, 1]) {
    const cx = sx ? x + w + 10 : x - 70;
    s += mancha(P.curva([[cx, y - 30], [cx + 60, y - 30], [cx + 70, y + h * 0.5], [cx + 50, y + h + 40], [cx - 6, y + h + 40], [cx + 6, y + h * 0.5]]), o.cortina, { k: 16, h: 5 });
  }
  return s;
}

/** Un cuadro colgado en la pared: esquina (x, y), w × h, con un paisaje sencillo dentro (o lo que dibuje dentro(w, h)).
    o: { marco (color), fondo, dentro, rot } */
export function cuadroPared(x, y, w, h, o = {}) {
  const marco = o.marco || PAL.madera, id = uid('c'), bw = Math.max(14, w * 0.08);
  let s = el('rect', { x: 8, y: 12, width: w, height: h, rx: 8, fill: '#1b1340', opacity: 0.16 }) + caja(0, 0, w, h, 8, marco, { k: bw * 0.5, h: bw * 0.2 });
  const iw = w - 2 * bw, ih = h - 2 * bw;
  const dentro = o.dentro ? o.dentro(iw, ih) : [el('rect', { x: 0, y: 0, width: iw, height: ih, fill: o.fondo || '#bfe6ff' }),
    el('circle', { cx: iw * 0.72, cy: ih * 0.3, r: iw * 0.11, fill: PAL.amarillo }),
    el('path', { d: P.poli([[-10, ih], [iw * 0.35, ih * 0.38], [iw * 0.7, ih], [iw * 0.55, ih], [iw * 0.75, ih * 0.6], [iw + 10, ih]]), fill: PAL.verde })];
  s += el('clipPath', { id }, el('rect', { x: 0, y: 0, width: iw, height: ih }));
  s += g(dentro, { transform: `translate(${f2(bw)} ${f2(bw)})`, 'clip-path': `url(#${id})` });
  return en(x, y, 1, o.rot || 0, s);
}

/** La superficie de un líquido con olas en la altura y (de x0 a x1), que se mueve con t: agua, leche, café, aceite.
    Se dibuja dos veces: detrás de lo que flota (líquido(...)) y, encima, la capa de delante translúcida que tapa lo
    hundido (líquido(..., { delante: true })). o: { color (PAL.cielo), x0 (-400), x1 (1480), fondo (y de abajo: 3000 más),
    amp (12: la altura de las olas), a (opacidad), delante, brillos (true: rayas de luz y burbujas dentro), semilla } */
export function liquido(y, t, o = {}) {
  const x0 = o.x0 !== undefined ? o.x0 : -400, x1 = o.x1 !== undefined ? o.x1 : 1480, fondo = o.fondo !== undefined ? o.fondo : y + 3000;
  const c = o.color || PAL.cielo, amp = o.amp !== undefined ? o.amp : 12, del = !!o.delante, tt = t + (del ? 0.3 : 0), pts = [];
  const paso = Math.max(10, Math.min(40, (x1 - x0) / 24));
  for (let x = x0; x <= x1 + 0.1; x += paso) pts.push([x, y + amp * Math.sin(x * 0.012 + tt * 2.4) + amp * 0.5 * Math.sin(x * 0.03 - tt * 3.1)]);
  const borde = 'M' + pts.map((p) => f2(p[0]) + ' ' + f2(p[1])).join('L');
  const d = borde + `L${f2(x1)} ${f2(fondo)}L${f2(x0)} ${f2(fondo)}Z`;
  if (del) return el('path', { d, fill: tono(c, 0.1), opacity: o.a !== undefined ? o.a : 0.5 })
    + el('path', { d: borde, stroke: '#ffffff', 'stroke-width': 10, fill: 'none', opacity: 0.6, 'stroke-linecap': 'round' });
  const gid = uid('d');
  let s = el('linearGradient', { id: gid, x1: 0, y1: 0, x2: 0, y2: 1 }, el('stop', { offset: 0, 'stop-color': c }) + el('stop', { offset: 1, 'stop-color': tono(c, -0.35) }));
  s += el('path', { d, fill: `url(#${gid})`, opacity: o.a !== undefined ? o.a : 1 });
  if (o.brillos !== false) {
    const id = uid('c'), R = azar(o.semilla || 17); let b = '';
    for (let i = 0; i < 4; i++) { const bx = lerp(x0, x1, 0.12 + 0.24 * i) + 30 * Math.sin(t * 0.6 + i); b += el('path', { d: P.poli([[bx - 30, y], [bx + 40, y], [bx + 160, y + 900], [bx + 40, y + 900]]), fill: '#ffffff', opacity: 0.07 }); }
    for (let i = 0; i < 12; i++) {
      const bx = lerp(x0, x1, R()), sp = 40 + 60 * R(), alto = Math.min(900, fondo - y), by = y + 40 + ((alto - 60) * R() - sp * t % (alto - 60) + (alto - 60)) % (alto - 60), r = 5 + 9 * R();
      b += el('circle', { cx: bx + 8 * Math.sin(t * 2 + i), cy: by, r, fill: 'none', stroke: '#ffffff', 'stroke-width': 4, opacity: 0.45 });
    }
    s += el('clipPath', { id }, el('path', { d })) + g(b, { 'clip-path': `url(#${id})` });
  }
  return s + el('path', { d: borde, stroke: tono(c, 0.45), 'stroke-width': 12, fill: 'none', 'stroke-linecap': 'round' });
}
