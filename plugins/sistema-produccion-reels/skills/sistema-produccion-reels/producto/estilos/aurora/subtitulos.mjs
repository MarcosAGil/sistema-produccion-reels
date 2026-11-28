// Los subtítulos del look aurora: de 1 a 4 palabras (26 letras como mucho), tal cual se dicen, en Inter 600 blanca
// de 74 px, centradas en y 400 (la franja de los subtítulos de la carpeta, 318-482). Cada palabra entra como todo en
// el look: opacidad y una subida de 10 px, en seno (nada salta), pero corta (0,22 s): una palabra a medio entrar se
// veía como lila tenue sobre el fondo lila y no se leía. Las que aún no han sonado no se dibujan. El bloque se coloca
// ya con su anchura final (centrado entero), así que mientras entran las primeras palabras la línea parece pegada a
// la izquierda: es a propósito (nada se desplaza cuando llega la siguiente). Llevan la sombra índigo de la fuente, así se leen
// sobre cualquier mancha de luz. La palabra clave de la frase va dentro de una pastilla de cristal con su filo de luz
// y un subrayado en degradado violeta a cian.
// Los carga motor/lib/subtitulos.mjs para los vídeos con "estilo": "aurora".
import { GlobalFonts } from "@napi-rs/canvas";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = fileURLToPath(new URL(".", import.meta.url));
GlobalFonts.registerFromPath(join(AQUI, "motor", "fonts", "inter-600-normal.woff2"), "Inter Aurora");

const E = { tam: 74, y: 400, ancho: 860, hueco: 20, letras: 26, subida: 10 };

// llevan sombra: se leen sobre cualquier fondo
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
    if (signo || (cur.length >= 4 && !suelta) || !sig || sig.frase !== w.frase) cierra();
  });
  cierra();
  return bs.map((p, i) => ({
    palabras: p, inicio: Math.max(0, p[0].inicio - 0.08),
    fin: i + 1 < bs.length ? Math.min(bs[i + 1][0].inicio - 0.08, p[p.length - 1].fin + 0.5) : Math.min(duracion, p[p.length - 1].fin + 0.6),
  }));
}

const tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const seno = (u) => 0.5 - 0.5 * Math.cos(Math.PI * u);
const sale = (u) => 1 - Math.pow(1 - u, 3);
const limpia = (s) => s.replace(/[–\u2014]/g, " ").replace(/[.,;:!?¡¿"«»()]/g, "");

function colocar(g, b) {
  if (b.sitio) return b.sitio;
  g.font = `600 ${E.tam}px "Inter Aurora"`;
  const anchos = b.palabras.map((w) => g.measureText(limpia(w.texto)).width + (w.clave ? E.tam * 0.5 : 0));
  const total = anchos.reduce((a, x) => a + x, 0) + E.hueco * (anchos.length - 1), k = Math.min(1, E.ancho / total);
  let x = 540 - (total * k) / 2;
  b.k = k;
  return (b.sitio = anchos.map((w) => { const s = { x, w: w * k }; x += (w + E.hueco) * k; return s; }));
}

export function dibujar(g, t, b) {
  const sitio = colocar(g, b), tam = E.tam * b.k, fuera = tramo(t, b.fin - 0.12, b.fin);
  if (t < b.inicio || fuera >= 1) return;
  g.save();
  g.font = `600 ${tam}px "Inter Aurora"`; g.textAlign = "center"; g.textBaseline = "middle";
  b.palabras.forEach((wd, i) => {
    if (t < wd.inicio - 0.08) return;
    const txt = limpia(wd.texto), u = tramo(t, wd.inicio - 0.1, wd.inicio + 0.12), a = seno(u) * (1 - fuera), dy = E.subida * (1 - sale(u));
    const cx = sitio[i].x + sitio[i].w / 2, cy = E.y + dy;
    g.save(); g.globalAlpha = a;
    if (wd.clave) {
      // la pastilla de cristal: luz blanca, filo más claro arriba y un subrayado de luz en degradado
      const w = sitio[i].w, h = tam * 1.32, x0 = cx - w / 2, y0 = cy - h / 2;
      g.shadowColor = "rgba(3,2,20,0.45)"; g.shadowBlur = 26; g.shadowOffsetY = 10;
      g.fillStyle = "rgba(255,255,255,0.15)"; g.beginPath(); g.roundRect(x0, y0, w, h, h / 2); g.fill();
      g.shadowColor = "rgba(0,0,0,0)"; g.shadowBlur = 0; g.shadowOffsetY = 0;
      const f = g.createLinearGradient(x0, y0, x0 + w, y0 + h);
      f.addColorStop(0, "rgba(255,255,255,0.8)"); f.addColorStop(0.5, "rgba(255,255,255,0.25)"); f.addColorStop(1, "rgba(255,255,255,0.4)");
      g.strokeStyle = f; g.lineWidth = 2; g.beginPath(); g.roundRect(x0 + 1, y0 + 1, w - 2, h - 2, h / 2 - 1); g.stroke();
      const lu = seno(tramo(t, wd.inicio, wd.inicio + 0.6)), d = g.createLinearGradient(x0, 0, x0 + w, 0);
      d.addColorStop(0, "#7a5cff"); d.addColorStop(1, "#43d3f2");
      g.shadowColor = "rgba(67,211,242,0.8)"; g.shadowBlur = 14; g.fillStyle = d;
      g.beginPath(); g.roundRect(cx - (w * 0.62 * lu) / 2, y0 + h + 8, w * 0.62 * lu, 6, 3); g.fill();
      g.shadowBlur = 0;
    }
    g.shadowColor = `rgba(6,4,36,${0.6 * a})`; g.shadowBlur = 16; g.shadowOffsetY = 3;
    g.fillStyle = "rgba(255,255,255,0.97)"; g.fillText(txt, cx, cy + tam * 0.02);
    g.restore();
  });
  g.restore();
}
