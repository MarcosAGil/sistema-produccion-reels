// Objetos de todos los días en tiza. No son un catálogo: son el MODELO de cómo se dibuja cualquier cosa en esta
// pizarra. Cada uno es una función (x, y, tamaño, o) que arma una lista de trazos con las formas base (recta, lazo,
// arco, rect, quebrada) y la escribe con tiza.escribe, en este orden:
//   1. el contorno grande, en blanco         2. los detalles de dentro, en blanco
//   3. el relleno rayado en su tiza de color (solo si es lo que importa, o si su color es lo que lo hace reconocible)
//   4. lo que sale de él (vapor, luz, brillo), con signos.js
// (x, y) es el centro del objeto salvo que se diga otra cosa; s, su tamaño (más o menos su ancho) en píxeles.
// o: p (0..1), col (tiza del contorno), relleno (tiza del rayado o null), key
//
//   caja · casa · taza · bombilla · moneda · reloj · mesa · silla · planta · llave · libro
import { lazo, arco, recta, quebrada, rect, elipse, suave, TAU } from "./base.js";
import { escribe, grosor } from "./tiza.js";
import { chispa, ondas } from "./signos.js";
import { trazosDe } from "./letra.js";

const W = (s, k = 0.024) => grosor(s, k * 1.4);
const pinta = (L, o, k) => escribe(L, o.p ?? 1, { key: o.key ?? k });

// el paquete: una caja en tres cuartos, con su cinta
export function caja(x, y, s = 300, o = {}) {
  const w = s * 0.62, h = s * 0.5, d = s * 0.26, c = o.col, ww = W(s), x0 = x - w / 2 - d / 2, y0 = y - h / 2 + d / 2;
  const fr = [[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]], top = [[x0, y0], [x0 + d, y0 - d * 0.7], [x0 + w + d, y0 - d * 0.7], [x0 + w, y0]], lado = [[x0 + w, y0], [x0 + w + d, y0 - d * 0.7], [x0 + w + d, y0 + h - d * 0.7], [x0 + w, y0 + h]];
  const L = [{ P: quebrada(...fr, fr[0]), col: c, w: ww }, { P: quebrada(top[0], top[1], top[2], top[3]), col: c, w: ww }, { P: quebrada(lado[1], lado[2], lado[3]), col: c, w: ww },
    { P: recta([x0 + w * 0.5, y0], [x0 + w * 0.5 + d, y0 - d * 0.7], 0), col: c, w: ww * 0.8 }, { P: recta([x0 + w * 0.5, y0], [x0 + w * 0.5, y0 + h * 0.35], 0), col: c, w: ww * 0.8 },
    { P: quebrada([x0 + w * 0.08, y0 + h * 0.62], [x0 + w * 0.4, y0 + h * 0.62], [x0 + w * 0.4, y0 + h * 0.86], [x0 + w * 0.08, y0 + h * 0.86], [x0 + w * 0.08, y0 + h * 0.62]), col: c, w: ww * 0.7 }];
  if (o.relleno !== null) L.push({ relleno: lado, col: o.relleno || "naranja", sep: s * 0.04 }, { relleno: top, col: o.relleno || "naranja", sep: s * 0.05, ang: 0.3, alfa: 0.45 });
  return pinta(L, o, "caja" + x);
}
export function casa(x, y, s = 360, o = {}) {
  const w = s * 0.7, h = s * 0.48, x0 = x - w / 2, yb = y + s * 0.34, yt = yb - h, c = o.col, ww = W(s);
  const L = [{ P: quebrada([x0, yt], [x0, yb], [x0 + w, yb], [x0 + w, yt]), col: c, w: ww }, { P: quebrada([x0 - s * 0.08, yt + s * 0.04], [x, yt - s * 0.34], [x0 + w + s * 0.08, yt + s * 0.04]), col: c, w: ww },
    { P: quebrada([x - s * 0.07, yb], [x - s * 0.07, yb - s * 0.24], [x + s * 0.09, yb - s * 0.24], [x + s * 0.09, yb]), col: c, w: ww * 0.85 },
    { P: rect(x0 + w * 0.08, yt + h * 0.18, w * 0.26, w * 0.22, 0), col: c, w: ww * 0.8 }, { P: recta([x0 + w * 0.21, yt + h * 0.18], [x0 + w * 0.21, yt + h * 0.18 + w * 0.22], 0), col: c, w: ww * 0.6 },
    { P: quebrada([x0 + w * 0.72, yt - s * 0.12], [x0 + w * 0.72, yt - s * 0.26], [x0 + w * 0.84, yt - s * 0.26], [x0 + w * 0.84, yt - s * 0.04]), col: c, w: ww * 0.85 }];
  if (o.relleno !== null) L.push({ relleno: [[x0 - s * 0.05, yt + s * 0.02], [x, yt - s * 0.31], [x0 + w + s * 0.05, yt + s * 0.02]], col: o.relleno || "rosa", sep: s * 0.035 });
  return pinta(L, o, "casa" + x);
}
export function taza(x, y, s = 260, o = {}) {
  const w = s * 0.56, h = s * 0.56, x0 = x - w / 2 - s * 0.06, y0 = y - h / 2 + s * 0.08, c = o.col, ww = W(s, 0.03);
  const cuerpo = [...arco(x0 + w / 2, y0, w / 2, Math.PI, 0, w * 0.1).reverse(), ...suave([[x0 + w, y0], [x0 + w * 0.96, y0 + h * 0.8], [x0 + w * 0.75, y0 + h], [x0 + w * 0.25, y0 + h], [x0 + w * 0.04, y0 + h * 0.8], [x0, y0]], 5)];
  const L = [{ P: lazo(x0 + w / 2, y0, w / 2, w * 0.1, 0.03, Math.PI), col: c, w: ww }, { P: suave([[x0 + w, y0], [x0 + w * 0.96, y0 + h * 0.8], [x0 + w * 0.75, y0 + h], [x0 + w * 0.25, y0 + h], [x0 + w * 0.04, y0 + h * 0.8], [x0, y0]], 5), col: c, w: ww },
    { P: arco(x0 + w * 0.98, y0 + h * 0.4, s * 0.15, -Math.PI * 0.45, Math.PI * 0.45, s * 0.16), col: c, w: ww }];
  if (o.relleno !== null) L.push({ relleno: cuerpo, col: o.relleno || "azul", sep: s * 0.04 });
  const r = pinta(L, o, "taza" + x);
  if (o.vapor !== false && (o.p ?? 1) >= 1) { const k = (o.key ?? "taza") + "v"; escribe([0, 1, 2].map((i) => ({ P: suave([[x0 + w * (0.25 + i * 0.25), y0 - s * 0.12], [x0 + w * (0.18 + i * 0.25), y0 - s * 0.26], [x0 + w * (0.3 + i * 0.25), y0 - s * 0.4], [x0 + w * (0.22 + i * 0.25), y0 - s * 0.52]], 5), col: c, w: ww * 0.7, alfa: 0.7 })), o.vapor ?? 1, { key: k }); }
  return r;
}
export function bombilla(x, y, s = 260, o = {}) {
  const r = s * 0.36, c = o.col, ww = W(s, 0.03), cy = y - s * 0.12;
  const vidrio = [...arco(x, cy, r, Math.PI * 0.78, Math.PI * 2.22, r)];
  const cuello = [[x + Math.cos(Math.PI * 2.22) * r, cy + Math.sin(Math.PI * 2.22) * r], [x + r * 0.42, cy + r * 1.35]], cuelloI = [[x + Math.cos(Math.PI * 0.78) * r, cy + Math.sin(Math.PI * 0.78) * r], [x - r * 0.42, cy + r * 1.35]];
  const L = [{ P: vidrio, col: c, w: ww }, { P: recta(...cuello, 0.04), col: c, w: ww }, { P: recta(...cuelloI, -0.04), col: c, w: ww }];
  for (let i = 0; i < 3; i++) L.push({ P: recta([x - r * 0.44, cy + r * (1.42 + i * 0.2)], [x + r * 0.44, cy + r * (1.38 + i * 0.2)], 0), col: c, w: ww * 0.9 });
  L.push({ P: arco(x, cy + r * 2.0, r * 0.2, 0, Math.PI), col: c, w: ww * 0.9 });
  L.push({ P: suave([[x - r * 0.2, cy + r * 1.3], [x - r * 0.25, cy + r * 0.3], [x - r * 0.1, cy], [x, cy + r * 0.25], [x + r * 0.1, cy], [x + r * 0.25, cy + r * 0.3], [x + r * 0.2, cy + r * 1.3]], 4), col: c, w: ww * 0.7 });
  if (o.luz) L.push({ relleno: [...vidrio, [x + r * 0.42, cy + r * 1.3], [x - r * 0.42, cy + r * 1.3]], col: o.relleno || "amarilla", modo: "canto", sep: s * 0.07 });
  pinta(L, o, "bomb" + x);
  if (o.luz && (o.p ?? 1) >= 1) chispa(x, cy, r * 1.3, { col: o.relleno || "amarilla", n: 7, a0: -Math.PI * 1.1, abre: Math.PI * 1.2, p: o.luz === true ? 1 : o.luz, key: "bl" + x });
}
export function moneda(x, y, s = 220, o = {}) {
  const r = s / 2, c = o.col, ww = W(s, 0.035);
  const L = [{ P: lazo(x, y, r, r * 0.98, 0.05), col: c, w: ww }, { P: lazo(x, y, r * 0.78, r * 0.76, 0.03), col: c, w: ww * 0.7 }];
  const sim = trazosDe(o.simbolo ?? "€", x, y + r * 0.36, r * 0.95, { align: "center", col: c, w: ww });
  L.push(...sim.lista);
  if (o.relleno !== null) L.push({ relleno: lazo(x, y, r * 0.98, r * 0.96, 0, 0), col: o.relleno || "amarilla", sep: s * 0.05, alfa: 0.55 });
  return pinta(L, o, "mon" + x);
}
export function reloj(x, y, s = 280, o = {}) {
  const r = s / 2, c = o.col, ww = W(s, 0.03), h = o.hora ?? 10.1, L = [{ P: lazo(x, y, r, r, 0.05), col: c, w: ww }];
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, l = i % 3 ? 0.08 : 0.15; L.push({ P: recta([x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.86], [x + Math.cos(a) * r * (0.86 - l), y + Math.sin(a) * r * (0.86 - l)], 0, 2), col: c, w: ww * 0.7, polvo: false }); }
  const ah = (h / 12) * TAU - Math.PI / 2, am = ((h % 1) * TAU) - Math.PI / 2;
  L.push({ P: recta([x, y], [x + Math.cos(ah) * r * 0.48, y + Math.sin(ah) * r * 0.48], 0), col: c, w: ww * 1.1 }, { P: recta([x, y], [x + Math.cos(am) * r * 0.72, y + Math.sin(am) * r * 0.72], 0), col: o.aguja || c, w: ww * 0.85 });
  L.push({ puntos: [[x, y]], col: c, r: ww });
  return pinta(L, o, "rel" + x);
}
// (x, y): el centro del tablero
export function mesa(x, y, s = 420, o = {}) {
  const w = s, c = o.col, ww = W(s, 0.02), x0 = x - w / 2;
  const L = [{ P: quebrada([x0, y], [x0 + w, y], [x0 + w - s * 0.04, y + s * 0.05], [x0 + s * 0.04, y + s * 0.05], [x0, y]), col: c, w: ww },
    { P: recta([x0 + s * 0.08, y + s * 0.05], [x0 + s * 0.08, y + s * 0.46], 0), col: c, w: ww }, { P: recta([x0 + w - s * 0.08, y + s * 0.05], [x0 + w - s * 0.08, y + s * 0.46], 0), col: c, w: ww }];
  if (o.relleno) L.push({ relleno: [[x0, y], [x0 + w, y], [x0 + w - s * 0.04, y + s * 0.05], [x0 + s * 0.04, y + s * 0.05]], col: o.relleno, sep: 8 });
  return pinta(L, o, "mesa" + x);
}
// (x, y): el centro del asiento; mira: 1 el respaldo a la izquierda
export function silla(x, y, s = 300, o = {}) {
  const w = s * 0.5, c = o.col, ww = W(s, 0.024), m = o.mira ?? 1, xb = x - m * w / 2, xf = x + m * w / 2;
  const L = [{ P: quebrada([xb, y - s * 0.62], [xb, y + s * 0.45]), col: c, w: ww }, { P: recta([xb, y], [xf, y], 0), col: c, w: ww * 1.2 }, { P: recta([xf, y], [xf, y + s * 0.45], 0), col: c, w: ww },
    { P: recta([xb, y - s * 0.45], [xb + m * s * 0.06, y - s * 0.45], 0), col: c, w: ww }];
  if (o.relleno) L.push({ relleno: [[xb - 6, y - s * 0.62], [xb + 6, y - s * 0.62], [xb + 6, y], [xb - 6, y]], col: o.relleno, sep: 7 });
  return pinta(L, o, "silla" + x);
}
export function planta(x, y, s = 300, o = {}) {
  const c = o.col, ww = W(s, 0.026), yb = y + s * 0.45, top = y + s * 0.05, mac = [[x - s * 0.2, top], [x + s * 0.2, top], [x + s * 0.15, yb], [x - s * 0.15, yb]];
  const L = [{ P: quebrada(...mac, mac[0]), col: c, w: ww }, { P: recta([x - s * 0.23, top + s * 0.06], [x + s * 0.23, top + s * 0.06], 0), col: c, w: ww * 0.8 }];
  const hoja = (a, l) => { const bx = x, by = top, tx = bx + Math.cos(a) * l, ty = by + Math.sin(a) * l, nx = -Math.sin(a) * l * 0.22, ny = Math.cos(a) * l * 0.22; return [suave([[bx, by], [(bx + tx) / 2 + nx, (by + ty) / 2 + ny], [tx, ty]], 5), suave([[tx, ty], [(bx + tx) / 2 - nx, (by + ty) / 2 - ny], [bx, by]], 5)]; };
  for (const [a, l] of [[-1.57, s * 0.5], [-2.2, s * 0.42], [-0.95, s * 0.42], [-2.7, s * 0.3], [-0.45, s * 0.3]]) { const [h1, h2] = hoja(a, l); L.push({ P: [...h1, ...h2], col: c, w: ww * 0.8 }); if (o.relleno !== null) L.push({ relleno: [...h1, ...h2], col: "azul", sep: s * 0.03, alfa: 0 }); }
  if (o.relleno !== null) L.push({ relleno: mac, col: o.relleno || "naranja", sep: s * 0.035 });
  return pinta(L.filter((e) => !e.relleno || e.alfa !== 0), o, "plan" + x);
}
export function llave(x, y, s = 260, o = {}) {
  const c = o.col, ww = W(s, 0.03), r = s * 0.17, cx = x - s * 0.3;
  const L = [{ P: lazo(cx, y, r, r, 0.05), col: c, w: ww }, { P: lazo(cx, y, r * 0.35, r * 0.35, 0.05), col: c, w: ww * 0.7 },
    { P: quebrada([cx + r, y - s * 0.03], [x + s * 0.4, y - s * 0.03], [x + s * 0.4, y + s * 0.1], [x + s * 0.32, y + s * 0.1], [x + s * 0.32, y + s * 0.03], [x + s * 0.24, y + s * 0.03], [x + s * 0.24, y + s * 0.09], [x + s * 0.17, y + s * 0.09], [x + s * 0.17, y + s * 0.03], [cx + r, y + s * 0.03]), col: c, w: ww * 0.85 }];
  if (o.relleno !== null) L.push({ relleno: elipse(cx, y, r, r), col: o.relleno || "amarilla", sep: s * 0.04 });
  return pinta(L, o, "llv" + x);
}
export function libro(x, y, s = 300, o = {}) {
  const w = s * 0.42, h = s * 0.56, c = o.col, ww = W(s, 0.026), y0 = y - h / 2;
  const izq = [[x, y0 + s * 0.04], [x - w, y0], [x - w, y0 + h], [x, y0 + h + s * 0.04]], der = [[x, y0 + s * 0.04], [x + w, y0], [x + w, y0 + h], [x, y0 + h + s * 0.04]];
  const L = [{ P: quebrada(...izq), col: c, w: ww }, { P: quebrada(...der), col: c, w: ww }, { P: recta(izq[0], izq[3], 0), col: c, w: ww }];
  for (let i = 0; i < 4; i++) { const yy = y0 + h * (0.22 + i * 0.17); L.push({ P: recta([x - w * 0.82, yy], [x - w * 0.15, yy + 3], 0), col: c, w: ww * 0.55, alfa: 0.7 }, { P: recta([x + w * 0.15, yy + 3], [x + w * (i === 3 ? 0.5 : 0.82), yy], 0), col: c, w: ww * 0.55, alfa: 0.7 }); }
  if (o.relleno) L.push({ relleno: der, col: o.relleno, sep: s * 0.04, alfa: 0.4 });
  return pinta(L, o, "lib" + x);
}

export const MUESTRAS = [
  ["caja · casa", () => { caja(250, 480, 360); casa(660, 450, 360); }],
  ["taza · bombilla (luz)", () => { taza(250, 540, 320); bombilla(660, 520, 340, { luz: true }); }],
  ["moneda · reloj", () => { moneda(250, 500, 280); reloj(660, 500, 320, { hora: 4.2, aguja: "rosa" }); }],
  ["mesa · silla · planta", () => { silla(180, 620, 340, { mira: 1 }); mesa(520, 560, 360); planta(520, 420, 230); }],
  ["llave · libro", () => { llave(260, 500, 320); libro(660, 520, 360, { relleno: "azul" }); }],
  ["objeto a medio escribir", () => { casa(450, 520, 520, { p: 0.55 }); }],
];
void [rect, ondas];
