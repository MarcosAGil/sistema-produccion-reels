// fondos.js: los fondos del look riso, para cualquier tema. Un plano lleva SIEMPRE un campo a sangre (todo el
// fotograma, trama gruesa) y encima una capa de mundo (trama media) con las cosas.
//
//   hoja();
//   campo(TONO.melocoton, { luz: () => resplandor(540, 800, 500) });   // o cielo, franjas, rayos: su propia capa
//   impreso(TRAMA.mundo, { shapes: true }, () => { suelo(1500, TONO.menta); ...las cosas... });
//   finHoja();
//
// campo, cielo, franjas y rayos imprimen su propia capa (trama de campo, 17,5 px); su opción luz: () => { ... } dibuja
// dentro de esa misma capa (el resplandor, un sol lejano, montañas al fondo). suelo, resplandor, marcas y confeti van
// DENTRO de una capa que ya esté abierta. OJO: el resplandor va en el campo (luz), no en la capa de las cosas: en una
// capa con shapes: true un resplandor se convierte en un círculo que tapa el fondo.
import { TAU, azar } from './base.js';
import { TRAMA, TONO, impreso, relleno, trazo, rect, poli, circ, lin, rad, aMano, cajaPts, letras, LETRA_MONO, funde, oscurece, aclara, motas, recorta, suelta } from './imprenta.js';

const GRANDE = [-3000, -3000, 7080, 7920];                    // más que el fotograma: la cámara puede alejarse
const todo = (g) => g.rect(GRANDE[0], GRANDE[1], GRANDE[2] - GRANDE[0], GRANDE[3] - GRANDE[1]);

// un campo de un tono (la pared, el papel de fondo de un cartel). tono: TONO.x o { turquesa, rosa, amarillo }.
// NUNCA sale plano: por defecto la tinta baja un 40 % de arriba (y 0) a abajo (y 1500), así los puntos menguan y se ve
// la trama trabajar (o.degrada: 0 lo deja liso, 0,6 es mucho; o.desde: 'centro' lo hace en círculo desde o.centro)
export function campo(tono, o = {}) {
  const d = o.degrada ?? 0.4, c = o.centro ?? [540, 820];
  const t = d <= 0 ? tono : o.desde === 'centro' ? funde(tono, 1, 1 - d, ['rad', c[0], c[1], 80, 1300]) : funde(tono, 1, 1 - d, ['lin', 0, o.y0 ?? 0, 0, o.y1 ?? 1500]);
  impreso(o.trama ?? TRAMA.campo, { full: true }, () => { relleno(todo, t); if (o.luz) o.luz(); });
}
// un degradado vertical de dos tonos (cielo, luz que baja): de o.y0 (arriba) a o.y1 (abajo); los puntos crecen solos
export function cielo(arriba, abajo, o = {}) {
  const ps = ['turquesa', 'rosa', 'amarillo'], t = {}, y0 = o.y0 ?? 0, y1 = o.y1 ?? 1920;
  for (const p of ps) { const a = arriba[p] || 0, b = abajo[p] || 0; if (a || b) t[p] = lin(0, y0, 0, y1, [[0, a], [1, b]]); }
  impreso(o.trama ?? TRAMA.campo, { full: true }, () => { relleno(todo, t); if (o.luz) o.luz(); });
}
// franjas diagonales de dos tonos (fondo de cartel con ritmo): o.ang en radianes, o.ancho de cada franja en px
export function franjas(tonoA, tonoB, o = {}) {
  const ancho = o.ancho ?? 120, ang = o.ang ?? -0.5;
  const d = o.degrada ?? 0.45, tB = d > 0 ? funde(tonoB, 1, 1 - d, ['lin', 0, 200, 0, 1700]) : tonoB, tA = d > 0 ? funde(tonoA, 1, 1 - d * 0.5, ['lin', 0, 200, 0, 1700]) : tonoA;
  impreso(o.trama ?? TRAMA.campo, { full: true }, () => {
    relleno(todo, tA);
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let k = -30; k < 30; k += 2) {
      const d0 = k * ancho, d1 = d0 + ancho, L = 4000, cx = 540, cy = 960;
      const p = (d, l) => [cx + c * l - s * d, cy + s * l + c * d];
      relleno(poli([p(d0, -L), p(d0, L), p(d1, L), p(d1, -L)]), tB);
    }
    if (o.luz) o.luz();
  });
}
// rayos de cartel detrás de lo importante: o.n cuñas que alternan dos tonos desde (x, y); o.giro: radianes (gíralo con lt)
export function rayos(x, y, tonoA, tonoB, o = {}) {
  const n = o.n ?? 16, giro = o.giro ?? 0, d = o.degrada ?? 0.5;
  // los rayos pierden tinta al alejarse del centro (los puntos menguan): así no vibran a pantalla llena
  const tA = d > 0 ? funde(tonoA, 1, 1 - d * 0.6, ['rad', x, y, 60, 1400]) : tonoA, tonoB0 = tonoB;
  tonoB = d > 0 ? funde(tonoB0, 1, 1 - d, ['rad', x, y, 60, 1400]) : tonoB0;
  impreso(o.trama ?? TRAMA.campo, { full: true }, () => {
    relleno(todo, tA);
    for (let i = 0; i < n; i++) {
      const a0 = giro + (i / n) * TAU, a1 = a0 + TAU / n / 2, R = 4000;
      relleno(poli([[x, y], [x + Math.cos(a0) * R, y + Math.sin(a0) * R], [x + Math.cos(a1) * R, y + Math.sin(a1) * R]]), tonoB);
    }
    if (o.luz) o.luz();
  });
}
// DENTRO de una capa: juntas de papel o de tinta en una caja [x0, y0, x1, y1]: 'baldosa', 'tablas', 'ladrillo', 'rayas'
// (papel pintado) o 'ninguna'. paso: el tamaño de la pieza; tono: el de las juntas ({} es papel calado).
export function juntas(tipo, x0, y0, x1, y1, o = {}) {
  const paso = o.paso ?? 110, k = o.clave ?? 'j' + Math.round(y0);
  if (tipo === 'baldosa') {
    for (let yy = y0 + 80, i = 0; yy < y1; yy += paso * 0.8, i++) trazo([[x0, yy], [x1, yy + 3]], o.tono ?? {}, { w: 4, amt: 1, key: k + 'sj' + i, knock: true });
    for (let x = x0, i = 0; x < x1 + 400; x += paso * 1.2, i++) trazo([[x, y0], [x - 70 * (y1 - y0) / 1400, y1]], o.tono ?? {}, { w: 4, amt: 1, key: k + 'sv' + i, knock: true });
  } else if (tipo === 'tablas') {
    for (let yy = y0 + 60, i = 0; yy < y1; yy += paso * 0.55, i++) trazo([[x0, yy], [x1, yy + 2]], o.tono ?? TONO.oxido, { w: 4, amt: 1.2, key: k + 'tb' + i });
  } else if (tipo === 'ladrillo') {
    const h = paso * 0.42, w = paso;
    for (let yy = y0 + h, f = 0; yy < y1; yy += h, f++) {
      trazo([[x0, yy], [x1, yy + 2]], o.tono ?? {}, { w: 3.5, amt: 0.8, key: k + 'lh' + f, knock: !o.tono });
      for (let x = x0 + (f % 2 ? w / 2 : 0), i = 0; x < x1; x += w, i++) trazo([[x, yy - h + 3], [x + 1, yy - 2]], o.tono ?? {}, { w: 3.5, amt: 0.5, key: k + 'lv' + f + '_' + i, knock: !o.tono });
    }
  } else if (tipo === 'rayas') {
    for (let x = x0 + paso / 2, i = 0; x < x1; x += paso, i++) relleno(rect(x, y0, paso * 0.32, y1 - y0), o.tono ?? { rosa: 0.25 }, { over: true });
  }
}
// DENTRO de una capa: el suelo desde y hacia abajo, con su borde oscuro de horizonte y sus juntas ('baldosa', 'tablas',
// 'ladrillo' o 'ninguna'). Por defecto el suelo GANA tinta hacia abajo (lo cercano es más oscuro): el tercio de abajo
// del fotograma nunca queda liso.
export function suelo(y, tono, o = {}) {
  const d = o.degrada ?? 0.35, t = d > 0 ? funde(tono, 1 - d * 0.5, 1 + d * 0.6, ['lin', 0, y, 0, y + 700]) : tono;
  relleno(rect(-3000, y, 7080, 6000), t);
  relleno(rect(-3000, y, 7080, o.borde ?? 22), o.tonoBorde ?? TONO.oscuro);
  const tipo = o.juntas ?? 'baldosa';
  if (tipo !== 'ninguna') juntas(tipo, -60, y + (o.borde ?? 22), 1140, y + 1400, { paso: o.paso, tono: o.tonoJunta, clave: 'suelo' + Math.round(y) });
}
// DENTRO de una capa: una pared de fondo de y0 a y1 (interiores), con su textura (juntas) y un zócalo oscuro abajo
export function pared(y0, y1, tono, o = {}) {
  relleno(rect(-3000, y0, 7080, y1 - y0), o.degrada === 0 ? tono : funde(tono, 1, 0.75, ['lin', 0, y0, 0, y1]));
  if (o.juntas) juntas(o.juntas, -60, y0, 1140, y1, { paso: o.paso, tono: o.tonoJunta, clave: 'pared' + Math.round(y0) });
  if (o.zocalo !== false) relleno(rect(-3000, y1 - 40, 7080, 40), o.zocalo ?? oscurece(tono, 0.3));
}
// DENTRO de una capa (de fondo, antes que las cosas): una silueta de horizonte desde la línea y hacia arriba.
//   tipo 'ciudad' (edificios con ventanas encendidas, alguna antena o depósito), 'colinas' o 'arboles'.
//   Dos horizontes, uno claro más alto detrás y otro más oscuro delante, dan la profundidad de la fuente.
//   o: { alto (px), tono, ventanas (tono de las luces, o false), clave, x0, x1 }
export function horizonte(y, tipo = 'ciudad', o = {}) {
  const R = azar('horiz', o.clave ?? tipo + Math.round(y)), alto = o.alto ?? 360, tono = o.tono ?? TONO.lila, x0 = o.x0 ?? -200, x1 = o.x1 ?? 1280;
  if (tipo === 'colinas') {
    const P = [[x0, y]]; for (let x = x0; x <= x1; x += 40) P.push([x, y - alto * (0.45 + 0.35 * Math.sin(x * 0.006 + R.r(0, 6)) + 0.2 * Math.sin(x * 0.017 + R.r(0, 6)))]);
    P.push([x1, y]); relleno(aMano(P, (o.clave ?? 'col') + 'h', 1.5), tono); return;
  }
  if (tipo === 'arboles') {
    for (let x = x0, i = 0; x < x1; x += R.r(60, 110), i++) { const r = R.r(0.25, 0.45) * alto; relleno(aMano(Array.from({ length: 18 }, (_, j) => [x + Math.cos(j / 18 * TAU) * r * 0.8, y - r * 0.9 + Math.sin(j / 18 * TAU) * r]), (o.clave ?? 'arb') + i, 2), i % 2 ? tono : oscurece(tono, 0.12)); }
    relleno(rect(x0, y - alto * 0.3, x1 - x0, alto * 0.3), tono); return;
  }
  for (let x = x0, i = 0; x < x1; i++) {
    const w = R.r(90, 190), h = alto * R.r(0.45, 1), k = (o.clave ?? 'ciu') + i;
    relleno(aMano(cajaPts(x, y - h, w, h), k, 1), i % 3 === 1 ? oscurece(tono, 0.1) : tono);
    if (R.f() < 0.25) relleno(aMano([[x - 6, y - h], [x + w / 2, y - h - w * 0.35], [x + w + 6, y - h]], k + 't', 0.8), oscurece(tono, 0.3));
    else if (R.f() < 0.25) trazo([[x + w * 0.7, y - h], [x + w * 0.7, y - h - 70]], oscurece(tono, 0.35), { w: 5, amt: 0.3, key: k + 'an', knock: true });
    if (o.ventanas !== false) for (let vy = y - h + 26; vy < y - 30; vy += 46) for (let vx = x + 18; vx < x + w - 30; vx += 38) if (R.f() < 0.4) relleno(rect(vx, vy, 16, 22), o.ventanas ?? { amarillo: 0.95, rosa: 0.15 });
    x += w + R.r(-10, 14);
  }
  if (o.motas !== false) motas(x0, y - alto, x1, y, 40, (o.clave ?? 'ciu') + 'm');
}
// DENTRO de una capa: un ventanal en una pared (interiores con profundidad): marco oscuro, cielo degradado detrás del
// cristal, cruz del marco y un brillo de papel. o.fuera(x0, y0, w, h): dibuja lo que se ve por la ventana (ya recortado).
export function ventanal(x0, y0, w, h, o = {}) {
  const k = o.clave ?? 'vtn' + Math.round(x0), arriba = o.cielo?.[0] ?? TONO.cielo, abajo = o.cielo?.[1] ?? TONO.limon, t = {};
  for (const n of ['turquesa', 'rosa', 'amarillo']) { const a = arriba[n] || 0, b = abajo[n] || 0; if (a || b) t[n] = lin(0, y0, 0, y0 + h, [[0, a], [1, b]]); }
  relleno(aMano(cajaPts(x0 - 22, y0 - 22, w + 44, h + 44), k + 'm', 1), o.marco ?? TONO.oscuro);
  relleno(rect(x0, y0, w, h), t);
  if (o.fuera) { recorta(rect(x0, y0, w, h)); o.fuera(x0, y0, w, h); suelta(); }
  trazo([[x0 + w / 2, y0], [x0 + w / 2, y0 + h]], o.marco ?? TONO.oscuro, { w: 16, amt: 0.4, key: k + 'cv', knock: true });
  trazo([[x0, y0 + h * 0.45], [x0 + w, y0 + h * 0.45]], o.marco ?? TONO.oscuro, { w: 16, amt: 0.4, key: k + 'ch', knock: true });
  trazo([[x0 + 30, y0 + h * 0.4], [x0 + w * 0.3, y0 + 30]], {}, { w: 10, taper: 0.4, amt: 0.5, key: k + 'b', knock: true });
  relleno(aMano(cajaPts(x0 - 40, y0 + h + 10, w + 80, 26), k + 'r', 0.8), o.repisa ?? aclara(o.marco ?? TONO.oscuro, 0.3));
}
// DENTRO de una capa: un resplandor (la luz de una lámpara, del sol, de una pantalla) que sube una plancha sin borde
export function resplandor(x, y, r, tono = { amarillo: 0.75 }) {
  const t = {}; for (const p in tono) t[p] = rad(x, y, r * 0.25, r, [[0, tono[p]], [1, 0]]);
  relleno(circ(x, y, r), t, { over: true });
}
// DENTRO de una capa: las marcas de imprenta (cruces de registro en las cuatro esquinas de la zona útil y la tira de
// tintas). Dan el «esto está impreso» sin decir nada. texto: una línea pequeña de imprenta (o '' para ninguna)
export function marcas(o = {}) {
  const x0 = o.x0 ?? 90, x1 = o.x1 ?? 990, y0 = o.y0 ?? 300, y1 = o.y1 ?? 1410, tono = o.tono ?? TONO.oscuro;
  for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) {
    trazo([[x - 26, y], [x + 26, y]], tono, { w: 3, amt: 0.3, key: 'mr' + x + y, knock: true });
    trazo([[x, y - 26], [x, y + 26]], tono, { w: 3, amt: 0.3, key: 'mv' + x + y, knock: true });
    relleno(circ(x, y, 12), {}); relleno(circ(x, y, 7), tono);
  }
  if (o.tira !== false) {
    const tiras = [TONO.turquesa, TONO.rosa, TONO.amarillo, TONO.azul, TONO.coral, TONO.verde, TONO.oscuro];
    tiras.forEach((t, i) => relleno(rect(x0 + 50 + i * 34, y1 - 16, 30, 30), t));
  }
  if (o.texto) letras(o.texto, x1 - 30, y1 + 10, 22, tono, { letra: LETRA_MONO, align: 'right', key: 'marca' });
}
// DENTRO de una capa: confeti de puntos impresos (celebración, abundancia): n puntos que caen con lt
export function confeti(lt, n = 40, clave = 'conf', y0 = 300, y1 = 1450) {
  const R = azar('confeti', clave), tonos = [TONO.rosa, TONO.amarillo, TONO.turquesa, TONO.coral, TONO.verde];
  for (let i = 0; i < n; i++) {
    const x = R.r(60, 1020), v = R.r(120, 260), y = y0 + ((R.r(0, y1 - y0) + lt * v) % (y1 - y0)), w = R.r(14, 28), a = R.r(0, TAU) + lt * R.r(-3, 3);
    relleno(aMano(cajaPts(-w / 2, -w / 4, w, w / 2).map(([u, q]) => [x + u * Math.cos(a) - q * Math.sin(a), y + u * Math.sin(a) + q * Math.cos(a)]), 'cf' + i, 0.6), tonos[i % tonos.length]);
  }
}
