// esquemas.js: CIFRAS, FLECHAS Y PROCESOS en papel. Una flecha es una tira de papel con su punta; una gráfica son
// tiras de cartulina que crecen; una tarta son cuñas separadas; un proceso son pasos numerados unidos por un hilo con
// chinchetas. Todo crece o salta en la palabra que lo dice (con t0) y se queda.
import { E, TAU, azar, rect, elipse, capsula, poligono, gira, clamp, curva, avance, aparece, trozo, largo, puntoEn, lerp } from './base.js';
import { PAL, recorta, tinta, punto, patron } from './papel.js';
import { escribe, anchoTexto, etiqueta, recortadas, miles } from './texto.js';

// flecha(x1, y1, x2, y2, o): una flecha de papel de (x1, y1) a (x2, y2).
//   comba (px: se curva hacia un lado; 0 recta) · grosor (34) · color · frac (lo que ha crecido: avance(t0, 0.5)) · clave
export function flecha(x1, y1, x2, y2, o = {}) {
  const frac = clamp(o.frac ?? 1); if (frac <= 0.02) return;
  const comba = o.comba ?? 0, g = o.grosor ?? 34, c = o.color ?? PAL.rojo, k = o.clave ?? 'fl' + Math.round(x1) + Math.round(y2);
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L, ny = (x2 - x1) / L;
  const P = []; for (let i = 0; i <= 16; i++) { const u = i / 16, b = 4 * u * (1 - u) * comba; P.push([lerp(x1, x2, u) + nx * b, lerp(y1, y2, u) + ny * b]); }
  const S = trozo(P, frac), fin = S[S.length - 1], antes = S[Math.max(0, S.length - 2)], a = Math.atan2(fin[1] - antes[1], fin[0] - antes[0]);
  const cuerpo = S.slice(0, -1).concat([[fin[0] - Math.cos(a) * g * 0.9, fin[1] - Math.sin(a) * g * 0.9]]);
  // el cuerpo: una tira hecha de cápsulas seguidas (se dobla con la curva)
  const izq = [], der = [];
  cuerpo.forEach((p, i) => { const q = cuerpo[Math.min(cuerpo.length - 1, i + 1)], r0 = cuerpo[Math.max(0, i - 1)], aa = Math.atan2(q[1] - r0[1], q[0] - r0[0]); izq.push([p[0] - Math.sin(aa) * g / 2, p[1] + Math.cos(aa) * g / 2]); der.push([p[0] + Math.sin(aa) * g / 2, p[1] - Math.cos(aa) * g / 2]); });
  if (cuerpo.length > 1) recorta([...izq, ...der.reverse()], c, { clave: k + 'c', sb: 8, pat: o.pat });
  recorta([[fin[0] + Math.cos(a) * g * 0.5, fin[1] + Math.sin(a) * g * 0.5], [fin[0] - Math.cos(a) * g * 1.1 - Math.sin(a) * g * 1.15, fin[1] - Math.sin(a) * g * 1.1 + Math.cos(a) * g * 1.15], [fin[0] - Math.cos(a) * g * 1.1 + Math.sin(a) * g * 1.15, fin[1] - Math.sin(a) * g * 1.1 - Math.cos(a) * g * 1.15]], c, { clave: k + 'p', sb: 8 });
}
// una chincheta (para clavar un papel o los extremos de un hilo)
export function chincheta(x, y, color = PAL.rojo, clave = 'chin') {
  recorta(elipse(x, y, 16, 16, 0, 14), color, { clave, sb: 5, sy: 5 });
  punto(x - 5, y - 5, 4, 'rgba(255,255,255,0.6)');
}
// un hilo (cordel) de tinta con guiones por los puntos P, que se tiende con frac; con chinchetas en los extremos
export function hilo(P, o = {}) {
  const frac = clamp(o.frac ?? 1); if (frac <= 0) return;
  tinta(P, { w: o.w ?? 4, color: o.color ?? PAL.rojo, frac, clave: o.clave ?? 'hilo', guiones: o.guiones === false ? null : [16, 12], temblor: 0.8 });
  if (o.chinchetas !== false) { chincheta(P[0][0], P[0][1], o.color ?? PAL.rojo, (o.clave ?? 'hilo') + 'a'); if (frac >= 1) chincheta(P[P.length - 1][0], P[P.length - 1][1], o.color ?? PAL.rojo, (o.clave ?? 'hilo') + 'b'); }
}

// barras(x, y, w, h, valores, o): una gráfica de tiras de cartulina que crecen desde la línea de base y (de x a x + w;
// h es el alto del valor más grande). o: colores, nombres (debajo, en etiquetas), t0 (empiezan a crecer; cada una
// paso más tarde), cifras (true: el valor encima en letras recortadas), max, unidad
export function barras(x, y, w, h, valores, o = {}) {
  const n = valores.length, hueco = w / n, ancho = hueco * 0.66, max = o.max ?? Math.max(...valores), cols = o.colores ?? [PAL.turquesa, PAL.mostaza, PAL.rosa, PAL.morado, PAL.azul];
  recorta(rect(x - 20, y - 4, w + 40, 22, 4), PAL.maderaO, { clave: 'barbase' + n, sb: 6 });
  valores.forEach((v, i) => {
    const k = o.t0 == null ? 1 : curva.sale(avance(o.t0 + i * (o.paso ?? 0.15), 0.6)), bh = Math.max(4, h * v / max * k), bx = x + i * hueco + (hueco - ancho) / 2;
    if (k > 0) recorta(rect(bx, y - bh, ancho, bh + 4, 4), cols[i % cols.length], { clave: 'bar' + i + n, pat: patron.rayas('rgba(255,255,255,0.16)', 8, 28, 0.5), cera: 'rgba(0,0,0,0.25)', crAl: 0.2 });
    if (o.cifras && k > 0.6) recortadas(miles(v * k) + (o.unidad ?? ''), bx + ancho / 2, y - bh - 24, Math.min(96, ancho * 0.6), { colores: [cols[i % cols.length]], clave: 'barc' + i, giro: 0.04 });
    if (o.nombres) escribe(o.nombres[i], bx + ancho / 2, y + 70, o.tamNombre ?? 40, PAL.tinta, { alinea: 'centro', clave: 'barn' + i });
  });
}
// tarta(x, y, r, partes, o): cuñas de papel (partes = [30, 50, 20]); la cuña destacada (o.sale: su índice) se separa
export function tarta(x, y, r, partes, o = {}) {
  const tot = partes.reduce((a, b) => a + b, 0), cols = o.colores ?? [PAL.mostaza, PAL.turquesa, PAL.rosa, PAL.morado, PAL.azul];
  const k = o.t0 == null ? 1 : curva.sale(avance(o.t0, 0.8));
  let a0 = -Math.PI / 2;
  partes.forEach((p, i) => {
    const a1 = a0 + p / tot * TAU * k, am = (a0 + a1) / 2, sep = i === o.sale ? r * 0.12 : r * 0.02, cx = x + Math.cos(am) * sep, cy = y + Math.sin(am) * sep;
    if (a1 - a0 > 0.01) recorta([[cx, cy], ...elipse(cx, cy, r, r, 0, Math.max(3, Math.round((a1 - a0) * 12)), a0, a1)], cols[i % cols.length], { clave: 'tar' + i, pat: i === o.sale ? patron.lunares('rgba(255,255,255,0.3)', 5, 26) : null, rasgado: 1 });
    a0 = a1;
  });
}
// pasos(puntos, o): un proceso. En cada punto [x, y] un círculo de papel con su número (y su nombre en una etiqueta
// debajo, o.nombres), unidos por un hilo; cada paso salta en o.tiempos[i] (sin tiempos: todos ya). o.colores, o.r (60)
export function pasos(P, o = {}) {
  const cols = o.colores ?? [PAL.turquesa, PAL.mostaza, PAL.rosa, PAL.morado, PAL.verde], r = o.r ?? 60, ts = o.tiempos;
  for (let i = 0; i < P.length - 1; i++) {
    const f = ts ? avance(ts[i + 1] - 0.35, 0.35) : 1;
    if (f > 0) hilo([P[i], P[i + 1]], { frac: f, clave: 'pasoh' + i, chinchetas: false, color: PAL.tinta });
  }
  P.forEach(([x, y], i) => {
    const s = ts ? aparece(ts[i]) : 1; if (s <= 0.01) return;
    E.ctx.save(); E.ctx.translate(x, y); E.ctx.scale(s, s);
    recorta(elipse(0, 0, r, r, 0, 30), cols[i % cols.length], { clave: 'paso' + i, pat: patron.rayas('rgba(255,255,255,0.15)', 6, 20, 0.7) });
    escribe(String(i + 1), 0, r * 0.36, r, PAL.papel, { alinea: 'centro', peso: 900, clave: 'pason' + i });
    E.ctx.restore();
    if (o.nombres && o.nombres[i]) etiqueta(o.nombres[i], x, y + r + 54, o.tamNombre ?? 40, { s, cinta: false, rot: (i % 2 ? 0.03 : -0.03), clave: 'pasoe' + i });
  });
}
// una insignia de borde ondulado con su texto (un sello, «¡nuevo!», «gratis», «x2»); gira despacio
export function insignia(texto, x, y, r, o = {}) {
  const s = o.s ?? 1; if (s <= 0.01) return; const ctx = E.ctx;
  ctx.save(); ctx.translate(x, y); ctx.rotate((o.rot ?? -0.12) + E.TT * 0.05); ctx.scale(s, s);
  const P = []; for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, rr = r * (i % 2 ? 0.9 : 1); P.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
  recorta(P, o.color ?? PAL.rojo, { clave: 'ins' + texto, rasgado: 0.6, sb: 10 });
  recorta(elipse(0, 0, r * 0.74, r * 0.74, 0, 30), 'rgba(0,0,0,0.001)', { clave: 'insa' + texto, sombra: false, grano: false, luz: false, borde: 'rgba(255,255,255,0.6)', bw: 3 });
  const lineas = String(texto).split('\n'), tam = o.tam ?? r * 0.42;
  lineas.forEach((l, i) => escribe(l, 0, (i - (lineas.length - 1) / 2) * tam * 1.05 + tam * 0.36, tam, PAL.papel, { alinea: 'centro', peso: 900, clave: 'inst' + l }));
  ctx.restore();
}
// un visto bueno o una cruz de papel (s: escala, para que salte con aparece(t0))
export function marca(tipo, x, y, r, o = {}) {
  const s = o.s ?? 1; if (s <= 0.01) return; const ctx = E.ctx;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  recorta(elipse(0, 0, r, r, 0, 30), tipo === 'si' ? PAL.verde : PAL.rojo, { clave: 'mar' + tipo + Math.round(x), sb: 10 });
  if (tipo === 'si') { recorta(capsula(-r * 0.46, r * 0.02, -r * 0.1, r * 0.36, r * 0.22), PAL.papel, { clave: 'marv1' + Math.round(x), sb: 4, sy: 3 }); recorta(capsula(-r * 0.1, r * 0.36, r * 0.5, -r * 0.36, r * 0.22), PAL.papel, { clave: 'marv2' + Math.round(x), sb: 4, sy: 3 }); }
  else { recorta(capsula(-r * 0.42, -r * 0.42, r * 0.42, r * 0.42, r * 0.22), PAL.papel, { clave: 'marx1' + Math.round(x), sb: 4, sy: 3 }); recorta(capsula(-r * 0.42, r * 0.42, r * 0.42, -r * 0.42, r * 0.22), PAL.papel, { clave: 'marx2' + Math.round(x), sb: 4, sy: 3 }); }
  ctx.restore();
}
