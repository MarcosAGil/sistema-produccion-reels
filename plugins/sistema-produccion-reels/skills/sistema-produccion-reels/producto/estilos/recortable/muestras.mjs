#!/usr/bin/env node
// muestras.mjs: la hoja de piezas de recortable (estilos/recortable/muestras.jpg).
//
//   node estilos/recortable/muestras.mjs                                       la hoja entera
//   node estilos/recortable/muestras.mjs --solo cifra [--t 0.5] [--salida dir] una pieza en grande
//
// Cada pieza es un plano de muestras/piezas.js (un segundo cada uno), dibujado con el motor canvas de motor/ en un Chrome
// sin ventana, como los planos de un proyecto. Si añades una pieza al motor, añádele su muestra en piezas.js.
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
const solo = opt("--solo"), tSolo = opt("--t"), salida = opt("--salida", AQUI);

const TIPOS = { ".html": "text/html", ".js": "text/javascript", ".ttf": "font/ttf", ".json": "application/json" };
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
await p.goto(`http://localhost:${servidor.address().port}/motor/index.html?render=1`);
await p.waitForFunction(() => window.renderAt && window.SHOTS, null, { timeout: 60000 }).catch(() => {});
if (errores.length) { console.error(errores.join("\n")); process.exit(1); }
await p.evaluate(() => window.ready);
const piezas = await p.evaluate(() => window.SHOTS.map((s) => ({ nombre: s.nombre, texto: s.texto || "", start: s.start, tm: s.tm, oculta: s.oculta })));
const foto = async (pz, t) => {
  const d = await p.evaluate((t) => { window.renderAt(t); return document.getElementById("c").toDataURL("image/jpeg", 0.92); }, pz.start + t);
  if (errores.length) { console.error(`${pz.nombre}: ${errores.join("\n")}`); process.exit(1); }
  return Buffer.from(d.split(",")[1], "base64");
};

if (solo) {
  const pz = piezas.find((x) => x.nombre === solo);
  if (!pz) { console.error(`No hay ninguna pieza «${solo}». Hay: ${piezas.filter((x) => !x.oculta).map((x) => x.nombre).join(", ")}`); process.exit(1); }
  mkdirSync(salida, { recursive: true });
  const f = join(salida, `pieza-${solo.replace(/[^a-z0-9]+/gi, "-")}.jpg`);
  writeFileSync(f, await foto(pz, tSolo != null ? Number(tSolo) : pz.tm));
  console.log(f);
} else {
  GlobalFonts.registerFromPath(join(AQUI, "motor", "fonts", "nunito-800.ttf"), "Hoja");
  const vis = piezas.filter((x) => !x.oculta);
  const cols = 6, tw = 240, th = 427, pie = 52, filas = Math.ceil(vis.length / cols);
  const W = cols * tw + (cols + 1) * 8, H = 70 + filas * (th + pie + 8) + 8;
  const c = createCanvas(W, H), g = c.getContext("2d");
  g.fillStyle = "#efe5cf"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#2a1d18"; g.font = "800 30px Hoja, sans-serif"; g.fillText("Recortable: las piezas del motor", 12, 46);
  for (let i = 0; i < vis.length; i++) {
    const img = await loadImage(await foto(vis[i], vis[i].tm));
    const x = 8 + (i % cols) * (tw + 8), y = 70 + Math.floor(i / cols) * (th + pie + 8);
    g.drawImage(img, x, y, tw, th);
    g.fillStyle = "#2a1d18"; g.font = "800 17px Hoja, sans-serif"; g.fillText(vis[i].nombre, x + 2, y + th + 19);
    g.fillStyle = "#6a5a50"; g.font = "800 11px Hoja, sans-serif";
    const tx = vis[i].texto; g.fillText(tx.slice(0, 44), x + 2, y + th + 34); if (tx.length > 44) g.fillText(tx.slice(44, 88), x + 2, y + th + 47);
    process.stdout.write(`\r${i + 1}/${vis.length}`);
  }
  const f = join(AQUI, "muestras.jpg");
  writeFileSync(f, c.toBuffer("image/jpeg", 88));
  console.log(`\n${f}`);
}
await nav.close(); servidor.close();
