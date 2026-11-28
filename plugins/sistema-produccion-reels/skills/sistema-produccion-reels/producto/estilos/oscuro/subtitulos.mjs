// Los subtítulos del estilo oscuro: de 1 a 3 palabras en el centro de la pantalla (al 58 % de la altura), Open Sans
// Bold blanca con una sombra negra suave, un contorno oscuro fino y una sombra ancha y difusa detrás del bloque, para
// que se lean sobre cualquier dibujo (caras, dientes, pantallas blancas). Cada palabra sale cuando se oye
// (nunca antes) y en su sitio de siempre dentro del bloque, así que el bloque no baila. La palabra clave de cada frase
// (clave en guion.json) va en rojo, el color de acento del estilo. Las comillas de lo que dice un personaje se quedan.
// Los carga motor/lib/subtitulos.mjs para los vídeos con "estilo": "oscuro".
import { GlobalFonts } from "@napi-rs/canvas";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = fileURLToPath(new URL(".", import.meta.url));
GlobalFonts.registerFromPath(join(AQUI, "fonts", "open-sans-700.woff2"), "Open Sans Oscuro");

const E = {
  tam: 88, y: 1114, ancho: 960, hueco: 24, linea: 104,
  tinta: "#ffffff", rojo: "#ff3a2e",
  entra: 0.06,   // lo que tarda una palabra en aparecer del todo, desde que se oye
};

// la sombra lleva el texto: se lee sobre cualquier gris (no hace falta comprobar la franja)
export const franja = null;

// las palabras que no se quedan solas al final de un bloque (se van con la siguiente)
const CORTAS = new Set("a al de del el la los las lo un una unos unas y e o u ni en con por para sin que se su sus mi tu te me le les no como pero es ya".split(" "));
const limpia = (s) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");

// bloques de 1 a 3 palabras (18 letras, o 20 si la última es corta), sin pasar de una frase a otra y partiendo en los signos
export function bloques(palabras, duracion) {
  const bs = [];
  let cur = [];
  const cierra = () => { if (cur.length) bs.push(cur); cur = []; };
  palabras.forEach((w, i) => {
    const sig = palabras[i + 1];
    cur.push(w);
    const texto = cur.map((x) => x.texto).join(" ");
    const signo = /[.,?!;:»"”…]$/.test(w.texto), otraFrase = !sig || sig.frase !== w.frase;
    // una palabra corta no se queda sola al final, salvo que con la siguiente ya no quepa en una línea
    const conSig = sig ? (texto + " " + sig.texto).length : 0;
    const suelta = CORTAS.has(limpia(w.texto)) && sig && !otraFrase && conSig <= 20 && cur.length < 4;
    const largo = sig ? conSig > 18 : false;
    if (signo || otraFrase || ((cur.length >= 3 || largo) && !suelta)) cierra();
  });
  cierra();
  const r = bs.map((ps, i) => {
    const sig = bs[i + 1], fin = ps[ps.length - 1].fin;
    // el bloque se queda hasta que llega el siguiente; si hay una pausa larga, se va un poco después de su última palabra
    const hasta = sig ? (sig[0].inicio - fin < 0.6 ? sig[0].inicio : fin + 0.35) : Math.min(duracion, fin + 0.6);
    return { palabras: ps, inicio: ps[0].inicio, fin: hasta };
  });
  // la última palabra de una frase se lee al menos LEE segundos: si la voz sigue sin pausa con la frase siguiente, su
  // primer bloque espera un poco (sus palabras salen un poco después de oírse, nunca antes)
  for (let i = 0; i + 1 < r.length; i++) {
    const ps = r[i].palabras, ult = ps[ps.length - 1].inicio;
    if (r[i + 1].palabras[0].frase !== ps[ps.length - 1].frase && r[i].fin - ult < LEE) { r[i].fin = ult + LEE; r[i + 1].inicio = Math.max(r[i + 1].inicio, r[i].fin); }
  }
  return r;
}
const LEE = 0.36;

const tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));

// dónde va cada palabra del bloque (una vez por bloque): centrado, en una línea o en dos si no cabe
function colocar(g, b) {
  if (b.sitio) return b.sitio;
  g.font = `700 ${E.tam}px "Open Sans Oscuro"`;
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
  lineas.forEach((l, j) => {
    const total = l.reduce((s, i, k) => s + anchos[i] + (k ? E.hueco : 0), 0);
    let x = 540 - total / 2;
    for (const i of l) { sitio[i] = { x, y: y0 + j * E.linea }; x += anchos[i] + E.hueco; }
  });
  return (b.sitio = sitio);
}

export function dibujar(g, t, b) {
  const sitio = colocar(g, b);
  g.font = `700 ${E.tam}px "Open Sans Oscuro"`;
  g.textBaseline = "middle"; g.textAlign = "left"; g.lineJoin = "round";
  // detrás del bloque, una sombra oscura y muy difusa (como la de la letra, pero ancha): no se ve como una caja, y
  // la letra se lee aunque caiga sobre una cara, unos dientes o una pantalla blanca
  // (solo detrás de las palabras que ya han salido: crece con ellas)
  if (!b.cajas) b.cajas = b.palabras.map((w, i) => [sitio[i].x, sitio[i].y, g.measureText(w.texto).width]);
  const lineas = new Map();
  b.palabras.forEach((w, i) => {
    const sale = Math.max(w.inicio, b.inicio), k = tramo(t, sale, sale + E.entra);
    if (k <= 0) return;
    const [x, y, ancho] = b.cajas[i], l = lineas.get(y) || { x0: x, x1: x, k: 0 };
    l.x0 = Math.min(l.x0, x); l.x1 = Math.max(l.x1, x + ancho); l.k = Math.max(l.k, k);
    lineas.set(y, l);
  });
  if (!lineas.size) return;
  g.save();
  g.filter = "blur(24px)";
  g.fillStyle = "#000";
  for (const [y, l] of lineas) { g.globalAlpha = 0.5 * l.k; g.fillRect(l.x0 - 26, y - E.tam * 0.42, l.x1 - l.x0 + 52, E.tam * 0.84); }
  g.restore();
  b.palabras.forEach((w, i) => {
    const sale = Math.max(w.inicio, b.inicio), u = tramo(t, sale, sale + E.entra);
    if (u <= 0) return;
    const s = sitio[i];
    g.globalAlpha = u;
    // la sombra: una ancha y difusa que baja un poco y otra cerca de la letra, y un contorno oscuro fino y blando
    g.fillStyle = "#000";
    for (const [blur, dy, a] of [[26, 6, 0.95], [10, 3, 0.95], [3, 1, 0.9]]) {
      g.shadowColor = `rgba(0,0,0,${a})`; g.shadowBlur = blur; g.shadowOffsetY = dy;
      g.fillText(w.texto, s.x, s.y);
    }
    g.shadowColor = "rgba(0,0,0,0.6)"; g.shadowBlur = 4; g.shadowOffsetY = 0;
    g.strokeStyle = "rgba(10,10,10,0.92)"; g.lineWidth = 9;
    g.strokeText(w.texto, s.x, s.y);
    g.shadowColor = "rgba(0,0,0,0)";
    g.fillStyle = w.clave ? E.rojo : E.tinta;
    g.fillText(w.texto, s.x, s.y);
  });
  g.globalAlpha = 1;
}
