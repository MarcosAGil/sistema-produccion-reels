// Los subtítulos del despiece: la letra de las etiquetas (Inter Tight), blanca y gruesa, abajo y centrada, de 1 a 4
// palabras; cada palabra sube un poco al decirse y la palabra clave de la frase va en una pastilla del color de acento,
// como el número de una etiqueta. Abajo, para que arriba quede sitio para la pieza y su columna de etiquetas.
// Los carga motor/lib/subtitulos.mjs cuando guion.json dice "estilo": "despiece".
import { GlobalFonts } from "@napi-rs/canvas";
import { fileURLToPath } from "node:url";

GlobalFonts.registerFromPath(fileURLToPath(new URL("./motor/fonts/inter-tight-latin-800-normal.woff2", import.meta.url)), "DespieceSub");

export const ESTILO = { tam: 78, linea: 90, centro: 1318, ancho: 820, acento: "#F08A5D", tinta: "#ffffff", anticipo: 0.06 };
const E = ESTILO;
// dónde va el texto, para que revisar.mjs compruebe que se lee
export const franja = [130, 1228, 820, 180];

const tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const salir = (u) => 1 - Math.pow(1 - u, 3);
const CORTAS = new Set("a al de del el la los las lo un una unos unas y e o u ni en con por para sin que se su sus mi tu te me le les no como pero es".split(" "));

// de 1 a 4 palabras (24 letras como mucho), sin pasar de una frase a otra; se parte en los signos y una palabra corta
// no se queda sola al final de un bloque
export function bloques(palabras, duracion) {
  const bs = [];
  let cur = [];
  const cierra = () => { if (cur.length) bs.push(cur); cur = []; };
  palabras.forEach((w, i) => {
    if (cur.length && cur[0].frase !== w.frase) cierra();
    const texto = [...cur, w].map((x) => x.texto).join(" ");
    if (cur.length && (cur.length >= 4 || texto.length > 24)) {
      // si la última es corta («de», «la»), se pasa al bloque siguiente
      const ult = cur[cur.length - 1];
      if (cur.length > 1 && CORTAS.has(ult.texto.toLowerCase())) { cur.pop(); cierra(); cur = [ult]; } else cierra();
    }
    cur.push(w);
    if (/[.,?!;:]$/.test(w.texto) && i + 1 < palabras.length) cierra();
  });
  cierra();
  return bs.map((ps, i) => {
    const sig = bs[i + 1];
    const fin = sig ? Math.min(sig[0].inicio - E.anticipo, ps[ps.length - 1].fin + 0.7) : Math.min(duracion, ps[ps.length - 1].fin + 0.5);
    return { palabras: ps, inicio: Math.max(0, ps[0].inicio - E.anticipo), fin: Math.max(fin, ps[0].inicio + 0.3) };
  });
}

function redondo(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

// las palabras de un bloque en una o dos líneas, centradas (se calcula una vez por bloque)
function colocar(g, b) {
  if (b.sitio) return b.sitio;
  g.font = `800 ${E.tam}px DespieceSub`;
  const hueco = g.measureText(" ").width, anchos = b.palabras.map((w) => g.measureText(w.texto).width + (w.clave ? 28 : 0));
  const lineas = [[]]; let usado = 0;
  anchos.forEach((a, i) => {
    const extra = (lineas[lineas.length - 1].length ? hueco : 0) + a;
    if (usado + extra > E.ancho && lineas[lineas.length - 1].length) { lineas.push([]); usado = 0; }
    usado += (lineas[lineas.length - 1].length ? hueco : 0) + a; lineas[lineas.length - 1].push(i);
  });
  const sitio = [], y0 = E.centro - ((lineas.length - 1) * E.linea) / 2;
  lineas.forEach((l, j) => {
    const total = l.reduce((s, i, k) => s + anchos[i] + (k ? hueco : 0), 0);
    let x = 540 - total / 2;
    for (const i of l) { sitio[i] = { x, w: anchos[i], y: y0 + j * E.linea }; x += anchos[i] + hueco; }
  });
  return (b.sitio = sitio);
}

export function dibujar(g, t, b) {
  const sitio = colocar(g, b);
  g.textBaseline = "middle"; g.textAlign = "left";
  g.font = `800 ${E.tam}px DespieceSub`;
  b.palabras.forEach((w, i) => {
    const sale = w.inicio - E.anticipo, u = salir(tramo(t, sale, sale + 0.12));
    if (u <= 0) return;
    const s = sitio[i], dy = 14 * (1 - u);
    g.globalAlpha = u;
    if (w.clave) {
      const k = salir(tramo(t, sale + 0.04, sale + 0.2));
      g.shadowColor = "rgba(0,0,0,0.45)"; g.shadowBlur = 18; g.shadowOffsetY = 3;
      g.fillStyle = E.acento; redondo(g, s.x + (s.w * (1 - k)) / 2, s.y - E.tam * 0.56 + dy, s.w * k, E.tam * 1.12, 12); g.fill();
      g.shadowColor = "rgba(0,0,0,0)";
      g.fillStyle = "#14110f"; g.fillText(w.texto, s.x + 14, s.y + 3 + dy);
    } else {
      g.shadowColor = "rgba(0,0,0,0.8)"; g.shadowBlur = 16; g.shadowOffsetY = 3;
      g.lineJoin = "round"; g.lineWidth = 7; g.strokeStyle = "rgba(0,0,0,0.35)"; g.strokeText(w.texto, s.x, s.y + 3 + dy);
      g.fillStyle = E.tinta; g.fillText(w.texto, s.x, s.y + 3 + dy);
      g.shadowColor = "rgba(0,0,0,0)";
    }
  });
  g.globalAlpha = 1;
}
