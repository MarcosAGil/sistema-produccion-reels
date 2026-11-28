// paisaje.js: el mundo de fuera, de formas blandas. Nube, sol, gota, colinas con árboles de piruleta y la casa. Todo
// puede llevar cara. Son modelos de cómo se construye algo con formas.js y el relleno de materiales.js.
import { el, en, f2, P } from './formas.js';
import { PAL, tono, mezcla } from './paleta.js';
import { mancha, circulo, caja } from './materiales.js';
import { brillo, sombra } from './luz.js';
import { azar } from './tiempo.js';
import { cara } from './caras.js';

/** Una nube esponjosa centrada en (x, y); s = escala (1 mide unos 420 de ancho). o: { color, cara, animo, mira, t, semilla, oscuro, brillo } */
export function nube(x, y, s = 1, o = {}) {
  const t = o.t || 0, R = azar(o.semilla || 11), base = o.color || PAL.nube;
  const bolas = o.bolas || [[-140, 30, 82], [-70, -30, 108], [35, -62, 122], [140, -5, 96], [195, 45, 64], [-205, 52, 56], [10, 40, 110]];
  let d = '';
  for (const [px, py, pr] of bolas) {
    const ph = R() * 6.28;
    d += P.circulo(px + 3 * Math.sin(t * 0.8 + ph), py + 3 * Math.cos(t * 0.6 + ph), pr * (1 + 0.025 * Math.sin(t * 1.1 + ph)));
  }
  d += P.rrect(-235, 20, 470, 92, 46);
  const cuerpo = mancha(d, base, { k: 34, h: 12, luz: -110, oscuro: o.oscuro || mezcla(base, PAL.violeta, 0.42), claro: '#ffffff' });
  let s2 = (o.brillo !== false ? brillo(0, 10, 330, '#ffffff', 0.18) : '') + cuerpo;
  if (o.cara) s2 += cara(10, 10, 1.15, { animo: o.animo || 'contenta', mira: o.mira, parpadeo: o.parpadeo, base });
  return en(x, y, s, o.rot || 0, s2);
}
/** Una gota (punta arriba) de cualquier líquido: la parte redonda en (x, y) con radio r. o: { color, cara, animo, mira } */
export function gota(x, y, r, o = {}) {
  const c = o.color || PAL.cielo;
  let s = mancha(P.gota(x, y, r), c, { k: r * 0.28, h: r * 0.1, oscuro: tono(c, -0.25), claro: tono(c, 0.6) });
  s += el('ellipse', { cx: x - r * 0.42, cy: y - r * 0.38, rx: r * 0.14, ry: r * 0.24, fill: '#fff', opacity: 0.75, transform: `rotate(25 ${f2(x - r * 0.42)} ${f2(y - r * 0.38)})` });
  if (o.cara) s += cara(x, y + r * 0.05, r / 75, { animo: o.animo || 'contenta', mira: o.mira, parpadeo: o.parpadeo, base: c });
  return s;
}
/** El sol con sus rayos y su brillo. o: { cara, animo, t, rayos (true) } */
export function sol(x, y, r, o = {}) {
  const t = o.t || 0;
  let s = brillo(x, y, r * 3.2, '#fff4a8', 0.55);
  if (o.rayos !== false) for (let i = 0; i < 12; i++) {
    const a = i * 30 + t * 8, ca = Math.cos(a * Math.PI / 180), sa = Math.sin(a * Math.PI / 180), l = r * (i % 2 ? 0.32 : 0.45);
    s += el('path', { d: `M${f2(x + ca * r * 1.3)} ${f2(y + sa * r * 1.3)}L${f2(x + ca * (r * 1.3 + l))} ${f2(y + sa * (r * 1.3 + l))}`, stroke: PAL.amarillo, 'stroke-width': r * 0.13, 'stroke-linecap': 'round' });
  }
  s += circulo(x, y, r, PAL.amarillo, { oscuro: PAL.ambar, claro: '#fff6b8' });
  if (o.cara) s += cara(x, y + r * 0.08, r / 95, { animo: o.animo || 'contenta', mira: o.mira, base: PAL.amarillo });
  return s;
}
/** Colinas de lejos a cerca desde la altura y, de lado a lado. o: { colores, semilla, arboles, paso } */
export function colinas(y, o = {}) {
  const cols = o.colores || ['#7fd6a0', '#3dbb78', '#1f9a62'], R = azar(o.semilla || 5);
  let s = '';
  cols.forEach((c, li) => {
    const yy = y + li * (o.paso || 70), pts = [];
    for (let x = -1100; x <= 2200; x += 220) pts.push([x, yy - 40 * R() - (li === 0 ? 30 : 0) + 25 * Math.sin(x * 0.004 + li)]);
    const d = P.curva(pts, false) + `L2200 ${yy + 3000}L-1100 ${yy + 3000}Z`;
    s += mancha(d, c, { k: 0, h: 10, luz: -95, claro: tono(c, 0.35) });
    if (o.arboles !== false && li < cols.length - 1) for (let k = 0; k < 9; k++) {
      const tx = -900 + R() * 2900, ty = yy + 30 + R() * 30, ts = 0.6 + R() * 0.6;
      s += arbol(tx, ty, ts, tono(c, -0.35));
    }
  });
  return s;
}
/** Un árbol de piruleta de pie en (x, y). */
export const arbol = (x, y, s = 1, c = '#167a52') => en(x, y, s, 0, el('rect', { x: -5, y: -40, width: 10, height: 42, rx: 5, fill: tono(c, -0.3) }) + mancha(P.elipse(0, -70, 30, 42), c, { k: 10, h: 4 }));

/** Una casa de dos aguas de pie en (x, y) (el centro del suelo); s = escala (1: 360 de ancho). o: { pared, tejado,
    puerta, luz (0..1: las ventanas encendidas), cara, animo, mira, chimenea (true) } */
export function casa(x, y, s = 1, o = {}) {
  const pared = o.pared || PAL.crema, tejado = o.tejado || PAL.coral, puerta = o.puerta || PAL.morado, luz = o.luz || 0;
  let c = sombra(0, 4, 230, 0.22);
  if (o.chimenea !== false) c += caja(80, -390, 50, 110, 6, tono(tejado, -0.15));
  c += mancha(P.rrect(-150, -260, 300, 262, 10), pared, { k: 26, h: 8 });
  c += mancha(P.poli([[-200, -240], [0, -420], [200, -240]]) , tejado, { k: 20, h: 8 });
  c += el('rect', { x: -206, y: -252, width: 412, height: 22, rx: 11, fill: tono(tejado, -0.2) });
  c += caja(-40, -140, 80, 142, 14, puerta) + el('circle', { cx: 22, cy: -66, r: 7, fill: PAL.amarillo });
  for (const vx of [-104, 104]) {
    const v = luz > 0 ? mezcla('#9fd7ff', PAL.amarillo, luz) : '#9fd7ff';
    if (luz > 0) c += brillo(vx, -170, 90, PAL.amarillo, 0.5 * luz);
    c += caja(vx - 34, -204, 68, 68, 10, v, { k: 8, h: 3 }) + el('path', { d: `M${vx} -204V-136M${vx - 34} -170H${vx + 34}`, stroke: pared, 'stroke-width': 7 });
  }
  if (o.cara) c += cara(0, -330, 0.9, { animo: o.animo || 'sonrie', mira: o.mira, parpadeo: o.parpadeo, base: tejado });
  return en(x, y, s, 0, c);
}
