#!/usr/bin/env node
// sonido.mjs: hace la pista de efectos del vídeo con lo que dice sonidos.js del proyecto.
import { existsSync, rmSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { argumentos, ayuda, carpetaProyecto, escribirWav, fallo, leerAudio } from "./lib/comun.mjs";
import { SR, catalogo, hayEfectos, huecos, mezclar } from "./lib/mezcla.mjs";
import { hacerMusica, nivelarMusica } from "./lib/musica.mjs";
import { abrir } from "./lib/proyecto.mjs";

ayuda(`
node motor/sonido.mjs <proyecto>

Lee <proyecto>/sonidos.js (cada efecto: en qué segundo, qué sonido, cómo de fuerte) y escribe
<proyecto>/sonidos/efectos.wav, que render.mjs mezcla con la voz. Si sonidos.js exporta también \`musica\` (mira
motor/lib/musica.mjs), escribe sonidos/musica.wav: una música de fondo hecha con código, por debajo de la voz. Dice:
  - cada momento con sonido (los que llevan «que»),
  - los tramos de más de 2 s sin ningún efecto (si en la imagen pasa algo ahí, le falta su sonido),
  - los efectos que caen en un corte (un corte no suena: el sonido va con lo que se mueve).
Los sonidos que hay están en sonidos/ (qué es cada uno, en sonidos/LEEME.md).
`);

const { sueltos } = argumentos();
const dir = carpetaProyecto(sueltos[0]);
if (!hayEfectos(dir)) fallo(`Este proyecto no tiene sonidos.js. Si el vídeo lleva efectos, créalo (mira guia/sonido.md).`);
const proy = await abrir(dir);
const modulo = await import(pathToFileURL(join(dir, "sonidos.js")).href);
let eventos = modulo.default ?? [], musica = modulo.musica;
if (typeof eventos === "function") eventos = eventos(proy.v);
if (typeof musica === "function") musica = musica(proy.v);
if (!Array.isArray(eventos)) fallo("sonidos.js tiene que exportar por defecto una lista de efectos (o una función que la devuelva).");
for (const [i, e] of eventos.entries()) {
  if (typeof e.t !== "number" || !isFinite(e.t)) fallo(`El efecto ${i + 1} (${e.sonido || "?"}) no tiene un segundo t válido.`);
  if (!catalogo()[e.sonido]) fallo(`El efecto ${i + 1} pide «${e.sonido}», que no está en sonidos/. Hay: ${Object.keys(catalogo()).join(", ")}.`);
}
const voz = leerAudio(join(dir, "voz", "voz.wav"), SR);
const { pista, usados } = mezclar(eventos, voz);
escribirWav(join(dir, "sonidos", "efectos.wav"), pista, SR);

let pico = 0;
for (const x of pista) pico = Math.max(pico, Math.abs(x));
for (const e of usados) if (e.que) console.log(`${e.t.toFixed(2).padStart(6)} s  ${e.sonido.padEnd(12)} ${e.que}`);
console.log(`${usados.length} sonidos; pico de los efectos ${(20 * Math.log10(pico + 1e-9)).toFixed(1)} dB → ${join(dir, "sonidos", "efectos.wav")}`);
// la música de fondo (si la hay): a su nivel frente a la voz y apartándose cuando habla
const fm = join(dir, "sonidos", "musica.wav");
if (Array.isArray(musica) && musica.length) {
  let m;
  try { m = nivelarMusica(hacerMusica(musica, voz.length / SR), voz, modulo.nivelMusica ?? -14); }
  catch (e) { fallo(`sonidos.js: ${e.message}`); }
  escribirWav(fm, m, SR);
  console.log(`música: ${musica.map((x) => `${x.tipo} ${x.desde.toFixed(2)}${x.hasta ? "–" + x.hasta.toFixed(2) : ""}`).join(", ")} → ${fm}`);
} else if (existsSync(fm)) { rmSync(fm); console.log("sin música (quitada la de antes)"); }
const hs = huecos(pista, 2);
if (hs.length) console.log("Sin ningún efecto más de 2 s: " + hs.map(([a, b]) => `${a.toFixed(1)}–${b.toFixed(1)} s`).join(", ") + ". Si ahí se mueve algo, le falta su sonido.");
const cortes = proy.planos.slice(1).filter((p) => p.entrada !== "sigue").map((p) => p.desde);
for (const e of usados) for (const c of cortes) if (Math.abs(e.t - c) < 0.08) console.log(`  aviso: «${e.sonido}» en ${e.t.toFixed(2)} s cae en el corte de ${c.toFixed(2)} s: el corte no suena.`);
