// Los subtítulos del look lowpoly: un rótulo de consola, como las ventanas del HUD (estilo «negro» de texto.js). Una
// caja oscura en bandas con borde claro de 3 px, esquinas mordidas y sombra dura (todo en múltiplos de 3, el píxel
// gordo del look), y dentro Inter 700 de 66 px en amarillo #fff21a, minúscula y sin puntuación. La palabra clave va
// en negro sobre un bloque amarillo, como la opción marcada de un menú. Centrado en y 1290 (de y 1242 a 1338).
// De 1 a 4 palabras cada vez, sin mezclar frases y sin pasar de 740 px de texto (nunca se encoge). Cada bloque sale
// entero cuando se oye su primera palabra (nunca a medio aparecer) y se queda hasta el siguiente.
// Los carga motor/lib/subtitulos.mjs para los vídeos con "estilo": "lowpoly".
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = fileURLToPath(new URL("../..", import.meta.url));
GlobalFonts.registerFromPath(join(RAIZ, "estilos", "kit", "fonts", "inter-700-normal.woff2"), "InterLowpoly");

export const E = {
  tam: 66, y: 1290, alto: 96, pad: 27, maxTexto: 740, espacio: 0.03,
  tinta: "#fff21a", clave: "#140c08", marca: "#fff21a", negro: "#000000",
  arriba: "#262a30", abajo: "#0a0b0d", borde: "#c8c8c8", sombra: "#000000",
};
const FUENTE = `700 ${E.tam}px InterLowpoly`;

// la caja es su propio fondo: se lee sobre cualquier cosa
export const franja = null;

const limpia = (s) => s.replace(/[.,;:!?¡¿«»"()…]/g, "").trim();
const CORTAS = new Set("a al de del el la los las lo un una unos unas y e o u ni en con por para sin que se su sus mi tu te me le les no".split(" "));
const px = (v) => Math.round(v / 3) * 3; // el píxel gordo: todo en múltiplos de 3

// para medir sin lienzo de vídeo
const med = createCanvas(8, 8).getContext("2d");
function ancho(g, s) {
  g.font = FUENTE;
  if ("letterSpacing" in g) g.letterSpacing = `${(E.tam * E.espacio).toFixed(1)}px`;
  return g.measureText(s).width;
}

export function bloques(palabras, duracion) {
  const bs = [];
  for (const w of palabras) {
    const t = limpia(w.texto).toLocaleLowerCase("es"); if (!t) continue;
    const b = bs[bs.length - 1];
    // corta en la frase, a las 4 palabras, si no cabe en 740 px y después de una coma o un punto
    if (!b || b.frase !== w.frase || b.palabras.length >= 4 || ancho(med, b.texto + " " + t) > E.maxTexto || b.corte) bs.push({ frase: w.frase, palabras: [w], texto: t, clave: !!w.clave, inicio: w.inicio, corte: /[,.;:!?]$/.test(w.texto) });
    else { b.palabras.push(w); b.texto += " " + t; b.clave = b.clave || !!w.clave; b.corte = /[,.;:!?]$/.test(w.texto); }
  }
  // una palabra corta al final de un bloque («el», «un», «de») pasa al siguiente si cabe: «por qué flota» / «el hielo»
  for (let i = 0; i < bs.length - 1; i++) {
    const b = bs[i], sig = bs[i + 1], u = b.palabras[b.palabras.length - 1], tu = limpia(u.texto).toLocaleLowerCase("es");
    if (b.palabras.length < 2 || sig.frase !== b.frase || b.corte || !CORTAS.has(tu) || sig.palabras.length >= 4 || ancho(med, tu + " " + sig.texto) > E.maxTexto) continue;
    b.palabras.pop(); b.texto = b.texto.slice(0, -(tu.length + 1)); b.clave = b.palabras.some((p) => p.clave);
    sig.palabras.unshift(u); sig.texto = tu + " " + sig.texto; sig.inicio = u.inicio; sig.clave = sig.clave || !!u.clave;
  }
  bs.forEach((b, i) => {
    const sig = bs[i + 1], u = b.palabras[b.palabras.length - 1];
    b.fin = sig ? (sig.inicio - u.fin > 0.7 ? Math.min(sig.inicio, u.fin + 0.5) : sig.inicio) : Math.min(duracion, u.fin + 0.8);
  });
  return bs;
}

// la caja de diálogo del HUD, a 1080: bandas, borde de 3 px con esquinas mordidas y sombra dura abajo a la derecha
function caja(g, x, y, w, h) {
  g.fillStyle = E.sombra; g.fillRect(x + 9, y + 9, w, h);
  const bandas = 4, c0 = [0x26, 0x2a, 0x30], c1 = [0x0a, 0x0b, 0x0d];
  for (let i = 0; i < bandas; i++) {
    const k = i / (bandas - 1), c = c0.map((v, j) => Math.round(v + (c1[j] - v) * k));
    const a = px(i * h / bandas), b = px((i + 1) * h / bandas);
    g.fillStyle = `rgb(${c.join(",")})`; g.fillRect(x, y + a, w, b - a);
  }
  g.fillStyle = E.borde;
  g.fillRect(x + 6, y, w - 12, 3); g.fillRect(x + 6, y + h - 3, w - 12, 3); g.fillRect(x, y + 6, 3, h - 12); g.fillRect(x + w - 3, y + 6, 3, h - 12);
  for (const [cx, cy] of [[x + 3, y + 3], [x + w - 6, y + 3], [x + 3, y + h - 6], [x + w - 6, y + h - 6]]) g.fillRect(cx, cy, 3, 3);
  g.fillStyle = E.sombra; g.fillRect(x + 9, y + h - 9, w - 18, 3); g.fillRect(x + w - 9, y + 9, 3, h - 18);
}

export function dibujar(g, t, b) {
  ancho(g, "");
  const ps = b.palabras.map((p) => limpia(p.texto).toLocaleLowerCase("es")), hueco = g.measureText(" ").width;
  const total = ps.reduce((s, p, i) => s + g.measureText(p).width + (i ? hueco : 0), 0), esc = Math.min(1, E.maxTexto / total);
  const w = px(total * esc + E.pad * 2), x = px(540 - w / 2), y = px(E.y - E.alto / 2);
  caja(g, x, y, w, E.alto);
  g.translate(540, E.y); g.scale(esc, esc);
  g.textAlign = "left"; g.textBaseline = "middle";
  let xx = -total / 2;
  for (const [i, p] of b.palabras.entries()) {
    const s = limpia(p.texto).toLocaleLowerCase("es"), hueco = i < b.palabras.length - 1 ? " " : "";
    const ws = g.measureText(s).width;
    if (p.clave) {
      // la palabra clave: bloque amarillo con su sombra dura y la letra en negro
      g.fillStyle = E.negro; g.fillRect(px(xx - 9) + 6, -39, px(ws + 18), 81);
      g.fillStyle = E.marca; g.fillRect(px(xx - 9), -42, px(ws + 18), 81);
      g.fillStyle = E.clave; g.fillText(s, xx, 2);
    } else {
      // sombra dura de 3 px abajo, como la letra del HUD
      g.fillStyle = E.negro; g.fillText(s, xx + 3, 5);
      g.fillStyle = E.tinta; g.fillText(s, xx, 2);
    }
    xx += ws + (hueco ? g.measureText(" ").width : 0);
  }
}
