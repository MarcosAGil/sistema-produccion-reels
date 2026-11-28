// aparatos.js: los aparatos con pantalla, el móvil y el portátil, y el teclado con sus teclas (una se puede destacar y
// pulsar). Carcasa con el relleno del look, cristal con un
// reflejo en diagonal y una pantalla que dibuja lo que le pases (con interfaz.js o con cualquier pieza). Lo de dentro
// se dibuja con (0, 0) en la esquina de arriba a la izquierda de la pantalla y se recorta a ella.
import { el, g, en, f2, uid, P } from './formas.js';
import { PAL, tono } from './paleta.js';
import { mancha, caja } from './materiales.js';
import { texto } from './texto.js';
import { sombra } from './luz.js';
import { cara } from './caras.js';

const reflejo = (w, h) => el('path', { d: P.poli([[w * 0.55, 0], [w * 0.8, 0], [w * 0.2, h], [-w * 0.05, h]]), fill: '#ffffff', opacity: 0.07 });

/** Un móvil de pie, centrado en (x, y), de alto h (ancho h * 0.49). o: { pantalla: fn(w, h) lo de dentro, fondo
    (color de la pantalla), color (la carcasa), inclina (grados), cara (en la pantalla, si no hay contenido), animo, mira,
    apagado } */
export function movil(x, y, h, o = {}) {
  const w = h * 0.49, c = o.color || PAL.tinta, bw = h * 0.035, sw = w - 2 * bw, sh = h - 2 * bw, id = uid('c');
  let s = el('rect', { x: -w / 2 + 10, y: -h / 2 + 16, width: w, height: h, rx: w * 0.16, fill: '#1b1340', opacity: 0.2 });
  s += mancha(P.rrect(-w / 2, -h / 2, w, h, w * 0.16), c, { k: w * 0.04, h: w * 0.03, claro: tono(c, 0.45) });
  s += el('rect', { x: w / 2 - 3, y: -h * 0.22, width: 8, height: h * 0.12, rx: 4, fill: tono(c, -0.2) });
  const dentro = o.apagado ? '' : (o.pantalla ? o.pantalla(sw, sh) : (o.cara ? cara(sw / 2, sh * 0.45, sw / 180, { animo: o.animo || 'contenta', mira: o.mira, parpadeo: o.parpadeo, base: o.fondo || PAL.cielo }) : ''));
  s += el('clipPath', { id }, el('path', { d: P.rrect(0, 0, sw, sh, w * 0.12) }));
  s += g([el('rect', { x: 0, y: 0, width: sw, height: sh, fill: o.apagado ? '#151030' : (o.fondo || '#f4f2ff') }), dentro, reflejo(sw, sh)], { transform: `translate(${f2(-sw / 2)} ${f2(-h / 2 + bw)})`, 'clip-path': `url(#${id})` });
  s += el('rect', { x: -w * 0.13, y: -h / 2 + bw + h * 0.012, width: w * 0.26, height: h * 0.028, rx: h * 0.014, fill: c });
  return en(x, y, 1, o.inclina || 0, s);
}
/** Dónde cae en el mundo un punto (px, py) de la pantalla de movil(x, y, h) sin inclinar: para poner un rótulo o una
    flecha que señale algo de dentro. */
export const enMovil = (x, y, h, px, py) => { const w = h * 0.49, bw = h * 0.035; return [x - (w - 2 * bw) / 2 + px, y - h / 2 + bw + py]; };

/** Un portátil abierto visto de frente: el centro de la bisagra en (x, y), ancho w. o: { pantalla: fn(w, h), fondo,
    color (la carcasa), abre (0..1: de cerrado a abierto) } */
export function portatil(x, y, w, o = {}) {
  const c = o.color || PAL.metal, h = w * 0.64, bw = w * 0.035, sw = w - 2 * bw, sh = h - 2 * bw, id = uid('c'), abre = o.abre !== undefined ? o.abre : 1;
  let s = sombra(0, w * 0.075, w * 0.62, 0.24);
  // la base, en perspectiva, con su teclado
  s += el('path', { d: P.poli([[-w / 2, 0], [w / 2, 0], [w * 0.6, w * 0.06], [-w * 0.6, w * 0.06]]), fill: tono(c, 0.15) });
  s += el('path', { d: P.poli([[-w * 0.6, w * 0.06], [w * 0.6, w * 0.06], [w * 0.6, w * 0.08], [-w * 0.6, w * 0.08]]), fill: tono(c, -0.3) });
  s += el('path', { d: P.poli([[-w * 0.36, w * 0.012], [w * 0.36, w * 0.012], [w * 0.4, w * 0.04], [-w * 0.4, w * 0.04]]), fill: tono(c, -0.15) });
  if (abre > 0) {
    const tapa = mancha(P.rrect(-w / 2, -h, w, h, w * 0.03), tono(c, -0.08), { k: w * 0.02, h: w * 0.012 })
      + el('clipPath', { id }, el('path', { d: P.rrect(0, 0, sw, sh, w * 0.012) }))
      + g([el('rect', { x: 0, y: 0, width: sw, height: sh, fill: o.fondo || '#f4f2ff' }), o.pantalla ? o.pantalla(sw, sh) : '', reflejo(sw, sh)],
        { transform: `translate(${f2(-sw / 2)} ${f2(-h + bw)})`, 'clip-path': `url(#${id})` });
    s += g(tapa, { transform: `scale(1 ${f2(abre)})` });
  }
  return en(x, y, 1, 0, s);
}
/** Dónde cae en el mundo un punto (px, py) de la pantalla de portatil(x, y, w). */
export const enPortatil = (x, y, w, px, py) => { const h = w * 0.64, bw = w * 0.035; return [x - (w - 2 * bw) / 2 + px, y - h + bw + py]; };

/** Una tecla suelta: centro (x, y), w × h, con su canto debajo. o: { str (lo que pone), simbolo ('intro' | 'borrar' |
    'espacio' | 'flecha'), color, tinta, pulsa (0..1: se hunde), tam, cara, animo, mira, parpadeo } */
export function tecla(x, y, w, h, o = {}) {
  const c = o.color || '#f1edff', canto = h * 0.16 * (1 - 0.75 * (o.pulsa || 0)), r = Math.min(w, h) * 0.22, tinta = o.tinta || PAL.anil;
  let s = el('rect', { x: -w / 2 + 4, y: -h / 2 + canto + 6, width: w, height: h, rx: r, fill: '#1b1340', opacity: 0.2 });
  s += el('rect', { x: -w / 2, y: -h / 2 + canto, width: w, height: h, rx: r, fill: tono(c, -0.3) });
  s += mancha(P.rrect(-w / 2, -h / 2 + h * 0.16 - canto, w, h, r), c, { k: Math.min(w, h) * 0.12, h: Math.min(w, h) * 0.05 });
  const cy = h * 0.16 - canto, u = Math.min(w, h);
  if (o.simbolo === 'intro') s += el('path', { d: `M${f2(u * 0.22)} ${f2(cy - u * 0.25)}V${f2(cy + u * 0.08)}H${f2(-u * 0.22)}M${f2(-u * 0.08)} ${f2(cy - u * 0.06)}L${f2(-u * 0.24)} ${f2(cy + u * 0.08)}L${f2(-u * 0.08)} ${f2(cy + u * 0.22)}`, stroke: tinta, 'stroke-width': Math.max(5, u * 0.08), 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' });
  else if (o.simbolo === 'borrar') s += el('path', { d: `M${f2(u * 0.25)} ${f2(cy)}H${f2(-u * 0.2)}M${f2(-u * 0.06)} ${f2(cy - u * 0.14)}L${f2(-u * 0.22)} ${f2(cy)}L${f2(-u * 0.06)} ${f2(cy + u * 0.14)}`, stroke: tinta, 'stroke-width': Math.max(5, u * 0.08), 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' });
  else if (o.simbolo === 'flecha') s += el('path', { d: `M0 ${f2(cy + u * 0.2)}V${f2(cy - u * 0.2)}M${f2(-u * 0.15)} ${f2(cy - u * 0.05)}L0 ${f2(cy - u * 0.2)}L${f2(u * 0.15)} ${f2(cy - u * 0.05)}`, stroke: tinta, 'stroke-width': Math.max(5, u * 0.08), 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' });
  else if (o.str) s += texto(o.str, 0, cy + 2, { tam: o.tam || u * 0.42, color: tinta, peso: 900 });
  if (o.cara) s += cara(o.simbolo ? -w * 0.12 : 0, cy - h * 0.12, u / 230, { animo: o.animo || 'contenta', mira: o.mira, parpadeo: o.parpadeo, base: c });
  return en(x, y, 1, o.rot || 0, s);
}

// el sitio de cada tecla del teclado: [fila, columna, ancho en teclas]; la fila 4 es la del espacio
const FILAS = [[1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.6], [1.4, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.2], [1.7, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.9], [2.2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.4], [1.3, 1.3, 1.3, 6.3, 1.3, 1.3, 1.3]];
/** El centro y el tamaño de cada tecla de teclado(x, y, w): [{ fila, col, x, y, w, h, nombre }] ('intro', 'borrar',
    'espacio', 'mayus' o 'f-c'). Para poner una mano o un rótulo encima de una tecla. */
export function teclasDe(x, y, w) {
  const pad = w * 0.04, u = (w - 2 * pad) / 13.6 / 1.0, hk = u * 0.92, out = [];
  FILAS.forEach((fila, f) => {
    const total = fila.reduce((a, b) => a + b, 0), k = (w - 2 * pad) / (total * u);
    let xx = x - w / 2 + pad;
    fila.forEach((a, c) => {
      const kw = a * u * k;
      const nombre = f === 0 && c === fila.length - 1 ? 'borrar' : f === 2 && c === fila.length - 1 ? 'intro' : f === 4 && c === 3 ? 'espacio' : f === 3 && c === 0 ? 'mayus' : `${f}-${c}`;
      out.push({ fila: f, col: c, x: xx + kw / 2, y: y - (2.5 * u) + (f + 0.5) * u, w: kw - u * 0.14, h: hk - u * 0.1, nombre });
      xx += kw;
    });
  });
  return out;
}
/** Un teclado visto de frente y desde arriba: centro (x, y), ancho w (alto unos w * 0.4). o: { color (la base), teclas
    (color), destaca ('intro' | 'espacio' | 'borrar' | 'mayus' | 'f-c'), colorDestaca (PAL.amarillo), pulsa (0..1, la
    destacada), letras (true: cada tecla con su letra), cara (en la destacada), animo, mira, parpadeo } */
export function teclado(x, y, w, o = {}) {
  const T = teclasDe(x, y, w), u = T[1].w, hB = w * 0.4;
  let s = el('rect', { x: x - w / 2 + 12, y: y - hB / 2 + 22, width: w, height: hB, rx: w * 0.04, fill: '#1b1340', opacity: 0.2 });
  s += mancha(P.rrect(x - w / 2, y - hB / 2, w, hB, w * 0.04), o.color || PAL.metal, { k: w * 0.025, h: w * 0.01 });
  const L = ['1234567890\'¡', 'qwertyuiop`+', 'asdfghjklñ', 'zxcvbnm,.'];
  for (const k of T) {
    const d = k.nombre === o.destaca, sim = k.nombre === 'intro' ? 'intro' : k.nombre === 'borrar' ? 'borrar' : k.nombre === 'mayus' ? 'flecha' : undefined;
    const fila = L[k.fila] || '', str = o.letras !== false && !sim && k.fila < 4 && k.col > 0 ? fila[k.col - 1] : (k.fila === 0 && !sim ? 'º' : undefined);
    s += tecla(k.x, k.y, k.w, k.h, { color: d ? (o.colorDestaca || PAL.amarillo) : (o.teclas || '#f6f4ff'), simbolo: sim, str, tam: u * 0.4, pulsa: d ? o.pulsa : 0,
      cara: d && o.cara, animo: o.animo, mira: o.mira, parpadeo: o.parpadeo });
  }
  return s;
}
