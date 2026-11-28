// La letra del look pixel: siempre de mapa de bits, en la misma rejilla que el dibujo (1 píxel de letra = 1 píxel del
// look = 6 px del vídeo). Nunca una letra del sistema.
//   «texto»    12 filas: mayúsculas 5x7, minúsculas con su parte alta y baja, tildes, ñ, ü, ¿, ¡, « », €. Frases.
//   «big»      5x7 en mayúsculas (con tildes apretadas): rótulos, títulos y cifras con acabado.
//   «pequena»  la 3x5 con sitio para la tilde: etiquetas pequeñas, unidades, marcadores.
//   «mini»     la 3x5 de pixelfx (solo mayúsculas): números de marcador muy pequeños.
// Las tres primeras salen de src/pixelfx/core/font.js (ampliada en castellano).
import { hex, WHITE } from "../pixelfx/core/index.js";
import { FONTS, textWidth, rasterText } from "../pixelfx/core/font.js";
import { drawWord } from "../pixelfx/fx/ui/_lib.js";
import { TINTA, RAMPA, rampa, origen } from "./pantalla.js";

// Para la zona segura: la carpeta mide los textos que se ven en cada segundo. Las letras de mapa de bits no pasan por
// fillText, así que se apuntan aquí (en px del vídeo) cuando la carpeta está midiendo.
function apunta(p, s, x0, y0, x1, y1) {
  if (typeof window === "undefined" || !window.__midiendo || !String(s).trim()) return;
  // dentro de una pieza, p es la hoja de la pieza: se mide contra la cámara del fotograma, no contra la hoja
  const e = window.__ESCALA || 6, [ox, oy] = origen(p);
  window.__textos.push({ texto: String(s).trim(), x0: (x0 - ox) * e, x1: (x1 - ox) * e, y0: (y0 - oy) * e, y1: (y1 - oy) * e });
}

export const ancho = (s, font = "texto", escala = 1) => textWidth(s, font) * escala;
export const alto = (font = "texto", escala = 1) => FONTS[font].h * escala;

/**
 * Una línea de letra. o: { font ("texto"), escala (1), color, alinea ("izq" | "centro" | "der"), contorno (color: 1 px
 * alrededor), sombra (color: 1 px abajo a la derecha), a (alfa, tramado), colores: fn(i de letra) -> color }.
 * (x, y) es la parte de arriba del renglón. Devuelve [x0, y0, x1, y1].
 */
export function linea(p, s, x, y, o = {}) {
  const font = o.font ?? "texto", k = o.escala ?? 1, w = textWidth(s, font) * k, h = FONTS[font].h * k;
  const al = o.alinea ?? "izq", left = Math.round(al === "centro" ? x - w / 2 : al === "der" ? x - w : x), top = Math.round(y);
  const a = o.a ?? 1, c = hex(o.color ?? WHITE);
  p.place(0, 0);
  // qué letra es cada columna, para colorear palabra a palabra
  const col = [];
  if (o.colores) { let xx = 0, i = 0; for (const ch of String(s)) { const g = FONTS[font].glyphs[ch] ?? FONTS[font].glyphs[ch.toUpperCase()]; const gw = (g ? g.w : FONTS[font].space) + FONTS[font].gap; for (let q = 0; q < gw; q++) col[xx + q] = i; xx += gw; i++; } }
  const color = (gx) => (o.colores ? hex(o.colores(col[gx] ?? 0) ?? c) : c);
  if (o.contorno !== undefined) rasterText(s, font, (gx, gy) => p.rect(left + gx * k - 1, top + gy * k - 1, k + 2, k + 2, hex(o.contorno), a));
  if (o.sombra !== undefined) rasterText(s, font, (gx, gy) => p.rect(left + gx * k + 1, top + gy * k + 1, k, k, hex(o.sombra), a));
  rasterText(s, font, (gx, gy) => p.rect(left + gx * k, top + gy * k, k, k, color(gx), a));
  apunta(p, s, left, top, left + w, top + h);
  return [left, top, left + w, top + h];
}

/**
 * Parte un texto en renglones de como mucho `max` píxeles de ancho (por palabras).
 */
export function partir(s, max, font = "texto", escala = 1) {
  const out = [];
  let cur = "";
  for (const w of String(s).split(/\s+/).filter(Boolean)) {
    const prueba = cur ? cur + " " + w : w;
    if (cur && textWidth(prueba, font) * escala > max) { out.push(cur); cur = w; } else cur = prueba;
  }
  if (cur) out.push(cur);
  return out;
}

/**
 * Un párrafo que se escribe solo, como en una caja de diálogo: `cuantas` letras a la vista (Infinity: todas), con un
 * bloque de cursor que parpadea detrás de la última. o: los de linea() más { max (ancho), interlinea (13), cursor (bool),
 * t (para el parpadeo), clave: palabra que va en otro color, colorClave }.
 */
export function parrafo(p, s, x, y, o = {}) {
  const font = o.font ?? "texto", k = o.escala ?? 1, lin = partir(s, o.max ?? 150, font, k), il = (o.interlinea ?? FONTS[font].h + 1) * k;
  let quedan = o.cuantas ?? Infinity, fin = null;
  const clave = o.clave ? String(o.clave).toLowerCase() : null;
  lin.forEach((l, j) => {
    if (quedan <= 0) return;
    const vis = [...l].slice(0, Math.max(0, Math.floor(quedan))).join("");
    quedan -= [...l].length + 1;
    const palabras = vis.split(" ");
    const idx = []; palabras.forEach((pw, n) => { for (let q = 0; q < [...pw].length + 1; q++) idx.push(n); });
    const r = linea(p, vis, x, y + j * il, { ...o, colores: clave ? (i) => (palabras[idx[i]] && palabras[idx[i]].toLowerCase().replace(/[^\p{L}\p{N}]/gu, "").startsWith(clave) ? o.colorClave ?? RAMPA.oro[3] : o.color ?? WHITE) : undefined });
    fin = [r[2] + 1, y + j * il];
  });
  if (o.cursor && fin && Math.floor((o.t ?? 0) * 3) % 2 === 0) p.rect(fin[0], fin[1] + 5 * k, 4 * k, 5 * k, hex(o.color ?? WHITE));
  return lin.length * il;
}

/**
 * Un rótulo grande con el acabado de pixelfx: degradado por pasos dentro de cada letra, canto de arriba iluminado,
 * contorno de 1 px, sombra abajo y un brillo que cruza. Para títulos, cifras y palabras sueltas.
 * o: { escala (2), rampa (5+ pasos), alinea ("centro"), font ("big"), brillo (0..1: dónde cruza el brillo; null sin él),
 * blanco (0..1: destello), a, salto (0..1 de entrada: cada letra cae en su sitio por orden) }.
 */
export function rotulo(p, s, x, y, o = {}) {
  const font = o.font ?? "big", k = o.escala ?? 2, F = FONTS[font], R = rampa(o.rampa ?? RAMPA.oro);
  const w = textWidth(s, font) * k, al = o.alinea ?? "centro";
  const left = Math.round(al === "centro" ? x - w / 2 : al === "der" ? x - w : x), top = Math.round(y);
  const items = [];
  let xx = 0, n = 0;
  const letras = [...String(s)];
  for (const ch of letras) {
    const g = F.glyphs[ch] ?? F.glyphs[ch.toUpperCase()];
    if (g) {
      const e = o.salto == null ? 1 : Math.max(0, Math.min(1, o.salto * (letras.length + 3) / 3 - n / 3));
      const dy = e >= 1 ? 0 : -Math.round((1 - e) * (1 - e) * 10 * k / 2);
      if (e > 0) items.push({ g, x: left + xx * k, y: top + dy, sx: k, sy: k, a: o.a ?? 1, flash: o.blanco ?? 0 });
    }
    xx += (g ? g.w : F.space) + F.gap;
    n++;
  }
  p.place(0, 0);
  const sh = o.brillo == null ? null : left - 10 + (w + 30) * o.brillo;
  drawWord(p, items, { fill: [R[1], R[2], R[3], R[4] ?? R[3]], edge: o.canto ?? WHITE, under: R[0], outline: TINTA, shadow: hex(o.sombra ?? "#000000"), shine: sh, glint: R[4] ?? R[3], ow: k >= 3 ? 2 : 1 });
  apunta(p, s, left, top, left + w, top + F.h * k);
  return [left, top, left + w, top + F.h * k];
}

/**
 * Una cifra grande que cuenta: de `desde` a `hasta` según u (0..1), con los ceros que digas y su unidad pequeña detrás.
 * El número cambia a 12 fps y da un saltito blanco al llegar. o: los de rotulo() más { decimales, miles (".": 12.000),
 * antes ("+", "x"), despues ("%", "€", " km"), u }.
 */
export function cifra(p, hasta, x, y, o = {}) {
  const u = Math.max(0, Math.min(1, o.u ?? 1)), d = o.decimales ?? 0, desde = o.desde ?? 0;
  const v = desde + (hasta - desde) * (1 - Math.pow(1 - u, 3));
  let s = v.toFixed(d).replace(".", ",");
  if (o.miles) { const [e, f] = s.split(","); s = e.replace(/\B(?=(\d{3})+(?!\d))/g, ".") + (f ? "," + f : ""); }
  const txt = (o.antes ?? "") + s + (o.despues ?? "");
  return rotulo(p, txt, x, y, { ...o, blanco: o.blanco ?? (u >= 1 && (o.llega ?? 0) < 0.1 ? 0 : 0) });
}
