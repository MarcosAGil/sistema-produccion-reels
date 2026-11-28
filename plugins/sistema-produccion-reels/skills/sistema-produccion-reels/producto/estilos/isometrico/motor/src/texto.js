// texto.js: los textos que van ENCIMA del dibujo, a tamaño de pantalla (en la función «encima» de cuadro()). Sans
// fina para lo que se lee (títulos, cifras), mono para lo que etiqueta (la marca de arriba, los rótulos con su línea).
// Mucho aire: el texto nunca toca el dibujo ni los bordes. Ningún texto por encima de y 270 ni por debajo de y 1440,
// ni a la derecha de x 950 por debajo de y 1050 (lo tapa Instagram); entre y 310 y y 470 van los subtítulos (1.2.0):
// los rótulos del dibujo van de y 520 hacia abajo.
//
// marca(), adaptada de isoTag de «animate» (cth9191, MIT: estilos/isometrico/LICENCIA-animate.txt); el resto, propio.
import { X, PAL, HAIR, hair, polyPath, limita, lerp, SANS, MONO, numero, TAU } from './trazo.js';
import { aPantalla } from './proyeccion.js';
import { muelle } from './movimiento.js';

const ap = (t, t0, o) => (t0 == null ? 1 : limita(muelle(t, t0, { k: 140, amort: 0.85, ...o })));

/** La marca de arriba a la izquierda: «01 ─── etiqueta», en mono. Dice en qué parte estamos. */
export function marca(num, texto, t, t0, op = {}) {
  const a = ap(t, t0); if (a <= 0.001) return;
  const c = X(), x = op.x ?? 70, y = op.y ?? 545, tam = op.tam ?? 38;
  c.save(); c.globalAlpha = a; c.font = `500 ${tam}px ${MONO}`; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  c.fillStyle = PAL.textoSuave; c.fillText(num, x, y);
  const w = c.measureText(num).width;
  polyPath([[x + w + 18, y - tam * 0.32], [x + w + 18 + 70 * a, y - tam * 0.32]], false); hair(PAL.borde); c.stroke();
  c.fillStyle = PAL.texto; c.fillText(texto, x + w + 108, y);
  c.restore();
}
/** Un título en sans: líneas [{ texto, tam, color ('acento' o un color) }], centrado en x (o a la izquierda con alinea).
    Cada línea sube en su sitio con un muelle, una detrás de otra desde t0. */
export function titulo(lineas, x, y, t, t0, op = {}) {
  const c = X(); let yy = y;
  lineas.forEach((ln, i) => {
    const tam = ln.tam ?? 76, a = ap(t, t0 == null ? null : t0 + i * 0.12, { k: 120, amort: 0.8 });
    yy += tam * 1.12;
    if (a <= 0.001) return;
    c.save(); c.globalAlpha = a; c.font = `${ln.peso ?? 500} ${tam}px ${SANS}`; c.textAlign = op.alinea ?? 'center'; c.textBaseline = 'alphabetic';
    c.fillStyle = ln.color === 'acento' ? PAL.acento : ln.color ?? PAL.tinta; c.fillText(ln.texto, x, yy + (1 - a) * 22); c.restore();
  });
  if (op.raya !== false) { const a = ap(t, t0); if (a > 0) { const xr = (op.alinea ?? 'center') === 'center' ? x : x + 22; polyPath([[xr - 22 * a, y - 6], [xr + 22 * a, y - 6]], false); hair(PAL.borde); c.stroke(); } }
  return yy;
}
/** Una cifra grande que cuenta hasta su valor (desde t0, en d segundos). op: { tam, decimales, antes, despues, color
    ('acento' por defecto: la cifra es el foco), alinea, unidadTam } */
export function cifra(valor, x, y, t, t0, op = {}) {
  const c = X(), d = op.d ?? 1.1, k = t0 == null ? 1 : limita((t - t0) / d), a = ap(t, t0, { k: 160, amort: 0.7 });
  if (a <= 0.001) return;
  const v = valor * (1 - (1 - k) ** 3), tam = op.tam ?? 180;
  const s = (op.antes ?? '') + numero(v, op.decimales ?? 0);
  c.save(); c.globalAlpha = a; c.textBaseline = 'alphabetic'; c.font = `600 ${tam}px ${SANS}`;
  const w = c.measureText(s).width, ut = op.unidadTam ?? tam * 0.4;
  c.font = `500 ${ut}px ${SANS}`; const wu = op.despues ? c.measureText(' ' + op.despues).width : 0;
  const al = op.alinea ?? 'center', x0 = al === 'center' ? x - (w + wu) / 2 : al === 'right' ? x - w - wu : x;
  c.textAlign = 'left'; c.font = `600 ${tam}px ${SANS}`; c.fillStyle = op.color === 'tinta' ? PAL.tinta : op.color ?? PAL.acento;
  c.fillText(s, x0, y + (1 - a) * 26);
  if (op.despues) { c.font = `500 ${ut}px ${SANS}`; c.fillStyle = PAL.tinta; c.fillText(' ' + op.despues, x0 + w, y + (1 - a) * 26); }
  c.restore();
}
/** Un rótulo con su línea hasta lo que nombra: ancla un punto del mundo [x, y, z] (o de la pantalla, con op.pantalla).
    El texto, en mono, empieza en (x, y) de la pantalla; la línea sale del aro del ancla y llega al lado del texto que
    le mira. */
export function etiqueta(texto, ancla, x, y, t, t0, op = {}) {
  const a = ap(t, t0); if (a <= 0.001) return;
  const c = X(), [ax, ay] = op.pantalla ? ancla : aPantalla(ancla), tam = op.tam ?? 40, al = 'left';
  c.save(); c.font = `500 ${tam}px ${MONO}`;
  // el texto siempre empieza en x; la línea llega al lado del texto que mira al ancla
  const w = c.measureText(texto).width, xl = x + w / 2 < ax ? x + w + 14 : x - 14, codo = [xl, y - tam * 0.34];
  const k = limita(a * 1.4);
  polyPath([[ax, ay], [lerp(ax, codo[0], k), lerp(ay, codo[1], k)]], false); hair(op.foco ? PAL.acento : PAL.borde); c.stroke();
  c.beginPath(); c.arc(ax, ay, 7, 0, TAU); c.fillStyle = op.foco ? PAL.acento : PAL.papel; c.fill(); hair(op.foco ? PAL.acento : PAL.borde); c.stroke();
  c.globalAlpha = limita((a - 0.35) / 0.65); c.textAlign = al; c.textBaseline = 'alphabetic';
  c.fillStyle = op.foco ? PAL.acento : PAL.texto; c.fillText(texto, x, y);
  c.restore();
  return w;
}
/** Un texto suelto en mono o sans, sin más (una nota, una unidad). op: { tam, letra: 'mono' | 'sans', color, alinea } */
export function nota(texto, x, y, t, t0, op = {}) {
  const a = ap(t, t0); if (a <= 0.001) return;
  const c = X(); c.save(); c.globalAlpha = a;
  c.font = `${op.peso ?? 500} ${op.tam ?? 44}px ${op.letra === 'sans' ? SANS : MONO}`; c.textAlign = op.alinea ?? 'center'; c.textBaseline = 'alphabetic';
  c.fillStyle = op.color === 'acento' ? PAL.acento : op.color ?? PAL.texto; c.fillText(texto, x, y + (1 - a) * 14); c.restore();
}
