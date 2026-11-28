// figuras.js: cómo es una persona en este look. Como en los figurines de taller de la escuela: la cabeza es un
// círculo, el tronco un bloque de tinta con los hombros en medio círculo, brazos y piernas son barras rectas y las
// manos son puntos. Sin cara (de lejos), sin pelo, sin ropa dibujada: la persona se distingue por el color del tronco y
// por la postura. De cerca, cara(): un círculo grande con ojos de punto y la boca de una forma base.
//
// Son modelos de CÓMO se hace una figura con las formas base; una persona concreta de un vídeo (con su color, su
// postura y lo que lleva en la mano) se hace en el shots.js de ese vídeo con estas mismas piezas.
import { LOOK, TAU, io2, limita, lerp, azar } from './base.js';
import { P, forma } from './formas.js';

/** Una persona de pie, con los pies en x, y y la altura s (480 = cuatro módulos, lo normal; nunca menos de 360 si es
 *  la protagonista). o: {
 *    tronco ('rojo'), cabeza ('negro'), miembros ('negro'), manos (= cabeza)
 *    forma ('bloque' | 'vestido' | 'ancho'): el tronco recto, en triángulo hacia abajo (falda o abrigo) o más ancho
 *    brazos: [izquierdo, derecho] en radianes desde abajo (0 colgando, PI/2 en cruz, PI arriba); por defecto colgando
 *    paso: la fase de la zancada en radianes (anda: suma TAU por cada dos golpes, t * 2 * PI); null, quieta
 *    sentada: true (las piernas dobladas en ángulo recto: el asiento está en y - s * 0.45)
 *    lleva: (g, mx, my) => {} lo que lleva en la mano derecha (se dibuja en la punta del brazo)
 *  } */
export function persona(g, x, y, s = 480, o = {}) {
  const { tronco = 'rojo', cabeza = 'negro', miembros = 'negro', forma: tipo = 'bloque', sentada = false } = o;
  const manos = o.manos || cabeza;
  const r = s * 0.105, hombro = s * (tipo === 'ancho' ? 0.2 : 0.16), grueso = s * 0.07;
  const yCab = y - s + r, yHom = y - s + 2 * r + s * 0.035 + hombro, yCad = y - s * 0.47;
  const paso = o.paso, zan = paso == null ? 0 : Math.sin(paso) * 0.42;
  const [bi, bd] = o.brazos || [paso == null ? 0.08 : -zan * 0.8 + 0.08, paso == null ? 0.08 : zan * 0.8 + 0.08];
  const largoB = s * 0.34, largoP = s * 0.47;
  // las piernas, detrás del tronco
  const pierna = (lado, a) => {
    const hx = x + lado * s * 0.065;
    if (sentada) {
      const kx = hx + s * 0.22, ky = yCad + grueso * 0.2;
      forma(g, P.barra(hx, yCad, kx, ky, grueso * 1.05), miembros);
      forma(g, P.barra(kx - grueso * 0.5, ky, kx - grueso * 0.5, y, grueso), miembros);
      forma(g, P.rect(kx - grueso, y - grueso * 0.45, grueso * 1.9, grueso * 0.45), miembros);
      return;
    }
    const px = hx + Math.sin(a) * largoP, py = yCad + Math.cos(a) * largoP;
    forma(g, P.barra(hx, yCad - grueso * 0.3, px, py, grueso), miembros);
    forma(g, P.rect(px - grueso * 0.5, py - grueso * 0.45, grueso * 1.7, grueso * 0.45), miembros);
  };
  pierna(-1, -zan); pierna(1, zan);
  // los brazos (de espalda a pecho: el izquierdo detrás)
  const brazo = (lado, a, delante) => {
    const sx = x + lado * hombro * 0.82, sy = yHom - hombro * 0.55;
    const ex = sx + lado * Math.sin(a) * largoB, ey = sy + Math.cos(a) * largoB;
    if (!delante) { forma(g, P.barra(sx, sy, ex, ey, grueso * 0.85), miembros); forma(g, P.circulo(ex, ey, grueso * 0.72), manos); }
    return [ex, ey, sx, sy];
  };
  brazo(-1, bi, false);
  // el tronco: hombros en medio círculo + bloque, o vestido (trapecio que se abre)
  const ancho = hombro * 2;
  forma(g, P.medio(x, yHom, hombro, 2), tronco);
  if (tipo === 'vestido') forma(g, P.poligono([[x - hombro, yHom - 1], [x + hombro, yHom - 1], [x + hombro * 1.45, yCad + s * 0.12], [x - hombro * 1.45, yCad + s * 0.12]]), tronco);
  else forma(g, P.rect(x - hombro, yHom - 1, ancho, yCad - yHom + s * 0.03), tronco);
  // el cuello y la cabeza
  forma(g, P.rect(x - r * 0.32, yCab + r * 0.8, r * 0.64, yHom - hombro - yCab - r * 0.6), cabeza);
  forma(g, P.circulo(x, yCab, r), cabeza);
  // el brazo derecho, delante, con lo que lleve
  const sx = x + hombro * 0.82, sy = yHom - hombro * 0.55, ex = sx + Math.sin(bd) * largoB, ey = sy + Math.cos(bd) * largoB;
  forma(g, P.barra(sx, sy, ex, ey, grueso * 0.85), miembros);
  if (o.lleva) o.lleva(g, ex, ey);
  forma(g, P.circulo(ex, ey, grueso * 0.72), manos);
  return { cabeza: [x, yCab], mano: [ex, ey], alto: s };
}

/** Una cara de cerca: un círculo grande (r: el radio; 240 llena media pantalla) con ojos de punto. o: {
 *    piel ('amarillo'), rasgos ('negro'), mejilla ('rojo' o null), pelo ('negro' o null: un medio círculo encima)
 *    boca ('sonrie' | 'seria' | 'abre' | 'triste'), mira: [dx, dy] de -1 a 1 (hacia dónde miran las pupilas)
 *    t: para que parpadee (con semilla) }. */
export function cara(g, x, y, r = 240, o = {}) {
  const { piel = 'amarillo', rasgos = 'negro', mejilla = 'rojo', pelo = 'negro', boca = 'sonrie', mira = [0, 0], t = 0 } = o;
  if (pelo) forma(g, P.medio(x, y - r * 0.05, r * 1.06, 2), pelo);
  forma(g, P.circulo(x, y, r), piel);
  const ex = r * 0.36, ey = y - r * 0.12, er = r * 0.12;
  const ciclo = 3.1, fase = azar(Math.round(x + y))() * ciclo, cerr = ((t + fase) % ciclo) < 0.12;
  for (const lado of [-1, 1]) {
    const cx = x + lado * ex + mira[0] * er * 0.5, cy = ey + mira[1] * er * 0.5;
    if (cerr) forma(g, P.rect(cx - er, cy - er * 0.18, er * 2, er * 0.36), rasgos);
    else forma(g, P.circulo(cx, cy, er), rasgos);
    forma(g, P.rect(x + lado * ex - er * 1.2, ey - er * 2.4, er * 2.4, er * 0.45), rasgos);
  }
  forma(g, P.cuarto(x, y - r * 0.02, r * 0.22, 0), mejilla || rasgos);   // la nariz: un cuarto de círculo
  const by = y + r * 0.45, bw = r * 0.5;
  if (boca === 'sonrie') forma(g, P.medio(x, by - r * 0.08, bw * 0.75, 0), rasgos);
  else if (boca === 'triste') forma(g, P.medio(x, by + r * 0.12, bw * 0.6, 2), rasgos);
  else if (boca === 'abre') forma(g, P.circulo(x, by, r * 0.15), rasgos);
  else forma(g, P.rect(x - bw * 0.6, by - r * 0.04, bw * 1.2, r * 0.08), rasgos);
  if (mejilla) for (const lado of [-1, 1]) forma(g, P.circulo(x + lado * r * 0.62, y + r * 0.22, r * 0.11), mejilla);
}

/** Una mano de cerca que señala o sostiene: palma cuadrada, dedos barras y el pulgar en cuarto de círculo. x, y: la
 *  muñeca; s: el tamaño de la palma; giro en radianes (0: los dedos hacia arriba). o: { tinta ('negro'), señala }. */
export function mano(g, x, y, s = 160, giro = 0, o = {}) {
  const { tinta = 'negro', senala = false } = o;
  g.save(); g.translate(x, y); g.rotate(giro);
  forma(g, P.rect(-s * 0.32, -s * 0.15, s * 0.64, s * 0.5), tinta);              // el puño de la manga
  forma(g, P.rect(-s * 0.5, -s * 0.95, s, s * 0.82), tinta);                       // la palma
  for (const i of [0, 1, 2, 3]) {
    const largo = senala ? (i === 0 ? s * 0.75 : 0) : s * (i === 1 || i === 2 ? 0.55 : 0.45);   // señala: solo el índice
    if (largo <= 0) continue;
    forma(g, P.rect(-s * 0.5 + i * s * 0.25 + s * 0.02, -s * 0.95 - largo, s * 0.21, largo), tinta);
  }
  forma(g, P.cuarto(-s * 0.5, -s * 0.5, s * 0.42, 1), tinta);                     // el pulgar
  g.restore();
}
