// Los subtítulos de la casa, dibujados encima de cada fotograma: pocas palabras cada vez, arriba; cada palabra
// aparece al decirse (con un desenfoque que se aclara), la que suena en blanco y negrita, las ya dichas en gris, y la
// palabra clave de cada frase dentro de su recuadro azul con dos tiradores, como una selección de texto.
// Las palabras no se mueven al pasar de negrita a gris: cada una tiene su sitio desde que aparece el bloque.
import { GlobalFonts } from "@napi-rs/canvas";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { RAIZ } from "./comun.mjs";

for (const p of ["Medium", "Bold", "ExtraBold"]) GlobalFonts.registerFromPath(join(RAIZ, "letra", `Figtree-${p}.ttf`), "Figtree");
GlobalFonts.registerFromPath(join(RAIZ, "letra", "Poppins-Bold.ttf"), "Poppins");
for (const p of ["latin", "latin-ext"]) GlobalFonts.registerFromPath(join(RAIZ, "letra", `Montserrat-Bold-${p}.woff2`), "Montserrat");

// Cómo van los subtítulos: guion.json "subtitulos", o el de su estilo ("estilo"). Todos los dibuja esta carpeta:
//   arriba     los de la casa (abajo: lo mismo, más abajo)
//   monigotes  1 o 2 palabras en minúscula, sin puntuación, Poppins blanca con contorno oscuro, al 70 % de la altura
//   3d         de 1 a 3 palabras, Montserrat blanca con sombra, en el tercio de abajo
//   no         sin subtítulos
//   <estilo>   los propios de un estilo: estilos/<estilo>/subtitulos.mjs, con
//              bloques(palabras, duracion) -> [{ inicio, fin, ... }], dibujar(g, t, bloque) y franja ([x, y, ancho, alto] o null)
const POR_ESTILO = { monigotes: "monigotes", "explicativo-3d": "3d" };
const PROPIOS = {};
for (const d of readdirSync(join(RAIZ, "estilos"))) {
  const f = join(RAIZ, "estilos", d, "subtitulos.mjs");
  // cada uno por separado: un estilo a medio hacer no puede tumbar a los demás
  if (existsSync(f)) try { PROPIOS[d] = await import(pathToFileURL(f).href); } catch (e) { console.error(`aviso: no se han podido cargar los subtítulos de «${d}»: ${e.message}`); }
}
export const modoSubtitulos = (guion) => guion.subtitulos || (PROPIOS[guion.estilo] ? guion.estilo : POR_ESTILO[guion.estilo]) || "arriba";
// Dónde va el texto (x, y, ancho, alto), para comprobar que se lee; null si lleva contorno o halo y se lee sobre cualquier fondo.
export const franja = (modo) => (PROPIOS[modo] ? PROPIOS[modo].franja ?? null : ["monigotes", "3d", "no"].includes(modo) ? null : modo === "abajo" ? [170, 1200, 740, 164] : [170, 318, 740, 164]);

export const ESTILO = {
  tam: 74, linea: 82, izq: 170, ancho: 740, arriba: 318, abajo: 1200, hueco: 19,
  tinta: "#ffffff", dicha: "#7b818a", marca: "#2f7cf6",
  anticipo: 0.08, // la palabra aparece un poco antes de oírse, para que se lea a tiempo
};
const E = ESTILO;

// Bloques de pocas palabras (6 o 30 letras como mucho), sin mezclar frases.
export function bloques(palabras, duracion, modo = "arriba", tratamiento) {
  if (PROPIOS[modo]) return PROPIOS[modo].bloques(palabras, duracion, tratamiento);
  if (modo === "monigotes") return bloquesMonigotes(palabras);
  if (modo === "3d") return bloques3d(palabras, duracion);
  const bs = [];
  for (const w of palabras) {
    const b = bs[bs.length - 1];
    const largo = b ? b.palabras.map((p) => p.texto).join(" ").length + w.texto.length + 1 : 0;
    if (!b || b.frase !== w.frase || b.palabras.length >= 6 || largo > 30) bs.push({ frase: w.frase, palabras: [w] });
    else b.palabras.push(w);
  }
  bs.forEach((b, i) => {
    b.inicio = Math.max(0, b.palabras[0].inicio - E.anticipo);
    const sig = bs[i + 1];
    b.fin = sig ? Math.min(sig.palabras[0].inicio - E.anticipo, b.palabras[b.palabras.length - 1].fin + 0.6) : duracion;
  });
  return bs;
}

const salir = (u) => 1 - Math.pow(1 - u, 2);                           // power2.out
const rebote = (u) => { const s = 2.5; u -= 1; return u * u * ((s + 1) * u + s) + 1; }; // back.out(2.5)
const tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));

// Dónde va cada palabra de un bloque (se calcula una vez por bloque).
function colocar(g, b, modo) {
  if (b.sitio) return b.sitio;
  g.font = `700 ${E.tam}px Figtree`;
  const anchos = b.palabras.map((w) => g.measureText(w.texto).width);
  const lineas = [[]];
  let usado = 0;
  b.palabras.forEach((w, i) => {
    const extra = (lineas[lineas.length - 1].length ? E.hueco : 0) + anchos[i];
    if (usado + extra > E.ancho && lineas[lineas.length - 1].length) { lineas.push([]); usado = 0; }
    usado += (lineas[lineas.length - 1].length ? E.hueco : 0) + anchos[i];
    lineas[lineas.length - 1].push(i);
  });
  const arriba = modo === "abajo" ? E.abajo : E.arriba, sitio = [];
  lineas.forEach((l, j) => {
    const total = l.reduce((s, i, k) => s + anchos[i] + (k ? E.hueco : 0), 0);
    let x = E.izq + (E.ancho - total) / 2;
    for (const i of l) { sitio[i] = { x, w: anchos[i], y: arriba + j * E.linea }; x += anchos[i] + E.hueco; }
  });
  return (b.sitio = sitio);
}

function redondo(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h - r);
  g.quadraticCurveTo(x + w, y + h, x + w - r, y + h); g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r);
  g.quadraticCurveTo(x, y, x + r, y); g.closePath();
}

function caja(g, s, u) {
  const sx = 0.6 + 0.4 * rebote(u), al = Math.min(1, u * 1.6);
  const l = s.x - 0.14 * E.tam, r = s.x + s.w + 0.14 * E.tam, top = s.y + 0.02 * E.tam, bot = s.y + E.linea + 0.04 * E.tam;
  const cx = (l + r) / 2, w = (r - l) * sx, x0 = cx - w / 2;
  g.save();
  g.globalAlpha = al;
  redondo(g, x0, top, w, bot - top, 10);
  g.fillStyle = "rgba(47,124,246,0.22)"; g.fill();
  redondo(g, x0 + 2, top + 2, w - 4, bot - top - 4, 8);
  g.strokeStyle = E.marca; g.lineWidth = 4; g.stroke();
  for (const [hx, hy] of [[x0 + 2, top + 2], [x0 + w - 2, bot - 2]]) {
    g.beginPath(); g.arc(hx, hy, 9, 0, Math.PI * 2); g.fillStyle = "#ffffff"; g.fill();
    g.beginPath(); g.arc(hx, hy, 6, 0, Math.PI * 2); g.fillStyle = E.marca; g.fill();
  }
  g.restore();
}

// monigotes: 1 o 2 palabras (13 letras como mucho), sin pasar de una frase a otra ni de un signo de puntuación
function bloquesMonigotes(palabras) {
  const bs = [];
  palabras.forEach((w, i) => {
    const b = bs[bs.length - 1], prev = palabras[i - 1];
    const corta = !b || b.palabras.length >= 2 || (b.texto + " " + w.texto).length > 13 || /[.,?!:;]$/.test(prev ? prev.texto : "") || prev.frase !== w.frase;
    if (corta) bs.push({ palabras: [w], texto: w.texto, inicio: w.inicio, fin: w.fin });
    else { b.palabras.push(w); b.texto += " " + w.texto; b.fin = w.fin; }
  });
  bs.forEach((b, i) => { const n = bs[i + 1]; b.fin = n && n.inicio - b.fin < 0.5 ? n.inicio : b.fin + 0.25; });
  return bs;
}
// 3d: de 1 a 3 palabras (18 letras), partiendo en los signos; una palabra corta no se queda sola al final
const CORTAS = new Set("a al de del el la los las lo un una unos unas y e o u ni en con por para sin que se su sus mi tu te me le les no como pero es".split(" "));
function bloques3d(palabras, duracion) {
  const bs = [];
  let cur = [];
  palabras.forEach((w, i) => {
    cur.push(w);
    const texto = cur.map((x) => x.texto).join(" ");
    const signo = /[.,?!;:]$/.test(w.texto), suelta = CORTAS.has(w.texto.toLowerCase()) && i + 1 < palabras.length && cur.length < 4;
    if (signo || ((cur.length >= 3 || texto.length >= 18) && !suelta)) { bs.push(cur); cur = []; }
  });
  if (cur.length) bs.push(cur);
  return bs.map((ps, i) => ({ palabras: ps, texto: ps.map((x) => x.texto).join(" ").replace(/[.,;:]+$/, ""), inicio: ps[0].inicio,
    fin: i + 1 < bs.length ? bs[i + 1][0].inicio : Math.min(duracion, ps[ps.length - 1].fin + 0.3) }));
}
const atras = (u) => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
const minuscula = (s) => s.toLowerCase().replace(/[-\u2013\u2014]/g, " ").replace(/[^\p{L}\p{N}%€$£º°‰ \u00a0]/gu, "").replace(/[ \t\n]+/g, " ").trim();

function dibujarMonigotes(g, t, b) {
  const sc = 0.82 + 0.18 * atras(tramo(t, b.inicio, b.inicio + 0.1)), texto = minuscula(b.texto);
  g.translate(540, 1345); g.scale(sc, sc);
  g.font = "700 70px Poppins"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  g.shadowColor = "rgba(0,0,0,0.55)"; g.shadowBlur = 18; g.shadowOffsetY = 5;
  g.lineWidth = 13; g.strokeStyle = "#111111"; g.strokeText(texto, 0, 0); g.fillStyle = "#ffffff"; g.fillText(texto, 0, 0);
  g.shadowColor = "rgba(0,0,0,0)"; g.fillText(texto, 0, 0);
}
function dibujar3d(g, t, b) {
  g.font = "700 69px Montserrat"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#ffffff";
  // la sombra del estilo, más un halo oscuro cerca de la letra para que se lea sobre el suelo claro del estudio
  for (const [blur, y, a] of [[33, 0, 0.3], [15, 4.5, 0.6], [6, 0, 0.75], [2, 0, 0.75]]) {
    g.shadowColor = `rgba(0,0,0,${a})`; g.shadowBlur = blur; g.shadowOffsetY = y; g.fillText(b.texto, 540, 1490);
  }
  g.shadowColor = "rgba(0,0,0,0)"; g.lineWidth = 0.9; g.strokeStyle = "rgba(0,0,0,0.25)"; g.strokeText(b.texto, 540, 1490);
}

export function dibujarSubtitulos(g, t, bs, modo = "arriba") {
  if (modo === "no") return;
  if (PROPIOS[modo] || modo === "monigotes" || modo === "3d") {
    const b = bs.find((x) => t >= x.inicio && t < x.fin);
    if (!b) return;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.filter = "none";
    (PROPIOS[modo] ? PROPIOS[modo].dibujar : modo === "monigotes" ? dibujarMonigotes : dibujar3d)(g, t, b);
    g.restore();
    return;
  }
  const b = bs.find((x) => t >= x.inicio && t < x.fin);
  if (!b) return;
  const sitio = colocar(g, b, modo);
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = "source-over";
  g.textBaseline = "middle";
  b.palabras.forEach((w, i) => {
    const sale = w.inicio - E.anticipo, u = tramo(t, sale, sale + 0.07);
    if (u <= 0) return;
    const s = sitio[i], sig = b.palabras[i + 1], dicha = !w.clave && sig && t >= sig.inicio - E.anticipo;
    if (w.clave) caja(g, s, tramo(t, sale + 0.07, sale + 0.19));
    g.font = `${dicha ? 500 : 700} ${E.tam}px Figtree`;
    const ancho = dicha ? g.measureText(w.texto).width : s.w;
    g.globalAlpha = salir(u);
    g.filter = u < 1 ? `blur(${(8 * (1 - salir(u))).toFixed(2)}px)` : "none";
    g.shadowColor = "rgba(0,0,0,0.55)"; g.shadowBlur = 14; g.shadowOffsetY = 2;
    g.fillStyle = dicha ? E.dicha : E.tinta;
    g.fillText(w.texto, s.x + (s.w - ancho) / 2, s.y + E.linea / 2);
  });
  g.restore();
}
