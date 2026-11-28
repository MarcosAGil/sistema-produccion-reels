// Un vaso de agua tiene más moléculas que vasos caben en los océanos: los tres planos (mira plan.md).
// Los segundos salen de la voz (v.t). Todo se calcula desde el segundo del vídeo: nada se guarda de un fotograma a otro.
import * as F from './piezas.js';
import { v } from '/escena/voz.js';

const C = F.PAL;
const f1 = v.frase(1), f2 = v.frase(2), f3 = v.frase(3);
export const T = {
  agua: f1.t('agua'), moleculas: f1.t('moleculas'), que: f1.t('que'), vasos: f1.t('vasos'), caben: f1.t('caben'), oceanos: f1.t('oceanos'),
  y: f2.inicio, poco: f2.t('poco'), mas: f2.t('mas'), mil: f2.t('mil'), veces: f2.t('veces'), fin2: f2.fin,
  como: f3.inicio, pequena: f3.t('pequena'), molecula: f3.t('molecula'), fin3: f3.fin, fin: v.duracion,
};
export const DURATION = v.duracion;
const ANTES = 0.04; // la imagen nueva llega dos fotogramas antes que su palabra

// ======================= el mundo del hook: el vaso en su islita, en medio del mar =======================
export const ISLA = { vx: 400, vy: 1330, vh: 540, horizonte: 640 };
/** El llenado del vaso (0..1 del agua) en el segundo t: la jarra lo llena del 15 al 85 % en el primer segundo y medio. */
export const nivel = (t) => 0.15 + 0.7 * F.curva.sale(F.avance(t, 0, 1.45));
/** La cámara del hook: empuja un poco hasta «caben» y en «océanos» se aleja hasta ver el mar entero. */
export function camIsla(t) {
  const cerca = F.deriva(Math.min(t, T.oceanos), T.oceanos, [520, 965, 1.0], [512, 958, 1.06]);
  const lejos = F.cam(540, 860, 0.42);
  const k = F.curva.suave(F.avance(t, T.oceanos - 0.12, 0.85));
  const c = F.entre(cerca, lejos, k);
  return Object.assign(c, { y: c.y + F.flota(t, 4, 0.4) * (1 - k) });
}
/** El mar, la isla y el vaso (con su cara, su agua y sus burbujas), sin la jarra. o: { sinJarra (sin salpicaduras), sinVaso } */
export function isla(t, o = {}) {
  const { vx, vy, vh, horizonte } = ISLA, lleno = nivel(t), salpica = 1 - F.avance(t, 1.2, 0.6);
  const out = [F.mar(horizonte, { t, semilla: 7 })];
  // la islita de arena, con su sombra en el agua y su orilla de espuma
  out.push(F.el('ellipse', { cx: vx, cy: vy + 40, rx: 430, ry: 70, fill: '#1257b5', opacity: 0.35 }));
  out.push(F.el('ellipse', { cx: vx, cy: vy + 22, rx: 410 + F.flota(t, 6, 0.5), ry: 74, fill: '#e8fbff', opacity: 0.8 }));
  out.push(...vasosMar(t, (y) => y < vy));
  out.push(F.mancha(`M${vx - 390} ${vy + 34}C${vx - 290} ${vy - 120} ${vx + 290} ${vy - 120} ${vx + 390} ${vy + 34}Q${vx} ${vy + 70} ${vx - 390} ${vy + 34}Z`, '#ffd98a', { k: 18, h: 7, luz: -100, oscuro: '#e9b45c' }));
  if (!o.sinVaso) out.push(F.vaso(vx, vy, vh, { t, nivel: lleno, ondas: 0.35 + 0.65 * salpica, cara: true,
    animo: t < 1.25 ? 'o' : t < T.oceanos ? 'contenta' : 'chula', mira: t < 1.25 ? [0.4, -0.8] : [0.3, 0], parpadeo: F.limita(1 - Math.abs(t - 3.1) * 12) }));
  out.push(...vasosMar(t, (y) => y >= vy));
  // salpicaduras donde cae el chorro
  if (salpica > 0 && !o.sinJarra) {
    const R = F.azar(5), sup = vy - vh * (0.1 + 0.86 * lleno);
    for (let i = 0; i < 12; i++) {
      const ph = R(), u = ((t * 2.2 + ph) % 1), a = -Math.PI / 2 + (R() - 0.5) * 2.2, sp = 120 + 120 * R();
      const x = vx + 30 + Math.cos(a) * sp * u, y = sup + Math.sin(a) * sp * u + 300 * u * u;
      out.push(F.el('circle', { cx: x, cy: y, r: (6 + 7 * R()) * (1 - u * 0.5), fill: '#bff1ff', opacity: 0.9 * salpica }));
    }
  }
  return out;
}
/** Los vasos del mar: en «vasos» empiezan a salir vasos que flotan por el mar, del más cercano al más lejano, hasta
    «océanos». Más lejos del horizonte, más grandes (están más cerca). filtro(y) elige cuáles se dibujan (detrás o delante). */
const VASOS = (() => {
  const R = F.azar(29), out = [];
  for (let i = 0; i < 120; i++) {
    const y = ISLA.horizonte + 40 + Math.pow(R(), 0.8) * 2400, x = -800 + R() * 2700, d = Math.hypot(x - ISLA.vx, (y - ISLA.vy) * 1.6);
    if (d < 520) continue;
    out.push({ x, y, h: Math.min(118, 24 + (y - ISLA.horizonte) * 0.06), d, ph: R() * 6.28 });
  }
  const dmax = Math.max(...out.map((o) => o.d));
  out.forEach((o) => { o.k = o.d / dmax; });
  return out.sort((a, b) => a.y - b.y);
})();
export function vasosMar(t, filtro) {
  const out = [];
  for (const o of VASOS) {
    if (!filtro(o.y)) continue;
    const p = F.salta(t, F.lerp(T.vasos - 0.05, T.oceanos + 0.3, Math.pow(o.k, 0.8)), 0.4);
    if (p <= 0) continue;
    const y = o.y + F.flota(t, o.h * 0.05, 0.5, o.ph);
    out.push(F.el('ellipse', { cx: o.x, cy: y + 2, rx: o.h * 0.42, ry: o.h * 0.08, fill: '#e8fbff', opacity: 0.6 }));
    out.push(F.en(o.x, y, p, 3 * Math.sin(t * 1.3 + o.ph), vasito(0, 0, o.h)));
  }
  return out;
}
/** La jarra que vuelca: llega volcada, se va hacia arriba a la derecha al llenarse. */
export function jarraHook(t) {
  const { vx, vy, vh } = ISLA, sale = F.curva.entra(F.avance(t, 1.2, 0.55));
  if (t > 1.8) return [];
  const x = 745 + 560 * sale, y = 800 - 40 * sale, inc = -58 + 30 * sale, h = 260;
  const out = [];
  const [px, py] = F.picoJarra(x, y, h, inc), sup = vy - vh * (0.1 + 0.86 * nivel(t));
  const corta = F.avance(t, 1.15, 0.25);
  if (corta < 1) out.push(F.chorro(px, py, F.lerp(vx + 30, px, corta), F.lerp(sup, py + 40, corta), 34, t));
  out.push(F.jarra(x, y, h, { inclina: inc, nivel: 0.35 - 0.25 * F.avance(t, 0, 1.3), t }));
  return out;
}
/** Lo que se enseña dentro de la lupa: las moléculas de agua moviéndose. */
const dentroLupa = (t, n = 30, s = 1.2) => () => [F.desenfoque(5, [-260, -260, 520, 520], t, 9, '#bff1ff', 0.08), F.moleculas(n, [-260, -260, 520, 520], t, { s, semilla: 17 })];

// ======================= PLANO 1: la isla del vaso (el hook A) =======================
// el título dice lo mismo que la voz, palabra por palabra, y cada palabra da un saltito cuando se oye (la frase 1 no
// lleva subtítulo abajo: el subtítulo es el título)
const TITULO = [
  { texto: 'Un vaso de agua tiene', tam: 62 },
  { texto: 'MÁS MOLÉCULAS', tam: 114, color: C.amarillo },
  { texto: 'que vasos de agua caben', tam: 56 },
  { texto: 'en todos los océanos', tam: 56 },
];
let _lineas = null;
const lineasTitulo = () => {
  if (_lineas) return _lineas;
  const dichas = f1.palabras.map((w) => w.inicio);
  let k = 0;
  return (_lineas = TITULO.map((ln) => { const n = ln.texto.split(' ').length, dice = dichas.slice(k, k + n); k += n; return Object.assign({}, ln, { dice }); }));
};
export const titulo = (t) => F.titulo(lineasTitulo(), 540, 284, t, { t0: -0.7, escalon: 0.12 });
export function lupaHook(t) {
  const { vx, vy, vh } = ISLA, va = F.avance(t, T.que - 0.05, 0.3);
  const p = F.salta(t, T.moleculas - 0.06, 0.5) * (1 - va);
  return F.lupa(795, 985, 175, dentroLupa(t), { p, desde: [vx + 90, vy - vh * 0.4], fondo: '#1d4fb0' });
}
function hook(lt, T0, t) {
  const c = camIsla(t), { vx, vy, vh } = ISLA, va = F.avance(t, T.que - 0.05, 0.3);
  return F.cuadro(c, () => [...isla(t), ...jarraHook(t), lupaHook(t)], () => {
    const out = [titulo(t)];
    // «250 ml» al lado del vaso, con su línea hasta la pared
    const [ax, ay] = F.aPantalla(c, vx + vh * 0.33, vy - vh * 0.22);
    out.push(F.rotulo('250 ml', 850, 1290, ax, ay, { p: F.salta(t, T.agua) * (1 - va), fondo: C.aguaHonda, tam: 46 }));
    // el mar entero, al alejarse
    const [mx, my] = F.aPantalla(c, 1050, 1200);
    out.push(F.rotulo('1.338 millones de km³', 540, 770, mx, my, { p: F.salta(t, T.oceanos + 0.3), fondo: C.aguaHonda, tam: 50 }));
    return out;
  }, F.FONDOS.cielo);
}

// ======================= PLANO 2: la pirámide de vasos y la columna de moléculas =======================
const SUELO = 1250, PX = 300, CX = 770, VH = 300;
/** El alto de la columna de moléculas: sube con «más de mil» hasta salirse por arriba, y sigue subiendo despacio. */
export const altoColumna = (t) => 380 + 3100 * F.curva.suave(F.avance(t, T.mas - 0.05, T.mil + 0.35 - T.mas)) + 700 * F.avance(t, T.mil + 0.35, T.como - T.mil);
/** La cámara del plano 2: el suelo siempre en la misma línea de la pantalla (y 1250); se aleja poco a poco todo el plano. */
export function camTorre(t) {
  const k = F.curva.suave(F.avance(t, T.y, T.como - T.y)), z = Math.pow(0.68, k);
  return { x: F.lerp(540, 609, k), y: SUELO - 290 / z, z, r: 0 };
}
/** Un vaso sencillo (barato, para muchos): trapecio de vidrio con su agua. */
export function vasito(x, y, h) {
  const w0 = h * 0.6, w1 = h * 0.74, n = y - h * 0.82;
  const cuerpo = F.P.poli([[x - w1 / 2, y - h], [x + w1 / 2, y - h], [x + w0 / 2, y], [x - w0 / 2, y]]);
  const agua = F.P.poli([[x - F.lerp(w0, w1, 0.82) / 2 + 6, n], [x + F.lerp(w0, w1, 0.82) / 2 - 6, n], [x + w0 / 2 - 6, y - h * 0.08], [x - w0 / 2 + 6, y - h * 0.08]]);
  return F.el('path', { d: cuerpo, fill: '#ffffff', opacity: 0.18 }) + F.el('path', { d: agua, fill: '#4cbcff', opacity: 0.9 })
    + F.el('path', { d: cuerpo, fill: 'none', stroke: '#ffffff', 'stroke-width': h * 0.045, 'stroke-linejoin': 'round' })
    + F.el('path', { d: `M${x - w1 / 2 + h * 0.13} ${y - h * 0.86}L${x - w0 / 2 + h * 0.12} ${y - h * 0.2}`, stroke: '#fff', 'stroke-width': h * 0.06, 'stroke-linecap': 'round', opacity: 0.5 });
}
function torre(lt, T0, t) {
  const c = camTorre(t), alto = altoColumna(t), top = SUELO - VH - alto;
  return F.cuadro(c, () => {
    const out = [F.desenfoque(9, [-3000, -14000, 7000, 16000], t, 41, '#ffffff', 0.06)];
    out.push(F.el('rect', { x: -6000, y: SUELO, width: 13000, height: 9000, fill: '#3b1a8f', opacity: 0.45 }));
    out.push(F.el('path', { d: `M-6000 ${SUELO}H7000`, stroke: '#ffffff', 'stroke-width': 6 / c.z, opacity: 0.35 }));
    // la pirámide de vasos: 3, 2 y 1
    out.push(F.sombra(PX, SUELO + 4, 210, 0.3));
    const h = 118;
    [[-1, 0], [0, 0], [1, 0], [-0.5, 1], [0.5, 1], [0, 2]].forEach(([i, f]) => out.push(vasito(PX + i * h * 0.78, SUELO - f * h * 1.02, h)));
    // el vaso del que sale la columna
    out.push(F.sombra(CX, SUELO + 4, 170, 0.3));
    out.push(F.columna(CX, SUELO - VH * 0.6, 236, alto + VH * 0.3, t));
    out.push(F.vaso(CX, SUELO, VH, { t, nivel: 0.85, cara: true, animo: t < T.mas ? 'sonrie' : 'chula', mira: [0, -1], burbujas: false }));
    return out;
  }, () => {
    const out = [];
    // a la izquierda, en columna: la cifra arriba y los dos rótulos con su línea; los dibujos, a su derecha y debajo
    const [ax, ay] = F.aPantalla(c, PX, SUELO - 3 * h0);
    out.push(F.rotulo('vasos en\nlos océanos', 250, 760, ax, ay - 10, { p: F.salta(t, T.y + 0.15), fondo: C.aguaHonda, tam: 54 }));
    const [bx] = F.aPantalla(c, CX - 118, 0), by = Math.max(570, 1250 - (VH + alto) * c.z + 80);
    out.push(F.rotulo('moléculas\nen un vaso', 250, 570, bx, by, { p: F.salta(t, T.poco), fondo: C.oxigeno, tam: 54 }));
    out.push(F.contador(1000 * F.curva.sale(F.avance(t, T.mas, T.mil - T.mas + 0.15)), 250, 380, { p: F.salta(t, T.mas), tam: 92, minw: 380, antes: '×', borde: C.amarillo }));
    return out;
  }, F.FONDOS.magenta);
}
const h0 = 118 * 1.02;

// ======================= PLANO 3: dentro del vaso =======================
function dentro(lt, T0, t) {
  const entra = F.curva.suave(F.avance(t, T.pequena + 0.35, T.molecula - T.pequena));
  const base = F.deriva(lt, T0, [540, 980, 1.0], [540, 960, 1.04]);
  const c = F.entre(base, F.cam(700, 930, 1.6), entra);
  const pl = F.salta(t, T.pequena - 0.04, 0.5);
  return F.cuadro(c, () => [
    F.desenfoque(8, [-300, 0, 1700, 1900], t, 12, '#ffffff', 0.07),
    F.foco(470, 960, 470, '#7ff3ff', 0.18),
    F.vaso(380, 1290, 640, { t, nivel: 0.8, cara: true, animo: t < T.pequena + 0.3 ? 'preocupada' : 'o', mira: [0.6, -0.4], burbujas: true, semilla: 4 }),
    F.lupa(700, 830, 250, () => [
      F.desenfoque(5, [-260, -260, 520, 520], t, 9, '#bff1ff', 0.08),
      F.moleculas(18, [-300, -300, 600, 600], t, { s: 1.5, semilla: 23 }),
      F.g(F.molecula(0, 10 + F.flota(t, 6, 0.7), 2.6, 0.15 * Math.sin(t * 1.5), { cara: true, animo: t > T.molecula ? 'susto' : 'o', mira: [0, 0.2] }), {}),
    ], { p: pl, desde: [470, 1160], fondo: '#1d4fb0' }),
  ], () => [
    F.bocadillo('?', 850, 360, 770, 478, { p: F.salta(t, T.molecula + 0.1), tam: 92 }),
  ], F.FONDOS.turquesa);
}

export const SHOTS = [
  { nombre: 'isla', start: 0, end: T.y - ANTES, dibuja: hook },
  { nombre: 'torre', start: T.y - ANTES, end: T.como - ANTES, dibuja: torre },
  { nombre: 'lupa', start: T.como - ANTES, end: DURATION + 1, dibuja: dentro },
];
