// El texto en la pizarra: todo escrito con la letra de tiza (letra.js), trazo a trazo, en mayúsculas.
//
//   rotulo("texto", x, y, tam, o)              una línea (y = la base). o: p, col, align, w, alfa, key. Devuelve { x0, x1 }
//   titulo("texto", x, y, tam, o)              rótulo grande con su subrayado doble que se escribe después
//   cifra("365", x, y, tam, o)                 número grande repasado (dos pasadas), con o.unidad, o.rodea, o.subraya
//   etiqueta("texto", x, y, tam, [hx, hy], o)  rótulo y una flecha desde el rótulo hasta (hx, hy)
//   recuadro(["línea", ...], x, y, w, h, o)    una caja de tiza con texto dentro (una definición, una regla, un dato)
//   bocadillo(["línea", ...], x, y, w, h, [cx, cy], o)  lo que dice alguien, con la cola hacia (cx, cy)
//
// TAMAÑOS (alto de las mayúsculas = 0,72 × tam): rótulo de lectura 60 a 90, etiqueta 48 a 60 (nunca menos de 44),
// título 100 a 140, cifra 220 a 420. El grosor de la tiza sale solo del tamaño (tiza.grosor).
import { clamp } from "./base.js";
import { escribe, grosor } from "./tiza.js";
import { trazosDe, medida } from "./letra.js";
import { subraya, rodea, flecha } from "./signos.js";

export { medida };
export function rotulo(texto, x, y, tam = 70, o = {}) {
  const r = trazosDe(texto, x, y, tam, o);
  escribe(r.lista, o.p ?? 1, { key: o.key ?? "rot" + texto });
  return { x0: r.x0, x1: r.x1 };
}
export function titulo(texto, x, y, tam = 120, o = {}) {
  const p = o.p ?? 1, a = clamp(p / 0.78), b = clamp((p - 0.78) / 0.22);
  const r = rotulo(texto, x, y, tam, { ...o, p: a });
  if (b > 0) subraya(r.x0, r.x1, y + tam * 0.22, { p: b, doble: o.doble ?? true, col: o.subraya, w: grosor(tam, 0.06), key: "tit" + texto });
  return r;
}
export function cifra(texto, x, y, tam = 300, o = {}) {
  const p = o.p ?? 1, a = clamp(p / 0.7), b = clamp((p - 0.7) / 0.3), w = o.w ?? grosor(tam, 0.07);
  const r = trazosDe(texto, x, y, tam, { ...o, w });
  // los números grandes se repasan: una segunda pasada pegada a la primera, como el que engorda la cifra
  const re = trazosDe(texto, x + w * 0.45, y - w * 0.3, tam, { ...o, w: w * 0.75, alfa: 0.75, key: "re" + texto });
  escribe([...r.lista, ...re.lista], a, { key: o.key ?? "cif" + texto });
  if (o.unidad) rotulo(o.unidad, r.x1 + tam * 0.12, y, tam * 0.28, { p: b, col: o.colUnidad, key: "un" + texto });
  if (o.rodea) rodea((r.x0 + r.x1) / 2, y - tam * 0.36, (r.x1 - r.x0) / 2 + tam * 0.22, tam * 0.58, { p: b, col: o.rodea === true ? "amarilla" : o.rodea, w: grosor(tam, 0.045) });
  if (o.subraya) subraya(r.x0, r.x1, y + tam * 0.16, { p: b, col: o.subraya === true ? "amarilla" : o.subraya, w: grosor(tam, 0.045), doble: true });
  return r;
}
export function etiqueta(texto, x, y, tam, hacia, o = {}) {
  const p = o.p ?? 1, a = clamp(p / 0.65), b = clamp((p - 0.65) / 0.35);
  const r = rotulo(texto, x, y, tam, { ...o, p: a });
  if (b > 0 && hacia) {
    const de = hacia[0] >= r.x1 ? [r.x1 + 18, y - tam * 0.36] : hacia[0] <= r.x0 ? [r.x0 - 18, y - tam * 0.36] : [(r.x0 + r.x1) / 2, hacia[1] > y ? y + tam * 0.28 : y - tam * 0.95];
    const mid = [(de[0] + hacia[0]) / 2 + (hacia[1] - de[1]) * 0.15, (de[1] + hacia[1]) / 2 - Math.abs(hacia[0] - de[0]) * 0.12];
    flecha([de, mid, hacia], { p: b, col: o.colFlecha, w: grosor(tam, 0.07), key: "et" + texto });
  }
  return r;
}
// las líneas se reparten en la caja; o.tam (60 por defecto), o.col (de la letra), o.borde (color del marco), o.relleno
export function recuadro(lineas, x, y, w, h, o = {}) {
  const p = o.p ?? 1, a = clamp(p / 0.35), b = clamp((p - 0.35) / 0.65), tam = o.tam ?? 60;
  const lista = [{ P: rectA(x, y, w, h), col: o.borde, w: grosor(tam, 0.07) }];
  if (o.relleno) lista.push({ relleno: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], col: o.relleno, modo: "canto", alfa: 0.12 });
  escribe(lista, a, { key: o.key ?? "rec" + x + y });
  const L = [].concat(lineas), salto = tam * 1.3, y0 = y + h / 2 - (L.length - 1) * salto / 2 + tam * 0.36;
  L.forEach((l, i) => rotulo(l, x + w / 2, y0 + i * salto, tam, { align: "center", col: o.col, p: clamp(b * L.length - i), key: (o.key ?? "rec") + i }));
}
export function bocadillo(lineas, x, y, w, h, cola, o = {}) {
  const p = o.p ?? 1, a = clamp(p / 0.35), b = clamp((p - 0.35) / 0.65), tam = o.tam ?? 56, cx = x + w / 2, cy = y + h / 2;
  // un óvalo abierto por donde sale la cola
  const ang = Math.atan2(cola[1] - cy, cola[0] - cx), P = [];
  for (let i = 0; i <= 48; i++) { const t2 = ang + 0.22 + (Math.PI * 2 - 0.44) * i / 48; P.push([cx + Math.cos(t2) * w / 2, cy + Math.sin(t2) * h / 2]); }
  const e1 = P[P.length - 1], e0 = P[0];
  escribe([{ P: [...P, cola, e0], col: o.borde, w: grosor(tam, 0.07) }], a, { key: o.key ?? "boc" + x + y });
  void e1;
  const L = [].concat(lineas), salto = tam * 1.28, y0 = cy - (L.length - 1) * salto / 2 + tam * 0.36;
  L.forEach((l, i) => rotulo(l, cx, y0 + i * salto, tam, { align: "center", col: o.col, p: clamp(b * L.length - i), key: (o.key ?? "boc") + i }));
}
// un rectángulo a mano de esquinas casi rectas (para recuadro y pantallas)
export function rectA(x, y, w, h) {
  return [[x + 4, y], [x + w * 0.5, y - 2], [x + w, y + 2], [x + w + 1, y + h * 0.5], [x + w - 2, y + h], [x + w * 0.5, y + h + 2], [x, y + h - 1], [x - 2, y + h * 0.5], [x + 2, y - 3], [x + w * 0.12, y - 1]];
}
