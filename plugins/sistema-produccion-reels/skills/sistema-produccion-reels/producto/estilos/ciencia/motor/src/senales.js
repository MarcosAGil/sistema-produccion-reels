// senales.js: lo que señala, mide y amplía. La flecha gruesa que se dibuja, la cota, la lupa que entra en lo pequeño,
// las marcas redondas (sí, no, alerta, rayo, corazón, estrella, más, menos, reloj) y las chispas que saltan cuando algo
// aparece. Todas aceptan p (de 0 a 1): lo que llevan salido.
import { el, g, en, f2, uid, limita, lerp, P, tf } from './formas.js';
import { PAL, tono } from './paleta.js';
import { suave } from './tiempo.js';
import { circulo } from './materiales.js';
import { pastilla } from './texto.js';
import { salta } from './tiempo.js';

/** Una flecha gruesa por esos puntos (2: recta; 3 o más: curva), que se dibuja con p de 0 a 1. o: { p, w, color, punta, opacidad } */
export function flecha(pts, o = {}) {
  const p = o.p !== undefined ? o.p : 1;
  if (p <= 0) return '';
  const w = o.w || 26, color = o.color || PAL.amarillo;
  const d = pts.length === 2 ? `M${f2(pts[0][0])} ${f2(pts[0][1])}L${f2(pts[1][0])} ${f2(pts[1][1])}` : P.curva(pts, false);
  const n = pts.length, e = pts[n - 1], q = pts[n - 2], ang = Math.atan2(e[1] - q[1], e[0] - q[0]) * 180 / Math.PI;
  const hs = o.punta || w * 2.1;
  let s = el('path', { d, fill: 'none', stroke: '#1b1340', 'stroke-width': w, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1',
    'stroke-dashoffset': f2(1 - limita(p / 0.85)), opacity: 0.16, transform: 'translate(4 7)' });
  s += el('path', { d, fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1',
    'stroke-dashoffset': f2(1 - limita(p / 0.85)), opacity: o.opacidad });
  if (p > 0.8) s += en(e[0], e[1], suave((p - 0.8) / 0.2), ang, el('path', { d: P.poli([[hs * 0.55, 0], [-hs * 0.5, -hs * 0.62], [-hs * 0.5, hs * 0.62]]), fill: color, 'stroke-linejoin': 'round', stroke: color, 'stroke-width': w * 0.3 }));
  return s;
}
/** Una cota entre dos puntos, con sus topes y una pastilla en medio (lx, ly la apartan del dibujo). o: { p, color, w, fondo, tam, lx, ly } */
export function cota(x1, y1, x2, y2, etiqueta, o = {}) {
  const p = o.p !== undefined ? o.p : 1;
  if (p <= 0) return '';
  const c = o.color || '#fff', mx = lerp(x1, x2, 0.5), my = lerp(y1, y2, 0.5), k = limita(p / 0.7);
  const a = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(a) * 22, ny = Math.cos(a) * 22;
  const ax = lerp(mx, x1, k), ay = lerp(my, y1, k), bx = lerp(mx, x2, k), by = lerp(my, y2, k);
  let s = el('path', { d: `M${f2(ax)} ${f2(ay)}L${f2(bx)} ${f2(by)}M${f2(ax - nx)} ${f2(ay - ny)}L${f2(ax + nx)} ${f2(ay + ny)}M${f2(bx - nx)} ${f2(by - ny)}L${f2(bx + nx)} ${f2(by + ny)}`,
    stroke: c, 'stroke-width': o.w || 8, 'stroke-linecap': 'round', fill: 'none' });
  if (etiqueta) s += pastilla(etiqueta, mx + (o.lx || 0), my + (o.ly || 0), { p: salta(p, 0.55, 0.45), fondo: o.fondo || PAL.morado, tam: o.tam || 40 });
  return s;
}
/** La lupa: una ventana redonda a un mundo ampliado, con un aro, un palo que apunta a `desde` y dentro() dibujado con
    (0, 0) en el centro. o: { p, aro (color), fondo, desde: [x, y], w (ancho del aro) } */
export function lupa(cx, cy, r, dentro, o = {}) {
  const p = o.p !== undefined ? o.p : 1;
  if (p <= 0) return '';
  const id = uid('c'), aro = o.aro || PAL.amarillo, rw = o.w || 14;
  let s = '';
  if (o.desde) {
    const [fx, fy] = o.desde, a = Math.atan2(fy - cy, fx - cx), ex = cx + Math.cos(a) * r, ey = cy + Math.sin(a) * r;
    const k = suave(limita(p));
    s += el('path', { d: `M${f2(ex)} ${f2(ey)}L${f2(lerp(ex, fx, k))} ${f2(lerp(ey, fy, k))}`, stroke: aro, 'stroke-width': rw * 0.6, 'stroke-linecap': 'round' })
      + el('circle', { cx: fx, cy: fy, r: rw * 0.9 * k, fill: aro });
  }
  const dentroS = typeof dentro === 'function' ? dentro() : dentro;
  s += g([el('clipPath', { id }, el('circle', { cx: 0, cy: 0, r })), el('circle', { cx: 0, cy: 0, r: r + rw * 0.5 + 10, fill: '#000', opacity: 0.18, transform: 'translate(8 12)' }),
    g([el('circle', { cx: 0, cy: 0, r, fill: o.fondo || PAL.marino }), dentroS], { 'clip-path': `url(#${id})` }),
    el('circle', { cx: 0, cy: 0, r, fill: 'none', stroke: aro, 'stroke-width': rw }),
    el('path', { d: `M${f2(-r * 0.62)} ${f2(-r * 0.3)}A${f2(r * 0.7)} ${f2(r * 0.7)} 0 0 1 ${f2(-r * 0.25)} ${f2(-r * 0.66)}`, stroke: '#fff', 'stroke-width': rw * 0.55, 'stroke-linecap': 'round', fill: 'none', opacity: 0.45 })],
  { transform: tf(cx, cy, Math.max(0, p)) });
  return s;
}

// los símbolos de las marcas, dibujados en un círculo de radio 100 (blancos, gruesos)
const SIMBOLOS = {
  si: (c) => el('path', { d: 'M-46 4L-14 36L50 -34', stroke: c, 'stroke-width': 26, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' }),
  no: (c) => el('path', { d: 'M-38 -38L38 38M38 -38L-38 38', stroke: c, 'stroke-width': 26, 'stroke-linecap': 'round', fill: 'none' }),
  mas: (c) => el('path', { d: 'M0 -46V46M-46 0H46', stroke: c, 'stroke-width': 26, 'stroke-linecap': 'round', fill: 'none' }),
  menos: (c) => el('path', { d: 'M-46 0H46', stroke: c, 'stroke-width': 26, 'stroke-linecap': 'round', fill: 'none' }),
  alerta: (c) => el('path', { d: 'M0 -50V14', stroke: c, 'stroke-width': 26, 'stroke-linecap': 'round' }) + el('circle', { cx: 0, cy: 48, r: 15, fill: c }),
  pregunta: (c) => el('path', { d: 'M-30 -26C-30 -66 32 -66 32 -28C32 -2 0 2 0 22', stroke: c, 'stroke-width': 24, 'stroke-linecap': 'round', fill: 'none' }) + el('circle', { cx: 0, cy: 54, r: 14, fill: c }),
  rayo: (c) => el('path', { d: P.poli([[12, -64], [-40, 8], [-2, 8], [-14, 64], [40, -10], [2, -10]]), fill: c, stroke: c, 'stroke-width': 6, 'stroke-linejoin': 'round' }),
  corazon: (c) => el('path', { d: P.corazon(0, 4, 50), fill: c }),
  estrella: (c) => el('path', { d: P.estrella(0, 4, 62), fill: c, stroke: c, 'stroke-width': 8, 'stroke-linejoin': 'round' }),
  reloj: (c) => el('circle', { cx: 0, cy: 0, r: 54, fill: 'none', stroke: c, 'stroke-width': 16 }) + el('path', { d: 'M0 -30V0L22 16', stroke: c, 'stroke-width': 14, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' }),
  euro: (c) => el('path', { d: 'M38 -40C10 -64 -40 -50 -40 0C-40 50 10 64 38 40M-60 -14H18M-60 14H18', stroke: c, 'stroke-width': 18, 'stroke-linecap': 'round', fill: 'none' }),
};
const COLOR_MARCA = { si: PAL.verde, no: PAL.rojo, mas: PAL.azul, menos: PAL.coral, alerta: PAL.naranja, pregunta: PAL.morado, rayo: PAL.ambar, corazon: PAL.rosa, estrella: PAL.ambar, reloj: PAL.turquesa, euro: PAL.verde };
/** Una marca redonda con su símbolo: tipo si | no | mas | menos | alerta | pregunta | rayo | corazon | estrella | reloj | euro.
    r: el radio. o: { p, color (del círculo), tinta (del símbolo), suelto: true (el símbolo solo, sin círculo, del color) } */
export function marca(tipo, x, y, r, o = {}) {
  const p = o.p !== undefined ? o.p : 1;
  if (p <= 0) return '';
  const c = o.color || COLOR_MARCA[tipo] || PAL.morado, sim = SIMBOLOS[tipo] || SIMBOLOS.alerta;
  if (o.suelto) return en(x, y, Math.max(0, p) * r / 100, o.rot || 0, g(sim(tono(c, -0.35)), { transform: 'translate(4 7)', opacity: 0.25 }) + sim(c));
  return en(x, y, Math.max(0, p), o.rot || 0, el('circle', { cx: 5, cy: 8, r, fill: '#1b1340', opacity: 0.18 }) + circulo(0, 0, r, c)
    + en(0, 0, r / 100, 0, sim(o.tinta || '#ffffff')));
}
/** Chispas: n rayitas que salen de (x, y) cuando algo aparece o choca; k de 0 a 1 (avance desde el golpe). o: { r (hasta
    dónde llegan), color, n, w } */
export function chispas(x, y, k, o = {}) {
  if (k <= 0 || k >= 1) return '';
  const n = o.n || 8, r = o.r || 120, c = o.color || PAL.amarillo, w = (o.w || 12) * (1 - k);
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI + 0.3, r0 = r * (0.35 + 0.55 * k), r1 = r * (0.55 + 0.6 * suave(k));
    d += `M${f2(x + Math.cos(a) * r0)} ${f2(y + Math.sin(a) * r0)}L${f2(x + Math.cos(a) * r1)} ${f2(y + Math.sin(a) * r1)}`;
  }
  return el('path', { d, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', fill: 'none' });
}

/** El fantasma: el contorno discontinuo de una forma (su tamaño o su sitio de antes), para que se vea cuánto ha crecido,
    encogido o se ha movido. d: el camino (el mismo con el que se dibujó la cosa antes de cambiar). o: { p (0..1: lo que
    se ve), color ('#fff'), w (8), raya (22), t (las rayas corren despacio), transform } */
export function fantasma(d, o = {}) {
  const p = o.p !== undefined ? o.p : 1;
  if (p <= 0) return '';
  const raya = o.raya || 22;
  return el('path', { d, fill: o.relleno || 'none', 'fill-opacity': 0.08, stroke: o.color || '#ffffff', 'stroke-width': o.w || 8, 'stroke-dasharray': `${raya} ${raya * 0.8}`,
    'stroke-dashoffset': f2(-(o.t || 0) * 30), 'stroke-linecap': 'round', opacity: f2(0.75 * limita(p)), transform: o.transform });
}
