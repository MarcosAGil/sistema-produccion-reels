#!/usr/bin/env node
// muestras.mjs: la hoja de piezas del look synthwave (estilos/synthwave/muestras.jpg).
//
//   node estilos/synthwave/muestras.mjs                                  la hoja entera
//   node estilos/synthwave/muestras.mjs --solo bola  [--t 0.5] [--salida dir]   una pieza en grande
//
// Cada pieza es un plano de muestras/piezas.js (un segundo cada uno), dibujado con el motor de motor/ en un Chrome sin
// ventana, como los planos de un proyecto (canvas 2D en Chrome, con el acabado de cinta que pone main.js). Si añades una pieza al motor, añádele su muestra en piezas.js.
import http from "node:http";
import { createRequire } from "node:module";
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = fileURLToPath(new URL(".", import.meta.url));
const RAIZ = join(AQUI, "..", "..");
const { chromium } = createRequire(join(RAIZ, "estilos", "kit", "package.json"))("playwright");
const { createCanvas, loadImage, GlobalFonts } = createRequire(join(RAIZ, "package.json"))("@napi-rs/canvas");
const MODULOS = join(RAIZ, "estilos", "kit", "node_modules");
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const solo = opt("--solo"), tSolo = Number(opt("--t", 0.5)), salida = opt("--salida", AQUI);

const TIPOS = { ".html": "text/html", ".js": "text/javascript", ".woff2": "font/woff2", ".ttf": "font/ttf", ".svg": "image/svg+xml", ".json": "application/json" };
const servidor = http.createServer((req, res) => {
  let ruta = normalize(decodeURIComponent(req.url.split("?")[0]));
  if (ruta === "/escena/voz.js") { res.writeHead(200, { "content-type": "text/javascript" }); res.end("export const v = null;\n"); return; }   // sin voz
  if (ruta === "/motor/src/shots.js") { res.writeHead(200, { "content-type": "text/javascript" }); res.end("export * from '/muestras/piezas.js';\n"); return; }
  const m = ruta.match(/^\/motor\/node_modules\/(.*)$/);
  const archivo = m ? join(MODULOS, m[1]) : join(AQUI, ruta);
  if (!existsSync(archivo)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": TIPOS[extname(archivo)] || "application/octet-stream" });
  res.end(readFileSync(archivo));
}).listen(0);
await new Promise((ok) => servidor.once("listening", ok));

const nav = await chromium.launch();
const p = await nav.newPage({ viewport: { width: 1080, height: 1920 } });
const errores = [];
p.on("pageerror", (e) => errores.push(e.message));
p.on("console", (m) => { if (m.type() === "error") errores.push(m.text()); });
await p.goto(`http://localhost:${servidor.address().port}/motor/index.html?render=1&sinsubs=1`);
await p.waitForFunction(() => window.renderAt && window.SHOTS, null, { timeout: 60000 });
await p.evaluate(() => window.ready);
if (errores.length) { console.error(errores.join("\n")); process.exit(1); }
const piezas = await p.evaluate(() => window.SHOTS.map((s) => ({ nombre: s.nombre, texto: s.texto || "", start: s.start })));
const foto = async (i, t) => {
  await p.evaluate((t) => window.renderAt(t), piezas[i].start + t);
  if (errores.length) { console.error(`${piezas[i].nombre}: ${errores.join("\n")}`); process.exit(1); }
  return p.screenshot({ clip: { x: 0, y: 0, width: 1080, height: 1920 }, type: "jpeg", quality: 92 });
};

if (solo) {
  const i = piezas.findIndex((x) => x.nombre === solo);
  if (i < 0) { console.error(`No hay ninguna pieza «${solo}». Hay: ${piezas.map((x) => x.nombre).join(", ")}`); process.exit(1); }
  mkdirSync(salida, { recursive: true });
  const f = join(salida, `pieza-${solo}.jpg`);
  writeFileSync(f, await foto(i, tSolo));
  console.log(f);
} else {
  const fuente = join(RAIZ, "estilos", "kit", "fonts");
  GlobalFonts.registerFromPath(join(fuente, "inter-700-normal.woff2"), "Hoja");
  const cols = 6, tw = 240, th = 427, cab = 34, pie = 46, filas = Math.ceil(piezas.length / cols);
  const W = cols * tw + (cols + 1) * 8, H = 70 + filas * (th + pie) + (filas + 1) * 8;
  const c = createCanvas(W, H), g = c.getContext("2d");
  g.fillStyle = "#0d0420"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#f4f4ff"; g.font = "700 30px Hoja, sans-serif"; g.fillText("Synthwave: las piezas del kit (cada una se lleva a cualquier tema)", 12, 46);
  for (let i = 0; i < piezas.length; i++) {
    const img = await loadImage(await foto(i, 0.5));
    const x = 8 + (i % cols) * (tw + 8), y = 70 + Math.floor(i / cols) * (th + pie + 8);
    g.drawImage(img, x, y, tw, th);
    g.fillStyle = "#ff8fe4"; g.font = "700 17px Hoja, sans-serif"; g.fillText(piezas[i].nombre, x + 2, y + th + 19);
    g.fillStyle = "#b8a8d8"; g.font = "700 13px Hoja, sans-serif"; g.fillText(piezas[i].texto.slice(0, 36), x + 2, y + th + 38);
    process.stdout.write(`\r${i + 1}/${piezas.length}`);
  }
  const f = join(AQUI, "muestras.jpg");
  writeFileSync(f, c.toBuffer("image/jpeg", 88));
  console.log(`\n${f}`);
}
await nav.close(); servidor.close();
