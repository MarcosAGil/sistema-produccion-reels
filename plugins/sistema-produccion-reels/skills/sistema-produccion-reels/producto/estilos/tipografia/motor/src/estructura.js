// estructura.js: la letra hace de arquitectura. Una palabra es un dintel apoyado en dos barras, una columna que
// sostiene, una carga colgada de cables finos, un suelo; una palabra repetida en gris es un muro de fondo. Cada
// palabra hace el papel que dice la frase (lo que aguanta, lo que pesa, lo que separa, lo que sostiene).
import { LOOK, limita, tono, lineal, exacta } from './base.js';
import { palabra, mide } from './letra.js';
import { bloque, filete } from './formas.js';

/** Un suelo: la línea base gruesa sobre la que se apoya todo (crece lineal de izquierda a derecha).
 *  o: { u, grosor (LOOK.barra * 0.5), color }. */
export function suelo(g, x0, x1, y, o = {}) { bloque(g, x0, y, x1 - x0, o.grosor ?? LOOK.barra * 0.5, { u: lineal(o.u ?? 1), color: o.color }); }

/** Un dintel: la palabra ajustada al ancho, apoyada en dos pilares que suben del suelo (y es el suelo; alto, lo que
 *  miden los pilares). Lo que sostiene algo, lo que cubre, lo que se monta.
 *  o: { u (los pilares suben: un número, o [izquierdo, derecho] para que suban por separado), uPalabra (la palabra
 *  baja a apoyarse), cascada (0 a 0,4: la palabra se monta letra a letra con uPalabra), altos ([izquierdo, derecho]:
 *  pilares de alturas distintas; la palabra se apoya inclinada sobre los dos: torcido, roto, a punto de caer),
 *  color, colorPilares, grosor (de los pilares: 0,1 del ancho) }.
 *  Devuelve la caja de la palabra (en el sistema girado) y su giro (rad). */
export function dintel(g, str, x, y, ancho, alto, o = {}) {
  const gr = o.grosor ?? Math.round(ancho * 0.1), uw = o.uPalabra ?? 1;
  const [uI, uD] = Array.isArray(o.u) ? o.u.map((k) => exacta(k)) : [exacta(o.u ?? 1), exacta(o.u ?? 1)];
  const [hI, hD] = o.altos || [alto, alto];
  bloque(g, x, y - hI * uI, gr, hI * uI, { color: o.colorPilares || o.color });
  bloque(g, x + ancho - gr, y - hD * uD, gr, hD * uD, { color: o.colorPilares || o.color });
  if (uw <= 0) return null;
  // la palabra se apoya en las cabezas de los dos pilares (con su giro si miden distinto)
  const m = mide(g, str, { ancho }), giro = Math.atan2(hI - hD, ancho - gr);
  const cae = o.cascada ? 0 : (1 - exacta(uw)) * 260;
  g.save(); g.translate(x, y - hI); g.rotate(giro);
  const r = palabra(g, str, 0, -m.desc - cae, { ancho, tam: m.tam, color: o.color, u: o.cascada ? limita(uw) : limita(uw * 3), cascada: o.cascada });
  g.restore();
  return { ...r, giro };
}

/** Una palabra de pie: girada 90 grados, ajustada a alto px, con su base en (x, y) (sube hacia arriba). Una columna,
 *  un soporte, una escala. o: { u (sube), color, sentido (1: se lee de abajo arriba; -1: de arriba abajo) }. */
export function columna(g, str, x, y, alto, o = {}) {
  const m = mide(g, str, { ancho: alto });
  g.save();
  g.translate(x, y); g.rotate(-Math.PI / 2 * (o.sentido ?? 1));
  // con la base al lado izquierdo de la columna: x es el borde izquierdo de la tinta
  const r = palabra(g, str, 0, m.asc, { ancho: alto, tam: m.tam, color: o.color, u: o.u, sale: o.sale });
  g.restore();
  return { ...r, ancho: m.asc + m.desc };
}

/** Una palabra que cuelga de dos cables finos desde arriba (y0) y baja hasta su sitio (y: su línea base).
 *  o: { baja (0 a 1, exacta), tam | ancho, color, colorCables ('senal': lo único estructural que va en señal) }.
 *  Lo que pesa, lo que está pendiente, lo que cuelga de algo. */
export function cuelga(g, str, x, y, y0, o = {}) {
  const m = mide(g, str, o), b = exacta(o.baja ?? 1), yy = y - (1 - b) * (y - y0 + m.alto + 40);
  const top = yy - m.asc, xa = x + m.w * 0.16, xb = x + m.w * 0.84;
  filete(g, xa, y0, xa, top, { color: o.colorCables || 'senal', grosor: LOOK.filete });
  filete(g, xb, y0, xb, top, { color: o.colorCables || 'senal', grosor: LOOK.filete });
  return palabra(g, str, x, yy, { ...o, tam: m.tam, u: 1 });
}

/** Un muro: la misma palabra repetida en filas, en gris2, detrás de todo (la segunda voz). Avanza lineal con t (una
 *  fila a la izquierda, la siguiente a la derecha). o: { t, tam (180), filas, y0, color ('gris2'), velocidad (px/s),
 *  hueco (entre filas, px), u (las filas suben una tras otra) }. */
export function muro(g, str, o = {}) {
  const tam = o.tam || 180, t = o.t || 0, vel = o.velocidad ?? 40, y0 = o.y0 ?? 560, filas = o.filas ?? 5, u = o.u ?? 1;
  const m = mide(g, str + ' ', { tam }), paso = m.w + tam * 0.18;
  for (let f = 0; f < filas; f++) {
    const y = y0 + f * (m.asc + (o.hueco ?? tam * 0.12)) + m.asc, dir = f % 2 ? 1 : -1;
    const off = ((t * vel * dir) % paso + paso) % paso - paso;
    for (let x = off - paso; x < 1180; x += paso) palabra(g, str, x, y, { tam, color: o.color || 'gris2', u: limita(u * filas - f) });
  }
}

/** Un bloque de color con una palabra calada (la palabra en papel sobre tinta o señal). Una etiqueta grande, un
 *  sello, lo que se marca. o: { tam | ancho, fondo ('tinta' o 'senal'), color ('papel'), u (barrido), pad }. */
export function calada(g, str, x, y, o = {}) {
  const m = mide(g, str, o), pad = o.pad ?? m.tam * 0.12, u = limita(o.u ?? 1);
  bloque(g, x - pad, y - m.asc - pad, m.w + 2 * pad, m.alto + 2 * pad, { u, color: o.fondo || 'tinta' });
  return palabra(g, str, x, y, { ...o, tam: m.tam, color: o.color || 'papel', u: limita(u * 1.6 - 0.6) });
}
