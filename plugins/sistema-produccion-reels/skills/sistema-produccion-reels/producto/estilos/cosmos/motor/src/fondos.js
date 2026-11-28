// fondos.js: los sitios del look cosmos. Todos parten de la misma noche: el degradado vertical de la fuente (#140c3f
// arriba, #0c0830 al 55 %, #26103f abajo), la neblina violeta #3a1f86 al 45 % y las estrellas con semilla (puntos
// violeta y lila, un cuarto de ellas parpadean, y unos destellos de cuatro puntas). Se dibujan en la PANTALLA con la
// cámara del plano: cada capa se mueve menos cuanto más lejos está (paralaje).
//   espacio(g, t, o)     la noche sola, con nebulosas si se quiere: para una cosa que flota, una idea, una cifra
//   horizonte(g, t, o)   la noche con la curva de un suelo y colinas en tres capas: para lo que pasa en el mundo
//   interior(g, t, o)    una pared y un suelo de noche con una ventana a las estrellas: para lo que pasa en casa
import { LOOK, ALTO, ANCHO, P, azar, rgba, mezcla, tono, limita } from './base.js';
import { cam, enCapa } from './camara.js';
import { halo, destello } from './luz.js';

/** El degradado de noche y la neblina (sin estrellas). o: { arriba, medio, abajo, neblina: {x, y, r, a, color} } */
export function noche(g, o = {}) {
  const d = g.createLinearGradient(0, 0, 0, ALTO);
  d.addColorStop(0, o.arriba || LOOK.cielo1); d.addColorStop(0.55, o.medio || LOOK.fondo); d.addColorStop(1, o.abajo || LOOK.cielo3);
  g.fillStyle = d; g.fillRect(0, 0, ANCHO, ALTO);
  const n = { x: 540, y: 1056, r: 1300, a: 0.45, color: LOOK.neblina, ...(o.neblina || {}) };
  const l = g.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
  l.addColorStop(0, rgba(n.color, n.a)); l.addColorStop(1, rgba(n.color, 0));
  g.fillStyle = l; g.fillRect(0, 0, ANCHO, ALTO);
}

/** Las estrellas: n puntos con semilla (85 % pequeños de 1 a 3 px, el resto de 3 a 4,5 px), uno de cada cuatro
 *  parpadea, y d destellos de cuatro puntas. Se pintan en un campo más grande que la pantalla para que la cámara pueda
 *  moverse. o: { n (170), destellos (14), semilla (11), alfa, zona: [y0, y1] (solo en esa franja) } */
export function estrellas(g, t, o = {}) {
  const { n = 170, destellos = 14, semilla = 11, alfa = 1 } = o;
  const [y0, y1] = o.zona || [-300, ALTO + 300], az = azar(semilla);
  g.save(); g.globalAlpha *= alfa;
  for (let i = 0; i < n; i++) {
    const x = -200 + az() * (ANCHO + 400), y = y0 + az() * (y1 - y0), grande = az() >= 0.85, r = grande ? 3 + az() * 1.5 : 1 + az() * 2.2;
    const col = az() < 0.6 ? LOOK.estrella : LOOK.estrella2, a0 = 0.35 + az() * 0.6, fase = az() * 6.28, vel = 2.5 + az() * 3;
    const a = i % 4 === 0 ? a0 * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * vel + fase))) : a0;
    g.fillStyle = rgba(col, a); g.fill(P.circulo(x, y, r * 1.3));
  }
  for (let i = 0; i < destellos; i++) {
    const x = az() * ANCHO, y = y0 + az() * (y1 - y0), s = 9 + az() * 10, fase = az() * 6.28;
    destello(g, x, y, s, 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(t * 2.2 + fase)));
  }
  g.restore();
}

/** Nubes de nebulosa: manchas enormes y muy borrosas de violeta, rosa y azul (lejos, casi quietas). */
export function nebulosas(g, o = {}) {
  const az = azar(o.semilla || 5), cols = o.colores || [LOOK.violeta, LOOK.rosa, LOOK.azul];
  for (let i = 0; i < (o.n || 3); i++) {
    const x = 100 + az() * 880, y = 250 + az() * 1400, r = 320 + az() * 260;
    halo(g, x, y, r, cols[i % cols.length], (o.a ?? 0.35) * (0.6 + 0.4 * az()));
  }
}

/** El sitio más simple: la noche con su neblina, nebulosas lejanas y estrellas en dos capas.
 *  o: { c: la cámara del plano (para el paralaje), neblina, nebulosas (true), semilla, brillo: {x, y, r, color, a}
 *  (una luz grande detrás de la cosa) } */
export function espacio(g, t, o = {}) {
  const c = o.c || cam();
  noche(g, o);
  if (o.nebulosas !== false) enCapa(g, c, 0.1, (g) => nebulosas(g, { semilla: (o.semilla || 11) + 3 }));
  enCapa(g, c, 0.15, (g) => estrellas(g, t, { semilla: o.semilla || 11, n: 110, destellos: 6 }));
  enCapa(g, c, 0.35, (g) => estrellas(g, t + 1.7, { semilla: (o.semilla || 11) + 1, n: 60, destellos: 8 }));
  if (o.brillo) enCapa(g, c, 0.8, (g) => halo(g, o.brillo.x ?? 540, o.brillo.y ?? 960, o.brillo.r ?? 600, o.brillo.color || LOOK.violeta, o.brillo.a ?? 0.5));
}

// Los colores del suelo, por familias (las tres capas de colinas, de lejos a cerca, y el borde de la atmósfera)
export const SUELOS = {
  violeta: ['#2a1a6e', '#3b2591', '#4f33b5', LOOK.violeta],
  verde: ['#173d63', '#1c6b7a', '#23a07e', LOOK.verde],
  arena: ['#4a2a6e', '#8a4a7a', '#d9876a', LOOK.naranja],
  hielo: ['#2a3f8f', '#4a6fd0', '#9fc4ff', LOOK.cian],
};

/** La noche y un suelo curvo (la curva de un planeta) con colinas en tres capas que se mueven a distinta velocidad.
 *  o: { c, y (el horizonte, 1250), suelo ('violeta', 'verde', 'arena', 'hielo' o una lista de 4 colores), curva (lo que
 *  se comba, 90 px), colinas (true), atmosfera (true: el borde que brilla), semilla } */
export function horizonte(g, t, o = {}) {
  const c = o.c || cam(), yH = o.y ?? 1250, cols = Array.isArray(o.suelo) ? o.suelo : SUELOS[o.suelo || 'violeta'];
  const az = azar(o.semilla || 21), comba = o.curva ?? 90;
  espacio(g, t, { ...o, neblina: { y: yH - 100, ...(o.neblina || {}) } });
  // el borde de la atmósfera: una franja de luz justo encima del suelo
  if (o.atmosfera !== false) enCapa(g, c, 0.5, (g) => {
    const l = g.createLinearGradient(0, yH - 260, 0, yH + 40);
    l.addColorStop(0, rgba(cols[3], 0)); l.addColorStop(1, rgba(cols[3], 0.35));
    g.fillStyle = l; g.fillRect(-400, yH - 260, ANCHO + 800, 300);
  });
  const loma = (y0, alto, n, k) => {   // una capa de colinas redondas: k, su semilla
    const r = azar(k), pts = [[-500, ALTO + 600]];
    for (let i = 0; i <= n; i++) { const x = -500 + (i / n) * (ANCHO + 1000), dx = (x - 540) / 900; pts.push([x, y0 + comba * dx * dx - alto * (0.3 + 0.7 * r())]); }
    pts.push([ANCHO + 500, ALTO + 600]);
    return P.curva(pts, true);
  };
  if (o.colinas !== false) {
    enCapa(g, c, 0.45, (g) => { g.fillStyle = cols[0]; g.fill(loma(yH - 40, 150, 7, az() * 1e6)); });
    enCapa(g, c, 0.7, (g) => { g.fillStyle = cols[1]; g.fill(loma(yH + 10, 110, 6, az() * 1e6)); });
  }
  enCapa(g, c, 1, (g) => {
    const p = new Path2D();
    p.moveTo(-500, yH + 60 + comba * 1.6); p.quadraticCurveTo(540, yH + 60 - comba * 1.6, ANCHO + 500, yH + 60 + comba * 1.6);
    p.lineTo(ANCHO + 500, ALTO + 600); p.lineTo(-500, ALTO + 600); p.closePath();
    const l = g.createLinearGradient(0, yH, 0, ALTO);
    l.addColorStop(0, cols[2]); l.addColorStop(1, tono(cols[2], -0.55));
    g.fillStyle = l; g.fill(p);
    g.save(); g.clip(p);   // el canto de luz del suelo
    g.strokeStyle = rgba(tono(cols[2], 0.4), 0.8); g.lineWidth = 6; g.stroke(p);
    g.restore();
  });
}

/** Un cuarto de noche: pared violeta, zócalo, suelo de tablas en perspectiva y una ventana redondeada a las estrellas
 *  con su luz. o: { c, yS (donde empieza el suelo, 1180), pared, suelo, ventana: {x, y, an, al} o false, lampara: true } */
export function interior(g, t, o = {}) {
  const c = o.c || cam(), yS = o.yS ?? 1180, pared = o.pared || '#2a1c70', suelo = o.suelo || '#3d2a8a';
  noche(g, { arriba: tono(pared, -0.25), medio: pared, abajo: pared, neblina: { y: 900, a: 0.35 } });
  enCapa(g, c, 0.6, (g) => {
    const v = o.ventana === false ? null : { x: 640, y: 520, an: 320, al: 400, ...(o.ventana || {}) };
    if (v) {
      const marco = P.rect(v.x - 18, v.y - 18, v.an + 36, v.al + 36, 52), hueco = P.rect(v.x, v.y, v.an, v.al, 38);
      halo(g, v.x + v.an / 2, v.y + v.al / 2, v.an * 1.1, LOOK.violeta, 0.35);
      g.fillStyle = tono(pared, 0.18); g.fill(marco);
      g.save(); g.clip(hueco);
      noche(g, { neblina: { x: v.x + v.an * 0.7, y: v.y + v.al * 0.3, r: v.an, a: 0.6 } });
      estrellas(g, t, { n: 60, destellos: 3, zona: [v.y, v.y + v.al], semilla: 77 });
      // una luna lejana, plana, con su lado de noche
      const lx = v.x + v.an * 0.68, ly = v.y + v.al * 0.3, lr = v.an * 0.13;
      halo(g, lx, ly, lr * 3, LOOK.crema, 0.4);
      g.fillStyle = LOOK.crema; g.fill(P.circulo(lx, ly, lr));
      g.fillStyle = rgba(LOOK.noche, 0.6); g.fill(P.elipse(lx - lr * 0.55, ly, lr * 1.02, lr * 1.25));
      g.restore();
      g.fillStyle = tono(pared, 0.18); g.fillRect(v.x + v.an / 2 - 7, v.y, 14, v.al); g.fillRect(v.x, v.y + v.al * 0.48, v.an, 14);
      g.fillStyle = tono(pared, 0.3); g.fill(P.rect(v.x - 40, v.y + v.al + 14, v.an + 80, 30, 15));
    }
  });
  enCapa(g, c, 1, (g) => {
    g.fillStyle = tono(pared, -0.2); g.fillRect(-400, yS - 46, ANCHO + 800, 46);
    const l = g.createLinearGradient(0, yS, 0, ALTO);
    l.addColorStop(0, suelo); l.addColorStop(1, tono(suelo, -0.5));
    g.fillStyle = l; g.fillRect(-400, yS, ANCHO + 800, ALTO - yS + 600);
    g.strokeStyle = rgba(tono(suelo, -0.45), 0.7); g.lineWidth = 4;
    for (let i = -8; i <= 8; i++) { g.beginPath(); g.moveTo(540 + i * 60, yS); g.lineTo(540 + i * 230, ALTO + 200); g.stroke(); }
    g.strokeStyle = rgba(tono(suelo, 0.35), 0.6); g.lineWidth = 5; g.beginPath(); g.moveTo(-400, yS); g.lineTo(ANCHO + 400, yS); g.stroke();
  });
  if (o.lampara !== false) enCapa(g, c, 0.8, (g) => halo(g, 200, 700, 420, LOOK.amarillo, 0.22));
}

/** La luz grande detrás de la cosa principal (en la capa de la cosa): el modo del look de decir «mira aquí». */
export const fondoLuz = (g, x, y, r = 520, color = LOOK.violeta, a = 0.55) => halo(g, x, y, r, color, a);

// ============ EL ACABADO (lo pone main.js encima de todo plano) ============
let texturaGrano = null;
/** La viñeta violeta de los bordes y un grano muy fino con semilla (LOOK.grano). */
export function acabado(g, t, o = {}) {
  const v = o.vineta ?? 0.45;
  if (v > 0) {
    const r = g.createRadialGradient(540, 960, 620, 540, 960, 1300);
    r.addColorStop(0, rgba(LOOK.noche, 0)); r.addColorStop(1, rgba('#07041c', v));
    g.fillStyle = r; g.fillRect(0, 0, ANCHO, ALTO);
  }
  const cantidad = o.grano ?? LOOK.grano;
  if (!(cantidad > 0)) return;
  if (!texturaGrano) {
    texturaGrano = document.createElement('canvas'); texturaGrano.width = texturaGrano.height = 256;
    const gg = texturaGrano.getContext('2d'), im = gg.createImageData(256, 256), r = azar(4242);
    for (let i = 0; i < im.data.length; i += 4) { const x = r() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = x; im.data[i + 3] = 255; }
    gg.putImageData(im, 0, 0);
  }
  const k = Math.floor(t * 30), ox = (k * 97) % 256, oy = (k * 57) % 256;
  g.save(); g.globalAlpha = cantidad; g.globalCompositeOperation = 'overlay';
  g.fillStyle = g.createPattern(texturaGrano, 'repeat');
  g.translate(-ox, -oy); g.fillRect(0, 0, ANCHO + 256, ALTO + 256);
  g.restore();
}
