// Los subtítulos del estilo profesor: como los apuntes de la pizarra. Una sola línea arriba a la izquierda, debajo de
// la etiqueta en mono, en Instrument Sans de tinta sobre el papel, de 2 a 5 palabras partidas por el sentido. Cada
// palabra aparece cuando se oye (nunca antes) y la palabra clave de cada frase (`clave` en guion.json; si no, la más
// larga del trozo) va en Instrument Serif cursiva roja, un poco más grande.
// Los carga motor/lib/subtitulos.mjs para los vídeos con "estilo": "profesor".
import { GlobalFonts } from "@napi-rs/canvas";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = fileURLToPath(new URL(".", import.meta.url));
GlobalFonts.registerFromPath(join(AQUI, "motor", "fonts", "InstrumentSans.ttf"), "ProfSans");
GlobalFonts.registerFromPath(join(AQUI, "motor", "fonts", "InstrumentSerif-Italic.ttf"), "ProfSerif");

const E = {
  x: 90, y: 300, ancho: 900, tam: 58, tamClave: 66, hueco: 15,
  tinta: "#1E1C1A", rojo: "#D7372C",
  max: 5, letras: 27, // como mucho 5 palabras o 27 letras por trozo
};

// tinta sobre el papel: la escena deja libre esa franja (x 90-990, y 250-350), así que se lee siempre
export const franja = null;

const limpia = (s) => s.replace(/ /g, " ");
// trozos por el sentido: se corta en el punto, en los dos puntos, en la coma (con 2 palabras o más) o al llenarse;
// nunca se deja una palabra sola
export function bloques(palabras, duracion) {
  const bs = [];
  let cur = [];
  palabras.forEach((w, k) => {
    cur.push(w);
    const sig = palabras[k + 1], finFrase = !sig || sig.frase !== w.frase;
    const quedan = finFrase ? 0 : palabras.slice(k + 1).filter((x) => x.frase === w.frase).length;
    const largo = cur.map((x) => limpia(x.texto)).join(" ").length + (sig ? sig.texto.length + 1 : 0);
    let corta = finFrase || /[.!?:]$/.test(w.texto) || (/[,;]$/.test(w.texto) && cur.length >= 2) || cur.length >= E.max || largo > E.letras;
    if (corta && !finFrase && (quedan === 1 || cur.length === 1)) corta = false;
    if (corta) { bs.push({ frase: w.frase, palabras: cur }); cur = []; }
  });
  if (cur.length) bs.push({ frase: cur[0].frase, palabras: cur });
  bs.forEach((b, i) => {
    b.inicio = b.palabras[0].inicio;
    const sig = bs[i + 1];
    b.fin = sig ? sig.palabras[0].inicio : Math.min(duracion, b.palabras[b.palabras.length - 1].fin + 0.8);
    // la clave del trozo: la de la frase; si no está en este trozo, la palabra más larga (de 6 letras o más)
    let k = b.palabras.findIndex((w) => w.clave);
    if (k < 0) {
      const c = b.palabras.map((w, j) => [w.texto.replace(/[^\p{L}\p{N}]/gu, "").length, j]).filter((x) => x[0] >= 6).sort((a, z) => z[0] - a[0]);
      k = c.length ? c[0][1] : -1;
    }
    b.k = k;
  });
  return bs;
}

const tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const sale = (u) => 1 - (1 - u) ** 3;

export function dibujar(g, t, b) {
  // dónde va cada palabra (una vez por trozo)
  if (!b.sitio) {
    let x = E.x;
    b.sitio = b.palabras.map((w, j) => {
      g.font = j === b.k ? `italic ${E.tamClave}px ProfSerif` : `500 ${E.tam}px ProfSans`;
      const ancho = g.measureText(limpia(w.texto)).width, s = { x, ancho };
      x += ancho + E.hueco;
      return s;
    });
    const total = x - E.hueco - E.x;
    if (total > E.ancho) { const k = E.ancho / total; b.escala = k; } else b.escala = 1;
  }
  g.save();
  g.translate(E.x, E.y); g.scale(b.escala, b.escala); g.translate(-E.x, -E.y);
  g.textBaseline = "alphabetic";
  b.palabras.forEach((w, j) => {
    const u = tramo(t, w.inicio, w.inicio + 0.12);
    if (u <= 0) return; // nunca antes de que suene
    const s = b.sitio[j], clave = j === b.k;
    g.globalAlpha = sale(u);
    g.font = clave ? `italic ${E.tamClave}px ProfSerif` : `500 ${E.tam}px ProfSans`;
    g.fillStyle = clave ? E.rojo : E.tinta;
    g.fillText(limpia(w.texto), s.x, E.y + 6 * (1 - sale(u)));
  });
  g.restore();
}
