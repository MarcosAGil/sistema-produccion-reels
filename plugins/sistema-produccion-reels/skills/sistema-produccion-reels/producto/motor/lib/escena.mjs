// Una escena: los planos de un estilo con motor propio (monigotes en canvas, explicativo-3d en three.js), dibujados en
// un Chrome sin ventana y usados como los planos de la carpeta. Con ella, ver.mjs, revisar.mjs, sonido.mjs y
// render.mjs funcionan igual en todos los estilos.
//
// Un estilo de escena dice en su estilo.json qué carpeta se copia a video/escena/. Hay dos contratos: el de monigotes
// (shots.js, un canvas #c) y el de three.js (src/shots.js, el de explicativo-3d, que también sirve a otros estilos 3D).
// Un proyecto con escena tiene video/escena/ (la copia del motor del estilo, con index.html) en lugar de video/planos/.
// Los planos son los SHOTS de la escena: cada uno empieza en su start (en segundos de la voz) y se llama por su número
// y su nombre (monigotes: SHOTS.push({ nombre: "pasillo", ... }); 3D: el nombre de la función build). Se entra en
// cada uno con un «corte», un «sigue» (tr: "sigue" en el de antes: el mismo sitio), un «barrido» (cualquier otro tr
// que no sea "cut": la transición la dibuja la escena) o un «fundido» (3D, FADES).
// Una apertura (video/aperturas/01-algo.js) cambia el plano 01 de la escena:
//   monigotes   un script que se ejecuta después de shots.js:      SHOTS[0].draw = function (ctx, lt, t) { ... };
//   3D          un módulo:   export default (SHOTS) => { SHOTS[0].build = otroPlano; };   (importa de ../escena/src/)
// En las escenas three.js, la voz está en /escena/voz.js, con la misma forma que #voz: import { v } from "/escena/voz.js".
// Cada fotograma se dibuja una vez y se guarda en video/.escena/; si la escena, la apertura o la voz cambian, se
// vuelven a dibujar. Los segundos van de 1/60 en 1/60 (el render final es a 60 fps).
import { ImageData, createCanvas } from "@napi-rs/canvas";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { MessageChannel, Worker, receiveMessageOnPort } from "node:worker_threads";
import { ALTO, ANCHO, RAIZ, fallo, leerJson } from "./comun.mjs";

export const hayEscena = (dir) => existsSync(join(dir, "video", "escena", "index.html"));
const VERSION = "escena-3";

function archivos(d, fuera = /^(node_modules|stills|seg|revisar|\..*)$/) {
  const r = [];
  for (const f of readdirSync(d).sort()) {
    if (fuera.test(f)) continue;
    const p = join(d, f);
    if (statSync(p).isDirectory()) r.push(...archivos(p, fuera)); else r.push(p);
  }
  return r;
}

// Lo que la escena necesita de la voz (monigotes: WORDS y WARP; los planos se estiran solos si la voz cambia y las
// palabras no) y lo que cambia la apertura.
function servidos(dir, escena, motor, apertura) {
  const servir = {};
  const ap = apertura ? [".js", ".mjs"].map((x) => join(dir, "video", "aperturas", apertura + x)).find((r) => existsSync(r)) : null;
  if (apertura && !ap) fallo(`No hay ninguna apertura «${apertura}» en ${join(dir, "video", "aperturas")}.`);
  if (apertura && !/^01-/.test(apertura)) fallo(`La apertura «${apertura}» de una escena cambia el plano 01: llámala 01-...`);
  if (motor === "monigotes") {
    const tiempos = leerJson(join(dir, "voz", "tiempos.json"));
    const words = tiempos.palabras.map((p) => ({ w: p.texto, s: +p.inicio.toFixed(3), e: +p.fin.toFixed(3), line: p.frase - 1 }));
    const fref = join(escena, "tiempos-ref.json");
    if (!existsSync(fref)) writeFileSync(fref, JSON.stringify(words) + "\n"); // la voz con la que se cronometran los planos
    const ref = leerJson(fref);
    if (ref.length !== words.length)
      fallo(`El guion ha cambiado desde que se cronometraron los planos (${ref.length} palabras antes, ${words.length} ahora): vuelve a cronometrar video/escena/shots.js y borra video/escena/tiempos-ref.json.`);
    const anclas = [[ref[0].s, words[0].s]];
    for (let i = 1; i < words.length; i++) { const u = anclas[anclas.length - 1]; if (ref[i].s > u[0] + 1e-3 && words[i].s > u[1] + 1e-3) anclas.push([ref[i].s, words[i].s]); }
    const igual = ref.every((r, i) => Math.abs(r.s - words[i].s) < 1e-3);
    servir["/escena/words.js"] = "const WORDS=" + JSON.stringify(words) + ";";
    servir["/escena/warp.js"] = "window.WARP=" + (igual ? "null" : JSON.stringify({ anchors: anclas, old_end: ref[ref.length - 1].e, new_end: tiempos.duracion })) + ";";
    servir["/escena/shots.js"] = readFileSync(join(escena, "shots.js"), "utf8") + "\n;window.SUBTITULOS = false;\n" + (ap ? readFileSync(ap, "utf8") + "\n" : "");
  } else {
    // la voz, con la misma forma que #voz en la carpeta: import { v } from "/escena/voz.js"; v.t("palabra"), v.frase(3)...
    const ft = join(dir, "voz", "tiempos.json");
    if (existsSync(ft)) servir["/escena/voz.js"] = readFileSync(join(RAIZ, "motor", "lib", "voz-actual.js"), "utf8") + `\nllenar(${readFileSync(ft, "utf8")});\n`;
    servir["/escena/src/shots.js"] = readFileSync(join(escena, "src", "shots.js"), "utf8") + (ap ? `\nimport __apertura from "/aperturas/${apertura}${ap.endsWith(".mjs") ? ".mjs" : ".js"}";\n__apertura(SHOTS);\n` : "");
    if (ap) servir[`/aperturas/${apertura}${ap.endsWith(".mjs") ? ".mjs" : ".js"}`] = readFileSync(ap, "utf8");
  }
  return servir;
}

export async function abrirEscena(dir, { apertura = null } = {}) {
  const escena = join(dir, "video", "escena");
  const motor = existsSync(join(escena, "src", "shots.js")) ? "3d" : existsSync(join(escena, "shots.js")) ? "monigotes" : null;
  if (!motor) fallo(`No sé qué motor es ${escena}: tiene que tener shots.js (monigotes) o src/shots.js (explicativo-3d).`);
  const servir = servidos(dir, escena, motor, apertura);
  // el tamaño al que se dibuja (escena.json: { "ancho": 1080, "alto": 1920 }); si no, 720 × 1280 en 3D y 1080 × 1920 en monigotes
  const conf = existsSync(join(escena, "escena.json")) ? leerJson(join(escena, "escena.json")) : {};
  const tam = conf.ancho && conf.alto ? [conf.ancho, conf.alto] : motor === "3d" ? [720, 1280] : [1080, 1920];
  const h = createHash("sha1").update(VERSION + motor);
  for (const f of archivos(escena)) if (!/tiempos-ref\.json$/.test(f)) h.update(relative(escena, f)).update(readFileSync(f));
  for (const [k, x] of Object.entries(servir).sort()) h.update(k).update(x);
  const firma = h.digest("hex").slice(0, 12), base = join(dir, "video", ".escena"), cache = join(base, firma);
  mkdirSync(cache, { recursive: true });
  // se quedan las tres últimas versiones (la escena con y sin cada apertura)
  const viejas = readdirSync(base).filter((d) => d !== firma).map((d) => [d, statSync(join(base, d)).mtimeMs]).sort((a, b) => b[1] - a[1]);
  for (const [d] of viejas.slice(2)) rmSync(join(base, d), { recursive: true, force: true });

  let hilo = null, puerto = null, timbre = null;
  const pide = (m, espera = 900000) => {
    if (!hilo) {
      const canal = new MessageChannel();
      timbre = new Int32Array(new SharedArrayBuffer(4));
      hilo = new Worker(new URL("./escena-hilo.mjs", import.meta.url), {
        workerData: { raiz: RAIZ, escena, motor, cache, servir, tam, puerto: canal.port2, timbre: timbre.buffer, paginas: Number(process.env.PAGINAS || 2) },
        transferList: [canal.port2], stdout: false, stderr: false,
      });
      hilo.unref();
      puerto = canal.port1;
      recibe(120000, "abrir la escena en Chrome");
    }
    Atomics.store(timbre, 0, 0);
    puerto.postMessage(m);
    return recibe(espera, m.tipo);
  };
  function recibe(espera, que) {
    const t0 = Date.now();
    for (;;) {
      const r = receiveMessageOnPort(puerto);
      if (r) { Atomics.store(timbre, 0, 0); if (r.message.error) fallo(`La escena (${relative(RAIZ, escena)}) falla al ${que}:\n${r.message.error}`); return r.message; }
      if (Date.now() - t0 > espera) fallo(`La escena no contesta (${que}) en ${Math.round(espera / 1000)} s.`);
      Atomics.wait(timbre, 0, 0, 1000);
    }
  }

  const fplanos = join(cache, "planos.json");
  const spans = existsSync(fplanos) ? leerJson(fplanos) : pide({ tipo: "planos" }).planos;
  if (!existsSync(fplanos)) writeFileSync(fplanos, JSON.stringify(spans, null, 1) + "\n");
  if (!spans.length) fallo(`La escena ${relative(RAIZ, escena)} no tiene planos (SHOTS vacío).`);

  const ruta = (k) => join(cache, `${String(k).padStart(6, "0")}.jpg`);
  let ultimo = -1, hoja = null;
  const imagen = (k) => {
    if (ultimo === k) return hoja;
    const { ancho, alto, datos } = pide({ tipo: "pixeles", k });
    if (!hoja || hoja.width !== ancho) hoja = createCanvas(ancho, alto);
    hoja.getContext("2d").putImageData(new ImageData(datos, ancho, alto), 0, 0);
    ultimo = k;
    return hoja;
  };
  const dibuja = (g, t) => {
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high";
    g.drawImage(imagen(Math.max(0, Math.round(t * 60))), 0, 0, ANCHO, ALTO);
  };
  // Dibuja de una vez los segundos que faltan (el render lo hace antes de empezar; cuenta cómo va).
  const preparar = (ts, aviso = () => {}) => {
    const ks = [...new Set(ts.map((t) => Math.max(0, Math.round(t * 60))))].filter((k) => !existsSync(ruta(k)));
    for (let i = 0; i < ks.length; i += 120) { pide({ tipo: "fotogramas", ks: ks.slice(i, i + 120) }); aviso(Math.min(ks.length, i + 120), ks.length); }
    return ks.length;
  };
  const cerrar = () => { if (hilo) { pide({ tipo: "fin" }, 30000); hilo.terminate(); hilo = null; } };
  process.once("exit", () => { if (hilo) hilo.terminate(); });

  const planos = spans.map((s, i) => ({
    id: `${String(i + 1).padStart(2, "0")}-${(s.nombre || "plano").replace(/^plano(\d+)$/, "plano")}`,
    desde: s.desde, entrada: s.entrada || "corte", dibuja, desdeDicho: s.desde,
  }));
  // Los textos que se ven en cada segundo pedido (para la zona segura): [[{ texto, x0, y0, x1, y1 }], ...] en px del vídeo.
  const textos = (ts) => pide({ tipo: "textos", ts }).textos;
  return { motor, firma, cache, planos, final: spans[spans.length - 1].hasta, preparar, cerrar, textos };
}
