/* texto.js: las letras que viven DENTRO del dibujo, en Nunito Black con contorno de tinta. Lo que dice la voz lo pone
   el subtítulo: aquí solo van una cifra grande, una onomatopeya, un bocadillo de una a tres palabras, una etiqueta
   corta o un signo (¡! ¿?). Nunca entre y 1320 y 1480 (ahí va el subtítulo) ni encima de una cara.

     C.cifra(1250, 540, 760, 230, { sufijo: " €" })        // 1.250 €, con volumen
     C.cifra(C.contar(0, 1250, k), 540, 760, 230)            // la misma cifra contando de 0 a 1.250 con k de 0 a 1
     C.onomatopeya("¡CLIC!", 760, 520, 120, k)               // el ruido, con su estallido detrás
     C.bocadillo(300, 600, 360, 200, 420, 820, "¡Ya está!")  // un globo de diálogo con la cola hacia (420, 820)
     C.etiqueta("ANTES", 260, 420)                          // un cartelito de papel con sombra dura */
(function () {
  "use strict";
  const K = window.Comic;
  const { INK, COL, f2, pts, el, g, poly, path, circ, rng, shade, clamp, lerp, ease, unico } = K;
  const LETRA = "Nunito, Arial Black, sans-serif";
  /** El ancho aproximado de un texto en Nunito Black de tamaño size (para encajar cajas). */
  const ancho = (txt, size) => String(txt).length * size * 0.6;

  /** Letras gordas con volumen dentro de la escena (una cifra en el césped). Solo en su hueco, nunca encima de nadie. */
  function bigText(txt, x, y, size, fill = "#ffd24a", depth = 10, rot = 0) {
    const common = { x, y, "font-family": LETRA, "font-weight": 900, "font-size": size, "text-anchor": "middle", "dominant-baseline": "central" };
    let s = "";
    for (let d = depth; d > 0; d -= 2) s += el("text", Object.assign({}, common, { x: x + d * 0.5, y: y + d, fill: shade(fill, -0.45) }), txt);
    s += el("text", Object.assign({}, common, { fill, stroke: INK, "stroke-width": K.OW * 1.3, "paint-order": "stroke", "stroke-linejoin": "round" }), txt);
    return g(s, { transform: `rotate(${f2(rot)} ${f2(x)} ${f2(y)})` });
  }

  /** Un número con formato de España: puntos de miles y coma decimal (1.250; 3,5). */
  const formato = (v, dec = 0) => {
    const [ent, fr] = Math.abs(Number(v)).toFixed(dec).split(".");
    return (Number(v) < 0 ? "−" : "") + ent.replace(/\B(?=(\d{3})+(?!\d))/g, ".") + (fr ? "," + fr : "");
  };
  /** Un valor que cuenta de a a b con k de 0 a 1 (frena al llegar). */
  const contar = (a, b, k) => lerp(a, b, ease.out(clamp(k)));
  /** Una cifra grande con volumen (bigText) y su formato: o = { prefijo, sufijo, dec, fill, rot, profundidad }. Llega
      con un golpe si pasas o.k de 0 a 1. */
  function cifra(v, x, y, size, o = {}) {
    const txt = (o.prefijo || "") + (typeof v === "number" ? formato(v, o.dec || 0) : v) + (o.sufijo || "");
    const k = o.k === undefined ? 1 : clamp(o.k);
    if (k <= 0) return "";
    const s = k >= 1 ? 1 : 0.4 + 0.6 * ease.out(k) + 0.12 * Math.sin(Math.PI * k);
    return g(bigText(txt, 0, 0, size, o.fill || COL.amarillo, o.profundidad || size * 0.07, o.rot || 0), { transform: `translate(${f2(x)} ${f2(y)}) scale(${f2(s)})` });
  }
  /** Una onomatopeya («¡PUM!», «¡CLIC!», «¡ZAS!»): letras gordas inclinadas sobre un estallido de puntas. k de 0 a 1 la
      hace estallar (crece de golpe y se queda). o = { fill, fondo, rot (−8), puntas }. */
  function onomatopeya(txt, x, y, size, k = 1, o = {}) {
    if (k <= 0) return "";
    const e = k >= 1 ? 1 : ease.out(clamp(k * 1.6)) * (1 + 0.15 * Math.sin(Math.PI * clamp(k * 1.6))), w = ancho(txt, size) * 0.62 + size * 0.5, h = size * 1.05;
    const r = rng(txt.length * 7 + 1), q = [], n = o.puntas || 14;
    for (let i = 0; i < n * 2; i++) {
      const a = (i / (n * 2)) * Math.PI * 2, d = i % 2 ? 0.78 : 1.12 + 0.18 * r();
      q.push([Math.cos(a) * w * d, Math.sin(a) * h * d]);
    }
    let s = el("polygon", { points: pts(q.map(([a, b]) => [a + 12, b + 14])), fill: INK }) + poly(q, o.fondo || "#fff");
    s += bigText(txt, 0, size * 0.02, size, o.fill || COL.rojo, size * 0.08, 0);
    return g(s, { transform: `translate(${f2(x)} ${f2(y)}) rotate(${f2(o.rot === undefined ? -8 : o.rot)}) scale(${f2(e)})` });
  }
  /** Un globo de diálogo: el óvalo con su centro en (x, y), w x h, la cola hacia (cx, cy) (la boca de quien habla) y
      dentro un texto corto (una a tres palabras) o un dibujo (un SVG centrado en 0,0). tipo: "habla" | "piensa" (las
      burbujitas) | "grito" (con puntas). k de 0 a 1 lo hace salir. */
  function bocadillo(x, y, w, h, cx, cy, contenido = "", o = {}) {
    const k = o.k === undefined ? 1 : clamp(o.k);
    if (k <= 0) return "";
    const tipo = o.tipo || "habla", e = k >= 1 ? 1 : ease.out(k) * (1 + 0.1 * Math.sin(Math.PI * k)), fill = o.fill || "#fff";
    let s = "";
    const ang = Math.atan2(cy - y, cx - x), bx = Math.cos(ang), by = Math.sin(ang), px = -by, py = bx;
    const ex = x + bx * w * 0.38, ey = y + by * h * 0.38;
    if (tipo === "piensa") {
      for (let i = 0; i < 3; i++) { const u = 0.55 + i * 0.2, rr = h * (0.12 - i * 0.03); s += circ(lerp(x, cx, u), lerp(y, cy, u), rr, fill); }
    } else {
      const cola = [[ex + px * w * 0.08, ey + py * w * 0.08], [cx, cy], [ex - px * w * 0.08, ey - py * w * 0.08]];
      s += el("polygon", { points: pts(cola), fill, stroke: INK, "stroke-width": K.OW * 1.2, "stroke-linejoin": "round" });
    }
    if (tipo === "grito") {
      const q = [], n = 16;
      for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, d = i % 2 ? 0.86 : 1.1; q.push([x + Math.cos(a) * w * 0.5 * d, y + Math.sin(a) * h * 0.5 * d]); }
      s += poly(q, fill, { "stroke-width": K.OW * 1.2 });
    } else if (tipo === "piensa") {
      for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; s += circ(x + Math.cos(a) * w * 0.4, y + Math.sin(a) * h * 0.36, h * 0.24, fill, { "stroke-width": K.OW * 1.2 }); }
      s += el("ellipse", { cx: x, cy: y, rx: w * 0.44, ry: h * 0.4, fill });
    } else s += el("ellipse", { cx: x, cy: y, rx: w / 2, ry: h / 2, fill, stroke: INK, "stroke-width": K.OW * 1.2 });
    if (tipo !== "piensa" && tipo !== "grito") s += el("polygon", { points: pts([[ex + px * w * 0.08 - bx * 6, ey + py * w * 0.08 - by * 6], [ex - px * w * 0.08 - bx * 6, ey - py * w * 0.08 - by * 6], [x, y]]), fill });
    if (typeof contenido === "string" && !contenido.startsWith("<")) {
      const size = o.tam || Math.min(h * 0.36, (w * 0.8) / Math.max(1, contenido.length * 0.6));
      s += el("text", { x, y: y + size * 0.04, "font-family": LETRA, "font-weight": 900, "font-size": size, "text-anchor": "middle", "dominant-baseline": "central", fill: o.color || INK }, contenido);
    } else s += g(contenido, { transform: `translate(${f2(x)} ${f2(y)})` });
    return g(s, { transform: `translate(${f2(cx)} ${f2(cy)}) scale(${f2(e)}) translate(${f2(-cx)} ${f2(-cy)})` });
  }
  /** Un cartelito de papel con el texto centrado en (x, y): borde de tinta, sombra dura y un poco torcido. o = { tam (56),
      fill (papel), color, rot (−3), k }. */
  function etiqueta(txt, x, y, o = {}) {
    const k = o.k === undefined ? 1 : clamp(o.k);
    if (k <= 0) return "";
    const tam = o.tam || 56, w = ancho(txt, tam) + tam * 0.9, h = tam * 1.5, e = k >= 1 ? 1 : ease.out(k);
    let s = el("rect", { x: -w / 2 + 10, y: -h / 2 + 12, width: w, height: h, rx: 10, fill: INK });
    s += el("rect", { x: -w / 2, y: -h / 2, width: w, height: h, rx: 10, fill: o.fill || COL.papel, stroke: INK, "stroke-width": K.OW });
    s += el("text", { x: 0, y: tam * 0.05, "font-family": LETRA, "font-weight": 900, "font-size": tam, "text-anchor": "middle", "dominant-baseline": "central", fill: o.color || INK }, txt);
    return g(s, { transform: `translate(${f2(x)} ${f2(y)}) rotate(${f2(o.rot === undefined ? -3 : o.rot)}) scale(${f2(e)})` });
  }
  /** Un signo gordo encima de alguien: "!" (se da cuenta), "?" (no entiende) o "!?" ; en (x, y), tamaño size, k lo hace saltar. */
  function signo(txt, x, y, size = 150, k = 1, fill = COL.amarillo) {
    if (k <= 0) return "";
    const e = k >= 1 ? 1 : ease.out(k) * (1 + 0.25 * Math.sin(Math.PI * k));
    return g(bigText(txt, 0, 0, size, fill, size * 0.06, txt.includes("?") ? 8 : -6), { transform: `translate(${f2(x)} ${f2(y - 30 * (1 - e))}) scale(${f2(e)})` });
  }

  Object.assign(K, { bigText, formato, contar, cifra, onomatopeya, bocadillo, etiqueta, signo, ancho });
})();
