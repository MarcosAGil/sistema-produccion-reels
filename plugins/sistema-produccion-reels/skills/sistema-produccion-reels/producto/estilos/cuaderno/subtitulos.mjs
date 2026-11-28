// Los subtítulos del cuaderno: escritos a mano con la letra del look (motor/src/letra.js), en tinta sobre la página,
// en la franja de abajo (base de la primera línea en y 1300). Cada palabra se escribe trazo a trazo cuando se oye
// (nunca antes) y en su sitio de siempre dentro del bloque, así que el bloque no baila. La palabra clave de cada frase
// (clave en guion.json) lleva la pasada del resaltador amarillo cuando ya está escrita. Detrás, un velo de papel muy
// suave para que se lean aunque pasen por encima de un dibujo. Bloques de una o dos líneas (22 letras por línea).
// Los carga motor/lib/subtitulos.mjs para los vídeos con "estilo": "cuaderno".
import { rotuloEn, medida } from "./motor/src/letra.js";

const E = { tam: 76, y: 1300, linea: 92, centro: 520, ancho: 800, porLinea: 22, entra: 0.32, tinta: "#2a2420", resaltador: "#f7d64a", papel: "#f2ead8" };
export const franja = null;   // tinta oscura sobre papel claro con velo propio: se comprueba mirando, no por brillo

const limpia = (s) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
const CORTAS = new Set("a al de del el la los las lo un una y e o u ni en con por para sin que se su sus mi tu te me le les no".split(" "));
const tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));

export function bloques(palabras, duracion) {
  const bs = []; let cur = [];
  const cierra = () => { if (cur.length) bs.push(cur); cur = []; };
  palabras.forEach((w, i) => {
    const sig = palabras[i + 1];
    cur.push(w);
    const texto = cur.map((x) => x.texto).join(" "), otra = !sig || sig.frase !== w.frase;
    // cabe si entra en dos líneas medidas con la letra de verdad (contar letras no basta: «congelarse,» es ancha)
    const cabe = sig ? (texto + " " + sig.texto).length <= E.porLinea * 2 - 4 && corte([...cur, sig].map((x) => medida(x.texto, E.tam))).ancho <= E.ancho : false;
    const suelta = CORTAS.has(limpia(w.texto)) && sig && !otra;
    if (otra || /[.?!;:]$/.test(w.texto) || (!cabe && !suelta) || cur.length >= 7) cierra();
  });
  cierra();
  return bs.map((ps, i) => {
    const sig = bs[i + 1], fin = ps[ps.length - 1].fin;
    return { palabras: ps, inicio: ps[0].inicio, fin: sig ? (sig[0].inicio - fin < 0.7 ? sig[0].inicio : fin + 0.45) : Math.min(duracion, fin + 0.7) };
  });
}

// dónde partir unas palabras (anchos ws) en dos líneas: k = 0 si caben en una; ancho, la línea más larga
function corte(ws) {
  const esp = E.tam * 0.32, w = (a, b) => ws.slice(a, b).reduce((s, x, i) => s + x + (i ? esp : 0), 0);
  if (w(0, ws.length) <= E.ancho || ws.length < 2) return { k: 0, ancho: w(0, ws.length) };
  let mejor = { k: 1, ancho: 1e9 };
  for (let k = 1; k < ws.length; k++) { const a = Math.max(w(0, k), w(k, ws.length)); if (a < mejor.ancho) mejor = { k, ancho: a }; }
  return mejor;
}

function colocar(b) {
  if (b.sitio) return b.sitio;
  const esp = E.tam * 0.32, ws = b.palabras.map((w) => medida(w.texto, E.tam));
  // una línea si cabe; si no, el corte en dos que deja las dos líneas más parejas
  const k = corte(ws).k, lineas = k ? [ws.map((_, i) => i).slice(0, k), ws.map((_, i) => i).slice(k)] : [ws.map((_, i) => i)];
  const sitio = [];
  lineas.forEach((l, j) => {
    const total = l.reduce((s, i, k) => s + ws[i] + (k ? esp : 0), 0);
    let x = E.centro - total / 2;
    for (const i of l) { sitio[i] = { x, w: ws[i], y: E.y + j * E.linea }; x += ws[i] + esp; }
  });
  b.lineas = lineas.map((l) => ({ x0: sitio[l[0]].x, x1: sitio[l[l.length - 1]].x + sitio[l[l.length - 1]].w, y: sitio[l[0]].y }));
  return (b.sitio = sitio);
}

export function dibujar(g, t, b) {
  const sitio = colocar(b), hervor = Math.floor(t * 12 + 1e-6);
  const visto = b.palabras.map((w) => tramo(t, Math.max(w.inicio, b.inicio), Math.max(w.inicio, b.inicio) + Math.min(E.entra, Math.max(0.12, w.fin - w.inicio))));
  if (!visto.some((k) => k > 0)) return;
  // el velo de papel, detrás de las líneas que ya han empezado
  g.save(); g.filter = "blur(22px)"; g.fillStyle = E.papel;
  b.lineas.forEach((l) => { const k = Math.max(...b.palabras.map((w, i) => (sitio[i].y === l.y ? visto[i] : 0))); if (k > 0) { g.globalAlpha = 0.78 * Math.min(1, k * 3); g.fillRect(l.x0 - 30, l.y - E.tam * 0.85, l.x1 - l.x0 + 60, E.tam * 1.2); } });
  g.restore();
  b.palabras.forEach((w, i) => {
    if (visto[i] <= 0) return;
    const s = sitio[i];
    if (w.clave && visto[i] >= 1) {
      const k = tramo(t, Math.max(w.inicio, b.inicio) + E.entra, Math.max(w.inicio, b.inicio) + E.entra + 0.22), xe = s.x + s.w * (1 - (1 - k) ** 3);
      g.save(); g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.85; g.strokeStyle = E.resaltador; g.lineWidth = E.tam * 0.58; g.lineCap = "butt";
      g.beginPath(); g.moveTo(s.x - 10, s.y - E.tam * 0.24 + 3); g.lineTo(xe + 10, s.y - E.tam * 0.28); g.stroke(); g.restore();
    }
    rotuloEn(g, w.texto, s.x, s.y, E.tam, { col: E.tinta, revela: visto[i], hervor, key: "sub" + w.texto + i, peso: 0.09 });
  });
}
