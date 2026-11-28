// Los subtítulos de la acuarela: escritos a pluma sobre el papel, no en una caja. Instrument Serif cursiva de 84 px
// con cuerpo (un trazo de 2,6 px de la misma tinta la engorda: se lee en el móvil como una plumilla cargada), en
// tinta oscura (#2a1d17) sobre un halo de papel ancho y opaco, para que se lean aunque pasen por encima de una aguada.
// Centrados en la franja de arriba (y 318-482), una o dos líneas, de 2 a 5 palabras por bloque.
// Cada palabra aparece ENTERA cuando se oye (0,05 s antes): la tinta cae y se asienta en 0,1 s (un poco de
// desenfoque y de opacidad que se van), nunca letra a letra. La palabra clave de la frase (clave en guion.json) sale
// en bermellón con un pincelazo debajo que se pinta en 0,3 s cuando ya se lee la palabra.
// Bloques: se parte cada frase buscando bloques de unas 18 letras, en la coma si la hay, sin dejar una palabra corta
// al final de un bloque («y», «de», «el») ni un bloque huérfano de menos de 9 letras («y cinco.»).
// Los carga motor/lib/subtitulos.mjs para los vídeos con "estilo": "acuarela".
import { GlobalFonts, createCanvas } from "@napi-rs/canvas";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = dirname(fileURLToPath(import.meta.url));
GlobalFonts.registerFromPath(join(AQUI, "motor", "fonts", "InstrumentSerif-Italic.ttf"), "Instrument Serif");

const E = {
  tam: 84, linea: 86, cuerpo: 2.6, centro: 540, ancho: 820, y0: 318, y1: 482,
  anticipo: 0.05, entra: 0.1, tinta: "#2a1d17", acento: "#c03d24", papel: "#f3ead9",
  maxPalabras: 5, objetivo: 18,
};
export const franja = null;   // tinta sobre papel con halo propio: se comprueba mirando, no por brillo

const tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const letra = `italic 400 ${E.tam}px "Instrument Serif"`;
// la medida sin depender del contexto de la escena: un lienzo pequeño propio
const MC = createCanvas(8, 8).getContext("2d");
function anchoTexto(s) { MC.font = letra; return MC.measureText(s).width + E.cuerpo; }

// ---------- los bloques ----------
const CORTAS = new Set("a al de del el la los las lo un una unos unas y e o u ni en con por para sin que se su sus mi tu te me le les no ya muy mas".split(" "));
const limpia = (s) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9ñ]/g, "");
const ESP = () => E.tam * 0.24;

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
    if (k > E.maxPalabras || (k > 1 && !lineas(textos.map(anchoTexto), textos))) return Infinity;
    let c = (L - E.objetivo) ** 2 / 40;
    const ult = limpia(textos[k - 1]);
    if (z < n && CORTAS.has(ult)) c += 120;                                    // no acaba en «y», «de», «el»...
    if (L < 9 && n > k) c += 90;                                               // nada huérfano («y cinco.»)
    if (k === 1 && n > 1 && ult.length < 5) c += 60;
    if (z < n && /[,;:]$/.test(textos[k - 1])) c -= 25;                       // mejor partir en la coma
    for (let i = 0; i < k - 1; i++) if (/[,;:]$/.test(textos[i])) c += 30;     // y no saltarla por dentro
    if (ps[k - 1].fin - ps[0].inicio < 0.45 && n > k) c += 25;                 // un bloque que dura un suspiro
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
  const bs = frases.flatMap(partir);
  return bs.map((ps, i) => {
    const sig = bs[i + 1], fin = ps[ps.length - 1].fin, ini = Math.max(0, ps[0].inicio - E.anticipo);
    return { palabras: ps, inicio: ini, fin: sig ? (sig[0].inicio - fin < 0.7 ? Math.max(ini + 0.1, sig[0].inicio - E.anticipo) : fin + 0.5) : Math.min(duracion, fin + 0.8) };
  });
}

function colocar(b) {
  if (b.sitio) return b.sitio;
  const textos = b.palabras.map((w) => w.texto), ws = textos.map(anchoTexto);
  const ls = lineas(ws, textos) || [[0, ws.length]], sitio = [];
  const total = (a, z) => ws.slice(a, z).reduce((s, x, i) => s + x + (i ? ESP() : 0), 0);
  const yb = ls.length === 1 ? (E.y0 + E.y1) / 2 + E.tam * 0.3 : (E.y0 + E.y1) / 2 - E.linea / 2 + E.tam * 0.3;
  ls.forEach(([a, z], j) => { let x = E.centro - total(a, z) / 2; for (let i = a; i < z; i++) { sitio[i] = { x, w: ws[i], y: yb + j * E.linea }; x += ws[i] + ESP(); } });
  return (b.sitio = sitio);
}

export function dibujar(g, t, b) {
  const sitio = colocar(b);
  b.palabras.forEach((w, i) => {
    const t0 = Math.max(w.inicio - E.anticipo, b.inicio), k = tramo(t, t0, t0 + E.entra);
    if (k <= 0) return;
    const s = sitio[i], e = 1 - (1 - k) * (1 - k);
    g.save();
    g.font = letra; g.textAlign = "left"; g.textBaseline = "alphabetic"; g.lineJoin = "round";
    // el halo de papel (ancho y casi opaco: la aguada de debajo se aclara alrededor de la letra)
    g.save(); g.filter = "blur(12px)"; g.strokeStyle = E.papel; g.fillStyle = E.papel; g.globalAlpha = 0.95 * e;
    g.lineWidth = E.tam * 0.55; g.strokeText(w.texto, s.x, s.y); g.restore();
    if (w.clave) {
      const q = tramo(t, t0 + 0.08, t0 + 0.38);
      if (q > 0) {
        g.save(); g.globalAlpha = 0.6; g.strokeStyle = E.acento; g.lineCap = "round"; g.lineWidth = E.tam * 0.1;
        const x1 = s.x - 4 + (s.w + 10) * q;
        g.beginPath(); g.moveTo(s.x - 4, s.y + E.tam * 0.17); g.quadraticCurveTo((s.x + x1) / 2, s.y + E.tam * 0.11, x1, s.y + E.tam * 0.19); g.stroke(); g.restore();
      }
    }
    // la tinta: cae entera y se asienta (el desenfoque y la transparencia se van en 0,1 s)
    if (k < 1) g.filter = `blur(${(3 * (1 - e)).toFixed(2)}px)`;
    g.globalAlpha = 0.25 + 0.75 * e;
    const col = w.clave ? E.acento : E.tinta;
    g.fillStyle = col; g.strokeStyle = col; g.lineWidth = E.cuerpo;
    g.fillText(w.texto, s.x, s.y + 4 * (1 - e)); g.strokeText(w.texto, s.x, s.y + 4 * (1 - e));
    g.restore();
  });
}
