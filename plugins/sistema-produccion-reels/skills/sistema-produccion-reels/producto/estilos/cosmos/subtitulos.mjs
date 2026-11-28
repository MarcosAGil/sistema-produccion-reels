// Los subtítulos del look cosmos: como el rótulo de la fuente, UNA línea blanca baja y centrada, en frase normal (no en
// mayúsculas), Poppins 700 con la sombra violeta del look (0 2px 14px) y un halo oscuro para que se lea sobre lo claro.
// La palabra clave de la frase (clave en guion.json) va en amarillo #ffc93b, el color del círculo de la etiqueta héroe.
// Van en y 1360 (franja 1300-1420): por encima de lo que tapa Instagram (y 1440) y debajo de la cosa principal.
// Bloques de hasta 28 letras sin mezclar frases; cada bloque sale entero en su primera palabra con un pequeño salto.
// Los carga motor/lib/subtitulos.mjs para los vídeos con "estilo": "cosmos".
import { GlobalFonts } from "@napi-rs/canvas";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = fileURLToPath(new URL(".", import.meta.url));
GlobalFonts.registerFromPath(join(AQUI, "motor", "fonts", "poppins-700.ttf"), "Poppins Cosmos");

const E = { tam: 62, y: 1360, ancho: 860, letras: 28, clave: "#ffc93b" };

// llevan sombra y halo oscuro: se leen sobre cualquier fondo del look
export const franja = null;

const CORTAS = new Set("a al de del el la los las lo un una unos unas y e o u ni en con por para sin que se su sus mi tu te me le les no".split(" "));
export function bloques(palabras, duracion) {
  const bs = []; let cur = [];
  const cierra = () => { if (cur.length) bs.push(cur); cur = []; };
  palabras.forEach((w, i) => {
    const sig = palabras[i + 1];
    if (cur.length && cur[0].frase !== w.frase) cierra();
    if (cur.length && [...cur, w].map((x) => x.texto).join(" ").length > E.letras) {
      // que no se quede una palabra corta colgando al final del bloque
      const colgando = [];
      while (cur.length > 1 && CORTAS.has(cur[cur.length - 1].texto.toLowerCase())) colgando.unshift(cur.pop());
      cierra(); cur.push(...colgando);
    }
    cur.push(w);
    if (/[.?!;:]$/.test(w.texto) || !sig || sig.frase !== w.frase) cierra();
  });
  cierra();
  return bs.map((p, i) => ({
    palabras: p, inicio: Math.max(0, p[0].inicio - 0.08),
    fin: i + 1 < bs.length ? Math.min(bs[i + 1][0].inicio - 0.08, p[p.length - 1].fin + 0.6) : Math.min(duracion, p[p.length - 1].fin + 0.7),
  }));
}

const tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const rebote = (u) => { const s = 2.2; u -= 1; return u * u * ((s + 1) * u + s) + 1; };
const limpia = (s) => s.replace(/[\u2013\u2014]/g, " ");

export function dibujar(g, t, b) {
  const entra = tramo(t, b.inicio, b.inicio + 0.22), fuera = tramo(t, b.fin - 0.08, b.fin);
  if (t < b.inicio || fuera >= 1) return;
  g.font = `700 ${E.tam}px "Poppins Cosmos"`;
  const trozos = b.palabras.map((w) => limpia(w.texto)), esp = g.measureText(" ").width;
  const anchos = trozos.map((x) => g.measureText(x).width), total = anchos.reduce((a, x) => a + x, 0) + esp * (trozos.length - 1);
  const k = Math.min(1, E.ancho / total), s = (0.9 + 0.1 * rebote(entra)) * k;
  g.save();
  g.translate(540, E.y + (1 - entra) * 14); g.scale(s, s);
  g.globalAlpha = Math.min(1, entra * 2) * (1 - fuera);
  g.textAlign = "left"; g.textBaseline = "middle"; g.lineJoin = "round";
  let x = -total / 2;
  trozos.forEach((txt, i) => {
    g.shadowColor = "rgba(10,5,40,0.85)"; g.shadowBlur = 22; g.shadowOffsetY = 3;
    g.lineWidth = 10; g.strokeStyle = "rgba(14,8,48,0.55)"; g.strokeText(txt, x, 0);
    g.shadowColor = "rgba(10,5,40,0.6)"; g.shadowBlur = 14; g.shadowOffsetY = 2;
    g.fillStyle = b.palabras[i].clave ? E.clave : "#ffffff"; g.fillText(txt, x, 0);
    x += anchos[i] + esp;
  });
  g.restore();
}
