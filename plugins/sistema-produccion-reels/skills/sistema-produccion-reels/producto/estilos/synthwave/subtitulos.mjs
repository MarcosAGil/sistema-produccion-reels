// Los subtítulos del look synthwave: de 1 a 3 palabras, tal cual se dicen, en Inter Tight muy negra y en cursiva, blancas
// con resplandor magenta y los canales de la cinta un poco separados (cian a la izquierda, magenta a la derecha). La
// palabra clave de la frase (clave en guion.json) va en cromo de los 80, como los titulares. Van arriba (y 400, en la
// franja de los subtítulos de la carpeta, 318-482) y llevan su sombra oscura: se leen sobre cualquier fondo.
// Los carga motor/lib/subtitulos.mjs para los vídeos con "estilo": "synthwave".
import { GlobalFonts } from "@napi-rs/canvas";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = fileURLToPath(new URL(".", import.meta.url));
GlobalFonts.registerFromPath(join(AQUI, "motor", "fonts", "inter-tight-latin-800-normal.woff2"), "Inter Tight");

const E = { tam: 78, y: 400, ancho: 860, hueco: 22, letras: 22, inclina: -0.2 };
const CROMO = [[0, "#0b1a4d"], [0.12, "#1d4fae"], [0.30, "#5fb8ff"], [0.44, "#d8f6ff"], [0.494, "#ffffff"], [0.506, "#2b0a26"],
  [0.56, "#5a1438"], [0.70, "#c2452f"], [0.84, "#ff9a3c"], [0.94, "#ffd98a"], [1, "#fff6dc"]];

// llevan sombra y resplandor: se leen sobre cualquier fondo
export const franja = null;

const CORTAS = new Set("a al de del el la los las lo un una unos unas y e o u ni en con por para sin que se su sus mi tu te me le les no".split(" "));
export function bloques(palabras, duracion) {
  const bs = []; let cur = [];
  const cierra = () => { if (cur.length) bs.push(cur); cur = []; };
  palabras.forEach((w, i) => {
    const sig = palabras[i + 1];
    if (cur.length && cur[0].frase !== w.frase) cierra();
    if (cur.length && [...cur, w].map((x) => x.texto).join(" ").length > E.letras) cierra();
    cur.push(w);
    const signo = /[.,?!;:]$/.test(w.texto), suelta = CORTAS.has(w.texto.toLowerCase()) && sig && sig.frase === w.frase;
    if (signo || (cur.length >= 3 && !suelta) || !sig || sig.frase !== w.frase) cierra();
  });
  cierra();
  return bs.map((p, i) => ({
    palabras: p, inicio: Math.max(0, p[0].inicio - 0.06),
    fin: i + 1 < bs.length ? Math.min(bs[i + 1][0].inicio - 0.06, p[p.length - 1].fin + 0.5) : Math.min(duracion, p[p.length - 1].fin + 0.6),
  }));
}

const tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const sale = (u) => 1 - Math.pow(1 - u, 3);
const limpia = (s) => s.replace(/[\u2013\u2014]/g, " ").replace(/[.,;:!?¡¿"«»()]/g, "");

function colocar(g, b) {
  if (b.sitio) return b.sitio;
  g.font = `800 ${E.tam}px "Inter Tight"`;
  const anchos = b.palabras.map((w) => g.measureText(limpia(w.texto)).width);
  const total = anchos.reduce((a, x) => a + x, 0) + E.hueco * (anchos.length - 1), k = Math.min(1, E.ancho / total);
  let x = 540 - (total * k) / 2;
  b.k = k;
  return (b.sitio = anchos.map((w) => { const s = { x, w: w * k }; x += (w + E.hueco) * k; return s; }));
}

export function dibujar(g, t, b) {
  const sitio = colocar(g, b), tam = E.tam * b.k, fuera = tramo(t, b.fin - 0.08, b.fin);
  if (t < b.inicio || fuera >= 1) return;
  g.save();
  g.font = `800 ${tam}px "Inter Tight"`; g.textAlign = "left"; g.textBaseline = "middle"; g.lineJoin = "round";
  b.palabras.forEach((wd, i) => {
    if (t < wd.inicio - 0.06) return;
    const txt = limpia(wd.texto), u = sale(tramo(t, wd.inicio - 0.06, wd.inicio + 0.12)), s = 0.82 + 0.18 * u;
    const cx = sitio[i].x + sitio[i].w / 2;
    g.save();
    g.globalAlpha = Math.min(1, u * 1.6) * (1 - fuera);
    g.translate(cx, E.y); g.scale(s, s); g.transform(1, 0, E.inclina, 1, 0, 0); g.translate(-sitio[i].w / 2, 0);
    // la sombra oscura que la separa del fondo
    g.shadowColor = "rgba(8,0,20,0.95)"; g.shadowBlur = 22; g.fillStyle = "rgba(10,0,24,0.9)"; g.fillText(txt, 0, 6);
    g.shadowBlur = 0;
    if (wd.clave) {
      // la clave, en cromo: borde oscuro, canto de neón magenta y la cara de cromo
      g.shadowColor = "rgba(255,61,207,0.9)"; g.shadowBlur = 18; g.strokeStyle = "#ff49d6"; g.lineWidth = 5; g.strokeText(txt, 3, 5);
      g.shadowBlur = 0; g.strokeStyle = "#0a0014"; g.lineWidth = 9; g.strokeText(txt, 0, 0);
      const d = g.createLinearGradient(0, -tam * 0.38, 0, tam * 0.38);
      for (const [o, c] of CROMO) d.addColorStop(o, c);
      g.fillStyle = d; g.fillText(txt, 0, 0);
    } else {
      // los canales de la cinta: cian a la izquierda, magenta a la derecha; encima, el blanco con resplandor
      g.globalCompositeOperation = "lighter";
      g.fillStyle = "rgba(60,240,255,0.55)"; g.fillText(txt, -3, 0);
      g.fillStyle = "rgba(255,61,207,0.6)"; g.fillText(txt, 3, 0);
      g.globalCompositeOperation = "source-over";
      g.shadowColor = "rgba(255,61,207,0.85)"; g.shadowBlur = 16; g.fillStyle = "#f4f4ff"; g.fillText(txt, 0, 0);
    }
    g.restore();
  });
  g.restore();
}
