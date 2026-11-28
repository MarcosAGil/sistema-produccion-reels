// Los rótulos del cuaderno, escritos a mano sobre la página (con la letra de letra.js): el rótulo, el título en su
// cinta de pintor, la cifra grande, la etiqueta con su flecha, el bocadillo y la nota pegada.
// Todos van en el mundo (se mueven con la cámara) y se escriben trazo a trazo con «revela» (0..1).
//
//   rotulo(str, x, y, tam, o)                 y es la línea de base. o: revela, col, peso, align, rot, key, jit,
//                                             resalta (una palabra del texto, o true: todo), resaltaP (0..1).
//                                             Devuelve [x0, x1] y .fin: la x donde va la pluma (para un cursor)
//   escribe(t, t0, str, ritmo)                cuánto se ha escrito de str en t si se empieza en t0 (0..1)
//   titulo(str, x, y, tam, o)                 rotulador sobre una tira de cinta, con subrayado rojo (o.p: 0..1)
//   cifra(str, x, y, tam, o)                  la cifra grande: rotulador grueso, resaltada y, si o.rodea, en un círculo
//   etiqueta(str, x, y, tam, [ax, ay], o)     un rótulo con su flecha de grafito hasta (ax, ay)
//   bocadillo(lineas, x, y, w, [cx, cy], o)   un globo de diálogo con la cola hacia (cx, cy)
//   nota(x, y, w, h, rot, o)                  una tarjeta pegada con cinta; o.lineas: textos o rayas de grafito
import { S, clamp, tramo, EZ, enPantalla, caja, RNG } from "./base.js";
import { C, tinta, grafito, colorea, resalta, subraya, rodea, flecha, recorta, trama } from "./trazo.js";
import { rotuloEn, medida, tinta as tintaDe } from "./letra.js";

export { medida };
export const PESO = { mano: 0.085, rotulador: 0.13 };

// lo que se ha escrito de str en el segundo t, si se empieza en t0 (ritmo: segundos por unidad de tinta, unas 0,045 s por letra)
export function escribe(t, t0, str, ritmo = 0.03) { const d = Math.max(0.25, Math.min(1.6, tintaDe(str) * ritmo)); return clamp((t - t0) / d); }

// para la zona segura: apunta dónde cae un texto en la pantalla mientras la carpeta mide (revisar.mjs)
function apunta(str, x0, x1, y, tam) {
  if (typeof window === "undefined" || !window.__midiendo || !window.__textos) return;
  const ps = [enPantalla(x0, y - tam * 0.76), enPantalla(x1, y - tam * 0.76), enPantalla(x0, y + tam * 0.24), enPantalla(x1, y + tam * 0.24)];
  window.__textos.push({ texto: str, x0: Math.min(...ps.map((p) => p[0])), x1: Math.max(...ps.map((p) => p[0])), y0: Math.min(...ps.map((p) => p[1])), y1: Math.max(...ps.map((p) => p[1])) });
}

export function rotulo(str, x, y, tam, o = {}) {
  const g = S.g, ancho = medida(str, tam, o), align = o.align ?? "left";
  const x0 = align === "center" ? x - ancho / 2 : align === "right" ? x - ancho : x;
  if ((o.revela ?? 1) <= 0) { const r0 = [x0, x0 + ancho]; r0.fin = x0; return r0; }
  // el resaltador va debajo de la letra y sale cuando ya está escrita
  if (o.resalta) {
    let a = x0, b = x0 + ancho;
    if (typeof o.resalta === "string") { const k = str.indexOf(o.resalta); if (k >= 0) { a = x0 + (k ? medida(str.slice(0, k), tam, o) + 0.07 * tam : 0); b = a + medida(o.resalta, tam, o); } }
    g.save(); if (o.rot) { g.translate(x, y); g.rotate(o.rot); g.translate(-x, -y); }
    resalta(a, b, y - tam * 0.26, tam * 0.58, o.resaltaP ?? 1, { key: "rs" + str });
    g.restore();
  }
  const r = rotuloEn(g, str, x, y, tam, { ...o, hervor: S.B, key: o.key ?? str });
  apunta(str, x0, x0 + ancho, y, tam);
  return r;   // [x0, x1] y r.fin: la x donde va la pluma (el corte de lo escrito: ahí va un cursor)
}

// el título de un plano: rotulador sobre cinta de pintor, subrayado en rojo. o.p 0..1 (cinta, letra, subrayado)
export function titulo(str, x, y, tam = 72, o = {}) {
  const p = o.p ?? 1, w = medida(str, tam, { peso: PESO.rotulador }), align = o.align ?? "left", x0 = align === "center" ? x - w / 2 : x, g = S.g;
  if (p <= 0) return [x0, x0 + w];
  g.save(); g.translate(x0 + w / 2, y - tam * 0.3); g.rotate(o.rot ?? -0.025);
  const k = clamp(p * 4), R = RNG("cinta", str), h = tam * 1.15, ww = (w + 70) * EZ.o3(k);
  colorea([[-ww / 2, -h / 2 + R.n(3)], [ww / 2, -h / 2 + R.n(3)], [ww / 2 + R.n(4), h / 2], [-ww / 2 + R.n(4), h / 2]], C.cinta, { a: 0.85, off: [0, 0], key: "cinta" + str, amp: 1.5 });
  g.restore();
  rotulo(str, x0, y, tam, { peso: PESO.rotulador, revela: tramo(p, 0.15, 0.75), key: "tt" + str, jit: 0.7, rot: o.rot ?? -0.025 });
  if (o.subraya !== false) subraya(x0, x0 + w, y + tam * 0.28, { col: C.rojo, w: 5.5, key: "ttu" + str, part: tramo(p, 0.75, 1) });
  return [x0, x0 + w];
}

// separa los miles a la española: 1234567 -> «1.234.567»
export const miles = (n, dec = 0) => { const [e, d] = Math.abs(n).toFixed(dec).split("."); return (n < 0 ? "-" : "") + e.replace(/\B(?=(\d{3})+(?!\d))/g, ".") + (d ? "," + d : ""); };

// la cifra grande: rotulador grueso con el resaltador detrás; o.p 0..1; o.rodea: círculo rojo al final; o.col
export function cifra(str, x, y, tam = 200, o = {}) {
  const p = o.p ?? 1, al = o.align ?? "center";
  const [x0, x1] = rotulo(str, x, y, tam, { peso: o.peso ?? 0.12, align: al, revela: tramo(p, 0, 0.7), key: "cf" + str, col: o.col ?? C.tinta, jit: 0.6, resalta: o.resalta === false ? null : true, resaltaP: tramo(p, 0.65, 0.9) });
  if (o.rodea) rodea(x0, y - tam * 0.74, x1, y + tam * 0.05, { part: tramo(p, 0.85, 1), key: "cfr" + str, w: 6 });
  if (o.unidad) rotulo(o.unidad, x1 + tam * 0.08, y, tam * 0.36, { revela: tramo(p, 0.6, 0.85), key: "cfu" + o.unidad });
  return [x0, x1];
}

// un rótulo con su flecha de grafito hasta un punto (la flecha sale del lado del texto que mira al punto)
export function etiqueta(str, x, y, tam, hacia, o = {}) {
  const p = o.p ?? 1, al = o.align ?? (hacia[0] < x ? "right" : "left");
  const [x0, x1] = rotulo(str, x, y, tam, { align: al, revela: tramo(p, 0, 0.6), key: "et" + str, col: o.col, resalta: o.resalta, resaltaP: tramo(p, 0.8, 1) });
  const sx = hacia[0] < (x0 + x1) / 2 ? x0 - 14 : x1 + 14, sy = y - tam * 0.3;
  const mx = (sx + hacia[0]) / 2, my = Math.min(sy, hacia[1]) - Math.abs(hacia[0] - sx) * 0.18 - 20;
  flecha([[sx, sy], [mx, my], hacia], { part: tramo(p, 0.45, 1), key: "etf" + str, tinta: o.tinta, w: o.tinta ? 4.5 : 3.4 });
  return [x0, x1];
}

// un globo de diálogo: lineas (lista de textos), centrado en (x, y), de ancho w; la cola hacia (cx, cy). o.p 0..1
export function bocadillo(lineas, x, y, w, cola, o = {}) {
  const p = o.p ?? 1, tam = o.tam ?? 58, lh = tam * 1.18, h = lineas.length * lh + tam * 0.9, g = S.g;
  if (p <= 0) return;
  const P = [], n = 40;
  for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + (i / n) * Math.PI * 2; P.push([x + Math.cos(a) * (w / 2) * (1 + 0.04 * Math.cos(3 * a)), y + Math.sin(a) * (h / 2 + 14)]); }
  const ang = Math.atan2(cola[1] - y, cola[0] - x), b1 = [x + Math.cos(ang - 0.25) * w * 0.38, y + Math.sin(ang - 0.25) * h * 0.42], b2 = [x + Math.cos(ang + 0.25) * w * 0.38, y + Math.sin(ang + 0.25) * h * 0.42];
  const k = EZ.back(clamp(p * 3));
  g.save(); g.translate(x, y); g.scale(k, k); g.translate(-x, -y);
  colorea(P, o.color ?? C.hoja, { off: [0, 0], key: "bcf" + x });
  colorea([b1, cola, b2], o.color ?? C.hoja, { off: [0, 0], key: "bcc" + x });
  tinta(P, { w: 4.5, key: "bco" + x, part: clamp(p * 2.2) });
  tinta([b1, cola, b2], { w: 4.5, key: "bcl" + x, part: clamp(p * 2.2 - 0.6), doble: false });
  g.restore();
  lineas.forEach((l, i) => rotulo(l, x, y - h / 2 + tam * 0.45 + (i + 0.78) * lh, tam, { align: "center", revela: tramo(p, 0.3 + i * 0.15, 0.75 + i * 0.15), key: "bct" + l, resalta: o.resalta && l.includes(o.resalta) ? o.resalta : null, resaltaP: tramo(p, 0.85, 1) }));
}

// una tarjeta pegada con cinta: o.lineas (textos) o un número de rayas de grafito; o.color: la franja del margen
export function nota(x, y, w, h, rot = 0, o = {}) {
  const p = o.p ?? 1, g = S.g; if (p <= 0) return;
  g.save(); g.translate(x, y); g.rotate(rot);
  const P = caja(-w / 2, -h / 2, w, h, 8, 0);
  colorea(P, o.fondo ?? C.hoja, { off: [5, 5], key: "ntf" + x, a: clamp(p * 3) });
  if (o.color) colorea([[-w / 2, -h / 2], [-w / 2 + 14, -h / 2], [-w / 2 + 14, h / 2], [-w / 2, h / 2]], o.color, { off: [0, 0], key: "ntm" + x, amp: 0.8, a: clamp(p * 3) });
  tinta(P, { w: 4, key: "nto" + x, part: clamp(p * 2.5) });
  if (o.cinta !== false) colorea([[-50, -h / 2 - 20], [50, -h / 2 - 24], [52, -h / 2 + 18], [-48, -h / 2 + 22]], C.cinta, { off: [0, 0], key: "ntc" + x, a: 0.85 * clamp(p * 3) });
  const L = o.lineas ?? 3;
  if (typeof L === "number") for (let i = 0; i < L; i++) grafito([[-w / 2 + 36, -h / 2 + 50 + i * (h - 70) / Math.max(1, L)], [-w / 2 + 36 + (w - 72) * [1, 0.85, 0.6, 0.9, 0.7][i % 5], -h / 2 + 50 + i * (h - 70) / Math.max(1, L)]], { key: "ntl" + x + i, part: tramo(p, 0.4 + i * 0.1, 0.6 + i * 0.1), w: 2.6, pasadas: 1, amp: 1 });
  else { const tam = o.tam ?? 52; L.forEach((l, i) => rotulo(l, -w / 2 + 34, -h / 2 + tam * 1.25 + i * tam * 1.2, tam, { revela: tramo(p, 0.35 + i * 0.12, 0.7 + i * 0.12), key: "ntt" + l, resalta: o.resalta && l.includes(o.resalta) ? o.resalta : null, resaltaP: tramo(p, 0.85, 1) })); }
  g.restore();
}
export { resalta, subraya, rodea };
void recorta; void trama;
