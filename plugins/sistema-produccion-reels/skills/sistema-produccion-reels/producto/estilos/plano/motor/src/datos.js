// datos.js: cifras, comparaciones y procesos dibujados como en un plano. Las barras van rayadas como una sección, la
// cifra grande se rotula con la pluma y se acota, el proceso son bloques unidos por flechas y el indicador tiene una
// aguja que se pasa y vuelve (la cara de una máquina).
//
//   contador(t, t0, d, desde, hasta, o)   el número que cuenta, con puntos de millar y coma decimal (es-ES)
//   cifra(g, x, y, texto, o)              una cifra grande rotulada, con su cota debajo y su unidad
//   barras(g, x, y, w, h, valores, o)     barras rayadas con su eje, sus números y la cota de la diferencia
//   regla(g, x, y, largo, marcas, o)      un eje graduado (tiempo, distancia, escala) con sus rótulos
//   bloque(g, x, y, w, h, texto, o)       un paso de un proceso (rectángulo, rombo de decisión o cápsula)
//   cuadrante(g, x, y, r, valor, o)       un indicador de aguja (0 a 1) con sus marcas
//   rejilla(g, x, y, o)                   N unidades en filas y columnas que se van llenando al contar (un calendario,
//                                         «365 veces 1», 7 de cada 10)
import { LOOK, limita, curva } from './base.js';
import { P, traza, forma, rayado } from './trazo.js';
import { cota, punta } from './anotaciones.js';
import { rotulo, medida } from './letra.js';

const sub = (u, a, b) => limita((u - a) / (b - a));

/** El número que cuenta de desde a hasta entre t0 y t0 + d, escrito a la española (12.500 · 3,5).
 *  o: { decimales (0), golpes (0: suave; n: avanza a saltos, como un contador mecánico) } */
export function contador(t, t0, d, desde, hasta, o = {}) {
  let k = curva.sale(limita((t - t0) / d));
  if (o.golpes) k = Math.floor(k * o.golpes) / o.golpes;
  return numero(desde + (hasta - desde) * k, o.decimales ?? 0);
}
export function numero(v, dec = 0) {
  const [e, f] = Math.abs(v).toFixed(dec).split('.');
  return (v < 0 ? '-' : '') + e.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (f ? ',' + f : '');
}

/** Una cifra grande rotulada (alinea al centro en x), con su unidad pequeña al lado y una cota que la mide debajo.
 *  o: { tam (150), u, unidad ('€', '%', 'KG'...), cota (true), textoCota, color } */
export function cifra(g, x, y, texto, o = {}) {
  const u = o.u ?? 1, tam = o.tam ?? 150, m = medida(texto, tam), mu = o.unidad ? medida(o.unidad, tam * 0.42) : { w: 0 };
  const total = m.w + (o.unidad ? mu.w + tam * 0.18 : 0), x0 = x - total / 2;
  rotulo(g, texto, x0, y, { tam, u: sub(u, 0, 0.7), color: o.color, peso: tam * 0.07 });
  if (o.unidad) rotulo(g, o.unidad, x0 + m.w + tam * 0.18, y - tam * 0.29, { tam: tam * 0.42, u: sub(u, 0.6, 0.8), color: o.color });
  if (o.cota !== false) cota(g, [x0, y + tam * 0.5], [x0 + total, y + tam * 0.5], { sep: -tam * 0.35, texto: o.textoCota ?? '', u: sub(u, 0.65, 1), tam: Math.max(20, tam * 0.17) });
  return { w: total, x0 };
}

/** Barras verticales de un plano: eje, rayado de sección, el valor rotulado encima y la cota de la mayor.
 *  valores: [{ valor, nombre, marca (true: la que dice la voz, con velo blanco y rayado cruzado) }].
 *  o: { u (crecen de una en una), max (el valor del alto entero), sufijo, tam (26), hueco (0.38) } */
export function barras(g, x, y, w, h, valores, o = {}) {
  const u = o.u ?? 1, n = valores.length, max = o.max ?? Math.max(...valores.map((v) => v.valor)), hueco = o.hueco ?? 0.38, bw = w / (n + (n + 1) * hueco), tam = o.tam ?? 26;
  traza(g, P.linea([x, y], [x + w, y]), { peso: 'contorno', u: sub(u, 0, 0.2), plumin: false });
  traza(g, P.linea([x, y], [x, y - h - 30]), { peso: 'fina', u: sub(u, 0, 0.2), plumin: false });
  for (let i = 1; i <= 4; i++) traza(g, P.linea([x, y - (h * i) / 4], [x + w, y - (h * i) / 4]), { peso: 'pelo', tipo: 'puntos', u: sub(u, 0.1, 0.3), alfa: 0.45, plumin: false });
  valores.forEach((v, i) => {
    const a = 0.2 + (i / n) * 0.65, k = curva.sale(sub(u, a, a + 0.8 / n)), bx = x + hueco * bw * (i + 1) + bw * i, bh = (h * v.valor) / max * k;
    if (k <= 0) return;
    const r = P.rect(bx, y - bh, bw, bh);
    forma(g, r, { peso: 'detalle', relleno: v.marca ? 'tinte' : 'papel', plumin: false });
    rayado(g, r, { cruzado: !!v.marca, alfa: v.marca ? 0.9 : 0.6 });
    rotulo(g, v.etiqueta ?? `${numero(v.valor, o.decimales ?? 0)}${o.sufijo ?? ''}`, bx + bw / 2, y - bh - tam * 1.1, { tam, alinea: 'center', u: sub(k, 0.7, 1) });
    if (v.nombre) rotulo(g, v.nombre, bx + bw / 2, y + tam * 1.3, { tam: tam * 0.8, alinea: 'center', u: sub(u, a, a + 0.5 / n), max: bw + bw * hueco });
  });
}

/** Un eje graduado: la línea, las marcas y sus rótulos. marcas: [{ en (0 a 1), texto, mayor }] o un número (marcas
 *  iguales). o: { u, vertical (false), tam (22), flecha (true: punta al final) } */
export function regla(g, x, y, largo, marcas = 5, o = {}) {
  const u = o.u ?? 1, v = !!o.vertical, tam = o.tam ?? 22, fin = v ? [x, y - largo] : [x + largo, y];
  const lista = typeof marcas === 'number' ? Array.from({ length: marcas + 1 }, (_, i) => ({ en: i / marcas, texto: String(i), mayor: true })) : marcas;
  traza(g, P.linea([x, y], fin), { peso: 'detalle', u: sub(u, 0, 0.5) });
  if (o.flecha !== false && u > 0.5) punta(g, fin[0], fin[1], v ? -Math.PI / 2 : 0, { alfa: sub(u, 0.5, 0.6) });
  lista.forEach((m, i) => {
    const k = sub(u, 0.3 + (i / lista.length) * 0.6, 0.45 + (i / lista.length) * 0.6), p = v ? [x, y - largo * m.en] : [x + largo * m.en, y], t = m.mayor === false ? 9 : 16;
    traza(g, P.linea(v ? [p[0] - t, p[1]] : [p[0], p[1] - t], v ? [p[0] + t, p[1]] : [p[0], p[1] + t]), { peso: 'fina', u: k, plumin: false });
    if (m.texto) rotulo(g, m.texto, v ? p[0] - 28 : p[0], v ? p[1] : p[1] + 44, { tam, alinea: v ? 'right' : 'center', u: k });
  });
}

/** Un paso de un proceso: rectángulo (acción), rombo (decisión) o cápsula (principio y fin), con su rótulo dentro.
 *  o: { forma ('rect' | 'rombo' | 'capsula'), u, activo (velo blanco: el paso en el que estamos), tam (30), numero
 *  (un globito con el número del paso) } Devuelve los puntos de enganche { arriba, abajo, izq, der }. */
export function bloque(g, x, y, w, h, texto = '', o = {}) {
  const u = o.u ?? 1, f = o.forma || 'rect';
  const cam = f === 'rombo' ? P.poligono([[x + w / 2, y], [x + w, y + h / 2], [x + w / 2, y + h], [x, y + h / 2]]) : P.rect(x, y, w, h, f === 'capsula' ? h / 2 : 6);
  forma(g, cam, { peso: 'contorno', u: sub(u, 0, 0.55), relleno: o.activo ? 'tinte' : 'papel' });
  if (f === 'rect') traza(g, P.rect(x + 10, y + 10, w - 20, h - 20, 3), { peso: 'pelo', u: sub(u, 0.35, 0.6), alfa: 0.55, plumin: false });
  if (texto) rotulo(g, texto, x + w / 2, y + h / 2 - (medida(texto, o.tam ?? 30, { max: w * (f === 'rombo' ? 0.6 : 0.85) }).h - (o.tam ?? 30)) / 2, { tam: o.tam ?? 30, alinea: 'center', u: sub(u, 0.5, 1), max: w * (f === 'rombo' ? 0.6 : 0.85) });
  if (o.numero != null) { traza(g, P.circulo(x, y, 22), { peso: 'fina', u: sub(u, 0.4, 0.7), plumin: false }); forma(g, P.circulo(x, y, 22), { trazo: null, lleno: sub(u, 0.4, 0.7) }); traza(g, P.circulo(x, y, 22), { peso: 'fina', u: sub(u, 0.4, 0.7), plumin: false }); rotulo(g, String(o.numero), x, y, { tam: 20, alinea: 'center', u: sub(u, 0.6, 0.9) }); }
  return { arriba: [x + w / 2, y], abajo: [x + w / 2, y + h], izq: [x, y + h / 2], der: [x + w, y + h / 2] };
}

/** Un indicador de aguja: arco de 240°, marcas, la aguja en valor (0 a 1) y su pivote. o: { u, marcas (10), rotulos
 *  (['0', ..., 'MAX']), zona (de 0 a 1: el tramo rayado del final, el «peligro») } */
export function cuadrante(g, x, y, r, valor, o = {}) {
  const u = o.u ?? 1, a0 = 150, a1 = 390, n = o.marcas ?? 10;
  forma(g, P.circulo(x, y, r * 1.12), { peso: 'contorno', u: sub(u, 0, 0.4) });
  traza(g, P.arco(x, y, r * 0.92, a0, a1), { peso: 'fina', u: sub(u, 0.2, 0.5), plumin: false });
  if (o.zona != null) { const z0 = a0 + (a1 - a0) * o.zona, ext = P.arco(x, y, r * 0.92, z0, a1).pts, int = P.arco(x, y, r * 0.78, a1, z0).pts; rayado(g, P.poligono([...ext, ...int]), { u: sub(u, 0.5, 0.8), sep: 8 }); }
  for (let i = 0; i <= n; i++) {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), largo = i % 5 === 0 ? 0.2 : 0.1, k = sub(u, 0.3 + (i / n) * 0.3, 0.4 + (i / n) * 0.3);
    traza(g, P.linea([x + c * r * 0.92, y + s * r * 0.92], [x + c * r * (0.92 - largo), y + s * r * (0.92 - largo)]), { peso: i % 5 === 0 ? 'detalle' : 'pelo', u: k, plumin: false });
    if (o.rotulos && o.rotulos[i] != null) rotulo(g, o.rotulos[i], x + c * r * 0.56, y + s * r * 0.56, { tam: r * 0.13, alinea: 'center', u: k });
  }
  const ka = sub(u, 0.6, 0.85), a = ((a0 + (a1 - a0) * limita(valor * ka, -0.05, 1.05)) * Math.PI) / 180;
  if (ka > 0) {
    forma(g, P.poligono([[x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.86], [x + Math.cos(a + Math.PI / 2) * r * 0.05, y + Math.sin(a + Math.PI / 2) * r * 0.05], [x - Math.cos(a) * r * 0.18, y - Math.sin(a) * r * 0.18], [x + Math.cos(a - Math.PI / 2) * r * 0.05, y + Math.sin(a - Math.PI / 2) * r * 0.05]]), { peso: 'detalle', relleno: 'tinte', plumin: false });
    forma(g, P.circulo(x, y, r * 0.08), { peso: 'detalle', relleno: 'tinte', plumin: false });
  }
}

/** Una rejilla de unidades que se llena contando: la cantidad hecha de unidades, un calendario, «7 de cada 10».
 *  Primero se dibuja la rejilla vacía (puntos de construcción) y luego cada celda se rellena con su icono, en orden.
 *  o: { cols (10), filas (10), paso (48: de centro a centro), columnas (lista de cuántas celdas tiene cada columna:
 *  [31, 28, 31...] para un calendario en columnas), porFila (lo mismo por filas: un mes por fila), n (cuántas llenas, con decimales: la última a medias),
 *  orden ('columnas' | 'filas'), u (0 a 1: la rejilla vacía), icono (fn(g, cx, cy, r, k, i): cómo es una unidad; por
 *  defecto, un circulito con su aro), vacias ('punto' | 'aro': cómo se ve una celda aún vacía; 'aro' enseña el hueco
 *  que falta por llenar), cabecera (lista de rótulos encima de cada columna), lateral (lista de rótulos a la izquierda de cada fila), tam (22), marca (índice de la
 *  celda que se destaca con un globo) }
 *  Devuelve { celda(i): [cx, cy], total, w, h }. */
export function rejilla(g, x, y, o = {}) {
  const paso = o.paso ?? 48, r = paso * 0.36;
  const cols = o.columnas ? o.columnas.length : o.porFila ? Math.max(...o.porFila) : o.cols ?? 10, filas = o.porFila ? o.porFila.length : o.columnas ? Math.max(...o.columnas) : o.filas ?? 10;
  const cabe = (c, f) => (o.columnas ? f < o.columnas[c] : o.porFila ? c < o.porFila[f] : true);
  const celdas = [];
  if ((o.orden ?? (o.columnas ? 'columnas' : 'filas')) === 'columnas') { for (let c = 0; c < cols; c++) for (let f = 0; f < filas; f++) { if (cabe(c, f)) celdas.push([c, f]); } }
  else for (let f = 0; f < filas; f++) for (let c = 0; c < cols; c++) if (cabe(c, f)) celdas.push([c, f]);
  const pos = (i) => { const [c, f] = celdas[i]; return [x + paso / 2 + c * paso, y + paso / 2 + f * paso]; };
  const res = { celda: pos, total: celdas.length, w: cols * paso, h: filas * paso };
  const u = o.u ?? 1, n = o.n ?? celdas.length, tam = o.tam ?? 22;
  if (u > 0) {
    // la rejilla vacía: un puntito por celda, y la cabecera
    g.save(); g.fillStyle = LOOK.apagado; g.globalAlpha *= 0.7;
    const hasta = Math.floor(celdas.length * u);
    if (o.vacias === 'aro') { g.restore(); for (let i = 0; i < hasta; i++) { const [cx, cy] = pos(i); traza(g, P.circulo(cx, cy, r), { peso: 'pelo', color: LOOK.apagado, alfa: 0.55, plumin: false, sangrado: 0 }); } }
    else { for (let i = 0; i < hasta; i++) { const [cx, cy] = pos(i); g.beginPath(); g.arc(cx, cy, 2.4, 0, Math.PI * 2); g.fill(); } g.restore(); }
    if (o.lateral) o.lateral.forEach((t, f) => rotulo(g, t, x - tam * 0.5, y + paso / 2 + f * paso, { tam, alinea: 'right', u: sub(u, (f / filas) * 0.8, (f / filas) * 0.8 + 0.2), plumin: false }));
    if (o.cabecera) o.cabecera.forEach((t, c) => rotulo(g, t, x + paso / 2 + c * paso, y - tam * 0.9, { tam, alinea: 'center', u: sub(u, (c / cols) * 0.8, (c / cols) * 0.8 + 0.2), plumin: false }));
  }
  const icono = o.icono || ((g, cx, cy, rr, k) => { traza(g, P.circulo(cx, cy, rr), { peso: 'fina', u: k, plumin: false }); if (k >= 1) { g.save(); g.fillStyle = LOOK.tinte; g.beginPath(); g.arc(cx, cy, rr, 0, Math.PI * 2); g.fill(); g.restore(); traza(g, P.circulo(cx, cy, rr * 0.55), { peso: 'pelo', plumin: false }); } });
  const lleno = Math.min(n, celdas.length);
  for (let i = 0; i < Math.ceil(lleno); i++) { const [cx, cy] = pos(i); icono(g, cx, cy, r, limita(lleno - i), i); }
  return res;
}
