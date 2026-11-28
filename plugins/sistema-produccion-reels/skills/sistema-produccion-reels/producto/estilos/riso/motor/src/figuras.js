// figuras.js: las formas base del look riso y unos modelos de cosas muy comunes hechos SOLO con ellas, para enseñar
// cómo se dibuja cualquier objeto nuevo. Todo se llama DENTRO de una capa abierta (impreso(TRAMA.mundo, ...)).
//
// La receta de un objeto riso (la siguen todos los de aquí):
//   1. su silueta en un tono plano, cortada a mano (relleno(aMano(P, clave), tono)): nunca un rectángulo perfecto
//   2. una cara de sombra en el mismo tono más oscuro (oscurece(tono)) y, si tiene tapa, una cara de luz (aclara(tono))
//   3. un brillo de papel: una línea calada (trazo(P, {}, { knock: true })) en el lado de la luz (arriba a la izquierda)
//   4. los detalles pequeños en oscuro (TONO.oscuro), calados, y un borde de pincel seco en lo redondo (aro, borde)
//   5. su sombra en el suelo: un óvalo plano turquesa con rosa (sombra()), nunca un desenfoque
// Coordenadas: (x, y) es el punto donde la cosa toca el suelo (centro de su base), salvo lo que flota (bola, moneda,
// nube, sol), que va por su centro. Los tamaños van en píxeles del mundo (1080 × 1920).
import { TAU, azar, clamp, lerp, elipsePts, arcoPts, rrectPts } from './base.js';
import { TONO, oscurece, aclara, relleno, trazo, borde, aro, motas, circ, elip, poli, rect, aMano, cajaPts, letras, girado, recorta, suelta } from './imprenta.js';

// ---------------------------------------------------------------- las formas base
// la sombra en el suelo: un óvalo plano (ancho w) bajo (x, y)
export const sombra = (x, y, w, tono = { turquesa: 0.35, rosa: 0.3 }) => relleno(elip(x, y, w / 2, w * 0.09), tono);
// un brillo de papel en arco (lo redondo) o en línea (lo plano)
export const brilloArco = (x, y, r, clave, w = r * 0.12) => trazo(arcoPts(x, y, r * 0.72, Math.PI * 1.08, Math.PI * 1.45, 8), {}, { w, taper: 0.4, knock: true, key: clave + 'b' });
export const brilloLinea = (x0, y0, x1, y1, clave, w = 8) => trazo([[x0, y0], [x1, y1]], {}, { w, taper: 0.35, knock: true, key: clave + 'b', amt: 0.5 });

// una bola (fruta, pelota, planeta, cabeza de algo, botón redondo): centro (x, y), radio r
export function bola(x, y, r, tono, o = {}) {
  const k = o.clave ?? 'bola' + Math.round(x) + Math.round(y), P = elipsePts(x, y, r, r * 0.97, 0, 32);
  relleno(aMano(P, k, Math.max(0.8, r * 0.01)), tono);
  if (o.sombra !== false) { relleno(elip(x + r * 0.22, y + r * 0.25, r * 0.72, r * 0.62), oscurece(tono, 0.22), { over: true }); }
  if (o.borde !== false) borde(P, k + 'r', { tones: oscurece(tono, 0.4), w: Math.max(4, r * 0.08), amt: 1, rough: 0.45, double: false });
  if (o.brillo !== false) brilloArco(x, y, r, k);
}
// un bloque en 2,5D (caja, edificio, nevera, mueble, paquete, ladrillo, cubito): base centrada en (x, y), frente w × h,
// fondo f (la tapa sube hacia la derecha). o.frente(x0, y0, w, h): dibuja algo en la cara de delante.
// o.caras = { frente, tapa, lado }: el tono de cada cara (por defecto: tono, aclara(tono) y oscurece(tono)).
// o.cristal: las caras no tapan, se sobreimprimen (se ve lo de detrás dibujado antes en la misma capa: hielo, vidrio).
// o.contorno: un tono para perfilar las caras (lo claro sobre lo claro lo necesita); o.brillo: false lo quita.
export function bloque(x, y, w, h, f, tono, o = {}) {
  const k = o.clave ?? 'blq' + Math.round(x) + Math.round(y), x0 = x - w / 2, y0 = y - h, dx = f * 0.75, dy = -f * 0.55, c = o.caras || {};
  const op = o.cristal ? { over: true } : {}, cont = o.contorno ?? (o.cristal ? TONO.azul : null);
  const L = [[x0 + w, y0], [x0 + w + dx, y0 + dy], [x0 + w + dx, y + dy], [x0 + w, y]], Tp = [[x0, y0], [x0 + dx, y0 + dy], [x0 + w + dx, y0 + dy], [x0 + w, y0]], F = cajaPts(x0, y0, w, h);
  relleno(aMano(L, k + 'l', 1.1), c.lado ?? oscurece(tono, 0.3), op);
  relleno(aMano(Tp, k + 't', 1.1), c.tapa ?? aclara(tono, 0.4), op);
  relleno(aMano(F, k + 'f', 1.2), c.frente ?? tono, op);
  if (cont) for (const [P, s] of [[L, 'l'], [Tp, 't'], [F, 'f']]) trazo(P, cont, { closed: true, w: o.anchoContorno ?? Math.max(4, w * 0.02), amt: 1, rough: 0.3, key: k + 'c' + s, knock: !o.cristal });
  if (o.brillo !== false) brilloLinea(x0 + 14, y0 + 16, x0 + 14, y0 + Math.min(h * 0.5, 160), k);
  if (o.frente) o.frente(x0, y0, w, h);
}
// un cilindro (vaso, lata, bote, depósito, columna, pila de monedas de lado): base en (x, y), ancho w, alto h
export function cilindro(x, y, w, h, tono, o = {}) {
  const k = o.clave ?? 'cil' + Math.round(x) + Math.round(y), e = w * 0.16;
  relleno(aMano([[x - w / 2, y - h], [x + w / 2, y - h], ...elipsePts(x, y, w / 2, e, 0, 18, 0, Math.PI)], k, 1), tono);
  relleno(poli([[x + w * 0.18, y - h], [x + w / 2, y - h], ...elipsePts(x, y, w / 2, e, 0, 10, 0, Math.acos(0.36))]), oscurece(tono, 0.25));
  relleno(elip(x, y - h, w / 2, e), o.tapa ?? aclara(tono, 0.45));
  if (o.boca) relleno(elip(x, y - h + 2, w / 2 - 10, e - 6), o.boca);
  brilloLinea(x - w * 0.3, y - h + e + 14, x - w * 0.3, y - e - 10, k, Math.max(6, w * 0.06));
}
// una placa (panel, tarjeta, pantalla apagada, señal, tabla): rectángulo cortado a mano con esquinas romas
export function placa(x0, y0, w, h, tono, o = {}) {
  const k = o.clave ?? 'pl' + Math.round(x0) + Math.round(y0);
  relleno(aMano(cajaPts(x0, y0, w, h), k, o.temblor ?? 1.2), tono);
  if (o.borde) borde(cajaPts(x0, y0, w, h), k + 'r', { tones: o.borde, w: o.anchoBorde ?? 7, amt: 1.2, rough: 0.45 });
}

// ---------------------------------------------------------------- modelos (cómo se construye algo con las formas base)
// una planta en maceta: maceta = cilindro estrecho de óxido; hojas = elipses verdes alternas que se mecen con lt
export function planta(x, y, tam, lt = 0, o = {}) {
  const k = o.clave ?? 'planta' + Math.round(x), mece = Math.sin(lt * 4 + x) * 0.08;
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.36 + mece, L = tam * (0.9 - Math.abs(i - 3) * 0.08), bx = x + Math.cos(a) * L * 0.5, by = y - tam * 0.6 + Math.sin(a) * L * 0.5;
    relleno(elip(bx, by, L * 0.5, tam * 0.13, a), i % 2 ? TONO.verde : { turquesa: 0.8, amarillo: 0.7 });
    trazo([[x, y - tam * 0.6], [bx + Math.cos(a) * L * 0.3, by + Math.sin(a) * L * 0.3]], {}, { w: 3, amt: 0.4, knock: true, key: k + 'n' + i });
  }
  relleno(aMano([[x - tam * 0.42, y - tam * 0.62], [x + tam * 0.42, y - tam * 0.62], [x + tam * 0.32, y], [x - tam * 0.32, y]], k + 'm', 1), o.maceta ?? TONO.oxido);
  trazo([[x - tam * 0.42, y - tam * 0.56], [x + tam * 0.42, y - tam * 0.56]], {}, { w: 6, amt: 0.6, key: k + 'rb', knock: true });
}
// una taza: cilindro + asa (un aro abierto) + vapor (cintas de papel que suben)
export function taza(x, y, tam, tono = TONO.rosa, lt = 0, o = {}) {
  const k = o.clave ?? 'taza' + Math.round(x);
  trazo(arcoPts(x + tam * 0.5, y - tam * 0.45, tam * 0.24, -Math.PI / 2, Math.PI / 2, 12), oscurece(tono, 0.2), { w: tam * 0.1, amt: 0.5, key: k + 'asa', knock: true });
  cilindro(x, y, tam, tam * 0.9, tono, { clave: k, boca: TONO.oxido });
  if (o.vapor !== false) for (let i = 0; i < 2; i++) {
    const sx = x - tam * 0.15 + i * tam * 0.3, P = Array.from({ length: 8 }, (_, j) => [sx + Math.sin(j * 0.9 + lt * 5 + i) * tam * 0.08, y - tam - 20 - j * tam * 0.09]);
    trazo(P, TONO.gris, { w: tam * 0.07, taper: 0.4, amt: 0.6, key: k + 'v' + i });
  }
}
// una mesa vista de frente: tablero (bloque fino) y dos patas oscuras. Encima (y - alto) se pone lo que haga falta
export function mesa(x, y, w, alto = 300, tono = TONO.melocoton, o = {}) {
  const k = o.clave ?? 'mesa' + Math.round(x);
  for (const s of [-1, 1]) trazo([[x + s * (w / 2 - 40), y - alto + 30], [x + s * (w / 2 - 50), y]], TONO.oscuro, { w: 18, amt: 0.6, key: k + 'p' + s, knock: true });
  bloque(x, y - alto + 40, w, 40, 50, tono, { clave: k + 't' });
}
// una casa: bloque + tejado (triángulo oscuro con motas) + puerta y ventanas en el frente (ventanas amarillas si es de noche)
export function casa(x, y, w, tono = TONO.cielo, o = {}) {
  const k = o.clave ?? 'casa' + Math.round(x), h = w * 0.72;
  bloque(x, y, w, h, w * 0.35, tono, {
    clave: k, frente: (x0, y0, ww, hh) => {
      placa(x0 + ww * 0.4, y0 + hh * 0.42, ww * 0.22, hh * 0.58, o.puerta ?? TONO.oxido, { clave: k + 'pu' });
      relleno(circ(x0 + ww * 0.57, y0 + hh * 0.72, 5), TONO.oscuro);
      for (const u of [0.1, 0.7]) { placa(x0 + ww * u, y0 + hh * 0.25, ww * 0.2, hh * 0.24, o.luz ? { amarillo: 0.95, rosa: 0.15 } : TONO.marino, { clave: k + 'v' + u }); trazo([[x0 + ww * (u + 0.1), y0 + hh * 0.25], [x0 + ww * (u + 0.1), y0 + hh * 0.49]], {}, { w: 4, amt: 0.3, knock: true, key: k + 'vc' + u }); }
    },
  });
  const t = [[x - w / 2 - 24, y - h], [x + w * 0.13, y - h - w * 0.5], [x + w / 2 + w * 0.26 + 24, y - h - w * 0.19], [x + w / 2 + 24, y - h]];
  relleno(aMano(t, k + 'te', 1.2), o.tejado ?? TONO.oscuro);
  motas(x - w / 2, y - h - w * 0.4, x + w / 2, y - h, 26, k + 'tm');
}
// una moneda (dinero, puntos, premio): bola amarilla aplastada con canto naranja y un símbolo calado
export function moneda(x, y, r, simbolo = '€', o = {}) {
  const k = o.clave ?? 'mon' + Math.round(x) + Math.round(y), giro = o.giro ?? 1;   // giro: 1 de frente, 0 de canto
  relleno(elip(x + r * 0.12, y + r * 0.06, r * Math.max(0.12, Math.abs(giro)), r), TONO.naranja);
  relleno(aMano(elipsePts(x, y, r * Math.max(0.1, Math.abs(giro)), r, 0, 28), k, 0.8), TONO.amarillo);
  aro(x, y, r * 0.78, k + 'a', { tones: TONO.naranja, w: Math.max(3, r * 0.06), double: false, amt: 0.8 });
  if (Math.abs(giro) > 0.5) letras(simbolo, x, y + r * 0.36, r * 1.05 * Math.abs(giro), TONO.coral, { align: 'center', key: k + 's', knock: false });
  brilloArco(x, y, r * Math.abs(giro), k, r * 0.1);
}
// una nube: varios círculos de papel unidos con un borde turquesa de pincel (en un cielo de color)
export function nube(x, y, tam, o = {}) {
  const k = o.clave ?? 'nube' + Math.round(x), R = azar('nube', k), bultos = [[-0.6, 0.1, 0.38], [-0.2, -0.18, 0.5], [0.28, -0.1, 0.44], [0.65, 0.12, 0.32]];
  const cam = (g) => { for (const [bx, by, br] of bultos) { const rr = br * tam * (0.92 + R.f() * 0.12); g.moveTo(x + bx * tam + rr, y + by * tam); g.arc(x + bx * tam, y + by * tam, rr, 0, TAU); } g.rect(x - 0.95 * tam, y + 0.05 * tam, 1.85 * tam, 0.3 * tam); };
  relleno(cam, o.tono ?? {});
  for (const [bx, by, br] of bultos.slice(0, 3)) trazo(arcoPts(x + bx * tam, y + by * tam, br * tam, Math.PI * 1.05, Math.PI * 1.75, 10), TONO.turquesa, { w: 5, rough: 0.45, amt: 1, key: k + bx });
}
// el sol (o una lámpara, una idea que brilla): cuerpo naranja con borde coral, rayos amarillos que giran, brillo de papel
export function sol(x, y, r, lt = 0, o = {}) {
  const k = o.clave ?? 'sol', n = 12, P = [];
  for (let i = 0; i < 120; i++) { const a = (i / 120) * TAU, q = 0.66 + 0.34 * (0.5 + 0.5 * Math.cos(n * (a - lt * 0.12))) ** 4; P.push([x + Math.cos(a) * r * 1.5 * q, y + Math.sin(a) * r * 1.5 * q]); }
  relleno((g) => { g.moveTo(...P[0]); for (const p of P) g.lineTo(...p); g.closePath(); }, { amarillo: 1, rosa: 0.28 });
  relleno(circ(x, y, r), o.tono ?? { rosa: 0.5, amarillo: 1 });
  aro(x, y, r, k + 'r', { tones: TONO.coral, w: 8 });
  brilloArco(x, y, r, k, 12);
}
// un árbol: tronco oscuro + copa de tres bolas verdes solapadas
export function arbol(x, y, tam, lt = 0, o = {}) {
  const k = o.clave ?? 'arb' + Math.round(x), m = Math.sin(lt * 2 + x) * tam * 0.02;
  trazo([[x, y], [x + 4, y - tam * 0.55]], TONO.oscuro, { w: tam * 0.12, amt: 0.6, key: k + 't', knock: true });
  for (const [dx, dy, rr, t] of [[-0.22, -0.62, 0.3, { turquesa: 0.8, amarillo: 0.75 }], [0.22, -0.66, 0.28, TONO.verde], [0, -0.9, 0.34, TONO.verde]]) bola(x + dx * tam + m, y + dy * tam, rr * tam, t, { clave: k + dx, sombra: false });
}
// un gráfico de «algo que sale de algo» (el vapor de la taza, humo, olor, calor): cintas que suben y se deshacen
export function humo(x, y, tam, lt = 0, o = {}) {
  for (let i = 0; i < 5; i++) {
    const edad = (lt * 0.55 + i / 5) % 1, px = x + edad * tam * 0.3 + Math.sin(edad * 6 + i) * tam * 0.08, py = y - edad * tam * 1.6, pr = tam * (0.1 + edad * 0.22);
    relleno(aMano(elipsePts(px, py, pr, pr * 0.8, 0, 18), (o.clave ?? 'humo') + i, 2), o.tono ?? { turquesa: 0.12, rosa: 0.1, amarillo: 0.1 });
  }
}

// ---------------------------------------------------------------- transparencias y modelos nuevos
// el cristal de cualquier forma (una ventana, una botella, una pecera, una pantalla de vidrio): no tapa, sobreimprime
// un velo de tinta sobre lo que ya hay en la capa, con un contorno oscuro (lo claro sobre lo claro necesita borde) y dos
// brillos de papel. P: los puntos del contorno. Su interior es un hueco (o.hueco, por defecto): deja ver las capas de
// debajo (el campo, la pared) y su velo tiñe lo que esta capa dibuje DENTRO antes que él. Con o.hueco: false tapa y
// tiñe (cristal esmerilado). Para teñir también el fondo, el cristal va en una capa { sobre: true } (sin brillos).
export function cristal(P, clave, o = {}) {
  relleno(aMano(P, clave, 1), o.tono ?? { turquesa: 0.2, rosa: 0.04 }, { over: true, hueco: o.hueco ?? true });
  if (o.contorno !== false) trazo(P, o.contorno ?? TONO.azul, { closed: true, w: o.w ?? 6, rough: 0.35, amt: 1, key: clave + 'c' });
  if (o.brillo !== false) {
    const c = P.reduce((a, p) => [Math.min(a[0], p[0]), Math.min(a[1], p[1]), Math.max(a[2], p[0]), Math.max(a[3], p[1])], [1e9, 1e9, -1e9, -1e9]);
    const bw = c[2] - c[0], bh = c[3] - c[1];
    trazo([[c[0] + bw * 0.16, c[1] + bh * 0.12], [c[0] + bw * 0.16, c[1] + bh * 0.62]], {}, { w: Math.max(6, bw * 0.06), taper: 0.35, amt: 0.4, knock: true, key: clave + 'b1' });
    trazo([[c[0] + bw * 0.28, c[1] + bh * 0.12], [c[0] + bw * 0.28, c[1] + bh * 0.3]], {}, { w: Math.max(3, bw * 0.025), taper: 0.35, amt: 0.4, knock: true, key: clave + 'b2' });
  }
}
// un vaso de cristal con líquido: base en (x, y), boca de ancho w, alto h. o.nivel (0 a 1) de líquido, o.liquido (tono),
// o.dentro(sup, ancho): dibuja lo que hay dentro (un cubito, una fruta, burbujas) ANTES que el agua, que lo tiñe por
// debajo de la superficie (sup es la y del agua). Devuelve { sup, ancho } para colocar cosas encima del agua.
export function vaso(x, y, w, h, o = {}) {
  const k = o.clave ?? 'vaso' + Math.round(x), e = w * 0.13, wb = w * 0.8, nv = clamp(o.nivel ?? 0.62), liq = o.liquido ?? { turquesa: 0.5, rosa: 0.08 };
  const sup = y - h * nv, ws = lerp(wb, w, nv), cont = o.contorno ?? TONO.azul;
  const perfil = [[x - w / 2, y - h], [x + w / 2, y - h], ...elipsePts(x, y, wb / 2, e * 0.8, 0, 16, 0, Math.PI)];
  if (o.sombra !== false) sombra(x + 10, y + 6, w * 1.15);
  relleno(aMano(perfil, k + 'v', 1), o.tono ?? { turquesa: 0.14, rosa: 0.03 }, { over: true, hueco: true });   // hueco: se ve el fondo
  trazo(elipsePts(x, y - h, w / 2, e, 0, 24, Math.PI, TAU), cont, { w: 4, amt: 0.6, key: k + 'bt' });          // la boca, por detrás
  const S = sup;
  if (o.dentro) o.dentro(S, ws);
  if (nv > 0.01) {
    recorta(aMano(perfil, k + 'v', 1));
    relleno((g) => { g.moveTo(x - ws / 2 - 20, S); g.lineTo(x + ws / 2 + 20, S); g.lineTo(x + w, y + e * 2); g.lineTo(x - w, y + e * 2); g.closePath(); }, liq, { over: true });
    suelta();
    relleno(elip(x, S, ws / 2 - 3, e * 0.7), aclara(liq, 0.5), { over: true });
    trazo(elipsePts(x, S, ws / 2 - 3, e * 0.7, 0, 28), oscurece(liq, 0.25), { closed: true, w: 4, amt: 0.6, key: k + 'sup' });
  }
  trazo(perfil, cont, { closed: true, w: o.w ?? 6, rough: 0.35, amt: 1, key: k + 'c' });
  trazo(elipsePts(x, y - h, w / 2, e, 0, 24, 0, Math.PI), cont, { w: 5, amt: 0.6, key: k + 'bd' });             // la boca, por delante
  trazo([[x - w * 0.36, y - h + e + 26], [x - wb * 0.36, y - e - 30]], {}, { w: Math.max(7, w * 0.05), taper: 0.3, amt: 0.4, knock: true, key: k + 'b1' });
  trazo([[x - w * 0.24, y - h + e + 30], [x - w * 0.24, y - h + h * 0.3]], {}, { w: Math.max(3, w * 0.02), taper: 0.3, amt: 0.4, knock: true, key: k + 'b2' });
  return { sup: S, ancho: ws };
}
// un engranaje (un proceso, una máquina, «el programa trabaja»): centro (x, y), radio r. o.giro: radianes (gíralo con
// lt), o.dientes, o.tono. Dos engranajes que engranan giran al revés: giro2 = -giro * dientes1 / dientes2.
export function engranaje(x, y, r, o = {}) {
  const k = o.clave ?? 'eng' + Math.round(x) + Math.round(y), n = o.dientes ?? 10, g0 = o.giro ?? 0, t = o.tono ?? TONO.naranja, P = [];
  for (let i = 0; i < n; i++) {
    const a = g0 + (i / n) * TAU, d = TAU / n;
    for (const [f, q] of [[0, 0.8], [0.16, 0.8], [0.26, 1], [0.5, 1], [0.6, 0.8], [1, 0.8]]) { const b = a + d * f; P.push([x + Math.cos(b) * r * q, y + Math.sin(b) * r * q]); }
  }
  relleno(aMano(P, k, Math.max(0.6, r * 0.008), 5), t);
  relleno(elip(x + r * 0.14, y + r * 0.16, r * 0.58, r * 0.52), oscurece(t, 0.2), { over: true });
  aro(x, y, r * 0.5, k + 'a', { tones: oscurece(t, 0.4), w: Math.max(3, r * 0.05), double: false, amt: 0.8 });
  for (let i = 0; i < 4; i++) { const a = g0 + i * TAU / 4 + 0.4; relleno(circ(x + Math.cos(a) * r * 0.34, y + Math.sin(a) * r * 0.34, r * 0.07), oscurece(t, 0.45)); }
  relleno(circ(x, y, r * 0.17), TONO.oscuro); relleno(circ(x - r * 0.04, y - r * 0.05, r * 0.05), {});
  brilloArco(x, y, r * 0.8, k, Math.max(4, r * 0.07));
}
// una hucha de cerdito (ahorro, dinero que se guarda): base en (x, y), tam = su largo. o.engorda (1 normal, 1,3 llena:
// se hincha desde la base), o.boca (0 a 1: la ranura se abre), o.tono, o.cara ('normal' | 'feliz')
export function hucha(x, y, tam, o = {}) {
  const k = o.clave ?? 'hucha', t = o.tono ?? { rosa: 0.62, amarillo: 0.1 }, eg = o.engorda ?? 1;
  sombra(x, y + 4, tam * 1.1 * eg);
  girado(x, y, o.giro ?? 0, () => {
    const cx = x, cy = y - tam * 0.42, rx = tam * 0.5, ry = tam * 0.36;
    for (const [dx, s] of [[-0.3, 0], [0.26, 1], [-0.16, 2], [0.4, 3]]) relleno(aMano(cajaPts(x + dx * tam - tam * 0.07, y - tam * 0.16, tam * 0.14, tam * 0.16), k + 'p' + s, 0.6), s % 2 ? oscurece(t, 0.2) : t);
    trazo(arcoPts(cx - rx * 1.02, cy - ry * 0.1, tam * 0.07, 0, TAU * 0.8, 12), oscurece(t, 0.25), { w: tam * 0.025, amt: 0.4, key: k + 'cola' });
    const C = elipsePts(cx, cy, rx, ry, 0, 40);
    relleno(aMano(C, k + 'c', Math.max(0.8, tam * 0.004)), t);
    relleno(elip(cx + rx * 0.2, cy + ry * 0.3, rx * 0.75, ry * 0.6), oscurece(t, 0.15), { over: true });
    relleno(aMano([[cx + rx * 0.2, cy - ry * 0.85], [cx + rx * 0.42, cy - ry * 1.45], [cx + rx * 0.55, cy - ry * 0.75]], k + 'or', 0.6), oscurece(t, 0.12));
    relleno(aMano(elipsePts(cx + rx * 1.0, cy + ry * 0.05, tam * 0.1, tam * 0.13, 0, 18), k + 'ho', 0.6), aclara(t, 0.25));
    trazo(elipsePts(cx + rx * 1.0, cy + ry * 0.05, tam * 0.1, tam * 0.13, 0, 18), oscurece(t, 0.4), { closed: true, w: tam * 0.012, amt: 0.4, key: k + 'hob' });
    for (const s of [-1, 1]) relleno(elip(cx + rx * 1.0, cy + ry * 0.05 + s * tam * 0.045, tam * 0.025, tam * 0.03), oscurece(t, 0.55));
    relleno(circ(cx + rx * 0.62, cy - ry * 0.3, tam * 0.04), TONO.oscuro); relleno(circ(cx + rx * 0.6, cy - ry * 0.34, tam * 0.013), {});
    if (o.cara === 'feliz') trazo(arcoPts(cx + rx * 0.75, cy + ry * 0.2, tam * 0.06, Math.PI * 0.1, Math.PI * 0.8, 8), TONO.oscuro, { w: tam * 0.014, amt: 0.3, key: k + 'son', knock: true });
    relleno(circ(cx + rx * 0.45, cy + ry * 0.12, tam * 0.05), { rosa: 1 });
    const ab = 0.25 + 0.75 * clamp(o.boca ?? 0.5);
    relleno(aMano(cajaPts(cx - tam * 0.12, cy - ry * 0.98 - tam * 0.012 * ab, tam * 0.24, tam * 0.03 * ab + 4), k + 'ra', 0.4), TONO.oscuro);
    borde(C, k + 'b', { tones: oscurece(t, 0.4), w: Math.max(4, tam * 0.012), amt: 1, rough: 0.45, double: false });
    brilloArco(cx - rx * 0.1, cy, ry, k, tam * 0.03);
  }, { sx: eg, sy: 1 + (eg - 1) * 0.8 });
}
// una herramienta en la mano o en el suelo: tipo 'martillo', 'destornillador' o 'llave' (allen, en L). (x, y): el punto
// por donde se agarra; tam: su largo; ang: radianes (0 apunta hacia arriba). Va bien en persona({ sujeta }).
export function herramienta(x, y, tam, tipo = 'martillo', ang = 0, o = {}) {
  const k = o.clave ?? 'herr' + tipo;
  girado(x, y, ang, () => {
    if (tipo === 'martillo') {
      relleno(aMano(cajaPts(x - tam * 0.06, y - tam * 0.7, tam * 0.12, tam * 0.95), k + 'm', 0.6), o.tono ?? TONO.oxido);
      relleno(aMano([[x - tam * 0.3, y - tam * 0.82], [x + tam * 0.22, y - tam * 0.84], [x + tam * 0.3, y - tam * 0.66], [x - tam * 0.3, y - tam * 0.64]], k + 'c', 0.6), TONO.oscuro);
      brilloLinea(x - tam * 0.24, y - tam * 0.78, x + tam * 0.14, y - tam * 0.79, k, tam * 0.025);
    } else if (tipo === 'destornillador') {
      trazo([[x, y - tam * 0.2], [x, y - tam * 0.92]], TONO.gris, { w: tam * 0.05, amt: 0.3, key: k + 'v', knock: true });
      relleno(aMano(rrectPts(x - tam * 0.09, y - tam * 0.2, tam * 0.18, tam * 0.45, tam * 0.08, 4), k + 'm', 0.6), o.tono ?? TONO.rosa);
      brilloLinea(x - tam * 0.04, y - tam * 0.14, x - tam * 0.04, y + tam * 0.12, k, tam * 0.03);
    } else {
      trazo([[x, y + tam * 0.15], [x, y - tam * 0.7], [x + tam * 0.32, y - tam * 0.7]], o.tono ?? TONO.oscuro, { w: tam * 0.08, amt: 0.3, key: k + 'l', knock: true });
    }
  });
}
