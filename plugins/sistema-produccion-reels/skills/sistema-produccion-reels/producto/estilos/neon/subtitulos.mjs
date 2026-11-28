// Los subtítulos del look neón: también son tubos. De 1 a 3 palabras, en las mayúsculas de tubo del look (glifos.js),
// blanco cálido con halo rosa; la palabra clave de la frase (clave en guion.json), en ámbar. Cada palabra se enciende al
// decirse con un destello corto (no un parpadeo largo: lo que parpadea no se lee). Van en la franja de los subtítulos
// (y 400, entre 318 y 482) con una sombra oscura detrás: se leen sobre cualquier fondo.
// Los carga motor/lib/subtitulos.mjs para los vídeos con "estilo": "neon".
import { tramosTexto, anchoLinea, ESPACIO } from "./motor/src/glifos.js";

const E = { tam: 62, y: 400, ancho: 880, letras: 16, minTam: 40 };
const COL = { normal: "#fff1dc", halo: "#ff3d9e", clave: "#ffb02e", haloClave: "#ff7a1a" };
export const franja = null;   // llevan sombra y halo: se leen sobre cualquier fondo

const CORTAS = new Set("a al de del el la los las lo un una unos unas y e o u ni en con por para sin que se su sus mi tu te me le les no".split(" "));
const limpia = (s) => s.replace(/[\u2013\u2014]/g, " ").replace(/[.,;:!?¡¿"«»()]/g, "").toUpperCase();

export function bloques(palabras, duracion) {
  const bs = []; let cur = [];
  const cierra = () => { if (cur.length) bs.push(cur); cur = []; };
  palabras.forEach((w, i) => {
    const sig = palabras[i + 1];
    if (cur.length && cur[0].frase !== w.frase) cierra();
    if (cur.length && [...cur, w].map((x) => limpia(x.texto)).join(" ").length > E.letras) cierra();
    cur.push(w);
    const signo = /[.,?!;:]$/.test(w.texto), suelta = CORTAS.has(w.texto.toLowerCase()) && sig && sig.frase === w.frase;
    if (signo || (cur.length >= 3 && !suelta) || !sig || sig.frase !== w.frase) cierra();
  });
  cierra();
  return bs.map((p, i) => ({
    palabras: p, inicio: Math.max(0, p[0].inicio - 0.06),
    fin: i + 1 < bs.length ? Math.min(bs[i + 1][0].inicio - 0.06, p[p.length - 1].fin + 0.5) : Math.min(duracion, p[p.length - 1].fin + 0.6),
  }));
}

// el destello al encenderse: 40 ms encendida, 40 ms apagada, y ya fija
const luz = (d) => (d < 0 ? 0 : d < 0.04 ? 1 : d < 0.08 ? 0.15 : Math.min(1, 0.7 + d * 4));

function colocar(b) {
  if (b.sitio) return b;
  const txt = b.palabras.map((w) => limpia(w.texto));
  const total = anchoLinea(txt.join(" "));
  b.tam = Math.max(E.minTam, Math.min(E.tam, E.ancho / Math.max(0.01, total)));
  let x = 540 - (total * b.tam) / 2;
  b.sitio = txt.map((s) => { const r = { s, x }; x += (anchoLinea(s) + anchoLinea(" ") + ESPACIO * 2) * b.tam; return r; });
  return b;
}
const linea = (g, tr) => { g.beginPath(); g.moveTo(tr[0][0], tr[0][1]); for (let i = 1; i < tr.length; i++) g.lineTo(tr[i][0], tr[i][1]); };

export function dibujar(g, t, b) {
  colocar(b);
  if (t < b.inicio || t > b.fin) return;
  const tam = b.tam, w = Math.max(5, tam * 0.11), y0 = E.y - tam / 2, sale = t > b.fin - 0.06 ? 0 : 1;
  g.save(); g.lineCap = "round"; g.lineJoin = "round";
  b.palabras.forEach((wd, i) => {
    const k = luz(t - (wd.inicio - 0.06)) * sale;
    if (k <= 0) return;
    const { tramos } = tramosTexto(b.sitio[i].s, b.sitio[i].x, y0, tam);
    const col = wd.clave ? COL.clave : COL.normal, halo = wd.clave ? COL.haloClave : COL.halo;
    // la sombra que la separa del fondo
    g.shadowColor = "rgba(0,0,0,0.95)"; g.shadowBlur = 26; g.strokeStyle = "rgba(4,4,8,0.85)"; g.lineWidth = w * 3.2;
    for (const tr of tramos) { linea(g, tr); g.stroke(); }
    // el gas con su halo, el núcleo y el hilo blanco
    g.globalAlpha = k;
    g.shadowColor = halo; g.shadowBlur = 22; g.strokeStyle = halo; g.lineWidth = w * 1.05;
    for (const tr of tramos) { linea(g, tr); g.stroke(); }
    g.shadowBlur = 8; g.strokeStyle = col; g.lineWidth = w * 0.8;
    for (const tr of tramos) { linea(g, tr); g.stroke(); }
    g.shadowBlur = 0; g.strokeStyle = "rgba(255,255,255,0.95)"; g.lineWidth = w * 0.3;
    for (const tr of tramos) { linea(g, tr); g.stroke(); }
    // los electrodos: un punto oscuro en cada punta
    g.globalAlpha = 1; g.fillStyle = "#08080a";
    for (const tr of tramos) for (const p of [tr[0], tr[tr.length - 1]]) { g.beginPath(); g.arc(p[0], p[1], w * 0.5, 0, Math.PI * 2); g.fill(); }
  });
  g.restore();
}
