// Personas sencillas con volumen: cuerpo de piezas redondas iluminadas (como figuras de arcilla bajo una lámpara),
// cabeza grande para que se lea la cara en un móvil, y poses que se mezclan para que se muevan sin tirones.
// No son nadie concreto: el color de piel, de ropa y de pelo, y la pose, los pone cada vídeo.
import { mez } from "./base.js";
import { bola, pinta, sombraSuelo, tonos, LUZ } from "./volumen.js";
import { redondo } from "./base.js";

// Pieles, ropas y pelos de partida (cada vídeo puede usar los suyos, siempre "#rrggbb").
export const PIELES = ["#f1c7a5", "#e0a582", "#c78560", "#9c6142", "#6e4330"];
export const ROPAS = { azul: "#3f6fd8", rojo: "#d9483b", verde: "#3fa66b", amarillo: "#e8b23a", violeta: "#7f5ad6", gris: "#6b7385", blanco: "#e4e7ee" };
export const PELOS = ["#2a1b14", "#5a3520", "#a8743c", "#d9c39a", "#1b1b22", "#8a8f99"];

// Las poses: ángulos en radianes (0 = colgando hacia abajo; positivo = hacia la derecha de la imagen, negativo = hacia
// la izquierda; ±PI/2, en horizontal; ±PI, hacia arriba). El codo se suma al hombro.
//   hi, hd: hombro izquierdo y derecho (el brazo entero) · ci, cd: codo (cuánto se dobla el antebrazo)
//   pi, pd: pierna izquierda y derecha · cuerpo: inclinación del tronco · cabeza: giro de la cabeza
export const POSES = {
  quieta: { hi: -0.12, ci: 0.08, hd: 0.12, cd: -0.08, pi: -0.04, pd: 0.04, cuerpo: 0, cabeza: 0 },
  saluda: { hi: -0.12, ci: 0.08, hd: 2.45, cd: 0.45, pi: -0.04, pd: 0.04, cuerpo: -0.03, cabeza: 0.08 },
  senala: { hi: -0.12, ci: 0.08, hd: 1.5, cd: 0.05, pi: -0.04, pd: 0.04, cuerpo: 0.04, cabeza: 0.1 },
  brazosArriba: { hi: -2.6, ci: -0.3, hd: 2.6, cd: 0.3, pi: -0.12, pd: 0.12, cuerpo: 0, cabeza: 0 },
  piensa: { hi: -0.12, ci: 0.08, hd: -0.8, cd: 3.4, pi: -0.04, pd: 0.04, cuerpo: 0.02, cabeza: 0.15 },
  sujeta: { hi: -0.2, ci: 1.15, hd: 0.2, cd: -1.15, pi: -0.04, pd: 0.04, cuerpo: 0, cabeza: 0 },
  hombros: { hi: -0.75, ci: -1.5, hd: 0.75, cd: 1.5, pi: -0.06, pd: 0.06, cuerpo: 0, cabeza: 0.12 },
};

// pose(a, b, u): a medio camino entre dos poses (nombres o objetos). Para pasar de una a otra en su palabra.
export function pose(a, b, u = 0) {
  const A = typeof a === "string" ? POSES[a] : a, B = typeof b === "string" ? POSES[b] : b;
  if (!B || u <= 0) return A;
  const o = {};
  for (const k of Object.keys(A)) o[k] = mez(A[k], B[k] ?? A[k], u);
  return o;
}

// andar(t, ritmo): la pose de caminar en el segundo t (ritmo: pasos por segundo, unos 1,8). Se suma a otra con pose().
export function andar(t, ritmo = 1.8, base = "quieta") {
  const f = Math.sin(t * ritmo * Math.PI), P = { ...(typeof base === "string" ? POSES[base] : base) };
  P.pi = 0.42 * f; P.pd = -0.42 * f; P.hi = P.hi + 0.35 * f; P.hd = P.hd - 0.35 * f; P.cuerpo += 0.03;
  return P;
}

// Un trozo de cuerpo (brazo, pierna, cuello) de (x0, y0) a (x1, y1), de grosor e, con volumen.
function miembro(g, x0, y0, x1, y1, e, color, contraluz) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx);
  g.save(); g.translate(x0, y0); g.rotate(a);
  const ca = Math.cos(-a), sa = Math.sin(-a);
  redondo(g, -e / 2, -e / 2, L + e, e, e / 2);
  pinta(g, -e / 2, -e / 2, L + e, e, color, { lx: LUZ.x * ca - LUZ.y * sa, ly: LUZ.x * sa + LUZ.y * ca, textura: 0.1, borde: 0.35, contraluz });
  g.restore();
}

// persona(g, x, y, alto, o): una persona de pie con los pies en (x, y) y alto px de alta.
//   o.piel, o.ropa, o.pantalon, o.pelo: "#rrggbb" · o.pose: nombre de POSES u objeto (pose(), andar())
//   o.mira: hacia dónde mira, de -1 (izquierda) a 1 (derecha) · o.cara: "sonrie", "seria", "sorpresa" o "triste"
//   o.pelo_largo: true para melena · o.contraluz: "r,g,b" de un borde de luz por detrás (sobre fondos oscuros, siempre)
//   o.mano: (g, x, y, ang) dibuja algo en la mano derecha (una taza, un móvil, una llave), ya en su sitio
//   o.parpadeo: el segundo t, para que parpadee de vez en cuando (opcional)
export function persona(g, x, y, alto, o = {}) {
  const { piel = PIELES[1], ropa = ROPAS.azul, pantalon = "#2b3150", pelo = PELOS[0], mira = 0, cara = "sonrie", contraluz = "150,190,255" } = o;
  const P = typeof o.pose === "string" || !o.pose ? POSES[o.pose || "quieta"] : o.pose;
  const H = alto, rC = H * 0.115, cadera = y - H * 0.43, hombro = y - H * 0.73, anchoH = H * 0.3, anchoC = H * 0.24;
  const eB = H * 0.082, eP = H * 0.105, lB1 = H * 0.2, lB2 = H * 0.19, lP = H * 0.4;
  sombraSuelo(g, x, y, H * 0.5, 0.55);
  g.save();
  g.translate(x, cadera); g.rotate(P.cuerpo || 0); g.translate(-x, -cadera);
  if (o.pelo_largo) melena(g, x + Math.sin(P.cabeza || 0) * rC * 0.3, hombro - rC * 1.05, rC, pelo, mira);
  // las piernas (pivotan en la cadera)
  for (const [lado, ang] of [[-1, P.pi], [1, P.pd]]) {
    const x0 = x + lado * anchoC * 0.24, x1 = x0 + Math.sin(ang) * lP, y1 = cadera + Math.cos(ang) * lP;
    miembro(g, x0, cadera, x1, y1, eP, pantalon, null);
    // el zapato
    g.save(); g.translate(x1, y1); redondo(g, -eP * 0.62 + (mira || 0) * eP * 0.3, -eP * 0.25, eP * 1.35, eP * 0.55, eP * 0.25);
    pinta(g, -eP * 0.6, -eP * 0.25, eP * 1.3, eP * 0.55, "#24242c", { textura: 0.1, borde: 0.3 }); g.restore();
  }
  // el brazo de detrás (izquierdo), luego el cuerpo, luego el de delante
  const brazo = (lado, h, c) => {
    const x0 = x + lado * anchoH * 0.44, y0 = hombro + eB * 0.35;
    const a1 = h, x1 = x0 + Math.sin(a1) * lB1, y1 = y0 + Math.cos(a1) * lB1;
    const a2 = h + c, x2 = x1 + Math.sin(a2) * lB2, y2 = y1 + Math.cos(a2) * lB2;
    miembro(g, x0, y0, x1, y1, eB, ropa, contraluz);
    miembro(g, x1, y1, x2, y2, eB * 0.88, piel, contraluz);
    bola(g, x2, y2, eB * 0.5, piel, { textura: 0.1, especular: 0.2 });
    return [x2, y2, a2];
  };
  brazo(-1, P.hi, P.ci);
  // el tronco: un trapecio redondeado
  g.beginPath();
  const tW = anchoH, bW = anchoC, top = hombro - eB * 0.2, bot = cadera + eP * 0.35;
  g.moveTo(x - tW / 2 + eB * 0.4, top); g.lineTo(x + tW / 2 - eB * 0.4, top); g.quadraticCurveTo(x + tW / 2, top, x + tW / 2, top + eB * 0.5);
  g.lineTo(x + bW / 2, bot - eP * 0.2); g.quadraticCurveTo(x + bW / 2, bot, x + bW / 2 - eP * 0.3, bot); g.lineTo(x - bW / 2 + eP * 0.3, bot);
  g.quadraticCurveTo(x - bW / 2, bot, x - bW / 2, bot - eP * 0.2); g.lineTo(x - tW / 2, top + eB * 0.5); g.quadraticCurveTo(x - tW / 2, top, x - tW / 2 + eB * 0.4, top); g.closePath();
  pinta(g, x - tW / 2, top, tW, bot - top, ropa, { textura: 0.12, borde: 0.4, contraluz });
  // el cuello
  miembro(g, x, hombro - eB * 0.1, x, hombro - rC * 0.55, eB * 0.9, piel, null);
  const [mx, my, ma] = brazo(1, P.hd, P.cd);
  if (o.mano) { g.save(); o.mano(g, mx, my, ma); g.restore(); }
  // la cabeza
  const cx = x + Math.sin(P.cabeza || 0) * rC * 0.3, cy = hombro - rC * 1.05;
  g.save(); g.translate(cx, cy); g.rotate((P.cabeza || 0) * 0.5);
  dibujaCabeza(g, 0, 0, rC, { piel, pelo, mira, cara, contraluz, largo: false, t: o.parpadeo });
  g.restore();
  g.restore();
}

// cabeza(g, x, y, r, o): solo la cabeza, de radio r (para primeros planos, avatares o una cara que reacciona).
// o: piel, pelo, mira, cara, contraluz, largo (melena), t (para el parpadeo).
export function cabeza(g, x, y, r, o = {}) { dibujaCabeza(g, x, y, r, { piel: PIELES[1], pelo: PELOS[0], mira: 0, cara: "sonrie", contraluz: "150,190,255", ...o }); }

function melena(g, x, y, r, pelo, mira) {
  g.beginPath(); g.ellipse(x - mira * r * 0.1, y + r * 0.25, r * 1.12, r * 1.1, 0, 0, Math.PI * 2);
  pinta(g, x - r * 1.1, y - r * 0.9, r * 2.2, r * 2.3, pelo, { textura: 0.3, borde: 0.25 });
}

function dibujaCabeza(g, x, y, r, o) {
  const { piel, pelo, mira = 0, cara, contraluz, largo, t } = o;
  // la melena, por detrás
  if (largo) melena(g, x, y, r, pelo, mira);
  // las orejas
  for (const s of [-1, 1]) bola(g, x + s * r * 0.95 - mira * r * 0.25, y + r * 0.1, r * 0.2, piel, { textura: 0.1, especular: 0 });
  bola(g, x, y, r, piel, { textura: 0.14, contraluz, especular: 0.12 });
  // el pelo: un casquete arriba
  g.save();
  g.beginPath(); g.arc(x, y, r * 1.04, Math.PI * 1.02, Math.PI * 1.98); g.quadraticCurveTo(x + r * 0.6 - mira * r * 0.3, y - r * 0.45, x - mira * r * 0.2, y - r * 0.5); g.quadraticCurveTo(x - r * 0.7, y - r * 0.35, x - r * 1.03, y - r * 0.05); g.closePath();
  pinta(g, x - r, y - r * 1.05, r * 2, r, pelo, { textura: 0.35, borde: 0.35 });
  g.restore();
  // los ojos (miran hacia donde dice mira) y su brillo
  const ox = mira * r * 0.28, abre = t == null ? 1 : 1 - 0.9 * Math.max(0, 1 - Math.abs(((t % 3.7) + 3.7) % 3.7 - 0.08) / 0.08);
  for (const s of [-1, 1]) {
    const ex = x + s * r * 0.36 + ox, ey = y + r * 0.08;
    g.fillStyle = "#1a1418"; g.beginPath(); g.ellipse(ex, ey, r * 0.11, r * 0.15 * (cara === "sorpresa" ? 1.25 : 1) * abre, 0, 0, Math.PI * 2); g.fill();
    if (abre > 0.5) { g.fillStyle = "rgba(255,255,255,0.9)"; g.beginPath(); g.arc(ex - r * 0.035, ey - r * 0.05, r * 0.035, 0, Math.PI * 2); g.fill(); }
    // las cejas
    g.strokeStyle = tonos(pelo)[2]; g.lineWidth = r * 0.07; g.lineCap = "round"; g.beginPath();
    const cy = ey - r * (cara === "sorpresa" ? 0.36 : 0.27), inc = cara === "triste" ? -s * 0.06 : cara === "seria" ? s * 0.05 : 0;
    g.moveTo(ex - r * 0.13, cy + inc * r); g.lineTo(ex + r * 0.13, cy - inc * r); g.stroke();
  }
  // las mejillas
  g.fillStyle = "rgba(255,110,110,0.18)";
  for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * r * 0.55 + ox * 0.7, y + r * 0.35, r * 0.15, 0, Math.PI * 2); g.fill(); }
  // la boca
  const bx = x + ox * 0.8, by = y + r * 0.48;
  g.strokeStyle = "#5a2a26"; g.fillStyle = "#5a2a26"; g.lineWidth = r * 0.07; g.lineCap = "round";
  g.beginPath();
  if (cara === "sorpresa") { g.ellipse(bx, by + r * 0.02, r * 0.1, r * 0.13, 0, 0, Math.PI * 2); g.fill(); }
  else if (cara === "triste") { g.arc(bx, by + r * 0.2, r * 0.2, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); }
  else if (cara === "seria") { g.moveTo(bx - r * 0.16, by); g.lineTo(bx + r * 0.16, by); g.stroke(); }
  else { g.arc(bx, by - r * 0.12, r * 0.22, Math.PI * 0.2, Math.PI * 0.8); g.stroke(); }
}
