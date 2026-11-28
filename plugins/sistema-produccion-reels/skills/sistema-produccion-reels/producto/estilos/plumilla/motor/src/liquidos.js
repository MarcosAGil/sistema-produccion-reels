// liquidos.js: lo transparente y lo líquido a plumilla. Cristal (vaso, tarro, botella), agua (un vaso de agua, un
// estanque, el mar, una bañera), la gota y la salpicadura.
//
// Lo transparente se dibuja SIEMPRE en este orden (es lo que hace que se lea como cristal o agua y no como un plástico):
//   1. lo de detrás: el borde de atrás de la boca y el cuerpo con muy poco relleno
//   2. el líquido de atrás (más oscuro, con su lápiz y su trama a la derecha)
//   3. lo que hay dentro (dentro()): lo que flota, lo sumergido, las monedas de un tarro
//   4. el líquido de delante, otra capa con poco alfa SOLO por debajo de la superficie: lo hundido se ve tintado y lo
//      que asoma por encima, limpio
//   5. la superficie (una línea que se mueve y, en un recipiente, su elipse), la banda de brillo en diagonal, el borde
//      grueso de tinta y la boca
// Todo lo que se mueve sale del tiempo (fase = S.t por defecto): la superficie ondula aunque nada caiga.
import { C, S, TAU, EZ, clamp, lerp, tramo, alfa, claro, oscuro, forma, solido, trazo, elipse, remuestrea, sombraSuelo, sombra, bbox, rrect, caja } from "./tinta.js";

// el agua del look: cielo un poco más hondo, con su versión oscura para lo de atrás y la línea de la superficie
export const AGUA = { c: "#8cc0d6", o: "#5f9fbe", sup: "#4f88a6", claro: "#d6ecf3" };

// la línea de una superficie que se mueve, de x0 a x1 a la altura y: amplitud A y fase (el tiempo)
export function ola(x0, x1, y, A = 6, fase = S.t * 3, paso = 14) {
  const P = [];
  for (let x = x0; x <= x1 + 0.1; x += paso) P.push([x, y + Math.sin(x * 0.018 + fase) * A + Math.sin(x * 0.047 - fase * 1.3) * A * 0.35]);
  if (P[P.length - 1][0] < x1) P.push([x1, y + Math.sin(x1 * 0.018 + fase) * A + Math.sin(x1 * 0.047 - fase * 1.3) * A * 0.35]);
  return P;
}
// un relleno de agua sin contorno: lápiz claro arriba a la izquierda, trama abajo a la derecha. al: su alfa
export function rellenoAgua(P, key, o = {}) {
  const col = o.color || AGUA.c, al = o.al ?? 0.75;
  forma(P, { relleno: alfa(col, al), linea: false, key, crudo: o.crudo, tex: [
    { k: "lapiz", c: alfa(claro(col, 0.55), 1), al: 0.45 * Math.min(1, al + 0.3), per: 260, a: -0.25, len: 26 },
    { k: "trama", a: 0.75, gap: 8, al: 0.3 * Math.min(1, al + 0.3), w: 1.2, dash: [20, 70], dens: sombra(bbox(P), { desde: 0.4 }) },
  ] });
}

// una masa de agua vista de lado (estanque, mar, piscina, bañera): de x0 a x1, superficie en y y fondo en fondo.
// o: ola (amplitud, 6), fase, color, dentro() (lo que flota o está sumergido), key. Devuelve sup(x): la y de la
// superficie en x (para que algo flote justo en ella).
export function agua(o = {}) {
  const x0 = o.x0 ?? -500, x1 = o.x1 ?? 1580, y = o.y ?? 1000, fondo = o.fondo ?? 2400, A = o.ola ?? 6, fase = o.fase ?? S.t * 3, key = o.key || "agua";
  const sup = ola(x0, x1, y, A, fase), cuerpo = [...sup, [x1, fondo], [x0, fondo]];
  rellenoAgua(cuerpo, key + "a", { color: o.color || AGUA.o, al: 0.9 });
  if (o.dentro) o.dentro();
  rellenoAgua(cuerpo, key + "d", { color: o.color || AGUA.c, al: o.delante ?? 0.42 });
  // la superficie: una línea de tinta azul y unos destellos de lápiz blanco que se mueven
  trazo(sup, { w: 5, color: AGUA.sup, key: key + "s", amt: 1.2 });
  const g = S.g; g.save(); g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = 3; g.lineCap = "round"; g.beginPath();
  for (let i = 0; i < 9; i++) { const x = lerp(x0 + 120, x1 - 120, (i / 9 + (S.t * 0.04)) % 1), yy = y + Math.sin(x * 0.018 + fase) * A + 18 + (i % 3) * 14; g.moveTo(x, yy); g.lineTo(x + 34 + (i % 2) * 20, yy - 1); }
  g.stroke(); g.restore();
  return (x) => y + Math.sin(x * 0.018 + fase) * A + Math.sin(x * 0.047 - fase * 1.3) * A * 0.35;
}

// los perfiles de los recipientes: [altura (0 arriba, 1 abajo), medio ancho (de 0 a 1)]
const PERFIL = {
  vaso: [[0, 1], [1, 0.84]],
  tarro: [[0, 0.74], [0.1, 0.74], [0.2, 1], [0.92, 1], [1, 0.96]],
  botella: [[0, 0.24], [0.26, 0.24], [0.38, 0.62], [0.46, 0.92], [0.5, 1], [0.95, 1], [1, 0.97]],
  taza: [[0, 1], [0.85, 0.96], [1, 0.86]],
};
function medio(perfil, k) {
  for (let i = 0; i < perfil.length - 1; i++) { const [a, wa] = perfil[i], [b, wb] = perfil[i + 1]; if (k <= b) return lerp(wa, wb, (k - a) / ((b - a) || 1)); }
  return perfil[perfil.length - 1][1];
}

// un recipiente de cristal con su líquido: vaso, tarro (con tapa), botella (con tapón) o taza de cristal.
// (cx, yb): el centro del culo; o: tipo, w (ancho), h (alto), nivel (de 0 a 1: hasta dónde llega el líquido),
// liquido (color; sin él, vacío), ola, fase, dentro() (lo de dentro: se dibuja entre las dos capas del líquido),
// recorta (true: lo de dentro no se sale del cristal, como las monedas de un tarro), tapa (color, en tarro y
// botella; false sin tapa), cristal (tinte del cristal), key.
// Devuelve { top, ys (la y de la superficie), ancho(y) (medio ancho por dentro a esa altura), sup(x) }
export function recipiente(cx, yb, o = {}) {
  const tipo = o.tipo || "vaso", w = o.w ?? 420, h = o.h ?? 560, key = o.key || "rec", perfil = PERFIL[tipo] || PERFIL.vaso;
  const top = yb - h, ry = (o.ry ?? 0.11) * w, g = S.g, cristal = o.cristal || "#eef6f8";
  const ancho = (y) => (w / 2) * medio(perfil, clamp((y - top) / h)) - 8;
  // el contorno: lado izquierdo de arriba abajo, el culo redondo y el lado derecho de abajo arriba
  const lado = []; for (let i = 0; i <= 24; i++) { const k = i / 24, yy = top + k * (h - ry * 0.6); lado.push([cx - (w / 2) * medio(perfil, k), yy]); }
  const yc = yb - ry * 0.6, rb = (w / 2) * perfil[perfil.length - 1][1];
  const P = [...lado, ...elipse(cx, yc, rb, ry * 0.6, 0, 20, Math.PI, 0).slice(1, -1), ...lado.slice().reverse().map(([x, y]) => [2 * cx - x, y])];
  const rt = (w / 2) * perfil[0][1];
  if (o.sombra !== false) sombraSuelo(cx + w * 0.25, yb + 4, w * 0.6, ry * 0.9, key + "ss");
  // 1. lo de detrás: el cuerpo casi transparente y el borde de atrás de la boca
  forma(P, { relleno: alfa(cristal, 0.32), linea: false, key: key + "cu", tex: [{ k: "lapiz", c: "#ffffff", al: 0.25, per: 260, a: -1.2 }] });
  trazo(elipse(cx, top, rt, ry, 0, 30, Math.PI, TAU), { w: 3, key: key + "bt", alfa: 0.65 });
  // 2. el líquido de atrás
  const nivel = clamp(o.nivel ?? 0), A = o.ola ?? 3, fase = o.fase ?? S.t * 3;
  const ys = lerp(yc, top + ry, nivel), rl = ancho(ys);
  let supF = () => ys, cuerpo = null;
  if (o.liquido && nivel > 0.01) {
    const s = ola(cx - rl, cx + rl, ys, A, fase, 10);
    supF = (x) => ys + Math.sin(x * 0.018 + fase) * A + Math.sin(x * 0.047 - fase * 1.3) * A * 0.35;
    // la superficie de izquierda a derecha, el lado derecho hacia abajo, el culo y el lado izquierdo hacia arriba
    const izq = lado.filter(([, y]) => y > ys);
    cuerpo = [...s, ...izq.map(([x, y]) => [2 * cx - x - 6, y]), ...elipse(cx, yc, rb - 6, ry * 0.6 - 3, 0, 16, 0, Math.PI).slice(1, -1), ...izq.slice().reverse().map(([x, y]) => [x + 6, y])];
    rellenoAgua(cuerpo, key + "la", { color: oscuro(o.liquido, 0.12), al: 0.85 });
    // la superficie vista un poco desde arriba: una elipse más clara
    forma(elipse(cx, ys, rl, Math.max(6, ry * 0.75 * (rl / rt)), 0, 28), { relleno: alfa(claro(o.liquido, 0.35), 0.8), key: key + "le", w: 2.5, linea: alfa(oscuro(o.liquido, 0.3), 0.9), tex: [{ k: "lapiz", c: "#ffffff", al: 0.4, per: 160, a: 0.1 }] });
  }
  // 3. lo de dentro
  if (o.dentro) { g.save(); if (o.recorta) { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip(); } o.dentro({ ys, sup: supF, ancho }); g.restore(); }
  // 4. el líquido de delante: tiñe lo hundido
  if (cuerpo) {
    rellenoAgua(cuerpo, key + "ld", { color: o.liquido, al: 0.34 });
    trazo(elipse(cx, ys, rl, Math.max(6, ry * 0.75 * (rl / rt)), 0, 28, 0, Math.PI), { w: 3.5, color: oscuro(o.liquido, 0.4), key: key + "lf" });
  }
  // 5. el cristal por delante: brillo en diagonal, reflejo pequeño, borde grueso y la boca
  g.save(); g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip();
  const bx = cx - w * 0.32;
  forma([[bx, top + h * 0.06], [bx + w * 0.12, top + h * 0.06], [bx + w * 0.06, yb - ry * 2], [bx - w * 0.06, yb - ry * 2]], { relleno: "rgba(255,255,255,0.32)", linea: false, key: key + "br", tex: [{ k: "lapiz", c: "#ffffff", al: 0.7, per: 70, a: -1.45 }] });
  forma([[cx + w * 0.3, top + h * 0.2], [cx + w * 0.36, top + h * 0.2], [cx + w * 0.36, top + h * 0.45], [cx + w * 0.3, top + h * 0.45]], { relleno: "rgba(255,255,255,0.35)", linea: false, key: key + "r2" });
  g.restore();
  trazo(P, { w: o.grosor ?? 6, key: key + "bo" });
  trazo(elipse(cx, top, rt, ry, 0, 30, 0, Math.PI), { w: 4, key: key + "bb" });
  if (tipo === "tarro" && o.tapa !== false) solido(rrect(cx - rt - 10, top - 44, 2 * rt + 20, 50, 12), o.tapa || C.terracota, { key: key + "ta", hondo: 0.4 });
  if (tipo === "botella" && o.tapa !== false) solido(rrect(cx - rt - 6, top - 46, 2 * rt + 12, 54, 10), o.tapa || C.rojo, { key: key + "ta", hondo: 0.4 });
  if (tipo === "taza") solido(remuestrea([[cx + w * 0.48, top + h * 0.18], [cx + w * 0.75, top + h * 0.25], [cx + w * 0.75, top + h * 0.6], [cx + w * 0.45, top + h * 0.7], [cx + w * 0.46, top + h * 0.58], [cx + w * 0.62, top + h * 0.52], [cx + w * 0.62, top + h * 0.32], [cx + w * 0.48, top + h * 0.3]], true, 12), alfa(cristal, 0.6), { key: key + "as", hondo: 0.1, liso: true, w: 4 });
  if (!(o.liquido && nivel > 0.01)) trazo(elipse(cx, top, rt, ry, 0, 30, Math.PI, TAU), { w: 4, key: key + "bt2" });
  return { top, ys, ancho, sup: supF };
}

// una gota de agua (o de lo que sea: color): punta arriba, barriga redonda, brillo arriba a la izquierda.
// o: color, estira (cayendo: de 1 a 1,5, más larga y estrecha), rot, key, w
export function gota(x, y, r = 60, o = {}) {
  const col = o.color || AGUA.c, est = o.estira ?? 1, rot = o.rot ?? 0, key = o.key || "gota", c = Math.cos(rot), s = Math.sin(rot);
  const P = [];
  for (let i = 0; i < 44; i++) {
    const t = i / 44 * TAU, px = r * 1.05 * Math.sin(t) * Math.pow(Math.sin(t / 2), 1.15) / Math.sqrt(est), py = -r * 1.25 * Math.cos(t) * est + r * 0.25;
    P.push([x + px * c - py * s, y + px * s + py * c]);
  }
  solido(P, col, { key, hondo: 0.25, w: o.w ?? Math.max(3, r * 0.06), desde: 0.35 });
  forma(elipse(x - r * 0.34 * c + r * 0.1 * s, y + r * 0.05, r * 0.14, r * 0.28, 0.35 + rot, 16), { relleno: "rgba(255,255,255,0.85)", linea: false, key: key + "b" });
  forma(elipse(x - r * 0.1, y + r * 0.6, r * 0.07, r * 0.05, 0, 10), { relleno: "rgba(255,255,255,0.7)", linea: false, key: key + "b2" });
}

// la salpicadura de algo que cae al agua en (x, y): una corona que sube y baja, gotas que salen en arco y anillos en
// la superficie. k: de 0 (el golpe) a 1 (ya en calma). o: s (tamaño, 1), color, anillos (true), key
export function salpica(x, y, k, o = {}) {
  if (k <= 0 || k >= 1) return;
  const s = o.s ?? 1, col = o.color || AGUA.c, key = o.key || "spl";
  // los anillos que se abren en la superficie
  if (o.anillos !== false) for (let i = 0; i < 2; i++) { const kk = clamp(k * 1.3 - i * 0.25); if (kk > 0 && kk < 1) trazo(elipse(x, y + 6, (60 + 260 * EZ.sale(kk)) * s, (12 + 44 * EZ.sale(kk)) * s, 0, 40), { cerrado: true, w: 4 * (1 - kk) + 1, color: AGUA.sup, key: key + "an" + i, alfa: 1 - kk }); }
  // la corona: picos que suben y se recogen
  const alto = Math.sin(clamp(k / 0.6) * Math.PI) * 150 * s;
  if (alto > 6) {
    const P = [[x - 120 * s, y + 4]];
    for (let i = 0; i <= 8; i++) { const u = i / 8, px = x + (u - 0.5) * 220 * s * (1 + k * 0.4); P.push([px, y - (i % 2 ? alto * (0.55 + 0.45 * Math.sin(i * 2.1) ** 2) : alto * 0.25)]); }
    P.push([x + 120 * s, y + 4]);
    solido(remuestrea(P, true, 10), col, { key: key + "co", hondo: 0.2, w: 4, liso: true, tex: [{ k: "lapiz", c: "#ffffff", al: 0.5, per: 60, a: -1.2 }] });
  }
  // las gotas que salen en arco
  const n = o.n ?? 9;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i / (n - 1) - 0.5) * 2.4, v = (520 + (i % 3) * 140) * s, tt = k * 0.85;
    const gx = x + Math.cos(a) * v * tt, gy = y + Math.sin(a) * v * tt + 1500 * s * tt * tt;
    if (gy < y - 4) gota(gx, gy, (14 + (i % 3) * 5) * s * (1 - k * 0.4), { color: col, key: key + "g" + i, rot: Math.atan2(Math.sin(a) * v + 3000 * s * tt, Math.cos(a) * v) - Math.PI / 2, estira: 1.2, w: 3 });
  }
}
