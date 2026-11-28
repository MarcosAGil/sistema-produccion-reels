// luz.js: la luz del neón. Dos cosas:
//   1. CUÁNDO luce un tubo: arranque (el encendido con dos destellos de un letrero de verdad), apaga, zumbido (el ±3 %
//      de la red), falla (el cartel averiado), muere (el tubo que se rompe y se apaga a tramos) y encendido (todo junto).
//   2. LO QUE HACE la luz después de dibujar el plano (posproceso, lo llama main.js; no se llama a mano): cada tubo deja
//      su color en una capa de luz (EM, a media resolución); esa capa se difumina y pinta la pared que hay detrás (solo
//      donde hay pared: ladrillo, juntas y tablero cogen el color), hace el halo de cada tubo, se refleja en el suelo
//      mojado si el plano tiene suelo, y encima van la lluvia, la viñeta y el grano.
// El plano pide suelo y lluvia con suelo() y lluvia() (fondo.js); duran solo ese fotograma.
import { LOOK, ANCHO, ALTO, azar, al, limita, rgba } from './base.js';

const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const W2 = ANCHO / 2, H2 = ALTO / 2;
export const EM = lienzo(W2, H2);                       // la capa de luz: lo que emite cada tubo, a media resolución
const em = EM.getContext('2d');
const ALB = lienzo(W2, H2), alb = ALB.getContext('2d'); // lo que coge la luz (la pared y los tableros, sin tubos)
const TMP = lienzo(W2, H2), tmp = TMP.getContext('2d');
const TMP2 = lienzo(W2, H2), tmp2 = TMP2.getContext('2d');
const REF = lienzo(W2, H2), ref = REF.getContext('2d');

/** Lo que pide el plano para este fotograma (se vacía en cada fotograma). */
export const cuadro = { suelo: null, lluvia: 0, halo: 1, albedo: false };

// ============ 1. CUÁNDO luce un tubo (todo de 0 a 1, todo sale de t) ============
/** El encendido de un letrero: 100 % 50 ms, oscuro 70 ms, 70 %, oscuro, y sube del todo en 0,1 s (0,34 s en total). */
export function arranque(t, t0) {
  const d = t - t0;
  if (d < 0) return 0;
  if (d < 0.05) return 1;
  if (d < 0.12) return 0;
  if (d < 0.17) return 0.7;
  if (d < 0.24) return 0.06;
  if (d < 0.34) return 0.3 + 0.7 * (d - 0.24) / 0.1;
  return 1;
}
/** El apagado: un resto de 0,08 s y nada. */
export const apaga = (t, t1) => (t < t1 ? 1 : t < t1 + 0.08 ? 0.25 * (1 - (t - t1) / 0.08) : 0);
/** El zumbido de la red: ±3 % en todo lo que luce. */
export const zumbido = (t, s = 0) => 1 + 0.03 * (0.6 * Math.sin(2 * Math.PI * 7.3 * t + s) + 0.4 * Math.sin(2 * Math.PI * 13.1 * t + s * 2.3));
/** Un cartel averiado: casi siempre encendido; de vez en cuando, una racha de parpadeos (cuanto: de 0 a 1). */
export function falla(t, semilla = 1, cuanto = 0.35) {
  const v = Math.floor(t / 1.6), dentro = t - v * 1.6;
  if (al(v * 31 + semilla * 977) > cuanto || dentro > 0.32) return 1;
  const f = Math.floor(t * 30);
  return al(f * 13 + semilla * 71) < 0.45 ? 0.12 : 0.9;
}
/** Todo junto: arranca en t0 (null: ya encendido), se apaga en t1, con su zumbido. */
export const encendido = (t, t0 = null, t1 = Infinity, s = 0) => (t0 == null ? 1 : arranque(t, t0)) * apaga(t, t1) * zumbido(t, s);
/** Un tubo que se rompe en t0: destello blanco (0,06 s), se queda pálido y se apaga a tramos en d segundos.
 *  Devuelve { luz, palido, blanco, quedan } para tubo(): { encendido: m.luz, palido: m.palido, destello: m.blanco,
 *  u o hasta: m.quedan } (quedan: lo que aún luce, de 1 a 0). */
export function muere(t, t0, d = 1.2) {
  const x = t - t0;
  if (x < 0) return { luz: 1, palido: 0, blanco: 0, quedan: 1 };
  if (x < 0.06) return { luz: 1, palido: 0, blanco: 1, quedan: 1 };
  const k = limita((x - 0.06) / d);
  return { luz: 1 - 0.35 * k, palido: limita(x * 4), blanco: 0, quedan: 1 - Math.ceil(k * 5) / 5 };
}

// ============ la capa de luz ============
/** Dibuja en la capa de luz con la misma cámara que g (lo usa tubo(); un plano lo usa para una luz suelta). */
export function emite(g, fn) {
  const m = g.getTransform();
  em.save(); em.setTransform(m.a / 2, m.b / 2, m.c / 2, m.d / 2, m.e / 2, m.f / 2); em.globalCompositeOperation = 'lighter';
  fn(em);
  em.restore();
}
/** Una luz suelta (una ventana encendida, un faro, una bombilla): solo luz, sin tubo. r en px del mundo. */
export function foco(g, x, y, r, color, a = 1) {
  if (a <= 0) return;
  emite(g, (e) => {
    const d = e.createRadialGradient(x, y, 0, x, y, r);
    d.addColorStop(0, rgba(color, a)); d.addColorStop(1, rgba(color, 0));
    e.fillStyle = d; e.fillRect(x - r, y - r, r * 2, r * 2);
  });
}
/** Guarda lo que hay pintado ahora como lo que coge la luz (lo llaman pared() y tablero(); no hace falta a mano). */
export function cogeLuz(g) {
  alb.setTransform(1, 0, 0, 1, 0, 0);
  alb.drawImage(g.canvas, 0, 0, W2, H2);
  cuadro.albedo = true;
}

/** Al empezar cada fotograma (lo llama main.js). */
export function empieza() {
  em.setTransform(1, 0, 0, 1, 0, 0); em.globalCompositeOperation = 'source-over'; em.clearRect(0, 0, W2, H2);
  cuadro.suelo = null; cuadro.lluvia = 0; cuadro.halo = LOOK.halo; cuadro.albedo = false;
}

// ============ 2. el posproceso (lo llama main.js después de cada plano) ============
let asfalto = null, granoTex = null;
function texturas() {
  if (asfalto) return;
  asfalto = lienzo(256, 256);
  const a = asfalto.getContext('2d'), r = azar(808);
  a.fillStyle = '#0b0c0f'; a.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) { const v = 10 + r() * 26; a.fillStyle = `rgb(${v},${v},${v + 3})`; a.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 1.5); }
  for (let i = 0; i < 90; i++) { a.fillStyle = `rgba(200,210,230,${0.15 + r() * 0.3})`; a.fillRect(r() * 256, r() * 256, 1, 1); }
  granoTex = lienzo(256, 256);
  const gg = granoTex.getContext('2d'), im = gg.createImageData(256, 256), rg = azar(4242);
  for (let i = 0; i < im.data.length; i += 4) { const v = rg() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
  gg.putImageData(im, 0, 0);
}

export function posproceso(g, t) {
  texturas();
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.shadowBlur = 0; g.filter = 'none';
  const halo = cuadro.halo;
  // la luz sobre la pared: la capa de luz, muy difuminada, por lo que coge la luz
  tmp.globalCompositeOperation = 'source-over'; tmp.fillStyle = '#000'; tmp.fillRect(0, 0, W2, H2);   // opaco: si no, «multiply» no oscurece
  tmp.globalCompositeOperation = 'lighter';
  tmp.filter = 'blur(26px)'; tmp.drawImage(EM, 0, 0); tmp.filter = 'blur(70px)'; tmp.globalAlpha = 0.9; tmp.drawImage(EM, 0, 0); tmp.globalAlpha = 1; tmp.filter = 'none';
  tmp.globalCompositeOperation = 'multiply';
  if (cuadro.albedo) { tmp.filter = 'brightness(4.2)'; tmp.drawImage(ALB, 0, 0); tmp.filter = 'none'; }
  else { tmp.fillStyle = '#3a3a3a'; tmp.fillRect(0, 0, W2, H2); }
  tmp.globalCompositeOperation = 'source-over';
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = Math.min(1, 1.1 * halo); g.drawImage(TMP, 0, 0, ANCHO, ALTO);
  // el halo de cada tubo (apretado) y el aire que brilla alrededor (ancho)
  tmp2.clearRect(0, 0, W2, H2); tmp2.filter = 'blur(5px)'; tmp2.drawImage(EM, 0, 0); tmp2.filter = 'none';
  g.globalAlpha = 0.62 * halo; g.drawImage(TMP2, 0, 0, ANCHO, ALTO);
  tmp2.clearRect(0, 0, W2, H2); tmp2.filter = 'blur(18px)'; tmp2.drawImage(EM, 0, 0); tmp2.filter = 'none';
  g.globalAlpha = 0.42 * halo; g.drawImage(TMP2, 0, 0, ANCHO, ALTO);
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';

  if (cuadro.suelo) sueloMojado(g, t, cuadro.suelo);
  if (cuadro.lluvia > 0) llueve(g, t, cuadro.lluvia);

  // viñeta y grano
  const v = g.createRadialGradient(540, 900, 520, 540, 960, 1250);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${LOOK.vineta})`);
  g.fillStyle = v; g.fillRect(0, 0, ANCHO, ALTO);
  if (LOOK.grano > 0) {
    const k = Math.floor(t * 30), ox = (k * 97) % 256, oy = (k * 57) % 256;
    g.globalAlpha = LOOK.grano; g.globalCompositeOperation = 'overlay';
    g.fillStyle = g.createPattern(granoTex, 'repeat'); g.translate(-ox, -oy); g.fillRect(0, 0, ANCHO + 256, ALTO + 256);
  }
  g.restore();
}

// El suelo mojado: el asfalto, el reflejo de lo de arriba (corrido en el asfalto, nítido en los charcos) y las ondas.
function sueloMojado(g, t, s) {
  const ys = Math.round(s.y), H = ALTO - ys;
  if (H <= 4 || ys <= 0) return;
  // el reflejo: lo de encima de la línea, al revés, con una onda que lo mueve
  ref.setTransform(1, 0, 0, 1, 0, 0); ref.clearRect(0, 0, W2, H2);
  for (let j = 0; j < H; j += 4) {
    const src = ys - j - 4; if (src < 0) break;
    const dx = Math.sin(j * 0.05 + t * 4.2) * (1.5 + j * 0.012) + Math.sin(j * 0.31 - t * 7) * 0.8;
    ref.drawImage(g.canvas, 0, src, ANCHO, 4, dx / 2, (ys + j) / 2, W2, 2);
  }
  g.save();
  // el asfalto
  g.fillStyle = g.createPattern(asfalto, 'repeat');
  g.translate(-(s.dx || 0) % 256, 0); g.fillRect((s.dx || 0) % 256, ys, ANCHO + 256, H); g.setTransform(1, 0, 0, 1, 0, 0);
  // el bordillo: una línea fina que coge la luz
  g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(0, ys, ANCHO, 3);
  g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(0, ys + 3, ANCHO, 6);
  // reflejo corrido sobre el asfalto mojado
  g.globalCompositeOperation = 'lighter';
  g.filter = 'blur(3px)'; g.globalAlpha = 0.34 * (s.moja ?? 1); g.drawImage(REF, 0, 0, ANCHO, ALTO); g.filter = 'none';
  // los charcos: el reflejo nítido dentro
  const r = azar(s.semilla || 5), charcos = [];
  for (let i = 0; i < (s.charcos ?? 4); i++) {
    const cx = ((r() * 1400 - 160 + (s.dx || 0)) % 1500 + 1500) % 1500 - 210;
    const cy = ys + 30 + r() * Math.min(H - 60, 420), rx = 150 + r() * 260, ry = 14 + r() * 28 + (cy - ys) * 0.05;
    charcos.push([cx, cy, rx, ry]);
  }
  tmp.globalCompositeOperation = 'source-over'; tmp.clearRect(0, 0, W2, H2); tmp.drawImage(REF, 0, 0);
  tmp.globalCompositeOperation = 'destination-in'; tmp.fillStyle = '#fff';
  for (const [cx, cy, rx, ry] of charcos) { tmp.beginPath(); tmp.ellipse(cx / 2, cy / 2, rx / 2, ry / 2, 0, 0, Math.PI * 2); tmp.fill(); }
  tmp.globalCompositeOperation = 'source-over';
  g.globalAlpha = 0.75 * (s.moja ?? 1); g.drawImage(TMP, 0, 0, ANCHO, ALTO);
  // ondas de gotas en los charcos (cada una dura 0,8 s)
  g.globalCompositeOperation = 'lighter'; g.lineWidth = 1.4;
  charcos.forEach(([cx, cy, rx, ry], i) => {
    for (let k = 0; k < 3; k++) {
      const per = 0.8, f = t / per + al(i * 7 + k * 3 + 1) , n = Math.floor(f), u = f - n;
      const px = cx + (al(n * 17 + i * 5 + k) - 0.5) * rx * 1.4, py = cy + (al(n * 29 + i * 3 + k) - 0.5) * ry * 1.2;
      g.globalAlpha = 0.22 * (1 - u); g.strokeStyle = '#c9d6ee';
      g.beginPath(); g.ellipse(px, py, 4 + 40 * u, 1.5 + 9 * u, 0, 0, Math.PI * 2); g.stroke();
    }
  });
  // lo que se aleja se oscurece hacia abajo
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  const d = g.createLinearGradient(0, ys, 0, ALTO);
  d.addColorStop(0, 'rgba(0,0,0,0)'); d.addColorStop(1, 'rgba(0,0,0,0.5)');
  g.fillStyle = d; g.fillRect(0, ys, ANCHO, H);
  g.restore();
}

// La lluvia: rayas finas que caen a unos 2.600 px/s, un poco inclinadas, con semilla.
function llueve(g, t, k) {
  const r = azar(77), n = Math.round(130 * k);
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x0 = r() * 1180 - 50, v = 2200 + r() * 900, l = 40 + r() * 70, a = 0.05 + r() * 0.13, fase = r() * 3000, w = 1 + r() * 1.3;
    const y = ((fase + t * v) % (ALTO + 300)) - 150, x = x0 + y * 0.07;
    g.strokeStyle = `rgba(205,218,240,${a})`; g.lineWidth = w;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + l * 0.07, y + l); g.stroke();
  }
  g.restore();
}
