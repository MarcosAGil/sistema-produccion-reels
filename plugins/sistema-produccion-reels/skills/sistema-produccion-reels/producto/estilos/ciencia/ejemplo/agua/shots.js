// Los tres planos de partida del tema del agua (12 s, sin voz): el título que dice la frase 1 con la jarra que llena el
// vaso, la comparación con sus rótulos en columna y la lupa que entra en lo pequeño. Eran la plantilla del look antes
// de que fuera general; ahora son un ejemplo de tema. Para usarlos: copia este archivo y agua.js a video/escena/src/
// de un proyecto ciencia (este reemplaza a su shots.js).
// Aquí, sin voz, los segundos van escritos a mano en V; en un vídeo salen todos de v (import { v } from '/escena/voz.js').
import * as F from './piezas.js';
import * as A from './agua.js';

const C = F.PAL;
export const DURATION = 12;
const V = { palabras1: [0.05, 0.3, 0.55, 0.75, 1.05, 1.4, 1.75, 2.1, 2.3, 2.5], agua: 0.75, moleculas: 1.75, plano2: 4, mil: 6.2, plano3: 8, pequena: 8.4 };
const ANTES = 0.04;

// ============ PLANO 1: el título dice la frase 1 y la cosa grande, ya en marcha ============
const TITULO = [
  { texto: 'Un vaso de agua tiene', tam: 64 },
  { texto: 'MÁS MOLÉCULAS', tam: 122, color: C.amarillo },
  { texto: 'que vasos en el mar', tam: 58 },
];
const lineasTitulo = () => { let k = 0; return TITULO.map((ln) => { const n = ln.texto.split(' ').length, dice = V.palabras1.slice(k, k + n); k += n; return Object.assign({}, ln, { dice }); }); };
function titulo(lt, T, t) {
  const c = F.deriva(lt, T, [520, 965, 1.0], [512, 950, 1.06]);
  const vx = 400, vy = 1330, vh = 540, lleno = 0.15 + 0.7 * F.curva.sale(F.avance(t, 0, 1.45));
  const sale = F.curva.entra(F.avance(t, 1.2, 0.55)), jx = 745 + 560 * sale, jy = 800 - 40 * sale, inc = -58 + 30 * sale;
  const [px, py] = A.picoJarra(jx, jy, 260, inc), sup = vy - vh * (0.1 + 0.86 * lleno), corta = F.avance(t, 1.15, 0.25);
  return F.cuadro(c, () => [
    A.mar(640, { t, semilla: 7 }),
    F.mancha(`M${vx - 390} ${vy + 34}C${vx - 290} ${vy - 120} ${vx + 290} ${vy - 120} ${vx + 390} ${vy + 34}Q${vx} ${vy + 70} ${vx - 390} ${vy + 34}Z`, '#ffd98a', { k: 18, h: 7, luz: -100, oscuro: '#e9b45c' }),
    A.vaso(vx, vy, vh, { t, nivel: lleno, ondas: 1 - F.avance(t, 1.2, 0.6) * 0.65, cara: true, animo: t < 1.25 ? 'o' : 'contenta', mira: t < 1.25 ? [0.4, -0.8] : [0.3, 0] }),
    t < 1.8 && corta < 1 ? A.chorro(px, py, F.lerp(vx + 30, px, corta), F.lerp(sup, py + 40, corta), 34, t) : '',
    t < 1.8 ? A.jarra(jx, jy, 260, { inclina: inc, nivel: 0.35 - 0.25 * F.avance(t, 0, 1.3), t }) : '',
    F.lupa(795, 985, 175, () => [A.moleculas(30, [-260, -260, 520, 520], t, { s: 1.2, semilla: 17 })], { p: F.salta(t, V.moleculas - 0.06, 0.5), desde: [vx + 90, vy - vh * 0.4], fondo: A.AGUA.interior }),
  ], () => {
    const [ax, ay] = F.aPantalla(c, vx + vh * 0.33, vy - vh * 0.22);
    return [F.titulo(lineasTitulo(), 540, 284, t, { t0: -0.7, escalon: 0.12 }), F.rotulo('250 ml', 850, 1290, ax, ay, { p: F.salta(t, V.agua), fondo: A.AGUA.honda, tam: 46 })];
  }, F.FONDOS.cielo);
}

// ============ PLANO 2: la comparación: lo pequeño contra lo enorme ============
const SUELO = 1250, PX = 300, CX = 770, VH = 300;
function compara(lt, T, t) {
  const k = F.curva.suave(lt / T), z = Math.pow(0.68, k), c = { x: F.lerp(540, 609, k), y: SUELO - 290 / z, z, r: 0 };
  const alto = 380 + 3100 * F.curva.suave(F.avance(t, V.plano2 + 1, V.mil + 0.35 - V.plano2 - 1));
  return F.cuadro(c, () => {
    const out = [F.desenfoque(9, [-3000, -14000, 7000, 16000], t, 41, '#ffffff', 0.06)];
    out.push(F.el('rect', { x: -6000, y: SUELO, width: 13000, height: 9000, fill: '#3b1a8f', opacity: 0.45 }));
    [[-1, 0], [0, 0], [1, 0], [-0.5, 1], [0.5, 1], [0, 2]].forEach(([i, f]) => out.push(A.vaso(PX + i * 92, SUELO - f * 120, 118, { t, nivel: 0.8, burbujas: false })));
    out.push(A.columna(CX, SUELO - VH * 0.6, 236, alto + VH * 0.3, t));
    out.push(A.vaso(CX, SUELO, VH, { t, nivel: 0.85, cara: true, animo: t < V.mil ? 'sonrie' : 'chula', mira: [0, -1], burbujas: false }));
    return out;
  }, () => {
    const [ax, ay] = F.aPantalla(c, PX, SUELO - 360), [bx] = F.aPantalla(c, CX - 118, 0), by = Math.max(570, 1250 - (VH + alto) * c.z + 80);
    return [
      F.contador(1000 * F.curva.sale(F.avance(t, V.plano2 + 1, V.mil + 0.15 - V.plano2 - 1)), 250, 380, { p: F.salta(t, V.plano2 + 1), tam: 92, minw: 380, antes: '×', borde: C.amarillo }),
      F.rotulo('moléculas\nde un vaso', 250, 570, bx, by, { p: F.salta(t, V.plano2 + 0.5), fondo: A.AGUA.oxigeno, tam: 54 }),
      F.rotulo('vasos', 250, 760, ax, ay - 10, { p: F.salta(t, V.plano2 + 0.2), fondo: A.AGUA.honda, tam: 54 }),
    ];
  }, F.FONDOS.magenta);
}

// ============ PLANO 3: la lupa entra en lo pequeño ============
function lupa(lt, T, t) {
  const entra = F.curva.suave(F.avance(t, V.pequena + 0.35, 1.2));
  const c = F.entre(F.deriva(lt, T, [540, 980, 1.0], [540, 960, 1.04]), F.cam(700, 930, 1.6), entra);
  return F.cuadro(c, () => [
    F.desenfoque(8, [-300, 0, 1700, 1900], t, 12, '#ffffff', 0.07),
    A.vaso(380, 1290, 640, { t, nivel: 0.8, cara: true, animo: 'preocupada', mira: [0.6, -0.4] }),
    F.lupa(700, 830, 250, () => [
      A.moleculas(18, [-300, -300, 600, 600], t, { s: 1.5, semilla: 23 }),
      A.molecula(0, 10 + F.flota(t, 6, 0.7), 2.6, 0.15 * Math.sin(t * 1.5), { cara: true, animo: 'o' }),
    ], { p: F.salta(t, V.pequena - 0.04, 0.5), desde: [470, 1160], fondo: A.AGUA.interior }),
  ], () => [F.bocadillo('?', 850, 360, 770, 478, { p: F.salta(t, V.pequena + 1.4), tam: 92 })], F.FONDOS.turquesa);
}

export const SHOTS = [
  { nombre: 'titulo', start: 0, end: V.plano2 - ANTES, dibuja: titulo },
  { nombre: 'compara', start: V.plano2 - ANTES, end: V.plano3 - ANTES, dibuja: compara },
  { nombre: 'lupa', start: V.plano3 - ANTES, end: DURATION + 1, dibuja: lupa },
];
