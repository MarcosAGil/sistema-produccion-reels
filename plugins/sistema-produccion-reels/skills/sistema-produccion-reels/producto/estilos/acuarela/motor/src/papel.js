// papel.js: el fondo del look. Siempre una hoja de papel de algodón cálido debajo de todo; el papel es también la goma
// (una niebla del color del papel borra lo pintado).
//   papel(g)                    la hoja: tono cálido, ruido suave en tres octavas (±3,5 %), fibras, grano y viñeta leve
//   lavado(g, x, y, w, h, o)    una banda grande de aguada (un cielo, un suelo, una pared) con el borde de arriba ondulado
//   horizonte(g, o)             cielo y suelo en dos lavados y la línea del horizonte de un pincelazo
//   sombra(g, x, y, w, o)       la sombra de algo en el suelo: una elipse de aguada fría
//   niebla(g, k, o)             la niebla de papel que sube y lo borra todo (k de 0 a 1)
import { LOOK, ANCHO, ALTO, azar, ruido, lerp, limita, rgba, mezcla, TAU } from './base.js';
import { mancha, trazo } from './pincel.js';
import { elipse } from './formas.js';

let hoja = null;
function hazHoja() {
  if (hoja) return hoja;
  const W = ANCHO, H = ALTO, c = document.createElement('canvas'); c.width = W; c.height = H;
  const gg = c.getContext('2d'), im = gg.createImageData(W, H), r = azar(2024);
  const red = (P, s) => { const v = new Float32Array((P + 1) * (P + 1)); for (let i = 0; i < v.length; i++) v[i] = r(); return (x, y) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, a = v[j * (P + 1) + i], b = v[j * (P + 1) + i + 1], cc = v[(j + 1) * (P + 1) + i], d = v[(j + 1) * (P + 1) + i + 1], sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy); return lerp(lerp(a, b, sx), lerp(cc, d, sx), sy); }; };
  const o1 = red(8), o2 = red(24), o3 = red(80);
  const base = parseInt(LOOK.papel.slice(1), 16), R0 = (base >> 16) & 255, G0 = (base >> 8) & 255, B0 = base & 255;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W, v = y / H;
    const n = 0.5 * o1(u * 8, v * 8) + 0.3 * o2(u * 24, v * 24) + 0.2 * o3(u * 80, v * 80) - 0.5;   // de -0,5 a 0,5
    const dx = u - 0.5, dy = v - 0.5, vin = 1 - 0.09 * Math.min(1, (dx * dx * 2.2 + dy * dy * 1.4) * 2.2);
    const k = (1 + n * 0.07 + (r() - 0.5) * 0.028) * vin, i = (y * W + x) * 4;
    im.data[i] = Math.min(255, R0 * k); im.data[i + 1] = Math.min(255, G0 * k * 0.995); im.data[i + 2] = Math.min(255, B0 * k * 0.985); im.data[i + 3] = 255;
  }
  gg.putImageData(im, 0, 0);
  // las fibras: miles de hebras cortas y curvas, un poco más oscuras o más claras que el papel
  gg.lineCap = 'round';
  for (let i = 0; i < 2600; i++) {
    const x = r() * W, y = r() * H, a = r() * TAU, l = 6 + r() * 22, cv = (r() - 0.5) * 0.8;
    gg.strokeStyle = r() < 0.6 ? rgba(LOOK.papel2, 0.35 + r() * 0.3) : 'rgba(255,252,244,0.45)'; gg.lineWidth = 0.6 + r() * 0.9;
    gg.beginPath(); gg.moveTo(x, y); gg.quadraticCurveTo(x + Math.cos(a + cv) * l * 0.5, y + Math.sin(a + cv) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); gg.stroke();
  }
  return (hoja = c);
}

/** La hoja de papel, en la pantalla (no se mueve con la cámara: es la hoja sobre la que se pinta). o.tono: un color
 *  que se le mezcla muy poco (un papel más frío o más cálido para un plano), con o.cuanto (0,06). */
export function papel(g, o = {}) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over';
  g.drawImage(hazHoja(), 0, 0, g.canvas.width, g.canvas.height);
  if (o.tono) { g.globalCompositeOperation = 'multiply'; g.fillStyle = rgba(o.tono, o.cuanto ?? 0.06); g.fillRect(0, 0, g.canvas.width, g.canvas.height); }
  g.restore();
}

/** Una banda de aguada de (x, y) a (x + w, y + h) con el borde de arriba ondulado (o.onda px) y los otros fuera del
 *  dibujo. o: { color, alfa (0,32), u (se extiende desde o.desde o desde la izquierda), onda (14), semilla, abajo (el
 *  borde de abajo también ondulado), funde ([x0, y0, x1, y1]: se va al papel hacia (x1, y1)) } */
export function lavado(g, x, y, w, h, o = {}) {
  const sem = o.semilla ?? 5, onda = o.onda ?? 14, n = Math.max(8, Math.round(w / 40)), pts = [];
  for (let i = 0; i <= n; i++) { const px = x + (w * i) / n; pts.push([px, y + (ruido(i * 0.45, sem) - 0.5) * 2 * onda]); }
  if (o.abajo) for (let i = n; i >= 0; i--) { const px = x + (w * i) / n; pts.push([px, y + h + (ruido(i * 0.45, sem + 7) - 0.5) * 2 * onda]); }
  else { pts.push([x + w, y + h], [x, y + h]); }
  mancha(g, pts, { color: o.color || LOOK.pig.azul, alfa: o.alfa ?? 0.32, u: o.u ?? 1, desde: o.desde || [x, y + h * 0.4], tiembla: o.tiembla ?? 4, semilla: sem, luz: o.luz, grano: o.grano, funde: o.funde });
}

/** El sitio de cualquier plano: un cielo (o una pared) y un suelo en dos lavados, y la línea del horizonte de un
 *  pincelazo. El cielo y el suelo se van al papel arriba y abajo: el papel se ve en los márgenes. o: { y (1300: el
 *  horizonte), cieloY, sueloY (donde ya son papel), cielo, suelo, alfaCielo (0,22), alfaSuelo (0,34), u, x0, x1 (lo ancho del
 *  mundo, para que la cámara no vea el borde), semilla } */
export function horizonte(g, o = {}) {
  const y = o.y ?? 1300, u = o.u ?? 1, x0 = o.x0 ?? -300, x1 = o.x1 ?? ANCHO + 300, sem = o.semilla ?? 9;
  const cy = o.cieloY ?? y - 760, sy = o.sueloY ?? y + 520;
  lavado(g, x0, cy, x1 - x0, y - cy + 20, { color: o.cielo || LOOK.pig.azul, alfa: o.alfaCielo ?? 0.22, u: limita(u * 1.6), onda: 40, semilla: sem, desde: [x0, y - 300], funde: [0, y, 0, cy - 40] });
  lavado(g, x0, y - 10, x1 - x0, sy - y + 60, { color: o.suelo || LOOK.pig.ocre, alfa: o.alfaSuelo ?? 0.34, u: limita(u * 1.6 - 0.35), onda: 10, semilla: sem + 3, desde: [x0, y + 200], funde: [0, y + 40, 0, sy + 60] });
  trazo(g, [[x0 + 60, y + 4], [lerp(x0, x1, 0.5), y - 4], [x1 - 60, y + 6]], { color: mezcla(o.suelo || LOOK.pig.ocre, LOOK.tinta, 0.35), ancho: 9, perfil: 'punta', u: limita(u * 1.4 - 0.3), alfa: 0.45, semilla: sem + 5 });
}

/** La sombra de algo en el suelo, bajo (x, y) (casi toda por debajo de la base: las manchas se suman en «multiply»
 *  y una sombra que sube se vería a través de lo que hay encima), de ancho w. o: { alfa (0,28), u, color (LOOK.pig.sombra) } */
export function sombra(g, x, y, w, o = {}) {
  mancha(g, elipse(x, y + w * 0.035, w / 2, w * 0.055), { color: o.color || LOOK.pig.sombra, alfa: o.alfa ?? 0.28, u: o.u ?? 1, tiembla: 3, semilla: o.semilla ?? 21 });
}

/** La niebla de papel que sube desde abajo y borra lo pintado (k de 0 a 1; con k = 1 queda el papel limpio). En la
 *  pantalla, sin cámara. Es la goma del look y una de sus transiciones. */
export function niebla(g, k, o = {}) {
  if (k <= 0) return;
  const H = g.canvas.height, W = g.canvas.width, borde = H * (1.08 - 1.25 * k), sem = o.semilla ?? 4, alto = 260;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const p = new Path2D(); p.moveTo(0, H + 10);
  for (let x = 0; x <= W; x += 30) p.lineTo(x, borde + (ruido(x / 140, sem) - 0.5) * 120 + Math.sin(x / 90 + k * 5) * 18);
  p.lineTo(W, H + 10); p.closePath();
  g.clip(p);
  g.drawImage(hazHoja(), 0, 0, W, H);
  // el filo de la niebla: más transparente (velo encima de lo pintado)
  g.restore();
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const gr = g.createLinearGradient(0, borde - alto - 60, 0, borde + 40);
  gr.addColorStop(0, rgba(LOOK.papel, 0)); gr.addColorStop(1, rgba(LOOK.papel, 0.85));
  g.fillStyle = gr; g.fillRect(0, borde - alto - 60, W, alto + 100);
  g.restore();
}

// ============ lo que mantiene vivo un plano (nunca más de 1,5 s quieto) ============
/** Una mancha que se extiende sin parar: el agua cargada de pigmento que avanza por el papel mojado. Crece de r × 0,25
 *  a r mientras u va de 0 a 1 (con u = K.tramo(t, t0, t0 + 3) dura todo el plano), con el borde irregular y la corona
 *  más oscura de una «coliflor» al secar. Sirve de fondo detrás de la cosa principal (una pared, un charco, el color
 *  de una idea) o de capa que se superpone a otra. o: { color, alfa (0,3), u, semilla, aplasta (alto / ancho, 1), corona (true) } */
export function florece(g, x, y, r, o = {}) {
  const u = limita(o.u ?? 1);
  if (u <= 0) return;
  const k = 0.25 + 0.75 * (1 - Math.pow(1 - u, 2)), sem = o.semilla ?? 31, ap = o.aplasta ?? 1, R = r * k, n = 64, pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU, rr = R * (0.86 + 0.28 * ruido(i * 0.37 + u * 0.8, sem));
    pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * ap]);
  }
  const col = o.color || LOOK.pig.azul;
  mancha(g, pts, { color: col, alfa: o.alfa ?? 0.3, u: 1, desde: [x, y], tiembla: 6, semilla: sem, borde: 1.2 });
  if (o.corona !== false) {
    // la corona: un anillo algo más cargado justo por dentro del borde, que va por detrás del frente del agua
    const q = []; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, rr = R * 0.9 * (0.86 + 0.28 * ruido(i * 0.37 + u * 0.8, sem)); q.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * ap]); }
    mancha(g, q, { color: mezcla(col, LOOK.tinta, 0.08), alfa: 0.1, u: 1, desde: [x, y], tiembla: 8, semilla: sem + 3, luz: [x, y, R * 0.7] });
  }
}

/** El pigmento que entra en el agua: gotas de color que caen sobre una zona mojada y se abren, una tras otra, en
 *  (x, y) ± r. Cada gota se abre en 0,7 s. Es lo que pasa mientras la cosa principal ya está pintada.
 *  o: { color, n (5), t (el segundo del vídeo), t0 (cuándo cae la primera), cada (0,35 s entre gotas), tam (r × 0,45),
 *  alfa (0,5), semilla } */
export function pigmentoEntra(g, x, y, r, o = {}) {
  const n = o.n ?? 5, t = o.t ?? 0, t0 = o.t0 ?? 0, cada = o.cada ?? 0.35, tam = o.tam ?? r * 0.45, sem = o.semilla ?? 61, r0 = azar(sem);
  for (let i = 0; i < n; i++) {
    const a = r0() * TAU, d = r * Math.sqrt(r0()), gx = x + Math.cos(a) * d, gy = y + Math.sin(a) * d, rr = tam * (0.6 + 0.6 * r0());
    const k = limita((t - t0 - i * cada) / 0.7);
    if (k <= 0) continue;
    florece(g, gx, gy, rr, { color: o.color, alfa: o.alfa ?? 0.5, u: k, semilla: sem + i * 13, corona: false });
  }
}
