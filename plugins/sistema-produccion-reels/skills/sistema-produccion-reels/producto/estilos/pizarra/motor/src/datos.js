// Cifras, gráficas y procesos en tiza, como se hacen en clase: ejes a mano, barras que se dibujan de abajo arriba,
// palotes de cinco en cinco. Los números son siempre los del guion (nunca inventados): las piezas solo los dibujan.
//
//   barras(x, yb, w, h, valores, o)           yb = la base. o.destaca (índice en el acento), o.etiquetas, o.textos
//   tarta(cx, cy, r, partes, o)               partes que suman 1; o.destaca, o.textos
//   curva(x, yb, w, h, puntos01, o)           puntos [[0..1, 0..1], ...] sobre unos ejes; o.marca (índice del punto)
//   pasos(puntos, o)                          círculos numerados unidos por flechas; o.textos, o.activo
//   ciclo(cx, cy, r, textos, o)               n etapas en círculo con flechas que dan la vuelta
//   cronologia(x0, x1, y, marcas, o)          una línea de tiempo: marcas [{ k: 0..1, texto }]
//   palotes(n, x, y, tam, o)                  cuenta de palotes (|||| tachados de cinco en cinco)
//   medida(a, b, texto, o)                    una cota |<--->| entre dos puntos con su texto
//   antesDespues(x, y, w, h, o)               la pizarra partida en dos con «ANTES» y «DESPUÉS»: devuelve los centros
//   lista(x, y, textos, o)                    lista con casillas; o.hechos (cuántos con visto), o.no (índices con cruz)
import { recta, quebrada, lazo, arco, suave, clamp, TAU } from "./base.js";
import { escribe, grosor } from "./tiza.js";
import { rotulo } from "./texto.js";
import { flecha, check, cruz, cabeza } from "./signos.js";

const parte = (p, i, n, solape = 0.3) => clamp(p * (n * (1 - solape) + solape) - i * (1 - solape));

export function barras(x, yb, w, h, valores, o = {}) {
  const p = o.p ?? 1, n = valores.length, max = o.max ?? Math.max(...valores), paso = w / n, bw = paso * 0.56;
  escribe([{ P: quebrada([x, yb - h - 30], [x, yb], [x + w + 20, yb]), col: o.col, w: 7 }], clamp(p * 4), { key: "ejes" + x });
  valores.forEach((v, i) => {
    const k = parte(clamp((p - 0.2) / 0.8), i, n), bh = (v / max) * h, bx = x + paso * (i + 0.5) - bw / 2, d = i === o.destaca;
    const P = quebrada([bx, yb], [bx, yb - bh], [bx + bw, yb - bh], [bx + bw, yb]);
    escribe([{ P, col: o.col, w: 7 }, { relleno: [[bx, yb], [bx, yb - bh], [bx + bw, yb - bh], [bx + bw, yb]], col: d ? o.acento || "amarilla" : o.relleno || "azul", sep: d ? 13 : 18, alfa: d ? 0.85 : 0.5 }], clamp(k / 0.8), { key: "bar" + i + x });
    if (o.textos && o.textos[i] != null && k >= 0.8) rotulo(String(o.textos[i]), bx + bw / 2, yb - bh - 26, o.tam ?? 64, { align: "center", col: d ? o.acento || "amarilla" : undefined, p: clamp((k - 0.8) / 0.2), key: "bt" + i });
    if (o.etiquetas && o.etiquetas[i]) rotulo(o.etiquetas[i], bx + bw / 2, yb + 70, (o.tam ?? 64) * 0.8, { align: "center", p: clamp(k * 2), key: "be" + i });
  });
}
export function tarta(cx, cy, r, partes, o = {}) {
  const p = o.p ?? 1, a = clamp(p / 0.4), b = clamp((p - 0.4) / 0.6);
  escribe([{ P: lazo(cx, cy, r, r, 0.04, -Math.PI / 2 - 0.1), col: o.col, w: 8 }], a, { key: "tar" + cx });
  let ang = -Math.PI / 2;
  partes.forEach((v, i) => {
    const a1 = ang + v * TAU, k = parte(b, i, partes.length), d = i === o.destaca;
    const borde = [[cx, cy], ...arco(cx, cy, r * 0.97, ang, a1)];
    escribe([{ P: recta([cx, cy], [cx + Math.cos(ang) * r, cy + Math.sin(ang) * r], 0), col: o.col, w: 7 }, ...(d || o.todas ? [{ relleno: borde, col: d ? o.acento || "amarilla" : o.relleno || "azul", sep: d ? 13 : 19, alfa: d ? 0.85 : 0.45 }] : [])], k, { key: "tp" + i + cx });
    if (o.textos && o.textos[i]) { const m = (ang + a1) / 2; rotulo(o.textos[i], cx + Math.cos(m) * r * 0.58, cy + Math.sin(m) * r * 0.58 + 22, o.tam ?? 62, { align: "center", p: clamp((k - 0.6) / 0.4), key: "tt" + i }); }
    ang = a1;
  });
}
export function curva(x, yb, w, h, pts, o = {}) {
  const p = o.p ?? 1;
  escribe([{ P: quebrada([x, yb - h - 30], [x, yb], [x + w + 30, yb]), col: o.col, w: 7 }, { P: cabeza([x, yb - h], [x, yb - h - 34], 24)[0], col: o.col, w: 7 }, { P: cabeza([x, yb - h], [x, yb - h - 34], 24)[1], col: o.col, w: 7 }], clamp(p * 3), { key: "cur" + x });
  const P = suave(pts.map(([u, v]) => [x + u * w, yb - v * h]), 10), k = clamp((p - 0.33) / 0.67);
  const L = [{ P, col: o.acento || "amarilla", w: 9 }];
  if (o.area) L.push({ relleno: [...P, [x + pts[pts.length - 1][0] * w, yb], [x + pts[0][0] * w, yb]], col: o.acento || "amarilla", sep: 16, alfa: 0.4 });
  escribe(L, k, { key: "cl" + x });
  if (o.marca != null && k >= 1) { const [u, v] = pts[o.marca]; escribe([{ P: lazo(x + u * w, yb - v * h, 26, 26, 0.1), col: o.col, w: 6 }], 1, { key: "cm" + x }); }
}
export function pasos(puntos, o = {}) {
  const p = o.p ?? 1, n = puntos.length, r = o.r ?? 58;
  puntos.forEach(([x, y], i) => {
    const k = parte(p, i, n, 0.15), act = i === o.activo;
    escribe([{ P: lazo(x, y, r, r, 0.06), col: act ? o.acento || "amarilla" : o.col, w: 7 }], clamp(k / 0.35), { key: "pc" + i });
    if (k > 0.3) rotulo(String(i + 1), x, y + r * 0.36, r, { align: "center", p: clamp((k - 0.3) / 0.2), col: act ? o.acento || "amarilla" : o.col, key: "pn" + i });
    if (o.textos && o.textos[i]) rotulo(o.textos[i], x, y + r + 76, o.tam ?? 54, { align: "center", p: clamp((k - 0.45) / 0.3), key: "pt" + i });
    if (i < n - 1 && k > 0.7) { const [x2, y2] = puntos[i + 1], d = Math.hypot(x2 - x, y2 - y), ux = (x2 - x) / d, uy = (y2 - y) / d; flecha([[x + ux * (r + 14), y + uy * (r + 14)], [x2 - ux * (r + 18), y2 - uy * (r + 18)]], { p: clamp((k - 0.7) / 0.3), col: o.colFlecha, key: "pf" + i, comba: 0.08 }); }
  });
}
export function ciclo(cx, cy, r, textos, o = {}) {
  const p = o.p ?? 1, n = textos.length;
  textos.forEach((tx, i) => {
    const a = -Math.PI / 2 + (i / n) * TAU, k = parte(p, i, n, 0.2), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    rotulo(tx, x, y + 20, o.tam ?? 56, { align: "center", p: clamp(k / 0.5), col: i === o.activo ? o.acento || "amarilla" : o.col, key: "ct" + i });
    const a0 = a + 0.42, a1 = a + TAU / n - 0.42, P = arco(cx, cy, r, a0, a1);
    if (k > 0.5) flecha(P.length > 2 ? [P[0], P[Math.floor(P.length / 2)], P[P.length - 1]] : P, { p: clamp((k - 0.5) / 0.5), col: o.colFlecha, key: "cf" + i });
  });
}
export function cronologia(x0, x1, y, marcas, o = {}) {
  const p = o.p ?? 1;
  flecha([[x0, y], [x1, y]], { p: clamp(p * 3), col: o.col, comba: 0.004, key: "cro" + x0 });
  marcas.forEach((m, i) => {
    const k = parte(clamp((p - 0.3) / 0.7), i, marcas.length), x = x0 + (x1 - x0 - 40) * m.k, act = i === o.activo;
    escribe([{ P: recta([x, y - 22], [x, y + 22], 0), col: act ? o.acento || "amarilla" : o.col, w: 7 }], clamp(k * 3), { key: "cm" + i });
    if (m.texto) rotulo(m.texto, x, i % 2 && o.alterna ? y + 90 : y - 46, o.tam ?? 54, { align: "center", p: clamp((k - 0.3) / 0.7), col: act ? o.acento || "amarilla" : undefined, key: "ctx" + i });
  });
}
export function palotes(n, x, y, tam = 120, o = {}) {
  const p = o.p ?? 1, L = [], sep = tam * 0.2, grupo = tam * 1.25;
  for (let i = 0; i < n; i++) {
    const g = Math.floor(i / 5), j = i % 5, gx = x + (g % (o.porFila ?? 4)) * grupo, gy = y + Math.floor(g / (o.porFila ?? 4)) * tam * 1.3;
    if (j < 4) L.push({ P: recta([gx + j * sep, gy], [gx + j * sep + tam * 0.03, gy + tam], 0.02, 4), col: o.col, w: grosor(tam, 0.055) });
    else L.push({ P: recta([gx - sep * 0.5, gy + tam * 0.75], [gx + sep * 3.6, gy + tam * 0.2], 0.02, 4), col: o.acento || o.col, w: grosor(tam, 0.055) });
  }
  escribe(L, p, { key: "pal" + x + y });
}
export function medida(a, b, texto, o = {}) {
  const p = o.p ?? 1, d = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, t = 24;
  escribe([{ P: recta([a[0] - nx * t, a[1] - ny * t], [a[0] + nx * t, a[1] + ny * t], 0), col: o.col, w: 6 }, { P: recta([b[0] - nx * t, b[1] - ny * t], [b[0] + nx * t, b[1] + ny * t], 0), col: o.col, w: 6 }], clamp(p * 3), { key: "md" + a });
  flecha([a, b], { p: clamp((p - 0.3) / 0.4), doble: true, col: o.colFlecha || o.col, comba: 0.004, punta: 22, w: 6, key: "mdf" + a });
  if (texto) rotulo(texto, (a[0] + b[0]) / 2 + nx * (o.lado ?? -1) * 60, (a[1] + b[1]) / 2 + ny * (o.lado ?? -1) * 60 + 20, o.tam ?? 60, { align: "center", p: clamp((p - 0.65) / 0.35), col: o.colTexto, key: "mdt" + a });
}
export function antesDespues(x, y, w, h, o = {}) {
  const p = o.p ?? 1, mx = x + w / 2;
  escribe([{ P: recta([mx, y], [mx + 6, y + h], 0.005, 12), col: o.col, w: 7 }], clamp(p * 2), { key: "ad" + x });
  rotulo(o.antes ?? "ANTES", x + w / 4, y + 80, o.tam ?? 62, { align: "center", p: clamp(p * 2 - 0.5), key: "ad1" });
  rotulo(o.despues ?? "DESPUÉS", x + w * 3 / 4, y + 80, o.tam ?? 62, { align: "center", p: clamp(p * 2 - 1), col: o.acento || "amarilla", key: "ad2" });
  return [[x + w / 4, y + h / 2], [x + w * 3 / 4, y + h / 2]];
}
export function lista(x, y, textos, o = {}) {
  const p = o.p ?? 1, n = textos.length, tam = o.tam ?? 62, salto = tam * 1.55;
  textos.forEach((tx, i) => {
    const k = parte(p, i, n, 0.15), yy = y + i * salto, s = tam * 0.8;
    escribe([{ P: quebrada([x, yy - s], [x + s, yy - s], [x + s, yy], [x, yy], [x, yy - s]), col: o.col, w: 6 }], clamp(k * 3), { key: "lc" + i });
    rotulo(tx, x + s + 30, yy, tam, { p: clamp((k - 0.3) / 0.5), key: "lt" + i, col: (o.no || []).includes(i) ? "rosa" : undefined });
    if (k >= 0.85 && i < (o.hechos ?? 0)) check(x + s * 0.55, yy - s * 0.5, s / 60, { col: o.acento || "amarilla", p: clamp((k - 0.85) / 0.15) });
    if (k >= 0.85 && (o.no || []).includes(i)) cruz(x + s * 0.5, yy - s * 0.5, s / 75, { col: "rosa", p: clamp((k - 0.85) / 0.15) });
  });
}

export const MUESTRAS = [
  ["barras", () => barras(130, 780, 640, 460, [3, 5, 8], { destaca: 2, etiquetas: ["ENE", "FEB", "MAR"], textos: [3, 5, 8] })],
  ["tarta", () => tarta(450, 500, 290, [0.25, 0.45, 0.3], { destaca: 0, textos: ["25%", "", ""] })],
  ["curva", () => curva(120, 800, 660, 520, [[0, 0.08], [0.35, 0.18], [0.65, 0.42], [1, 0.95]], { marca: 3, area: true })],
  ["pasos", () => pasos([[170, 430], [450, 600], [730, 430]], { textos: ["PEDIR", "ENVIAR", "LLEGA"], activo: 1 })],
  ["ciclo", () => ciclo(450, 500, 270, ["LAVAR", "SECAR", "USAR"], { activo: 0 })],
  ["cronologia", () => cronologia(70, 860, 520, [{ k: 0.05, texto: "1900" }, { k: 0.5, texto: "1950" }, { k: 0.95, texto: "HOY" }], { activo: 2 })],
  ["palotes · medida", () => { palotes(13, 110, 230, 150, { acento: "amarilla" }); medida([120, 760], [780, 760], "2 METROS", {}); }],
  ["antesDespues · lista", () => { antesDespues(40, 150, 820, 360); lista(150, 680, ["PAN", "LECHE", "FRUTA"], { hechos: 2, no: [2], tam: 58 }); }],
];
void suave;
