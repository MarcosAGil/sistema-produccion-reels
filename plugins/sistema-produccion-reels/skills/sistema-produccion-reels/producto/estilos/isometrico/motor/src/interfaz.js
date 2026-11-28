// interfaz.js: pantallas y programas, dibujados SOBRE una cara (la de un móvil, un portátil, una pantalla o un panel
// suelto). Ventanas con su barra, líneas que se escriben, pastillas de texto, botones, casillas, una barra que se llena
// y una gráfica pequeña. El cursor es el acento. Todo se tuerce con la cara.
//
// lineaEscrita y las pastillas, adaptadas de «animate» (cth9191, MIT: estilos/isometrico/LICENCIA-animate.txt).
import { PAL, pluma, foco, limita, lerp, MONO, SANS } from './trazo.js';
import { caraRect, caraElipse, caraLinea, caraBoton, textoCara, anchoTexto } from './caras.js';
import { muelle, parpadea } from './movimiento.js';

/** El marco de una ventana: borde, barra de arriba con tres puntos y, si se da, su título. Devuelve la cara de dentro
    (u, v desde la esquina de debajo de la barra) y su tamaño. */
export function ventana(fp, x, y, w, h, op = {}) {
  caraRect(fp, x, y, w, h, op.r ?? 10, { relleno: op.relleno, trazo: pluma().borde });
  const bh = op.barra ?? 30;
  caraLinea(fp, [[x, y + bh], [x + w, y + bh]]);
  for (let i = 0; i < 3; i++) caraElipse(fp, x + 16 + i * 14, y + bh / 2, 4.5, 4.5);
  if (op.titulo) textoCara(fp, op.titulo, x + w / 2, y + bh / 2 + 6, 15, { alinea: 'center', color: PAL.textoSuave });
  return { dentro: (u, v) => fp(x + u, y + bh + v), w, h: h - bh };
}
/** Una línea que se escribe letra a letra desde t0 (cps letras por segundo). op: { cps, color, letra, peso, cursor
    (true: el cursor del acento va detrás de la última letra; fijo mientras escribe, parpadea al acabar) }.
    Devuelve { hecho, n (letras escritas), ancho (lo escrito), fin (la u donde acaba: para poner algo detrás) }. */
export function lineaEscrita(fp, str, u, v, tam, t, t0, op = {}) {
  const n = t0 == null ? str.length : Math.floor(limita((t - t0) * (op.cps ?? 20), 0, str.length));
  const letra = op.letra ?? MONO, peso = op.peso;
  textoCara(fp, str, u, v, tam, { color: op.color ?? PAL.texto, cuantas: n, letra, peso });
  const ancho = anchoTexto(str.slice(0, n), tam, { letra, peso }), hecho = n >= str.length;
  if (op.cursor && (t0 == null || t >= t0)) cursor(fp, u + ancho + tam * 0.08, v - tam * 0.82, t, { w: tam * 0.5, h: tam * 0.98, fijo: !hecho });
  return { hecho, n, ancho, fin: u + ancho };
}
/** Texto como en un dibujo técnico: pastillas en relieve en lugar de letras (el párrafo, la salida de un programa). */
export function pastillas(fp, x, y, anchos, t, t0, op = {}) {
  const alto = op.alto ?? 10, paso = op.paso ?? 17;
  anchos.forEach((L, i) => {
    const s = t0 == null ? 1 : muelle(t, t0 + i * 0.1, { k: 200, amort: 0.7 });
    if (s > 0.02) caraBoton(fp, x, y + i * paso, Math.max(alto, L * s), alto, 3);
  });
}
/** Un botón en relieve con su texto. op.foco: con el acento; op.pulsa: el segundo en que se hunde. */
export function boton(fp, x, y, w, h, texto, op = {}) {
  const t = op.t ?? 0, hundido = op.pulsa != null && t > op.pulsa ? 1 - 0.8 * Math.exp(-(t - op.pulsa) * 6) * (t - op.pulsa < 0.12 ? 1 : 0.4) : 1;
  const pinta = () => {
    caraBoton(fp, x, y, w, h, 5 * hundido, { r: Math.min(12, h / 2) });
    if (texto) textoCara(fp, texto, x + w / 2, y + h / 2 + (op.tam ?? 16) * 0.36, op.tam ?? 16, { alinea: 'center', color: op.foco ? PAL.acento : PAL.texto, letra: op.letra ?? SANS, peso: 600 });
  };
  if (op.foco) return foco(pinta);
  return pinta();
}
/** El cursor: un bloque del acento que parpadea (o fijo, con fijo: true). */
export function cursor(fp, u, v, t, op = {}) {
  if (op.fijo || parpadea(t, 0.6)) caraRect(fp, u, v, op.w ?? 11, op.h ?? 19, 2, { relleno: PAL.acento, trazo: PAL.acento });
}
/** Una casilla que se marca en t0 (el tic se dibuja). */
export function casilla(fp, u, v, s, t, t0, op = {}) {
  caraRect(fp, u, v, s, s, 4, { trazo: pluma().borde });
  const k = t0 == null ? 1 : limita((t - t0) / 0.25);
  if (k <= 0) return;
  const P = [[u + s * 0.22, v + s * 0.52], [u + s * 0.42, v + s * 0.72], [u + s * 0.8, v + s * 0.28]];
  const L1 = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]), L2 = Math.hypot(P[2][0] - P[1][0], P[2][1] - P[1][1]), m = k * (L1 + L2);
  const Q = m <= L1 ? [P[0], [lerp(P[0][0], P[1][0], m / L1), lerp(P[0][1], P[1][1], m / L1)]] : [P[0], P[1], [lerp(P[1][0], P[2][0], (m - L1) / L2), lerp(P[1][1], P[2][1], (m - L1) / L2)]];
  caraLinea(fp, Q, op.color ?? PAL.acento, 3);
}
/** Una barra que se llena hasta k (0..1): el lleno, del acento. */
export function barraProgreso(fp, x, y, w, h, k, op = {}) {
  caraRect(fp, x, y, w, h, h / 2, { trazo: pluma().borde });
  const kk = limita(k);
  if (kk > 0.02) caraRect(fp, x + 3, y + 3, Math.max(h - 6, (w - 6) * kk), h - 6, (h - 6) / 2, { relleno: op.color ?? PAL.acento, trazo: false });
}
/** Una gráfica de línea pequeña sobre la cara (valores de 0 a 1), dibujada hasta k; el último punto, del acento. */
export function grafica(fp, x, y, w, h, valores, k = 1, op = {}) {
  caraLinea(fp, [[x, y], [x, y + h], [x + w, y + h]], pluma().interior);
  const n = valores.length, kk = limita(k) * (n - 1), P = [];
  for (let i = 0; i <= Math.floor(kk); i++) P.push([x + (i / (n - 1)) * w, y + h - valores[i] * h]);
  const f = kk - Math.floor(kk), i0 = Math.floor(kk);
  if (f > 0 && i0 + 1 < n) P.push([x + ((i0 + f) / (n - 1)) * w, y + h - lerp(valores[i0], valores[i0 + 1], f) * h]);
  if (P.length > 1) caraLinea(fp, P, pluma().borde, 2.6);
  const u = P[P.length - 1]; if (u && k > 0) caraElipse(fp, u[0], u[1], 5, 5, { relleno: op.color ?? PAL.acento, trazo: op.color ?? PAL.acento });
}
/** Un aviso o mensaje que llega: una tarjeta redondeada en relieve que cae en su sitio, con un punto y dos pastillas. */
export function aviso(fp, x, y, w, h, t, t0, op = {}) {
  const s = t0 == null ? 1 : muelle(t, t0, { k: 180, amort: 0.55 });
  if (s <= 0.01) return;
  const dy = (1 - s) * -40;
  caraBoton(fp, x, y + dy, w, h, 4, { r: 12 });
  caraElipse(fp, x + 22, y + dy + h / 2, 9, 9, { relleno: op.punto === false ? undefined : PAL.acento, trazo: op.punto === false ? undefined : PAL.acento });
  if (op.texto) textoCara(fp, op.texto, x + 42, y + dy + h / 2 + 6, op.tam ?? 16, { color: PAL.texto, letra: SANS, peso: 500 });
  else { caraRect(fp, x + 42, y + dy + h * 0.3, w * 0.5, 7, 3.5); caraRect(fp, x + 42, y + dy + h * 0.58, w * 0.32, 7, 3.5); }
}
