// letras.js: el texto del look. Toda palabra que se lee es un TUBO (rotulo, cifra); la letra pintada (pintado) solo
// donde en una calle hay pintura: una placa, una etiqueta, un número de portal.
//
//   rotulo(g, 'TEXTO', x, y, { tam, color, alinea, t, t0, cada, t1, encendido, u, corre, persigue, falla, grosor })
//       x, y: el centro de la línea (y = la mitad del alto de las mayúsculas). tam: alto de las mayúsculas en px
//       (90 por defecto; 60 como poco para que se lea en un móvil). Varias líneas con '\n'.
//       t0: el segundo en que se enciende (con su arranque de dos destellos); cada: una letra cada tantos segundos
//       (0,06 es el letrero que se enciende de izquierda a derecha). falla: el número de la letra averiada (parpadea).
//       Devuelve { ancho, alto } en px.
//   cifra(g, valor, x, y, { tam, color, desde, p, antes, despues, decimales, ... lo de rotulo })
//       un número de tubo, con los miles con punto. Con desde y p (0 a 1) cuenta: los dígitos CAMBIAN, no se deslizan.
//   pintado(g, 'Texto', x, y, { tam, color, alinea, alfa })   letra pintada (Nunito), apagada: no luce.
import { LOOK, GAS, lerp, limita } from './base.js';
import { tubo } from './tubo.js';
import { encendido as luzDe, falla as fallaDe } from './luz.js';
import { tramosTexto, anchoLinea, ESPACIO, INTERLINEA } from './glifos.js';

export function rotulo(g, str, x, y, o = {}) {
  const tam = o.tam ?? 90, esp = o.esp ?? ESPACIO, alinea = o.alinea || 'center';
  const lineas = String(str).toUpperCase().split('\n');
  const grosor = o.grosor ?? Math.max(5, tam * 0.105);
  const altoTotal = tam * (1 + (lineas.length - 1) * INTERLINEA);
  let n = 0, anchoMax = 0;
  lineas.forEach((ln, j) => {
    const an = anchoLinea(ln, esp) * tam; anchoMax = Math.max(anchoMax, an);
    const x0 = alinea === 'left' ? x : alinea === 'right' ? x - an : x - an / 2;
    const y0 = y - altoTotal / 2 + j * tam * INTERLINEA;
    const { letras } = tramosTexto(ln, x0, y0, tam, esp);
    letras.forEach((tr) => {
      if (!tr.length) { n++; return; }
      let enc = o.encendido ?? 1;
      if (o.t != null) enc *= luzDe(o.t, o.t0 != null ? o.t0 + n * (o.cada || 0) : null, o.t1 ?? Infinity, n * 0.7);
      if (o.falla === n && o.t != null) enc *= fallaDe(o.t, n + 3, 0.6);
      tubo(g, tr, { ...o, grosor, encendido: enc, u: o.u, corre: o.corre });
      n++;
    });
  });
  return { ancho: anchoMax, alto: altoTotal };
}
/** Lo que medirá un rótulo (ancho en px) sin dibujarlo. */
export const anchoRotulo = (str, tam = 90, esp = ESPACIO) => Math.max(...String(str).toUpperCase().split('\n').map((l) => anchoLinea(l, esp))) * tam;
/** El tam que hace que un rótulo quepa en `ancho` px (sin pasar de tamMax). */
export const tamQueCabe = (str, ancho, tamMax = 120, esp = ESPACIO) => Math.min(tamMax, ancho / Math.max(0.01, anchoLinea(String(str).toUpperCase().split('\n').sort((a, b) => b.length - a.length)[0], esp)));

/** Un número con los miles con punto y la coma decimal (a la española). */
export function formatea(v, decimales = 0) {
  const s = Math.abs(v).toFixed(decimales), [ent, dec] = s.split('.');
  const conPuntos = ent.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return (v < 0 ? '-' : '') + conPuntos + (dec ? ',' + dec : '');
}
export function cifra(g, valor, x, y, o = {}) {
  const p = o.p ?? 1, v = o.desde != null ? lerp(o.desde, valor, limita(p)) : valor;
  const s = (o.antes || '') + formatea(o.decimales ? v : Math.round(v), o.decimales || 0) + (o.despues || '');
  return rotulo(g, s, x, y, { tam: 260, color: GAS.ambar, ...o });
}

export function pintado(g, str, x, y, o = {}) {
  const tam = o.tam ?? 44;
  g.save();
  g.font = `800 ${tam}px "${LOOK.letra}", sans-serif`; g.textAlign = o.alinea || 'center'; g.textBaseline = 'middle';
  g.globalAlpha *= o.alfa ?? 0.7;
  g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillText(str, x + 2, y + 3);
  g.fillStyle = o.color || '#cfc6b8'; g.fillText(str, x, y);
  g.restore();
  return g.measureText ? tam : 0;
}
