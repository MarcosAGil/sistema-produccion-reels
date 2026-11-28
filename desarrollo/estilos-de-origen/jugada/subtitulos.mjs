// Los subtítulos del estilo jugada: de 2 a 4 palabras cada vez, en Nunito muy gruesa, blanca con el contorno de tinta
// del dibujo y una sombra, en el tercio de abajo; la palabra clave de cada frase en amarillo, el color de los rayos. Cada
// bloque sale entero cuando se oye su primera palabra (nunca antes), con un pequeño bote. Se leen sobre cualquier fondo.
// Los carga motor/lib/subtitulos.mjs para los vídeos con "estilo": "jugada".
import { GlobalFonts } from "@napi-rs/canvas";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = fileURLToPath(new URL(".", import.meta.url));
for (const w of [800, 900]) for (const s of ["latin", "latin-ext"]) GlobalFonts.registerFromPath(join(AQUI, "motor", "fonts", `nunito-${s}-${w}-normal.woff2`), "NunitoJugada");

const E = { tam: 84, y: 1405, linea: 92, ancho: 920, tinta: "#ffffff", marca: "#ffd24a", contorno: "#221c18" };

// el contorno lleva el texto: se lee sobre cualquier fondo
export const franja = null;

// palabras que no se quedan solas al final de un bloque
const CORTAS = new Set("a al de del el la los las lo un una unos unas y e o u ni en con por para sin que se su sus mi tu te me le les no como pero es ya este esta".split(" "));
const limpia = (s) => s.replace(/[.,;:]+$/u, "").replace(/[.,;:]+(»)$/u, "$1");

// bloques de 2 a 4 palabras (19 letras como mucho), que se parten en los signos y nunca pasan de una frase a otra; un
// bloque no acaba en una palabra corta («el», «de», «y»): se pasa al siguiente
const MAX = 19;
const corta = (w) => CORTAS.has(w.texto.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ""));
export function bloques(palabras, duracion) {
  const grupos = [];
  let cur = [];
  palabras.forEach((w, i) => {
    const sig = palabras[i + 1];
    cur.push(w);
    const texto = cur.map((x) => x.texto).join(" ");
    const corte = !sig || sig.frase !== w.frase || /[.,?!;:»]$/u.test(w.texto) || cur.length >= 4 || (texto + " " + sig.texto).length > MAX;
    if (corte) { grupos.push(cur); cur = []; }
  });
  if (cur.length) grupos.push(cur);
  for (let i = 0; i < grupos.length - 1; i++) {
    const g = grupos[i], n = grupos[i + 1];
    while (g.length > 1 && corta(g[g.length - 1]) && n[0].frase === g[0].frase && !/[.,?!;:»]$/u.test(g[g.length - 1].texto)) n.unshift(g.pop());
  }
  // un bloque que ha quedado largo se parte por donde quede más igualado, nunca tras una palabra corta
  for (let i = 0; i < grupos.length; i++) {
    const g = grupos[i], largo = (ps) => ps.map((x) => x.texto).join(" ").length;
    if (g.length < 2 || (largo(g) <= MAX + 2 && g.length <= 4)) continue;
    let mejor = -1, nota = Infinity;
    for (let k = 1; k < g.length; k++) if (!corta(g[k - 1])) { const d = Math.abs(largo(g.slice(0, k)) - largo(g.slice(k))); if (d < nota) { nota = d; mejor = k; } }
    if (mejor > 0) { grupos.splice(i, 1, g.slice(0, mejor), g.slice(mejor)); i--; }
  }
  // un bloque que duraría menos de medio segundo va con el siguiente (no da tiempo a leerlo)
  for (let i = 0; i < grupos.length - 1; i++) {
    const g = grupos[i], n = grupos[i + 1];
    if (n[0].frase === g[0].frase && n[0].inicio - g[0].inicio < 0.45) { grupos.splice(i, 2, [...g, ...n]); i--; }
  }
  return grupos.map((ps, i) => {
    const sig = grupos[i + 1], fin = ps[ps.length - 1].fin;
    return { palabras: ps, inicio: ps[0].inicio,
      fin: sig ? (sig[0].inicio - fin < 0.6 ? sig[0].inicio : fin + 0.35) : Math.min(duracion, fin + 0.5) };
  });
}

const atras = (u) => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
const tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));

// dónde va cada palabra (una vez por bloque): centrada, en una o dos líneas
function colocar(g, b) {
  if (b.sitio) return b.sitio;
  let tam = E.tam;
  const medir = () => { g.font = `900 ${tam}px NunitoJugada`; return b.palabras.map((w) => g.measureText(limpia(w.texto)).width); };
  let anchos = medir();
  const hueco = () => tam * 0.26;
  const partir = () => {
    const ls = [[]]; let usado = 0;
    b.palabras.forEach((w, i) => {
      const extra = (ls[ls.length - 1].length ? hueco() : 0) + anchos[i];
      if (usado + extra > E.ancho && ls[ls.length - 1].length) { ls.push([]); usado = 0; }
      usado += (ls[ls.length - 1].length ? hueco() : 0) + anchos[i];
      ls[ls.length - 1].push(i);
    });
    return ls;
  };
  let lineas = partir();
  while (lineas.length > 2 && tam > 60) { tam -= 4; anchos = medir(); lineas = partir(); }
  const sitio = [];
  const y0 = E.y - ((lineas.length - 1) * E.linea) / 2;
  lineas.forEach((l, j) => {
    const total = l.reduce((s, i, k) => s + anchos[i] + (k ? hueco() : 0), 0);
    let x = 540 - total / 2;
    for (const i of l) { sitio[i] = { x, y: y0 + j * E.linea }; x += anchos[i] + hueco(); }
  });
  b.tam = tam;
  return (b.sitio = sitio);
}

export function dibujar(g, t, b) {
  const sitio = colocar(g, b);
  const s = 0.8 + 0.2 * atras(tramo(t, b.inicio, b.inicio + 0.13));
  g.translate(540, E.y); g.scale(s, s); g.translate(-540, -E.y);
  g.font = `900 ${b.tam}px NunitoJugada`; g.textBaseline = "middle"; g.lineJoin = "round";
  b.palabras.forEach((w, i) => {
    const txt = limpia(w.texto), p = sitio[i];
    g.shadowColor = "rgba(20,12,6,0.5)"; g.shadowBlur = 16; g.shadowOffsetY = 7;
    g.lineWidth = 15; g.strokeStyle = E.contorno; g.strokeText(txt, p.x, p.y);
    g.shadowColor = "rgba(0,0,0,0)";
    g.fillStyle = w.clave ? E.marca : E.tinta; g.fillText(txt, p.x, p.y);
  });
}
