// Los subtítulos del look plumilla: una etiqueta de papel crema con borde de tinta que tiembla y una sombra rayada,
// arriba (centrada en y 400, de y 349 a 451, dentro de lo que Instagram deja ver). Dentro, de 1 a 4 palabras en Lora
// negrita de 76 px color tinta, en una sola línea (como mucho 820 px de texto). Las palabras salen enteras cuando se
// oyen (nunca antes, nunca a medio escribir) y en su sitio de siempre, así que el bloque no baila; la etiqueta crece
// con lo dicho y se ajusta a ello. Una palabra corta («el», «y», «por») sale junto a la siguiente, para que nunca haya
// una etiqueta con una letra o un artículo suelto. La palabra clave de cada frase (clave en guion.json) va en terracota
// con un subrayado de lápiz que se dibuja. La etiqueta sale con un saltito y se queda inclinada un pelo, como pegada a
// mano. Se lee igual sobre papel, madera o la noche.
// Los carga motor/lib/subtitulos.mjs para los vídeos con "estilo": "plumilla".
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = fileURLToPath(new URL(".", import.meta.url));
GlobalFonts.registerFromPath(join(AQUI, "motor", "fonts", "Lora-Variable.ttf"), "Lora Plumilla Subs");

const E = {
  tam: 76, y: 400, maxTexto: 820, hueco: 20, padX: 30, arriba: 0.66, abajo: 0.68,
  tinta: "#3a2417", papel: "#f4ecd9", clave: "#c3622e", lapiz: "rgba(217,119,87,0.85)",
};
const FUENTE = `700 ${E.tam}px "Lora Plumilla Subs"`;

// la etiqueta es su propio fondo: se lee sobre cualquier cosa
export const franja = null;

const CORTAS = new Set("a al de del el la los las lo un una unos unas y e o u ni en con por para sin que se su sus mi tu te me le les no como pero es ya".split(" "));
const limpia = (s) => String(s).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
const tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const med = createCanvas(8, 8).getContext("2d");
const ancho = (ps) => { med.font = FUENTE; return ps.reduce((s, w, i) => s + med.measureText(w.texto).width + (i ? E.hueco : 0), 0); };

// bloques de 1 a 4 palabras que caben en una línea, sin pasar de una frase a otra y partiendo en los signos.
// Una palabra corta no cierra un bloque si la siguiente cabe con ella.
export function bloques(palabras, duracion) {
  const bs = [];
  let cur = [];
  const cierra = () => { if (cur.length) bs.push(cur); cur = []; };
  palabras.forEach((w, i) => {
    const sig = palabras[i + 1];
    if (cur.length && ancho([...cur, w]) > E.maxTexto) cierra();
    cur.push(w);
    const signo = /[.,?!;:»"”…]$/.test(w.texto), otraFrase = !sig || sig.frase !== w.frase;
    const cabe = sig && ancho([...cur, sig]) <= E.maxTexto;
    const suelta = CORTAS.has(limpia(w.texto)) && !otraFrase && cabe && cur.length < 5;
    if (signo || otraFrase || ((cur.length >= 4 || !cabe) && !suelta)) cierra();
  });
  cierra();
  // una palabra corta al final de un bloque («un», «el») pasa al siguiente si cabe: «montas tú» / «un mueble»
  for (let i = 0; i < bs.length - 1; i++) {
    const b = bs[i], sig = bs[i + 1], u = b[b.length - 1];
    if (b.length > 1 && sig[0].frase === u.frase && !/[.,?!;:»"”…]$/.test(u.texto) && CORTAS.has(limpia(u.texto)) && sig.length < 4 && ancho([u, ...sig]) <= E.maxTexto) sig.unshift(b.pop());
  }
  // cuándo sale cada palabra: la suya; una corta que no es la última, con la siguiente (si va pegada)
  const sales = bs.map((ps) => {
    const sale = ps.map((w) => w.inicio);
    for (let k = ps.length - 2; k >= 0; k--) if (CORTAS.has(limpia(ps[k].texto)) && sale[k + 1] - ps[k].fin < 0.45) sale[k] = sale[k + 1];
    return sale;
  });
  return bs.map((ps, i) => {
    const sig = bs[i + 1], fin = ps[ps.length - 1].fin, inicio = sales[i][0];
    // la etiqueta anterior se queda hasta que sale la siguiente (sin hueco mientras se dice una palabra corta)
    const hasta = sig ? (sig[0].inicio - fin < 0.6 ? sales[i + 1][0] : fin + 0.4) : Math.min(duracion, fin + 0.6);
    return { palabras: ps, sale: sales[i], inicio, fin: Math.max(hasta, inicio + 0.3), n: i };
  });
}

function colocar(g, b) {
  if (b.sitio) return b.sitio;
  g.font = FUENTE;
  const anchos = b.palabras.map((w) => g.measureText(w.texto).width);
  const total = anchos.reduce((s, w, i) => s + w + (i ? E.hueco : 0), 0);
  b.k = Math.min(1, E.maxTexto / total);
  let x = 540 - (total * b.k) / 2;
  return (b.sitio = anchos.map((w) => { const s = { x, w: w * b.k }; x += (w + E.hueco) * b.k; return s; }));
}

// un borde que tiembla (12 veces por segundo, como la línea del look)
function borde(g, c, hervor, n) {
  const pts = [], lados = [[c.x0, c.y0, c.x1, c.y0], [c.x1, c.y0, c.x1, c.y1], [c.x1, c.y1, c.x0, c.y1], [c.x0, c.y1, c.x0, c.y0]];
  lados.forEach(([ax, ay, bx, by], k) => {
    const L = Math.hypot(bx - ax, by - ay), m = Math.max(2, Math.round(L / 40));
    for (let i = 0; i < m; i++) {
      const u = i / m, s = Math.sin(hervor * 1.7 + n * 3.1 + k * 2.3 + i * 1.9) * 1.6;
      pts.push([ax + (bx - ax) * u + (k % 2 ? s : 0), ay + (by - ay) * u + (k % 2 ? 0 : s)]);
    }
  });
  g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath();
}

// la etiqueta crece con lo que se ha dicho, palabra entera a palabra entera: nunca sale vacía, nunca mide la frase
// entera antes de tiempo, nunca enseña media palabra y nunca se funde (un fundido deja letras grises sobre gris).
export function dibujar(g, t, b) {
  const sitio = colocar(g, b), hervor = Math.floor(t * 12), tam = E.tam * b.k;
  const sale = b.sale || b.palabras.map((w) => w.inicio);
  const vistas = [];
  b.palabras.forEach((w, i) => { const s = Math.max(sale[i], b.inicio); if (t >= s) vistas.push([i, s]); });
  if (!vistas.length) return;
  const ultima = vistas[vistas.length - 1][0];
  const cv = { x0: sitio[0].x - E.padX, x1: sitio[ultima].x + sitio[ultima].w + E.padX, y0: E.y - tam * E.arriba, y1: E.y + tam * E.abajo };
  const pop = tramo(t, b.inicio, b.inicio + 0.16), s = pop >= 1 ? 1 : 0.92 + 0.08 * (1 - Math.pow(1 - pop, 3)) + Math.sin(pop * Math.PI) * 0.03;
  const cx = (cv.x0 + cv.x1) / 2, cy = (cv.y0 + cv.y1) / 2;
  g.save();
  g.translate(cx, cy); g.rotate(b.n % 2 ? 0.012 : -0.012); g.scale(s, s); g.translate(-cx, -cy);
  g.globalAlpha = 1;
  // la sombra rayada, abajo a la derecha
  g.save(); g.translate(9, 11); borde(g, cv, hervor, b.n + 7); g.fillStyle = "rgba(58,36,23,0.22)"; g.fill(); g.clip();
  g.strokeStyle = "rgba(58,36,23,0.45)"; g.lineWidth = 1.3; g.beginPath();
  for (let x = cv.x0 - 200; x < cv.x1; x += 5) { g.moveTo(x, cv.y1 + 10); g.lineTo(x + (cv.y1 - cv.y0) + 20, cv.y0 - 10); }
  g.stroke(); g.restore();
  // la etiqueta de papel y su borde de tinta
  borde(g, cv, hervor, b.n); g.fillStyle = E.papel; g.fill();
  g.lineWidth = 4; g.lineJoin = "round"; g.strokeStyle = E.tinta; g.stroke();
  // las palabras, enteras y opacas
  g.font = `700 ${tam}px "Lora Plumilla Subs"`; g.textBaseline = "middle"; g.textAlign = "left";
  for (const [i, s0] of vistas) {
    const w = b.palabras[i], p = sitio[i];
    g.fillStyle = w.clave ? E.clave : E.tinta;
    g.fillText(w.texto, p.x, E.y);
    if (w.clave) {
      const k = tramo(t, s0 + 0.05, s0 + 0.35);
      if (k > 0) {
        g.strokeStyle = E.lapiz; g.lineWidth = 7; g.lineCap = "round"; g.beginPath();
        const y = E.y + tam * 0.42, xx = p.x + p.w * k;
        g.moveTo(p.x - 4, y + 2); g.quadraticCurveTo((p.x + xx) / 2, y + 7 + Math.sin(hervor) * 1.2, xx + 4, y);
        g.stroke();
      }
    }
  }
  g.restore();
}
