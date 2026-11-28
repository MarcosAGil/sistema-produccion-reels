#!/usr/bin/env node
// muestras.mjs: dibuja la hoja de piezas del look cel (muestras.html + muestras.js, con el kit de motor/src) en un
// Chrome sin ventana y la deja en estilos/cel/muestras.jpg. Vuelve a lanzarla cuando añadas o cambies una pieza.
//   node estilos/cel/muestras.mjs
import { createRequire } from "node:module";
import http from "node:http";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = dirname(fileURLToPath(import.meta.url)), RAIZ = join(AQUI, "..", "..");
const { chromium } = createRequire(join(RAIZ, "estilos", "kit", "package.json"))("playwright");
const TIPOS = { ".html": "text/html", ".js": "text/javascript", ".ttf": "font/ttf", ".woff2": "font/woff2" };
const servidor = http.createServer((req, res) => {
  const f = join(AQUI, normalize(decodeURIComponent(req.url.split("?")[0])));
  if (!f.startsWith(AQUI) || !existsSync(f)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": TIPOS[extname(f)] || "application/octet-stream" }); res.end(readFileSync(f));
}).listen(0);
await new Promise((ok) => servidor.once("listening", ok));
const navegador = await chromium.launch();
const p = await navegador.newPage({ viewport: { width: 1200, height: 900 } });
const errores = [];
p.on("pageerror", (e) => errores.push(e.message));
p.on("console", (m) => { if (m.type() === "error") errores.push(m.text()); });
await p.goto(`http://localhost:${servidor.address().port}/muestras.html`);
await p.waitForFunction(() => window.LISTO || null, null, { timeout: 120000 }).catch(() => {});
const r = await p.evaluate(() => ({ errores: window.ERRORES || [], jpg: document.getElementById("hoja").toDataURL("image/jpeg", 0.88) }));
await navegador.close(); servidor.close();
const todos = [...errores, ...r.errores];
if (todos.length) console.error("Fallos:\n  " + todos.join("\n  "));
const salida = join(AQUI, process.argv[2] || "muestras.jpg");
writeFileSync(salida, Buffer.from(r.jpg.split(",")[1], "base64"));
console.log(salida);
