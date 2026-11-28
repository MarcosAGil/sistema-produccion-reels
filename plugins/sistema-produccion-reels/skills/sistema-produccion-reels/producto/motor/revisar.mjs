#!/usr/bin/env node
// revisar.mjs: todo lo que hay que mirar antes de enseñar el vídeo, en un minuto y sin renderizarlo.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { argumentos, ayuda, carpetaProyecto, leerAudio } from "./lib/comun.mjs";
import { preparar } from "./lib/cuadro.mjs";
import { guardar, hoja, reparto } from "./lib/hojas.mjs";
import { cortes, lineaDeMovimiento, subtituloSobreClaro } from "./lib/medidas.mjs";
import { SR, hayEfectos, huecos, mezclar } from "./lib/mezcla.mjs";
import { abrir } from "./lib/proyecto.mjs";
import { CORTE } from "./lib/voz-actual.js";
import { fueraDeZona, juntarPorZona } from "./lib/zona.mjs";

ayuda(`
node motor/revisar.mjs <proyecto> [--hasta s]

Hace dos hojas y lo dice todo en texto. Mira las dos hojas enteras, siempre:
  revisar/frases.jpg   cada frase de su primera palabra a la última: ¿se ve lo que dice, grande, y se mueve?
  revisar/cortes.jpg   cada cambio de plano, de 0,6 s antes a 0,4 s después: ¿lo de antes ha acabado? ¿se entiende lo nuevo?
Y avisa de:
  - un corte que llega con lo de antes aún en movimiento (se siente cortado a medias),
  - un corte entre dos planos que se parecen (si es el mismo sitio, que la cámara vaya; si no, que se note el cambio),
  - un plano que dura menos de 1,2 s (no da tiempo a verlo),
  - un corte que llega con su palabra o tarde (tiene que llegar 0,22 s antes: justo en la palabra se siente tarde),
  - la imagen casi quieta 2 s o más seguidos (si no es el respiro de lo que remata, ahí falta algo que pase con la voz),
  - un texto del dibujo donde lo tapa Instagram (arriba, abajo o en la columna de botones),
  - el subtítulo sobre un fondo casi blanco (no se lee),
  - los huecos sin sonido y los sonidos que caen en un corte.
Nada de esto es una nota: es dónde mirar. Arregla lo que veas mal, no el número.
--hasta: solo hasta ese segundo (para el hook).
`);

const { sueltos, op } = argumentos();
const dir = carpetaProyecto(sueltos[0]);
const proy = await abrir(dir);
if (op.hasta) { proy.duracion = Math.min(proy.duracion, Number(op.hasta)); proy.planos = proy.planos.filter((p) => p.desde < proy.duracion); }
const est = preparar(proy), v = proy.v;
const t0 = Date.now();

// --- las hojas
const fs = v.frases.filter((f) => f.inicio < proy.duracion), ts = [];
for (const f of fs) reparto(f.palabras[0].inicio, Math.min(proy.duracion - 0.01, f.palabras[f.palabras.length - 1].fin), 6).forEach((t, i) => ts.push(i ? t : { t, marca: `${f.n}: ${t.toFixed(2)}` }));
const hf = guardar(hoja(proy, est, ts, { ancho: 150, columnas: 6, titulo: "Cada frase, de su primera palabra a la última" }), join(dir, "revisar", "frases.jpg"));
const tc = [];
for (const p of proy.planos.slice(1)) for (let k = -9; k <= 6; k++) { const t = p.desde + k / 15; tc.push(k === 0 ? { t, marca: `corte ${p.entrada}` } : t); }
const hc = tc.length ? guardar(hoja(proy, est, tc, { ancho: 120, columnas: 16, titulo: "Cada cambio de plano: de 0,6 s antes a 0,4 s después (a 15 fps)" }), join(dir, "revisar", "cortes.jpg")) : null;

// --- los planos y sus cortes
// la palabra a la que va cada corte: la de su desde si es una palabra; si no, la primera que empieza en él o después (un
// corte que llega unas centésimas tarde también cuenta como suyo)
const suPalabra = (p) => (typeof p.desdeDicho === "string" ? v.palabra(p.desdeDicho) : v.palabras.find((w) => w.inicio >= p.desde - 0.03));
console.log(`${proy.planos.length} planos, ${proy.duracion.toFixed(2)} s:`);
for (const [i, p] of proy.planos.entries()) {
  const w = i ? suPalabra(p) : null, antes = w ? `  ${(w.inicio - p.desde).toFixed(2)} s antes de «${w.texto}»` : "";
  console.log(`  ${p.id.padEnd(22)} ${p.desde.toFixed(2).padStart(6)}–${p.hasta.toFixed(2).padEnd(6)} ${(p.hasta - p.desde).toFixed(1).padStart(4)} s  ${p.entrada}${antes}`);
}
const avisos = [];
for (const c of cortes(proy, est)) {
  const lugar = `corte ${c.n} (${c.de} → ${c.a}, ${c.t.toFixed(2)} s)`;
  if (c.entrada === "sigue") { if (c.salto.media > 2.5) avisos.push(`${lugar}: es «sigue» pero la imagen salta (${c.salto.media.toFixed(1)}): de un plano al otro no debería notarse nada. Mira ver.mjs corte ${c.n}.`); continue; }
  const barrido = c.entrada === "barrido"; // el barrido de la escena se mueve a propósito de un plano al otro
  if (!barrido && c.alFinal.parte > 0.05 && c.alFinal.media > 3 && c.entrada !== "fundido") avisos.push(`${lugar}: lo de antes aún se mueve al cortar (en la última décima cambia el ${(100 * c.alFinal.parte).toFixed(0)} % de la pantalla): se verá cortado a medias. Que su acción acabe y la imagen repose un momento antes del corte, o corta más tarde, en otra palabra.`);
  if (!barrido && c.salto.media < 20 && c.entrada !== "fundido") avisos.push(`${lugar}: el último fotograma de antes y el primero de después se parecen (${c.salto.media.toFixed(1)}): parece un salto dentro del mismo sitio. Si es el mismo sitio, no cortes: que la cámara vaya de un encuadre al otro dentro de un solo plano. Si es otro sitio, que se vea distinto desde su primer fotograma.`);
  const w = suPalabra(proy.planos[c.n]), adelanto = w ? w.inicio - c.t : null;
  if ((c.entrada === "corte" || c.entrada === "fundido") && adelanto !== null && adelanto < CORTE - 0.1)
    avisos.push(`${lugar}: ${adelanto < 0 ? `llega ${(-adelanto).toFixed(2)} s después de que empiece` : `llega solo ${adelanto.toFixed(2)} s antes de`} «${w.texto}»: se sentirá tarde. Que llegue ${CORTE.toFixed(2)} s antes (desde: "${w.texto}" en los planos, v.corte("${w.texto}") o v.frase(n).corte en las escenas).`);
  if (c.dura < 1.2) avisos.push(`${lugar}: el plano nuevo dura ${c.dura.toFixed(2)} s; no da tiempo a verlo. Dale una frase entera o déjalo dentro del plano de antes.`);
  if (c.durabaAntes < 1.2) avisos.push(`${lugar}: el plano de antes solo duraba ${c.durabaAntes.toFixed(2)} s.`);
}

// --- lo que se mueve, segundo a segundo
const { linea, quietos } = lineaDeMovimiento(proy, est);
console.log(`Segundo a segundo, lo que se mueve (. casi nada, - poco, = algo, # grande, | corte):\n  ${linea}`);
if (quietos.length) avisos.push(`Casi quieto 2 s o más: ${quietos.map(([a, b]) => `${a.toFixed(1)}–${b.toFixed(1)} s`).join(", ")}. Si no es el respiro de lo que remata, ahí falta algo que pase con la voz (que entre, cambie o se mueva lo que se dice). Un empuje de cámara que no se nota cuenta como quieto: que se vea (un 15 % o más) o corta.`);

// --- los textos donde los tapa Instagram
for (const z of juntarPorZona(fueraDeZona(proy, est))) {
  const lista = z.textos.slice(0, 6).map((x) => `«${x}»`).join(", ") + (z.textos.length > 6 ? ` y ${z.textos.length - 6} más` : "");
  avisos.push(`Texto ${z.zona} de ${z.desde.toFixed(1)} a ${z.hasta.toFixed(1)} s (${lista}): ahí lo tapa Instagram. Si se lee y cuenta, llévalo dentro (entre y 270 y 1440, y a la izquierda de x 950 desde y 1050); si solo pasa de largo con la cámara, déjalo.`);
}
const src = join(dir, "video", "escena", "src");
if (proy.escena && existsSync(src) && readdirSync(src).some((f) => /\.m?js$/.test(f) && /from\s+["'][^"']*three/.test(readFileSync(join(src, f), "utf8"))))
  console.log("Los textos pegados a un objeto 3D (una textura) no se miden para la zona segura: míralos en las hojas.");

// --- el subtítulo
const claros = subtituloSobreClaro(proy, est);
if (claros.length) avisos.push(`El subtítulo va sobre un fondo casi blanco en ${claros.map(([a, b]) => `${a.toFixed(1)}–${b.toFixed(1)} s`).join(", ")}: no se leerá. Oscurece esa franja (un velo suave arriba) o mueve lo claro.`);

// --- el sonido
if (hayEfectos(dir)) {
  let ev = (await import(pathToFileURL(join(dir, "sonidos.js")).href)).default;
  if (typeof ev === "function") ev = ev(v);
  const { pista, usados } = mezclar(ev, leerAudio(join(dir, "voz", "voz.wav"), SR));
  const hs = huecos(pista, 2).filter(([a]) => a < proy.duracion);
  if (hs.length) avisos.push(`Sin ningún efecto más de 2 s: ${hs.map(([a, b]) => `${a.toFixed(1)}–${b.toFixed(1)} s`).join(", ")}. Si ahí se mueve algo, le falta su sonido.`);
  const cs = proy.planos.slice(1).filter((p) => p.entrada !== "sigue").map((p) => p.desde);
  for (const e of usados) for (const c of cs) if (Math.abs(e.t - c) < 0.08) avisos.push(`El sonido «${e.sonido}» de ${e.t.toFixed(2)} s cae en el corte de ${c.toFixed(2)} s: el corte no suena; ponlo en lo que se mueve.`);
  if (!existsSync(join(dir, "sonidos", "efectos.wav"))) avisos.push("Aún no hay pista de efectos: node motor/sonido.mjs " + dir);
}

console.log(avisos.length ? "\nPara mirar:\n" + avisos.map((a) => "  - " + a).join("\n") : "\nNada que avisar. Aun así, mira las dos hojas enteras.");
console.log(`\nMira las hojas, a tamaño completo:\n  ${hf}${hc ? "\n  " + hc : ""}\n(${((Date.now() - t0) / 1000).toFixed(0)} s)`);
