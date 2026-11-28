// signos.js: letra, cifras, etiquetas, flechas y las formas de contar (proceso, barras, porción, comparación,
// unidades). La letra es geométrica y grande (Poppins 700) o pequeña en versalitas muy espaciadas (Poppins 400); nunca
// se funde: sale de su ranura (sube desde su línea de base, recortada) o se destapa. Las cantidades se dibujan a escala:
// el ÁREA es la cantidad (un círculo que vale el doble tiene el radio × 1,41).
import { LOOK, M, TAU, col, io2, in2, limita, lerp, golpe, pasos, escalon } from './base.js';
import { P, forma, trazo, conRegistro } from './formas.js';

const fuente = (peso, tam) => `${peso} ${tam}px "${LOOK.letra}", sans-serif`;

/** Un texto con la letra del look. o: { tam (64), peso (700), tinta ('negro'), alinea ('left' | 'center' | 'right'),
 *  espacio (px entre letras: -0,03 × tam en lo grande; +0,25 × tam en versalitas), p (0 a 1: sale de su ranura),
 *  giro (radianes; -PI/2: en vertical, de abajo arriba), max (ancho máximo) }. x, y: la línea de base. Devuelve el ancho. */
export function texto(g, str, x, y, o = {}) {
  const { tam = 64, peso = 700, tinta = 'negro', alinea = 'left', p = 1, giro = 0 } = o;
  const espacio = o.espacio ?? (tam >= 90 ? -0.03 * tam : 0);
  if (p <= 0 || !str) return 0;
  g.save();
  g.translate(x, y); if (giro) g.rotate(giro);
  g.font = fuente(peso, tam); g.letterSpacing = `${espacio}px`; g.textAlign = alinea; g.textBaseline = 'alphabetic';
  const w = Math.min(o.max || 1e5, g.measureText(str).width);
  if (p < 1) {
    const x0 = alinea === 'center' ? -w / 2 : alinea === 'right' ? -w : 0;
    g.beginPath(); g.rect(x0 - tam, -tam * 1.15, w + tam * 2, tam * 1.45); g.clip();
    g.translate(0, tam * 1.3 * (1 - io2(p)));
  }
  conRegistro(g, tinta, () => { g.fillStyle = col(tinta); g.fillText(str, 0, 0, o.max); });
  g.letterSpacing = '0px';
  g.restore();
  return w;
}
/** Un titular: una o dos palabras enormes (tam 150 a 220), letra a letra desde su ranura, cada letra un poco después
 *  (cada: s entre letras). o: lo de texto() + { t, t0, cada (0,04) }. Con t y t0 se anima solo. */
export function titular(g, str, x, y, o = {}) {
  const { tam = 180, tinta = 'negro', alinea = 'left', t = 99, t0 = -10, cada = 0.04, giro = 0 } = o;
  g.save(); g.font = fuente(700, tam); g.letterSpacing = `${-0.03 * tam}px`;
  const w = g.measureText(str).width; g.restore();
  let cx = alinea === 'center' ? -w / 2 : alinea === 'right' ? -w : 0;
  g.save(); g.translate(x, y); if (giro) g.rotate(giro);
  [...str].forEach((ch, i) => {
    g.save(); g.font = fuente(700, tam); g.letterSpacing = `${-0.03 * tam}px`; const cw = g.measureText(ch).width; g.restore();
    texto(g, ch, cx, 0, { tam, tinta, p: golpe(t, t0 + i * cada, 0.3), espacio: 0 });
    cx += cw;
  });
  g.restore();
  return w;
}
/** Un rótulo pequeño: versalitas espaciadas (Poppins 400, tam 40, espacio 0,22 em) con una barra corta delante.
 *  Para nombrar, no para explicar: dos o tres palabras. o: { tam, tinta, barra (tinta de la barra o null), p, alinea,
 *  fondo (una tinta: una regleta detrás, para que se lea encima de formas; 'papel' casi siempre) }. */
export function rotulo(g, str, x, y, o = {}) {
  const { tam = 40, tinta = 'negro', barra = 'rojo', p = 1, alinea = 'left', fondo = null } = o;
  if (p <= 0) return 0;
  if (fondo) {
    g.save(); g.font = fuente(400, tam); g.letterSpacing = `${tam * 0.22}px`;
    const w = g.measureText(String(str).toUpperCase()).width + (barra && alinea === 'left' ? tam * 1.4 : 0); g.restore();
    const x0 = alinea === 'center' ? x - w / 2 : alinea === 'right' ? x - w : x;
    forma(g, P.rect(x0 - tam * 0.5, y - tam * 1.05, (w + tam) * io2(p), tam * 1.5), fondo);
  }
  const w = texto(g, String(str).toUpperCase(), x + (barra && alinea === 'left' ? tam * 1.4 : 0), y, { tam, peso: 400, tinta, espacio: tam * 0.22, p, alinea });
  if (barra && alinea === 'left') forma(g, P.rect(x, y - tam * 0.42, tam * 0.9 * io2(p), tam * 0.24), barra);
  return w;
}

/** Una cifra enorme que cuenta. o: { valor, de (0), t, t0, d (0,8: cuánto tarda en contar), tam (260), tinta ('negro'),
 *  alinea ('left'), decimales (0), antes (''), despues ('' : '%', ' €'...), bloque (tinta de un bloque detrás, en
 *  módulos, o null), miles (true: 12.000) }. x, y: la línea de base. Devuelve el ancho. */
export function cifra(g, x, y, o = {}) {
  const { valor = 0, de = 0, t = 99, t0 = -10, d = 0.8, tam = 260, tinta = 'negro', alinea = 'left', decimales = 0, antes = '', despues = '', bloque = null, miles = true } = o;
  const v = lerp(de, valor, io2((t - t0) / d));
  let s = v.toFixed(decimales);
  if (miles) { const [e, dd] = s.split('.'); s = e.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (dd ? ',' + dd : ''); } else s = s.replace('.', ',');
  const str = antes + s + despues;
  g.save(); g.font = fuente(700, tam); g.letterSpacing = `${-0.04 * tam}px`;
  const wFinal = g.measureText(antes + (miles ? valor.toFixed(decimales).replace(/\B(?=(\d{3})+(?!\d))/g, '.') : valor.toFixed(decimales)) + despues).width;
  g.restore();
  if (bloque) {
    const x0 = alinea === 'center' ? x - wFinal / 2 : alinea === 'right' ? x - wFinal : x;
    const bx = Math.floor((x0 - LOOK.x0) / M) * M + LOOK.x0 - M * 0.5, by = y - tam * 0.95;
    forma(g, P.rect(bx, by, Math.ceil((wFinal + M) / M) * M, Math.ceil(tam * 0.75 / M) * M), bloque);
  }
  return texto(g, str, x, y, { tam, tinta, alinea, espacio: -0.04 * tam, p: golpe(t, t0 - 0.2, 0.3) }) || wFinal;
}

/** Una etiqueta con su línea: un punto sobre la cosa (ax, ay), una línea fina en ángulo recto hasta el rótulo (x, y).
 *  o: { texto, u (0 a 1: la línea se traza y el rótulo sube al final), tinta ('negro'), punto ('rojo'), tam (40) }. */
export function etiqueta(g, ax, ay, x, y, o = {}) {
  const { u = 1, tinta = 'negro', punto = 'rojo', tam = 40 } = o;
  if (u <= 0) return;
  forma(g, P.circulo(ax, ay, 16 * io2(limita(u * 4))), punto);
  const pts = [[ax, ay], [ax, y - tam * 0.35], [x - (x > ax ? 14 : -14), y - tam * 0.35]];
  const largo = Math.abs(y - ay) + Math.abs(x - ax);
  trazo(g, P.linea(pts), { tinta, grosor: LOOK.fina, u: io2(u * 1.4), largo });
  rotulo(g, o.texto || '', x, y, { tam, tinta, barra: null, p: limita((u - 0.6) / 0.4), alinea: x >= ax ? 'left' : 'right' });
}

/** Una flecha gruesa de barra y punta triangular por unos puntos (en ángulo recto, que es lo del look). o: { grosor
 *  (40), tinta ('negro'), u (0 a 1: se va trazando con la punta delante), punta (1: tamaño de la punta) }. */
export function flecha(g, pts, o = {}) {
  const { grosor = 40, tinta = 'negro', u = 1, punta = 1 } = o;
  if (u <= 0 || pts.length < 2) return;
  const tramos = []; let total = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); tramos.push(l); total += l; }
  const ph = grosor * 1.9 * punta, quiero = Math.max(0, io2(u) * total);
  let resto = quiero, fin = pts[0], dir = [1, 0];
  const camino = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], l = tramos[i - 1];
    dir = [(bx - ax) / l, (by - ay) / l];
    if (resto <= l) { fin = [ax + dir[0] * resto, ay + dir[1] * resto]; camino.push(fin); break; }
    resto -= l; camino.push(pts[i]); fin = pts[i];
  }
  const cuerpo = camino.slice(); const L = cuerpo.length - 1;
  cuerpo[L] = [fin[0] - dir[0] * ph * 0.6, fin[1] - dir[1] * ph * 0.6];
  const z = Math.hypot(g.getTransform().a, g.getTransform().b) || 1;
  trazo(g, P.linea(cuerpo), { tinta, grosor: grosor * z, cabo: 'butt' });
  const nx = -dir[1], ny = dir[0];
  forma(g, P.poligono([[fin[0], fin[1]], [fin[0] - dir[0] * ph + nx * ph * 0.62, fin[1] - dir[1] * ph + ny * ph * 0.62], [fin[0] - dir[0] * ph - nx * ph * 0.62, fin[1] - dir[1] * ph - ny * ph * 0.62]]), tinta);
}

/** Un proceso: estaciones en fila (o en columna) unidas por una barra, y una ficha que salta de una a otra a golpes.
 *  pasos: los nombres (o null), x0, y: la primera estación; o: { sep (2 × M), vertical, t, t0 (cuándo empieza a
 *  aparecer), salta (cuándo empieza la ficha a saltar; sin él no hay ficha), tintas, formas (['circulo', 'cuadro',
 *  'triangulo']), r (0,6 × M), ficha ('negro'), tam (40) }. Devuelve los centros. */
export function proceso(g, nombres, x0, y, o = {}) {
  const { sep = 2 * M, vertical = false, t = 99, t0 = -10, salta = null, tintas = ['amarillo', 'rojo', 'azul'], formas = ['circulo', 'cuadro', 'triangulo'], r = 0.6 * M, ficha = 'negro', tam = 40 } = o;
  const n = nombres.length, c = nombres.map((_, i) => (vertical ? [x0, y + i * sep] : [x0 + i * sep, y]));
  for (let i = 0; i < n - 1; i++) {
    const u = golpe(t, escalon(t0, i + 0.5, 0.25), 0.3), [ax, ay] = c[i], [bx, by] = c[i + 1];
    if (u > 0) forma(g, vertical ? P.rect(ax - 7, ay, 14, (by - ay) * u) : P.rect(ax, ay - 7, (bx - ax) * u, 14), 'negro');
  }
  c.forEach(([x, yy], i) => {
    const u = golpe(t, escalon(t0, i, 0.25), 0.3), tipo = formas[i % formas.length], tinta = tintas[i % tintas.length];
    if (u <= 0) return;
    g.save(); g.translate(x, yy); g.scale(io2(u), io2(u));
    if (tipo === 'circulo') forma(g, P.circulo(0, 0, r), tinta);
    else if (tipo === 'cuadro') forma(g, P.cuadrado(0, 0, r * 1.75), tinta);
    else forma(g, P.triangulo(-r, -r * 0.95, r * 2, r * 1.8), tinta);
    g.restore();
    if (nombres[i]) rotulo(g, nombres[i], vertical ? x + r + 30 : x, vertical ? yy + tam * 0.35 : yy + r + tam * 1.6, { tam, barra: null, alinea: vertical ? 'left' : 'center', p: golpe(t, escalon(t0, i, 0.25) + 0.15, 0.3) });
  });
  if (salta != null && t >= salta) {
    const k = pasos(t, salta, n - 1), i = Math.min(n - 2, Math.floor(k)), f = k - i;
    const [ax, ay] = c[Math.max(0, i)], [bx, by] = c[Math.min(n - 1, i + 1)];
    const fx = lerp(ax, bx, f), fy = lerp(ay, by, f) - (vertical ? 0 : Math.sin(f * Math.PI) * M * 0.6);
    forma(g, P.circulo(fx, fy - (vertical ? 0 : r * 1.55), r * 0.38), ficha);
  }
  return c;
}

/** Barras a escala (la altura es la cantidad), de pie sobre una base negra, una por golpe. valores: números; x0, y:
 *  la base a la izquierda; o: { alto (5 × M: la mayor), ancho (0,8 × M), sep (M), t, t0, tintas, marca (índice de la
 *  que la voz señala: va en rojo, las demás en azul), nombres }. */
export function barras(g, valores, x0, y, o = {}) {
  const { alto = 5 * M, ancho = 0.8 * M, sep = M, t = 99, t0 = -10, marca = -1, nombres = [], tam = 40 } = o;
  const max = Math.max(...valores.map(Math.abs), 1e-6);
  valores.forEach((v, i) => {
    const u = golpe(t, escalon(t0, i, LOOK.golpe / 2), 0.35), h = (alto * v / max) * u, x = x0 + i * sep + (sep - ancho) / 2;
    forma(g, P.rect(x, y - h, ancho, h), o.tintas ? o.tintas[i % o.tintas.length] : i === marca ? 'rojo' : 'azul');
    if (nombres[i]) rotulo(g, nombres[i], x + ancho / 2, y + tam * 1.8, { tam, barra: null, alinea: 'center', p: u });
  });
  forma(g, P.rect(x0 - 10, y, valores.length * sep + 20, 10), 'negro');
}

/** Una porción de un todo: el círculo entero en una tinta y la parte en otra, que se barre como una aguja.
 *  frac: de 0 a 1; o: { u (0 a 1: el barrido), todo ('amarillo'), parte ('rojo'), aro ('negro' o null) }. */
export function porcion(g, x, y, r, frac, o = {}) {
  const { u = 1, todo = 'amarillo', parte = 'rojo', aro = null } = o;
  if (aro) forma(g, P.circulo(x, y, r * 1.06), aro);
  forma(g, P.circulo(x, y, r), todo);
  const a = frac * TAU * io2(u);
  if (a > 0) forma(g, P.sector(x, y, r, 0, a), parte);
  forma(g, P.rect(x - 3, y - r, 6, r), 'negro');
}

/** Dos cantidades comparadas por su área: dos cuadrados (o círculos) apoyados en la misma línea. a, b: los valores;
 *  x, y: la base, entre los dos; o: { lado (5 × M: el lado del mayor), forma ('cuadro' | 'circulo'), tintas (['azul',
 *  'rojo']), u (0 a 1: crecen desde su esquina) }. Devuelve los dos centros y lados. */
export function comparar(g, a, b, x, y, o = {}) {
  const { lado = 5 * M, forma: tipo = 'cuadro', tintas = ['azul', 'rojo'], u = 1, hueco = M * 0.25 } = o;
  const max = Math.max(a, b), la = lado * Math.sqrt(a / max), lb = lado * Math.sqrt(b / max), k = io2(u);
  const sale = [[x - hueco / 2 - la, la], [x + hueco / 2, lb]];
  sale.forEach(([x0, l], i) => {
    const s = l * k;
    if (s <= 0) return;
    if (tipo === 'circulo') forma(g, P.circulo(i ? x0 + s / 2 : x0 + l - s / 2, y - s / 2, s / 2), tintas[i]);
    else forma(g, P.rect(i ? x0 : x0 + l - s, y - s, s, s), tintas[i]);
  });
  forma(g, P.rect(x - lado * 1.1, y, lado * 2.2, 8), 'negro');
  return [{ x: x - hueco / 2 - la / 2, lado: la }, { x: x + hueco / 2 + lb / 2, lado: lb }];
}

/** Unidades: n puntos (o cuadrados) en una cuadrícula de `cols` columnas, módulo a módulo; los `marcadas` primeros en
 *  la tinta de marca. Para «1 de cada 4», «30 personas». o: { lado (0,7 × M), sep (M), t, t0 (una por cada `cada` s),
 *  cada (0,05), marcadas (0), tinta ('negro'), marca ('rojo'), forma ('circulo' | 'cuadro') }. */
export function unidades(g, n, cols, x0, y0, o = {}) {
  const { lado = 0.7 * M, sep = M, t = 99, t0 = -10, cada = 0.05, marcadas = 0, tinta = 'negro', marca = 'rojo', forma: tipo = 'circulo' } = o;
  for (let i = 0; i < n; i++) {
    const c = i % cols, f = Math.floor(i / cols), u = golpe(t, t0 + i * cada, 0.25);
    if (u <= 0) continue;
    const x = x0 + c * sep + sep / 2, y = y0 + f * sep + sep / 2, s = lado * io2(u);
    const tt = i < marcadas ? marca : tinta;
    if (tipo === 'cuadro') forma(g, P.cuadrado(x, y, s), tt); else forma(g, P.circulo(x, y, s / 2), tt);
  }
}

/** Un «no»: dos barras rojas en aspa encima de algo (x, y: el centro; s: el lado). u: se trazan una detrás de otra. */
export function tacha(g, x, y, s = 360, u = 1, tinta = 'rojo') {
  const w = s * 0.13, a = io2(limita(u * 2)), b = io2(limita(u * 2 - 1)), h = s / 2;
  if (a > 0) forma(g, P.barra(x - h, y - h, x - h + s * a, y - h + s * a, w), tinta);
  if (b > 0) forma(g, P.barra(x + h, y - h, x + h - s * b, y - h + s * b, w), tinta);
}
/** Un «sí»: un círculo azul con la marca calada en papel. */
export function vale(g, x, y, r = 120, u = 1, o = {}) {
  const { tinta = 'azul', marca = 'papel' } = o;
  if (u <= 0) return;
  forma(g, P.circulo(x, y, r * io2(limita(u * 2))), tinta);
  const k = io2(limita(u * 2 - 0.8));
  if (k > 0) trazo(g, P.linea([[x - r * 0.45, y + r * 0.02], [x - r * 0.1, y + r * 0.35], [x + r * 0.5, y - r * 0.35]]), { tinta: marca, grosor: r * 0.2 * (Math.hypot(g.getTransform().a, g.getTransform().b) || 1), u: k, largo: r * 1.4, cabo: 'square' });
}
/** El puntero de una interfaz: un triángulo negro con su rabo. x, y: la punta. pulsa (0 a 1): un aro sale al pulsar. */
export function puntero(g, x, y, s = 70, pulsa = 0) {
  if (pulsa > 0 && pulsa < 1) forma(g, P.anillo(x, y, s * 0.9 * io2(pulsa), s * 0.9 * io2(pulsa) + 8), 'rojo');
  forma(g, P.poligono([[x, y], [x, y + s], [x + s * 0.28, y + s * 0.74], [x + s * 0.48, y + s * 1.12], [x + s * 0.62, y + s * 1.04], [x + s * 0.44, y + s * 0.68], [x + s * 0.74, y + s * 0.68]]), 'negro');
}
