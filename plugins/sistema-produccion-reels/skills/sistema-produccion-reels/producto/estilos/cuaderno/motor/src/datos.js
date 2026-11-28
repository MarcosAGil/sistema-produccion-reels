// Cifras, comparaciones y procesos, dibujados en el cuaderno: barras de garabato, una tarta, una curva con sus ejes,
// los pasos de un proceso con sus flechas, una lista que se va marcando y un «antes / después».
// Los números que se pintan son los del guion (de verdad, con fuente): el kit no inventa ninguno.
//
//   barras(x, y, w, h, valores, o)    (x, y) abajo a la izquierda. o: etiquetas, destaca (índice: terracota), maximo,
//                                     p (0..1: los ejes, luego cada barra), valoresTxt (lo que se escribe encima)
//   tarta(x, y, r, partes, o)         partes: fracciones que suman 1; o.destaca, o.colores, o.p
//   curva(x, y, w, h, puntos, o)      puntos: [[0..1, 0..1], ...] dentro de la caja; o.p (se dibuja de izquierda a
//                                     derecha), o.marca (índice del punto que se rodea), o.ejes
//   pasos(puntos, o)                  los pasos de un proceso: círculos numerados unidos por flechas. puntos [[x, y], ...];
//                                     o.textos (debajo de cada uno), o.p, o.activo (índice en terracota), o.r
//   lista(x, y, items, o)             una lista de cosas con su casilla; o.hechos (cuántas llevan check), o.p, o.tam
//   antesDespues(x, y, w, h, o)       dos columnas con una raya en medio; o.izq, o.der (títulos), o.p
//   rejilla(x, y, cols, n, paso)      los centros de n cosas en filas de cols (para muchos)
//   muchos(puntos, forma, o)          cientos de cosas pequeñas iguales, baratas (sin «pinta»): forma 'moneda' | 'punto' |
//                                     'persona' | 'casilla' | 'cruz'; o.k (cuántas hay puestas, 0..n, con decimales: la
//                                     última crece), o.r (radio), o.color, o.destaca (índice en terracota, más grande),
//                                     o.apaga (índices en grafito, «las que no»). Tiemblan con el hervor como el resto.
//                                     Devuelve dónde está la última puesta (para el lápiz).
import { S, TAU, clamp, tramo, EZ, lazo, caja, RNG, hash } from "./base.js";
import { C, tinta, grafito, colorea, garabato, flecha, curva as suave, recorta, trama } from "./trazo.js";
import { rotulo } from "./texto.js";
import { check, cruz } from "./signos.js";

export function barras(x, y, w, h, valores, o = {}) {
  const p = o.p ?? 1, n = valores.length, max = o.maximo ?? Math.max(...valores), hueco = w / n, bw = hueco * 0.62;
  if (o.ejes !== false) { grafito([[x - 20, y], [x + w + 20, y]], { key: "bx", w: 3, part: tramo(p, 0, 0.2) }); grafito([[x - 10, y + 10], [x - 10, y - h - 30]], { key: "by", w: 3, part: tramo(p, 0, 0.2) }); }
  valores.forEach((v, i) => {
    const k = tramo(p, 0.2 + i * (0.6 / n), 0.2 + (i + 1) * (0.6 / n)), bh = h * (v / max) * EZ.o3(k), bx = x + i * hueco + (hueco - bw) / 2;
    if (k <= 0) return;
    const P = [[bx, y], [bx, y - bh], [bx + bw, y - bh], [bx + bw, y]];
    garabato([...P, [bx, y]], i === o.destaca ? C.terracota : o.color ?? C.grafitoClaro, { key: "bg" + i, gap: 10, base: 0.35, part: 1 });
    if (i === o.destaca) { S.g.save(); recorta(P); trama(bx, y - bh, bx + bw, y, { gap: 9, col: C.terracotaSombra, a: 0.5, key: "bt" + i }); S.g.restore(); }
    tinta(P, { w: 5, key: "bo" + i, doble: false });
    if (o.etiquetas) rotulo(o.etiquetas[i], bx + bw / 2, y + 62, o.tam ?? 46, { align: "center", revela: k, key: "be" + i });
    if (o.valoresTxt) rotulo(o.valoresTxt[i], bx + bw / 2, y - bh - 24, o.tamValor ?? 56, { align: "center", revela: tramo(p, 0.2 + (i + 0.7) * (0.6 / n), 0.85 + i * 0.03), key: "bv" + i, peso: 0.11, resalta: i === o.destaca, resaltaP: tramo(p, 0.9, 1) });
  });
}

export function tarta(x, y, r, partes, o = {}) {
  const p = o.p ?? 1, cols = o.colores ?? [C.grafitoClaro, C.azul, C.salvia, C.lila, C.gris];
  let a0 = -Math.PI / 2;
  partes.forEach((f, i) => {
    const a1 = a0 + f * TAU, k = tramo(p, 0.15 + i * 0.12, 0.45 + i * 0.12);
    if (k > 0) {
      const P = [[x, y]]; for (let j = 0; j <= 24; j++) P.push([x + Math.cos(a0 + (a1 - a0) * j / 24) * r, y + Math.sin(a0 + (a1 - a0) * j / 24) * r]);
      garabato(P, i === o.destaca ? C.terracota : cols[i % cols.length], { key: "tg" + i, part: k, base: 0.4, gap: 10 });
      tinta([[x, y], [x + Math.cos(a0) * r, y + Math.sin(a0) * r]], { w: 4, key: "tl" + i, part: k, doble: false });
      if (o.textos && o.textos[i]) { const am = (a0 + a1) / 2; rotulo(o.textos[i], x + Math.cos(am) * r * 0.6, y + Math.sin(am) * r * 0.6 + 18, o.tam ?? 50, { align: "center", revela: tramo(p, 0.5 + i * 0.1, 0.8 + i * 0.1), key: "tt" + i, peso: 0.1 }); }
    }
    a0 = a1;
  });
  tinta(lazo(x, y, r, r, 0.05), { w: 6, key: "to", part: tramo(p, 0, 0.3) });
}

export function curva(x, y, w, h, puntos, o = {}) {
  const p = o.p ?? 1;
  if (o.ejes !== false) { flecha([[x - 10, y + 10], [x - 10, y - h - 50]], { part: tramo(p, 0, 0.15), key: "cy" }); flecha([[x - 20, y], [x + w + 50, y]], { part: tramo(p, 0, 0.15), key: "cx" }); }
  const P = suave(puntos.map(([u, v]) => [x + u * w, y - v * h]), 8), k = tramo(p, 0.15, 0.85);
  if (o.relleno !== false && k > 0) { const Q = P.slice(0, Math.max(2, Math.ceil(P.length * k))); S.g.save(); S.g.globalAlpha = 0.5; garabato([...Q, [Q[Q.length - 1][0], y], [x, y]], o.color ?? C.grafitoClaro, { key: "cf", base: 0.3, gap: 12 }); S.g.restore(); }
  tinta(P, { w: 6, key: "cl", part: k, col: o.col ?? C.tinta });
  if (o.marca != null && p > 0.85) { const [u, v] = puntos[o.marca], mx = x + u * w, my = y - v * h; tinta(lazo(mx, my, 36, 36, 0.12), { w: 5, col: C.rojo, key: "cm", part: tramo(p, 0.85, 1), doble: false }); }
}

export function pasos(puntos, o = {}) {
  const p = o.p ?? 1, n = puntos.length, r = o.r ?? 62;
  puntos.forEach(([px, py], i) => {
    const k = tramo(p, i / n, (i + 0.7) / n);
    if (k <= 0) return;
    const P = lazo(px, py, r, r, 0.08), act = i === o.activo;
    if (k > 0.4) garabato(P, act ? C.terracota : C.hoja, { key: "pg" + i, part: tramo(k, 0.4, 1), base: act ? 0.4 : 0.9, gap: act ? 10 : 30 });
    tinta(P, { w: 5.5, key: "po" + i, part: tramo(k, 0, 0.5) });
    rotulo(String(i + 1), px, py + r * 0.36, r * 1.05, { align: "center", peso: 0.12, revela: tramo(k, 0.4, 0.8), key: "pn" + i, col: act ? C.crema : C.tinta });
    if (o.textos && o.textos[i]) rotulo(o.textos[i], px, py + r + 70, o.tam ?? 48, { align: "center", revela: tramo(k, 0.6, 1), key: "pt" + i });
    if (i < n - 1) {
      const [qx, qy] = puntos[i + 1], d = Math.hypot(qx - px, qy - py), ux = (qx - px) / d, uy = (qy - py) / d;
      const a = [px + ux * (r + 18), py + uy * (r + 18)], b = [qx - ux * (r + 22), qy - uy * (r + 22)], m = [(a[0] + b[0]) / 2 - uy * 30, (a[1] + b[1]) / 2 + ux * 30 - 10];
      flecha([a, m, b], { tinta: true, w: 4.5, part: tramo(p, (i + 0.6) / n, (i + 1) / n), key: "pf" + i });
    }
  });
}

export function lista(x, y, items, o = {}) {
  const p = o.p ?? 1, tam = o.tam ?? 60, lh = tam * 1.5, n = items.length;
  items.forEach((it, i) => {
    const k = tramo(p, i / n * 0.7, (i + 1) / n * 0.7), yy = y + i * lh;
    if (k <= 0) return;
    tinta(caja(x, yy - tam * 0.62, tam * 0.68, tam * 0.68, 6), { w: 4, key: "lc" + i, part: tramo(k, 0, 0.4), doble: false });
    rotulo(it, x + tam, yy, tam, { revela: tramo(k, 0.3, 1), key: "lt" + i });
    const hecho = (o.hechos ?? 0) > i, nope = (o.no ?? []).includes(i);
    if (hecho) check(x + tam * 0.36, yy - tam * 0.32, tam / 60, tramo(p, 0.7 + i * 0.05, 0.8 + i * 0.05), "lk" + i);
    if (nope) cruz(x + tam * 0.34, yy - tam * 0.28, tam / 60, tramo(p, 0.7 + i * 0.05, 0.8 + i * 0.05), "lx" + i);
  });
}

export function antesDespues(x, y, w, h, o = {}) {
  const p = o.p ?? 1;
  grafito([[x + w / 2, y], [x + w / 2 + 6, y + h]], { key: "adm", w: 3, part: tramo(p, 0, 0.3) });
  rotulo(o.izq ?? "antes", x + w / 4, y + 70, o.tam ?? 64, { align: "center", revela: tramo(p, 0.1, 0.4), key: "adi" });
  rotulo(o.der ?? "después", x + 3 * w / 4, y + 70, o.tam ?? 64, { align: "center", revela: tramo(p, 0.3, 0.6), key: "add", resalta: true, resaltaP: tramo(p, 0.6, 0.8) });
  return [[x + w / 4, y + h / 2 + 40], [x + 3 * w / 4, y + h / 2 + 40]];
}
void colorea; void RNG; void clamp;

// ---------- muchas cosas pequeñas ----------
export function rejilla(x, y, cols, n, paso) { const P = []; for (let i = 0; i < n; i++) P.push([x + (i % cols) * paso + paso / 2, y + Math.floor(i / cols) * paso + paso / 2]); return P; }
// Hechas directamente en el lienzo (un «pinta» por cada una sería muy lento con cientos). El hervor se imita igual que en
// el resto del kit: un temblor que se vuelve a sortear con S.B (12 veces por segundo), distinto para cada una.
export function muchos(puntos, forma = "punto", o = {}) {
  const g = S.g, n = puntos.length, k = o.k ?? n, r = o.r ?? 12, col = o.color ?? (forma === "moneda" ? C.lapiz : C.tinta);
  const apaga = new Set(o.apaga ?? []); let ult = null;
  g.save(); g.lineCap = "round"; g.lineJoin = "round";
  for (let i = 0; i < Math.min(n, Math.ceil(k)); i++) {
    const [cx0, cy0] = puntos[i], h = hash("mu", o.key ?? forma, i), ph = (h % 1000) / 159;
    const jx = Math.sin(ph + S.B * 1.7) * 0.9, jy = Math.cos(ph * 1.3 + S.B * 1.1) * 0.9;
    const crece = i + 1 > k ? EZ.back(k - i) : 1, d = i === o.destaca, rr = r * (d ? 1.5 : 1) * crece, cx = cx0 + jx, cy = cy0 + jy;
    const c = d ? C.terracota : apaga.has(i) ? C.grafitoClaro : col;
    g.strokeStyle = apaga.has(i) ? C.grafito : C.tinta; g.lineWidth = Math.max(2, r * (d ? 0.26 : 0.2));
    if (forma === "moneda") { g.fillStyle = c; g.beginPath(); g.arc(cx0 + r * 0.18, cy0 + r * 0.14, rr, 0, TAU); g.fill(); g.beginPath(); g.ellipse(cx, cy, rr, rr * 0.97, ph, 0.2, TAU + 0.08); g.stroke(); }
    else if (forma === "punto") { g.fillStyle = c; g.beginPath(); g.ellipse(cx, cy, rr, rr * 0.92, ph, 0, TAU); g.fill(); }
    else if (forma === "persona") {
      g.fillStyle = c; g.beginPath(); g.arc(cx, cy - rr * 0.95, rr * 0.5, 0, TAU); g.fill();
      g.beginPath(); g.moveTo(cx - rr * 0.6, cy + rr * 0.9); g.quadraticCurveTo(cx - rr * 0.62 + jx, cy - rr * 0.35, cx, cy - rr * 0.3); g.quadraticCurveTo(cx + rr * 0.62 + jy, cy - rr * 0.35, cx + rr * 0.6, cy + rr * 0.9); g.closePath(); g.fill();
    } else if (forma === "casilla") { g.beginPath(); g.rect(cx - rr * 0.8, cy - rr * 0.8, rr * 1.6, rr * 1.6); if (d || o.marca?.(i)) { g.fillStyle = c; g.fill(); } g.stroke(); }
    else if (forma === "cruz") { g.strokeStyle = c === col ? C.rojo : c; g.beginPath(); g.moveTo(cx - rr * 0.7, cy - rr * 0.7); g.lineTo(cx + rr * 0.7 + jx * 0.5, cy + rr * 0.7); g.moveTo(cx + rr * 0.7, cy - rr * 0.7); g.lineTo(cx - rr * 0.7, cy + rr * 0.7 + jy * 0.5); g.stroke(); }
    ult = [cx0, cy0];
  }
  g.restore();
  return ult;
}
