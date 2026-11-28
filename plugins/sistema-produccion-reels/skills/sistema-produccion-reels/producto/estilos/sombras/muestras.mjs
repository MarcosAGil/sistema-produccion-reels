#!/usr/bin/env node
// muestras.mjs: la hoja de piezas del look sombras (estilos/sombras/muestras.jpg).
//
//   node estilos/sombras/muestras.mjs                                       la hoja entera
//   node estilos/sombras/muestras.mjs --solo persona [--salida dir]        una pieza en grande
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
const solo = opt("--solo"), salida = opt("--salida", AQUI);

const TIPOS = { ".html": "text/html", ".js": "text/javascript", ".woff2": "font/woff2", ".ttf": "font/ttf", ".json": "application/json" };
const servidor = http.createServer((req, res) => {
  const ruta = normalize(decodeURIComponent(req.url.split("?")[0]));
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
await p.goto(`http://localhost:${servidor.address().port}/motor/index.html?render`);
await p.waitForFunction(() => window.renderAt && window.SHOTS, null, { timeout: 60000 }).catch(() => {});
if (errores.length) { console.error(errores.join("\n")); process.exit(1); }
await p.evaluate(() => window.ready);
const piezas = await p.evaluate(() => window.SHOTS.map((s) => ({ nombre: s.nombre, texto: s.texto || "", start: s.start })));
const foto = async (i) => {
  await p.evaluate((t) => window.renderAt(t), piezas[i].start + 0.5);
  if (errores.length) { console.error(`${piezas[i].nombre}: ${errores.join("\n")}`); process.exit(1); }
  // se lee el lienzo directamente (una captura de pantalla puede llegar antes de que se pinte un fotograma pesado)
  const url = await p.evaluate(() => document.getElementById("c").toDataURL("image/jpeg", 0.92));
  return Buffer.from(url.split(",")[1], "base64");
};

if (solo) {
  const i = piezas.findIndex((x) => x.nombre === solo);
  if (i < 0) { console.error(`No hay ninguna pieza «${solo}». Hay: ${piezas.map((x) => x.nombre).join(", ")}`); process.exit(1); }
  mkdirSync(salida, { recursive: true });
  const f = join(salida, `pieza-${solo}.jpg`);
  writeFileSync(f, await foto(i));
  console.log(f);
} else {
  GlobalFonts.registerFromPath(join(RAIZ, "estilos", "kit", "fonts", "inter-700-normal.woff2"), "Hoja");
  const cols = 5, tw = 270, th = 480, pie = 52, filas = Math.ceil(piezas.length / cols);
  const W = cols * tw + (cols + 1) * 10, H = 76 + filas * (th + pie + 10) + 10;
  const c = createCanvas(W, H), g = c.getContext("2d");
  g.fillStyle = "#2b0e05"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#f5ae55"; g.font = "700 32px Hoja, sans-serif"; g.fillText("Sombras: las piezas del kit", 14, 50);
  for (let i = 0; i < piezas.length; i++) {
    const img = await loadImage(await foto(i));
    const x = 10 + (i % cols) * (tw + 10), y = 76 + Math.floor(i / cols) * (th + pie + 10);
    g.drawImage(img, x, y, tw, th);
    g.strokeStyle = "#f5ae55"; g.lineWidth = 2; g.strokeRect(x, y, tw, th);
    g.fillStyle = "#f5ae55"; g.font = "700 19px Hoja, sans-serif"; g.fillText(piezas[i].nombre, x + 2, y + th + 21);
    g.fillStyle = "#d9a44a"; g.font = "700 13px Hoja, sans-serif"; g.fillText(piezas[i].texto.slice(0, 42), x + 2, y + th + 41);
    process.stdout.write(`\r${i + 1}/${piezas.length}`);
  }
  const f = join(AQUI, "muestras.jpg");
  writeFileSync(f, c.toBuffer("image/jpeg", 88));
  console.log(`\n${f}`);
}
await nav.close(); servidor.close();
