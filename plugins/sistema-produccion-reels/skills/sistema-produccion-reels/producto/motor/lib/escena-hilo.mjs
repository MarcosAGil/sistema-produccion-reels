// El hilo de escena.mjs: abre un Chrome sin ventana con la escena del proyecto (solo si hace falta dibujar algo), dibuja
// los segundos que le piden y abre los fotogramas ya dibujados. Contesta por su puerto y despierta al hilo principal,
// que espera sin moverse: así dibujar sigue siendo síncrono para el resto de la carpeta.
import { createRequire } from "node:module";
import http from "node:http";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { workerData } from "node:worker_threads";
import { leerFotograma } from "./imagen-escena.mjs";
import { createCanvas } from "@napi-rs/canvas";

const { raiz, escena, motor, cache, servir, tam, puerto: port, timbre, paginas = 2 } = workerData;
const aviso = new Int32Array(timbre);
const contesta = (m) => { port.postMessage(m); Atomics.store(aviso, 0, 1); Atomics.notify(aviso, 0); };
process.on("uncaughtException", (e) => contesta({ error: String(e.stack || e) }));
process.on("unhandledRejection", (e) => contesta({ error: String((e && e.stack) || e) }));

const { chromium } = createRequire(join(raiz, "estilos", "kit", "package.json"))("playwright");
const MODULOS = join(raiz, "estilos", "kit", "node_modules");
const TIPOS = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".woff2": "font/woff2",
  ".ttf": "font/ttf", ".otf": "font/otf", ".png": "image/png", ".jpg": "image/jpeg", ".json": "application/json", ".m4a": "audio/mp4" };

// Lo que se sirve: la escena tal cual en /escena/, salvo lo que escena.mjs cambia (servir: { "/escena/ruta": "contenido" }),
// y las aperturas en /aperturas/ (así una apertura importa de ../escena/src/, como en la carpeta).
const servidor = http.createServer((req, res) => {
  let ruta = decodeURIComponent(req.url.split("?")[0]);
  if (servir[ruta] != null) { res.writeHead(200, { "content-type": TIPOS[extname(ruta)] || "text/javascript" }); res.end(servir[ruta]); return; }
  if (!ruta.startsWith("/escena/")) { res.writeHead(404); res.end(); return; }
  ruta = normalize(ruta.slice(7));
  const archivo = ruta.startsWith("/node_modules/") ? join(MODULOS, ruta.slice(14)) : join(escena, ruta);
  if (!existsSync(archivo)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": TIPOS[extname(archivo)] || "application/octet-stream" });
  res.end(readFileSync(archivo));
}).listen(0);
await new Promise((ok) => servidor.once("listening", ok));
const url = () => `http://localhost:${servidor.address().port}/escena/index.html?render=1&sinsubs=1`;

// GL=swiftshader: WebGL por software (lento, pero va en un ordenador sin una tarjeta gráfica que sirva)
const GL = process.env.GL === "swiftshader" ? ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] : ["--enable-gpu"];
let navegador = null;
const [w, h] = tam;
const errores = [];
async function pagina() {
  if (!navegador) navegador = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: [...GL, "--ignore-gpu-blocklist"] });
  const p = await navegador.newPage({ viewport: { width: w, height: h } });
  await p.addInitScript(MIDE_TEXTOS);
  p.on("pageerror", (e) => errores.push(e.message));
  p.on("console", (m) => { if (m.type() === "error") errores.push(m.text()); });
  await p.goto(url());
  await p.waitForFunction(() => window.renderAt && (window.ready === undefined || window.ready), null, { timeout: 60000 });
  if (motor === "3d") await p.evaluate(() => window.ready);
  else await p.evaluate(async () => { await document.fonts.ready; });
  if (errores.length) throw new Error(`La escena no carga:\n${errores.join("\n")}`);
  return p;
}
// Para la zona segura: apunta los textos que se dibujan en un canvas de la página (no en una textura) mientras se mide.
const MIDE_TEXTOS = `(() => {
  window.__textos = [];
  const tipos = [window.CanvasRenderingContext2D, window.OffscreenCanvasRenderingContext2D].filter(Boolean);
  for (const T of tipos) for (const k of ["fillText", "strokeText"]) {
    const o = T.prototype[k];
    T.prototype[k] = function (s, x, y, max) {
      try {
        // el canvas que se ve, o uno de su mismo tamaño en el que se dibuja antes de copiarlo (monigotes); no una textura
        let c = this.canvas;
        if (c && !c.isConnected && c.width) c = [...document.querySelectorAll("canvas")].find((x) => x.width === c.width && x.height === c.height) || null;
        if (window.__midiendo && c && this.globalAlpha > 0.15 && String(s).trim()) {
          const m = this.measureText(String(s));
          let l = x - (m.actualBoundingBoxLeft || 0), r = x + (m.actualBoundingBoxRight || m.width);
          if (max != null && m.width > max && m.width > 0) { const q = max / m.width; l = x + (l - x) * q; r = x + (r - x) * q; }
          const a = y - (m.actualBoundingBoxAscent || 0), b = y + (m.actualBoundingBoxDescent || 0), M = this.getTransform();
          const R = c.getBoundingClientRect(), sx = R.width / c.width, sy = R.height / c.height;
          const ps = [[l, a], [r, a], [l, b], [r, b]].map(([u, w]) => [R.left + (M.a * u + M.c * w + M.e) * sx, R.top + (M.b * u + M.d * w + M.f) * sy]);
          window.__textos.push({ texto: String(s).trim(), x0: Math.min(...ps.map((p) => p[0])), x1: Math.max(...ps.map((p) => p[0])), y0: Math.min(...ps.map((p) => p[1])), y1: Math.max(...ps.map((p) => p[1])) });
        }
      } catch (e) {}
      return max === undefined ? o.call(this, s, x, y) : o.call(this, s, x, y, max);
    };
  }
})();`;
// Los textos del DOM y del SVG que se ven (sin los ocultos ni los casi transparentes).
function textosDom() {
  const out = [], W = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = W.nextNode(); n; n = W.nextNode()) {
    const texto = n.textContent.trim(), el = n.parentElement;
    if (!texto || !el || el.closest("script, style, noscript, defs, title")) continue;
    let a = 1, visible = true;
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.display === "none" || cs.visibility === "hidden") { visible = false; break; }
      a *= parseFloat(cs.opacity);
    }
    if (!visible || a < 0.15) continue;
    const r = document.createRange();
    r.selectNodeContents(n);
    const b = r.getBoundingClientRect(); // sin tamaño: no se dibuja (el de su caja no vale: sería el de todo el bloque)
    if (b.width && b.height) out.push({ texto, x0: b.left, x1: b.right, y0: b.top, y1: b.bottom });
  }
  return out;
}

const pags = [];
const primera = async () => { if (!pags.length) pags.push(await pagina()); return pags[0]; };

const ruta = (k) => join(cache, `${String(k).padStart(6, "0")}.jpg`);
async function dibuja(p, k) {
  const t = k / 60;
  let buf;
  if (motor === "3d") {
    await p.evaluate((t) => window.renderAt(t), t);
    buf = await p.screenshot({ clip: { x: 0, y: 0, width: w, height: h }, type: "jpeg", quality: 94 });
  } else {
    const d = await p.evaluate((t) => { window.renderAt(t); return document.getElementById("c").toDataURL("image/jpeg", 0.94); }, t);
    buf = Buffer.from(d.split(",")[1], "base64");
  }
  if (errores.length) throw new Error(`La escena falla en el segundo ${t.toFixed(2)}:\n${errores.join("\n")}`);
  writeFileSync(ruta(k), buf);
}

mkdirSync(cache, { recursive: true });
port.on("message", async (m) => {
  try {
    if (m.tipo === "pixeles") {
      // un fotograma, abierto (en el hilo principal no se puede: abrir un jpg es asíncrono)
      if (!existsSync(ruta(m.k))) await dibuja(await primera(), m.k);
      const img = await leerFotograma(readFileSync(ruta(m.k)));
      const c = createCanvas(img.width, img.height), g = c.getContext("2d");
      g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, img.width, img.height).data;
      const copia = new Uint8ClampedArray(d);
      port.postMessage({ ancho: img.width, alto: img.height, datos: copia }, [copia.buffer]);
      Atomics.store(aviso, 0, 1); Atomics.notify(aviso, 0);
    } else if (m.tipo === "planos") {
      contesta({ planos: await (await primera()).evaluate(() => {
        const S = typeof SHOTS !== "undefined" ? SHOTS : window.SHOTS || []; // eslint-disable-line no-undef
        const F = window.FADES || [];
        // cómo se entra en cada plano, por el tr del de antes: "sigue" (el mismo sitio partido en dos), cualquier
        // transición que dibuja la escena ("whip", "zoom", "iris"...) es un «barrido»; si no, el fundido a negro de 3D
        // (FADES) o un corte ("cut" o nada)
        const entrada = (i) => {
          const tr = i > 0 && S[i - 1] ? S[i - 1].tr : null;
          if (tr === "sigue") return "sigue";
          if (tr && tr !== "cut") return "barrido";
          return F.some((f) => f[0] <= window.SHOT_SPANS[i][0] && window.SHOT_SPANS[i][0] <= f[3]) ? "fundido" : "corte";
        };
        return (window.SHOT_SPANS || []).map((s, i) => ({ desde: s[0], hasta: s[1], entrada: entrada(i), nombre: (S[i] && (S[i].nombre || (S[i].build && S[i].build.name))) || "" }));
      }) });
    } else if (m.tipo === "fotogramas") {
      // en varias páginas a la vez, cada una con su tramo seguido (en 3D, cada página monta los planos que le tocan)
      await primera();
      while (pags.length < Math.min(paginas, Math.ceil(m.ks.length / 30))) pags.push(await pagina());
      const n = pags.length, trozo = Math.ceil(m.ks.length / n);
      await Promise.all(pags.map(async (p, i) => { for (const k of m.ks.slice(i * trozo, (i + 1) * trozo)) await dibuja(p, k); }));
      contesta({ hechos: m.ks.length });
    } else if (m.tipo === "textos") {
      // los textos de cada segundo pedido, en px del vídeo (1080 × 1920)
      const p = await primera(), kx = 1080 / w, ky = 1920 / h, textos = [];
      for (const t of m.ts) {
        const cs = await p.evaluate(async ({ t, dom }) => {
          window.__textos = []; window.__midiendo = true;
          try { await window.renderAt(t); } finally { window.__midiendo = false; }
          return window.__textos.concat(new Function(`return (${dom})()`)());
        }, { t, dom: textosDom.toString() });
        textos.push(cs.map((c) => ({ texto: c.texto.slice(0, 60), x0: c.x0 * kx, x1: c.x1 * kx, y0: c.y0 * ky, y1: c.y1 * ky })));
      }
      if (errores.length) throw new Error(`La escena falla al medir sus textos:\n${errores.join("\n")}`);
      contesta({ textos });
    } else if (m.tipo === "fin") {
      if (navegador) await navegador.close();
      servidor.close(); contesta({ fin: true });
    }
  } catch (e) { contesta({ error: String(e.stack || e) }); }
});
contesta({ listo: true });
