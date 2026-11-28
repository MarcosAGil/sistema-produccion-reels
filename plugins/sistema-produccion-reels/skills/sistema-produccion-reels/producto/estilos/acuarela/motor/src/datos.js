// datos.js: flechas, procesos, cifras y marcas, pintados igual que todo lo demás (los números son de verdad: salen del
// guion o de una fuente, nunca se inventan).
//   flecha(g, puntos, o)                  una flecha de pincel por un camino; la punta, dos toques al final
//   rodea(g, x, y, rx, ry, o)             el pincelazo que rodea algo para señalarlo
//   marca(g, x, y, s, tipo, o)            un sí (palomita) o un no (aspa) de pincel
//   sello(g, texto, x, y, r, o)           el sello bermellón (la cosa del acento): cae con un golpe
//   barras(g, x, y, w, h, valores, o)     barras de aguada que crecen desde la línea de base
//   tarta(g, x, y, r, partes, o)          una tarta de aguadas, porción a porción
//   pasos(g, puntos, o)                   un proceso: manchas numeradas unidas por flechas, con su nota
//   escala(g, x, y, w, o)                 una regla de medida con su marca (como un pluviómetro de cuaderno)
//   bandas(g, x, y, w, h, colores, o)     la paleta como dato: una rampa en bandas (4-6), con sus notas
import { LOOK, limita, tramo, enSerie, curva, carga, suave, lerp, pulso, TAU } from './base.js';
import { trazo, mancha, pluma, lapiz } from './pincel.js';
import { circulo, elipse, rect, arco, suaviza } from './formas.js';
import { nota, medida, titulo } from './texto.js';

/** o: { color (LOOK.tinta2), ancho (16), u (el cuerpo primero, la punta al final), punta (1: tamaño de la punta),
 *  semilla } */
export function flecha(g, pts, o = {}) {
  const u = o.u ?? 1, c = o.color || LOOK.tinta2, an = o.ancho ?? 16;
  if (u <= 0) return;
  trazo(g, pts, { color: c, ancho: an, perfil: 'igual', u: tramo(u, 0, 0.8), alfa: o.alfa ?? 0.66, seco: 0.35, semilla: o.semilla ?? 51 });
  const L = suaviza(pts, 6), b = L[L.length - 1], a = L[Math.max(0, L.length - 5)], ang = Math.atan2(b[1] - a[1], b[0] - a[0]), p = an * 3.2 * (o.punta ?? 1);
  [-1, 1].forEach((s, i) => trazo(g, [[b[0] + Math.cos(ang + s * 2.55) * p, b[1] + Math.sin(ang + s * 2.55) * p], [b[0] + Math.cos(ang) * an * 0.4, b[1] + Math.sin(ang) * an * 0.4]], { color: c, ancho: an * 1.05, perfil: 'pincel', u: tramo(u, 0.78 + i * 0.06, 0.94 + i * 0.06), alfa: o.alfa ?? 0.66, semilla: (o.semilla ?? 51) + 3 + i, cerdas: 3 }));
}

/** Un pincelazo que rodea (x, y): una vuelta y un poco más, que no cierra. o: { color (acento), ancho (12), u, semilla } */
export function rodea(g, x, y, rx, ry, o = {}) {
  const pts = []; for (let i = 0; i <= 30; i++) { const a = -2.2 + (i / 30) * TAU * 1.08; pts.push([x + Math.cos(a) * rx * (1 + 0.05 * Math.sin(i)), y + Math.sin(a) * ry]); }
  trazo(g, pts, { color: o.color || LOOK.acento, ancho: o.ancho ?? 12, perfil: 'punta', u: o.u ?? 1, alfa: 0.6, seco: 0.5, semilla: o.semilla ?? 55 });
}

/** Un sí (tipo 'si') o un no ('no') de pincel, de tamaño s. o: { color (salvia o bermellón), u } */
export function marca(g, x, y, s, tipo = 'si', o = {}) {
  const u = o.u ?? 1;
  if (tipo === 'si') trazo(g, [[x - s * 0.45, y], [x - s * 0.1, y + s * 0.35], [x + s * 0.5, y - s * 0.45]], { color: o.color || LOOK.pig.verde, ancho: s * 0.16, perfil: 'pincel', u, alfa: 0.7, semilla: 57 });
  else { trazo(g, [[x - s * 0.4, y - s * 0.4], [x + s * 0.4, y + s * 0.4]], { color: o.color || LOOK.acento, ancho: s * 0.15, u: tramo(u, 0, 0.55), alfa: 0.7, semilla: 58 }); trazo(g, [[x + s * 0.4, y - s * 0.4], [x - s * 0.4, y + s * 0.4]], { color: o.color || LOOK.acento, ancho: s * 0.15, u: tramo(u, 0.45, 1), alfa: 0.7, semilla: 59 }); }
}

/** El sello: dos aros de bermellón y un texto, girado. Aparece de golpe (u > 0) con un pequeño rebote, como al
 *  estamparlo. o: { u (0: no está; luego cae), giro (-0,12), color (LOOK.acento) } */
export function sello(g, txt, x, y, r, o = {}) {
  const u = o.u ?? 1; if (u <= 0) return;
  const k = 1 + 0.25 * (1 - curva.sale3(tramo(u, 0, 0.35))), c = o.color || LOOK.acento;
  g.save(); g.translate(x, y); g.rotate(o.giro ?? -0.12); g.scale(k, k); g.globalAlpha *= limita(u * 4);
  trazo(g, [...circulo(0, 0, r, 40), [r, 0]], { color: c, ancho: r * 0.08, perfil: 'igual', alfa: 0.72, seco: 0.8, semilla: 61 });
  trazo(g, [...circulo(0, 0, r * 0.8, 40), [r * 0.8, 0]], { color: c, ancho: r * 0.035, perfil: 'igual', alfa: 0.6, seco: 0.8, semilla: 62 });
  medida(g, txt, 0, r * 0.13, { tam: Math.max(32, r * 0.36), alinea: 'center', color: c, halo: false, alfa: 0.9, espacio: '0.08em' });
  g.restore();
}

/** Barras que crecen. (x, y): el pie de la primera a la izquierda (la línea de base); w, h: lo que ocupan. valores: los
 *  números de verdad. o: { u, colores (uno por barra, o uno solo), destaca (índice de la barra en acento), etiquetas
 *  (debajo), textos (encima: el valor ya escrito, «1.200 €») } */
export function barras(g, x, y, w, h, valores, o = {}) {
  const u = o.u ?? 1, n = valores.length, max = Math.max(...valores) || 1, hueco = w / n, an = hueco * 0.62;
  pluma(g, [[x - 20, y], [x + w + 10, y]], { u: tramo(u, 0, 0.25), color: LOOK.tinta2 });
  valores.forEach((v, i) => {
    const k = curva.sale3(enSerie(tramo(u, 0.15, 1), i, n, 0.55)), bh = (v / max) * h * k, bx = x + hueco * i + (hueco - an) / 2;
    const c = i === o.destaca ? LOOK.acento : Array.isArray(o.colores) ? o.colores[i % o.colores.length] : o.colores || LOOK.pig.azul;
    if (bh > 2) mancha(g, [[bx, y - bh], [bx + an, y - bh], [bx + an, y], [bx, y]].flatMap((p, j, A) => { const q = A[(j + 1) % 4], r = []; for (let s = 0; s < 6; s++) r.push([lerp(p[0], q[0], s / 6), lerp(p[1], q[1], s / 6)]); return r; }), { color: c, alfa: 0.6, tiembla: 2.5, semilla: 70 + i, desde: [bx + an / 2, y], luz: [bx + an * 0.2, y - bh, an * 0.8] });
    if (o.etiquetas) nota(g, o.etiquetas[i], bx + an / 2, y + 66, { tam: 52, alinea: 'center', u: tramo(k, 0.2, 0.8) });
    if (o.textos && k > 0.6) medida(g, o.textos[i], bx + an / 2, y - bh - 26, { alinea: 'center', u: tramo(k, 0.6, 1), tam: 44 });
  });
}

/** Una tarta. partes: fracciones que suman 1 (de verdad). o: { u, colores, destaca, textos (uno por porción, en su
 *  sitio) } */
export function tarta(g, x, y, r, partes, o = {}) {
  const u = o.u ?? 1, cols = o.colores || [LOOK.pig.azul, LOOK.pig.ocre, LOOK.pig.salvia, LOOK.pig.rosa, LOOK.pig.lila];
  lapiz(g, circulo(x, y, r, 40), { cerrado: true, u: tramo(u, 0, 0.3) });
  let a0 = -Math.PI / 2;
  partes.forEach((p, i) => {
    const a1 = a0 + p * TAU, k = enSerie(tramo(u, 0.1, 1), i, partes.length, 0.3), pts = [[x, y]];
    for (let j = 0; j <= 24; j++) pts.push([x + Math.cos(lerp(a0, a1, j / 24)) * r, y + Math.sin(lerp(a0, a1, j / 24)) * r]);
    const c = i === o.destaca ? LOOK.acento : cols[i % cols.length], am = (a0 + a1) / 2;
    mancha(g, pts, { color: c, alfa: 0.58, u: k, tiembla: 3, semilla: 80 + i, desde: [x + Math.cos(am) * r * 0.5, y + Math.sin(am) * r * 0.5] });
    if (o.textos && o.textos[i]) medida(g, o.textos[i], x + Math.cos(am) * r * 0.62, y + Math.sin(am) * r * 0.62 + 16, { alinea: 'center', u: tramo(k, 0.6, 1) });
    a0 = a1;
  });
}

/** Un proceso: en cada punto, una mancha redonda con su número; entre uno y otro, una flecha curva; debajo, su nota.
 *  o: { u (se pintan en orden), textos, colores, activo (índice en acento), radio (70) } */
export function pasos(g, puntos, o = {}) {
  const u = o.u ?? 1, n = puntos.length, r = o.radio ?? 70, cols = o.colores || [LOOK.pig.azul, LOOK.pig.salvia, LOOK.pig.ocre, LOOK.pig.lila];
  puntos.forEach(([x, y], i) => {
    const k = enSerie(u, i, n, 0.25);
    if (k <= 0) return;
    if (i > 0) {
      const [px, py] = puntos[i - 1], d = Math.hypot(x - px, y - py), ux = (x - px) / d, uy = (y - py) / d;
      flecha(g, arco(px + ux * r * 1.25, py + uy * r * 1.25, x - ux * r * 1.3, y - uy * r * 1.3, -0.18), { u: tramo(k, 0, 0.45), ancho: 11, semilla: 90 + i });
    }
    mancha(g, circulo(x, y, r), { color: i === o.activo ? LOOK.acento : cols[i % cols.length], alfa: 0.55, u: tramo(k, 0.3, 0.85), tiembla: 3, semilla: 95 + i, luz: [x - r * 0.4, y - r * 0.4, r] });
    titulo(g, String(i + 1), x, y + r * 0.3, { tam: r * 0.85, alinea: 'center', u: tramo(k, 0.6, 0.9), halo: false });
    if (o.textos && o.textos[i]) nota(g, o.textos[i], x, y + r + 66, { alinea: 'center', tam: 54, u: tramo(k, 0.65, 1) });
  });
}

/** Una regla de medida, de x a x + w a la altura y: la línea de pluma, sus marcas con su texto y una gota que se
 *  coloca en el valor (de 0 a 1). o: { marcas (['0', '500', '1.000']), valor, u, titulo (una medida encima),
 *  color (la gota) } */
export function escala(g, x, y, w, o = {}) {
  const u = o.u ?? 1, m = o.marcas || ['0', '', '', '', ''], n = m.length - 1, v = (o.valor ?? 0.5) * curva.sale3(tramo(u, 0.45, 1));
  if (o.titulo) medida(g, o.titulo, x, y - 90, { u: tramo(u, 0, 0.4), tam: 44 });
  pluma(g, [[x, y], [x + w, y]], { u: tramo(u, 0, 0.4) });
  m.forEach((t, i) => {
    const px = x + (w * i) / n, k = tramo(u, 0.15 + (i / n) * 0.3, 0.3 + (i / n) * 0.3);
    pluma(g, [[px, y - 12], [px, y + 12]], { u: k, grosor: 2.6 });
    if (t) medida(g, t, px, y + 64, { alinea: 'center', u: k, tam: 44, alfa: 0.7 });
  });
  trazo(g, [[x, y - 6], [x + w * v, y - 6]], { color: o.color || LOOK.pig.azul, ancho: 14, perfil: 'igual', u: v > 0 ? 1 : 0, alfa: 0.55, semilla: 99, seco: 0.2 });
  if (u > 0.45) { const gx = x + w * v, gy = y - 46; mancha(g, [[gx, gy - 30], ...circulo(gx, gy + 6, 18, 20).filter(([, py]) => py > gy - 2), [gx, gy - 30]], { color: o.color || LOOK.pig.azul, alfa: 0.75, tiembla: 1, semilla: 98 }); }
}

/** La paleta como dato: bandas de color de izquierda a derecha (una rampa en 4-6 pasos, nunca un degradado). o: { u,
 *  textos (debajo de cada banda), vertical (true: de arriba abajo) } */
export function bandas(g, x, y, w, h, colores, o = {}) {
  const u = o.u ?? 1, n = colores.length;
  colores.forEach((c, i) => {
    const k = enSerie(u, i, n, 0.6), vx = o.vertical ? x : x + (w * i) / n, vy = o.vertical ? y + (h * i) / n : y, vw = o.vertical ? w : w / n + 8, vh = o.vertical ? h / n + 8 : h;
    mancha(g, rect(vx, vy, vw, vh, 4), { color: c, alfa: 0.62, u: k, tiembla: 4, semilla: 110 + i, desde: [vx, vy + vh / 2] });
    if (o.textos && o.textos[i]) nota(g, o.textos[i], o.vertical ? x + w + 30 : vx + vw / 2 - 4, o.vertical ? vy + vh / 2 + 18 : y + h + 62, { tam: 50, alinea: o.vertical ? 'left' : 'center', u: tramo(k, 0.5, 1) });
  });
}
