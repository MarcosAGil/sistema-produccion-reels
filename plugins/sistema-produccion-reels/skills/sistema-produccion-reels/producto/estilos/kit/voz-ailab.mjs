#!/usr/bin/env node
// voz-ailab.mjs: la voz del vídeo con AILAB (ElevenLabs v4 con los créditos de la cuenta), sin clave de ElevenLabs.
//
//   node estilos/kit/voz-ailab.mjs <proyecto> [--rehacer]
//
// Lee las frases de guion.json, pide UNA toma a AILAB, saca en local el segundo de cada palabra (Whisper large-v3 de
// HyperFrames, alineado con lo que dice el guion) y deja voz/toma.wav y voz/toma.json igual que motor/voz.mjs. Después
// lanza motor/voz.mjs, que reutiliza esa toma (no vuelve a pedir nada) y escribe voz/voz.wav y voz/tiempos.json.
// Así el resto de la carpeta (ver, revisar, render, sonido, los estilos) funciona igual que con la clave.
// Si las frases y los ajustes no han cambiado, no vuelve a pedir la voz (cuesta créditos). --rehacer la pide otra vez.
// Ajustes en guion.json, "voz": { "id", "modelo": "eleven_v4", "estabilidad", "similitud" }.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { rutaAilab } from "./ailab-ruta.mjs";

const RAIZ = fileURLToPath(new URL("../..", import.meta.url));
const AILAB = rutaAilab();
const fallo = (m) => { console.error(m); process.exit(1); };
const args = process.argv.slice(2);
if (!args[0] || args.includes("--ayuda") || args.includes("-h")) fallo("uso: node estilos/kit/voz-ailab.mjs <proyecto> [--rehacer]");
const rehacer = args.includes("--rehacer");
const dir = [resolve(args[0]), join(RAIZ, "proyectos", args[0])].find((c) => existsSync(join(c, "guion.json")))
  || fallo(`No encuentro el proyecto «${args[0]}» (una carpeta con guion.json).`);
const leer = (f) => JSON.parse(readFileSync(f, "utf8"));
const guion = leer(join(dir, "guion.json"));
const frases = guion.frases || fallo("guion.json no tiene «frases».");

// Lo mismo que motor/voz.mjs, para que la firma coincida y reutilice la toma.
const V = { id: "851ejYcv2BoNPjrkw93G", modelo: "eleven_v4", estabilidad: 0.35, similitud: 0.7, estilo: 0, velocidad: 1, ...(guion.voz || {}) };
const dichos = frases.map((f) => String(f.dicho || f.texto).trim());
// «IA» escrita tal cual en lo que se dice la voz la deletrea («ii a»): se dice «ía». Se mira antes de pagar.
const malIA = dichos.find((d) => /(^|[^\p{L}])(IA|IAs|i a)(?![\p{L}])/u.test(d));
const firma = createHash("sha1").update(JSON.stringify([V, dichos])).digest("hex").slice(0, 12);
// Las palabras de un texto; un signo suelto («60 %», «5 €») va pegado a la de antes, con un espacio que no se parte.
const palabrasDe = (s) => s.split(/\s+/).reduce((ws, w) => {
  if (w.replace(/[^\p{L}\p{N}]/gu, "").length) ws.push(w);
  else if (ws.length && /[%€$£º°‰]/u.test(w)) ws[ws.length - 1] += "\u00a0" + w;
  return ws;
}, []);
const clave = (s) => String(s).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
const vdir = join(dir, "voz"), ftoma = join(vdir, "toma.json"), wtoma = join(vdir, "toma.wav");
mkdirSync(vdir, { recursive: true });
const ff = (a) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...a]);

let toma = existsSync(ftoma) && existsSync(wtoma) ? leer(ftoma) : null;
// Una toma ya pagada que no pasó la comprobación se vuelve a transcribir, sin pedir otra.
const pagada = toma && toma.pendiente && toma.pagada && toma.firma === firma && !rehacer;
let tarea = pagada ? toma.tarea : undefined;
if (!toma || toma.firma !== firma || toma.pendiente || rehacer) {
  if (!pagada) {
  if (malIA) fallo(`La voz diría mal «IA» en «${malIA}». Pon en esa frase "dicho" con «ía» (p. ej. «una ía»).`);
  if (V.modelo !== "eleven_v4") fallo(`voz-ailab solo hace eleven_v4 (guion.json dice ${V.modelo}).`);
  if (!AILAB) fallo("No encuentro AILAB en esta máquina: instala el plugin ailab de Ailendra Labs (o pon AILAB_MJS con la ruta de su ailab.mjs), o usa la clave de ElevenLabs con node motor/voz.mjs.");
  const texto = dichos.join(" ");
  const ailab = (a) => execFileSync("node", [AILAB, ...a], { encoding: "utf8", maxBuffer: 1 << 26 });
  console.log(`voz: pidiendo a AILAB ${texto.length} caracteres con la voz ${V.id} (v4)`);
  const plan = ailab(["prepare", "eleven-tts", "--text", texto, "--version", "v4", "--voice_id", V.id,
    "--stability", String(V.estabilidad), "--similarity_boost", String(V.similitud)]);
  const coste = (plan.match(/coste cotizado ([\d.,]+ cr)/) || [])[1];
  const man = (plan.match(/Manifiesto: ([0-9a-f-]{36})/) || [])[1] || fallo(`AILAB no ha dado manifiesto:\n${plan}`);
  console.log(`voz: cotizado ${coste || "?"}`);
  const sal = join(vdir, "ailab");
  mkdirSync(sal, { recursive: true });
  const antes = new Set(readdirSync(sal));
  writeFileSync(ftoma, JSON.stringify({ pendiente: true, manifiesto: man }, null, 2) + "\n");
  const r = ailab(["submit", man, "--confirmed", "--output", sal]);
  tarea = (r.match(/Tarea encolada: (\S+)/) || [])[1];
  console.log((r.match(/Coste real: .*/) || ["(sin coste real en la salida)"])[0]);
  const nuevo = readdirSync(sal).filter((f) => /\.(mp3|wav|m4a)$/.test(f) && !antes.has(f))
    .sort((a, b) => statSync(join(sal, b)).mtimeMs - statSync(join(sal, a)).mtimeMs)[0];
  if (!nuevo) fallo(`AILAB no ha dejado audio. Recupera la tarea sin pagar otra: node ${AILAB} status ${tarea} --output ${sal}\n${r}`);
  ff(["-i", join(sal, nuevo), "-ar", "48000", "-ac", "1", wtoma]);
  writeFileSync(ftoma, JSON.stringify({ pendiente: true, pagada: true, firma, manifiesto: man, tarea }, null, 2) + "\n");
  } else console.log("voz: la toma ya está pagada; solo vuelvo a sacar los tiempos");

  // El segundo de cada palabra, en local.
  const asr = join(vdir, "asr");
  mkdirSync(asr, { recursive: true });
  ff(["-i", wtoma, "-ar", "16000", "-ac", "1", join(asr, "toma16.wav")]);
  execFileSync("npx", ["--yes", "hyperframes@0.9.13", "transcribe", join(asr, "toma16.wav"), "--engine", "whisper", "--model", "large-v3", "--language", "es", "--dir", asr], { stdio: "inherit" });
  const oidas = leer(join(asr, "transcript.json")).map((w) => ({ texto: w.text, inicio: w.start, fin: w.end }))
    .filter((w) => w.texto.replace(/[^\p{L}\p{N}]/gu, "").length);

  // Lo que se dice (el guion) contra lo que se oye: las que coinciden se quedan con su segundo; las que no («4.000»
  // dicho «cuatro mil»), con el tramo entre las dos que sí coinciden, repartido por letras.
  const escritas = dichos.flatMap(palabrasDe);
  const E = escritas.map(clave), O = oidas.map((w) => clave(w.texto)), n = E.length, m = O.length;
  const lcs = (E, O) => {
    const L = Array.from({ length: E.length + 1 }, () => new Array(O.length + 1).fill(0));
    for (let i = E.length - 1; i >= 0; i--) for (let j = O.length - 1; j >= 0; j--) L[i][j] = E[i] === O[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    return L;
  };
  const L = lcs(E, O);
  const pares = [];
  for (let i = 0, j = 0; i < n && j < m;) {
    if (E[i] === O[j]) { pares.push([i, j]); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++;
  }
  const iguales = pares.length;
  pares.push([n, m]);
  const out = new Array(n);
  let i0 = 0, j0 = 0;
  const dur = oidas.length ? oidas[oidas.length - 1].fin : 0;
  for (const [i1, j1] of pares) {
    if (i1 > i0) {
      const a = j1 > j0 ? oidas[j0].inicio : j0 > 0 ? oidas[j0 - 1].fin : 0;
      const b = j1 > j0 ? oidas[j1 - 1].fin : j1 < m ? oidas[j1].inicio : dur;
      const pesos = escritas.slice(i0, i1).map((w) => Math.max(2, w.length + 1)), tot = pesos.reduce((x, y) => x + y, 0);
      let t = a;
      pesos.forEach((p, q) => { const d = ((b - a) * p) / tot; out[i0 + q] = [t, t + d]; t += d; });
    }
    if (i1 < n) out[i1] = [oidas[j1].inicio, oidas[j1].fin];
    i0 = i1 + 1; j0 = j1 + 1;
  }
  const r3 = (x) => Math.round(x * 1000) / 1000;
  // Whisper escribe las cifras («53 %») y el guion las dice («cincuenta y tres por ciento»): una palabra cuenta como
  // reconocida si coincide con lo dicho o con lo escrito en la frase (texto).
  const T = frases.map((f) => String(f.texto || f.dicho)).flatMap(palabrasDe).map(clave);
  const igualesTexto = lcs(T, O)[0][0];
  const tasa = Math.max(iguales / Math.max(1, n), igualesTexto / Math.max(1, T.length));
  console.log(`voz: ${Math.round(tasa * 100)} % de las palabras reconocidas (dicho ${iguales} de ${n}, escrito ${igualesTexto} de ${T.length})`);
  if (tasa < 0.7) fallo("voz: la transcripción se parece poco al guion; escucha voz/toma.wav antes de seguir. "
    + "La toma ya está pagada: volver a lanzar el script no pide otra (solo --rehacer la pide).");
  toma = { firma, proveedor: "ailab-eleven-v4", tarea, ajustes: V,
    palabras: escritas.map((w, k) => ({ texto: w, inicio: r3(out[k][0]), fin: r3(Math.max(out[k][1], out[k][0] + 0.04)) })) };
  writeFileSync(ftoma, JSON.stringify(toma, null, 2) + "\n");
}

execFileSync("node", [join(RAIZ, "motor", "voz.mjs"), dir], { stdio: "inherit", cwd: RAIZ });
