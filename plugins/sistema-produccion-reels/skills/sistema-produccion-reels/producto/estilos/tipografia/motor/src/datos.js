// datos.js: cifras, pasos y comparaciones dichos con letra, barra y filete. Las barras tienen masa (pocas y anchas,
// nunca una gráfica de muchas columnas finas), los números son grandes y la nota es pequeña. Solo un elemento por
// pieza lleva la señal: el que la voz marca.
import { LOOK, limita, tono, lineal, exacta, col, cols } from './base.js';
import { palabra, marca, nota, cifra, mide } from './letra.js';
import { bloque, filete, flecha, barra } from './formas.js';

/** Barras con masa: la altura es la cantidad. datos: [{ valor, nombre, marca (true: va en señal) }]. Ocupan de x a
 *  x + ancho, con el suelo en y y la más alta de alto px. o: { u (crecen una tras otra, lineal), max (el valor que
 *  llena alto), cifras (true: el valor encima de cada barra, en grande), sufijo ('%'), hueco (0,22 del módulo) }. */
export function barras(g, datos, x, y, ancho, alto, o = {}) {
  const n = datos.length, hueco = o.hueco ?? 0.22, m = ancho / (n - hueco), w = m * (1 - hueco), u = o.u ?? 1;
  const max = o.max ?? Math.max(...datos.map((d) => d.valor));
  datos.forEach((d, i) => {
    const ui = exacta(limita(u * (n * 0.6 + 0.4) - i * 0.6)), h = alto * (d.valor / max) * ui, bx = x + i * m;
    bloque(g, bx, y - h, w, h, { color: d.marca ? 'senal' : o.color || 'tinta' });
    if (o.cifras !== false && ui > 0.6) cifra(g, bx, y - h - 18, { hasta: d.valor, k: ui, tam: Math.min(96, w * 0.62), letra: 'grande', despues: o.sufijo || '', colorUnidad: d.marca ? 'senal' : 'tinta', color: d.marca ? 'senal' : 'tinta', decimales: o.decimales });
    if (d.nombre) marca(g, d.nombre, bx, y + 40, { tam: 24, color: 'tinta', u: limita(ui * 2) });
  });
  filete(g, x - 12, y + 1, x + ancho + 12, y + 1, { u: lineal(u * 3), grosor: LOOK.filete });
}

/** Una parte de un todo, como una barra entera partida (no una tarta): el todo en gris2 y la parte en señal, con su
 *  cifra encima. o: { parte (0 a 1), u, alto (120), cifra (true), nombre, resto (texto del resto) }. */
export function porcion(g, x, y, ancho, o = {}) {
  const p = limita(o.parte ?? 0.3), u = o.u ?? 1, alto = o.alto ?? 120;
  bloque(g, x, y, ancho, alto, { u: lineal(u * 2), color: 'gris2' });
  const k = exacta(limita(u * 2 - 0.6));
  bloque(g, x, y, ancho * p * k, alto, { color: 'senal' });
  if (o.cifra !== false) cifra(g, x, y - 28, { hasta: Math.round(p * 100), k, tam: o.tamCifra || 220, despues: '%', colorUnidad: 'senal' });
  if (o.nombre) marca(g, o.nombre, x, y + alto + 44, { tam: 24, color: 'tinta', u: k });
  if (o.resto) marca(g, o.resto, x + ancho, y + alto + 44, { tam: 24, alinea: 'right', u: k });
}

/** Unidades: una rejilla de cuadrados (filas × columnas) en orden de lectura. Uno de cada n, cuántos de cien, una por
 *  día, una por cliente. o: { filas, columnas, total (cuántas hay: filas × columnas si no; las que sobran de la última
 *  fila no se dibujan), llenas (cuántas van llenas en tinta: con decimales y animado, se llenan una a una «365 de 384»;
 *  las demás, vacías en gris2 (con contraste: en gris1 se ven desvaídas); si no se da, todas llenas), marcados (las primeras, en señal), lado (px) o ancho (px: el
 *  lado sale de las columnas que caben; para muchas unidades), hueco (0,28 del lado), u (aparecen en orden de lectura,
 *  rápido aunque sean cientos), color, vacia ('gris2') }. Devuelve { x0, y0, x1, y1, lado }: mira y1 antes de poner
 *  nada debajo, y que y0 quede por debajo de la fila de marcas (UTIL.yPlano). */
export function unidades(g, x, y, o = {}) {
  const f = o.filas || 10, c = o.columnas || 10, hk = 0.28;
  const lado = o.lado || (o.ancho ? o.ancho / (c + (c - 1) * hk) : 64), h = o.hueco ?? lado * hk, u = o.u ?? 1;
  const n = Math.min(o.total ?? f * c, f * c), marc = o.marcados ?? 0, llenas = o.llenas ?? n;
  const paso = Math.min(0.25, 6 / n);        // con muchas, la serie entra igual de deprisa
  for (let i = 0; i < n; i++) {
    const k = limita(u * (n * paso + 1) - i * paso); if (k <= 0) continue;
    const xx = x + (i % c) * (lado + h), yy = y + Math.floor(i / c) * (lado + h), s = lado * exacta(k);
    const lleno = limita(llenas - i);
    if (lleno < 1) bloque(g, xx + (lado - s) / 2, yy + (lado - s) / 2, s, s, { color: o.vacia || 'gris2' });
    if (lleno > 0) bloque(g, xx + (lado - s) / 2, yy + (lado - s) / 2, s, s, { color: i < marc ? 'senal' : o.color || 'tinta', u: exacta(lleno), desde: 'abajo' });
  }
  const filasUsadas = Math.ceil(n / c);
  return { x0: x, y0: y, x1: x + c * lado + (c - 1) * h, y1: y + filasUsadas * lado + (filasUsadas - 1) * h, lado };
}

/** Comparar dos cifras lado a lado, en un pliego partido por un filete vertical: a la izquierda «antes», a la derecha
 *  «después». a, b: { valor, nombre, despues ('%', ' €'...), marca }. o: { u, y (base de las cifras), tam }. */
export function comparar(g, a, b, o = {}) {
  const u = o.u ?? 1, y = o.y ?? 1100, tam = o.tam || 300, mitad = col(3) - 12;
  filete(g, mitad, y - tam * 1.1, mitad, y + 120, { u: lineal(u * 2), grosor: 2 });
  [[a, col(0)], [b, col(3) + 12]].forEach(([d, x], i) => {
    const k = exacta(limita(u * 2 - 0.4 - i * 0.6));
    if (k <= 0) return;
    const r = cifra(g, x, y, { hasta: d.valor, k, ancho: d.ancho, tam: d.ancho ? undefined : tam, despues: d.despues || '', antes: d.antes || '', color: d.marca ? 'senal' : 'tinta', colorUnidad: d.marca ? 'senal' : 'tinta', decimales: d.decimales, u: limita(k * 3) });
    if (d.nombre) nota(g, d.nombre, x, y + 96, { u: k, ancho: cols(2), color: 'tinta' });
    return r;
  });
}

/** Un proceso de pasos numerados: cada paso es un número grande (01, 02...) con un filete y su rótulo, unidos por
 *  flechas rectas; el paso activo va en señal. pasos: ['texto', ...]. o: { u (llegan en orden), activo (índice),
 *  vertical (true: uno debajo de otro; si no, en fila), x, y, paso (px entre pasos) }. */
export function proceso(g, pasos, o = {}) {
  const n = pasos.length, u = o.u ?? 1, vert = o.vertical ?? true, x = o.x ?? col(0), y = o.y ?? 640, d = o.paso ?? (vert ? 250 : 320);
  pasos.forEach((p, i) => {
    const k = exacta(limita(u * n - i)); if (k <= 0) return;
    const px = vert ? x : x + i * d, py = vert ? y + i * d : y, act = o.activo === i;
    palabra(g, String(i + 1).padStart(2, '0'), px, py + 150, { tam: 190, color: act ? 'senal' : 'tinta', u: k });
    filete(g, px + 190, py + 22, px + 190 + (vert ? cols(4) - 60 : d - 210), py + 22, { u: k, grosor: 2 });
    palabra(g, p, px + 190, py + 96, { letra: 'rotulo', tam: 56, color: act ? 'senal' : 'tinta', u: limita(k * 1.5 - 0.3) });
    if (i < n - 1) {
      const kk = lineal(limita(u * n - i - 0.6) * 2.5);
      if (vert) flecha(g, [[px + 60, py + 176], [px + 60, py + d - 6]], { u: kk, grosor: 10, punta: 26 });
      else flecha(g, [[px + 150, py + 60], [px + d - 20, py + 60]], { u: kk, grosor: 10, punta: 26 });
    }
  });
}

/** Una regla de tiempo o de escala: un filete largo con marcas cada paso y rótulos, y un cabezal en señal que avanza
 *  lineal (la única cosa que va por libre). o: { marcas (['9:00', '12:00'...]), k (0 a 1: dónde va el cabezal), u,
 *  lectura (el texto del cabezal) }. */
export function regla(g, x0, x1, y, o = {}) {
  const u = o.u ?? 1, ms = o.marcas || [], n = Math.max(1, ms.length - 1);
  filete(g, x0, y, x1, y, { u: lineal(u * 1.5), grosor: LOOK.filete });
  ms.forEach((m, i) => {
    const x = x0 + ((x1 - x0) * i) / n, k = limita(u * 1.5 - (i / n) * 0.5); if (k <= 0) return;
    filete(g, x, y, x, y + 28, { grosor: 2 });
    marca(g, m, x, y + 64, { tam: 22, color: 'tinta', alinea: i === 0 ? 'left' : i === n ? 'right' : 'center', u: k });
  });
  if (o.k != null && u > 0.5) {
    const x = x0 + (x1 - x0) * limita(o.k);
    bloque(g, x - 3, y - 96, 6, 96, { color: 'senal' });
    bloque(g, x - 13, y - 112, 26, 26, { color: 'senal' });
    if (o.lectura) marca(g, o.lectura, x + 22, y - 90, { tam: 22, color: 'senal' });
  }
}

/** Una lista numerada con un filete entre filas (una ficha técnica, un horario, un menú). filas: ['texto', ...] o
 *  [{ texto, valor, marca, tachada }]. o: { u (las filas bajan una tras otra), alto (fila: 120), ancho }. */
export function lista(g, filas, x, y, o = {}) {
  const alto = o.alto || 120, ancho = o.ancho || cols(6), u = o.u ?? 1, n = filas.length;
  filas.forEach((f, i) => {
    const d = typeof f === 'string' ? { texto: f } : f, k = exacta(limita(u * n - i)); if (k <= 0) return;
    const yy = y + i * alto;
    filete(g, x, yy, x + ancho, yy, { u: lineal(k * 1.5), grosor: 2 });
    marca(g, String(i + 1).padStart(2, '0'), x, yy + 52, { tam: 22, u: k });
    palabra(g, d.texto, x + 64, yy + alto * 0.68, { letra: 'rotulo', tam: Math.min(60, alto * 0.48), color: d.marca ? 'senal' : 'tinta', u: k });
    if (d.valor != null) palabra(g, String(d.valor), x + ancho, yy + alto * 0.7, { tam: alto * 0.62, color: d.marca ? 'senal' : 'tinta', alinea: 'right', u: k });
    if (d.tachada) { const m = mide(g, d.texto, { letra: 'rotulo', tam: Math.min(60, alto * 0.48) }); barra(g, x + 56, yy + alto * 0.52, x + 72 + m.w, yy + alto * 0.52, { color: 'senal', grosor: 8, u: lineal(limita(k * 2 - 1)) }); }
  });
  filete(g, x, y + n * alto, x + ancho, y + n * alto, { u: lineal(u * 1.5 - 0.5), grosor: 2 });
}

/** Vale: un visto hecho con dos barras en ángulo recto girado (lo que está bien, lo que se cumple). o: { u, color }. */
export function vale(g, x, y, tam, o = {}) {
  const u = o.u ?? 1, gr = tam * 0.16;
  g.save(); g.translate(x, y); g.rotate(Math.PI / 4);
  bloque(g, -tam * 0.1, tam * 0.3 - gr, tam * 0.34, gr, { u: limita(u * 2), color: o.color || 'senal', desde: 'izq' });
  bloque(g, tam * 0.24 - gr, -tam * 0.5, gr, tam * 0.8, { u: limita(u * 2 - 1), color: o.color || 'senal', desde: 'abajo' });
  g.restore();
}
/** No: una cruz de dos barras (lo que no, lo que se quita). o: { u, color }. */
export function cruz(g, x, y, tam, o = {}) {
  const u = o.u ?? 1, s = tam / 2;
  barra(g, x - s, y - s, x + s, y + s, { u: limita(u * 2), color: o.color || 'senal', grosor: tam * 0.16 });
  barra(g, x + s, y - s, x - s, y + s, { u: limita(u * 2 - 1), color: o.color || 'senal', grosor: tam * 0.16 });
}
