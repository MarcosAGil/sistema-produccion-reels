// Los subtítulos del estilo ciencia: Nunito blanca de 72 con un borde azul noche, sobre una pastilla azul noche
// translúcida que crece con las palabras (se leen sobre cualquier fondo, también los claros), de 2 a 4 palabras, en el
// tercio de abajo (encima de lo que tapa Instagram). Cada palabra sale cuando se dice, con un saltito, y lo ya dicho se
// queda siempre centrado (se desliza medio paso cuando llega la palabra siguiente). La palabra clave de la frase (clave
// en guion.json) va en amarillo, el amarillo de los títulos y los carteles.
// La frase 1 no lleva subtítulo: es el título, que el plano 01 enseña en grande desde el fotograma 0.
// Los carga motor/lib/subtitulos.mjs para los vídeos con "estilo": "ciencia".
import { GlobalFonts } from "@napi-rs/canvas";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = fileURLToPath(new URL(".", import.meta.url));
for (const w of [800, 900]) GlobalFonts.registerFromPath(join(AQUI, "motor", "fonts", `nunito-${w}.ttf`), "Nunito");

const E = {
  tam: 72, linea: 86, y: 1366, ancho: 900, hueco: 18,
  tinta: "#ffffff", clave: "#ffe23a", borde: "#16115a",
  caja: "rgba(22,17,90,0.62)", padx: 30, alto: 96,   // la pastilla de detrás: de y 1318 a 1414
  letras: 20,          // un bloque, 20 letras como mucho (una línea)
  sinFrase1: true,     // la frase 1 es el título del plano 01
};

// el texto se lee sobre cualquier fondo (borde y sombra): no hace falta comprobar la franja
export const franja = null;

// bloques de 2 a 4 palabras, partiendo en los signos y sin mezclar frases; una palabra corta no se queda sola al final
const CORTAS = new Set("a al de del el la los las lo un una unos unas y e o u ni en con por para sin que se su sus mi tu te me le les no como pero es más".split(" "));
export function bloques(palabras, duracion) {
  const ps = palabras.filter((w) => !(E.sinFrase1 && w.frase === 1));
  const bs = [];
  let cur = [];
  const cierra = () => { if (cur.length) bs.push(cur); cur = []; };
  ps.forEach((w, i) => {
    const sig = ps[i + 1];
    if (cur.length && cur[0].frase !== w.frase) cierra();
    const largo = [...cur, w].map((x) => x.texto).join(" ").length;
    if (cur.length && largo > E.letras) cierra();
    cur.push(w);
    const signo = /[.,?!;:]$/.test(w.texto), suelta = CORTAS.has(w.texto.toLowerCase()) && sig && sig.frase === w.frase;
    if (signo || (cur.length >= 4 && !suelta) || !sig || sig.frase !== w.frase) cierra();
  });
  cierra();
  return bs.map((p, i) => ({
    palabras: p, inicio: p[0].inicio,
    fin: i + 1 < bs.length ? Math.min(bs[i + 1][0].inicio, p[p.length - 1].fin + 0.5) : Math.min(duracion, p[p.length - 1].fin + 0.6),
  }));
}

const tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const rebote = (u) => { const s = 2.2; u -= 1; return u * u * ((s + 1) * u + s) + 1; };

// el ancho de cada palabra del bloque (una vez por bloque) y lo que se encoge si no cabe
function medir(g, b) {
  if (b.anchos) return b;
  g.font = `800 ${E.tam}px Nunito`;
  b.anchos = b.palabras.map((w) => { g.font = `${w.clave ? 900 : 800} ${E.tam}px Nunito`; return g.measureText(w.texto).width; });
  const total = b.anchos.reduce((a, x) => a + x, 0) + E.hueco * (b.anchos.length - 1);
  b.k = Math.min(1, E.ancho / total);
  return b;
}
const suave = (u) => u * u * (3 - 2 * u);

export function dibujar(g, t, b) {
  medir(g, b);
  const k = b.k, tam = E.tam * k, sale = tramo(t, b.fin - 0.08, b.fin);
  // cuántas palabras se han dicho ya, y el ancho de lo dicho: lo dicho va centrado y se desliza al llegar otra
  const vistas = b.palabras.filter((w) => t >= w.inicio).length;
  if (!vistas) return;
  const ancho = (n) => n <= 0 ? 0 : (b.anchos.slice(0, n).reduce((a, x) => a + x, 0) + E.hueco * (n - 1)) * k;
  const u = suave(tramo(t, b.palabras[vistas - 1].inicio, b.palabras[vistas - 1].inicio + 0.16));
  const wv = vistas > 1 ? ancho(vistas - 1) + (ancho(vistas) - ancho(vistas - 1)) * u : ancho(1);
  const x0 = 540 - wv / 2;
  // la pastilla de detrás
  g.save();
  g.globalAlpha = (1 - sale) * Math.min(1, tramo(t, b.palabras[0].inicio, b.palabras[0].inicio + 0.12) * 2);
  const bw = wv + 2 * E.padx * k + 8, bh = E.alto * k, bx = 540 - bw / 2, by = E.y - bh / 2 + 2, r = bh / 2;
  g.fillStyle = E.caja;
  g.beginPath(); g.moveTo(bx + r, by); g.arcTo(bx + bw, by, bx + bw, by + bh, r); g.arcTo(bx + bw, by + bh, bx, by + bh, r); g.arcTo(bx, by + bh, bx, by, r); g.arcTo(bx, by, bx + bw, by, r); g.closePath(); g.fill();
  g.restore();
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  let x = x0;
  b.palabras.forEach((w, i) => {
    const aw = b.anchos[i] * k;
    if (t >= w.inicio) {                                   // nunca antes de que se oiga
      const uu = tramo(t, w.inicio, w.inicio + 0.12), s = 0.82 + 0.18 * rebote(uu);
      g.save();
      g.globalAlpha = Math.min(1, uu * 3) * (1 - sale);
      g.translate(x + aw / 2, E.y); g.scale(s, s);
      g.font = `${w.clave ? 900 : 800} ${tam}px Nunito`;
      g.shadowColor = "rgba(14,8,52,0.55)"; g.shadowBlur = 12; g.shadowOffsetY = 4;
      g.lineWidth = tam * 0.2; g.strokeStyle = E.borde; g.strokeText(w.texto, 0, 0);
      g.shadowColor = "rgba(0,0,0,0)";
      g.fillStyle = w.clave ? E.clave : E.tinta; g.fillText(w.texto, 0, 0);
      g.restore();
    }
    x += aw + E.hueco * k;
  });
}
