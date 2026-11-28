// materia.js: de qué está hecha una cosa y hasta dónde llega, dicho como en un plano técnico (sin luz ni textura):
//   rayado(g, x, y, w, h, o)            el rayado de corte del dibujo técnico: horizontal para un líquido, a 45 grados
//                                       para un sólido cortado, puntos para un polvo o un gas
//   fluido(g, x0, x1, nivel, fondo, o)  un líquido: un bloque liso con su rayado horizontal y la línea de nivel
//   sumergida(g, str, x, y, nivel, o)   una palabra medio metida en un fluido: arriba, tinta; abajo, calada en papel
// Son ingredientes, no temas: valen para agua, aceite, arena, aire, un depósito, una cuenta que se llena o un nivel
// cualquiera (de un vaso, de una batería, de un embalse, de una barra de carga).
import { LOOK, limita, tono, lineal } from './base.js';
import { palabra, mide } from './letra.js';
import { bloque } from './formas.js';

/** El rayado de corte (la convención del dibujo técnico para decir de qué es algo sin pintar textura). Va recortado a
 *  la caja (x, y, w, h). o: { tipo ('liquido': líneas horizontales; 'solido': diagonales a 45 grados; 'puntos'),
 *  paso (px entre líneas: 22), grosor (2), color ('gris3'), u (0 a 1: aparece de izquierda a derecha, lineal),
 *  corre (px: desplaza el rayado; con t, el líquido se mueve despacio sin olas) }. */
export function rayado(g, x, y, w, h, o = {}) {
  const u = limita(o.u ?? 1); if (u <= 0 || w <= 0 || h <= 0) return;
  const paso = o.paso ?? 22, gr = o.grosor ?? 2, tipo = o.tipo || 'liquido', corre = o.corre || 0;
  g.save(); g.beginPath(); g.rect(x, y, w * u, h); g.clip(); g.fillStyle = tono(o.color || 'gris3');
  if (tipo === 'liquido') {
    // líneas horizontales a trozos (como el agua en un plano): largas y cortas alternas
    for (let yy = y + paso * 0.6, i = 0; yy < y + h; yy += paso, i++) {
      const largo = i % 2 ? w * 0.18 : w * 0.34, hueco = i % 2 ? w * 0.12 : w * 0.16, desde = ((corre * (i % 2 ? -1 : 1) + i * 37) % (largo + hueco) + (largo + hueco)) % (largo + hueco);
      for (let xx = x - (largo + hueco) + desde; xx < x + w; xx += largo + hueco) g.fillRect(xx, yy, largo, gr);
    }
  } else if (tipo === 'solido') {
    g.strokeStyle = tono(o.color || 'gris3'); g.lineWidth = gr;
    g.beginPath();
    for (let d = -h + (corre % paso); d < w + h; d += paso) { g.moveTo(x + d, y + h); g.lineTo(x + d + h, y); }
    g.stroke();
  } else {
    for (let yy = y + paso / 2, i = 0; yy < y + h; yy += paso, i++) for (let xx = x + (i % 2 ? paso / 2 : 0) + paso / 4; xx < x + w; xx += paso) g.fillRect(xx - gr, yy - gr, gr * 2, gr * 2);
  }
  g.restore();
}

/** Un fluido: un bloque liso de x0 a x1 desde la línea de nivel hasta el fondo, con su rayado horizontal (para que no
 *  se confunda con el papel) y la línea de nivel encima. o: { color ('gris2'), rayado (true; o el color del rayado),
 *  linea (el color de la línea de nivel: 'tinta'; 'senal' si el nivel es lo que dice la voz; false sin línea),
 *  grosor (de la línea: 5), u (0 a 1: el fluido entra por barrido de abajo arriba hasta su nivel), t (para que el
 *  rayado corra despacio: el líquido no está quieto) }. Devuelve { nivel, fondo }. */
export function fluido(g, x0, x1, nivel, fondo, o = {}) {
  const u = limita(o.u ?? 1); if (u <= 0) return { nivel, fondo };
  const y = fondo - (fondo - nivel) * u;
  bloque(g, x0, y, x1 - x0, fondo - y, { color: o.color || 'gris2' });
  if (o.rayado !== false) rayado(g, x0, y + 10, x1 - x0, fondo - y - 10, { color: typeof o.rayado === 'string' ? o.rayado : 'gris3', corre: (o.t || 0) * 14, paso: o.paso });
  if (o.linea !== false) bloque(g, x0, y - (o.grosor ?? 5) / 2, x1 - x0, o.grosor ?? 5, { color: o.linea || 'tinta', u: lineal(u * 2) });
  return { nivel: y, fondo };
}

/** Una palabra medio metida en un fluido: por encima del nivel, en tinta; por debajo, calada en el color del fluido
 *  (papel sobre el fluido, que se lee a la vez como palabra y como hundida). El fluido se dibuja aparte con fluido()
 *  ANTES, o se pide aquí con o.fluido = { x0, x1, fondo, ... }. x, y: la línea base de la palabra; nivel: la y del
 *  nivel. o: lo de palabra (tam | ancho, max, espaciado, u, cascada) más { fluido, arriba ('tinta'), abajo ('papel') }.
 *  Flota, se hunde, sale a flote, está a medias, se llena hasta aquí. Devuelve la caja de la palabra. */
export function sumergida(g, str, x, y, nivel, o = {}) {
  if (o.fluido) fluido(g, o.fluido.x0 ?? -200, o.fluido.x1 ?? 1280, nivel, o.fluido.fondo ?? 2200, o.fluido);
  const m = mide(g, str, o), r = { ...o, tam: m.tam, max: undefined, altoMax: undefined };
  let res;
  g.save(); g.beginPath(); g.rect(-4000, -4000, 9000, 4000 + nivel); g.clip(); res = palabra(g, str, x, y, { ...r, color: o.arriba || o.color || 'tinta' }); g.restore();
  g.save(); g.beginPath(); g.rect(-4000, nivel, 9000, 9000); g.clip(); palabra(g, str, x, y, { ...r, color: o.abajo || 'papel' }); g.restore();
  return res;
}
