#!/usr/bin/env node
// sinvoz.mjs: los tiempos de un vídeo SIN pedir la voz, para dibujar y probar antes de gastar en ella.
import { createHash } from "node:crypto";
import { join } from "node:path";
import { argumentos, ayuda, carpetaProyecto, escribirJson, escribirWav, fallo, leerJson, r3 } from "./lib/comun.mjs";
import { clave } from "./lib/voz-actual.js";

ayuda(`
node motor/sinvoz.mjs <proyecto> [--ritmo 1]

Lee las frases de guion.json y escribe, sin llamar a ningún servicio y sin coste:
  voz/tiempos.json   cuándo empezaría y acabaría cada frase y cada palabra, a ritmo de habla normal
  voz/voz.wav        silencio de esa duración
Con eso funcionan ver, revisar y render igual que con la voz de verdad: sirve para probar un look o dibujar un borrador.
Cuando se pida la voz (motor/voz.mjs o estilos/kit/voz-ailab.mjs), sus tiempos sustituyen a estos: los planos que usan
palabras ("desde: palabra", v.t("palabra")) se recolocan solos.
--ritmo: 1 es el normal (unas 2,7 palabras por segundo); 1.2, más rápido; 0.8, más lento.
`);

const COLA = 0.8, PAUSA_FRASE = 0.32, PAUSA_COMA = 0.14;
const { sueltos, op } = argumentos();
const dir = carpetaProyecto(sueltos[0]);
const guion = leerJson(join(dir, "guion.json"));
const frases = (guion.frases || fallo("guion.json no tiene «frases».")).filter((f) => String(f.texto || "").trim());
if (!frases.length) fallo("guion.json no tiene ninguna frase con texto.");
const ritmo = Math.max(0.4, Number(op.ritmo) || 1);
// Las palabras de un texto; un signo suelto («60 %», «5 €») va pegado a la de antes, como en voz.mjs.
const palabrasDe = (s) => String(s).split(/\s+/).reduce((ws, w) => {
  if (w.replace(/[^\p{L}\p{N}]/gu, "").length) ws.push(w);
  else if (ws.length && /[%€$£º°‰]/u.test(w)) ws[ws.length - 1] += " " + w;
  return ws;
}, []);

const pal = [], fs = [];
let t = 0;
frases.forEach((f, i) => {
  const ws = palabrasDe(f.texto), a = t;
  ws.forEach((w) => {
    const letras = w.replace(/[^\p{L}\p{N}]/gu, "").length;
    const d = (0.09 + 0.052 * Math.min(letras, 12)) / ritmo;
    pal.push({ texto: w, inicio: r3(t), fin: r3(t + d), frase: i + 1, clave: !!f.clave && clave(w) === clave(f.clave) });
    t += d + 0.03 / ritmo + (/[,;:]$/.test(w) ? PAUSA_COMA / ritmo : 0);
  });
  const b = pal[pal.length - 1].fin;
  fs.push({ n: i + 1, texto: f.texto, clave: f.clave || null, inicio: r3(a), fin: r3(b) });
  t = b + PAUSA_FRASE / ritmo;
});
for (const f of fs) if (f.clave && !pal.some((w) => w.frase === f.n && w.clave)) console.log(`  aviso: la clave «${f.clave}» no está en la frase ${f.n}.`);
const total = r3(pal[pal.length - 1].fin + COLA);
const firma = "sinvoz-" + createHash("sha1").update(JSON.stringify([ritmo, frases.map((f) => f.texto)])).digest("hex").slice(0, 8);
escribirJson(join(dir, "voz", "tiempos.json"), { firma, sinVoz: true, duracion: total, frases: fs, palabras: pal });
escribirWav(join(dir, "voz", "voz.wav"), new Float32Array(Math.round(total * 48000)), 48000);

console.log(`sin voz: ${join(dir, "voz", "tiempos.json")} (${total.toFixed(2)} s, ${fs.length} frases, ${pal.length} palabras)`);
for (const f of fs) console.log(`${String(f.n).padStart(2)} ${f.inicio.toFixed(2).padStart(6)}–${f.fin.toFixed(2).padEnd(6)} ${pal.filter((w) => w.frase === f.n).map((w) => `${w.texto}@${w.inicio.toFixed(2)}`).join(" ")}`);
