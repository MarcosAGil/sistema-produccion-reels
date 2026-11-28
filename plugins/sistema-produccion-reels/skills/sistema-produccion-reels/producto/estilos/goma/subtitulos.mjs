// Los subtítulos del look goma: un cartel de intertítulo de película muda, arriba (de y 318 a 482, dentro de lo que
// Instagram deja ver). Placa casi negra con doble filete blanco y adornos de punto y aro en las esquinas; dentro, de 1
// a 4 palabras en Lora negrita, mayúsculas, blanco papel. La placa SALTA al aparecer y desaparece de golpe (nada se
// funde, como en el look). Cada palabra sale cuando se oye, en su sitio de siempre (el bloque no baila). La palabra
// clave de cada frase va invertida: placa blanca pequeña con la letra de tinta. La placa tiembla con el vaivén del
// proyector (1 px, 24 veces por segundo) para que parezca parte de la película.
// Los carga motor/lib/subtitulos.mjs para los vídeos con "estilo": "goma".
import { GlobalFonts } from "@napi-rs/canvas";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = fileURLToPath(new URL(".", import.meta.url));
GlobalFonts.registerFromPath(join(AQUI, "motor", "fonts", "Lora-Variable.ttf"), "Lora Goma Subs");

const E = {
  tam: 60, y: 400, ancho: 800, hueco: 22, linea: 72,
  placa: "#15130f", blanco: "#f8f4ea",
};
const FUENTE = `700 ${E.tam}px "Lora Goma Subs"`;

// la placa es su propio fondo: se lee sobre cualquier cosa
export const franja = null;

const CORTAS = new Set("a al de del el la los las lo un una unos unas y e o u ni en con por para sin que se su sus mi tu te me le les no como pero es ya".split(" "));
const limpia = (s) => String(s).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
const tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const mayus = (s) => String(s).toLocaleUpperCase("es-ES");

// bloques de 1 a 4 palabras (22 letras como mucho), sin pasar de una frase a otra y partiendo en los signos; cada
// cartel se queda al menos 0,9 s (un cartel que parpadea no se lee)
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
    const suelta = CORTAS.has(limpia(w.texto)) && sig && !otraFrase && conSig <= 24 && cur.length < 5;
    if (signo || otraFrase || ((cur.length >= 4 || conSig > 22) && !suelta)) cierra();
  });
  cierra();
  return bs.map((ps, i) => {
    const sig = bs[i + 1], fin = ps[ps.length - 1].fin;
    const hasta = sig ? (sig[0].inicio - fin < 0.6 ? sig[0].inicio : fin + 0.4) : Math.min(duracion, fin + 0.6);
    return { palabras: ps, inicio: ps[0].inicio, fin: Math.max(hasta, ps[0].inicio + 0.3), n: i };
  });
}

function colocar(g, b) {
  if (b.sitio) return b.sitio;
  g.font = FUENTE;
  const anchos = b.palabras.map((w) => g.measureText(mayus(w.texto)).width);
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
  const ancho = Math.max(x1 - x0 + 110, 360), cx = (x0 + x1) / 2;
  b.caja = { x0: cx - ancho / 2, x1: cx + ancho / 2, y0: y0 - E.tam * 0.62 - 26, y1: y0 + (lineas.length - 1) * E.linea + E.tam * 0.62 + 26 };
  return (b.sitio = sitio);
}

function rrect(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }

export function dibujar(g, t, b) {
  const sitio = colocar(g, b), c = b.caja;
  if (t < b.inicio) return;
  const f = Math.floor(t * 24), dx = Math.sin(f * 1.7) * 1, dy = Math.cos(f * 2.3) * 1;
  const pop = tramo(t, b.inicio, b.inicio + 0.18), s = pop >= 1 ? 1 : 0.86 + 0.14 * (1 - Math.pow(1 - pop, 3)) + Math.sin(pop * Math.PI) * 0.06;
  const cx = (c.x0 + c.x1) / 2, cy = (c.y0 + c.y1) / 2, w = c.x1 - c.x0, h = c.y1 - c.y0;
  g.save();
  g.translate(cx + dx, cy + dy); g.scale(s, s); g.translate(-cx, -cy);
  g.globalAlpha = 1;
  // la sombra de la placa
  g.fillStyle = "rgba(21,19,15,0.45)"; rrect(g, c.x0 + 10, c.y0 + 12, w, h, 16); g.fill();
  // la placa, el doble filete y los adornos de las esquinas
  g.fillStyle = E.placa; rrect(g, c.x0, c.y0, w, h, 16); g.fill();
  g.strokeStyle = E.blanco; g.lineWidth = 3.5; rrect(g, c.x0 + 12, c.y0 + 12, w - 24, h - 24, 9); g.stroke();
  g.lineWidth = 1.8; rrect(g, c.x0 + 20, c.y0 + 20, w - 40, h - 40, 5); g.stroke();
  for (const [a, bb] of [[c.x0 + 12, c.y0 + 12], [c.x1 - 12, c.y0 + 12], [c.x1 - 12, c.y1 - 12], [c.x0 + 12, c.y1 - 12]]) {
    g.fillStyle = E.placa; g.beginPath(); g.arc(a, bb, 11, 0, Math.PI * 2); g.fill();
    g.strokeStyle = E.blanco; g.lineWidth = 2.5; g.stroke();
    g.fillStyle = E.blanco; g.beginPath(); g.arc(a, bb, 4, 0, Math.PI * 2); g.fill();
  }
  // las palabras: cada una cuando se oye; la clave, invertida
  g.font = FUENTE; g.textBaseline = "middle"; g.textAlign = "left";
  b.palabras.forEach((w, i) => {
    const sale = Math.max(w.inicio, b.inicio);
    if (t < sale) return;
    const p = sitio[i], k = tramo(t, sale, sale + 0.12), sy = 0.7 + 0.3 * k;
    g.save(); g.translate(p.x + p.w / 2, p.y); g.scale(1, sy); g.translate(-(p.x + p.w / 2), -p.y);
    if (w.clave) {
      g.fillStyle = E.blanco; rrect(g, p.x - 12, p.y - E.tam * 0.6, p.w + 24, E.tam * 1.2, 8); g.fill();
      g.fillStyle = E.placa;
    } else g.fillStyle = E.blanco;
    g.fillText(mayus(w.texto), p.x, p.y + 3);
    g.restore();
  });
  g.restore();
}
