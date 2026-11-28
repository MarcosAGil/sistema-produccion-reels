// lib.mjs: las medidas de una imagen que usan referencia.mjs y comparar.mjs. Todo en Node con @napi-rs/canvas.
//
// Adaptado de las herramientas de medida del plugin animate (MIT, © 2026 cth9191; aviso en LICENCIA-animate.txt):
// el recorte de bordes planos, la paleta por cubos de 16 niveles y los acentos por familias de tono son las mismas
// ideas que su tools/measure/refs.mjs. El vacío, el grosor de línea y el grano son propios.
//
// Una imagen aquí es { ancho, alto, datos } (datos: RGBA, Uint8ClampedArray), como un getImageData.
import { createCanvas, loadImage } from "@napi-rs/canvas";
import { readFileSync } from "node:fs";

export const IMAGENES = /\.(png|jpe?g|webp)$/i;
export const VIDEOS = /\.(mp4|mov|m4v|webm|mkv|avi|gif)$/i;

const hex2 = (v) => Math.round(v).toString(16).padStart(2, "0");
export const hex = (rgb) => "#" + rgb.map(hex2).join("");
export const luma = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
export const distancia = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// Abre una imagen. Si es muy grande, la reduce a `max` px por el lado largo (y dice cuánto: escala < 1).
export async function leerImagen(ruta, max = 2400) {
  const im = await loadImage(readFileSync(ruta));
  const k = Math.min(1, max / Math.max(im.width, im.height));
  const w = Math.max(1, Math.round(im.width * k)), h = Math.max(1, Math.round(im.height * k));
  const c = createCanvas(w, h), g = c.getContext("2d");
  g.drawImage(im, 0, 0, w, h);
  return { ancho: w, alto: h, datos: g.getImageData(0, 0, w, h).data, original: [im.width, im.height], escala: k };
}

// Una imagen desde un lienzo (un fotograma nuestro), opcionalmente solo un trozo [x, y, ancho, alto].
export function deLienzo(lienzo, caja = null) {
  const [x, y, w, h] = caja || [0, 0, lienzo.width, lienzo.height];
  return { ancho: w, alto: h, datos: lienzo.getContext("2d").getImageData(x, y, w, h).data, original: [w, h], escala: 1 };
}

export function aLienzo(img) {
  const c = createCanvas(img.ancho, img.alto), g = c.getContext("2d"), d = g.createImageData(img.ancho, img.alto);
  d.data.set(img.datos);
  g.putImageData(d, 0, 0);
  return c;
}

export function trozo(img, [x, y, w, h]) {
  x = Math.max(0, Math.min(img.ancho - 1, Math.round(x))); y = Math.max(0, Math.min(img.alto - 1, Math.round(y)));
  w = Math.max(1, Math.min(img.ancho - x, Math.round(w))); h = Math.max(1, Math.min(img.alto - y, Math.round(h)));
  const out = new Uint8ClampedArray(w * h * 4);
  for (let j = 0; j < h; j++) out.set(img.datos.subarray(((y + j) * img.ancho + x) * 4, ((y + j) * img.ancho + x + w) * 4), j * w * 4);
  return { ancho: w, alto: h, datos: out, original: [w, h], escala: 1 };
}

// Los bordes planos (las franjas de una captura de pantalla, un marco liso): una fila o columna es «plana» si todos sus
// píxeles están a menos de 14 niveles por canal del color de la esquina. Devuelve la caja de lo que queda.
export function recorte(img) {
  const { ancho: W, alto: H, datos: d } = img;
  const k0 = [d[0], d[1], d[2]];
  const cerca = (i) => Math.abs(d[i] - k0[0]) + Math.abs(d[i + 1] - k0[1]) + Math.abs(d[i + 2] - k0[2]) < 42;
  const fila = (y) => { for (let x = 0; x < W; x += 2) if (!cerca((y * W + x) * 4)) return false; return true; };
  const col = (x) => { for (let y = 0; y < H; y += 2) if (!cerca((y * W + x) * 4)) return false; return true; };
  let y0 = 0, y1 = H - 1, x0 = 0, x1 = W - 1;
  while (y0 < y1 && fila(y0)) y0++; while (y1 > y0 && fila(y1)) y1--;
  while (x0 < x1 && col(x0)) x0++; while (x1 > x0 && col(x1)) x1--;
  // una imagen toda lisa, o casi: no se recorta
  if (x1 - x0 < W * 0.1 || y1 - y0 < H * 0.1) return [0, 0, W, H];
  return [x0, y0, x1 - x0 + 1, y1 - y0 + 1];
}

// Los cubos de color: 16 niveles por canal; de cada cubo, la media de sus píxeles (el color de verdad, no el del cubo).
export function cubos(img, mapa = new Map(), paso = 1) {
  const d = img.datos;
  for (let i = 0; i < d.length; i += 4 * paso) {
    const k = ((d[i] >> 4) << 8) | ((d[i + 1] >> 4) << 4) | (d[i + 2] >> 4);
    let v = mapa.get(k); if (!v) mapa.set(k, (v = [0, 0, 0, 0]));
    v[0] += d[i]; v[1] += d[i + 1]; v[2] += d[i + 2]; v[3]++;
  }
  return mapa;
}

// La paleta: los colores más frecuentes, con su parte del total (pct, de 0 a 100) y su hex.
export function paleta(img, top = 8, mapa = null) {
  const m = mapa || cubos(img, new Map(), img.ancho * img.alto > 2e6 ? 2 : 1);
  let n = 0; for (const v of m.values()) n += v[3];
  return [...m.values()].sort((a, b) => b[3] - a[3]).slice(0, top).map(([r, g, b, k]) => {
    const rgb = [r / k, g / k, b / k].map(Math.round);
    return { hex: hex(rgb), rgb, pct: +(100 * k / n).toFixed(1) };
  });
}

// Los acentos: los píxeles vivos (brillo >= 120 y saturación >= 0,35), por familias de tono de 30 grados, aunque
// ocupen poco (un neón, una tinta sobre negro: en la paleta solo sale el fondo). De cada familia: el puro (el 20 % más
// saturado y vivo: el color de la tinta, el que va al look), el núcleo (el 20 % más brillante: en un neón, casi blanco)
// y el halo (el resto: el resplandor).
export const FAMILIAS = ["rojo-naranja", "naranja-amarillo", "amarillo-lima", "lima", "verde", "verde-turquesa", "cian", "azul cielo", "azul", "violeta", "magenta", "rosa-rojo"];
export function acentos(img) {
  const d = img.datos, fam = FAMILIAS.map(() => []), paso = img.ancho * img.alto > 2e6 ? 2 : 1;
  let n = 0, nv = 0;
  for (let i = 0; i < d.length; i += 4 * paso) {
    n++;
    const r = d[i], g = d[i + 1], b = d[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx ? (mx - mn) / mx : 0;
    if (mx < 120 || sat < 0.35) continue;
    let h = mx === r ? ((g - b) / (mx - mn)) % 6 : mx === g ? (b - r) / (mx - mn) + 2 : (r - g) / (mx - mn) + 4;
    h = (h * 60 + 360) % 360;
    fam[Math.floor(h / 30) % 12].push([r, g, b, luma(r, g, b), sat * mx]); nv++;
  }
  const mediana = (a) => [0, 1, 2].map((k) => a.map((p) => p[k]).sort((x, y) => x - y)[Math.floor(a.length / 2)]);
  const familias = fam.map((a, k) => ({ a, nombre: FAMILIAS[k] })).filter((f) => f.a.length > Math.max(3, nv * 0.02)).sort((x, y) => y.a.length - x.a.length).map(({ a, nombre }) => {
    a.sort((p, q) => q[3] - p[3]);
    const corte = Math.max(1, Math.floor(a.length * 0.2)), nucleo = mediana(a.slice(0, corte)), halo = a.length > corte ? mediana(a.slice(corte)) : nucleo;
    const puro = mediana([...a].sort((p, q) => q[4] - p[4]).slice(0, corte));
    return { nombre, pct_de_lo_vivo: +(100 * a.length / nv).toFixed(0), pct: +(100 * a.length / n).toFixed(2), puro: hex(puro), nucleo: hex(nucleo), halo: hex(halo) };
  });
  return { pct: +(100 * nv / Math.max(1, n)).toFixed(1), familias };
}

// La luz: el brillo medio (0 negro, 255 blanco) y el contraste (la desviación del brillo).
export function luz(img) {
  const d = img.datos; let s = 0, s2 = 0, n = 0;
  for (let i = 0; i < d.length; i += 8) { const y = luma(d[i], d[i + 1], d[i + 2]); s += y; s2 += y * y; n++; }
  const m = s / n;
  return { media: +m.toFixed(1), pct: +(100 * m / 255).toFixed(0), contraste: +Math.sqrt(Math.max(0, s2 / n - m * m)).toFixed(1) };
}

// El brillo de cada píxel, en un Float32Array.
function brillos(img) {
  const d = img.datos, Y = new Float32Array(img.ancho * img.alto);
  for (let i = 0, j = 0; j < Y.length; i += 4, j++) Y[j] = luma(d[i], d[i + 1], d[i + 2]);
  return Y;
}

// El vacío: la parte del encuadre sin dibujo. Se parte en celdas (unas 135 por el lado corto); una celda está vacía si
// es lisa (su brillo apenas cambia: desviación < 5, y ni una línea fina: del más oscuro al más claro < 30). Dice
// también dónde está lo que no es vacío (la caja del contenido, en % del ancho y del alto) y cuánto es del color del
// fondo (el primero de la paleta).
export function vacio(img, fondo = null) {
  const { ancho: W, alto: H, datos: d } = img, Y = brillos(img);
  const c = Math.max(4, Math.round(Math.min(W, H) / 135)), nx = Math.floor(W / c), ny = Math.floor(H / c);
  let vacias = 0, delFondo = 0;
  const llenas = [];
  for (let cy = 0; cy < ny; cy++) for (let cx = 0; cx < nx; cx++) {
    let s = 0, s2 = 0, mn = 255, mx = 0, r = 0, g = 0, b = 0;
    for (let y = cy * c; y < cy * c + c; y++) for (let x = cx * c; x < cx * c + c; x++) {
      const j = y * W + x, v = Y[j]; s += v; s2 += v * v; if (v < mn) mn = v; if (v > mx) mx = v;
      r += d[j * 4]; g += d[j * 4 + 1]; b += d[j * 4 + 2];
    }
    const n = c * c, m = s / n, des = Math.sqrt(Math.max(0, s2 / n - m * m));
    if (des < 5 && mx - mn < 30) vacias++; else llenas.push([cx, cy]);
    if (fondo && distancia([r / n, g / n, b / n], fondo) < 40) delFondo++;
  }
  const total = nx * ny;
  let caja = null;
  if (llenas.length > 4) {
    const xs = llenas.map((p) => p[0]).sort((a, b) => a - b), ys = llenas.map((p) => p[1]).sort((a, b) => a - b), q = (a, f) => a[Math.min(a.length - 1, Math.floor(a.length * f))];
    caja = { x0: Math.round(100 * q(xs, 0.02) / nx), x1: Math.round(100 * (q(xs, 0.98) + 1) / nx), y0: Math.round(100 * q(ys, 0.02) / ny), y1: Math.round(100 * (q(ys, 0.98) + 1) / ny) };
  }
  return { vacio_pct: +(100 * vacias / total).toFixed(0), fondo_pct: fondo ? +(100 * delFondo / total).toFixed(0) : null, caja_contenido_pct: caja };
}

// El grosor de línea: la tinta es lo que se separa mucho del fondo (distancia > 70); se cuentan los tramos seguidos de
// tinta, en horizontal y en vertical, que tienen fondo a los dos lados y miden de 1 a 60 px. En un dibujo de líneas, el
// tramo más repetido es el grosor. Solo se da si hay bastante tinta, pero no demasiada (de 0,3 % a 45 %): en una
// imagen de manchas o una foto no tiene sentido. En una captura, las líneas finas salen más claras y algo más gruesas
// (suavizado): si la referencia es un SVG o una web, el grosor de verdad está en su código.
export function linea(img, fondo) {
  const { ancho: W, alto: H, datos: d } = img;
  const tinta = new Uint8Array(W * H); let nt = 0;
  for (let j = 0; j < W * H; j++) if (distancia([d[j * 4], d[j * 4 + 1], d[j * 4 + 2]], fondo) > 70) { tinta[j] = 1; nt++; }
  const pct = 100 * nt / (W * H);
  if (pct < 0.3 || pct > 45) return { tinta_pct: +pct.toFixed(1), px: null, motivo: pct < 0.3 ? "casi no hay tinta" : "es de manchas, no de líneas" };
  const hist = new Array(61).fill(0);
  const tramo = (len) => { if (len >= 1 && len <= 60) hist[len]++; };
  for (let y = 0; y < H; y += 2) { let a = -1; for (let x = 0; x < W; x++) { const t = tinta[y * W + x]; if (t && a < 0) a = x; if (!t && a >= 0) { if (a > 0) tramo(x - a); a = -1; } } }
  for (let x = 0; x < W; x += 2) { let a = -1; for (let y = 0; y < H; y++) { const t = tinta[y * W + x]; if (t && a < 0) a = y; if (!t && a >= 0) { if (a > 0) tramo(y - a); a = -1; } } }
  const total = hist.reduce((s, v) => s + v, 0);
  if (total < 150) return { tinta_pct: +pct.toFixed(1), px: null, motivo: "pocos trazos para medir" };
  // la moda, suavizada con sus vecinos (1-2-1), y el tramo central (del 25 % al 75 % de los tramos)
  let moda = 1, mejor = -1;
  for (let k = 1; k <= 60; k++) { const v = (hist[k - 1] || 0) + 2 * hist[k] + (hist[k + 1] || 0); if (v > mejor) { mejor = v; moda = k; } }
  const pctl = (f) => { let s = 0; for (let k = 1; k <= 60; k++) { s += hist[k]; if (s >= total * f) return k; } return 60; };
  return { tinta_pct: +pct.toFixed(1), px: moda, p25: pctl(0.25), p75: pctl(0.75), tramos: total };
}

// El grano: en las zonas casi lisas (desviación < 10), lo que se separa cada píxel de la media de sus vecinos (3 × 3).
// Menos de 1: limpio (lo que queda suele ser la compresión del jpg o del vídeo); de 1 a 3: grano fino; más: marcado.
export function grano(img) {
  const { ancho: W, alto: H } = img, Y = brillos(img), c = 12;
  let s = 0, n = 0, celdas = 0;
  for (let cy = 0; cy + c < H; cy += c) for (let cx = 0; cx + c < W; cx += c) {
    let m = 0, m2 = 0;
    for (let y = cy; y < cy + c; y++) for (let x = cx; x < cx + c; x++) { const v = Y[y * W + x]; m += v; m2 += v * v; }
    m /= c * c; const des = Math.sqrt(Math.max(0, m2 / (c * c) - m * m));
    if (des >= 10 || cx === 0 || cy === 0) continue;
    celdas++;
    for (let y = cy + 1; y < cy + c - 1; y++) for (let x = cx + 1; x < cx + c - 1; x++) {
      let b = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) b += Y[(y + dy) * W + x + dx];
      s += Math.abs(Y[y * W + x] - b / 9); n++;
    }
  }
  if (celdas < 20) return null;
  const v = s / n;
  return { valor: +v.toFixed(2), lectura: v < 1 ? "limpio" : v < 3 ? "grano fino" : "grano marcado" };
}

// Todas las medidas de una imagen (ya recortada si hace falta). El grosor se da también a 1080 de ancho: lo que
// mediría si esta imagen llenara el ancho del vídeo.
export function medir(img, { top = 8 } = {}) {
  const pal = paleta(img, top), fondo = pal[0].rgb;
  const v = vacio(img, fondo), l = linea(img, fondo), g = grano(img);
  if (l.px) { const k = 1080 / img.ancho; l.px_1080 = +(l.px * k).toFixed(1); l.rango_1080 = [+(l.p25 * k).toFixed(1), +(l.p75 * k).toFixed(1)]; }
  return { paleta: pal, acentos: acentos(img), luz: luz(img), ...v, linea: l, grano: g };
}

// El nombre de un aspecto: el más cercano de los de siempre.
export function aspecto(w, h) {
  const a = w / h, comunes = [["9:16", 9 / 16], ["4:5", 4 / 5], ["3:4", 3 / 4], ["1:1", 1], ["4:3", 4 / 3], ["3:2", 3 / 2], ["16:9", 16 / 9], ["21:9", 21 / 9]];
  const [n, v] = comunes.reduce((m, c) => (Math.abs(Math.log(c[1] / a)) < Math.abs(Math.log(m[1] / a)) ? c : m));
  return { valor: +a.toFixed(3), cercano: n, exacto: Math.abs(Math.log(v / a)) < 0.02, vertical: a < 1 };
}

// Las líneas de texto de una paleta, para imprimir.
export const lineasPaleta = (pal) => pal.map((p) => `    ${p.hex}  rgb(${p.rgb.join(",").padEnd(11)})  ${String(p.pct).padStart(5)} %`);
