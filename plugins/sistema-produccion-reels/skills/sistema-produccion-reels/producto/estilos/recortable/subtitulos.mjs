// Los subtítulos de recortable: una tira de papel crema rasgada, un poco torcida y pegada con cinta, en el tercio de
// abajo (centrada en y 1345, de y 1294 a 1396, encima de lo que tapa Instagram). Encima, en Nunito 800 de 70 px color
// tinta #2a1d18, de 1 a 4 palabras en una línea (como mucho 800 px de texto). Cada palabra sale entera cuando se dice
// (nunca antes) con un saltito corto que ya se lee desde su primer fotograma, y la tira crece con lo dicho, ajustada al
// texto (sin hueco vacío). Una palabra corta («en», «el», «un») sale junto a la siguiente, para que no haya una tira con
// una palabra suelta de dos letras. La palabra clave de la frase (clave en guion.json) va sobre un trozo de papel
// mostaza. Nada se funde: la tira salta al siguiente bloque. Tiembla con el paso, como el resto del look (12 por
// segundo).
// Los carga motor/lib/subtitulos.mjs para los vídeos con "estilo": "recortable".
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = fileURLToPath(new URL(".", import.meta.url));
for (const w of [800, 900]) GlobalFonts.registerFromPath(join(AQUI, "motor", "fonts", `nunito-${w}.ttf`), "Nunito");

const E = {
  tam: 70, x: 505, y: 1345, maxTexto: 800, hueco: 17, padX: 30, alto: 1.46,
  tinta: "#2a1d18", papel: "#fbf6ea", clave: "#d9a441", cinta: "rgba(240,230,190,0.85)",
};

// el papel es opaco: se lee sobre cualquier fondo
export const franja = null;

const CORTAS = new Set("a al de del el la los las lo un una unos unas y e o u ni en con por para sin que se su sus mi tu te me le les no como pero es más".split(" "));
const limpia = (s) => String(s).toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
const med = createCanvas(8, 8).getContext("2d");
const ancho = (ps) => { med.font = `800 ${E.tam}px Nunito`; return ps.reduce((s, w, i) => s + med.measureText(w.texto).width + (i ? E.hueco : 0), 0); };

export function bloques(palabras, duracion) {
  const bs = []; let cur = [];
  const cierra = () => { if (cur.length) bs.push(cur); cur = []; };
  palabras.forEach((w, i) => {
    const sig = palabras[i + 1];
    if (cur.length && cur[0].frase !== w.frase) cierra();
    if (cur.length && ancho([...cur, w]) > E.maxTexto) cierra();
    cur.push(w);
    const cabe = sig && ancho([...cur, sig]) <= E.maxTexto;
    const signo = /[.,?!;:]$/.test(w.texto), suelta = CORTAS.has(limpia(w.texto)) && sig && sig.frase === w.frase && cabe;
    if (signo || (cur.length >= 4 && !suelta) || !sig || sig.frase !== w.frase) cierra();
  });
  cierra();
  // una palabra corta al final de un bloque («un», «el») pasa al siguiente si cabe: «montas tú» / «un mueble»
  for (let i = 0; i < bs.length - 1; i++) {
    const b = bs[i], sig = bs[i + 1], u = b[b.length - 1];
    if (b.length > 1 && sig[0].frase === u.frase && !/[.,?!;:]$/.test(u.texto) && CORTAS.has(limpia(u.texto)) && sig.length < 4 && ancho([u, ...sig]) <= E.maxTexto) sig.unshift(b.pop());
  }
  // cuándo sale cada palabra: la suya; una corta que no es la última, con la siguiente (si va pegada)
  const sales = bs.map((ps) => {
    const sale = ps.map((w) => Math.max(0, w.inicio - 0.04));
    for (let k = ps.length - 2; k >= 0; k--) if (CORTAS.has(limpia(ps[k].texto)) && ps[k + 1].inicio - ps[k].fin < 0.45) sale[k] = sale[k + 1];
    return sale;
  });
  return bs.map((p, i) => ({
    palabras: p, sale: sales[i], inicio: sales[i][0],
    // la tira anterior se queda hasta que sale la siguiente (si no hay pausa larga)
    fin: i + 1 < bs.length ? Math.min(sales[i + 1][0], Math.max(p[p.length - 1].fin + 0.5, sales[i + 1][0] - 0.25)) : Math.min(duracion, p[p.length - 1].fin + 0.6),
  }));
}

// azar con semilla (el mismo en cada fotograma del mismo paso)
function azar(...xs) { let h = 2166136261 >>> 0; for (const s of xs.map(String)) for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } let a = h; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const rebote = (u) => { const s = 2.2; u -= 1; return u * u * ((s + 1) * u + s) + 1; };
// un rectángulo de borde rasgado (fijo) que tiembla un poco con el paso
function rasgado(g, x, y, w, h, semilla, paso) {
  const R = azar("sub", semilla), J = azar("subj", semilla, paso), P = [];
  const lado = (x0, y0, x1, y1, n) => { for (let i = 0; i < n; i++) { const u = i / n; P.push([x0 + (x1 - x0) * u + (R() - 0.5) * 4 + (J() - 0.5) * 1.2, y0 + (y1 - y0) * u + (R() - 0.5) * 4 + (J() - 0.5) * 1.2]); } };
  const n = Math.max(6, Math.round(w / 22)), m = Math.max(3, Math.round(h / 22));
  lado(x, y, x + w, y, n); lado(x + w, y, x + w, y + h, m); lado(x + w, y + h, x, y + h, n); lado(x, y + h, x, y, m);
  g.beginPath(); P.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath();
}

// cada palabra en su sitio de siempre (el bloque entero centrado en x 505): la tira crece hacia la derecha
function colocar(g, b) {
  if (b.sitio) return b.sitio;
  g.font = `800 ${E.tam}px Nunito`;
  const anchos = b.palabras.map((w) => g.measureText(w.texto).width);
  const total = anchos.reduce((a, x) => a + x, 0) + E.hueco * (anchos.length - 1);
  const k = Math.min(1, E.maxTexto / total);
  let x = E.x - (total * k) / 2;
  b.k = k;
  return (b.sitio = anchos.map((w) => { const s = { x: x + (w * k) / 2, x0: x, w: w * k }; x += (w + E.hueco) * k; return s; }));
}

export function dibujar(g, t, b) {
  const sitio = colocar(g, b), tam = E.tam * b.k, paso = Math.floor(t * 12), semilla = b.palabras[0].texto + b.inicio.toFixed(2);
  const sale = b.sale || b.palabras.map((p) => p.inicio);
  const vistas = b.palabras.map((p, i) => i).filter((i) => t >= sale[i]);
  if (!vistas.length) return;
  const ultima = vistas[vistas.length - 1];
  const entra = rebote(tramo(t, b.inicio, b.inicio + 0.12));
  const R = azar("rot", semilla), rot = (R() - 0.5) * 0.04;
  const x0 = sitio[0].x0 - E.padX, w = sitio[ultima].x0 + sitio[ultima].w + E.padX - x0, h = tam * E.alto;
  const cx = x0 + w / 2;
  g.save();
  g.translate(cx, E.y); g.rotate(rot); g.scale(0.92 + 0.08 * entra, 0.92 + 0.08 * entra); g.translate(-cx, -E.y);
  // la tira con su sombra
  g.shadowColor = "rgba(35,20,10,0.35)"; g.shadowBlur = 14; g.shadowOffsetX = 3; g.shadowOffsetY = 7;
  rasgado(g, x0, E.y - h / 2, w, h, semilla, paso); g.fillStyle = E.papel; g.fill();
  g.shadowColor = "rgba(0,0,0,0)";
  // la cinta
  g.save(); g.translate(x0 + 26, E.y - h / 2); g.rotate(-0.5); rasgado(g, -34, -14, 68, 28, semilla + "c", 0); g.fillStyle = E.cinta; g.fill(); g.restore();
  g.textAlign = "center"; g.textBaseline = "middle";
  for (const i of vistas) {
    const p = b.palabras[i];
    const u = tramo(t, sale[i], sale[i] + 0.1), s = 0.9 + 0.1 * rebote(u), J = azar("pj", p.texto, paso);
    g.save(); g.translate(sitio[i].x + (J() - 0.5) * 1.4, E.y + 3 + (J() - 0.5) * 1.4); g.scale(s, s);
    if (p.clave) {
      g.shadowColor = "rgba(35,20,10,0.3)"; g.shadowBlur = 6; g.shadowOffsetY = 3;
      rasgado(g, -sitio[i].w / 2 - 10, -tam * 0.6, sitio[i].w + 20, tam * 1.18, p.texto, paso); g.fillStyle = E.clave; g.fill();
      g.shadowColor = "rgba(0,0,0,0)";
    }
    g.font = `${p.clave ? 900 : 800} ${tam}px Nunito`; g.fillStyle = E.tinta; g.fillText(p.texto, 0, 0);
    g.restore();
  }
  g.restore();
}
