#!/usr/bin/env node
// muestras.mjs: la hoja de piezas del look tipografia (estilos/tipografia/muestras.jpg).
//
//   node estilos/tipografia/muestras.mjs                                       la hoja entera
//   node estilos/tipografia/muestras.mjs --solo persona [--t 0.5] [--salida dir]   una pieza en grande
//
// Cada pieza es un plano de muestras/piezas.js (un segundo cada uno), dibujado con el motor de motor/ en un Chrome sin
// ventana, como los planos de un proyecto. Si añades una pieza al kit, añádele su muestra en piezas.js.
import http from "node:http";
import { createRequire } from "node:module";
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = fileURLToPath(new URL(".", import.meta.url));
const RAIZ = join(AQUI, "..", "..");
const { chromium } = createRequire(join(RAIZ, "estilos", "kit", "package.json"))("playwright");
const { createCanvas, loadImage, GlobalFonts } = createRequire(join(RAIZ, "package.json"))("@napi-rs/canvas");
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const solo = opt("--solo"), tSolo = Number(opt("--t", 0.5)), salida = opt("--salida", AQUI);

const TIPOS = { ".html": "text/html", ".js": "text/javascript", ".woff2": "font/woff2", ".ttf": "font/ttf", ".json": "application/json" };
const servidor = http.createServer((req, res) => {
  const ruta = normalize(decodeURIComponent(req.url.split("?")[0]));
  if (ruta === "/escena/voz.js") { res.writeHead(200, { "content-type": "text/javascript" }); res.end("export const v = null;\n"); return; }
  if (ruta === "/motor/src/shots.js") { res.writeHead(200, { "content-type": "text/javascript" }); res.end("export * from '/muestras/piezas.js';\n"); return; }
  const archivo = join(AQUI, ruta);
  if (!archivo.startsWith(AQUI) || !existsSync(archivo)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": TIPOS[extname(archivo)] || "application/octet-stream" });
  res.end(readFileSync(archivo));
}).listen(0);
await new Promise((ok) => servidor.once("listening", ok));

const nav = await chromium.launch();
const p = await nav.newPage({ viewport: { width: 1080, height: 1920 } });
const errores = [];
p.on("pageerror", (e) => errores.push(e.message));
p.on("console", (m) => { if (m.type() === "error") errores.push(m.text()); });
await p.goto(`http://localhost:${servidor.address().port}/motor/index.html?render=1`);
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
  const f = join(salida, `pieza-${solo.replace(/[^a-z0-9]+/gi, "-")}.jpg`);
  writeFileSync(f, await foto(i, tSolo));
  console.log(f);
} else {
  GlobalFonts.registerFromPath(join(AQUI, "motor", "fonts", "inter-tight-latin-800-normal.woff2"), "Hoja");
  GlobalFonts.registerFromPath(join(AQUI, "motor", "fonts", "inter-500-normal.woff2"), "HojaNota");
  const cols = 8, tw = 216, th = 384, pie = 46, filas = Math.ceil(piezas.length / cols);
  const W = cols * tw + (cols + 1) * 8, H = 70 + filas * (th + pie + 8) + 8;
  const c = createCanvas(W, H), g = c.getContext("2d");
  g.fillStyle = "#F2F0EA"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#111111"; g.font = "800 30px Hoja"; g.fillText("Tipografía: las piezas del kit (cada una se lleva a cualquier tema)", 12, 46);
  for (let i = 0; i < piezas.length; i++) {
    const img = await loadImage(await foto(i, 0.5));
    const x = 8 + (i % cols) * (tw + 8), y = 70 + Math.floor(i / cols) * (th + pie + 8);
    g.drawImage(img, x, y, tw, th);
    g.fillStyle = "#111111"; g.font = "800 17px Hoja"; g.fillText(piezas[i].nombre, x + 2, y + th + 19);
    g.fillStyle = "#77736B"; g.font = "500 12px HojaNota"; g.fillText(piezas[i].texto.slice(0, 40), x + 2, y + th + 38);
    process.stdout.write(`\r${i + 1}/${piezas.length}`);
  }
  const f = join(AQUI, "muestras.jpg");
  writeFileSync(f, c.toBuffer("image/jpeg", 88));
  console.log(`\n${f}`);
}
await nav.close(); servidor.close();
