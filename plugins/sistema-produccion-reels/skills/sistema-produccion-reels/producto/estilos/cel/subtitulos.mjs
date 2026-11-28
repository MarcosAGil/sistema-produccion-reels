// Los subtítulos del look cel: de 1 a 4 palabras en la letra de los rótulos (Nunito 900), blanco papel con contorno
// de tinta gordo y sombra de tinta, como el texto de un dibujo animado. Cada palabra salta (estira y asienta) cuando se
// oye y se queda en su sitio; la palabra clave de la frase va en amarillo. Las letras hierven 12 veces por segundo,
// como la línea del look. Van arriba (de y 318 a 482), centrados, y se leen sobre cualquier fondo por el contorno.
// Los carga motor/lib/subtitulos.mjs para los vídeos con "estilo": "cel".
import { GlobalFonts } from "@napi-rs/canvas";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = fileURLToPath(new URL(".", import.meta.url));
GlobalFonts.registerFromPath(join(AQUI, "motor", "fonts", "nunito-900.ttf"), "Nunito Cel Subs");

const E = { tam: 76, y: 400, ancho: 860, hueco: 22, linea: 86, papel: "#fff6e2", tinta: "#1c1613", clave: "#ffc425", entra: 0.16 };
const FUENTE = `900 ${E.tam}px "Nunito Cel Subs"`;

// llevan su contorno: se leen sobre cualquier cosa
export const franja = null;

const CORTAS = new Set("a al de del el la los las lo un una unos unas y e o u ni en con por para sin que se su sus mi tu te me le les no como pero es ya".split(" "));
const limpia = (s) => String(s).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9ñ]/g, "");
const tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const rebote = (x) => { x = Math.max(0, Math.min(1, x)) - 1; const s = 2.2; return 1 + (s + 1) * x * x * x + s * x * x; };
function hs(...a) { let h = 2166136261 >>> 0; for (const v of a) { h = Math.imul(h ^ ((Math.round(v * 997) | 0) >>> 0), 16777619) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995) >>> 0; h ^= h >>> 15; } return (h >>> 0) / 4294967296; }

// bloques de 1 a 4 palabras (22 letras como mucho), sin pasar de una frase a otra y partiendo en los signos
export function bloques(palabras, duracion) {
  const bs = [];
  let cur = [];
  const cierra = () => { if (cur.length) bs.push(cur); cur = []; };
  palabras.forEach((w, i) => {
    const sig = palabras[i + 1];
    cur.push(w);
    const texto = cur.map((x) => x.texto).join(" ");
    const signo = /[.,?!;:»"”…]$/.test(w.texto), otraFrase = !sig || sig.frase !== w.frase;
    const conSig = sig ? (texto + " " + sig.texto).length : 0;
    const suelta = CORTAS.has(limpia(w.texto)) && sig && !otraFrase && conSig <= 24 && cur.length < 5;
    if (signo || otraFrase || ((cur.length >= 4 || conSig > 22) && !suelta)) cierra();
  });
  cierra();
  return bs.map((ps, i) => {
    const sig = bs[i + 1], fin = ps[ps.length - 1].fin;
    const hasta = sig ? (sig[0].inicio - fin < 0.6 ? sig[0].inicio : fin + 0.4) : Math.min(duracion, fin + 0.6);
    return { palabras: ps, inicio: ps[0].inicio, fin: Math.max(hasta, ps[0].inicio + 0.3), n: i };
  });
}

function colocar(g, b) {
  if (b.sitio) return b.sitio;
  g.font = FUENTE;
  const anchos = b.palabras.map((w) => g.measureText(w.texto).width);
  const lineas = [[]];
  let usado = 0;
  b.palabras.forEach((w, i) => {
    const extra = (lineas[lineas.length - 1].length ? E.hueco : 0) + anchos[i];
    if (usado + extra > E.ancho && lineas[lineas.length - 1].length) { lineas.push([]); usado = 0; }
    usado += extra;
    lineas[lineas.length - 1].push(i);
  });
  const sitio = [], y0 = E.y - ((lineas.length - 1) * E.linea) / 2;
  lineas.forEach((l, j) => {
    const total = l.reduce((s, i, k) => s + anchos[i] + (k ? E.hueco : 0), 0);
    let x = 540 - total / 2;
    for (const i of l) { sitio[i] = { x, y: y0 + j * E.linea, w: anchos[i] }; x += anchos[i] + E.hueco; }
  });
  return (b.sitio = sitio);
}

export function dibujar(g, t, b) {
  const sitio = colocar(g, b), hervor = Math.floor(t * 12) % 4;
  g.save();
  g.font = FUENTE; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.miterLimit = 2;
  b.palabras.forEach((w, i) => {
    const u = tramo(t, w.inicio - 0.04, w.inicio - 0.04 + E.entra);
    if (u <= 0) return;
    const s = sitio[i], k = rebote(u), cx = s.x + s.w / 2, cy = s.y;
    const dx = (hs(i, b.n, hervor) - 0.5) * 3, dy = (hs(i, b.n, hervor, 2) - 0.5) * 3, r = (hs(i, b.n, hervor, 3) - 0.5) * 0.04;
    g.save(); g.translate(cx + dx, cy + dy); g.rotate(r); g.scale(k, k);
    g.fillStyle = E.tinta; g.strokeStyle = E.tinta; g.lineWidth = 14; g.strokeText(w.texto, 4, 6); g.fillText(w.texto, 4, 6);
    g.lineWidth = 11; g.strokeText(w.texto, 0, 0);
    g.fillStyle = w.clave ? E.clave : E.papel; g.fillText(w.texto, -2, 1);
    g.restore();
  });
  g.restore();
}
