#!/usr/bin/env node
// comparar.mjs: una referencia y el fotograma de un proyecto, lado a lado a la misma altura, con una rejilla del 10 % y
// sus medidas en números (paleta, luz, vacío, línea, grano). Es el paso 5 de estilos/NUEVO-LOOK.md: se iguala por
// proporciones, trazo y paleta, no píxel a píxel. Adaptado de tools/compare.mjs del plugin animate (MIT, aviso en
// LICENCIA-animate.txt). El fotograma se dibuja como en motor/ver.mjs (vale para planos de lienzo y para escenas).
import { createCanvas } from "@napi-rs/canvas";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { argumentos, ayuda, carpetaProyecto, fallo } from "../../../motor/lib/comun.mjs";
import { dibujar, preparar } from "../../../motor/lib/cuadro.mjs";
import { abrir } from "../../../motor/lib/proyecto.mjs";
import { aLienzo, deLienzo, distancia, leerImagen, medir, paleta, recorte, trozo } from "./lib.mjs";

ayuda(`
node estilos/kit/medir/comparar.mjs <referencia.png|jpg> <proyecto> <segundo> [--salida f.jpg] [opciones]

Dibuja el fotograma de ese segundo del proyecto y lo pone al lado de la referencia, a la misma altura, con una rejilla
de proporciones del 10 % encima de las dos y la paleta de cada una debajo. Imprime las dos paletas y las demás medidas
(luz, vacío, línea a 1080 de ancho, grano) para compararlas en números, y lo lejos que está cada color de la
referencia del más parecido nuestro.
  --salida f.jpg            dónde se guarda (si no, <proyecto>/revisar/comparar-<segundo>.jpg)
  --recorte x,y,an,al       el trozo de la referencia que se compara (en px de la referencia; por ejemplo una figura)
  --recorte-nuestro x,y,an,al   el trozo de nuestro fotograma (en px del vídeo, 1080 × 1920), para medir lo mismo
  --recortar-bordes         quita antes los bordes lisos de la referencia (las franjas de una captura)
  --sin-subtitulos          nuestro fotograma sin subtítulos (si la referencia no los lleva)
  --sin-rejilla             sin la rejilla
  --apertura 01-algo        con esa apertura del hook, como ver.mjs
Orden para mirar: proporciones en la rejilla (tamaño de la cosa, márgenes, grosor de línea respecto a la cosa), los
números de la paleta, la textura y la letra. Repite hasta que lo que difiere sea a propósito.
`);

const { sueltos, op } = argumentos();
const [fref, nombreProy, seg] = sueltos;
if (!fref || !existsSync(fref)) fallo("Falta la referencia (una imagen png, jpg o webp). Mira --ayuda.");
const dir = carpetaProyecto(nombreProy);
const t = Number(seg);
if (seg == null || !Number.isFinite(t)) fallo("Falta el segundo del proyecto que se compara (por ejemplo 2.4).");
const caja = (s, que) => { const v = String(s).split(",").map(Number); if (v.length !== 4 || v.some((x) => !Number.isFinite(x))) fallo(`${que}: x,y,ancho,alto`); return v; };

// La referencia (recortada si se pide)
let ref = await leerImagen(fref, 4000);
if (op["recortar-bordes"]) ref = trozo(ref, recorte(ref));
if (op.recorte) ref = trozo(ref, caja(op.recorte, "--recorte"));

// Nuestro fotograma
const proy = await abrir(dir, { apertura: op.apertura ? String(op.apertura) : null });
if (t < 0 || t > proy.duracion) fallo(`El proyecto dura ${proy.duracion.toFixed(2)} s: pide un segundo entre 0 y eso.`);
const est = preparar(proy);
const lienzo = dibujar(proy, est, Math.min(t, proy.duracion - 1 / 120), { subtitulos: !op["sin-subtitulos"] });
const nuestro = deLienzo(lienzo, op["recorte-nuestro"] ? caja(op["recorte-nuestro"], "--recorte-nuestro") : null);
proy.escena?.cerrar?.();

// Las medidas
const mr = medir(ref, { top: 6 }), mn = medir(nuestro, { top: 6 });
const amplia = paleta(nuestro, 32);   // para buscar el más parecido también entre los colores que ocupan poco

// La hoja: las dos a la misma altura, la rejilla, y la paleta de cada una debajo
const HH = 960, rw = Math.round(ref.ancho * HH / ref.alto), fw = Math.round(nuestro.ancho * HH / nuestro.alto), SEP = 24, CAB = 46, PAL = 92;
const c = createCanvas(rw + fw + SEP * 3, CAB + HH + PAL + SEP), g = c.getContext("2d");
g.fillStyle = "#222"; g.fillRect(0, 0, c.width, c.height);
g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high";
g.drawImage(aLienzo(ref), SEP, CAB, rw, HH);
g.drawImage(aLienzo(nuestro), SEP * 2 + rw, CAB, fw, HH);
g.fillStyle = "#ddd"; g.font = "700 22px Figtree"; g.textBaseline = "alphabetic";
g.fillText("referencia", SEP, 32);
g.fillText(`nuestro · ${proy.dir.split("/").pop()} · ${t} s`, SEP * 2 + rw, 32);
if (!op["sin-rejilla"]) {
  g.strokeStyle = "rgba(255,0,80,0.4)"; g.lineWidth = 1; g.beginPath();
  for (const [x0, w] of [[SEP, rw], [SEP * 2 + rw, fw]]) for (let k = 1; k < 10; k++) {
    g.moveTo(Math.round(x0 + (w * k) / 10) + 0.5, CAB); g.lineTo(Math.round(x0 + (w * k) / 10) + 0.5, CAB + HH);
    g.moveTo(x0, Math.round(CAB + (HH * k) / 10) + 0.5); g.lineTo(x0 + w, Math.round(CAB + (HH * k) / 10) + 0.5);
  }
  g.stroke();
}
for (const [x0, w, pal] of [[SEP, rw, mr.paleta], [SEP * 2 + rw, fw, mn.paleta]]) {
  const y = CAB + HH + 12, total = pal.reduce((a, p) => a + p.pct, 0);
  let x = x0;
  for (const p of pal) {
    const ww = Math.max(2, (w * p.pct) / total);
    g.fillStyle = p.hex; g.fillRect(x, y, ww, 40);
    g.strokeStyle = "#555"; g.strokeRect(x + 0.5, y + 0.5, ww - 1, 39);
    x += ww;
  }
  g.fillStyle = "#ccc"; g.font = "600 14px Figtree";
  g.fillText(pal.slice(0, 4).map((p) => `${p.hex} ${p.pct}%`).join("  "), x0, y + 62);
}
const salida = resolve(op.salida ? String(op.salida) : join(dir, "revisar", `comparar-${t}.jpg`));
mkdirSync(dirname(salida), { recursive: true });
writeFileSync(salida, /\.png$/i.test(salida) ? c.toBuffer("image/png") : c.toBuffer("image/jpeg", 90));

// En números
const L = [];
const pal = (p) => p.map((x) => `${x.hex} ${x.pct}%`).join(" · ");
L.push(`comparar: ${salida}`);
L.push(`  tamaños   ref ${ref.ancho}×${ref.alto} (${(ref.ancho / ref.alto).toFixed(3)})   nuestro ${nuestro.ancho}×${nuestro.alto} (${(nuestro.ancho / nuestro.alto).toFixed(3)})`);
L.push(`  paleta ref    : ${pal(mr.paleta)}`);
L.push(`  paleta nuestra: ${pal(mn.paleta)}`);
let suma = 0, pesos = 0;
L.push("  cada color de la referencia y el más parecido de nuestros 32 más frecuentes (distancia RGB: < 20 igual a la vista, < 45 cerca, más: distinto):");
for (const p of mr.paleta) {
  const q = amplia.reduce((m, x) => (distancia(x.rgb, p.rgb) < distancia(m.rgb, p.rgb) ? x : m));
  const d = distancia(q.rgb, p.rgb); suma += d * p.pct; pesos += p.pct;
  L.push(`    ${p.hex} (${String(p.pct).padStart(4)} %) → ${q.hex} (${String(q.pct).padStart(4)} %)  distancia ${d.toFixed(0)}`);
}
L.push(`  distancia media de paleta (pesada por el %): ${(suma / pesos).toFixed(0)}`);
const ac = (m) => m.acentos.familias.slice(0, 3).map((a) => `${a.nombre} ${a.puro} (${a.pct} %)`).join(", ") || "ninguno";
L.push(`  acentos   ref ${ac(mr)}   |   nuestro ${ac(mn)}`);
L.push(`  luz       ref brillo ${mr.luz.media}, contraste ${mr.luz.contraste}   |   nuestro brillo ${mn.luz.media}, contraste ${mn.luz.contraste}`);
const cc = (m) => (m.caja_contenido_pct ? `x ${m.caja_contenido_pct.x0}-${m.caja_contenido_pct.x1} %, y ${m.caja_contenido_pct.y0}-${m.caja_contenido_pct.y1} %` : "sin contenido");
L.push(`  vacío     ref ${mr.vacio_pct} % (contenido en ${cc(mr)})   |   nuestro ${mn.vacio_pct} % (${cc(mn)})`);
const li = (m) => (m.linea.px ? `${m.linea.px_1080} px a 1080 (de ${m.linea.rango_1080[0]} a ${m.linea.rango_1080[1]})` : `sin medir (${m.linea.motivo})`);
L.push(`  línea     ref ${li(mr)}   |   nuestro ${li(mn)}`);
L.push(`  grano     ref ${mr.grano ? `${mr.grano.valor} (${mr.grano.lectura})` : "sin medir"}   |   nuestro ${mn.grano ? `${mn.grano.valor} (${mn.grano.lectura})` : "sin medir"}`);
L.push("  La línea a 1080 supone que cada imagen llena el ancho del vídeo: con un recorte, compara trozos del mismo tamaño.");
console.log(L.join("\n"));
process.exit(0);
