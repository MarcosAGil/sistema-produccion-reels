import { grupos } from './grupos.js';
// letra.js: la letra, que en este look ES la imagen. Todo texto entra sin fundido: sube desde debajo de su línea base
// dentro de su caja (un recorte) y se va hacia arriba por el mismo recorte. Nada gira, nada vuela, nada rebota.
//
//   palabra(g, str, x, y, o)     una palabra o una línea: grande (Anton condensada), rótulo (Inter Tight) o nota
//   ajusta(g, str, ancho, o)     el tamaño que hace que str mida justo ese ancho
//   pila(g, lineas, x, y, ancho) varias líneas, cada una ajustada al mismo ancho: un bloque macizo de letra
//   titular(g, str, x, y, o)     una frase en rótulo, alineada a la izquierda y partida en líneas
//   cifra(g, n, x, y, o)         una cifra enorme que sube a escalones hasta su valor
//   partida(g, str, x, y, o)     una palabra cortada por una línea, con sus dos mitades que se separan
//   llenado(g, str, x, y, o)     la palabra cambia de estado: de contorno a llena (o al revés) con un barrido
//   dentroDeLetra(g, str, x, y, o, fn)   lo que dibuje fn, visto solo por dentro de las letras (la letra es ventana)
//   nota(g, str, x, y, o), marca(g, str, x, y, o)   las notas pequeñas con su filete y las marcas técnicas
//
// x, y es siempre el principio de la línea base (alineado a la izquierda, como en la rejilla suiza), salvo alinea.
import { LOOK, limita, tono } from './base.js';

const FAM = { grande: () => LOOK.grande, rotulo: () => LOOK.rotulo, nota: () => LOOK.nota, mono: () => LOOK.mono };
const PESO = { grande: 400, rotulo: 800, nota: 500, mono: 500 };
/** El font de canvas para una clase de letra ('grande', 'rotulo', 'nota', 'mono') a un tamaño. */
export const fuente = (clase = 'grande', tam = 100, peso) => `${peso ?? PESO[clase] ?? 700} ${tam}px "${(FAM[clase] || FAM.grande)()}", sans-serif`;
/** El interletraje del look: -2 % a partir de 90 px; un poco abierto en las notas pequeñas; la grande, cerrada. */
const espacio = (clase, tam, o) => (o.espaciado != null ? o.espaciado * tam : clase === 'grande' ? -0.01 * tam : clase === 'mono' ? 0 : tam >= 90 ? -0.02 * tam : tam < 34 ? 0.02 * tam : -0.01 * tam);
const caja = (clase, str, o) => (clase === 'grande' && o.mayus !== false ? String(str).toUpperCase() : String(str));

function prepara(g, str, o) {
  const clase = o.letra || 'grande';
  let tam = o.tam;
  const s = caja(clase, str, o);
  if (!tam) tam = o.ancho ? ajusta(g, s, o.ancho, o) : 120;
  const medir = (tam) => {
    g.font = fuente(clase, tam, o.peso);
    g.letterSpacing = `${espacio(clase, tam, o)}px`;
    g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    const m = g.measureText(s), tinta = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
    return { clase, tam, s, m, w: Math.max(m.width - espacio(clase, tam, o), tinta), asc: m.actualBoundingBoxAscent, desc: Math.max(0, m.actualBoundingBoxDescent), izq: m.actualBoundingBoxLeft };
  };
  let p = medir(tam);
  // los topes: max (ancho de tinta) y altoMax (alto de tinta). Si la palabra se pasa (por ejemplo, porque se le abre
  // el interletraje con espaciado), la letra se achica lo justo: nunca se sale de la zona que se le ha dado.
  let k = 1;
  if (o.max && p.w > o.max) k = Math.min(k, o.max / p.w);
  if (o.altoMax && p.asc + p.desc > o.altoMax) k = Math.min(k, o.altoMax / (p.asc + p.desc));
  if (k < 1) p = medir(tam * k);
  return p;
}

/** El tamaño de letra con el que str mide justo ancho px (o: letra, peso, espaciado, mayus). */
export function ajusta(g, str, ancho, o = {}) {
  const clase = o.letra || 'grande', s = caja(clase, str, o);
  g.save();
  g.font = fuente(clase, 100, o.peso); g.letterSpacing = `${espacio(clase, 100, o)}px`;
  const m = g.measureText(s), w = m.width - espacio(clase, 100, o) - (m.actualBoundingBoxLeft < 0 ? -m.actualBoundingBoxLeft : 0);
  g.restore();
  return Math.min(o.techo || 2400, (100 * ancho) / Math.max(1, w));
}

/** Lo que mide un texto: { w, asc, desc, tam }. */
export function mide(g, str, o = {}) {
  g.save(); const p = prepara(g, str, o); g.restore();
  return { w: p.w, asc: p.asc, desc: p.desc, tam: p.tam, alto: p.asc + p.desc };
}

/** Escribe una palabra o una línea.
 *  o: { letra: 'grande' | 'rotulo' | 'nota' | 'mono', tam | ancho (se ajusta a ese ancho), peso, color, alinea
 *  ('left', 'right', 'center'), u (0 a 1: entra subiendo desde su línea base), sale (0 a 1: se va hacia arriba),
 *  cascada (0 a 0,5: cada letra sale un poco después de la anterior), mayus (la grande va en mayúsculas salvo
 *  mayus: false), espaciado (em: el interletraje; se puede animar: -0.01 cerrada, 0.3 abierta, «se hincha, se
 *  separa»), max (px: el ancho de tinta que no se pasa nunca; con espaciado animado, ponlo siempre), altoMax (px: el
 *  alto de tinta que no se pasa), contorno (px: solo el contorno, sin relleno) }.
 *  Devuelve { x0, x1, top, base, w, tam } (la caja de tinta, para colgarle notas o apoyarla). */
export function palabra(g, str, x, y, o = {}) {
  g.save();
  const p = prepara(g, str, o);
  const u = limita(o.u ?? 1), sale = limita(o.sale ?? 0), col = tono(o.color || 'tinta');
  let x0 = o.alinea === 'right' ? x - p.w : o.alinea === 'center' ? x - p.w / 2 : x;
  x0 += p.izq > -p.tam * 0.2 ? p.izq : 0;   // alineación óptica: la tinta, no la caja, toca la columna
  const top = y - p.asc, alto = p.asc + p.desc, res = { x0: x0 - p.izq, x1: x0 - p.izq + p.w, top, base: y, w: p.w, tam: p.tam, alto };
  if (u <= 0 || sale >= 1) { g.restore(); return res; }
  const pad = p.tam * 0.08;
  g.beginPath(); g.rect(x0 - p.izq - pad - 4, top - pad, p.w + 2 * pad + 8, alto + 2 * pad); g.clip();
  const dibuja = (s, xx, dy) => {
    if (o.contorno) { g.lineWidth = o.contorno; g.strokeStyle = col; g.lineJoin = 'miter'; g.strokeText(s, xx, y + dy); }
    else { g.fillStyle = col; g.fillText(s, xx, y + dy); }
  };
  const recorrido = alto + 2 * pad;
  if (o.cascada) {
    const letras = [...p.s], n = letras.length, c = o.cascada;
    let xx = x0;
    letras.forEach((ch, i) => {
      const ui = limita(u * (1 + c * (n - 1)) - c * i), si = limita(sale * (1 + c * (n - 1)) - c * i);
      const dy = (1 - easeL(ui)) * recorrido - easeL(si) * recorrido;
      if (ui > 0 && si < 1) dibuja(ch, xx, dy);
      xx += g.measureText(ch).width;
    });
  } else {
    dibuja(p.s, x0, (1 - easeL(u)) * recorrido - easeL(sale) * recorrido);
  }
  g.restore();
  return res;
}
// dentro de palabra, la u ya viene con su curva (golpe/avance); esto solo endurece la llegada de cada letra
const easeL = (u) => 1 - (1 - u) ** 3;

/** Varias líneas, cada una ajustada al mismo ancho: un bloque macizo de letra grande, líneas casi tocándose.
 *  o: { u (0 a 1: las líneas llegan una tras otra), hueco (entre líneas, en px; 0,05 del tamaño si no), colores
 *  (una lista: el color de cada línea), letra }. Devuelve la y de la base de la última línea. */
export function pila(g, lineas, x, y, ancho, o = {}) {
  const n = lineas.length, u = o.u ?? 1;
  let yy = y;
  const cajas = [];
  lineas.forEach((l, i) => {
    const m = mide(g, l, { ...o, ancho });
    yy += m.asc;
    const ui = limita(u * n - i);
    cajas.push(palabra(g, l, x, yy, { ...o, ancho, tam: m.tam, u: ui, sale: o.sale, color: (o.colores && o.colores[i]) || o.color }));
    yy += m.desc + (o.hueco ?? m.tam * 0.05);
  });
  return { base: yy, cajas };
}

/** Una frase en letra de rótulo (Inter Tight 800), alineada a la izquierda y partida para que quepa en max px.
 *  o: { tam (64), max (ancho, cols(5) si no), color, u (las líneas suben una tras otra), sale, interlinea (1,0),
 *  marca (una palabra de la frase que va en el color de señal) }. Devuelve la y de la última base. */
export function titular(g, str, x, y, o = {}) {
  const tam = o.tam || 64, max = o.max || 780, lineas = partir(g, str, max, { letra: 'rotulo', tam, peso: o.peso });
  const u = o.u ?? 1, n = lineas.length;
  lineas.forEach((l, i) => {
    const yy = y + i * tam * (o.interlinea || 1.02), ui = limita(u * n * 0.8 - i * 0.6);
    if (o.marca && l.toLowerCase().includes(o.marca.toLowerCase())) {
      // la palabra marcada, en señal, en su sitio dentro de la línea
      const k = l.toLowerCase().indexOf(o.marca.toLowerCase()), antes = l.slice(0, k), m = l.slice(k, k + o.marca.length), despues = l.slice(k + o.marca.length);
      let xx = x;
      for (const [s, c] of [[antes, o.color], [m, 'senal'], [despues, o.color]]) {
        if (!s) continue;
        palabra(g, s, xx, yy, { letra: 'rotulo', tam, peso: o.peso, color: c, u: ui, sale: o.sale, espaciado: o.espaciado });
        xx += anchoDe(g, s, { letra: 'rotulo', tam, peso: o.peso });
      }
    } else palabra(g, l, x, yy, { letra: 'rotulo', tam, peso: o.peso, color: o.color, u: ui, sale: o.sale });
  });
  return y + (n - 1) * tam * (o.interlinea || 1.02);
}
const anchoDe = (g, s, o) => { g.save(); g.font = fuente(o.letra, o.tam, o.peso); g.letterSpacing = `${espacio(o.letra, o.tam, o)}px`; const w = g.measureText(s).width; g.restore(); return w; };
/** Parte un texto en líneas que caben en max px (con la letra de o). */
export function partir(g, str, max, o = {}) {
  const pal = grupos(str), lineas = [];
  let cur = '';
  for (const w of pal) { const prueba = cur ? cur + ' ' + w : w; if (cur && anchoDe(g, prueba, { letra: o.letra || 'rotulo', tam: o.tam || 64, peso: o.peso }) > max) { lineas.push(cur); cur = w; } else cur = prueba; }
  if (cur) lineas.push(cur);
  return lineas;
}

/** Una cifra enorme. k (0 a 1) es cuánto ha subido: se escribe el valor de desde a hasta, y con escalones del kit sube
 *  «módulo a módulo». o: { desde (0), hasta, k, decimales (0), miles ('.'), coma (','), antes ('' : '€', '+'),
 *  despues ('' : '%', 'h', ' €'), unidad (0,62: el tamaño de antes y despues, en partes del de la cifra; así la
 *  señal no se come el fotograma), tam | ancho (el ancho de la cifra FINAL con su unidad), altoMax (px: el alto de
 *  tinta que no se pasa; una cifra a 5 columnas mide más de 600 px de alto), color, colorUnidad (el de antes y
 *  despues: 'senal' por defecto), u, sale, alinea, fija }.
 *  Mientras cuenta, el número va alineado a la izquierda de su columna y la unidad lo sigue (el «1» no se queda solo a
 *  la derecha de un hueco). fija: true lo alinea a la derecha del ancho final (para cifras en columna, como en una
 *  tabla). Devuelve { x0, x1, tam, top, base }. */
export function cifra(g, x, y, o = {}) {
  const v = (o.desde ?? 0) + ((o.hasta ?? 0) - (o.desde ?? 0)) * limita(o.k ?? 1);
  const num = formato(v, o), final = formato(o.hasta ?? v, o);
  const antes = o.antes || '', despues = o.despues || '', ku = o.unidad ?? 0.62, letra = o.letra || 'grande';
  // el tamaño: el de o.tam, o el que hace que la cifra final con su unidad mida o.ancho; y nunca más alta que altoMax
  const anchoA100 = (antes ? mide(g, antes, { letra, tam: 100 * ku }).w + 2 : 0) + mide(g, final, { letra, tam: 100 }).w + (despues ? 3 + mide(g, despues, { letra, tam: 100 * ku }).w : 0);
  let tam = o.tam || (o.ancho ? (100 * o.ancho) / Math.max(1, anchoA100) : 400);
  if (o.altoMax) { const a = mide(g, final, { letra, tam }).alto; if (a > o.altoMax) tam *= o.altoMax / a; }
  const base = { letra, tam, u: o.u, sale: o.sale }, baseU = { letra, tam: tam * ku, u: o.u, sale: o.sale };
  const wA = antes ? mide(g, antes, baseU).w + tam * 0.03 : 0, wD = despues ? mide(g, despues, baseU).w : 0;
  const wFinal = mide(g, final, base).w, wNum = mide(g, num, base).w, wN = o.fija ? wFinal : wNum;
  const total = wA + wN + (despues ? tam * 0.04 : 0) + wD, totalFinal = wA + wFinal + (despues ? tam * 0.04 : 0) + wD;
  let x0 = o.alinea === 'right' ? x - totalFinal : o.alinea === 'center' ? x - totalFinal / 2 : x;
  if (antes) palabra(g, antes, x0, y, { ...baseU, color: o.colorUnidad || 'senal' });
  palabra(g, num, x0 + wA + wN, y, { ...base, color: o.color || 'tinta', alinea: 'right' });
  if (despues) palabra(g, despues, x0 + wA + wN + tam * 0.04, y, { ...baseU, color: o.colorUnidad || 'senal' });
  const alto = mide(g, final, base).asc;
  return { x0, x1: x0 + total, xFinal: x0 + totalFinal, tam, top: y - alto, base: y };
}
function formato(v, o) {
  const d = o.decimales || 0, s = Math.abs(v).toFixed(d);
  let [ent, dec] = s.split('.');
  if ((o.miles ?? '.') && ent.length > 4) ent = ent.replace(/\B(?=(\d{3})+(?!\d))/g, o.miles ?? '.');
  return (v < 0 ? '-' : '') + ent + (dec ? (o.coma || ',') + dec : '');
}

/** Una palabra partida por una línea horizontal: las dos mitades se separan en x (abre, en px) y la línea de corte,
 *  en señal, cruza primero (u). o: { corte (0 a 1 de arriba abajo: 0,52), abre (px que se separan), u (la línea
 *  que corta, de 0 a 1), tam | ancho, color, letra }. Lo que se rompe, se divide, se separa. */
export function partida(g, str, x, y, o = {}) {
  const m = mide(g, str, o), yc = y - m.asc + m.alto * (o.corte ?? 0.52), abre = o.abre || 0;
  const mitad = (arriba) => {
    g.save(); g.beginPath();
    if (arriba) g.rect(x - 200, y - m.asc - m.tam, m.w + 400, yc - (y - m.asc - m.tam)); else g.rect(x - 200, yc, m.w + 400, m.tam * 1.2);
    g.clip();
    palabra(g, str, x + (arriba ? -abre / 2 : abre / 2), y, { ...o, tam: m.tam, u: o.uPalabra ?? 1 });
    g.restore();
  };
  mitad(true); mitad(false);
  const ul = limita(o.u ?? 1);
  if (ul > 0 && ul < 1.0001 && o.linea !== false) {
    g.save(); g.fillStyle = tono(o.colorLinea || 'senal');
    const x1 = x - 60 + (m.w + 120) * ul;
    g.fillRect(x - 60, yc - LOOK.filete / 2 - 1, x1 - (x - 60), LOOK.filete + 2);
    g.restore();
  }
  return { ...m, x0: x, x1: x + m.w, corte: yc };
}

/** El cambio de estado de una palabra: de contorno (vacía) a llena, o al revés, con un barrido recto que la recorre
 *  línea a línea. k (0 a 1) es cuánto está llena: lo de detrás del barrido va lleno y lo de delante, en contorno.
 *  o: lo de palabra (tam | ancho, max, espaciado, color, u) más { k, desde ('abajo': se llena como un vaso, 'arriba',
 *  'izq', 'der'), grosor (del contorno: 0,025 del tamaño), linea (color del filete del barrido mientras pasa:
 *  'senal' por defecto; false sin filete), colorVacia (el del contorno: el de la palabra si no) }.
 *  Se llena, se vacía, se congela, se apaga, se carga, se gasta. Devuelve la caja de la palabra. */
export function llenado(g, str, x, y, o = {}) {
  const m = mide(g, str, o), k = limita(o.k ?? 1), d = o.desde || 'abajo', gr = o.grosor ?? Math.max(4, m.tam * 0.025);
  const r = { ...o, tam: m.tam, max: undefined, altoMax: undefined };
  const x0 = x - m.tam * 0.1, x1 = x + m.w + m.tam * 0.1, y0 = y - m.asc - m.tam * 0.05, y1 = y + m.desc + m.tam * 0.05;
  // el sitio del barrido
  const hor = d === 'izq' || d === 'der';
  const corte = d === 'abajo' ? y1 - (y1 - y0) * k : d === 'arriba' ? y0 + (y1 - y0) * k : d === 'izq' ? x0 + (x1 - x0) * k : x1 - (x1 - x0) * k;
  const lleno = d === 'abajo' ? [x0 - 40, corte, x1 - x0 + 80, y1 - corte + 40] : d === 'arriba' ? [x0 - 40, y0 - 40, x1 - x0 + 80, corte - y0 + 40]
    : d === 'izq' ? [x0 - 40, y0 - 40, corte - x0 + 40, y1 - y0 + 80] : [corte, y0 - 40, x1 - corte + 40, y1 - y0 + 80];
  const vacio = d === 'abajo' ? [x0 - 40, y0 - 40, x1 - x0 + 80, corte - y0 + 40] : d === 'arriba' ? [x0 - 40, corte, x1 - x0 + 80, y1 - corte + 40]
    : d === 'izq' ? [corte, y0 - 40, x1 - corte + 40, y1 - y0 + 80] : [x0 - 40, y0 - 40, corte - x0 + 40, y1 - y0 + 80];
  let res;
  if (k > 0) { g.save(); g.beginPath(); g.rect(...lleno); g.clip(); res = palabra(g, str, x, y, r); g.restore(); }
  if (k < 1) { g.save(); g.beginPath(); g.rect(...vacio); g.clip(); res = palabra(g, str, x, y, { ...r, contorno: gr, color: o.colorVacia || o.color }); g.restore(); }
  if (k > 0 && k < 1 && o.linea !== false && limita(o.u ?? 1) >= 1) {
    g.save(); g.fillStyle = tono(o.linea || 'senal');
    if (hor) g.fillRect(corte - 2.5, y0 - 20, 5, y1 - y0 + 40); else g.fillRect(x0 - 20, corte - 2.5, x1 - x0 + 40, 5);
    g.restore();
  }
  return res;
}

// un lienzo aparte para las máscaras (uno, reutilizado: se borra en cada uso; nada pasa de un fotograma a otro)
let aparte = null, mascara = null;
/** Lo que dibuje fn(g) se ve solo por dentro de las letras de str (la letra es una ventana a otra imagen).
 *  o: lo de palabra (tam | ancho, letra, alinea) más fondo (lo que se ve dentro, en color liso, si fn es null). */
export function dentroDeLetra(g, str, x, y, o, fn) {
  if (!aparte) for (const k of [0, 1]) { const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; if (k) mascara = c; else aparte = c; }
  const a = aparte.getContext('2d'), mk = mascara.getContext('2d');
  a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'source-over'; a.clearRect(0, 0, 1080, 1920);
  a.setTransform(g.getTransform());
  if (fn) fn(a); else { a.fillStyle = tono(o.fondo || 'senal'); a.fillRect(-4000, -4000, 9000, 9000); }
  mk.setTransform(1, 0, 0, 1, 0, 0); mk.clearRect(0, 0, 1080, 1920); mk.setTransform(g.getTransform());
  const r = palabra(mk, str, x, y, { ...o, color: '#000000' });
  a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'destination-in'; a.drawImage(mascara, 0, 0);
  a.globalCompositeOperation = 'source-over';
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(aparte, 0, 0); g.restore();
  return r;
}

/** Una nota pequeña con su filete encima (la fila de pie de una lámina). o: { ancho (el filete: 2 columnas), u (el
 *  filete crece y el texto sube), sale, color ('gris3'), tam (26), filete (color del filete: 'tinta') }. */
export function nota(g, str, x, y, o = {}) {
  const u = limita(o.u ?? 1), tam = o.tam || 26, w = o.ancho ?? 296;
  g.save(); g.fillStyle = tono(o.filete || 'tinta'); const fuera = limita(o.sale ?? 0); g.fillRect(x + w * fuera, y - tam - 14, w * limita(u * 1.6) * (1 - fuera), 2); g.restore();
  // al irse, el texto se va en el primer 40 % de la salida (casi de golpe) y luego se recoge el filete: una nota se ve
  // entera o no se ve, nunca medio tapada por su filete en un fotograma suelto
  return palabra(g, str, x, y, { letra: 'nota', tam, peso: o.peso || 500, color: o.color || 'gris3', u: limita(u * 1.6 - 0.6), sale: limita((o.sale ?? 0) * 2.5) });
}
/** Una marca técnica en mono (un contador, una coordenada, «03 / 12»). o: { tam (22), color ('gris3'), alinea, u }. */
export function marca(g, str, x, y, o = {}) {
  return palabra(g, str, x, y, { letra: 'mono', tam: o.tam || 22, color: o.color || 'gris3', alinea: o.alinea, u: o.u ?? 1, sale: o.sale });
}
