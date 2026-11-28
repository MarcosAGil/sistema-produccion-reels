// Los subtítulos del look sombras: la placa del narrador. Una tabla estrecha de laca oscura con un filete fino de oro,
// remates en media luna a los lados y un sello bermellón pequeño, arriba (de y 318 a 482, dentro de lo que Instagram
// deja ver). Dentro, de 1 a 4 palabras en Lora negrita color crema; cada palabra sale cuando se oye (nunca antes) y en
// su sitio de siempre, así que el bloque no baila. La palabra clave de cada frase (clave en guion.json) va en
// bermellón claro. La placa entra con un deslizamiento corto, como un cartel que el narrador apoya en la tela.
// Se lee igual sobre la tela clara, sobre el borde oscuro o sobre una silueta.
// Los carga motor/lib/subtitulos.mjs para los vídeos con "estilo": "sombras".
import { GlobalFonts } from "@napi-rs/canvas";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = fileURLToPath(new URL(".", import.meta.url));
GlobalFonts.registerFromPath(join(AQUI, "motor", "fonts", "Lora-Variable.ttf"), "Lora Sombras Subs");

const E = {
  tam: 64, y: 400, ancho: 800, hueco: 18, linea: 76,
  laca: "#1d0f08", laca2: "#3a1d0e", oro: "#d9a44a", crema: "#f7e6c2", clave: "#ff7046", sello: "#e5301c",
  entra: 0.12,
};
const FUENTE = `700 ${E.tam}px "Lora Sombras Subs"`;

// la placa es su propio fondo: se lee sobre cualquier cosa
export const franja = null;

const CORTAS = new Set("a al de del el la los las lo un una unos unas y e o u ni en con por para sin que se su sus mi tu te me le les no como pero es ya".split(" "));
const limpia = (s) => String(s).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
const tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));

// bloques de 1 a 4 palabras (24 letras como mucho), sin pasar de una frase a otra y partiendo en los signos
export function bloques(palabras, duracion) {
  const bs = [];
  let cur = [];
  const cierra = () => { if (cur.length) bs.push(cur); cur = []; };
  palabras.forEach((w, i) => {
    const sig = palabras[i + 1];
    cur.push(w);
    const texto = cur.map((x) => x.texto).join(" ");
    const signo = /[.,?!;:»"”…]$/.test(w.texto), otraFrase = !sig || sig.frase !== w.frase;
    const conSig = sig ? (texto + " " + sig.texto).length : 0;
    const suelta = CORTAS.has(limpia(w.texto)) && sig && !otraFrase && conSig <= 26 && cur.length < 5;
    if (signo || otraFrase || ((cur.length >= 4 || conSig > 24) && !suelta)) cierra();
  });
  cierra();
  return bs.map((ps, i) => {
    const sig = bs[i + 1], fin = ps[ps.length - 1].fin;
    const hasta = sig ? (sig[0].inicio - fin < 0.6 ? sig[0].inicio : fin + 0.45) : Math.min(duracion, fin + 0.6);
    return { palabras: ps, inicio: ps[0].inicio, fin: Math.max(hasta, ps[0].inicio + 0.3), n: i };
  });
}

function colocar(g, b) {
  if (b.sitio) return b.sitio;
  g.font = FUENTE;
  const anchos = b.palabras.map((w) => g.measureText(w.texto).width);
  const lineas = [[]];
  let usado = 0;
  b.palabras.forEach((w, i) => {
    const extra = (lineas[lineas.length - 1].length ? E.hueco : 0) + anchos[i];
    if (usado + extra > E.ancho && lineas[lineas.length - 1].length) { lineas.push([]); usado = 0; }
    usado += (lineas[lineas.length - 1].length ? E.hueco : 0) + anchos[i];
    lineas[lineas.length - 1].push(i);
  });
  const sitio = [], y0 = E.y - (lineas.length - 1) * E.linea / 2;
  let x0 = 1080, x1 = 0;
  lineas.forEach((l, j) => {
    const total = l.reduce((s, i, k) => s + anchos[i] + (k ? E.hueco : 0), 0);
    let x = 540 - total / 2;
    x0 = Math.min(x0, x); x1 = Math.max(x1, x + total);
    for (const i of l) { sitio[i] = { x, y: y0 + j * E.linea, w: anchos[i] }; x += anchos[i] + E.hueco; }
  });
  b.caja = { x0: x0 - 52, x1: x1 + 52, y0: y0 - E.tam * 0.74, y1: y0 + (lineas.length - 1) * E.linea + E.tam * 0.66 };
  return (b.sitio = sitio);
}

function placa(g, c) {
  const r = 14, h = c.y1 - c.y0, cy = (c.y0 + c.y1) / 2;
  // la sombra que deja en la tela
  g.save(); g.filter = "blur(10px)"; g.fillStyle = "rgba(25,8,2,0.55)"; g.beginPath(); g.roundRect(c.x0 - 6, c.y0 + 10, c.x1 - c.x0 + 12, h + 6, r); g.fill(); g.restore();
  // los remates en media luna
  g.fillStyle = E.laca;
  for (const x of [c.x0, c.x1]) { g.beginPath(); g.ellipse(x, cy, h * 0.2, h * 0.36, 0, 0, Math.PI * 2); g.fill(); }
  // la tabla lacada (un poco más clara arriba, como la laca con la luz detrás)
  const d = g.createLinearGradient(0, c.y0, 0, c.y1);
  d.addColorStop(0, E.laca2); d.addColorStop(0.5, E.laca); d.addColorStop(1, "#120804");
  g.fillStyle = d; g.beginPath(); g.roundRect(c.x0, c.y0, c.x1 - c.x0, h, r); g.fill();
  // el filete de oro
  g.strokeStyle = E.oro; g.lineWidth = 2.5; g.beginPath(); g.roundRect(c.x0 + 10, c.y0 + 10, c.x1 - c.x0 - 20, h - 20, r - 6); g.stroke();
  // el sello, en la esquina de arriba a la izquierda
  const s = 26; g.fillStyle = E.sello; g.fillRect(c.x0 + 22, c.y0 - s * 0.45, s, s);
  g.fillStyle = E.laca; g.fillRect(c.x0 + 22 + s * 0.32, c.y0 - s * 0.45 + s * 0.32, s * 0.36, s * 0.36);
}

export function dibujar(g, t, b) {
  const sitio = colocar(g, b), c = b.caja;
  const vistas = [];
  b.palabras.forEach((w, i) => { const sale = Math.max(w.inicio, b.inicio); if (t >= sale) vistas.push([i, tramo(t, sale, sale + E.entra)]); });
  if (!vistas.length) return;
  const u = tramo(t, b.inicio, b.inicio + 0.18), dy = (1 - (1 - Math.pow(1 - u, 3))) * -14;
  g.save();
  g.translate(0, dy);
  g.globalAlpha = 1;
  placa(g, c);
  g.font = FUENTE; g.textBaseline = "middle"; g.textAlign = "left";
  for (const [i, k] of vistas) {
    const w = b.palabras[i], p = sitio[i];
    g.save();
    g.globalAlpha = 0.35 + 0.65 * k;
    if (w.clave) { g.shadowColor = "rgba(255,90,40,0.55)"; g.shadowBlur = 16; }
    g.fillStyle = w.clave ? E.clave : E.crema;
    g.fillText(w.texto, p.x, p.y + (1 - k) * 6);
    g.restore();
  }
  g.restore();
}
