// Las personas de tiza: como las dibuja un profesor para que se entiendan desde lejos. Cabeza redonda, cara de pocos
// trazos, un cuerpo de trapecio con la ropa rayada en una tiza de color, brazos y piernas de dos trozos. Sin manos
// dibujadas (un punto), sin dedos, sin nariz.
//
//   persona(x, y, alto, o)        de pie; (x, y) es el suelo entre los pies. Devuelve { cabeza, manoI, manoD, pecho }
//   busto(x, y, r, o)             cabeza y hombros grandes, para planos cerca; (x, y) es el centro de la cara
//   cara(x, y, r, o)              solo los ojos, las cejas y la boca (para poner cara a un objeto)
//
// o: p (0..1, se dibuja: cabeza, cara, pelo, cuerpo, ropa, brazos, piernas), col (tiza del contorno), ropa (tiza del
//    rayado de la ropa; null sin ropa), pelo ('corto' | 'largo' | 'moño' | 'rizos' | 'gorra' | 'nada'), animo
//    ('normal' | 'feliz' | 'sorpresa' | 'duda' | 'triste' | 'enfado'), pose (nombre de POSES o un objeto como ellas),
//    mira (-1..1: hacia dónde miran los ojos), gira (-1: mira a la izquierda), anda (fase del paso, en vueltas: t * 1.6)
//    lleva: [dx, dy] para juntar las dos manos delante (llevar algo), key
//
// MOVER UNA PERSONA  la persona se vuelve a escribir en cada fotograma; para que parezca animación de tiza, lo que
// cambia con el tiempo va «a doce»: anda: aDoce(t) * 1.6, x: lerp(x0, x1, aDoce(...)).
import { RNG, TAU, lazo, arco, recta, quebrada, suave, elipse, clamp } from "./base.js";
import { escribe, punto, grosor } from "./tiza.js";
import * as O from "./objetos.js";

// los ángulos van desde «colgando» (0) hacia fuera (π/2 es horizontal hacia su lado, π hacia arriba). Negativo: hacia
// dentro, por delante del cuerpo. [brazo, antebrazo] y [muslo, pierna]
export const POSES = {
  quieto: { bi: [0.12, 0.05], bd: [0.12, 0.05], pi: [0.06, 0.02], pd: [0.06, 0.02] },
  saluda: { bi: [0.12, 0.05], bd: [2.2, 2.9], pi: [0.06, 0.02], pd: [0.06, 0.02] },
  señala: { bi: [0.15, 0.05], bd: [1.45, 1.55], pi: [0.06, 0.02], pd: [0.08, 0.02] },
  celebra: { bi: [2.5, 2.8], bd: [2.5, 2.8], pi: [0.12, 0.02], pd: [0.12, 0.02] },
  piensa: { bi: [0.12, 0.05], bd: [0.35, -2.55], pi: [0.06, 0.02], pd: [0.06, 0.02] },
  encoge: { bi: [0.9, 2.1], bd: [0.9, 2.1], pi: [0.06, 0.02], pd: [0.06, 0.02] },
  jarras: { bi: [0.9, -0.7], bd: [0.9, -0.7], pi: [0.12, 0.03], pd: [0.12, 0.03] },
  lleva: { bi: [0.3, -1.25], bd: [0.3, -1.25], pi: [0.06, 0.02], pd: [0.06, 0.02] },
  sentado: { bi: [0.2, -0.9], bd: [0.2, -0.9], pi: [-1.45, 0.05], pd: [-1.5, 0.05] },
};

// ---------- la cara ----------
export function caraTrazos(x, y, r, o = {}) {
  const an = o.animo || "normal", m = (o.mira ?? 0) * r * 0.12, col = o.col, w = Math.max(4, r * 0.075), L = [];
  const ex = r * 0.36, ey = y - r * 0.1;
  const ojos = an === "sorpresa" ? [{ P: lazo(x - ex + m, ey, r * 0.1, r * 0.13, 0.05), col, w }, { P: lazo(x + ex + m, ey, r * 0.1, r * 0.13, 0.05), col, w }]
    : an === "feliz" ? [{ P: arco(x - ex + m, ey + r * 0.05, r * 0.11, Math.PI * 1.1, Math.PI * 1.9), col, w }, { P: arco(x + ex + m, ey + r * 0.05, r * 0.11, Math.PI * 1.1, Math.PI * 1.9), col, w }]
    : [{ puntos: [[x - ex + m, ey], [x + ex + m, ey]], col, r: Math.max(5, r * 0.085) }];
  L.push(...ojos);
  if (an === "enfado") L.push({ P: recta([x - ex - r * 0.16, ey - r * 0.26], [x - ex + r * 0.14, ey - r * 0.14], 0), col, w }, { P: recta([x + ex + r * 0.16, ey - r * 0.26], [x + ex - r * 0.14, ey - r * 0.14], 0), col, w });
  if (an === "duda") L.push({ P: recta([x + ex - r * 0.15, ey - r * 0.3], [x + ex + r * 0.17, ey - r * 0.22], 0), col, w });
  if (an === "triste") L.push({ P: recta([x - ex - r * 0.14, ey - r * 0.18], [x - ex + r * 0.12, ey - r * 0.27], 0), col, w }, { P: recta([x + ex + r * 0.14, ey - r * 0.18], [x + ex - r * 0.12, ey - r * 0.27], 0), col, w });
  const by = y + r * 0.38;
  const boca = an === "feliz" ? arco(x + m * 0.5, by - r * 0.16, r * 0.3, 0.35, Math.PI - 0.35)
    : an === "sorpresa" ? lazo(x + m * 0.5, by, r * 0.11, r * 0.14, 0.05)
    : an === "triste" || an === "enfado" ? arco(x + m * 0.5, by + r * 0.16, r * 0.24, Math.PI + 0.5, TAU - 0.5)
    : an === "duda" ? recta([x - r * 0.18 + m, by + r * 0.03], [x + r * 0.2 + m, by - r * 0.05], 0.05)
    : arco(x + m * 0.5, by - r * 0.2, r * 0.22, 0.6, Math.PI - 0.6);
  L.push({ P: boca, col, w });
  return L;
}
export const cara = (x, y, r, o = {}) => escribe(caraTrazos(x, y, r, o), o.p ?? 1, { key: o.key ?? "cara" + x + y });

function peloTrazos(cx, cy, r, tipo, col, w, gira) {
  const L = [];
  if (tipo === "corto") L.push({ P: suave([[cx - r * 1.02, cy + r * 0.05], [cx - r * 0.9, cy - r * 0.6], [cx - r * 0.2, cy - r * 1.08], [cx + r * 0.6, cy - r * 0.92], [cx + r * 1.02, cy - r * 0.2]], 6), col, w }, { P: suave([[cx - r * 0.75, cy - r * 0.6], [cx - r * 0.1, cy - r * 0.42], [cx + r * 0.5 * gira, cy - r * 0.75]], 6), col, w: w * 0.8 });
  else if (tipo === "largo") L.push({ P: suave([[cx - r * 1.0, cy + r * 1.3], [cx - r * 1.12, cy - r * 0.2], [cx - r * 0.5, cy - r * 1.06], [cx + r * 0.5, cy - r * 1.06], [cx + r * 1.12, cy - r * 0.2], [cx + r * 1.0, cy + r * 1.3]], 6), col, w }, { P: suave([[cx - r * 0.8, cy - r * 0.5], [cx, cy - r * 0.72], [cx + r * 0.8, cy - r * 0.5]], 5), col, w: w * 0.8 });
  else if (tipo === "moño") L.push({ P: lazo(cx, cy - r * 1.22, r * 0.36, r * 0.3, 0.08), col, w }, { P: arco(cx, cy, r * 1.04, Math.PI * 1.05, Math.PI * 1.95), col, w });
  else if (tipo === "rizos") { for (let i = 0; i < 7; i++) { const a = Math.PI * (1.0 + i / 6.0); L.push({ P: lazo(cx + Math.cos(a) * r * 0.98, cy + Math.sin(a) * r * 0.98, r * 0.24, r * 0.24, 0.05), col, w: w * 0.85 }); } }
  else if (tipo === "gorra") L.push({ P: quebrada([cx - r * 1.02, cy - r * 0.3], [cx - r * 0.95, cy - r * 0.85], [cx + r * 0.3, cy - r * 1.05], [cx + r * 1.0, cy - r * 0.55], [cx + r * 1.0, cy - r * 0.3]), col, w }, { P: recta([cx - r * 1.02 * gira, cy - r * 0.3], [cx + r * 1.75 * gira, cy - r * 0.3], 0), col, w: w * 1.1 }, { relleno: [[cx - r * 1.0, cy - r * 0.32], [cx - r * 0.93, cy - r * 0.84], [cx + r * 0.3, cy - r * 1.02], [cx + r * 0.98, cy - r * 0.55], [cx + r * 0.98, cy - r * 0.32]], col: "rosa", sep: 11 });
  return L;
}

const dir = (s, a) => [s * Math.sin(a), Math.cos(a)];
export function personaTrazos(x, y, alto, o = {}) {
  const col = o.col, w = o.w ?? grosor(alto, 0.019) + 1, s = alto / 100, gira = o.gira ?? 1;
  let pose = typeof o.pose === "string" ? POSES[o.pose] || POSES.quieto : o.pose || POSES.quieto;
  const sentado = pose === POSES.sentado;
  if (o.anda != null) { const f = Math.sin(o.anda * TAU); pose = { bi: [0.15 - 0.35 * f, 0.1 - 0.2 * f], bd: [0.15 + 0.35 * f, 0.1 + 0.2 * f], pi: [0.3 * f, 0.25 * f - (f < 0 ? 0.25 * f : 0)], pd: [-0.3 * f, -0.25 * f + (f > 0 ? 0.25 * f : 0)] }; }
  const bob = o.anda != null ? -Math.abs(Math.sin(o.anda * TAU * 2)) * 2 * s : 0, yb = y + bob + (sentado ? 27 * s : 0);
  const r = 10.5 * s, cab = [x, yb - 100 * s + r], hombro = yb - 74 * s, cadera = yb - 42 * s, ah = 13.5 * s, ac = 9.5 * s;
  const tronco = [[x - ah, hombro + 3 * s], [x + ah, hombro + 3 * s], [x + ac + 1.5 * s, cadera], [x - ac - 1.5 * s, cadera]];
  const L = [];
  L.push({ P: lazo(cab[0], cab[1], r, r * 1.06, 0.06), col, w });
  L.push(...caraTrazos(cab[0], cab[1] + r * 0.06, r, { animo: o.animo, mira: (o.mira ?? 0) + (gira < 0 ? -0.5 : 0), col }));
  if (o.pelo !== "nada") L.push(...peloTrazos(cab[0], cab[1], r, o.pelo || "corto", col, w, gira));
  L.push({ P: recta([x, cab[1] + r], [x, hombro + 3 * s], 0, 3), col, w });
  L.push({ P: quebrada(tronco[0], tronco[1], tronco[2], tronco[3], tronco[0]), col, w });
  if (o.ropa !== null) L.push({ relleno: tronco, col: o.ropa || "azul", sep: Math.max(9, 3.2 * s) });
  // brazos
  const brazo = (lado, [a1, a2]) => {
    const h = [x + lado * (ah - 1.5 * s), hombro + 4 * s], d1 = dir(lado, a1), c = [h[0] + d1[0] * 17 * s, h[1] + d1[1] * 17 * s];
    let d2 = dir(lado, a2), m = [c[0] + d2[0] * 16 * s, c[1] + d2[1] * 16 * s];
    if (o.lleva) { m = [x + lado * 6 * s + o.lleva[0], hombro + 22 * s + o.lleva[1]]; }
    L.push({ P: suave([h, c, m], 5), col, w });
    return m;
  };
  const manoI = brazo(-1, pose.bi), manoD = brazo(1, pose.bd);
  L.push({ puntos: [manoI, manoD], col, r: w * 0.9 });
  // piernas (sentado: los muslos van hacia delante)
  const pierna = (lado, [a1, a2]) => {
    const h = [x + lado * 5.5 * s, cadera], d1 = sentado ? [gira * Math.sin(-a1) * 1, Math.cos(a1)] : dir(lado, a1), k = [h[0] + d1[0] * 21 * s, h[1] + d1[1] * 21 * s];
    const d2 = sentado ? [0, 1] : dir(lado, a2), pie = [k[0] + d2[0] * 21 * s, k[1] + d2[1] * 21 * s];
    L.push({ P: suave([h, k, pie], 5), col, w });
    L.push({ P: recta(pie, [pie[0] + gira * 7 * s, pie[1] + 0.5 * s], 0, 3), col, w: w * 1.3 });
  };
  pierna(-1, pose.pi); pierna(1, pose.pd);
  return { lista: L, cabeza: cab, manoI, manoD, pecho: [x, (hombro + cadera) / 2], r };
}
export function persona(x, y, alto, o = {}) {
  const r = personaTrazos(x, y, alto, o);
  escribe(r.lista, o.p ?? 1, { key: o.key ?? "per" + Math.round(x) });
  return r;
}
export function busto(x, y, r, o = {}) {
  const col = o.col, w = o.w ?? grosor(r, 0.06), L = [];
  L.push({ P: lazo(x, y, r, r * 1.07, 0.06), col, w });
  L.push(...caraTrazos(x, y + r * 0.06, r, { animo: o.animo, mira: o.mira, col }));
  if (o.pelo !== "nada") L.push(...peloTrazos(x, y, r, o.pelo || "corto", col, w, o.gira ?? 1));
  const cu = y + r * 1.05, hom = y + r * 1.55;
  L.push({ P: recta([x - r * 0.25, cu], [x - r * 0.25, hom], 0, 3), col, w }, { P: recta([x + r * 0.25, cu], [x + r * 0.25, hom], 0, 3), col, w });
  const ropa = suave([[x - r * 1.9, y + r * 3.2], [x - r * 1.7, hom + r * 0.25], [x - r * 0.9, hom], [x, hom + r * 0.25], [x + r * 0.9, hom], [x + r * 1.7, hom + r * 0.25], [x + r * 1.9, y + r * 3.2]], 6);
  L.push({ P: ropa, col, w });
  if (o.ropa !== null) L.push({ relleno: [...ropa, [x, y + r * 3.3]], col: o.ropa || "azul", sep: Math.max(10, r * 0.12) });
  escribe(L, o.p ?? 1, { key: o.key ?? "bus" + Math.round(x) });
}

export const MUESTRAS = [
  ["persona (poses)", () => { persona(170, 900, 640, { pose: "saluda", pelo: "largo", ropa: "rosa", animo: "feliz" }); persona(450, 900, 640, { pose: "piensa", pelo: "moño", ropa: "amarilla", animo: "duda" }); persona(730, 900, 640, { pose: "señala", pelo: "gorra", ropa: "azul" }); }],
  ["persona (anda · celebra · lleva)", () => { persona(170, 900, 640, { anda: 0.2, pelo: "corto", ropa: "naranja" }); persona(450, 900, 640, { pose: "celebra", pelo: "rizos", ropa: "amarilla", animo: "feliz" }); const r = persona(730, 900, 640, { pose: "lleva", lleva: [20, 6], pelo: "corto", ropa: "azul" }); escribe([{ P: [[r.manoD[0] - 70, r.manoD[1] - 50], [r.manoD[0] + 40, r.manoD[1] - 50], [r.manoD[0] + 40, r.manoD[1] + 30], [r.manoD[0] - 70, r.manoD[1] + 30], [r.manoD[0] - 70, r.manoD[1] - 50]], w: 6 }]); }],
  ["cara (seis ánimos)", () => ["normal", "feliz", "sorpresa", "duda", "triste", "enfado"].forEach((a, i) => { const x = 170 + (i % 3) * 280, y = 330 + Math.floor(i / 3) * 380; escribe([{ P: lazo(x, y, 110, 115) , w: 7 }]); cara(x, y + 8, 110, { animo: a }); })],
  ["busto (plano cerca)", () => busto(450, 420, 150, { pelo: "largo", ropa: "rosa", animo: "sorpresa" })],
  ["persona sentada (con silla de objetos.js)", () => { O.silla(395, 808, 300, { mira: 1 }); persona(450, 900, 640, { pose: "sentado", pelo: "moño", ropa: "azul", gira: 1, animo: "feliz" }); }],
];
void [clamp, RNG, elipse, punto];
