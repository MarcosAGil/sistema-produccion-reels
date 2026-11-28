#!/usr/bin/env node
// referencia.mjs: mide el estilo de una referencia (una imagen, una carpeta de imágenes, un vídeo o una página web)
// antes de dibujar nada. Es el paso 2 de estilos/NUEVO-LOOK.md. Adaptado de tools/measure/refs.mjs del plugin animate (MIT, aviso en
// LICENCIA-animate.txt); las medidas están en lib.mjs.
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { basename, extname, join, relative, resolve } from "node:path";
import { createCanvas, loadImage } from "@napi-rs/canvas";
import { RAIZ, argumentos, ayuda, fallo } from "../../../motor/lib/comun.mjs";
import { IMAGENES, VIDEOS, aLienzo, aspecto, cubos, leerImagen, lineasPaleta, medir, paleta, recorte, trozo } from "./lib.mjs";

ayuda(`
node estilos/kit/medir/referencia.mjs <imagen | carpeta | vídeo | url> [--salida carpeta] [--fotogramas 12] [--top 8] [--sin-recorte]

Mide una referencia de estilo y deja sus números en <salida>/medidas.json (y los dice aquí):
  tamaño y aspecto       el de la imagen y el más cercano de los de siempre (9:16, 16:9...)
  recorte                quita los bordes lisos (las franjas de una captura) y guarda el recorte en <salida>/recortes/
  paleta                 los colores más frecuentes, con su % y su hex (el primero suele ser el fondo)
  acentos                los colores vivos aunque ocupen poco (un neón, una tinta de color), por familias de tono
  luz                    el brillo medio (0 a 255) y el contraste
  vacío                  qué parte del encuadre no tiene dibujo, y dónde está lo que sí (la caja del contenido, en %)
  línea                  el grosor de trazo más repetido, en px de la referencia y a 1080 de ancho (si es de líneas)
  grano                  cuánto ruido hay en las zonas lisas (limpio, grano fino o marcado)
Al final, el resumen de todas juntas y qué valor va a qué sitio del look (mira estilos/NUEVO-LOOK.md).

Si es un vídeo, saca antes --fotogramas fotogramas repartidos (12 si no dices nada) a <salida>/fotogramas/ y hace una
hoja de contacto (<salida>/hoja.jpg). Para los cortes y el movimiento del vídeo: movimiento.mjs.

Si es una página (https://..., file://...), la abre en un Chrome sin ventana a 1080 × 1920 (vertical, como el vídeo),
guarda la pantalla y la página entera (<salida>/web/) y lee de su código los colores y grosores de verdad de sus SVG
y de su CSS (trazos, rellenos, fondos, letras): esos números valen más que la captura, porque en una captura las
líneas finas salen más claras. Necesita red y Playwright (bash estilos/kit/preparar.sh).

--salida: dónde se guarda todo (si no, proyectos/referencia-<nombre>/). Lleva píxeles de la referencia: no va nunca
dentro de estilos/ ni se reparte con el look.
`);

const { sueltos, op } = argumentos();
const esWeb = /^(https?|file):\/\//i.test(sueltos[0] || "");
const fuente = sueltos[0] && (esWeb ? sueltos[0] : resolve(sueltos[0]));
if (!fuente || (!esWeb && !existsSync(fuente))) fallo("Falta la referencia: una imagen, una carpeta de imágenes, un vídeo o una url. Mira --ayuda.");
const nombre = (esWeb ? new URL(fuente).hostname || basename(new URL(fuente).pathname, ".html") || "web" : basename(fuente, extname(fuente))).replace(/[^a-z0-9áéíóúñü_-]+/gi, "-").toLowerCase();
const salida = resolve(op.salida ? String(op.salida) : join(RAIZ, "proyectos", `referencia-${nombre}`));
if (relative(join(RAIZ, "estilos"), salida).split(/[\\/]/)[0] !== "..") fallo("La salida lleva píxeles de la referencia: no puede ir dentro de estilos/. Usa --salida fuera.");
const top = Number(op.top || 8), N = Math.max(1, Math.min(60, Number(op.fotogramas || 12)));
mkdirSync(join(salida, "recortes"), { recursive: true });

// 1. La lista de imágenes (de un vídeo, primero se sacan sus fotogramas)
let tipo, archivos = [], video = null, web = null;
if (esWeb) {
  tipo = "web";
  const dir = join(salida, "web");
  mkdirSync(dir, { recursive: true });
  let chromium;
  try { ({ chromium } = createRequire(join(RAIZ, "estilos", "kit", "package.json"))("playwright")); }
  catch { fallo("Para medir una página hace falta Playwright: bash estilos/kit/preparar.sh"); }
  const nav = await chromium.launch(), pag = await nav.newPage({ viewport: { width: 1080, height: 1920 } });
  try { await pag.goto(fuente, { waitUntil: "networkidle", timeout: 60000 }); } catch (e) { await nav.close(); fallo(`No se abre ${fuente}: ${e.message.split("\n")[0]}`); }
  await pag.waitForTimeout(800);
  await pag.screenshot({ path: join(dir, "pantalla.png") });
  await pag.screenshot({ path: join(dir, "entera.png"), fullPage: true });
  // los colores y grosores de verdad: de cada elemento visible, su trazo, relleno, fondo, color de letra y letra
  web = await pag.evaluate(() => {
    const cuenta = {}, suma = (k, v) => { if (!v || v === "none" || /rgba\(0, 0, 0, 0\)|transparent/.test(v)) return; (cuenta[k] = cuenta[k] || {})[v] = (cuenta[k][v] || 0) + 1; };
    for (const e of document.querySelectorAll("body *")) {
      const r = e.getBoundingClientRect(); if (!r.width && !r.height) continue;
      const s = getComputedStyle(e); if (s.display === "none" || s.visibility === "hidden" || s.opacity === "0") continue;
      if (e instanceof SVGElement) { suma("trazo_svg", s.stroke); if (s.stroke !== "none") suma("grosor_svg", s.strokeWidth); suma("relleno_svg", s.fill); suma("extremo_svg", s.strokeLinecap); }
      else { suma("fondo_css", s.backgroundColor); if (parseFloat(s.borderTopWidth)) { suma("borde_css", s.borderTopColor); suma("grosor_borde_css", s.borderTopWidth); } suma("radio_css", s.borderTopLeftRadius !== "0px" ? s.borderTopLeftRadius : null); }
      if ([...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) { suma("color_letra", s.color); suma("letra", s.fontFamily.split(",")[0].replace(/["']/g, "").trim() + " " + s.fontWeight); suma("tam_letra", s.fontSize); }
    }
    suma("fondo_pagina", getComputedStyle(document.body).backgroundColor);
    const out = {};
    for (const [k, m] of Object.entries(cuenta)) out[k] = Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([v, n]) => ({ valor: v, veces: n }));
    return out;
  });
  await nav.close();
  archivos = [join(dir, "pantalla.png")];
} else if (statSync(fuente).isDirectory()) {
  tipo = "carpeta";
  archivos = readdirSync(fuente).filter((f) => IMAGENES.test(f) && !/\.recorte\.png$/.test(f)).sort().map((f) => join(fuente, f));
  if (!archivos.length) fallo(`No hay imágenes (png, jpg, webp) en ${fuente}.`);
} else if (VIDEOS.test(fuente)) {
  tipo = "video";
  const info = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,r_frame_rate:format=duration", "-of", "json", fuente]).toString());
  const s = info.streams[0], [a, b] = String(s.r_frame_rate).split("/").map(Number), dur = Number(info.format.duration);
  video = { ancho: s.width, alto: s.height, fps: +(a / (b || 1)).toFixed(2), duracion: +dur.toFixed(2) };
  const dir = join(salida, "fotogramas");
  mkdirSync(dir, { recursive: true });
  for (let i = 0; i < N; i++) {
    const t = (dur * (i + 0.5)) / N, f = join(dir, `f${String(i + 1).padStart(2, "0")}-${t.toFixed(2)}s.png`);
    execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-ss", t.toFixed(3), "-i", fuente, "-frames:v", "1", f]);
    if (existsSync(f)) archivos.push(f);
  }
  if (!archivos.length) fallo("ffmpeg no ha sacado ningún fotograma del vídeo.");
} else if (IMAGENES.test(fuente)) {
  tipo = "imagen"; archivos = [fuente];
} else fallo(`No sé medir ${basename(fuente)}: tiene que ser png, jpg, webp, un vídeo (mp4, mov, webm...) o una carpeta.`);

// 2. La hoja de contacto (en un vídeo, o en una carpeta de varias)
async function hojaContacto(lista, ruta) {
  const cols = Math.min(6, lista.length), ims = [];
  for (const f of lista) ims.push(await loadImage(readFileSync(f)));
  const w = 200, h = Math.round(w * Math.max(...ims.map((i) => i.height / i.width))), pie = 22, sep = 6;
  const filas = Math.ceil(lista.length / cols), c = createCanvas(sep + cols * (w + sep), sep + filas * (h + pie + sep)), g = c.getContext("2d");
  g.fillStyle = "#1b1d22"; g.fillRect(0, 0, c.width, c.height);
  ims.forEach((im, i) => {
    const x = sep + (i % cols) * (w + sep), y = sep + Math.floor(i / cols) * (h + pie + sep), hh = Math.round(w * im.height / im.width);
    g.drawImage(im, x, y + (h - hh) / 2, w, hh);
    g.fillStyle = "#d8d8d8"; g.font = "600 14px sans-serif"; g.textBaseline = "top";
    g.fillText(basename(lista[i]).slice(0, 26), x + 2, y + h + 4);
  });
  writeFileSync(ruta, c.toBuffer("image/jpeg", 88));
  return ruta;
}
const hoja = archivos.length > 1 ? await hojaContacto(archivos, join(salida, "hoja.jpg")) : null;

// 3. Cada imagen, medida
const L = [], imagenes = [], todos = new Map();
const di = (s = "") => L.push(s);
if (web) {
  di(`Página ${fuente}: lo que dice su código (vale más que la captura):`);
  const NOMBRES = { fondo_pagina: "fondo de la página", fondo_css: "fondos (CSS)", trazo_svg: "trazos (SVG)", grosor_svg: "grosores de trazo (SVG)", extremo_svg: "extremos de trazo (SVG)", relleno_svg: "rellenos (SVG)", borde_css: "bordes (CSS)", grosor_borde_css: "grosores de borde (CSS)", radio_css: "esquinas (CSS)", color_letra: "color de letra", letra: "letra y peso", tam_letra: "tamaños de letra" };
  for (const [k, n] of Object.entries(NOMBRES)) if (web[k]) di(`  ${n.padEnd(24)} ${web[k].map((x) => `${x.valor} (×${x.veces})`).join(" · ")}`);
  di("  Los grosores y tamaños son en px de la página a 1080 de ancho; un dibujo que en el vídeo sale más grande o más pequeño los escala igual.");
}
di(`Referencia: ${fuente} (${tipo}${video ? `, ${video.ancho}×${video.alto}, ${video.fps} fps, ${video.duracion} s, ${archivos.length} fotogramas` : archivos.length > 1 ? `, ${archivos.length} imágenes` : ""})`);
// En un vídeo, las franjas de verdad (un vídeo apaisado metido en uno vertical) están en todos los fotogramas: se
// recorta solo lo que es liso en todos (la unión de las cajas). Si no, un fondo oscuro arriba se tomaría por franja.
let cajaVideo = null;
if (tipo === "video" && !op["sin-recorte"]) {
  for (const f of archivos) {
    const [x, y, w, h] = recorte(await leerImagen(f));
    cajaVideo = cajaVideo ? [Math.min(cajaVideo[0], x), Math.min(cajaVideo[1], y), Math.max(cajaVideo[0] + cajaVideo[2], x + w), Math.max(cajaVideo[1] + cajaVideo[3], y + h)] : [x, y, x + w, y + h];
  }
  cajaVideo = [cajaVideo[0], cajaVideo[1], cajaVideo[2] - cajaVideo[0], cajaVideo[3] - cajaVideo[1]];
}
for (const f of archivos) {
  const img0 = await leerImagen(f);
  const caja = op["sin-recorte"] ? [0, 0, img0.ancho, img0.alto] : cajaVideo || recorte(img0);
  const img = trozo(img0, caja), recortada = caja[2] !== img0.ancho || caja[3] !== img0.alto;
  let rec = null;
  if (recortada) { rec = join(salida, "recortes", basename(f, extname(f)) + ".recorte.png"); writeFileSync(rec, aLienzo(img).toBuffer("image/png")); }
  const m = medir(img, { top }), asp = aspecto(img.ancho, img.alto);
  cubos(img, todos, 2);
  const k = 1 / img0.escala, r = (x) => Math.round(x * k);
  const e = {
    archivo: relative(process.cwd(), f), ancho: img0.original[0], alto: img0.original[1],
    recorte: { x: r(caja[0]), y: r(caja[1]), ancho: r(caja[2]), alto: r(caja[3]), archivo: rec && relative(process.cwd(), rec) },
    aspecto: asp, ...m,
  };
  if (img0.escala < 1 && e.linea.px) { e.linea.px = +(e.linea.px * k).toFixed(1); e.linea.nota = `medida a ${img0.ancho}×${img0.alto} (reducida) y pasada al tamaño original`; }
  imagenes.push(e);
  di(); di(`${basename(f)}: ${e.ancho}×${e.alto}${recortada ? `; sin bordes lisos ${e.recorte.ancho}×${e.recorte.alto} desde ${e.recorte.x},${e.recorte.y}` : ""}; aspecto ${asp.valor} (${asp.exacto ? "" : "cerca de "}${asp.cercano}, ${asp.vertical ? "vertical" : "apaisado"})`);
  di("  paleta (cubos de 16 niveles; cada color es la media de su cubo):"); L.push(...lineasPaleta(m.paleta));
  di(`  acentos: ${m.acentos.pct} % de la imagen es color vivo${m.acentos.familias.length ? "" : " (ninguna familia con peso)"}`);
  for (const a of m.acentos.familias) di(`    ${a.nombre.padEnd(16)} ${String(a.pct_de_lo_vivo).padStart(3)} % de lo vivo (${a.pct} % de la imagen)  puro ${a.puro}  núcleo ${a.nucleo}  halo ${a.halo}`);
  di(`  luz: brillo medio ${m.luz.media} de 255 (${m.luz.pct} %), contraste ${m.luz.contraste}`);
  const c = m.caja_contenido_pct;
  di(`  vacío: ${m.vacio_pct} % del encuadre sin dibujo; ${m.fondo_pct} % del color de fondo (${m.paleta[0].hex})${c ? `; el contenido va de x ${c.x0} a ${c.x1} % y de y ${c.y0} a ${c.y1} %` : ""}`);
  di(m.linea.px ? `  línea: ${m.linea.px} px en la referencia (la mitad de los trazos, de ${m.linea.p25} a ${m.linea.p75}); a 1080 de ancho, ${m.linea.px_1080} px; tinta ${m.linea.tinta_pct} %` : `  línea: no se mide (${m.linea.motivo}; tinta ${m.linea.tinta_pct} %)`);
  di(m.grano ? `  grano: ${m.grano.valor} (${m.grano.lectura})` : "  grano: no se mide (casi no hay zonas lisas)");
}

// 4. El resumen y adónde va cada cosa en el look
const med = (a) => { const b = a.filter((x) => x != null).sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : null; };
const palTodas = paleta(null, top, todos);
const vivos = new Map();
// de cada familia, el puro más saturado de todas las imágenes (los resplandores salen más claros y menos saturados)
const viveza = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), mx = Math.max(...c), mn = Math.min(...c); return mx ? (mx - mn) : 0; };
for (const e of imagenes) for (const a of e.acentos.familias) { const v = vivos.get(a.nombre) || { nombre: a.nombre, pct: 0, puro: a.puro, n: 0 }; v.pct += a.pct; v.n++; if (viveza(a.puro) > viveza(v.puro)) v.puro = a.puro; vivos.set(a.nombre, v); }
const acentosTodas = [...vivos.values()].map((v) => ({ nombre: v.nombre, pct: +(v.pct / imagenes.length).toFixed(2), puro: v.puro, en: v.n })).sort((a, b) => b.pct - a.pct);
const fondo = palTodas[0];
const tinta = palTodas.slice(1).map((p) => ({ p, c: Math.abs(luma(p.rgb) - luma(fondo.rgb)) })).sort((a, b) => b.c - a.c)[0]?.p || null;
const resumen = {
  paleta: palTodas, acentos: acentosTodas,
  luz_media: med(imagenes.map((e) => e.luz.media)), contraste: med(imagenes.map((e) => e.luz.contraste)),
  vacio_pct: med(imagenes.map((e) => e.vacio_pct)), linea_px_1080: med(imagenes.map((e) => e.linea.px_1080)), grano: med(imagenes.map((e) => e.grano && e.grano.valor)),
  propuesta: { fondo: fondo.hex, tinta: tinta && tinta.hex, acento: acentosTodas[0] ? acentosTodas[0].puro : null },
};
function luma(rgb) { return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]; }
if (imagenes.length > 1) {
  di(); di(`Todas juntas (${imagenes.length}):`); di("  paleta:"); L.push(...lineasPaleta(palTodas));
  di(`  acentos: ${acentosTodas.map((a) => `${a.nombre} ${a.puro} (${a.pct} %, en ${a.en} de ${imagenes.length})`).join("; ") || "ninguno"}`);
  di(`  medianas: brillo ${resumen.luz_media}, contraste ${resumen.contraste}, vacío ${resumen.vacio_pct} %, línea a 1080 ${resumen.linea_px_1080 ?? "sin medir"} px, grano ${resumen.grano ?? "sin medir"}`);
}
di(); di("Al look (estilos/NUEVO-LOOK.md, la tabla «medida → dónde va»):");
di(`  fondo   ${resumen.propuesta.fondo}   → kit.js LOOK.fondo`);
if (resumen.propuesta.tinta) di(`  tinta   ${resumen.propuesta.tinta}   → kit.js LOOK.tinta (el color más frecuente que más contrasta con el fondo)`);
if (resumen.propuesta.acento) di(`  acento  ${resumen.propuesta.acento}   → kit.js LOOK.acento (el puro de la familia viva con más peso)`);
if (resumen.linea_px_1080) di(`  línea   ${resumen.linea_px_1080} px a 1080 → kit.js LOOK.linea (escálalo al tamaño que tendrá el dibujo en el vídeo)`);
if (resumen.grano != null) di(`  grano   ${resumen.grano} → kit.js LOOK.grano (0 si es limpio)`);
di(`  vacío   ${resumen.vacio_pct} % → GUIA.md (composición) y estandar.json objetivos`);
di("  Las líneas finas salen más claras y gruesas en una captura: si la referencia es un SVG o una web, manda su código.");
if (hoja) { di(); di(`Hoja de contacto: ${hoja}`); }
writeFileSync(join(salida, "medidas.json"), JSON.stringify({ fuente, tipo, video, web, cuando: new Date().toISOString(), imagenes, resumen, hoja }, null, 2) + "\n");
di(`Medidas: ${join(salida, "medidas.json")}`);
console.log(L.join("\n"));
