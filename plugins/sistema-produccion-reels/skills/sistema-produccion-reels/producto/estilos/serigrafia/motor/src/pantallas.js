// pantallas.js: aparatos e interfaz como piezas de cartel. Una pantalla es un hueco de tinta clara dentro de un cuerpo
// oscuro; lo de dentro (filas, botones, iconos, código) son bandas y pastillas planas, nunca capturas ni texto pequeño.
//
//   movil, portatil, ventana   el aparato y su pantalla; lo de dentro se dibuja en contenido(g, [x0, y0, x1, y1])
//   filas, boton, cursor, barra, icono, codigo   lo que va dentro (o suelto, enorme, como protagonista)
import { lerp, limita } from './base.js';
import { TI, P, tinta, cala, paso, letras, pasada } from './imprenta.js';

/** Un móvil de pie por su centro (h: su alto). o: { cuerpo (cerca), pantalla (claro), contenido(g, caja) } */
export function movil(g, x, y, h, o = {}) {
  const w = h * 0.5, x0 = x - w / 2, y0 = y - h / 2, cuerpo = o.cuerpo || TI.cerca;
  tinta(g, P.rred(x0 + 14, y0 + 18, w, h, w * 0.14), paso(o.sobre || TI.lejos, 1), { canto: false });
  tinta(g, P.rred(x0, y0, w, h, w * 0.14), cuerpo);
  const m = w * 0.06, caja = [x0 + m, y0 + m * 2.2, x0 + w - m, y0 + h - m * 2.2];
  tinta(g, P.rred(caja[0], caja[1], caja[2] - caja[0], caja[3] - caja[1], w * 0.06), o.pantalla || TI.claro, { canto: 1.5 });
  tinta(g, P.rred(x - w * 0.14, y0 + m * 0.7, w * 0.28, m * 0.9, m * 0.45), paso(cuerpo, -1), { canto: false });
  if (o.contenido) { g.save(); g.clip(P.rect(caja[0], caja[1], caja[2] - caja[0], caja[3] - caja[1])); o.contenido(g, caja); g.restore(); }
}
/** Un portátil por el centro de su base (w: su ancho). o: { cuerpo, pantalla, contenido(g, caja) } */
export function portatil(g, x, y, w, o = {}) {
  const h = w * 0.6, x0 = x - w / 2, y0 = y - h - w * 0.05, cuerpo = o.cuerpo || TI.cerca;
  tinta(g, P.rred(x0, y0, w, h, 14), cuerpo);
  const m = w * 0.04, caja = [x0 + m, y0 + m, x0 + w - m, y0 + h - m];
  tinta(g, P.rect(caja[0], caja[1], caja[2] - caja[0], caja[3] - caja[1]), o.pantalla || TI.claro, { canto: 1.5 });
  if (o.contenido) { g.save(); g.clip(P.rect(caja[0], caja[1], caja[2] - caja[0], caja[3] - caja[1])); o.contenido(g, caja); g.restore(); }
  tinta(g, P.poli([[x0 - w * 0.08, y], [x0 + w * 1.08, y], [x0 + w, y - w * 0.05], [x0, y - w * 0.05]]), paso(cuerpo, -1));
  tinta(g, P.rect(x0 - w * 0.08, y - 6, w * 1.16, 12), cuerpo, { canto: false });
}
/** Una ventana de aplicación (o una web, una tarjeta de interfaz) por su esquina de arriba. o: { barra (cerca),
 *  fondo (papel), contenido(g, caja) } */
export function ventana(g, x, y, w, h, o = {}) {
  const barra = o.barra || TI.cerca, bh = Math.max(44, h * 0.1);
  tinta(g, P.rect(x + 16, y + 20, w, h), paso(o.sobre || TI.lejos, 1), { canto: false });
  tinta(g, P.rect(x, y, w, h), barra);
  tinta(g, P.rect(x + 8, y + bh, w - 16, h - bh - 8), o.fondo || TI.papel, { canto: 1.5 });
  [0, 1, 2].forEach((i) => tinta(g, P.circulo(x + 30 + i * 30, y + bh / 2, 9), i === 0 ? TI.acento : paso(barra, -1), { canto: false }));
  if (o.contenido) { const caja = [x + 8, y + bh, x + w - 8, y + h - 8]; g.save(); g.clip(P.rect(caja[0], caja[1], caja[2] - caja[0], caja[3] - caja[1])); o.contenido(g, caja); g.restore(); }
}
/** Filas de «texto» (pastillas planas de largos distintos) dentro de una caja. u de 0 a 1: salen de una en una (cada
 *  una con su pasada). o: { n (5), color, alto (24), destaca (índice en acento) } */
export function filas(g, caja, u = 1, o = {}) {
  const [x0, y0, x1, y1] = caja, n = o.n ?? 5, alto = o.alto ?? 24, gap = (y1 - y0 - 40) / n, w = x1 - x0 - 60;
  for (let i = 0; i < n; i++) {
    const k = limita(u * n - i), largo = w * (0.45 + 0.5 * ((i * 37) % 10) / 10), y = y0 + 30 + i * gap;
    if (k <= 0) continue;
    pasada(g, k, [x0 + 30, y - 4, x0 + 30 + largo, y + alto + 4], () => tinta(g, P.rred(x0 + 30, y, largo, alto, alto / 2), i === o.destaca ? TI.acento : o.color || paso(TI.claro, 1), { canto: false }), { dir: 'derecha', rasqueta: false, cola: 10 });
  }
}
/** Un botón (una pastilla de acento con su texto calado). o: { pulsado (0 a 1: baja y pierde su sombra), color, tam } */
export function boton(g, x, y, w, h, txt, o = {}) {
  const c = o.color || TI.acento, k = o.pulsado ?? 0, d = 12 * (1 - k);
  tinta(g, P.rred(x - w / 2 + 4, y - h / 2 + 12, w, h, h / 2), paso(c, 1));
  tinta(g, P.rred(x - w / 2, y - h / 2 + 12 - d, w, h, h / 2), c);
  if (txt) letras(g, txt.toUpperCase(), x, y + 12 - d, { tam: o.tam ?? h * 0.42, letra: 'rotulo', color: o.texto || TI.cerca, hueco: false, canto: false, max: w * 0.82 });
}
/** El cursor de flecha (s: su alto), en «cerca» con borde de papel. */
export function cursor(g, x, y, s = 90) {
  const pts = [[0, 0], [0, 1], [0.27, 0.76], [0.45, 1.12], [0.6, 1.05], [0.43, 0.7], [0.75, 0.7]].map(([a, b]) => [x + a * s, y + b * s]);
  tinta(g, P.poli(pts), TI.papel, { canto: false, reg: [0, 0] });
  g.save(); g.translate(x, y); g.scale(0.8, 0.8); g.translate(-x + s * 0.07, -y + s * 0.13);
  tinta(g, P.poli(pts), TI.cerca, { canto: false, hueco: false });
  g.restore();
}
/** Una barra de progreso: canal oscuro y relleno de acento que avanza a saltos (frac de 0 a 1). o: { pasos (10) } */
export function barra(g, x, y, w, h, frac, o = {}) {
  const n = o.pasos ?? 10, f = Math.floor(limita(frac) * n + 1e-6) / n;
  tinta(g, P.rred(x, y, w, h, h / 2), o.canal || TI.cerca);
  if (f > 0) tinta(g, P.rred(x + 8, y + 8, (w - 16) * f, h - 16, (h - 16) / 2), o.color || TI.acento, { canto: 1.5 });
  const marcas = new Path2D(); for (let i = 1; i < n; i++) marcas.rect(x + 8 + ((w - 16) * i) / n - 2, y + 8, 4, h - 16);
  tinta(g, marcas, o.canal || TI.cerca, { canto: false, hueco: false, reg: [0, 0] });
}
/** Un icono: disco de tinta y su signo de papel calado. tipo: 'si', 'no', 'mas', 'play', 'alerta', 'estrella',
 *  'corazon', 'reloj', 'casa', 'rayo'. o: { color (acento), signo (papel) } */
export function icono(g, tipo, x, y, r, o = {}) {
  const c = o.color || TI.acento, s = o.signo || TI.papel;
  tinta(g, P.circulo(x + r * 0.08, y + r * 0.1, r), paso(c, 1), { canto: false });
  tinta(g, P.circulo(x, y, r), c);
  const k = r / 100, Q = (pts) => P.poli(pts.map(([a, b]) => [x + a * k, y + b * k]));
  const signo = {
    si: () => P.cinta([[x - 42 * k, y + 2 * k], [x - 12 * k, y + 32 * k], [x + 44 * k, y - 30 * k]], 20 * k),
    no: () => P.junta(P.cinta([[x - 36 * k, y - 36 * k], [x + 36 * k, y + 36 * k]], 20 * k), P.cinta([[x + 36 * k, y - 36 * k], [x - 36 * k, y + 36 * k]], 20 * k)),
    mas: () => P.junta(P.rect(x - 45 * k, y - 10 * k, 90 * k, 20 * k), P.rect(x - 10 * k, y - 45 * k, 20 * k, 90 * k)),
    play: () => Q([[-26, -42], [46, 0], [-26, 42]]),
    alerta: () => P.junta(P.rred(x - 10 * k, y - 50 * k, 20 * k, 66 * k, 10 * k), P.circulo(x, y + 38 * k, 11 * k)),
    estrella: () => Q(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? 24 : 56; return [Math.cos(a) * rr, Math.sin(a) * rr + 4]; })),
    corazon: () => { const p = new Path2D(); p.moveTo(x, y + 44 * k); p.bezierCurveTo(x - 70 * k, y - 4 * k, x - 40 * k, y - 62 * k, x, y - 26 * k); p.bezierCurveTo(x + 40 * k, y - 62 * k, x + 70 * k, y - 4 * k, x, y + 44 * k); return p; },
    reloj: () => { const p = P.anillo(x, y, 40 * k, 54 * k); p.addPath(P.rect(x - 6 * k, y - 34 * k, 12 * k, 40 * k)); p.addPath(P.rect(x - 6 * k, y - 6 * k, 32 * k, 12 * k)); return p; },
    casa: () => Q([[-46, -2], [0, -48], [46, -2], [32, -2], [32, 42], [-32, 42], [-32, -2]]),
    rayo: () => Q([[10, -56], [-34, 8], [-2, 8], [-12, 56], [34, -10], [2, -10]]),
  }[tipo];
  if (signo) tinta(g, signo(), s, { canto: false, regla: tipo === 'reloj' ? 'evenodd' : 'nonzero' });
}
/** Líneas de código (mono), escritas letra a letra con u de 0 a 1; la primera marca de cada línea en acento.
 *  o: { tam (40), color (papel: va sobre oscuro), interlinea } */
export function codigo(g, lineas, x, y, u = 1, o = {}) {
  const tam = o.tam ?? 40, total = lineas.reduce((a, l) => a + l.length, 0);
  let quedan = Math.floor(limita(u) * total);
  lineas.forEach((l, i) => {
    if (quedan <= 0) return;
    const s = l.slice(0, quedan); quedan -= l.length;
    const yy = y + i * tam * (o.interlinea ?? 1.5);
    const [marca, ...resto] = s.split(' ');
    const w = letras(g, marca, x, yy, { tam, letra: 'mono', color: TI.acento, alinea: 'left', espacio: 0, hueco: false, canto: false });
    if (resto.length) letras(g, resto.join(' '), x + w + tam * 0.6, yy, { tam, letra: 'mono', color: o.color || TI.papel, alinea: 'left', espacio: 0, hueco: false, canto: false });
  });
}
