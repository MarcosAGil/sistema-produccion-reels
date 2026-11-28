// interfaz.js: el software dicho con letra, filete y bloque. Aquí la interfaz no es un dibujo pequeño dentro de una
// pantalla: lo que se escribe o lo que sale ES la imagen, en letra grande, y el marco es fino como un filete.
//   consola(g, x, y, w, h, o)        una ventana de órdenes: cabecera con sus tres puntos y su nombre, el «$», la orden
//                                    en letra grande que se escribe con su cursor y las líneas de respuesta
//   campo(g, x, y, w, h, o)          un campo de texto: su etiqueta, el marco y lo que se escribe, grande, con cursor
//   tecla(g, x, y, w, h, str, o)     una tecla con su canto: se pulsa y se hunde
//   progreso(g, x, y, w, h, o)       una barra de progreso con su porcentaje
//   renglones(g, x, y, w, h, o)      la salida de un programa: renglones que corren hacia arriba, legibles o en barras
// (x, y) es siempre la esquina de arriba a la izquierda: así se alinea a una columna de la rejilla.
import { LOOK, limita, tono, exacta, lineal } from './base.js';
import { palabra, mide } from './letra.js';
import { bloque, circulo } from './formas.js';
import { conBarrido } from './pictos.js';
import { vale } from './datos.js';

// el cursor de bloque: parpadea a golpes (encendido 0,4 s, apagado 0,2 s; nunca se funde). Encendido fijo si t no se da.
const cursorEncendido = (t) => (t == null ? true : ((t % 0.6) + 0.6) % 0.6 < 0.4);

/** Una consola (una ventana de órdenes). Marco fino en tinta, cabecera de tinta con tres puntos y un nombre en mono,
 *  cristal en hoja. Dentro, sus líneas de arriba abajo:
 *    { texto, tipo: 'orden' (con «$» delante, en letra grande: lo que escribe la persona), k (0 a 1: lo escrito) }
 *    { texto, tipo: 'sigue' (la misma orden en otra línea, sin «$»: para escribirla más grande en dos líneas), k }
 *    { texto, tipo: 'salida' (en mono, gris3: lo que contesta el programa), k, marca (true: en tinta, con un visto calado delante) }
 *  o: { titulo ('terminal'), lineas, tam (el de la orden: 0,2 del alto), tamSalida (34), t (para el cursor),
 *  cursor (true), u (la ventana entra por barrido de arriba abajo), letra ('grande' o 'rotulo' para la orden) }.
 *  El cursor va detrás de la última orden que se está escribiendo. Devuelve { x, y, w, h, abajo (la y de la última
 *  línea), cristal: { x, y, w, h } }. */
export function consola(g, x, y, w, h, o = {}) {
  const cab = Math.max(56, h * 0.11), gr = LOOK.filete * 2, tam = o.tam || h * 0.2, ts = o.tamSalida || 34, pad = Math.max(28, w * 0.04);
  const cr = { x: x + gr, y: y + cab, w: w - 2 * gr, h: h - cab - gr };
  let abajo = cr.y;
  conBarrido(g, o.u, x - 4, y - 4, w + 8, h + 8, (g) => {
    bloque(g, x, y, w, h, { color: 'tinta' });
    bloque(g, cr.x, cr.y, cr.w, cr.h, { color: 'hoja' });
    for (let i = 0; i < 3; i++) circulo(g, x + pad + 8 + i * 34, y + cab / 2, 9, { color: i === 0 ? 'papel' : 'gris3' });
    palabra(g, o.titulo ?? 'terminal', x + pad + 130, y + cab / 2 + 8, { letra: 'mono', tam: 24, color: 'papel' });
    g.save(); g.beginPath(); g.rect(cr.x, cr.y, cr.w, cr.h); g.clip();
    let yy = cr.y + pad * 0.6, ultima = null;
    for (const l of o.lineas || []) {
      const k = limita(l.k ?? 1); if (k <= 0 && l.tipo !== 'orden') continue;
      if (l.tipo === 'salida') {
        const n = Math.ceil(l.texto.length * k);
        yy += ts * 1.55;
        if (l.marca) { bloque(g, cr.x + pad, yy - ts * 0.82, ts * 0.95, ts * 0.95, { color: 'tinta' }); vale(g, cr.x + pad + ts * 0.42, yy - ts * 0.36, ts * 0.7, { color: 'papel' }); }
        palabra(g, l.texto.slice(0, n), cr.x + pad + (l.marca ? ts * 1.35 : 0), yy, { letra: 'mono', tam: ts, color: l.marca ? 'tinta' : 'gris3' });
      } else {
        const letra = o.letra || 'grande', mx = mide(g, 'X', { letra, tam });
        yy += mx.asc + (l.tipo === 'sigue' ? tam * 0.12 : pad * 0.5);
        if (l.tipo !== 'sigue') palabra(g, '$', cr.x + pad, yy, { letra: 'mono', tam: tam * 0.42, color: 'gris3' });
        const n = Math.round(l.texto.length * k), x0 = cr.x + pad + tam * 0.42;
        const r = palabra(g, l.texto.slice(0, n), x0, yy, { letra, tam, max: cr.w - (x0 - cr.x) - pad - tam * 0.35 });
        if (!ultima || l.tipo !== 'sigue' || n > 0) ultima = { x: n > 0 ? r.x1 + tam * 0.08 : x0, y: yy, asc: mx.asc, k };
        yy += tam * 0.18;
      }
    }
    if (ultima && o.cursor !== false && cursorEncendido(o.t)) bloque(g, ultima.x, ultima.y - ultima.asc, tam * 0.3, ultima.asc, { color: ultima.k >= 1 && o.lineas.some((l) => l.tipo === 'salida' && (l.k ?? 1) > 0) ? 'gris2' : 'tinta' });
    abajo = yy;
    g.restore();
  });
  return { x, y, w, h, abajo, cristal: cr };
}

/** Un campo de texto: la etiqueta pequeña encima, un marco fino y lo que se escribe dentro en letra grande, con su
 *  cursor. o: { etiqueta, texto, k (0 a 1: lo escrito), tam (0,62 del alto), letra ('grande' o 'rotulo'), t (cursor),
 *  activo (true: el marco en señal, el campo que tiene el foco), u }. */
export function campo(g, x, y, w, h, o = {}) {
  const tam = o.tam || h * 0.62, letra = o.letra || 'grande', gr = LOOK.filete * 2, k = limita(o.k ?? 1), u = limita(o.u ?? 1);
  if (u <= 0) return;
  if (o.etiqueta) palabra(g, o.etiqueta, x, y - 18, { letra: 'mono', tam: 22, color: 'gris3', u });
  bloque(g, x, y, w * exacta(u), h, { color: 'hoja' });
  const c = o.activo ? 'senal' : 'tinta';
  bloque(g, x, y, w * exacta(u), gr, { color: c }); bloque(g, x, y + h - gr, w * exacta(u), gr, { color: c });
  bloque(g, x, y, gr, h * exacta(u), { color: c }); if (u >= 1) bloque(g, x + w - gr, y, gr, h, { color: c });
  const txt = String(o.texto || ''), n = Math.round(txt.length * k), mx = mide(g, 'X', { letra, tam }), base = y + h / 2 + mx.asc / 2;
  g.save(); g.beginPath(); g.rect(x + gr, y + gr, w - 2 * gr, h - 2 * gr); g.clip();
  const r = palabra(g, txt.slice(0, n), x + h * 0.25, base, { letra, tam, max: w - h * 0.5 - tam * 0.3 });
  if (cursorEncendido(o.t) && o.cursor !== false) bloque(g, n > 0 ? r.x1 + tam * 0.06 : x + h * 0.25, base - mx.asc, Math.max(6, tam * 0.07), mx.asc, { color: c });
  g.restore();
}

/** Una tecla vista de frente: la cara en tinta con su nombre calado y el canto debajo (gris3). Al pulsarla (pulsa de
 *  0 a 1, con la curva que le des) la cara baja hasta tapar el canto: se hunde. o: { pulsa, color (la cara: 'tinta';
 *  'senal' para la tecla que dice la voz), letra ('rotulo' o 'grande'), tam, canto (px: 0,16 del alto), u }. */
export function tecla(g, x, y, w, h, str, o = {}) {
  const canto = o.canto ?? h * 0.16, p = limita(o.pulsa ?? 0), u = o.u, cara = h - canto;
  conBarrido(g, u, x - 4, y - 4, w + 8, h + 8, (g) => {
    bloque(g, x + 6, y + canto, w - 12, cara, { color: 'gris3' });
    const yc = y + canto * p;
    bloque(g, x, yc, w, cara, { color: o.color || 'tinta' });
    if (str) {
      const letra = o.letra || 'rotulo', tam = o.tam || Math.min(cara * 0.42, mide(g, str, { letra, ancho: w * 0.7 }).tam);
      palabra(g, str, x + w * 0.1, yc + cara * 0.5 + mide(g, str, { letra, tam }).asc / 2, { letra, tam, color: 'papel' });
    }
  });
}

/** Una barra de progreso: la pista en gris1, lo hecho en señal (o color) que crece lineal, y el porcentaje. o: { k (0 a
 *  1), color ('senal'), cifra ('mono': el número pequeño encima a la derecha; 'grande': el número en letra grande
 *  encima, a la izquierda, con tam; false: sin número), tam (de la cifra grande: 3 veces el alto), u (la pista entra),
 *  nota (un texto pequeño a la izquierda, encima: «copiando», «subiendo») }. */
export function progreso(g, x, y, w, h, o = {}) {
  const k = limita(o.k ?? 1), u = limita(o.u ?? 1); if (u <= 0) return;
  bloque(g, x, y, w * exacta(u), h, { color: 'gris1' });
  bloque(g, x, y, w * k * exacta(u), h, { color: o.color || 'senal' });
  const pct = `${Math.round(100 * k)} %`;
  if (o.cifra === 'grande') palabra(g, pct, x, y - h * 0.6, { tam: o.tam || h * 3, u, color: 'tinta' });
  else if (o.cifra !== false) palabra(g, pct, x + w, y - 16, { letra: 'mono', tam: 24, color: 'tinta', alinea: 'right', u });
  // la nota va a la izquierda encima de la barra; con la cifra grande ahí, se pasa a la derecha
  if (o.nota) palabra(g, o.nota, o.cifra === 'grande' ? x + w : x, y - 16, { letra: 'mono', tam: 22, color: 'gris3', u, alinea: o.cifra === 'grande' ? 'right' : 'left' });
}

/** La salida de un programa: renglones que se escriben abajo y empujan a los anteriores hacia arriba, recortados a la
 *  caja. n (cuántos renglones van escritos; con decimales, el último se está escribiendo) sale de t: lineal.
 *  o: { n, lineas (textos que se leen; si no hay, barras en gris2 de anchos con semilla), tam (30), paso (1,6 del
 *  tamaño), marca (índice del renglón que va en tinta: el resultado), color ('gris3'), semilla }. */
export function renglones(g, x, y, w, h, o = {}) {
  const tam = o.tam || 30, paso = o.paso || tam * 1.6, n = Math.max(0, o.n ?? 6), ls = o.lineas;
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  const hechos = Math.floor(n), parcial = n - hechos, total = Math.ceil(n);
  for (let i = 0; i < total; i++) {
    const fila = total - 1 - i, yy = y + h - paso * 0.45 - fila * paso;   // el último escrito, abajo
    if (yy < y - paso) continue;
    const k = i < hechos ? 1 : parcial, marca = i === o.marca;
    if (ls) {
      const txt = ls[i % ls.length];
      palabra(g, txt.slice(0, Math.ceil(txt.length * k)), x, yy, { letra: 'mono', tam, color: marca ? 'tinta' : o.color || 'gris3', max: w });
    } else {
      const an = (0.3 + 0.65 * ((Math.sin((i + (o.semilla || 3)) * 12.9898) * 43758.5453) % 1 + 1) % 1) * w;
      bloque(g, x + (i % 5 === 0 ? 0 : tam * 1.2), yy - tam * 0.5, an * k, tam * 0.42, { color: marca ? 'tinta' : 'gris2' });
    }
  }
  g.restore();
}
