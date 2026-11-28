// agua.js: las piezas del tema del agua (el vaso, la jarra, el chorro, la molécula de agua, la columna de moléculas y el
// mar). NO son del kit: son de un tema, y viven en el ejemplo. Un vídeo que las necesite copia este archivo a su
// video/escena/src/ y lo importa al lado del kit:
//   import * as F from './piezas.js';
//   import * as A from './agua.js';
// Están hechas solo con piezas del kit (F.mancha, F.vidrio, F.sombra, F.cara...): son un buen modelo de cómo se
// dibuja un objeto nuevo con el look.
import { el, g, en, f2, uid, limita, lerp, P, PAL, tono, azar, sombra, cara } from './piezas.js';

export const AGUA = { agua: '#33c4ff', honda: '#1677e8', oxigeno: '#ff4d5e', interior: '#1d4fb0' };

/** El mar desde el horizonte (y) hasta abajo: franjas de olas que se mueven y brillos. o: { t, colores, olas (n), espuma } */
export function mar(y, o = {}) {
  const t = o.t || 0, cols = o.colores || ['#7fd8ff', '#3db4f2', '#1e8fe0', '#1670cf', '#1257b5'], n = cols.length;
  let s = el('rect', { x: -1100, y, width: 3300, height: 4000, fill: cols[0] });
  for (let i = 0; i < n; i++) {
    const yy = y + 18 + i * i * 34 + i * 30, amp = 6 + i * 5, lw = 150 + i * 90, ph = t * (0.8 + i * 0.35) + i * 1.7;
    let d = `M-1100 ${f2(yy)}`;
    for (let x = -1100; x <= 2200; x += 30) d += `L${x} ${f2(yy + amp * Math.sin((x / lw) * 2 * Math.PI + ph))}`;
    d += `L2200 ${yy + 4000}L-1100 ${yy + 4000}Z`;
    s += el('path', { d, fill: cols[i] });
    if (o.espuma !== false && i > 0) {
      let e = `M-1100 ${f2(yy)}`;
      for (let x = -1100; x <= 2200; x += 30) e += `L${x} ${f2(yy + amp * Math.sin((x / lw) * 2 * Math.PI + ph))}`;
      s += el('path', { d: e, stroke: '#e8fbff', 'stroke-width': 3 + i * 1.6, fill: 'none', opacity: 0.55, 'stroke-dasharray': `${40 + i * 30} ${60 + i * 40}`, 'stroke-dashoffset': f2(-t * 40 * (1 + i)) });
    }
  }
  const R = azar(o.semilla || 13);
  for (let i = 0; i < 26; i++) {
    const x = -300 + R() * 1700, yy = y + 20 + R() * 500, ph = R() * 6.28, a = 0.5 + 0.5 * Math.sin(t * 3 + ph);
    s += el('path', { d: `M${f2(x - 14)} ${f2(yy)}H${f2(x + 14)}`, stroke: '#ffffff', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: f2(0.6 * a) });
  }
  return s;
}
/** Un vaso de vidrio de los de toda la vida, de pie con la base en (x, y) y alto h: paredes que se abren un poco hacia
    arriba, culo grueso de vidrio, borde redondo y reflejos. o: { nivel (0..1, el agua), agua (color), t, cara, animo,
    mira, ondas (0..1: el agua se mueve), burbujas, opacidad } */
export function vaso(x, y, h, o = {}) {
  const t = o.t || 0, w0 = h * 0.54, w1 = h * 0.68, base = h * 0.1, nivel = limita(o.nivel !== undefined ? o.nivel : 0.8);
  const A = (k) => lerp(w0, w1, k) / 2;                 // el medio ancho a la altura k (0 abajo, 1 arriba)
  const yk = (k) => y - h * k;
  const ag = o.agua || '#5cc8ff', id = uid('v'), idc = uid('c');
  const cuerpo = P.poli([[x - w1 / 2, y - h], [x + w1 / 2, y - h], [x + w0 / 2, y - 10], [x + w0 / 2 - 10, y], [x - w0 / 2 + 10, y], [x - w0 / 2, y - 10]]);
  let s = sombra(x, y + 6, w0 * 0.8, 0.25);
  // el vidrio, apenas teñido
  s += el('path', { d: cuerpo, fill: '#ffffff', opacity: 0.16 });
  // el agua: desde el culo de vidrio hasta su nivel, con la superficie que se mueve
  if (nivel > 0) {
    const kb = base / h, kn = kb + (1 - kb - 0.04) * nivel, ond = (o.ondas || 0) * 10;
    const yn = yk(kn), an = A(kn) - 7;
    let sup = '';
    for (let i = 0; i <= 16; i++) { const u = i / 16, xx = x - an + 2 * an * u; sup += `${i ? 'L' : 'M'}${f2(xx)} ${f2(yn + ond * Math.sin(u * 9 + t * 7) * Math.sin(u * Math.PI))}`; }
    const agua = sup + `L${f2(x + A(kb) - 7)} ${f2(yk(kb))}L${f2(x - A(kb) + 7)} ${f2(yk(kb))}Z`;
    s += el('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, el('stop', { offset: 0, 'stop-color': tono(ag, 0.25) }) + el('stop', { offset: 1, 'stop-color': tono(ag, -0.22) }));
    s += el('path', { d: agua, fill: `url(#${id})`, opacity: 0.92 });
    // la superficie, vista un poco desde arriba
    s += el('ellipse', { cx: x, cy: yn, rx: an, ry: an * 0.16, fill: tono(ag, 0.45), opacity: 0.95 });
    s += el('ellipse', { cx: x - an * 0.2, cy: yn - an * 0.02, rx: an * 0.55, ry: an * 0.06, fill: '#ffffff', opacity: 0.5 });
    // burbujas pequeñas que suben
    if (o.burbujas !== false) {
      const R = azar(o.semilla || 21);
      s += el('clipPath', { id: idc }, el('path', { d: agua }));
      let b = '';
      for (let i = 0; i < 9; i++) {
        const bx = x - an * 0.8 + R() * an * 1.6, sp = 60 + 80 * R(), alto = yk(kb) - yn, by = yk(kb) - ((R() * alto + sp * t) % alto);
        b += el('circle', { cx: bx + 4 * Math.sin(t * 3 + i), cy: by, r: 3 + 5 * R(), fill: 'none', stroke: '#ffffff', 'stroke-width': 3, opacity: 0.55 });
      }
      s += g(b, { 'clip-path': `url(#${idc})` });
    }
  }
  // el culo grueso de vidrio
  s += el('path', { d: P.poli([[x - A(0) + 3, y - 12], [x + A(0) - 3, y - 12], [x + A(base / h) - 4, y - base], [x - A(base / h) + 4, y - base]]), fill: '#e9fbff', opacity: 0.55 });
  s += el('ellipse', { cx: x, cy: y - base, rx: A(base / h) - 4, ry: (A(base / h) - 4) * 0.14, fill: '#ffffff', opacity: 0.5 });
  // las paredes y el borde
  s += el('path', { d: cuerpo, fill: 'none', stroke: '#ffffff', 'stroke-width': 10, 'stroke-linejoin': 'round', opacity: 0.9 });
  s += el('path', { d: `M${f2(x - A(0.9) + 26)} ${f2(yk(0.9))}L${f2(x - A(0.18) + 22)} ${f2(yk(0.18))}`, stroke: '#ffffff', 'stroke-width': 16, 'stroke-linecap': 'round', opacity: 0.55 });
  s += el('path', { d: `M${f2(x + A(0.85) - 24)} ${f2(yk(0.85))}L${f2(x + A(0.6) - 22)} ${f2(yk(0.6))}`, stroke: '#ffffff', 'stroke-width': 8, 'stroke-linecap': 'round', opacity: 0.4 });
  s += el('ellipse', { cx: x, cy: y - h, rx: w1 / 2, ry: w1 * 0.075, fill: 'none', stroke: '#ffffff', 'stroke-width': 9, opacity: 0.95 });
  if (o.cara) s += cara(x, yk(Math.min(0.45, 0.2 + nivel * 0.35)), h / 520, { animo: o.animo || 'contenta', mira: o.mira, parpadeo: o.parpadeo, base: ag });
  return o.opacidad !== undefined && o.opacidad < 1 ? g(s, { opacity: o.opacidad }) : s;
}
/** Una molécula de agua: el oxígeno rojo y sus dos hidrógenos blancos a 104,5°. (x, y) el oxígeno; s escala (1: el
    oxígeno de 22 de radio); ang en radianes; o: { cara, animo, oxigeno, hidrogeno } */
export function molecula(x, y, s = 1, ang = 0, o = {}) {
  const ro = 22 * s, rh = 14 * s, d = 25 * s, med = 52.25 * Math.PI / 180;
  const co = o.oxigeno || AGUA.oxigeno, ch = o.hidrogeno || '#f4f7ff';
  let out = '';
  for (const sg of [-1, 1]) {
    const a = ang + Math.PI / 2 + sg * med, hx = x + Math.cos(a) * d, hy = y + Math.sin(a) * d;
    out += el('circle', { cx: hx, cy: hy, r: rh, fill: tono(ch, -0.12) }) + el('circle', { cx: hx - rh * 0.12, cy: hy - rh * 0.14, r: rh * 0.82, fill: ch })
      + el('circle', { cx: hx - rh * 0.35, cy: hy - rh * 0.38, r: rh * 0.25, fill: '#fff', opacity: 0.9 });
  }
  out += el('circle', { cx: x, cy: y, r: ro, fill: tono(co, -0.2) }) + el('circle', { cx: x - ro * 0.1, cy: y - ro * 0.12, r: ro * 0.84, fill: co })
    + el('circle', { cx: x - ro * 0.38, cy: y - ro * 0.4, r: ro * 0.24, fill: '#fff', opacity: 0.7 });
  if (o.cara) out += cara(x, y - ro * 0.05, ro / 60, { animo: o.animo || 'contenta', mira: o.mira, base: co, mofletes: false });
  return out;
}
/** Muchas moléculas de agua moviéndose dentro de [x, y, w, h] (baratas: cientos por fotograma). */
export function moleculas(n, cajaP, t, o = {}) {
  const R = azar(o.semilla || 17), [x0, y0, w, h] = cajaP; let out = '';
  for (let i = 0; i < n; i++) {
    const bx = R() * w, by = R() * h, ph = R() * 6.28, sp = 14 + 26 * R(), s = (o.s || 1) * (0.8 + 0.4 * R());
    const x = x0 + ((bx + sp * Math.sin(t * 1.7 + ph) * 1.2) % w + w) % w, y = y0 + ((by + sp * Math.cos(t * 1.3 + ph)) % h + h) % h;
    out += molecula(x, y, s, t * (1 + R()) + ph);
  }
  return o.opacidad !== undefined ? g(out, { opacity: o.opacidad }) : out;
}

/** Una columna llena de moléculas de agua (un dibujo que se repite: barato a cualquier alto) que sube despacio: lo
    que no cabe en la pantalla. Base en (x, base), ancho y alto; arriba, redonda. */
export function columna(x, base, ancho, alto, t) {
  const id = uid('p'), idc = uid('c'), tile = 150;
  let m = '';
  [[38, 40, 0.3], [112, 70, 2.1], [70, 118, 4.0], [20, 128, 1.2], [128, 140, 5.2]].forEach(([mx, my, a]) => { m += molecula(mx, my, 0.95, a); });
  const top = base - alto;
  return el('pattern', { id, width: tile, height: tile, patternUnits: 'userSpaceOnUse', patternTransform: `translate(${f2(x - ancho / 2)} ${f2((-t * 60) % tile)})` }, m)
    + el('clipPath', { id: idc }, el('path', { d: P.rrect(x - ancho / 2, top, ancho, alto + 40, ancho / 2) }))
    + el('rect', { x: x - ancho / 2, y: top, width: ancho, height: alto + 40, fill: '#1d4fb0', opacity: 0.55, 'clip-path': `url(#${idc})` })
    + el('rect', { x: x - ancho / 2, y: top, width: ancho, height: alto + 40, fill: `url(#${id})`, 'clip-path': `url(#${idc})` });
}

/** Una jarra de agua de vidrio, de las de mesa: cuerpo recto un poco más ancho abajo, pico a la izquierda y asa gruesa a
    la derecha. (x, y) el centro de la base; h el alto; o: { inclina (grados; negativo, vuelca hacia el pico), nivel
    (0..1, el agua dentro, que se queda horizontal aunque se incline), agua, t } */
export function jarra(x, y, h, o = {}) {
  const w = h * 0.62, inc = o.inclina || 0, ag = o.agua || '#5cc8ff', id = uid('c');
  const cuerpo = `M${f2(-w / 2 + 14)} 0Q${f2(-w / 2)} 0 ${f2(-w / 2)} -14L${f2(-w / 2 + w * 0.05)} ${f2(-h * 0.84)}Q${f2(-w / 2 + w * 0.02)} ${f2(-h * 0.93)} ${f2(-w / 2 - w * 0.14)} ${f2(-h * 1.0)}`
    + `L${f2(w / 2 - w * 0.02)} ${f2(-h * 0.99)}L${f2(w / 2)} -14Q${f2(w / 2)} 0 ${f2(w / 2 - 14)} 0Z`;
  let s = '';
  // el agua: una superficie horizontal en el mundo (girada al revés que la jarra), recortada por el cuerpo
  if ((o.nivel || 0) > 0) {
    const yl = -h * 0.06 - h * 0.86 * limita(o.nivel);
    s += el('clipPath', { id }, el('path', { d: cuerpo }));
    s += g(g(el('rect', { x: -h * 3, y: 0, width: h * 6, height: h * 4, fill: ag, opacity: 0.85 }) + el('rect', { x: -h * 3, y: 0, width: h * 6, height: 10, fill: tono(ag, 0.5) }),
      { transform: `translate(${f2(-w * 0.2)} ${f2(yl)}) rotate(${f2(-inc)})` }), { 'clip-path': `url(#${id})` });
  }
  s += el('path', { d: cuerpo, fill: '#ffffff', opacity: 0.14 });
  s += el('path', { d: `M${f2(w / 2 - 6)} ${f2(-h * 0.8)}C${f2(w / 2 + w * 0.42)} ${f2(-h * 0.84)} ${f2(w / 2 + w * 0.4)} ${f2(-h * 0.26)} ${f2(w / 2 - 6)} ${f2(-h * 0.24)}`,
    stroke: '#ffffff', 'stroke-width': w * 0.11, fill: 'none', 'stroke-linecap': 'round', opacity: 0.85 });
  s += el('path', { d: cuerpo, fill: 'none', stroke: '#ffffff', 'stroke-width': 10, 'stroke-linejoin': 'round', opacity: 0.95 });
  s += el('path', { d: `M${f2(-w / 2 + 26)} ${f2(-h * 0.78)}L${f2(-w / 2 + 22)} ${f2(-h * 0.14)}`, stroke: '#ffffff', 'stroke-width': 14, 'stroke-linecap': 'round', opacity: 0.5 });
  s += el('ellipse', { cx: 0, cy: -12, rx: w / 2 - 12, ry: 10, fill: '#ffffff', opacity: 0.35 });
  return en(x, y, 1, inc, s);
}
/** Dónde está el pico de la jarra(x, y, h, { inclina }) en el mundo: de ahí sale el chorro. */
export function picoJarra(x, y, h, inclina = 0) {
  const w = h * 0.62, px = -w / 2 - w * 0.14, py = -h, a = inclina * Math.PI / 180;
  return [x + px * Math.cos(a) - py * Math.sin(a), y + px * Math.sin(a) + py * Math.cos(a)];
}
/** Un chorro de agua de (x0, y0) a (x1, y1), cayendo en curva; ancho w; t mueve sus brillos. */
export function chorro(x0, y0, x1, y1, w = 30, t = 0, o = {}) {
  const ag = o.agua || '#5cc8ff', mx = lerp(x0, x1, 0.25), my = Math.min(y0, y1) - 30;
  const d = `M${f2(x0)} ${f2(y0)}Q${f2(mx)} ${f2(my)} ${f2(x1)} ${f2(y1)}`;
  return el('path', { d, stroke: tono(ag, -0.15), 'stroke-width': w, fill: 'none', 'stroke-linecap': 'round' })
    + el('path', { d, stroke: ag, 'stroke-width': w * 0.7, fill: 'none', 'stroke-linecap': 'round' })
    + el('path', { d, stroke: '#e8fbff', 'stroke-width': w * 0.22, fill: 'none', 'stroke-linecap': 'round', 'stroke-dasharray': '50 40', 'stroke-dashoffset': f2(-t * 900), opacity: 0.85 });
}

