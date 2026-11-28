// luz.js: la luz y el aire del look. Brillos redondos, rayos, la sombra suave en el suelo, el foco detrás de lo
// importante, puntos que flotan, estrellas, el bokeh de fondo y el grano que evita las bandas en los degradados.
import { el, P, f2, uid, lerp } from './formas.js';
import { tono } from './paleta.js';
import { azar } from './tiempo.js';

/** Un brillo redondo y suave: a en el centro, nada en r. */
export function brillo(cx, cy, r, color, a = 0.6) {
  const id = uid('g');
  return el('radialGradient', { id }, el('stop', { offset: 0, 'stop-color': color, 'stop-opacity': a }) + el('stop', { offset: 0.45, 'stop-color': color, 'stop-opacity': a * 0.45 })
    + el('stop', { offset: 1, 'stop-color': color, 'stop-opacity': 0 })) + el('circle', { cx, cy, r, fill: `url(#${id})` });
}
/** Rayos de luz desde (cx, cy): n cuñas suaves de r0 a r1, giradas rot grados (gíralas con t para que se muevan). */
export function rayos(cx, cy, r0, r1, n, color, rot = 0, a = 0.35) {
  const id = uid('g'); let s = '';
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * 2 * Math.PI + rot * Math.PI / 180, w = Math.PI / n * 0.55;
    const p = [[cx + r0 * Math.cos(a0 - w * 0.3), cy + r0 * Math.sin(a0 - w * 0.3)], [cx + r1 * Math.cos(a0 - w), cy + r1 * Math.sin(a0 - w)],
      [cx + r1 * Math.cos(a0 + w), cy + r1 * Math.sin(a0 + w)], [cx + r0 * Math.cos(a0 + w * 0.3), cy + r0 * Math.sin(a0 + w * 0.3)]];
    s += el('path', { d: P.poli(p), fill: `url(#${id})` });
  }
  return el('radialGradient', { id, gradientUnits: 'userSpaceOnUse', cx, cy, r: r1 },
    el('stop', { offset: r0 / r1, 'stop-color': color, 'stop-opacity': a }) + el('stop', { offset: 1, 'stop-color': color, 'stop-opacity': 0 })) + s;
}
/** La sombra suave en el suelo, debajo de algo: una elipse aplastada de radio rx. */
export const sombra = (cx, cy, rx, a = 0.22, color = '#1b0f50') => el('ellipse', { cx, cy, rx, ry: rx * 0.16, fill: color, opacity: a });
/** Un disco grande y liso detrás de lo importante (el foco detrás de un personaje o de una cifra). */
export const foco = (cx, cy, r, color, a = 1) => el('circle', { cx, cy, r, fill: color, opacity: a });

/** n puntos que flotan dentro de [x, y, w, h], dando la vuelta; o: { r: [min, max], color (o lista), vy, vx, a, semilla, parpadeo } */
export function puntos(n, cajaP, t, o = {}) {
  const R = azar(o.semilla || 7), [x0, y0, w, h] = cajaP, r0 = (o.r || [3, 7])[0], r1 = (o.r || [3, 7])[1];
  let s = '';
  for (let i = 0; i < n; i++) {
    const bx = R() * w, by = R() * h, r = lerp(r0, r1, R()), sp = 0.6 + 0.8 * R(), ph = R() * 6.28;
    const x = x0 + ((bx + (o.vx || 0) * sp * t + 14 * Math.sin(t * 0.7 + ph)) % w + w) % w;
    const y = y0 + ((by + (o.vy || 0) * sp * t + 10 * Math.cos(t * 0.9 + ph)) % h + h) % h;
    const a = (o.a !== undefined ? o.a : 0.8) * (o.parpadeo ? 0.55 + 0.45 * Math.sin(t * 3 + ph * 3) : 1);
    s += el('circle', { cx: x, cy: y, r, fill: Array.isArray(o.color) ? o.color[i % o.color.length] : (o.color || '#fff'), opacity: a });
  }
  return s;
}
export const estrellas = (n, cajaP, t, semilla = 3) => puntos(n, cajaP, t, { semilla, r: [1.5, 4.5], color: '#fff', parpadeo: true, a: 0.85 });
/** Círculos grandes, suaves y desenfocados que flotan despacio detrás de todo: profundidad para un fondo liso. */
export function desenfoque(n, cajaP, t, semilla = 5, color = '#ffffff', a = 0.07) {
  const R = azar(semilla), [x0, y0, w, h] = cajaP; let s = '';
  for (let i = 0; i < n; i++) {
    const r = 60 + 160 * R(), ph = R() * 6.28;
    s += el('circle', { cx: x0 + R() * w + 30 * Math.sin(t * 0.25 + ph), cy: y0 + R() * h + 24 * Math.cos(t * 0.2 + ph), r, fill: color, opacity: a * (0.5 + R()) });
  }
  return s;
}
/** Un suelo: una banda de color desde y hacia abajo, con su borde claro arriba, la sombra que baja del horizonte y una
    textura para que la mitad de abajo de la pantalla nunca sea un color plano (una mesa, un suelo de casa, una acera).
    o: { textura: 'tablas' (tarima) | 'veta' (tablero de mesa) | 'baldosas' | 'moqueta' | 'cesped' | 'liso', x0, x1,
    alto, borde, semilla, sombra (0.2: lo oscuro que baja del horizonte), reflejo: x (una mancha de luz en el suelo, bajo
    la cosa principal), fuga: x (el punto hacia el que se juntan las juntas de las baldosas; 540) } */
export function suelo(y, color, o = {}) {
  const x0 = o.x0 !== undefined ? o.x0 : -3000, x1 = o.x1 !== undefined ? o.x1 : 4000;
  let s = el('rect', { x: x0, y, width: x1 - x0, height: o.alto || 6000, fill: color });
  const tx0 = Math.max(x0, -700), tx1 = Math.min(x1, 1800), tex = o.textura || 'liso', R = azar(o.semilla || 13);
  const lin = (d, w, a, c) => el('path', { d, stroke: c || tono(color, -0.16), 'stroke-width': w, 'stroke-linecap': 'round', fill: 'none', opacity: a });
  if (tex === 'tablas' || tex === 'baldosas') {
    // juntas horizontales cada vez más separadas hacia abajo (perspectiva suave)
    let d = '', yy = y, paso = tex === 'tablas' ? 34 : 46, fila = 0;
    const filas = [];
    while (yy < y + 1400) { filas.push(yy); yy += paso; paso *= tex === 'tablas' ? 1.32 : 1.38; }
    filas.forEach((a, i) => { if (i) d += `M${f2(tx0)} ${f2(a)}H${f2(tx1)}`; });
    s += lin(d, 5, 0.55);
    d = '';
    if (tex === 'tablas') for (let i = 0; i < filas.length - 1; i++) {
      const a = filas[i], b = filas[i + 1], largo = 260 + (b - a) * 3; let xx = tx0 + R() * largo;
      while (xx < tx1) { d += `M${f2(xx)} ${f2(a + 4)}V${f2(b - 4)}`; xx += largo * (0.8 + 0.5 * R()); }
      fila++;
    } else {
      const fx = o.fuga !== undefined ? o.fuga : 540;   // las juntas se juntan en (fx, y - 700)
      for (let k = -16; k <= 16; k++) d += `M${f2(fx + k * 150)} ${f2(y)}L${f2(fx + k * 450)} ${f2(y + 1400)}`;
    }
    s += lin(d, 5, 0.45);
    if (tex === 'tablas') { // vetas cortas
      let v = '';
      for (let i = 0; i < 26; i++) { const vx = tx0 + R() * (tx1 - tx0), fi = Math.floor(R() * (filas.length - 1)), vy = lerp(filas[fi], filas[fi + 1], 0.5); v += `M${f2(vx)} ${f2(vy)}q${f2(60)} ${f2(-6)} ${f2(140 + 80 * R())} 0`; }
      s += lin(v, 4, 0.3, tono(color, -0.22));
    }
  } else if (tex === 'veta') {
    let v = '';
    for (let i = 0; i < 9; i++) {
      const yy = y + 30 + Math.pow(i / 8, 1.4) * 520, f = 0.004 + 0.003 * R(), ph = R() * 6, am = 6 + 8 * R(), pts = [];
      for (let x = tx0; x <= tx1; x += 70) pts.push([x, yy + am * Math.sin(x * f + ph)]);
      v += P.curva(pts, false);
    }
    s += lin(v, 5, 0.4, tono(color, -0.2));
    for (let i = 0; i < 3; i++) { const nx = 60 + R() * 960, ny = y + 80 + R() * 380; s += el('ellipse', { cx: nx, cy: ny, rx: 26 + 14 * R(), ry: 10, fill: 'none', stroke: tono(color, -0.24), 'stroke-width': 5, opacity: 0.45 }); }
  } else if (tex === 'moqueta' || tex === 'cesped') {
    let d = '';
    for (let i = 0; i < 160; i++) {
      const k = R(), yy = y + 20 + k * k * 900, xx = tx0 + R() * (tx1 - tx0), l = 8 + 22 * k;
      d += tex === 'cesped' ? `M${f2(xx)} ${f2(yy)}l${f2(-l * 0.3)} ${f2(-l)}M${f2(xx)} ${f2(yy)}l${f2(l * 0.25)} ${f2(-l * 1.1)}` : `M${f2(xx)} ${f2(yy)}h0.1`;
    }
    s += lin(d, tex === 'cesped' ? 5 : 9, tex === 'cesped' ? 0.5 : 0.35, tex === 'cesped' ? tono(color, -0.22) : tono(color, 0.18));
  }
  // la sombra que baja del horizonte (el suelo se va hacia atrás) y la mancha de luz bajo lo importante
  const id = uid('d'), so = o.sombra !== undefined ? o.sombra : 0.2;
  if (so > 0) s += el('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, el('stop', { offset: 0, 'stop-color': '#1b0f50', 'stop-opacity': so }) + el('stop', { offset: 1, 'stop-color': '#1b0f50', 'stop-opacity': 0 }))
    + el('rect', { x: x0, y, width: x1 - x0, height: 260, fill: `url(#${id})` });
  if (o.reflejo !== undefined) s += el('ellipse', { cx: o.reflejo, cy: y + 160, rx: 420, ry: 90, fill: '#ffffff', opacity: 0.12 });
  return s + el('rect', { x: x0, y, width: x1 - x0, height: o.borde || 14, fill: '#ffffff', opacity: 0.22 });
}
/** Un grano de película muy suave, quieto en la pantalla (lo pone main.js encima de todo): evita las bandas. */
export function grano() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'), im = x.createImageData(256, 256), R = azar(99);
  for (let i = 0; i < im.data.length; i += 4) { const v = 128 + (R() - 0.5) * 90; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
  x.putImageData(im, 0, 0);
  return c.toDataURL('image/png');
}
