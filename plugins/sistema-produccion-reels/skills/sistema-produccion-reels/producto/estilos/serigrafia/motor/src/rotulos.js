// rotulos.js: la tipografía de cartel y los signos. Letra condensada enorme (Anton) para nombres y cifras, rótulos
// espaciados en mayúscula (Montserrat Bold), la banda de información oscura, la ficha con su perforado, flechas, rutas
// de trazos que se estampan, procesos, barras, quesitos, sellos y anillos de foco.
// Todo lo que sale lo hace con una pasada (u de 0 a 1, lineal) o de golpe (un sello): nada se desvanece.
import { limita, lerp } from './base.js';
import { TI, P, tinta, letras, mide, pasada, legible, paso } from './imprenta.js';

/** Un titular de cartel (Anton, mayúsculas). o: { tam (150), color (si no, el que mejor se lee sobre o.sobre),
 *  sobre (la tinta de debajo), u (0 a 1: lo imprime una rasqueta de izquierda a derecha), alinea, max } */
export function titular(g, txt, x, y, o = {}) {
  const tam = o.tam ?? 150, T = String(txt).toUpperCase(), color = o.color || legible(o.sobre || TI.cielo, ['papel', 'acento', 'cerca']);
  const w = Math.min(o.max || 1e9, mide(g, T, { tam })), al = o.alinea || 'center', x0 = al === 'left' ? x : al === 'right' ? x - w : x - w / 2;
  pasada(g, o.u ?? 1, [x0 - 20, y - tam * 0.62, x0 + w + 20, y + tam * 0.62], () => letras(g, T, x, y, { tam, color, alinea: al, max: o.max }), { dir: 'derecha', color, cola: 20, rasqueta: o.rasqueta });
  return w;
}
/** Un rótulo espaciado (Montserrat Bold, mayúsculas, 44 px como poco). o: { tam (44), color, fondo (una banda de
 *  tinta detrás, como una pestaña), u, alinea } */
export function etiqueta(g, txt, x, y, o = {}) {
  const tam = Math.max(44, o.tam ?? 44), T = String(txt).toUpperCase(), al = o.alinea || 'center';
  const w = mide(g, T, { tam, letra: 'rotulo' }), x0 = al === 'left' ? x : al === 'right' ? x - w : x - w / 2;
  const color = o.color || (o.fondo ? legible(o.fondo, ['papel', 'cerca', 'acento']) : legible(o.sobre || TI.papel, ['cerca', 'papel', 'acento']));
  pasada(g, o.u ?? 1, [x0 - 40, y - tam, x0 + w + 40, y + tam], () => {
    if (o.fondo) tinta(g, P.rect(x0 - tam * 0.5, y - tam * 0.85, w + tam, tam * 1.7), o.fondo);
    letras(g, T, x, y + tam * 0.04, { tam, letra: 'rotulo', color, alinea: al, canto: !o.fondo });
  }, { dir: 'derecha', color: o.fondo || color, cola: 12, rasqueta: o.rasqueta ?? false });
  return w;
}
const formato = (n, dec) => { const [e, d] = Math.abs(n).toFixed(dec).split('.'); return (n < 0 ? '−' : '') + e.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (d ? ',' + d : ''); };
/** Una cifra enorme (Anton) que cuenta. o: { tam (260), u (0 a 1: cuenta desde o.desde), desde (0), decimales,
 *  antes ('' : un signo delante, más pequeño), despues ('€', '%', 'km'...), color (acento), alinea } */
export function cifra(g, valor, x, y, o = {}) {
  const tam = o.tam ?? 260, u = o.u ?? 1, n = lerp(o.desde ?? 0, valor, limita(u)), dec = o.decimales ?? 0;
  const txt = formato(u >= 1 ? valor : (dec ? n : Math.round(n)), dec), color = o.color || TI.acento, pe = tam * 0.42;
  const wn = mide(g, txt, { tam }), wa = o.antes ? mide(g, o.antes, { tam: pe }) + tam * 0.06 : 0, wd = o.despues ? mide(g, o.despues, { tam: pe }) + tam * 0.06 : 0;
  const total = wa + wn + wd, al = o.alinea || 'center', x0 = al === 'left' ? x : al === 'right' ? x - total : x - total / 2;
  if (o.antes) letras(g, o.antes, x0, y - tam * 0.2, { tam: pe, color, alinea: 'left' });
  letras(g, txt, x0 + wa, y, { tam, color, alinea: 'left' });
  if (o.despues) letras(g, o.despues, x0 + wa + wn + tam * 0.06, y - tam * 0.2, { tam: pe, color, alinea: 'left' });
  return total;
}
/** La ficha: un panel oscuro con rótulos y valores que se imprimen de uno en uno, el perforado de papel y una regla de
 *  acento bajo el valor principal. filas: [{ etiqueta, valor, grande }]. o: { t, t0 (cuándo empieza), paso (0,35 s
 *  entre filas), fondo (cerca), alto (si no, lo que pidan las filas) } Devuelve el alto. */
export function ficha(g, x, y, w, filas, o = {}) {
  const fondo = o.fondo || TI.cerca, t = o.t ?? 99, t0 = o.t0 ?? 0, pp = o.paso ?? 0.35, pad = 44;
  const altos = filas.map((f) => (f.grande ? 270 : 190)), h = o.alto ?? pad * 2 + altos.reduce((a, b) => a + b, 0) + 40;
  pasada(g, limita((t - t0) / 0.3), [x, y, x + w, y + h], () => tinta(g, P.rect(x, y, w, h), fondo), { dir: 'abajo', color: fondo, rasqueta: false, cola: 18 });
  const claro = legible(fondo, ['papel', 'claro']);
  let yy = y + pad;
  filas.forEach((f, i) => {
    const ti = t0 + 0.3 + i * pp, u = limita((t - ti) / 0.22);
    if (u > 0) {
      pasada(g, u, [x + pad - 10, yy - 10, x + w - pad + 10, yy + altos[i] - 10], () => {
        letras(g, String(f.etiqueta).toUpperCase(), x + pad, yy + 26, { tam: 44, letra: 'rotulo', color: claro, alinea: 'left', canto: false, max: w - pad * 2 });
        letras(g, String(f.valor).toUpperCase(), x + pad, yy + (f.grande ? 160 : 118), { tam: f.grande ? 160 : 96, color: f.grande ? TI.acento : claro, alinea: 'left', max: w - pad * 2 });
        if (f.grande) tinta(g, P.rect(x + pad, yy + altos[i] - 22, w - pad * 2, 10), TI.acento, { canto: false });
      }, { dir: 'derecha', rasqueta: false, cola: 16 });
    }
    if (i === 0) { const p = new Path2D(); for (let px = x + pad; px < x + w - pad; px += 26) { p.moveTo(px + 5, yy + altos[0] - 6); p.arc(px, yy + altos[0] - 6, 5, 0, Math.PI * 2); } if (u > 0) tinta(g, p, TI.papel, { canto: false, hueco: false }); }
    yy += altos[i];
  });
  return h;
}
/** La banda de información a lo ancho (la que cierra un cartel abajo): columnas de rótulo + valor, de izquierda a
 *  derecha. items: [{ etiqueta, valor }]. o: { alto (250), t, t0, paso (0,25), fondo (cerca) } */
export function banda(g, y, items, o = {}) {
  const alto = o.alto ?? 250, fondo = o.fondo || TI.cerca, t = o.t ?? 99, t0 = o.t0 ?? 0, pp = o.paso ?? 0.25;
  pasada(g, limita((t - t0) / 0.35), [-700, y, 1780, y + alto], () => tinta(g, P.rect(-700, y, 2480, alto), fondo), { dir: 'derecha', color: fondo, cola: 20 });
  const claro = legible(fondo, ['papel', 'claro']), anchos = items.map((it) => Math.max(mide(g, String(it.valor).toUpperCase(), { tam: 110 }), mide(g, String(it.etiqueta).toUpperCase(), { tam: 44, letra: 'rotulo' })) + 30);
  const sobra = (1080 - 120 - anchos.reduce((a, b) => a + b, 0)) / Math.max(1, items.length - 1);
  let x = 60;
  items.forEach((it, i) => {
    const u = limita((t - (t0 + 0.35 + i * pp)) / 0.2);
    if (u > 0) pasada(g, u, [x - 10, y, x + anchos[i] + 10, y + alto], () => {
      letras(g, String(it.etiqueta).toUpperCase(), x, y + 62, { tam: 44, letra: 'rotulo', color: claro, alinea: 'left', canto: false });
      letras(g, String(it.valor).toUpperCase(), x, y + 160, { tam: 110, color: i === (o.destaca ?? 0) ? TI.acento : claro, alinea: 'left' });
    }, { dir: 'derecha', rasqueta: false, cola: 12 });
    if (i && u > 0) tinta(g, P.rect(x - sobra / 2 - 3, y + 40, 6, alto - 80), paso(fondo, -1), { canto: false });
    x += anchos[i] + sobra;
  });
}
/** Una flecha de bloque (cuerpo y punta, rellenos) de (x0, y0) a (x1, y1). o: { u (crece), grosor (34), color } */
export function flecha(g, x0, y0, x1, y1, o = {}) {
  const u = limita(o.u ?? 1); if (u <= 0) return;
  const gr = o.grosor ?? 34, ex = lerp(x0, x1, u), ey = lerp(y0, y1, u), a = Math.atan2(ey - y0, ex - x0), cab = gr * 1.7, l = Math.hypot(ex - x0, ey - y0);
  const bx = ex - Math.cos(a) * Math.min(cab, l), by = ey - Math.sin(a) * Math.min(cab, l), nx = -Math.sin(a), ny = Math.cos(a);
  const p = P.poli([[x0 + nx * gr / 2, y0 + ny * gr / 2], [bx + nx * gr / 2, by + ny * gr / 2], [bx + nx * gr * 1.1, by + ny * gr * 1.1], [ex, ey], [bx - nx * gr * 1.1, by - ny * gr * 1.1], [bx - nx * gr / 2, by - ny * gr / 2], [x0 - nx * gr / 2, y0 - ny * gr / 2]]);
  tinta(g, p, o.color || TI.acento);
}
/** Una ruta de trazos que se estampan uno a uno (una línea de reparto, un recorrido, un orden). pts: los puntos.
 *  o: { u (de 0 a 1: cuántos trazos ya están), trazo (34), hueco (22), grosor (14), color, inicio y fin (true:
 *  marca de salida y de llegada) } */
export function ruta(g, pts, o = {}) {
  const tr = o.trazo ?? 34, hu = o.hueco ?? 22, gr = o.grosor ?? 14, color = o.color || TI.acento;
  const seg = []; let L = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push([L, l, pts[i - 1], pts[i]]); L += l; }
  const en = (d) => { for (const [s, l, a, b] of seg) if (d <= s + l) { const k = (d - s) / l; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; } return pts[pts.length - 1]; };
  const hasta = limita(o.u ?? 1) * L, p = new Path2D();
  for (let d = 0; d + tr <= hasta + 0.01; d += tr + hu) { const a = en(d), m = en(d + tr / 2), b = en(d + tr); p.addPath(P.cinta([a, m, b], gr)); }
  tinta(g, p, color, { canto: 1.5 });
  if (o.inicio !== false) tinta(g, P.anillo(pts[0][0], pts[0][1], gr * 0.8, gr * 1.8), TI.cerca, { regla: 'evenodd' });
  if (o.fin !== false && (o.u ?? 1) >= 1) { const [fx, fy] = pts[pts.length - 1]; tinta(g, P.circulo(fx, fy, gr * 2.2), TI.cerca); tinta(g, P.circulo(fx, fy, gr * 1.1), color, { canto: false }); }
}
/** Un proceso: pasos numerados (discos con su número en Anton) unidos por una ruta. puntos: [[x, y], ...]. o: { u (de 0
 *  a 1: avanza paso a paso), nombres: ['...'] (rótulo bajo cada paso), r (70), color (acento para el paso en curso) } */
export function proceso(g, puntos, o = {}) {
  const n = puntos.length, u = limita(o.u ?? 1), r = o.r ?? 70, hecho = u * (n - 1);
  ruta(g, puntos, { u, inicio: false, fin: false, color: o.linea || TI.cerca, trazo: 26, hueco: 16, grosor: 12 });
  puntos.forEach(([x, y], i) => {
    if (i > hecho + 0.001) return;
    const actual = i === Math.floor(hecho + 0.001), c = actual ? o.color || TI.acento : TI.cerca;
    tinta(g, P.circulo(x + 8, y + 10, r), paso(TI.lejos, 1), { canto: false });
    tinta(g, P.circulo(x, y, r), c);
    letras(g, String(i + 1), x, y + r * 0.06, { tam: r * 1.2, color: legible(c, ['papel', 'cerca']) });
    if (o.nombres && o.nombres[i]) etiqueta(g, o.nombres[i], x, y + r + 56, { tam: 44, sobre: o.sobre });
  });
}
/** Barras: crecen desde la base (y) con una pasada hacia arriba, una detrás de otra. valores de 0 a 1 (o con max).
 *  o: { u, destaca (índice en acento), color, max, etiquetas: ['...'] (debajo), separacion (0,35 del ancho) } */
export function barras(g, x, y, w, h, valores, o = {}) {
  const n = valores.length, sep = o.separacion ?? 0.35, bw = w / (n + (n - 1) * sep), max = o.max ?? Math.max(...valores), u = limita(o.u ?? 1);
  valores.forEach((v, i) => {
    const k = limita(u * n * 1.3 - i * 1.1), bh = (h * v) / max, bx = x + i * bw * (1 + sep), c = i === o.destaca ? TI.acento : o.color || TI.medio;
    if (k > 0) pasada(g, k, [bx - 4, y - bh - 4, bx + bw + 4, y], () => {
      tinta(g, P.rect(bx, y - bh, bw, bh), c);
      tinta(g, P.rect(bx + bw * 0.62, y - bh, bw * 0.38, bh), paso(c, 1), { canto: false });
      tinta(g, P.rect(bx, y - bh, bw, Math.min(26, bh * 0.2)), paso(c, -1), { canto: false });
    }, { dir: 'arriba', rasqueta: false, cola: 14 });
    if (o.etiquetas && o.etiquetas[i]) letras(g, String(o.etiquetas[i]).toUpperCase(), bx + bw / 2, y + 50, { tam: 44, letra: 'rotulo', color: o.texto || TI.cerca, canto: false });
  });
  tinta(g, P.rect(x - 30, y - 4, w + 60, 12), TI.cerca, { canto: false });
}
/** Un quesito: el todo en una tinta y la parte (frac de 0 a 1) en acento, con un anillo de papel alrededor. o: {
 *  color, parte, texto (en el centro, sobre un disco calado) } */
export function quesito(g, x, y, r, frac, o = {}) {
  tinta(g, P.anillo(x, y, r * 1.06, r * 1.13), TI.papel, { regla: 'evenodd', canto: false });
  tinta(g, P.circulo(x, y, r), o.color || TI.medio);
  if (frac > 0) tinta(g, P.sector(x, y, r, 0, Math.PI * 2 * limita(frac)), o.parte || TI.acento);
  if (o.texto) { tinta(g, P.circulo(x, y, r * 0.46), TI.papel, { canto: false }); letras(g, o.texto, x, y + r * 0.03, { tam: r * 0.42, color: TI.cerca, max: r * 0.8 }); }
}
/** Un sello de goma (redondo, con dos anillos y una palabra), un poco girado. o: { color, giro (-0,12), escala (para
 *  el golpe de prensa: prensa(t, t0)), tam } */
export function sello(g, txt, x, y, r, o = {}) {
  const c = o.color || TI.acento;
  g.save(); g.translate(x, y); g.rotate(o.giro ?? -0.12); g.scale(o.escala ?? 1, o.escala ?? 1);
  tinta(g, P.anillo(0, 0, r * 0.86, r), c, { regla: 'evenodd' });
  tinta(g, P.anillo(0, 0, r * 0.7, r * 0.76), c, { regla: 'evenodd', canto: false });
  letras(g, String(txt).toUpperCase(), 0, r * 0.03, { tam: o.tam ?? r * 0.5, color: c, max: r * 1.25 });
  g.restore();
}
/** Anillos de foco alrededor de algo (los del sol del cartel): aparecen uno a uno con u. o: { n (3), color (papel),
 *  grosor (12), separacion (26) } */
export function foco(g, x, y, r, o = {}) {
  const n = o.n ?? 3, u = limita(o.u ?? 1), gr = o.grosor ?? 12, sep = o.separacion ?? 26;
  for (let i = 0; i < n; i++) if (u * n > i) { const R = r + i * (gr + sep); tinta(g, P.anillo(x, y, R, R + gr), o.color || TI.papel, { regla: 'evenodd', canto: false }); }
}
/** Un subrayado de acento que imprime una rasqueta (de x0 a x1 en y). o: { u, grosor (18), color } */
export function subraya(g, x0, x1, y, o = {}) {
  const gr = o.grosor ?? 18;
  pasada(g, o.u ?? 1, [x0 - 10, y - gr, x1 + 10, y + gr], () => tinta(g, P.rect(x0, y - gr / 2, x1 - x0, gr), o.color || TI.acento), { dir: 'derecha', rasqueta: false, cola: 10 });
}
