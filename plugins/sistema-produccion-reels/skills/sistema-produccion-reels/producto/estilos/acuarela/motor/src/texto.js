// texto.js: la capa de anotaciones, como en un cuaderno de campo. Todo se escribe de izquierda a derecha (u de 0 a 1)
// sobre un halo del color del papel, para que se lea aunque pase por encima de una aguada.
//   titulo(g, str, x, y, o)          Lora, con remate: el título tranquilo de una página
//   nota(g, str, x, y, o)            Instrument Serif cursiva: la nota escrita al lado de lo pintado
//   medida(g, str, x, y, o)          JetBrains Mono en mayúsculas muy espaciadas: una medida, un dato pequeño, una fecha
//   etiqueta(g, str, x, y, [ax, ay], o)  una nota con su línea de pluma que crece hasta lo que nombra
//   cifra(g, valor, x, y, o)         una cifra grande en Lora que puede contar, con su unidad en cursiva y un pincelazo
//   numero(v, decimales)             un número escrito a la española (1.250,5)
import { LOOK, limita, tramo, suave, curva, rgba, lerp } from './base.js';
import { pluma, trazo } from './pincel.js';

function escribe(g, str, x, y, o0) {
  const o = {}; for (const k in o0) if (o0[k] !== undefined) o[k] = o0[k];   // una opción sin valor no pisa la de serie
  const { tam, letra, peso = 400, estilo = '', color, alinea = 'left', u = 1, halo = true, espacio = '0px', alfa = 1 } = o;
  if (u <= 0 || !str) return 0;
  g.save();
  g.font = `${estilo} ${peso} ${tam}px "${letra}", serif`; g.letterSpacing = espacio;
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  const w = g.measureText(str).width, x0 = alinea === 'center' ? x - w / 2 : alinea === 'right' ? x - w : x;
  // se escribe de izquierda a derecha: lo escrito es lo que queda a la izquierda de la punta
  if (u < 1) { g.beginPath(); g.rect(x0 - tam, y - tam * 1.4, (w + tam * 0.3) * u + tam, tam * 2.2); g.clip(); }
  if (halo) {
    g.save(); g.filter = `blur(${Math.round(tam * 0.18)}px)`; g.strokeStyle = rgba(LOOK.papel, 0.85); g.lineWidth = tam * 0.42; g.lineJoin = 'round';
    g.globalAlpha *= alfa; g.strokeText(str, x0, y); g.restore();
  }
  g.globalAlpha *= alfa; g.fillStyle = color; g.fillText(str, x0, y);
  g.restore();
  return w;
}

/** El título de una página. o: { tam (96), color (LOOK.tinta), alinea ('left'), u, peso (500) }. Devuelve el ancho. */
const def = (o) => { const r = {}; for (const k in o) if (o[k] !== undefined) r[k] = o[k]; return r; };
export const titulo = (g, str, x, y, o = {}) => escribe(g, str, x, y, { tam: 96, letra: LOOK.letraTitulo, peso: 500, color: LOOK.tinta, ...def(o) });
/** Una nota a mano. o: { tam (60), color (LOOK.tinta2), alinea, u }. Devuelve el ancho. */
export const nota = (g, str, x, y, o = {}) => escribe(g, str, x, y, { tam: 60, letra: LOOK.letraNota, estilo: 'italic', color: LOOK.tinta2, ...def(o) });
/** Una medida: mayúsculas, muy espaciada, pequeña (44 px como poco). o: { tam (44), color (LOOK.tinta), alinea, u, alfa (0,8) } */
export const medida = (g, str, x, y, o = {}) => escribe(g, String(str).toUpperCase(), x, y, { tam: 44, letra: LOOK.letraMedida, peso: 500, color: LOOK.tinta, espacio: '0.2em', alfa: 0.8, ...def(o) });

/** Una nota con su guía de pluma hasta lo que nombra. (x, y): donde empieza el texto; [ax, ay]: el punto que nombra.
 *  o: { u (primero crece la línea, luego se escribe), tam, color, alinea ('left' si el punto queda a la derecha), comba
 *  (lo curva que va la guía, 0,18) } */
export function etiqueta(g, str, x, y, [ax, ay], o = {}) {
  const u = o.u ?? 1, tam = o.tam ?? 60;
  if (u <= 0) return;
  g.save(); g.font = `italic 400 ${tam}px "${LOOK.letraNota}", serif`;
  const w = g.measureText(str).width; g.restore();
  const alinea = o.alinea || 'left';
  const x0 = alinea === 'center' ? x - w / 2 : alinea === 'right' ? x - w : x;
  // la guía sale del lado del texto que mira al punto, a media altura de la letra
  const sx = ax < x0 ? x0 - 16 : ax > x0 + w ? x0 + w + 16 : x0 + w / 2, sy = ax < x0 || ax > x0 + w ? y - tam * 0.3 : (ay > y ? y + tam * 0.3 : y - tam * 1.05);
  const mx = (sx + ax) / 2, my = (sy + ay) / 2, dx = ax - sx, dy = ay - sy, cb = o.comba ?? 0.18;
  pluma(g, [[sx, sy], [mx - dy * cb, my + dx * cb], [ax, ay]], { u: curva.sale(tramo(u, 0, 0.55)), punto: true, color: o.colorLinea || LOOK.tinta2 });
  nota(g, str, x, y, { tam, color: o.color, alinea, u: suave(tramo(u, 0.35, 1)) });
}

/** 1250.5 → «1.250,5» */
export function numero(v, dec = 0) {
  const [e, d] = Math.abs(v).toFixed(dec).split('.');
  return (v < 0 ? '−' : '') + e.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (d ? ',' + d : '');
}

/** Una cifra grande. valor: número o texto. o: { tam (220), u (0 a 1: se escribe y, si hay «desde», cuenta), desde
 *  (de qué número cuenta), decimales, antes («≈», «+»), unidad (en cursiva, detrás), color (LOOK.tinta), subraya (un
 *  pincelazo de acento debajo, true), colorSubraya, alinea ('center') }. Devuelve el ancho. */
export function cifra(g, valor, x, y, o = {}) {
  const u = o.u ?? 1, tam = o.tam ?? 220, alinea = o.alinea || 'center';
  if (u <= 0) return 0;
  const k = curva.sale3(tramo(u, 0.1, 0.85));
  const txt = typeof valor === 'number' ? (o.antes || '') + numero(o.desde != null ? lerp(o.desde, valor, k) : valor, o.decimales || 0) : String(valor);
  g.save(); g.font = `500 ${tam}px "${LOOK.letraTitulo}", serif`; const w = g.measureText(txt).width;
  g.font = `italic 400 ${tam * 0.36}px "${LOOK.letraNota}", serif`; const wu = o.unidad ? g.measureText(' ' + o.unidad).width : 0; g.restore();
  const x0 = alinea === 'center' ? x - (w + wu) / 2 : alinea === 'right' ? x - w - wu : x;
  if (o.subraya !== false) trazo(g, [[x0 - 10, y + tam * 0.16], [x0 + (w + wu) * 0.5, y + tam * 0.12], [x0 + w + wu + 14, y + tam * 0.17]], { color: o.colorSubraya || LOOK.acento, ancho: tam * 0.13, perfil: 'pincel', u: tramo(u, 0.45, 1), alfa: 0.55, semilla: 41 });
  escribe(g, txt, x0, y, { tam, letra: LOOK.letraTitulo, peso: 500, color: o.color || LOOK.tinta, u: o.desde != null ? limita(u * 3) : tramo(u, 0, 0.7) });
  if (o.unidad) nota(g, o.unidad, x0 + w + tam * 0.08, y, { tam: tam * 0.36, u: tramo(u, 0.55, 1), color: o.colorUnidad || LOOK.tinta2 });
  return w + wu;
}
