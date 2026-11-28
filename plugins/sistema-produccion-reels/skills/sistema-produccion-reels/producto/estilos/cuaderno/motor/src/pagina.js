// La página: el mundo del cuaderno. Papel crema con dientes y fibras, la rejilla (puntos, rayas o cuadros), manchas de
// grafito de la mano, fantasmas de líneas borradas, un cerco de café, los bordes de las hojas de debajo y la espiral.
// Se hace una vez con su semilla y se guarda: es una cosa quieta (nada pasa de un fotograma a otro). Va en el mundo,
// así que se mueve con la cámara. Si la cámara se aleja más de la página, se ve la mesa.
//
//   pagina({ rejilla: 'puntos' | 'rayas' | 'cuadros' | 'lisa', espiral: 'arriba' | 'izquierda' | false, tinte, tinteA,
//            cafe: true, semilla })
//   grano()            el grano que hierve encima de todo (lo pone main.js al final de cada fotograma)
// Adaptado de sketchPage y pageTex del kit «sketchbook» de cth9191/animate (MIT, mira LICENCIA-animate.txt).
import { S, W, H, TAU, RNG } from "./base.js";
import { C, manchaEn } from "./trazo.js";

export const MARGEN = 220;   // la página sigue esto más allá del cuadro por cada lado (para mover la cámara sin salir)
const HOJAS = {};

function textura(rejilla, espiral, cafe, semilla) {
  const k = [rejilla, espiral, cafe, semilla].join("|");
  if (HOJAS[k]) return HOJAS[k];
  const c = document.createElement("canvas"); c.width = W + 2 * MARGEN; c.height = H + 2 * MARGEN;
  const g = c.getContext("2d"), R = RNG("pagina", semilla), PW = c.width, PH = c.height, ox = MARGEN, oy = MARGEN;
  // viñeta: la hoja se oscurece hacia sus bordes, y así se lee como una hoja
  const vg = g.createRadialGradient(PW / 2, PH * 0.45, 420, PW / 2, PH / 2, 1300);
  vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(125,92,48,0.24)"); g.fillStyle = vg; g.fillRect(0, 0, PW, PH);
  if (rejilla === "puntos") {
    g.fillStyle = "rgba(110,100,86,0.24)";
    for (let y = 27 - 54 * 5; y < H + MARGEN; y += 54) for (let x = 27 - 54 * 5; x < W + MARGEN; x += 54) g.fillRect(x + ox - 1.4, y + oy - 1.4, 2.8, 2.8);
  } else if (rejilla === "rayas") {
    g.strokeStyle = "rgba(90,130,190,0.26)"; g.lineWidth = 1.7; g.beginPath();
    for (let y = 200; y < H + MARGEN; y += 64) { g.moveTo(0, y + oy); g.lineTo(PW, y + oy + R.n(1.5)); }
    g.stroke(); g.strokeStyle = "rgba(214,96,96,0.32)"; g.beginPath(); g.moveTo(ox + 92, 0); g.lineTo(ox + 92, PH); g.stroke();
  } else if (rejilla === "cuadros") {
    g.strokeStyle = "rgba(90,130,190,0.17)"; g.lineWidth = 1.3; g.beginPath();
    for (let y = -MARGEN; y < H + MARGEN; y += 45) { g.moveTo(0, y + oy); g.lineTo(PW, y + oy); }
    for (let x = -MARGEN; x < W + MARGEN; x += 45) { g.moveTo(x + ox, 0); g.lineTo(x + ox, PH); }
    g.stroke();
  }
  // dientes del papel: motas claras y oscuras
  for (const [rgb, al, n] of [["95,72,40", 0.025, 20000], ["95,72,40", 0.06, 13000], ["255,253,245", 0.05, 15000], ["255,253,245", 0.11, 9000]]) {
    g.fillStyle = `rgba(${rgb},${al})`; g.beginPath();
    for (let i = 0; i < n; i++) g.rect(R.r(0, PW), R.r(0, PH), 1 + R.f() * 1.6, 1 + R.f() * 1.6);
    g.fill();
  }
  g.lineCap = "round"; g.lineWidth = 0.8;                          // fibras
  for (let i = 0; i < 600; i++) {
    const x = R.r(0, PW), y = R.r(0, PH), a = R.r(0, TAU), l = 6 + R.f() * 18;
    g.strokeStyle = `rgba(120,95,60,${(0.04 + R.f() * 0.06).toFixed(3)})`;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 0.5) * l * 0.5, y + Math.sin(a + 0.5) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  // manchas de grafito en los márgenes (la mano apoyada) y fantasmas de líneas borradas
  for (const [x, y, rx, ry, a, rot] of [[90, 1700, 170, 60, 0.1, -0.3], [1010, 420, 120, 46, 0.08, 1.2], [180, 250, 140, 40, 0.07, 0.15], [960, 1580, 150, 50, 0.07, -0.5]]) manchaEn(g, x + ox, y + oy, rx, ry, a, rot);
  g.strokeStyle = "rgba(110,104,96,0.10)"; g.lineWidth = 3;
  for (let i = 0; i < 6; i++) { const x = R.r(80, 960) + ox, y = R.r(1560, 1840) + oy, l = R.r(80, 220); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y + R.n(30), x + l, y + R.n(12)); g.stroke(); }
  if (cafe) for (let q = 0; q < 3; q++) {                         // un cerco de café viejo, abajo a la derecha
    g.strokeStyle = `rgba(150,100,50,${0.08 - q * 0.02})`; g.lineWidth = 6 - q * 2;
    g.beginPath(); g.ellipse(930 + ox + q * 2, 1770 + oy - q, 120 - q * 3, 112, 0.3, 0.2, 5.9); g.stroke();
  }
  for (let i = 0; i < 4; i++) {                                    // los bordes de las hojas de debajo
    g.strokeStyle = `rgba(120,100,80,${0.16 - i * 0.03})`; g.lineWidth = 1.4; g.beginPath();
    g.moveTo(PW - 14 + i * 4, 0); g.lineTo(PW - 16 + i * 4, PH); g.stroke();
    g.beginPath(); g.moveTo(0, PH - 14 + i * 4); g.lineTo(PW, PH - 16 + i * 4); g.stroke();
  }
  if (espiral === "arriba") for (let x = 40 - 62 * 3; x < W + MARGEN; x += 62) anilla(g, x + ox, 56 + oy, 0);
  if (espiral === "izquierda") for (let y = 60 - 62 * 3; y < H + MARGEN; y += 62) anilla(g, 50 + ox, y + oy, -Math.PI / 2);
  return (HOJAS[k] = c);
}
function anilla(g, hx, hy, rot) {   // un agujero y su alambre
  g.save(); g.translate(hx, hy); g.rotate(rot);
  g.fillStyle = "rgba(40,32,26,0.85)"; g.beginPath(); g.ellipse(0, 0, 9, 11, 0, 0, TAU); g.fill();
  g.strokeStyle = "rgba(80,78,76,0.9)"; g.lineWidth = 5; g.beginPath(); g.moveTo(2, 2); g.bezierCurveTo(10, -60, -22, -80, -18, -120); g.stroke();
  g.strokeStyle = "rgba(230,228,222,0.6)"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(4, -4); g.bezierCurveTo(10, -58, -18, -78, -15, -118); g.stroke();
  g.restore();
}

// la página en el mundo (y la mesa alrededor, por si la cámara se aleja)
export function pagina(o = {}) {
  const g = S.g, rej = o.rejilla ?? "puntos", esp = o.espiral === undefined ? "arriba" : o.espiral;
  mesa();
  g.save();
  g.shadowColor = "rgba(20,12,6,0.45)"; g.shadowBlur = 40; g.shadowOffsetX = 10; g.shadowOffsetY = 16;
  g.fillStyle = o.papel ?? C.papel; g.fillRect(-MARGEN, -MARGEN, W + 2 * MARGEN, H + 2 * MARGEN);
  g.restore();
  if (o.tinte) { g.save(); g.globalAlpha = o.tinteA ?? 0.16; g.fillStyle = o.tinte; g.fillRect(-MARGEN, -MARGEN, W + 2 * MARGEN, H + 2 * MARGEN); g.restore(); }
  g.drawImage(textura(rej, esp, o.cafe ?? true, o.semilla ?? 1), -MARGEN, -MARGEN);
}
// la mesa: madera oscura y cálida, lejos (solo se ve si la cámara se aleja de la página)
export function mesa() {
  const g = S.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = "#4a3a2e"; g.fillRect(0, 0, W, H);
  const R = RNG("mesa"); g.strokeStyle = "rgba(25,15,8,0.25)"; g.lineWidth = 2;
  for (let i = 0; i < 70; i++) { const y = R.r(0, H); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(W * 0.3, y + R.n(30), W * 0.7, y + R.n(30), W, y + R.n(20)); g.stroke(); }
  g.restore();
}
// el grano que hierve encima de todo (cambia 12 veces por segundo)
export function grano() {
  const g = S.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const R = RNG("grano", S.B);
  g.fillStyle = "rgba(60,56,52,0.12)"; g.beginPath();
  for (let i = 0; i < 1900; i++) g.rect(R.r(0, W), R.r(0, H), 1.7, 1.7);
  g.fill();
  g.fillStyle = "rgba(255,253,245,0.16)"; g.beginPath();
  for (let i = 0; i < 1900; i++) g.rect(R.r(0, W), R.r(0, H), 1.9, 1.9);
  g.fill();
  g.restore();
}
