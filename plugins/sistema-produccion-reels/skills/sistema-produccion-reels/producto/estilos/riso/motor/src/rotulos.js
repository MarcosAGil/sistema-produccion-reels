// rotulos.js: texto, cifras y signos del look riso (rótulos, etiquetas, flechas, procesos, gráficas, lupa).
// Las letras son Nunito 900 impresa en tinta llena; el titular de cartel, Anton. Todo DENTRO de una capa, salvo
// encima() y lupa(), que imprimen su propia hojita sobre lo que ya hay en el fotograma.
//
//   etiqueta(texto, x, y, tam, { fondo, sombra, letras, rot, s, frac })   tira amarilla sobre un taco rosa (la de la fuente)
//   tarjeta(texto, x, y, tam, { borde, letras, rot, s, frac })            tarjeta de papel con borde turquesa de pincel
//   titular(texto, x, y, tam, { tonos, eco, letra, align, frac, rot })    titular de cartel con su eco desplazado en otra tinta
//   cifra(valor, x, y, tam, { desde, u, decimales, antes, despues, tonos, eco })  una cifra enorme que cuenta
//   sello(x, y, r, texto, { tono, rot, s })                               un sello redondo que cae (s: 0 a 1 con rebote)
//   flecha(P, tono, { w, frac, punta })                                   flecha de pincel por los puntos P, se escribe con frac
//   proceso(pasos, { u, tono, tonoFlecha, r })                            pasos numerados unidos por flechas; u: 0 a 1
//   barras(x0, y0, w, h, valores, { u, tonos, max, etiquetas })           barras que crecen (y0 es la base)
//   quesito(x, y, r, parte, { tono, fondo, u })                           un anillo con su parte (0 a 1)
//   subraya(x0, y, w, { tono, frac, alto })                               el trazo de rotulador que se sobreimprime bajo un texto
//   encima(caja, fn, trama)                                               imprime fn en una hojita sobre el fotograma
//   lupa(x, y, r, fn, { zoom })                                           un círculo que enseña fn más grande y con trama gorda
import { E, TAU, clamp, lerp, curva, suaviza, dist, elipsePts, arcoPts, caja as cajaDe } from './base.js';
import { TONO, TRAMA, oscurece, aclara, relleno, trazo, borde, aro, circ, poli, rect, aMano, cajaPts, anilloPts, letras, anchoLetras, hoja, finHoja, impreso, recorta, suelta, LETRA, LETRA_CARTEL, LETRA_MONO } from './imprenta.js';

const escala = (x, y, s, rot, P) => P.map(([u, v]) => [x + (u * Math.cos(rot) - v * Math.sin(rot)) * s, y + (u * Math.sin(rot) + v * Math.cos(rot)) * s]);

export function etiqueta(texto, x, y, tam, o = {}) {
  const s = o.s ?? 1; if (s <= 0.01) return;
  const w = anchoLetras(texto, tam) + tam * 0.9, h = tam * 1.5, rot = o.rot ?? -0.04, k = o.clave ?? 'tag' + texto;
  relleno(aMano(escala(x, y, s, rot, cajaPts(-w / 2 + 12, -h / 2 + 14, w, h)), k + 'sh', 1.2), o.sombra ?? { rosa: 0.75 });
  relleno(aMano(escala(x, y, s, rot, cajaPts(-w / 2, -h / 2, w, h)), k, 1.2), o.fondo ?? TONO.amarillo);
  if (s > 0.6) letras(texto, x, y + tam * 0.36 * s, tam * s, o.letras ?? TONO.azul, { align: 'center', key: k + 't', frac: o.frac, rot });
}
export function tarjeta(texto, x, y, tam, o = {}) {
  const s = o.s ?? 1; if (s <= 0.01) return;
  const w = anchoLetras(texto, tam) + tam * 1.0, h = tam * 1.6, rot = o.rot ?? 0.012, k = o.clave ?? 'card' + texto, P = escala(x, y, s, rot, cajaPts(-w / 2, -h / 2, w, h));
  relleno(aMano(P, k, 1.2), o.fondo ?? {});
  borde(P, k + 'r', { tones: o.borde ?? TONO.turquesa, w: 6, amt: 1.2, rough: 0.45 });
  if (s > 0.6) letras(texto, x, y + tam * 0.36 * s, tam * s, o.letras ?? TONO.azul, { align: 'center', key: k + 't', frac: o.frac, rot });
}
// un titular de cartel: el texto en su tinta y, desplazado abajo a la derecha, su eco en otra (como una doble pasada)
export function titular(texto, x, y, tam, o = {}) {
  const letra = o.letra ?? LETRA_CARTEL, eco = o.eco === undefined ? TONO.rosa : o.eco, d = tam * 0.06, k = o.clave ?? 'tit' + texto;
  if (eco) letras(texto, x + d, y + d, tam, eco, { letra, align: o.align ?? 'center', frac: o.frac, knock: false, key: k + 'e', rot: o.rot });
  letras(texto, x, y, tam, o.tonos ?? TONO.azul, { letra, align: o.align ?? 'center', frac: o.frac, knock: o.knock ?? false, key: k, rot: o.rot });
}
export function cifra(valor, x, y, tam, o = {}) {
  const u = clamp(o.u ?? 1), v = lerp(o.desde ?? 0, valor, curva.sale(u)), dec = o.decimales ?? 0;
  const txt = (o.antes ?? '') + v.toLocaleString('es-ES', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + (o.despues ?? '');
  titular(txt, x, y, tam, { tonos: o.tonos ?? TONO.azul, eco: o.eco === undefined ? TONO.amarillo : o.eco, letra: o.letra ?? LETRA_CARTEL, align: o.align ?? 'center', clave: o.clave ?? 'cifra' });
  return txt;
}
export function sello(x, y, r, texto, o = {}) {
  const s = o.s ?? 1; if (s <= 0.01) return;
  const t = o.tono ?? TONO.rosa, rot = o.rot ?? -0.18, R = r * s, k = o.clave ?? 'sello' + texto;
  aro(x, y, R, k + 'a', { tones: t, w: R * 0.07, amt: 1.5 });
  aro(x, y, R * 0.8, k + 'b', { tones: t, w: R * 0.03, amt: 1.2, double: false });
  const tam = Math.min(R * 0.42, (R * 1.3) / Math.max(1, anchoLetras(texto, 100) / 100));
  if (s > 0.5) letras(texto, x, y + tam * 0.36, tam, t, { align: 'center', knock: false, key: k + 't', rot });
}
// una flecha de pincel por los puntos P (se suavizan): el cuerpo se escribe con frac y la punta llega al final
export function flecha(P, tono = TONO.oscuro, o = {}) {
  const w = o.w ?? 16, frac = clamp(o.frac ?? 1), k = o.clave ?? 'fl' + Math.round(P[0][0] + P[0][1]);
  const Q = P.length > 2 ? suaviza(P, 10) : P;
  if (frac <= 0) return;
  trazo(Q, tono, { w, frac, taper: 0, amt: 0.8, key: k, knock: true, rough: 0.2 });
  if (o.punta === false || frac < 0.96) return;
  const a = Q[Q.length - 1], b = Q[Math.max(0, Q.length - 4)], ang = Math.atan2(a[1] - b[1], a[0] - b[0]), L = w * 2.6;
  relleno(aMano([[a[0] + Math.cos(ang) * L * 0.55, a[1] + Math.sin(ang) * L * 0.55], [a[0] + Math.cos(ang + 2.4) * L, a[1] + Math.sin(ang + 2.4) * L], [a[0] + Math.cos(ang - 2.4) * L, a[1] + Math.sin(ang - 2.4) * L]], k + 'p', 0.6), tono);
}
// pasos de un proceso: [{ x, y, texto }], numerados en círculos y unidos por flechas que se escriben en orden (u: 0 a 1)
export function proceso(pasos, o = {}) {
  const u = clamp(o.u ?? 1) * pasos.length, r = o.r ?? 62, t = o.tono ?? TONO.turquesa, tf = o.tonoFlecha ?? TONO.oscuro;
  pasos.forEach((p, i) => {
    const ui = clamp(u - i); if (ui <= 0) return;
    if (i > 0) { const a = pasos[i - 1], d = dist([a.x, a.y], [p.x, p.y]), ux = (p.x - a.x) / d, uy = (p.y - a.y) / d; flecha([[a.x + ux * (r + 14), a.y + uy * (r + 14)], [p.x - ux * (r + 30), p.y - uy * (r + 30)]], tf, { w: 12, frac: clamp(ui * 2.2), clave: 'proc' + i }); }
    const s = curva.rebote(clamp(ui * 2.2 - 0.6)); if (s <= 0.01) return;
    relleno(aMano(elipsePts(p.x, p.y, r * s, r * s, 0, 26), 'pc' + i, 0.8), p.tono ?? t);
    aro(p.x, p.y, r * s, 'pa' + i, { tones: oscurece(p.tono ?? t, 0.35), w: 7, double: false });
    if (s > 0.7) letras(String(i + 1), p.x, p.y + r * 0.36, r * 1.0, {}, { align: 'center', key: 'pn' + i });
    if (p.texto && s > 0.7) letras(p.texto, p.x + (p.lado ?? 0) * (r + 24), p.y + r + 62 * (p.lado ? 0 : 1) + (p.lado ? 14 : 0), o.tam ?? 44, TONO.oscuro, { align: p.lado > 0 ? 'left' : p.lado < 0 ? 'right' : 'center', key: 'pt' + i });
  });
}
export function barras(x0, y0, w, h, valores, o = {}) {
  const n = valores.length, max = o.max ?? Math.max(...valores), hueco = w / n, ancho = hueco * 0.62, u = clamp(o.u ?? 1) * n;
  const tonos = o.tonos ?? [TONO.turquesa, TONO.rosa, TONO.amarillo, TONO.verde, TONO.coral];
  trazo([[x0 - 20, y0], [x0 + w + 20, y0]], TONO.oscuro, { w: 8, amt: 0.6, key: 'bje', knock: true });
  valores.forEach((v, i) => {
    const ui = curva.sale(clamp(u - i * 0.7)), bh = (v / max) * h * ui, x = x0 + i * hueco + (hueco - ancho) / 2, t = tonos[i % tonos.length];
    if (bh < 2) return;
    relleno(aMano(cajaPts(x, y0 - bh, ancho, bh), 'bar' + i, 1), t);
    relleno(aMano(cajaPts(x + ancho * 0.66, y0 - bh, ancho * 0.34, bh), 'bars' + i, 0.6), oscurece(t, 0.25));
    if (o.etiquetas && o.etiquetas[i] && ui > 0.9) letras(o.etiquetas[i], x + ancho / 2, y0 - bh - 22, o.tam ?? 46, TONO.oscuro, { align: 'center', key: 'bl' + i });
    if (o.nombres && o.nombres[i]) letras(o.nombres[i], x + ancho / 2, y0 + 58, o.tam ?? 40, TONO.oscuro, { align: 'center', key: 'bn' + i });
  });
}
export function quesito(x, y, r, parte, o = {}) {
  const u = clamp(o.u ?? 1), a1 = -Math.PI / 2 + TAU * clamp(parte) * curva.sale(u), g = r * 0.36;
  relleno((c) => { c.arc(x, y, r, 0, TAU); c.moveTo(x + r - g, y); c.arc(x, y, r - g, 0, TAU, true); }, o.fondo ?? aclara(TONO.gris, 0.1), { rule: 'evenodd' });
  if (a1 > -Math.PI / 2 + 0.01) relleno((c) => { c.arc(x, y, r + 4, -Math.PI / 2, a1); c.arc(x, y, r - g - 4, a1, -Math.PI / 2, true); c.closePath(); }, o.tono ?? TONO.rosa);
  aro(x, y, r, 'qa', { tones: TONO.oscuro, w: 6, double: false, amt: 1 });
}
// el rotulador: una franja gruesa que se SOBREIMPRIME (lo de debajo cambia de color, no se tapa)
export function subraya(x0, y, w, o = {}) {
  const frac = clamp(o.frac ?? 1); if (frac <= 0) return;
  trazo([[x0, y], [x0 + w, y - 6]], o.tono ?? TONO.amarillo, { w: o.alto ?? 34, frac, rough: 0.35, amt: 1.5, key: o.clave ?? 'sub' + Math.round(x0 + y) });
}
// imprime fn en una hojita propia sobre lo que ya enseña el fotograma (rótulos que flotan sobre un plano ya impreso,
// una pieza que tiene que ir con otra trama). caja: [x0, y0, x1, y1] en coordenadas del mundo
export function encima(cj, fn, trama = TRAMA.fina) {
  const m = E.g.getTransform(), P = [[cj[0], cj[1]], [cj[2], cj[1]], [cj[2], cj[3]], [cj[0], cj[3]]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]), b = cajaDe(P, 6);
  hoja([b.x0, b.y0, b.x1, b.y1]);
  impreso(trama, { shapes: true, box: cj }, fn);
  finHoja();
}
// la lupa: un círculo (x, y, r) que enseña fn(), dibujado alrededor de su propio centro, zoom veces más grande y con la
// trama gruesa (se ven los puntos de la imprenta). Mango oscuro abajo a la derecha. Va DESPUÉS de finHoja().
export function lupa(x, y, r, fn, o = {}) {
  const z = o.zoom ?? 2.2, s = o.s ?? 1; if (s <= 0.01) return;
  const R = r * s, m = E.g.getTransform(), cx = m.a * x + m.e, cy = m.d * y + m.f, Rp = R * m.a;
  hoja([cx - Rp * 1.2, cy - Rp * 1.2, cx + Rp * 1.9, cy + Rp * 1.9]);
  impreso(TRAMA.mundo, { shapes: true }, () => {
    const a = Math.PI / 4;
    trazo([[x + Math.cos(a) * R * 1.02, y + Math.sin(a) * R * 1.02], [x + Math.cos(a) * R * 1.75, y + Math.sin(a) * R * 1.75]], TONO.oscuro, { w: R * 0.2, amt: 0.6, key: 'lupam', knock: true });
    relleno(circ(x, y, R * 1.08), TONO.oscuro);
  });
  impreso(o.trama ?? TRAMA.gorda, { shapes: true, T: { s: z, x: x - (o.mira?.[0] ?? x) * z, y: y - (o.mira?.[1] ?? y) * z } }, () => {
    const inv = (px, py) => [(px - (x - (o.mira?.[0] ?? x) * z)) / z, (py - (y - (o.mira?.[1] ?? y) * z)) / z], c = inv(x, y);
    recorta(circ(c[0], c[1], R / z)); relleno(circ(c[0], c[1], R / z), o.fondo ?? {}); fn(); suelta();
  });
  impreso(TRAMA.mundo, { auto: true }, () => { aro(x, y, R, 'lupaa', { tones: TONO.turquesa, w: 10 }); trazo(arcoPts(x, y, R * 0.8, Math.PI * 1.1, Math.PI * 1.4, 8), {}, { w: 12, taper: 0.4, knock: true, key: 'lupab', mask: true }); });
  finHoja();
}
void poli; void rect; void anilloPts; void LETRA; void LETRA_MONO; void lerp;
