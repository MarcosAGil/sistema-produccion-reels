// Los subtítulos del look «plano»: son notas del plano. Arriba, una caja de nota azul con doble filete blanco, una celda
// con el número de la frase (52 px, sin rótulos diminutos) y el texto rotulado con la misma letra de un trazo que el
// dibujo (src/letra.js), con mayúsculas de 50 px de alto (como una letra de 70 px) y trazo de 5,6 px.
// Cada palabra sale ENTERA al decirse (0,05 s antes): aparece de una vez y se asienta en 0,08 s (de transparente a
// llena), sin barrido ni plumín: nunca a trozos («UNE», «PAI»). La palabra clave de la frase se subraya con doble raya.
// Bloques: se parte cada frase buscando bloques de unas 18 letras, en la coma si la hay, sin dejar una palabra corta
// al final de un bloque ni un bloque huérfano de menos de 9 letras; una o dos líneas.
// La carga motor/lib/subtitulos.mjs para los vídeos con "estilo": "plano".
import { GlobalFonts } from "@napi-rs/canvas";
import { fileURLToPath } from "node:url";
import { rotulo, medida } from "./motor/src/letra.js";

GlobalFonts.registerFromPath(fileURLToPath(new URL("./motor/fonts/jetbrains-mono-latin-500-normal.woff2", import.meta.url)), "JetBrains Mono");

const E = {
  x: 84, y: 320, w: 912, h: 160,         // la caja de la nota (dentro de la franja y 318-482)
  celda: 96,                             // la celda del número de la frase
  tam: 50, interlinea: 1.56, peso: 5.6,  // alto de la mayúscula, separación de líneas y grosor del trazo
  tinta: "#F3F8FD", dicha: "#C9DAF0", caja: "rgba(13,34,82,0.88)", anticipo: 0.05, entra: 0.08,
  maxPalabras: 5, objetivo: 18,
};
E.ancho = E.w - E.celda - 52;
// dónde va el texto, para que revisar.mjs compruebe que se lee
export const franja = [E.x, 318, E.w, 164];

const tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const CORTAS = new Set("a al de del el la los las lo un una unos unas y e o u ni en con por para sin que se su sus mi tu te me le les no ya muy mas".split(" "));
const limpia = (s) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9ñ]/g, "");
const ESP = () => (E.tam / 6) * 3.3;
const ancho = (s) => medida(s, E.tam).w;

// en una o dos líneas, la más pareja, sin acabar la primera en una palabra corta; null si no cabe
function lineas(ws, textos) {
  const total = (a, z) => ws.slice(a, z).reduce((s, x, i) => s + x + (i ? ESP() : 0), 0);
  if (total(0, ws.length) <= E.ancho) return [[0, ws.length]];
  let mejor = null, m = 1e9;
  for (let k = 1; k < ws.length; k++) {
    const a = total(0, k), b = total(k, ws.length);
    if (a > E.ancho || b > E.ancho) continue;
    const c = Math.abs(a - b) + (CORTAS.has(limpia(textos[k - 1])) ? 400 : 0);
    if (c < m) { m = c; mejor = [[0, k], [k, ws.length]]; }
  }
  return mejor;
}

function partir(ws) {
  const n = ws.length, best = Array(n + 1).fill(Infinity), de = Array(n + 1).fill(0);
  best[0] = 0;
  const coste = (a, z) => {
    const ps = ws.slice(a, z), k = ps.length, textos = ps.map((w) => w.texto), L = textos.join(" ").length;
    if (k > E.maxPalabras || (k > 1 && !lineas(textos.map(ancho), textos))) return Infinity;
    let c = (L - E.objetivo) ** 2 / 40;
    const ult = limpia(textos[k - 1]);
    if (z < n && CORTAS.has(ult)) c += 120;
    if (L < 9 && n > k) c += 90;
    if (k === 1 && n > 1 && ult.length < 5) c += 60;
    if (z < n && /[,;:]$/.test(textos[k - 1])) c -= 25;
    for (let i = 0; i < k - 1; i++) if (/[,;:]$/.test(textos[i])) c += 30;
    if (ps[k - 1].fin - ps[0].inicio < 0.45 && n > k) c += 25;
    return c;
  };
  for (let z = 1; z <= n; z++) for (let a = Math.max(0, z - E.maxPalabras); a < z; a++) {
    const c = best[a] + coste(a, z);
    if (c < best[z]) { best[z] = c; de[z] = a; }
  }
  const out = [];
  for (let z = n; z > 0; z = de[z]) out.unshift(ws.slice(de[z], z));
  return out;
}

export function bloques(palabras, duracion) {
  const frases = [];
  for (const w of palabras) { const f = frases[frases.length - 1]; if (f && f[0].frase === w.frase) f.push(w); else frases.push([w]); }
  const bs = [];
  frases.forEach((ws) => partir(ws).forEach((ps, j) => bs.push({ frase: ps[0].frase, palabras: ps, primero: j === 0 })));
  bs.forEach((b, i) => {
    b.inicio = Math.max(0, b.palabras[0].inicio - E.anticipo);
    const sig = bs[i + 1];
    b.fin = sig ? Math.min(sig.palabras[0].inicio - E.anticipo, b.palabras[b.palabras.length - 1].fin + 0.7) : duracion;
    // la caja sigue entre bloques de la misma frase; se dibuja con su filete solo al empezar la frase
    if (sig && sig.frase === b.frase) b.fin = sig.palabras[0].inicio - E.anticipo;
  });
  return bs;
}

function colocar(b) {
  if (b.sitio) return b.sitio;
  const textos = b.palabras.map((w) => w.texto), ws = textos.map(ancho);
  const ls = lineas(ws, textos) || [[0, ws.length]], sitio = [];
  const x0 = E.x + E.celda + 26, il = E.tam * E.interlinea, alto = (ls.length - 1) * il, yc = E.y + E.h / 2 - alto / 2;
  ls.forEach(([a, z], j) => { let x = x0; for (let i = a; i < z; i++) { sitio[i] = { x, y: yc + j * il, w: ws[i] }; x += ws[i] + ESP(); } });
  return (b.sitio = sitio);
}

function caja(g, k, n) {
  const { x, y, w, h } = E;
  g.save();
  g.globalAlpha = Math.min(1, k * 2);
  g.fillStyle = E.caja; g.fillRect(x, y, w, h);
  g.restore();
  // el doble filete se dibuja de izquierda a derecha
  g.save(); g.strokeStyle = E.tinta; g.lineCap = "butt";
  const lado = (ins, gr) => {
    g.lineWidth = gr; g.beginPath();
    const L = (w - 2 * ins) * k;
    g.moveTo(x + ins, y + ins); g.lineTo(x + ins + L, y + ins);
    g.moveTo(x + ins, y + h - ins); g.lineTo(x + ins + L, y + h - ins);
    g.moveTo(x + ins, y + ins); g.lineTo(x + ins, y + ins + (h - 2 * ins) * Math.min(1, k * 3));
    if (k >= 1) { g.moveTo(x + w - ins, y + ins); g.lineTo(x + w - ins, y + h - ins); }
    g.stroke();
  };
  lado(0, 3); lado(8, 1.3);
  if (k > 0.3) { g.lineWidth = 2; g.beginPath(); g.moveTo(x + E.celda, y + 8); g.lineTo(x + E.celda, y + 8 + (h - 16) * tramo(k, 0.3, 1)); g.stroke(); }
  g.restore();
  // el número de la frase, solo y grande (el rótulo «NOTA» de 15 px no se leía en el móvil)
  if (k > 0.5) rotulo(g, String(n), x + E.celda / 2, y + h / 2, { tam: 52, alinea: "center", color: E.tinta, u: 1, peso: 5.2, plumin: false, alfa: tramo(k, 0.5, 0.8) });
}

export function dibujar(g, t, b) {
  // la caja de una frase nueva se redibuja justo desde el corte (0,22 s antes de la palabra) y no antes: si empezara
  // antes, el plano de antes cambiaría en su última décima y el corte se vería a medias
  // (la primera del vídeo ya está entera en el fotograma 0)
  const k = !b.primero ? 1 : b.inicio < 0.2 ? tramo(t, -0.3, 0) : tramo(t, b.inicio - 0.14, b.inicio + 0.12);
  caja(g, k, b.frase);
  const sitio = colocar(b);
  b.palabras.forEach((w, i) => {
    // cada palabra sale ENTERA de una vez y se asienta en 0,08 s: la nota se lee al decirse, nunca a trozos.
    // El plumín y la letra a letra son para el dibujo, no para el subtítulo.
    const sale = w.inicio - E.anticipo, u = tramo(t, sale, sale + E.entra);
    if (t < sale) return;
    const s = sitio[i], sig = b.palabras[i + 1], dicha = !w.clave && sig && t >= sig.inicio - E.anticipo;
    rotulo(g, w.texto, s.x, s.y, { tam: E.tam, color: dicha ? E.dicha : E.tinta, u: 1, alfa: 0.25 + 0.75 * u, peso: E.peso, sangrado: 0.16, plumin: false });
    if (w.clave) {
      const v = tramo(t, sale + 0.12, sale + 0.42);
      if (v > 0) {
        g.save(); g.strokeStyle = E.tinta; g.lineCap = "round";
        for (const [dy, gr] of [[E.tam * 0.66, 3.4], [E.tam * 0.66 + 8, 1.6]]) { g.lineWidth = gr; g.beginPath(); g.moveTo(s.x - 4, s.y + dy); g.lineTo(s.x - 4 + (s.w + 8) * v, s.y + dy); g.stroke(); }
        g.restore();
      }
    }
  });
}
