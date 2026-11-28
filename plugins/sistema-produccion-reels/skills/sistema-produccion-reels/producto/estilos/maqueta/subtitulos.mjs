// Los subtítulos del look maqueta: los de la casa (pocas palabras arriba, cada una aparece al decirse, la que suena en
// blanco y negrita, las dichas en gris), dentro de una pastilla oscura: así se leen sobre el blanco de la maqueta y
// sobre cualquier fondo. La palabra clave de cada frase va en una píldora del color de acento.
// La pastilla es OPACA (lo de debajo nunca se transparenta y se mezcla con las letras) y lleva un filo claro para que
// se vea también sobre un fondo oscuro (una pantalla, la noche).
// Los carga motor/lib/subtitulos.mjs para los vídeos con "estilo": "maqueta".
import { GlobalFonts } from "@napi-rs/canvas";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = fileURLToPath(new URL("../..", import.meta.url));
for (const p of ["Medium", "Bold", "ExtraBold"]) GlobalFonts.registerFromPath(join(RAIZ, "letra", `Figtree-${p}.ttf`), "Figtree");

const E = {
  tam: 66, linea: 80, izq: 150, ancho: 780, arriba: 330, hueco: 17,
  tinta: "#ffffff", dicha: "#93a3b8", marca: "#2f7cf6", fondo: "#121b2b", borde: "rgba(255,255,255,0.22)",
  anticipo: 0.08,
};

// la pastilla lleva el texto: se lee sobre cualquier fondo (no hace falta comprobar la franja)
export const franja = null;

// bloques de pocas palabras (6 o 30 letras como mucho), sin mezclar frases
export function bloques(palabras, duracion) {
  const bs = [];
  for (const w of palabras) {
    const b = bs[bs.length - 1];
    const largo = b ? b.palabras.map((p) => p.texto).join(" ").length + w.texto.length + 1 : 0;
    if (!b || b.frase !== w.frase || b.palabras.length >= 6 || largo > 30) bs.push({ frase: w.frase, palabras: [w] });
    else b.palabras.push(w);
  }
  bs.forEach((b, i) => {
    b.inicio = Math.max(0, b.palabras[0].inicio - E.anticipo);
    const sig = bs[i + 1];
    b.fin = sig ? Math.min(sig.palabras[0].inicio - E.anticipo, b.palabras[b.palabras.length - 1].fin + 0.6) : duracion;
    // si el siguiente llega enseguida, la pastilla no se apaga entre medias
    if (sig && sig.palabras[0].inicio - E.anticipo - b.fin < 0.25) b.fin = sig.palabras[0].inicio - E.anticipo;
  });
  return bs;
}

const salir = (u) => 1 - Math.pow(1 - u, 2);
const rebote = (u) => { const s = 2.2; u -= 1; return u * u * ((s + 1) * u + s) + 1; };
const tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));

function redondo(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

// dónde va cada palabra del bloque (una vez por bloque): centrado, en una o dos líneas
function colocar(g, b) {
  if (b.sitio) return b.sitio;
  g.font = `700 ${E.tam}px Figtree`;
  const anchos = b.palabras.map((w) => g.measureText(w.texto).width + (w.clave ? 36 : 0));
  const lineas = [[]];
  let usado = 0;
  b.palabras.forEach((w, i) => {
    const extra = (lineas[lineas.length - 1].length ? E.hueco : 0) + anchos[i];
    if (usado + extra > E.ancho && lineas[lineas.length - 1].length) { lineas.push([]); usado = 0; }
    usado += (lineas[lineas.length - 1].length ? E.hueco : 0) + anchos[i];
    lineas[lineas.length - 1].push(i);
  });
  const sitio = [];
  let x0 = Infinity, x1 = -Infinity;
  lineas.forEach((l, j) => {
    const total = l.reduce((s, i, k) => s + anchos[i] + (k ? E.hueco : 0), 0);
    let x = E.izq + (E.ancho - total) / 2;
    x0 = Math.min(x0, x); x1 = Math.max(x1, x + total);
    for (const i of l) { sitio[i] = { x, w: anchos[i], y: E.arriba + j * E.linea }; x += anchos[i] + E.hueco; }
  });
  b.caja = { x: x0 - 34, y: E.arriba - 14, w: x1 - x0 + 68, h: lineas.length * E.linea + 28 };
  return (b.sitio = sitio);
}

export function dibujar(g, t, b) {
  const sitio = colocar(g, b), c = b.caja;
  // la pastilla: entra con un pequeño rebote y se va con el bloque
  const u = tramo(t, b.inicio, b.inicio + 0.14), sale = tramo(t, b.fin - 0.1, b.fin), k = rebote(u);
  g.save();
  g.globalAlpha = salir(u) * (1 - sale);
  const cx = c.x + c.w / 2, cy = c.y + c.h / 2, s = 0.94 + 0.06 * k;
  g.translate(cx, cy); g.scale(s, s); g.translate(-cx, -cy);
  g.shadowColor = "rgba(10,20,40,0.35)"; g.shadowBlur = 30; g.shadowOffsetY = 10;
  redondo(g, c.x, c.y, c.w, c.h, 30); g.fillStyle = E.fondo; g.fill();
  g.shadowColor = "rgba(0,0,0,0)";
  g.strokeStyle = E.borde; g.lineWidth = 3; g.stroke();
  g.textBaseline = "middle";
  b.palabras.forEach((w, i) => {
    const ap = w.inicio - E.anticipo, v = tramo(t, ap, ap + 0.07);
    if (v <= 0) return;
    const st = sitio[i], sig = b.palabras[i + 1], dicha = !w.clave && sig && t >= sig.inicio - E.anticipo;
    g.globalAlpha = salir(v) * (1 - sale);
    if (w.clave) {
      const p = rebote(tramo(t, ap + 0.04, ap + 0.2)), pw = st.w * (0.7 + 0.3 * p), px = st.x + (st.w - pw) / 2;
      redondo(g, px, st.y + 4, pw, E.linea - 8, 22); g.fillStyle = E.marca; g.fill();
    }
    g.font = `${dicha ? 500 : 700} ${E.tam}px Figtree`;
    const ancho = g.measureText(w.texto).width;
    g.filter = v < 1 ? `blur(${(7 * (1 - salir(v))).toFixed(2)}px)` : "none";
    g.fillStyle = dicha ? E.dicha : E.tinta;
    g.fillText(w.texto, st.x + (st.w - ancho) / 2, st.y + E.linea / 2 + 2);
    g.filter = "none";
  });
  g.restore();
}
