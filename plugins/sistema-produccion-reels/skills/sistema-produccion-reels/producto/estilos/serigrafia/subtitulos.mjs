// Los subtítulos del look serigrafía: una tira impresa, como la banda de información de un cartel. Una franja de tinta
// oscura que entra con una pasada de rasqueta de izquierda a derecha (borde rasgado, 0,16 s, lineal), y encima las
// palabras en Anton mayúscula espaciada, color papel, cada una estampada de golpe al decirse (sin fundido, nunca a
// medias). La palabra clave de la frase (clave en guion.json) va en el acento mostaza. Con su registro movido: un eco
// oscuro desplazado debajo de cada letra.
// De 1 a 3 palabras, abajo (centro en y 1368, de y 1316 a 1420: justo encima de lo que tapa Instagram y por debajo de la
// zona de dibujo). La última tira se queda hasta el final. Los carga motor/lib/subtitulos.mjs para "estilo": "serigrafia".
import { GlobalFonts } from "@napi-rs/canvas";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = fileURLToPath(new URL(".", import.meta.url));
GlobalFonts.registerFromPath(join(AQUI, "motor", "fonts", "Anton-Regular.ttf"), "Anton");

const C = { tira: "#151b30", canto: "#2a3254", papel: "#efe5cc", eco: "#0a0e1c", clave: "#efb842" };
const E = { tam: 76, y: 1368, alto: 104, ancho: 880, espacio: 4, hueco: 26, letras: 18 };

// la tira es opaca: se lee sobre cualquier fondo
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
    palabras: p, inicio: Math.max(0, p[0].inicio - 0.08),
    fin: i + 1 < bs.length ? Math.min(bs[i + 1][0].inicio - 0.08, p[p.length - 1].fin + 0.5) : duracion + 10,
    ultimo: i + 1 >= bs.length,
  }));
}

const tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const limpia = (s) => s.replace(/[\u2013\u2014]/g, " ").replace(/[.,;:!?¡¿"«»()]/g, "").toUpperCase();
const azar = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };

function colocar(g, b) {
  if (b.sitio) return b.sitio;
  g.font = `${E.tam}px Anton`; g.letterSpacing = `${E.espacio}px`;
  const anchos = b.palabras.map((w) => g.measureText(limpia(w.texto)).width);
  const total = anchos.reduce((a, x) => a + x, 0) + E.hueco * (anchos.length - 1), k = Math.min(1, (E.ancho - 90) / total);
  let x = 540 - (total * k) / 2;
  b.k = k; b.w = total * k;
  return (b.sitio = anchos.map((w) => { const s = { x }; x += (w + E.hueco) * k; return s; }));
}

export function dibujar(g, t, b) {
  const sitio = colocar(g, b), tam = E.tam * b.k, u = tramo(t, b.inicio, b.inicio + 0.16);
  if (u <= 0 || (!b.ultimo && t >= b.fin)) return;
  const w = b.w + 90, x0 = 540 - w / 2, y0 = E.y - E.alto / 2;
  g.save();
  // la pasada: el borde de delante rasgado (de x0 a x1)
  const frente = x0 - 30 + (w + 60) * u, R = azar(Math.round(b.inicio * 1000) + 7);
  g.beginPath(); g.moveTo(x0 - 40, y0 - 10);
  for (let i = 0; i <= 10; i++) g.lineTo(u >= 1 ? x0 + w + 40 : frente - 22 * R(), y0 - 10 + ((E.alto + 20) * i) / 10);
  g.lineTo(x0 - 40, y0 + E.alto + 10); g.closePath(); g.clip();
  // la tira: su canto claro arriba a la izquierda, la tinta y su registro
  g.fillStyle = C.canto; g.fillRect(x0 - 2, y0 - 2, w, E.alto);
  g.fillStyle = C.tira; g.fillRect(x0, y0, w, E.alto);
  g.fillStyle = C.clave; g.fillRect(x0, y0 + E.alto - 7, w, 7);
  g.restore();
  // las palabras: cada una cae de golpe al decirse
  g.save();
  g.font = `${tam}px Anton`; g.letterSpacing = `${E.espacio * b.k}px`; g.textAlign = "left"; g.textBaseline = "middle";
  b.palabras.forEach((wd, i) => {
    if (t < wd.inicio - 0.08) return;
    const txt = limpia(wd.texto), x = sitio[i].x, y = E.y + 1;
    g.fillStyle = C.eco; g.fillText(txt, x + 3, y + 3);
    g.fillStyle = wd.clave ? C.clave : C.papel; g.fillText(txt, x, y);
  });
  g.restore();
}
