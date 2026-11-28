// rejilla.js: la rejilla modular y lo que vive en ella. Es el esqueleto del póster: módulos de 120 px (9 × 16 en
// pantalla; el escenario son 8 × 8, de x 60 a 1020 y de y 480 a 1440), líneas finas que se trazan al empezar, marcas de
// registro de imprenta y el campo de piezas que se mueven a golpes. Todo cae en líneas de la rejilla.
import { ANCHO, ALTO, LOOK, M, X, Y, golpe, io2, limita, compas, col, uno, al } from './base.js';
import { P, forma, trazo, aparece } from './formas.js';

/** Las líneas de la rejilla. o: { t0 (cuándo empiezan a trazarse; sin t0, ya están), alcance (cuántos módulos
 *  alrededor del centro, 12), ejes (true: los dos ejes un poco más marcados) }. Cada línea sale del centro hacia fuera
 *  como un trazo de pluma de 3 px y se queda en un pelo de 1 px (en pantalla, con cualquier zoom). */
export function rejilla(g, t, o = {}) {
  const { t0 = -10, alcance = 12, ejes = true } = o;
  const z = Math.hypot(g.getTransform().a, g.getTransform().b) || 1;
  const cx = X(4), cy = Y(8);
  const lado = alcance * M;
  const una = (vertical, i) => {
    const d = Math.abs(i), llega = t0 + 0.06 + d * 0.0625;            // de dentro afuera, una por semicorchea
    const k = io2((t - (llega - 0.25)) / 0.25);
    if (k <= 0) return;
    const pluma = 1 - io2((t - llega) / 0.2);                          // gruesa al llegar, fina después
    const w = (1.1 + 2.1 * limita(pluma)) / z, eje = i === 0 && ejes;
    const tinta = pluma > 0.05 ? (eje ? LOOK.eje : '#9d9586') : (eje ? LOOK.eje : LOOK.rejilla);
    g.fillStyle = pluma > 0.05 ? (pluma > 0.5 ? '#6d665c' : tinta) : tinta;
    if (vertical) { const x = cx + i * M; g.fillRect(x - w / 2, cy - lado * 1.6 * k, w, lado * 3.2 * k); }
    else { const y = cy + i * M; g.fillRect(cx - lado * k, y - w / 2, lado * 2 * k, w); }
  };
  for (let i = -alcance; i <= alcance; i++) una(true, i);
  for (let i = -Math.round(alcance * 1.6); i <= Math.round(alcance * 1.6); i++) una(false, i);
}

/** Las marcas de imprenta, en la pantalla (fuera de la cámara): dos cruces de registro en el eje, las esquinas de corte
 *  del escenario y la fila de muestras de tinta. o: { izq, der: textos pequeños en vertical en el margen izquierdo
 *  (versalitas espaciadas: izq sube desde y 1440, der baja desde y 480: un contador, un capítulo), t, t0 (cuándo
 *  salen las esquinas) }. Las cruces y las muestras de tinta caen fuera del escenario: son adorno, no se leen. */
export function marcas(g, o = {}) {
  const { t = 99, t0 = -10, izq = '', der = '', tintas = ['amarillo', 'rojo', 'azul', 'negro'] } = o;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const cruz = (x, y) => {
    forma(g, P.anillo(x, y, 10, 12), 'negro');
    forma(g, P.rect(x - 20, y - 1, 40, 2), 'negro'); forma(g, P.rect(x - 1, y - 20, 2, 40), 'negro');
  };
  cruz(540, 250); cruz(540, 1560);
  if (t >= t0) for (const [x, y, sx, sy] of [[X(0), Y(4), -1, -1], [X(8), Y(4), 1, -1], [X(0), Y(12), -1, 1], [X(8), Y(12), 1, 1]]) {
    forma(g, P.rect(sx < 0 ? x - 44 : x + 14, y - 1, 30, 2), 'negro');
    forma(g, P.rect(x - 1, sy < 0 ? y - 44 : y + 14, 2, 30), 'negro');
  }
  tintas.forEach((n, i) => forma(g, P.rect(X(8) - 4 * 34 + i * 34, 1500, 28, 16), n));
  // los textos van en vertical en el margen izquierdo (x 36), dentro de la zona que no tapa Instagram
  g.font = `400 24px "${LOOK.letra}"`; g.letterSpacing = '6px'; g.textBaseline = 'middle'; g.fillStyle = LOOK.negro;
  g.save(); g.translate(36, 0); g.rotate(-Math.PI / 2);
  if (izq) { g.textAlign = 'left'; g.fillText(izq.toUpperCase(), -Y(12), 0); }
  if (der) { g.textAlign = 'right'; g.fillText(der.toUpperCase(), -Y(4), 0); }
  g.restore();
  g.letterSpacing = '0px';
  g.restore();
}

/** Una celda de color: el bloque del póster (c, f: columna y fila de la rejilla; w, h en módulos). */
export function bloque(g, c, f, w, h, tinta = 'amarillo') { forma(g, P.rect(X(c), Y(f), w * M, h * M), tinta); }

const TIPOS = ['cuarto', 'cuarto', 'cuarto', 'medio', 'medio', 'cuadro', 'esquina', 'circulo', 'vacio'];
/** Una pieza de una celda (lado M): 'cuarto', 'medio', 'cuadro', 'esquina', 'circulo', 'triangulo'. k: cuartos de
 *  vuelta (girarla a golpes es sumarle 1 con la curva). x, y: la esquina de arriba a la izquierda de la celda. */
export function pieza(g, tipo, x, y, tinta, k = 0, l = M) {
  const cx = x + l / 2, cy = y + l / 2;
  g.save(); g.translate(cx, cy); g.rotate(k * Math.PI / 2); g.translate(-cx, -cy);
  if (tipo === 'cuarto') forma(g, P.cuarto(x, y, l, 0), tinta);
  else if (tipo === 'medio') forma(g, P.medio(cx, y, l / 2, 0), tinta);
  else if (tipo === 'cuadro') forma(g, P.rect(x, y, l, l), tinta);
  else if (tipo === 'esquina') forma(g, P.esquina(x, y, l, 0), tinta);
  else if (tipo === 'circulo') forma(g, P.circulo(cx, cy, l / 2), tinta);
  else if (tipo === 'triangulo') forma(g, P.triangulo(x, y, l, l, 'arriba'), tinta);
  g.restore();
}
/** El campo: celdas de la rejilla con una pieza cada una que gira un cuarto de vuelta a golpes, cada celda con su fase
 *  (una ola que cruza el campo). Es lo que da vida a un plano mientras la cosa principal espera su palabra.
 *  o: { c0, f0, c1, f1 (la zona en celdas, c1 y f1 sin incluir), semilla, tintas (la lista de donde salen; repetir
 *  una tinta le da más peso), cada (cada cuántos golpes gira una celda: 2), t0 (cuándo empiezan a aparecer, una ola
 *  desde la esquina; sin t0, ya están), hueco (0 a 1: las celdas vacías), fuera ([[c, f], ...] celdas que no se
 *  pintan, para dejar sitio a la cosa) }. */
export function campo(g, t, o = {}) {
  const { c0 = 0, f0 = 4, c1 = 8, f1 = 12, semilla = 1, tintas = ['rojo', 'rojo', 'amarillo', 'azul', 'negro'], cada = 2, t0 = -10, hueco = 0.2, fuera = [] } = o;
  const libre = new Set(fuera.map(([c, f]) => c + ',' + f));
  for (let f = f0; f < f1; f++) for (let c = c0; c < c1; c++) {
    if (libre.has(c + ',' + f)) continue;
    const k = semilla * 1000 + f * 31 + c * 7;
    if (al(k + 1) < hueco) continue;
    const tipo = uno(k + 2, TIPOS.filter((x) => x !== 'vacio')), tinta = uno(k + 3, tintas);
    const fase = ((c - c0) + (f - f0)) * 0.0625 + al(k + 4, 0, 0.5);
    const periodo = cada * LOOK.golpe * (1 + Math.floor(al(k + 5, 0, 2)));
    const s = t - fase, n = Math.floor(s / periodo), u = s - n * periodo;
    const giro = (Math.floor(al(k + 6, 0, 4)) + n + io2(u / 0.3)) * (al(k + 7) < 0.5 ? 1 : -1);
    const ent = golpe(t, t0 + fase, 0.3);
    aparece(g, ent, 'crece', X(c), Y(f), (g) => pieza(g, tipo, X(c), Y(f), tinta, giro));
  }
}

/** La cortina de la transición 'cascada': columnas de módulos que bajan una detrás de otra y tapan la pantalla de una
 *  tinta (u de 0 a 1: tapando; de 1 a 2: destapando por abajo). La usa main.js. */
export function cortina(g, u, tinta = 'azul') {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  for (let c = -1; c < 9; c++) {
    const x = X(c);
    if (u <= 1) { const h = io2(limita(u * 1.6 - (c + 1) * 0.06)) * ALTO; if (h > 0) forma(g, P.rect(x, 0, M + 1, h), tinta); }
    else { const v = io2(limita((u - 1) * 1.6 - (c + 1) * 0.06)); forma(g, P.rect(x, v * ALTO, M + 1, ALTO * (1 - v) + 1), tinta); }
  }
  g.restore();
}
