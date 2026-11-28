#!/usr/bin/env node
// muestras.mjs: la hoja de piezas del look pixel (estilos/pixel/muestras.jpg).
//
//   node estilos/pixel/muestras.mjs                         la hoja entera
//   node estilos/pixel/muestras.mjs --solo personas [--t 1]  una pieza en grande (pieza-<nombre>.png al lado)
//
// El kit es JavaScript puro (el raster de pixelfx no necesita navegador): cada muestra de muestras/piezas.js se dibuja
// aquí mismo en un frame de 180 x 320, se compone (color + luz) y se amplía sin suavizado. Si añades una pieza al kit,
// añádele su muestra en muestras/piezas.js.
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = fileURLToPath(new URL(".", import.meta.url));
const { createCanvas, ImageData } = createRequire(join(AQUI, "..", "..", "package.json"))("@napi-rs/canvas");
const core = await import("./motor/src/pixelfx/core/index.js");
const K = await import("./motor/src/kit/index.js");
const { PIEZAS } = await import("./muestras/piezas.js");
const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };

const frame = core.createFrame(K.W, K.H), p = core.painterFor(frame);
function pinta(pz, t) {
  core.clearFrame(frame); K.camara(p, 0, 0);
  pz.dibuja(p, t); K.fija(p);
  const img = new ImageData(K.W, K.H); core.composite(frame, img.data, K.TINTA);
  const c = createCanvas(K.W, K.H); c.getContext("2d").putImageData(img, 0, 0);
  return c;
}

const solo = opt("--solo");
if (solo) {
  const pz = PIEZAS.find((x) => x.nombre === solo || x.nombre.startsWith(solo));
  if (!pz) { console.error(`No hay ninguna pieza «${solo}». Hay: ${PIEZAS.map((x) => x.nombre).join(", ")}`); process.exit(1); }
  const c = pinta(pz, Number(opt("--t", pz.t ?? 1))), big = createCanvas(K.W * 4, K.H * 4), g = big.getContext("2d");
  g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, K.W * 4, K.H * 4);
  const f = join(AQUI, `pieza-${pz.nombre.replace(/[^a-z0-9]+/gi, "-")}.png`);
  writeFileSync(f, big.toBuffer("image/png")); console.log(f);
} else {
  const E = 2, cols = 6, filas = Math.ceil(PIEZAS.length / cols), M = 12;
  const hoja = createCanvas(cols * (K.W * E + M) + M, filas * (K.H * E + M) + M + 70), g = hoja.getContext("2d");
  g.fillStyle = "#07060d"; g.fillRect(0, 0, hoja.width, hoja.height);
  g.imageSmoothingEnabled = false;
  // el título, en la letra del look
  const tit = pinta({ dibuja: (q) => { K.fija(q); K.rotulo(q, "PIXEL", 40, 4, { escala: 2, rampa: "rosa", alinea: "izq" }); K.linea(q, "todo lo que sabe dibujar el kit", 92, 8, { color: "#e4dcf0" }); } }, 0);
  g.drawImage(tit, 0, 0, K.W, 26, 0, 0, K.W * 3, 78);
  PIEZAS.forEach((pz, i) => {
    const c = pinta(pz, pz.t ?? 1), x = M + (i % cols) * (K.W * E + M), y = 70 + M + Math.floor(i / cols) * (K.H * E + M);
    g.drawImage(c, x, y, K.W * E, K.H * E);
  });
  const f = join(AQUI, "muestras.jpg");
  writeFileSync(f, hoja.toBuffer("image/jpeg", 88)); console.log(f);
}
