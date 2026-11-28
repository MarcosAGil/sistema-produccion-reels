// objetos.js: objetos muy comunes hechos SOLO con las formas base, como modelo de cómo se construye cualquier cosa en
// este look. Cada uno es una silueta reconocible + dos o tres detalles en otra tinta, nada más. Un objeto que no está
// aquí se hace igual en el shots.js del vídeo (GUIA.md, «Cómo se dibuja algo nuevo»).
//
// Regla de tintas de todos: la masa grande en una primaria, el detalle que la hace reconocible en otra, el negro para
// lo que es línea o pieza pequeña (ruedas, letras, bisagras) y el papel para los huecos (ventanas, pantallas, agujeros).
import { LOOK, M, TAU, io2, limita, lerp, col } from './base.js';
import { P, forma, trazo, conRegistro } from './formas.js';

/** Una casa (un edificio, un hogar, una tienda): cuadrado + tejado triangular + puerta + ventana partida. x, y: el
 *  centro del suelo; s: el lado del cuerpo. o: { cuerpo ('amarillo'), tejado ('rojo'), puerta ('negro'), ventana ('azul'),
 *  luz (0 a 1: la ventana se enciende en amarillo) }. */
export function casa(g, x, y, s = 360, o = {}) {
  const { cuerpo = 'amarillo', tejado = 'rojo', puerta = 'negro', ventana = 'azul', luz = 0 } = o;
  forma(g, P.rect(x - s / 2, y - s, s, s), cuerpo);
  forma(g, P.triangulo(x - s * 0.6, y - s - s * 0.62, s * 1.2, s * 0.62), tejado);
  forma(g, P.rect(x + s * 0.08, y - s * 0.55, s * 0.28, s * 0.55), puerta);
  forma(g, P.circulo(x + s * 0.3, y - s * 0.27, s * 0.025), 'papel');
  const vx = x - s * 0.38, vy = y - s * 0.78, vl = s * 0.32;
  forma(g, P.rect(vx, vy, vl, vl), luz > 0.5 ? (cuerpo === 'amarillo' ? 'rojo' : 'amarillo') : ventana);
  forma(g, P.rect(vx + vl / 2 - s * 0.012, vy, s * 0.024, vl), 'papel');
  forma(g, P.rect(vx, vy + vl / 2 - s * 0.012, vl, s * 0.024), 'papel');
}

/** Una caja (un paquete, un envío, un producto embalado) en axonometría plana: tres caras, tres tintas. x, y: el centro
 *  de la base delantera; s: el lado. o: { frente ('amarillo'), tapa ('rojo'), lado ('azul'), cinta ('negro'), abierta (0 a 1:
 *  las solapas se levantan) }. */
export function caja(g, x, y, s = 300, o = {}) {
  const { frente = 'amarillo', tapa = 'rojo', lado = 'azul', cinta = 'negro', abierta = 0 } = o;
  const d = s * 0.38, x0 = x - s / 2, y0 = y - s;
  forma(g, P.poligono([[x0 + s, y0], [x0 + s + d, y0 - d], [x0 + s + d, y - d], [x0 + s, y]]), lado);
  forma(g, P.poligono([[x0, y0], [x0 + d, y0 - d], [x0 + s + d, y0 - d], [x0 + s, y0]]), tapa);
  if (abierta > 0) {
    const a = io2(abierta) * 1.9;
    g.save(); g.translate(x0, y0); g.rotate(-a * 0.5);
    forma(g, P.poligono([[0, 0], [s * 0.5, 0], [s * 0.5 + d * 0.5, -d * 0.5], [d * 0.5, -d * 0.5]]), tapa);
    g.restore();
  }
  forma(g, P.rect(x0, y0, s, s), frente);
  const cw = s * 0.14;
  forma(g, P.rect(x - cw / 2, y0, cw, s * 0.42), cinta);
  forma(g, P.poligono([[x - cw / 2, y0], [x - cw / 2 + d, y0 - d], [x + cw / 2 + d, y0 - d], [x + cw / 2, y0]]), cinta);
  forma(g, P.rect(x0 + s * 0.1, y - s * 0.26, s * 0.3, s * 0.08), cinta);   // la etiqueta
  forma(g, P.rect(x0 + s * 0.1, y - s * 0.14, s * 0.18, s * 0.05), cinta);
}

/** Una pantalla con su interfaz: un móvil, un monitor o una ventana. x, y: el centro; w, h: su tamaño (móvil 300 × 600;
 *  monitor 720 × 460). o: { tipo ('movil' | 'monitor' | 'ventana'), marco ('negro'), barra ('azul'), contenido ('lista' |
 *  'grafica' | 'texto' | 'boton' | fn(g, x0, y0, w, h)), u (0 a 1: el contenido va llegando, fila a fila), t (el cursor
 *  parpadea), acento ('rojo') }. Devuelve la caja de la pantalla [x0, y0, w, h] para dibujar encima. */
export function pantalla(g, x, y, w = 300, h = 600, o = {}) {
  const { tipo = 'movil', marco = 'negro', barra = 'azul', contenido = 'lista', u = 1, t = 0, acento = 'rojo' } = o;
  const b = tipo === 'movil' ? w * 0.06 : tipo === 'monitor' ? w * 0.035 : 0;
  if (tipo === 'monitor') {
    forma(g, P.rect(x - w * 0.05, y + h / 2, w * 0.1, h * 0.2), marco);
    forma(g, P.rect(x - w * 0.22, y + h / 2 + h * 0.18, w * 0.44, h * 0.05), marco);
  }
  if (b) forma(g, P.rect(x - w / 2, y - h / 2, w, h), marco);
  const x0 = x - w / 2 + b, y0 = y - h / 2 + (tipo === 'movil' ? b * 1.6 : b), sw = w - 2 * b, sh = h - (tipo === 'movil' ? b * 3.2 : 2 * b);
  forma(g, P.rect(x0, y0, sw, sh), 'papel');
  if (tipo === 'ventana') {   // una ventana suelta: un marco fino de tinta negra y la barra con sus tres puntos
    const e = Math.max(6, w * 0.012);
    forma(g, P.poligono([[x0 - e, y0 - e], [x0 + sw + e, y0 - e], [x0 + sw + e, y0 + sh + e], [x0 - e, y0 + sh + e]]), marco);
    forma(g, P.rect(x0, y0, sw, sh), 'papel');
  }
  const bh = Math.min(sh * 0.12, 90);
  forma(g, P.rect(x0, y0, sw, bh), barra);
  [0, 1, 2].forEach((i) => forma(g, P.circulo(x0 + bh * 0.45 + i * bh * 0.42, y0 + bh / 2, bh * 0.12), i === 0 ? acento : 'papel'));
  if (tipo === 'movil') forma(g, P.rect(x - w * 0.12, y + h / 2 - b * 1.05, w * 0.24, b * 0.45), 'papel');
  const cx0 = x0 + sw * 0.08, cw = sw * 0.84, cy0 = y0 + bh + sh * 0.06, ch = sh - bh - sh * 0.1;
  if (typeof contenido === 'function') contenido(g, cx0, cy0, cw, ch);
  else if (contenido === 'lista') {
    const n = 4, fh = ch / n;
    for (let i = 0; i < n; i++) {
      const k = limita(u * n - i); if (k <= 0) continue;
      const fy = cy0 + i * fh, r = Math.min(fh * 0.28, cw * 0.1);
      forma(g, P.circulo(cx0 + r, fy + fh * 0.35, r * io2(k)), i === 0 ? acento : i % 2 ? 'amarillo' : 'azul');
      forma(g, P.rect(cx0 + r * 2.6, fy + fh * 0.2, (cw - r * 2.6) * io2(k), fh * 0.14), 'negro');
      forma(g, P.rect(cx0 + r * 2.6, fy + fh * 0.42, (cw - r * 2.6) * 0.6 * io2(k), fh * 0.1), LOOK.rejilla);
    }
  } else if (contenido === 'grafica') {
    const n = 5, hs = [0.35, 0.55, 0.45, 0.75, 0.95];
    for (let i = 0; i < n; i++) {
      const k = io2(limita(u * n - i)), bw = cw / n * 0.62, bx = cx0 + i * cw / n + (cw / n - bw) / 2;
      forma(g, P.rect(bx, cy0 + ch - ch * hs[i] * k, bw, ch * hs[i] * k), i === n - 1 ? acento : 'azul');
    }
    forma(g, P.rect(cx0, cy0 + ch - 3, cw, 6), 'negro');
  } else if (contenido === 'texto') {
    const n = 6, lh = ch / (n + 1), visibles = u * n;
    for (let i = 0; i < n; i++) {
      const k = limita(visibles - i); if (k <= 0) continue;
      forma(g, P.rect(cx0, cy0 + i * lh, cw * (i % 3 === 2 ? 0.55 : 0.92) * k, lh * 0.38), i === 0 ? 'negro' : LOOK.eje);
    }
    const fila = Math.min(n - 1, Math.floor(visibles)), kx = cw * (fila % 3 === 2 ? 0.55 : 0.92) * limita(visibles - fila);
    if (Math.floor(t * 2.4) % 2 === 0) forma(g, P.rect(cx0 + kx + 6, cy0 + fila * lh - lh * 0.1, lh * 0.18, lh * 0.6), acento);
  } else if (contenido === 'boton') {
    forma(g, P.circulo(cx0 + cw / 2, cy0 + ch * 0.3, Math.min(cw, ch) * 0.2), 'amarillo');
    forma(g, P.rect(cx0 + cw * 0.1, cy0 + ch * 0.62, cw * 0.8, ch * 0.05), 'negro');
    forma(g, P.rect(cx0 + cw * 0.15, cy0 + ch * 0.78, cw * 0.7, ch * 0.13 * io2(u)), acento);
  }
  return [x0, y0, sw, sh];
}

/** Una moneda (dinero, precio, ahorro): disco amarillo, aro negro y el signo. x, y: el centro; r: el radio.
 *  o: { tinta ('amarillo'), aro ('negro'), signo ('€'), canto (0 a 1: se ve de canto al girar) }. */
export function moneda(g, x, y, r = 150, o = {}) {
  const { tinta = 'amarillo', aro = 'negro', signo = '€', canto = 0 } = o;
  const sx = Math.max(0.06, Math.abs(Math.cos(canto * Math.PI)));
  g.save(); g.translate(x, y); g.scale(sx, 1);
  forma(g, P.circulo(0, 0, r), tinta);
  forma(g, P.anillo(0, 0, r * 0.74, r * 0.82), aro);
  if (sx > 0.3) conRegistro(g, aro, () => {
    g.font = `700 ${r * 0.95}px "${LOOK.letra}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col(aro);
    g.fillText(signo, 0, r * 0.06);
  });
  g.restore();
}

/** Un reloj (tiempo, plazo, espera): esfera de papel, aro negro, marcas y una porción roja de lo que ha pasado.
 *  o: { avance (0 a 1: la porción y la aguja larga), horas (0 a 12, la aguja corta), aro ('negro'), porcion ('rojo') }. */
export function reloj(g, x, y, r = 220, o = {}) {
  const { avance = 0.25, horas = 3, aro = 'negro', porcion = 'rojo', esfera = 'amarillo' } = o;
  forma(g, P.circulo(x, y, r), aro);
  forma(g, P.circulo(x, y, r * 0.86), esfera);
  if (avance > 0) forma(g, P.sector(x, y, r * 0.86, 0, avance * TAU), porcion);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU, l = i % 3 === 0 ? r * 0.16 : r * 0.08;
    g.save(); g.translate(x, y); g.rotate(a); forma(g, P.rect(-r * 0.025, -r * 0.84, r * 0.05, l), aro); g.restore();
  }
  const aguja = (a, l, w) => { g.save(); g.translate(x, y); g.rotate(a); forma(g, P.rect(-w / 2, -l, w, l + w), aro); g.restore(); };
  aguja((horas / 12) * TAU, r * 0.45, r * 0.09);
  aguja(avance * TAU, r * 0.7, r * 0.05);
  forma(g, P.circulo(x, y, r * 0.08), 'papel');
}

/** Una rueda dentada (mecanismo, proceso que funciona, ajuste): disco con dientes cuadrados y un hueco. giro en
 *  radianes (para que engrane con otra: giro2 = -giro * dientes / dientes2). o: { tinta ('azul'), dientes (8), hueco ('papel') }. */
export function engranaje(g, x, y, r = 180, giro = 0, o = {}) {
  const { tinta = 'azul', dientes = 8, hueco = 'papel' } = o;
  g.save(); g.translate(x, y); g.rotate(giro);
  for (let i = 0; i < dientes; i++) { g.save(); g.rotate((i / dientes) * TAU); forma(g, P.rect(-r * 0.17, -r * 1.18, r * 0.34, r * 0.4), tinta); g.restore(); }
  forma(g, P.circulo(0, 0, r * 0.88), tinta);
  forma(g, P.circulo(0, 0, r * 0.3), hueco);
  forma(g, P.rect(-r * 0.06, -r * 0.62, r * 0.12, r * 0.2), hueco);
  g.restore();
}

/** Una gota (agua, líquido, temperatura, lluvia): círculo + triángulo tangente arriba. x, y: el centro del círculo.
 *  o: { tinta ('azul'), brillo ('papel' o null: el cuarto de aro de luz) }. */
export function gota(g, x, y, r = 140, o = {}) {
  const { tinta = 'azul', brillo = 'papel' } = o;
  const a = Math.PI / 6, px = r * Math.cos(a), py = r * Math.sin(a);
  forma(g, P.poligono([[x - px, y - py], [x, y - r / Math.sin(a)], [x + px, y - py]]), tinta);
  forma(g, P.circulo(x, y, r), tinta);
  if (brillo) {   // un cuarto de aro de luz abajo a la izquierda
    g.save(); g.beginPath(); g.rect(x - r, y + r * 0.05, r * 0.95, r); g.clip();
    forma(g, P.anillo(x, y, r * 0.6, r * 0.74), brillo);
    g.restore();
  }
}

/** Una bombilla (idea, energía, luz): círculo + casquillo de barras. o: { tinta ('amarillo'), casquillo ('negro'),
 *  encendida (0 a 1: salen los rayos en cuartos de vuelta, a golpes), rayos ('rojo') }. */
export function bombilla(g, x, y, r = 170, o = {}) {
  const { tinta = 'amarillo', casquillo = 'negro', encendida = 0, rayos = 'rojo' } = o;
  if (encendida > 0) for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU - Math.PI / 2, k = io2(encendida);
    if (Math.sin(a) > 0.75) continue;
    g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2); forma(g, P.rect(-r * 0.06, -r * (1.25 + 0.45 * k), r * 0.12, r * 0.35 * k), rayos); g.restore();
  }
  forma(g, P.rect(x - r * 0.45, y + r * 0.5, r * 0.9, r * 0.5), tinta);
  forma(g, P.circulo(x, y, r), tinta);
  for (let i = 0; i < 3; i++) forma(g, P.rect(x - r * 0.42 + (i === 2 ? r * 0.1 : 0), y + r * 0.95 + i * r * 0.2, r * (0.84 - (i === 2 ? 0.2 : 0)), r * 0.13), casquillo);
  forma(g, P.medio(x, y - r * 0.05, r * 0.42, 2), encendida > 0.5 ? 'papel' : tinta);
}

/** Un vehículo (furgoneta, coche, reparto, viaje): caja + cabina con el cristal en cuarto de círculo + ruedas que giran.
 *  x, y: el suelo bajo el centro; s: el largo. o: { tinta ('rojo'), cristal ('azul'), ruedas ('negro'), giro (radianes
 *  de las ruedas: avance / radio), mira (1: a la derecha, -1: a la izquierda) }. */
export function vehiculo(g, x, y, s = 480, o = {}) {
  const { tinta = 'rojo', cristal = 'azul', ruedas = 'negro', giro = 0, mira = 1 } = o;
  g.save(); g.translate(x, y); g.scale(mira, 1);
  const h = s * 0.42, r = s * 0.11;
  forma(g, P.rect(-s / 2, -h - r * 0.6, s * 0.66, h), tinta);
  forma(g, P.rect(s * 0.16, -h * 0.72 - r * 0.6, s * 0.34, h * 0.72), tinta);
  forma(g, P.cuarto(s * 0.2, -r * 0.6 - h * 0.28, h * 0.4, 3), cristal);
  forma(g, P.rect(-s / 2, -r * 0.6 - h * 0.2, s, h * 0.08), 'negro');
  for (const wx of [-s * 0.3, s * 0.3]) {
    forma(g, P.circulo(wx, -r, r), ruedas);
    g.save(); g.translate(wx, -r); g.rotate(giro); forma(g, P.cuarto(0, 0, r * 0.55, 0), 'papel'); forma(g, P.cuarto(0, 0, r * 0.55, 2), 'papel'); g.restore();
  }
  g.restore();
}

/** Un documento (factura, contrato, informe, carta): hoja azul con la esquina doblada y renglones calados. x, y: el
 *  centro; w, h. o: { tinta ('azul'), esquina ('rojo'), u (0 a 1: los renglones se escriben), sello ('amarillo' o null) }. */
export function documento(g, x, y, w = 360, h = 480, o = {}) {
  const { tinta = 'azul', esquina = 'rojo', u = 1, sello = null } = o;
  const x0 = x - w / 2, y0 = y - h / 2, d = w * 0.24;
  forma(g, P.poligono([[x0, y0], [x0 + w - d, y0], [x0 + w, y0 + d], [x0 + w, y0 + h], [x0, y0 + h]]), tinta);
  forma(g, P.poligono([[x0 + w - d, y0], [x0 + w - d, y0 + d], [x0 + w, y0 + d]]), esquina);
  const n = 6;
  for (let i = 0; i < n; i++) {
    const k = limita(u * n - i); if (k <= 0) continue;
    const lw = (i === 0 ? 0.45 : i % 3 === 2 ? 0.5 : 0.74) * w;
    forma(g, P.rect(x0 + w * 0.12, y0 + h * 0.14 + i * h * 0.11, lw * io2(k), h * (i === 0 ? 0.05 : 0.03)), 'papel');
  }
  if (sello) forma(g, P.circulo(x0 + w * 0.72, y0 + h * 0.82, w * 0.14), sello);
}

/** Una mesa (escritorio, mostrador, cocina): tablero + dos patas. x, y: el suelo bajo el centro. o: { tinta ('negro'), tablero ('azul') }. */
export function mesa(g, x, y, w = 600, h = 300, o = {}) {
  const { tinta = 'negro', tablero = 'azul' } = o;
  forma(g, P.rect(x - w / 2 + w * 0.08, y - h, w * 0.06, h), tinta);
  forma(g, P.rect(x + w / 2 - w * 0.14, y - h, w * 0.06, h), tinta);
  forma(g, P.rect(x - w / 2, y - h - h * 0.12, w, h * 0.12), tablero);
}
/** Una silla: asiento, respaldo en medio círculo y patas. x, y: el suelo bajo el asiento; s: la altura del asiento.
 *  o: { tinta ('rojo'), patas ('negro'), mira (1: el respaldo a la izquierda) }. */
export function silla(g, x, y, s = 220, o = {}) {
  const { tinta = 'rojo', patas = 'negro', mira = 1 } = o;
  g.save(); g.translate(x, y); g.scale(mira, 1);
  forma(g, P.rect(-s * 0.45, -s, s * 0.08, s), patas);
  forma(g, P.rect(s * 0.37, -s, s * 0.08, s), patas);
  forma(g, P.rect(-s * 0.5, -s - s * 0.12, s, s * 0.12), tinta);
  forma(g, P.rect(-s * 0.5, -s * 1.95, s * 0.12, s * 0.85), tinta);
  g.restore();
}
