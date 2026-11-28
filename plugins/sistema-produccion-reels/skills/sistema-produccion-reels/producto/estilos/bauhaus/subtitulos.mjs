// Los subtítulos del look bauhaus: una regleta de papel con una barra negra a la izquierda, como una línea de
// composición tipográfica. Las palabras en minúscula (la minúscula universal de la escuela), Poppins 700 negra de
// 74 px, aparecen enteras al decirse, quietas en su línea base; la palabra clave de la frase (clave
// en guion.json) va calada en papel sobre un bloque rojo. De 1 a 4 palabras que quepan en 860 px de texto, en la
// franja de arriba (regleta de y 334 a 466), centradas. La regleta tapa lo que haya detrás, así que se lee sobre
// cualquier fondo. Los carga motor/lib/subtitulos.mjs para "estilo": "bauhaus".
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = fileURLToPath(new URL(".", import.meta.url));
GlobalFonts.registerFromPath(join(AQUI, "motor", "fonts", "poppins-700.ttf"), "PoppinsBauhaus");

const C = { papel: "#F1E9DA", negro: "#111111", rojo: "#E03C31", amarillo: "#F2B705" };
// tam: cuerpo de la letra; min: nunca por debajo; y: centro de la regleta; alto: la regleta (y 334 a 466);
// texto: ancho máximo del texto de un bloque (la regleta, con sus márgenes, cabe entre x 60 y 1020)
const E = { tam: 74, min: 56, y: 400, alto: 132, texto: 860, hueco: 22, margenIz: 44, margenDe: 44, abre: 0.14 };
// Poppins 700: los trazos de minúscula suben 0,81 del cuerpo y los descendentes (g, p, q, j, y) bajan 0,27. La línea
// base se pone para que esa altura entera quede centrada en la regleta, con 26 px de papel arriba y abajo.
const BASE = E.y + ((0.81 - 0.27) / 2) * E.tam;

// la regleta va siempre debajo del texto: se lee sobre cualquier fondo
export const franja = null;

const mide = createCanvas(8, 8).getContext("2d");
const limpia = (s) => s.replace(/[\u2013\u2014]/g, " ").replace(/[.,;:!?¡¿"«»()]/g, "").toLowerCase();
const ancho = (w, tam = E.tam) => { mide.font = `700 ${tam}px PoppinsBauhaus`; return mide.measureText(limpia(w.texto)).width + (w.clave ? tam * 0.36 : 0); };
const anchoDe = (ws) => ws.reduce((a, w) => a + ancho(w), 0) + E.hueco * (ws.length - 1);

const CORTAS = new Set("a al de del el la los las lo un una y e o u ni en con por para sin que se su sus mi tu te me le les no".split(" "));
export function bloques(palabras, duracion) {
  const bs = []; let cur = [];
  const cierra = () => { if (cur.length) bs.push(cur); cur = []; };
  palabras.forEach((w, i) => {
    const sig = palabras[i + 1];
    if (cur.length && cur[0].frase !== w.frase) cierra();
    if (cur.length && anchoDe([...cur, w]) > E.texto) cierra();
    cur.push(w);
    const signo = /[.,?!;:]$/.test(w.texto), suelta = CORTAS.has(w.texto.toLowerCase()) && sig && sig.frase === w.frase;
    if (signo || (cur.length >= 4 && !suelta) || !sig || sig.frase !== w.frase) cierra();
  });
  cierra();
  // fin: hasta que empieza el siguiente (o medio segundo después de la última palabra). inicio: la regleta se abre
  // antes de la primera palabra, para que esté abierta del todo cuando suena; si el bloque anterior acaba justo
  // antes, no se abre ni se cierra: se cambia el texto de golpe y la regleta no se queda nunca vacía.
  const out = bs.map((p, i) => ({
    palabras: p,
    fin: i + 1 < bs.length ? Math.min(bs[i + 1][0].inicio - 0.04, p[p.length - 1].fin + 0.5) : Math.min(duracion, p[p.length - 1].fin + 0.6),
  }));
  out.forEach((b, i) => {
    const prev = out[i - 1], quiere = Math.max(0, b.palabras[0].inicio - E.abre - 0.02);
    b.pegado = !!prev && quiere - prev.fin < 0.12;
    b.inicio = b.pegado ? prev.fin : quiere;
    if (prev) prev.sigue = b.pegado;
  });
  // el último bloque se queda hasta el final del vídeo sin cerrarse: el clip no acaba en una regleta vacía
  const ult = out[out.length - 1];
  if (ult) { ult.sigue = true; ult.fin = duracion + 1; }
  return out;
}

const tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const io2 = (u) => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);

function colocar(b) {
  if (b.sitio) return b.sitio;
  const total = anchoDe(b.palabras);
  // solo encoge si una palabra sola no cabe, y nunca por debajo de 56 px
  b.tam = Math.max(E.min, Math.min(E.tam, (E.tam * E.texto) / total));
  const k = b.tam / E.tam;
  b.w = total * k + E.margenIz + E.margenDe;
  b.x0 = Math.max(60, 540 - b.w / 2);
  let x = b.x0 + E.margenIz;
  return (b.sitio = b.palabras.map((w) => { const s = { x, w: ancho(w) * k }; x += (ancho(w) + E.hueco) * k; return s; }));
}

export function dibujar(g, t, b) {
  if (t < b.inicio || t >= b.fin) return;
  const sitio = colocar(b), tam = b.tam;
  // la regleta se abre desde su barra (izquierda) y se cierra hacia ella; nada se funde. Entre bloques seguidos no.
  const u = b.pegado ? 1 : tramo(t, b.inicio, b.inicio + E.abre), sale = b.sigue ? 0 : tramo(t, b.fin - 0.12, b.fin);
  const abre = io2(u) * (1 - io2(sale));
  const w = b.w, x0 = b.x0, y0 = E.y - E.alto / 2;
  g.save();
  g.beginPath(); g.rect(x0, y0, Math.max(14, w * abre), E.alto); g.clip();
  g.fillStyle = C.papel; g.fillRect(x0, y0, w, E.alto);
  g.fillStyle = C.negro; g.fillRect(x0, y0, 14, E.alto);
  g.fillStyle = C.amarillo; g.fillRect(x0 + w - 26, y0, 26, 26);
  g.textAlign = "left"; g.textBaseline = "alphabetic"; g.font = `700 ${tam}px PoppinsBauhaus`;
  b.palabras.forEach((wd, i) => {
    // la primera palabra está desde que se abre la regleta; las demás aparecen enteras, de golpe y quietas en su línea
    // base, 0,1 s antes de decirse (sin barrido ni subida: así ningún fotograma pilla media palabra ni la corta)
    if (i > 0 && t < wd.inicio - 0.1) return;
    const txt = limpia(wd.texto), s = sitio[i];
    if (wd.clave) {
      g.fillStyle = C.rojo; g.fillRect(s.x - 6, y0 + 14, s.w + 12, E.alto - 28);
      g.fillStyle = C.papel; g.fillText(txt, s.x + tam * 0.12, BASE);
    } else { g.fillStyle = C.negro; g.fillText(txt, s.x, BASE); }
  });
  g.restore();
}
