#!/usr/bin/env node
// movimiento.mjs: cómo se mueve y cómo se monta un vídeo de referencia: sus cortes duros, si dibuja en unos o en doses,
// si parpadea, cuánto se mueve cada segundo y cuánto está quieto. Es el paso 2 de estilos/NUEVO-LOOK.md.
// Adaptado de tools/measure/shotlog.py del plugin animate (MIT, aviso en LICENCIA-animate.txt), sin Python: ffmpeg
// decodifica el vídeo a gris pequeño por una tubería y las cuentas se hacen aquí.
import { execFileSync, spawn } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { argumentos, ayuda, fallo } from "../../../motor/lib/comun.mjs";

ayuda(`
node estilos/kit/medir/movimiento.mjs <vídeo> [--umbral 6] [--pixeles 3] [--json archivo.json] [--ancho 144]

Mide el vídeo fotograma a fotograma (en gris, a --ancho px) y dice:
  cortes duros         los fotogramas en que todo cambia de golpe (más de 8 niveles y 4 veces lo normal alrededor;
                       en líneas sobre fondo liso, más de 2,5 y 6 veces lo normal, con el 3 % de los píxeles)
  ritmo de dibujo      cada cuántos fotogramas cambia la imagen: en unos (cada fotograma), en doses, en treses...
                       y cuántos dibujos distintos hay por segundo (un vídeo de 60 fps en doses son 30 dibujos/s)
  parpadeo             tramos en que la imagen va y vuelve (A, B, A, B): un fallo o un efecto buscado
  por segundo          los cortes, el movimiento medio (diferencia media entre fotogramas, de 0 a 255), los
                       fotogramas quietos y los dibujos
  quietud              % de fotogramas iguales al anterior; % quietos de verdad (iguales a los dos de antes); el
                       tramo quieto más largo, y cuánto dura de media un plano
Un fotograma cambia si al menos --pixeles píxeles (3) de la versión pequeña se separan más de --umbral niveles (6) del
anterior: así cuenta una línea fina que se mueve y no cuenta el ruido de la compresión. --json: guarda todo ahí.
`);

const { sueltos, op } = argumentos();
const video = sueltos[0] && resolve(sueltos[0]);
if (!video || !existsSync(video)) fallo("Falta el vídeo. Mira --ayuda.");
const UMBRAL = Number(op.umbral || 6), PIXELES = Number(op.pixeles || 3);

const info = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,r_frame_rate,avg_frame_rate:format=duration", "-of", "json", video]).toString());
const s = info.streams[0];
if (!s) fallo("Ese archivo no tiene vídeo.");
const fr = (x) => { const [a, b] = String(x).split("/").map(Number); return b ? a / b : a; };
const fpsReal = fr(s.avg_frame_rate) || fr(s.r_frame_rate) || 30, FPS = Math.max(1, Math.round(fpsReal));
const W = Math.max(32, Math.round(Number(op.ancho || 144) / 2) * 2), H = Math.max(32, Math.round((W * s.height) / s.width / 2) * 2), N = W * H;

// Los fotogramas, de uno en uno, por la tubería; solo se guardan los tres últimos.
const d1 = [], d2 = [];   // diferencia media con el anterior y con el de hace dos
const p1 = [], p2 = [];   // cuántos píxeles cambian más del umbral, respecto al anterior y al de hace dos
const hist = [];
await new Promise((ok, mal) => {
  const p = spawn("ffmpeg", ["-v", "error", "-i", video, "-vf", `scale=${W}:${H}:flags=area,format=gray`, "-f", "rawvideo", "-"], { stdio: ["ignore", "pipe", "pipe"] });
  let resto = Buffer.alloc(0), err = "";
  const dif = (a, b) => { let t = 0, c = 0; for (let i = 0; i < N; i++) { const x = Math.abs(a[i] - b[i]); t += x; if (x > UMBRAL) c++; } return [t / N, c]; };
  p.stdout.on("data", (b) => {
    resto = resto.length ? Buffer.concat([resto, b]) : b;
    while (resto.length >= N) {
      const f = Uint8Array.from(resto.subarray(0, N));
      resto = resto.subarray(N);
      const [a1, c1] = hist.length >= 1 ? dif(f, hist[hist.length - 1]) : [0, 0], [a2, c2] = hist.length >= 2 ? dif(f, hist[hist.length - 2]) : [0, 0];
      d1.push(a1); p1.push(c1); d2.push(a2); p2.push(c2);
      hist.push(f); if (hist.length > 2) hist.shift();
    }
  });
  p.stderr.on("data", (b) => (err += b));
  p.on("close", (c) => (c === 0 ? ok() : mal(new Error("ffmpeg: " + err.slice(-400)))));
}).catch((e) => fallo(e.message));
const n = d1.length;
if (n < 3) fallo("El vídeo tiene menos de 3 fotogramas.");
const dur = n / fpsReal;

// Cortes duros: un pico de diferencia mayor que 8 y que 4 veces la mediana de los fotogramas que cambian en ±12 (solo
// los que cambian: en un vídeo en doses o en treses, la mitad son ceros y cada paso parecería un corte).
const mediana = (a) => { const b = [...a].sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : 0; };
const cortes = [];
for (let f = 1; f < n; f++) {
  const vecinos = [];
  for (let k = Math.max(1, f - 12); k < Math.min(n, f + 13); k++) if (k !== f && p1[k] >= PIXELES) vecinos.push(d1[k]);
  const m = mediana(vecinos);
  // o, en un dibujo de líneas sobre fondo liso (poca diferencia media), un pico de más de 2,5 y 6 veces lo normal
  // que cambia al menos el 3 % de los píxeles
  const pico = d1[f] >= d1[f - 1] && d1[f] >= (d1[f + 1] ?? 0);
  if (pico && (d1[f] > Math.max(8, 4 * m) || (d1[f] > Math.max(2.5, 6 * m) && p1[f] > 0.03 * N))) cortes.push(f);
}
const esCorte = new Set(cortes);

// Parpadeo: el fotograma cambia mucho respecto al anterior pero vuelve a ser casi el de hace dos (A, B, A).
const parpadeo = d1.map((x, f) => f >= 2 && x > 8 && d2[f] < 0.35 * x && !esCorte.has(f));
const tramos = (mask, min) => { const out = []; let a = -1; mask.concat([false]).forEach((m, i) => { if (m && a < 0) a = i; if (!m && a >= 0) { if (i - a >= min) out.push([a, i - 1]); a = -1; } }); return out; };
const parpadeos = tramos(parpadeo, 3);

// El ritmo: qué fotogramas cambian (PIXELES o más píxeles que se separan más de UMBRAL) y cada cuántos. Solo cuentan los huecos cortos (de 1 a 6),
// dentro de tramos que se mueven: en doses, los huecos son de 2; en unos, de 1.
const cambia = p1.map((x, f) => f > 0 && x >= PIXELES);
const huecos = new Array(7).fill(0), ritmoSeg = [];
let ultimo = -1;
for (let f = 1; f < n; f++) if (cambia[f]) { if (ultimo > 0 && f - ultimo <= 6 && !esCorte.has(f)) huecos[f - ultimo]++; ultimo = f; }
const moda = (h) => { let k = 0; for (let i = 1; i < h.length; i++) if (h[i] > (h[k] || 0)) k = i; return k; };
const NOMBRE = ["sin cambios", "en unos", "en doses", "en treses", "en cuatros", "cada 5", "cada 6"];

// Por segundo
const filas = [];
for (let sg = 0; sg * fpsReal < n; sg++) {
  const f0 = Math.round(sg * fpsReal), f1 = Math.min(n, Math.round((sg + 1) * fpsReal));
  const tramo = d1.slice(Math.max(1, f0), f1), h = new Array(7).fill(0);
  let u = -1;
  for (let f = Math.max(1, f0); f < f1; f++) if (cambia[f]) { if (u > 0 && f - u <= 6) h[f - u]++; u = f; }
  const dibujos = cambia.slice(f0, f1).filter(Boolean).length;
  filas.push({
    segundo: sg, cortes: cortes.filter((c) => c >= f0 && c < f1).length,
    movimiento: +(tramo.reduce((a, b) => a + b, 0) / Math.max(1, tramo.length)).toFixed(2),
    quietos_pct: Math.round(100 * cambia.slice(Math.max(1, f0), f1).filter((x) => !x).length / Math.max(1, tramo.length)),
    dibujos, ritmo: dibujos < 2 ? "quieto" : NOMBRE[moda(h)] || "irregular",
  });
  ritmoSeg.push(filas[filas.length - 1].ritmo);
}

// La quietud
const quietos = cambia.slice(1).filter((x) => !x).length;
const quietoDeVerdad = cambia.map((x, f) => f >= 2 && !x && p2[f] < PIXELES);
let largo = 0, cur = 0, largoDesde = 0;
for (let f = 1; f < n; f++) { if (!cambia[f]) { cur++; if (cur > largo) { largo = cur; largoDesde = f - cur + 1; } } else cur = 0; }
const limites = [0, ...cortes, n], planos = limites.slice(1).map((b, i) => (b - limites[i]) / fpsReal);
const rM = moda(huecos), totalHuecos = huecos.reduce((a, b) => a + b, 0);
const res = {
  video, ancho: s.width, alto: s.height, fps: +fpsReal.toFixed(3), fotogramas: n, duracion: +dur.toFixed(2), umbral: UMBRAL, pixeles: PIXELES,
  cortes: cortes.map((f) => ({ fotograma: f, segundo: +(f / fpsReal).toFixed(2), diferencia: +d1[f].toFixed(1) })),
  ritmo: { moda: NOMBRE[rM], huecos: Object.fromEntries(huecos.map((v, i) => [i, v]).filter(([i]) => i > 0)), dibujos_por_segundo: +(fpsReal / Math.max(1, rM)).toFixed(1), seguridad_pct: totalHuecos ? Math.round(100 * huecos[rM] / totalHuecos) : 0 },
  parpadeo: parpadeos.map(([a, b]) => ({ desde: +(a / fpsReal).toFixed(2), hasta: +((b + 1) / fpsReal).toFixed(2) })),
  quietos_pct: Math.round(100 * quietos / (n - 1)), quietos_de_verdad_pct: Math.round(100 * quietoDeVerdad.filter(Boolean).length / (n - 2)),
  quietud_max_s: +(largo / fpsReal).toFixed(2), quietud_max_desde_s: +(largoDesde / fpsReal).toFixed(2),
  planos: { n: planos.length, medio_s: +(dur / planos.length).toFixed(2), min_s: +Math.min(...planos).toFixed(2), max_s: +Math.max(...planos).toFixed(2) },
  movimiento_medio: +(d1.slice(1).reduce((a, b) => a + b, 0) / (n - 1)).toFixed(2),
  por_segundo: filas,
};

const L = [];
L.push(`${video}`);
L.push(`  ${s.width}×${s.height}, ${res.fps} fps, ${n} fotogramas, ${res.duracion} s (medido en gris a ${W}×${H}; cambia si ${PIXELES}+ píxeles se separan más de ${UMBRAL} niveles)`);
L.push(`  cortes duros: ${cortes.length}${cortes.length ? ": " + res.cortes.map((c) => `${c.segundo} s`).join(", ") : ""}`);
L.push(`  planos: ${res.planos.n}, de ${res.planos.min_s} a ${res.planos.max_s} s, ${res.planos.medio_s} s de media`);
L.push(`  ritmo de dibujo: ${res.ritmo.moda} (${res.ritmo.seguridad_pct} % de los cambios), unos ${res.ritmo.dibujos_por_segundo} dibujos por segundo; huecos entre cambios ${JSON.stringify(res.ritmo.huecos)}`);
L.push(`  parpadeo A/B: ${parpadeos.length ? res.parpadeo.map((p) => `${p.desde}-${p.hasta} s`).join(", ") : "ninguno"}`);
L.push(`  quietos: ${res.quietos_pct} % de los fotogramas iguales al anterior; ${res.quietos_de_verdad_pct} % quietos de verdad (iguales a los dos de antes)`);
L.push(`  el tramo quieto más largo: ${res.quietud_max_s} s, desde el segundo ${res.quietud_max_desde_s}`);
L.push(`  movimiento medio: ${res.movimiento_medio} (diferencia media entre fotogramas, de 0 a 255)`);
L.push("");
L.push("  seg  cortes  movimiento  quietos  dibujos  ritmo");
for (const r of filas) L.push(`  ${String(r.segundo).padStart(3)}  ${String(r.cortes).padStart(6)}  ${r.movimiento.toFixed(2).padStart(10)}  ${String(r.quietos_pct).padStart(6)} %  ${String(r.dibujos).padStart(7)}  ${r.ritmo}`);
L.push("");
L.push("Al look (estilos/NUEVO-LOOK.md, la tabla «medida → dónde va»):");
L.push(`  ritmo ${res.ritmo.moda}  → kit.js LOOK.paso (1 en unos; 2 en doses: el tiempo se redondea a cada 2 fotogramas de 60)`);
L.push(`  plano medio ${res.planos.medio_s} s, mínimo ${res.planos.min_s} s → GUIA.md (montaje) y estandar.json ritmo.plano_min_s`);
L.push(`  quietud máxima ${res.quietud_max_s} s → estandar.json ritmo.quietud_max_s (sin pasar de 1,5 s: lo pide el contrato)`);
if (op.json) { writeFileSync(resolve(String(op.json)), JSON.stringify(res, null, 2) + "\n"); L.push(`Medidas: ${resolve(String(op.json))}`); }
console.log(L.join("\n"));
