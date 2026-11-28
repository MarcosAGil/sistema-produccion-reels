// Los subtítulos de la pizarra: escritos con tiza blanca, en la letra de la pizarra (mayúsculas de palo,
// motor/src/letra.js), en la franja de abajo (base de la primera línea en y 1308, la segunda en 1408). Tamaño 76
// (mayúscula de 55 px) y tiza gruesa (9,5 px, el doble de lo que pide la letra a ese tamaño) para que se lean en el
// móvil. Cada palabra aparece ENTERA cuando se oye (0,05 s antes): la tiza se posa entera en 0,1 s (de transparente a
// llena), nunca letra a letra ni trazo a trazo. La palabra clave de la frase (clave en guion.json) va en tiza amarilla y se subraya cuando ya
// se lee. Detrás, un velo de pizarra oscura para que se lean aunque pasen por encima de un dibujo. El grano de la
// pizarra se come la tiza igual que en la escena.
// Bloques: se parte cada frase buscando bloques de unas 18 letras, en la coma si la hay, sin dejar una palabra corta
// al final de un bloque («Y», «DE», «EL») ni un bloque huérfano de menos de 9 letras («Y CINCO.»). Una o dos líneas
// de 800 px como mucho, centradas en x 530 (de x 130 a 930: nada a la derecha de x 950).
// Los carga motor/lib/subtitulos.mjs para los vídeos con "estilo": "pizarra".
import { createCanvas } from "@napi-rs/canvas";
import { S } from "./motor/src/base.js";
import { linea, punto, erosiona, PIZARRA } from "./motor/src/tiza.js";
import { trazosDe, medida } from "./motor/src/letra.js";

S.fabrica = (w, h) => createCanvas(w, h);
const E = { tam: 76, w: 9.5, y: 1308, linea: 100, centro: 530, ancho: 800, anticipo: 0.05, entra: 0.1, y0: 1200, alto: 240, maxPalabras: 5, objetivo: 18 };
export const franja = null;   // tiza clara sobre pizarra con velo propio: se comprueba mirando, no por brillo

const limpia = (s) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9ñ]/g, "");
const CORTAS = new Set("a al de del el la los las lo un una unos unas y e o u ni en con por para sin que se su sus mi tu te me le les no ya muy mas".split(" "));
const tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const ESP = () => E.tam * 0.36;
const ancho = (s) => medida(s, E.tam);

// en una o dos líneas, la más pareja, sin acabar la primera en una palabra corta; null si no cabe
function lineas(ws, textos) {
  const total = (a, z) => ws.slice(a, z).reduce((s, x, i) => s + x + (i ? ESP() : 0), 0);
  if (total(0, ws.length) <= E.ancho) return [[0, ws.length]];
  let mejor = null, m = 1e9;
  for (let k = 1; k < ws.length; k++) {
    const a = total(0, k), b = total(k, ws.length);
    if (a > E.ancho || b > E.ancho) continue;
    const c = Math.abs(a - b) + (CORTAS.has(limpia(textos[k - 1])) ? 400 : 0);
    if (c < m) { m = c; mejor = [[0, k], [k, ws.length]]; }
  }
  return mejor;
}

function partir(ws) {
  const n = ws.length, best = Array(n + 1).fill(Infinity), de = Array(n + 1).fill(0);
  best[0] = 0;
  const coste = (a, z) => {
    const ps = ws.slice(a, z), k = ps.length, textos = ps.map((w) => w.texto), L = textos.join(" ").length;
    if (k > E.maxPalabras || (k > 1 && !lineas(textos.map(ancho), textos))) return Infinity;
    let c = (L - E.objetivo) ** 2 / 40;
    const ult = limpia(textos[k - 1]);
    if (z < n && CORTAS.has(ult)) c += 120;
    if (L < 9 && n > k) c += 90;
    if (k === 1 && n > 1 && ult.length < 5) c += 60;
    if (z < n && /[,;:]$/.test(textos[k - 1])) c -= 25;
    for (let i = 0; i < k - 1; i++) if (/[,;:]$/.test(textos[i])) c += 30;
    if (ps[k - 1].fin - ps[0].inicio < 0.45 && n > k) c += 25;
    return c;
  };
  for (let z = 1; z <= n; z++) for (let a = Math.max(0, z - E.maxPalabras); a < z; a++) {
    const c = best[a] + coste(a, z);
    if (c < best[z]) { best[z] = c; de[z] = a; }
  }
  const out = [];
  for (let z = n; z > 0; z = de[z]) out.unshift(ws.slice(de[z], z));
  return out;
}

export function bloques(palabras, duracion) {
  const frases = [];
  for (const w of palabras) { const f = frases[frases.length - 1]; if (f && f[0].frase === w.frase) f.push(w); else frases.push([w]); }
  const bs = frases.flatMap(partir);
  return bs.map((ps, i) => {
    const sig = bs[i + 1], fin = ps[ps.length - 1].fin, ini = Math.max(0, ps[0].inicio - E.anticipo);
    return { palabras: ps, inicio: ini, fin: sig ? (sig[0].inicio - fin < 0.7 ? Math.max(ini + 0.1, sig[0].inicio - E.anticipo) : fin + 0.45) : Math.min(duracion, fin + 0.7) };
  });
}

function colocar(b) {
  if (b.sitio) return b.sitio;
  const textos = b.palabras.map((w) => w.texto), ws = textos.map(ancho);
  const ls = lineas(ws, textos) || [[0, ws.length]], sitio = [];
  const total = (a, z) => ws.slice(a, z).reduce((s, x, i) => s + x + (i ? ESP() : 0), 0);
  ls.forEach(([a, z], j) => { let x = E.centro - total(a, z) / 2; for (let i = a; i < z; i++) { sitio[i] = { x, w: ws[i], y: E.y + j * E.linea }; x += ws[i] + ESP(); } });
  b.lineas = ls.map(([a, z]) => ({ x0: sitio[a].x, x1: sitio[z - 1].x + sitio[z - 1].w, y: sitio[a].y }));
  return (b.sitio = sitio);
}

let CAPA = null;
export function dibujar(g, t, b) {
  const sitio = colocar(b);
  const visto = b.palabras.map((w) => { const a = Math.max(w.inicio - E.anticipo, b.inicio); return tramo(t, a, a + E.entra); });
  if (!visto.some((k) => k > 0)) return;
  // el velo de pizarra oscura detrás de las líneas que ya han empezado
  g.save(); g.filter = "blur(22px)"; g.fillStyle = PIZARRA.oscuro || "#152820";
  b.lineas.forEach((l) => {
    // solo detrás de lo que ya está escrito: el velo crece con las palabras, no se adelanta a ellas
    const ya = b.palabras.map((w, i) => i).filter((i) => sitio[i].y === l.y && visto[i] > 0);
    if (!ya.length) return;
    const x1 = Math.max(...ya.map((i) => sitio[i].x + sitio[i].w));
    g.globalAlpha = 0.85; g.fillRect(l.x0 - 40, l.y - E.tam * 0.95, x1 - l.x0 + 80, E.tam * 1.3);
  });
  g.restore();
  // la tiza, en su capa (la franja de abajo), y el grano encima
  if (!CAPA) CAPA = createCanvas(1080, E.alto);
  const k = CAPA.getContext("2d");
  k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, 1080, E.alto); k.setTransform(1, 0, 0, 1, 0, -E.y0);
  S.g = k; S.t = t; S.B = Math.floor(t * 12 + 1e-6);
  b.palabras.forEach((w, i) => {
    if (visto[i] <= 0) return;
    const s = sitio[i], col = w.clave ? "amarilla" : "blanca";
    // la palabra entera de una vez: la tiza se posa (de transparente a llena en 0,1 s), nunca a trozos
    const al = 0.2 + 0.8 * visto[i];
    for (const it of trazosDe(w.texto, s.x, s.y, E.tam, { col, key: "sub" + limpia(w.texto) + i, w: E.w }).lista) {
      if (it.puntos) it.puntos.forEach((q, j) => punto(q[0], q[1], it.r ?? 6, { col: it.col, alfa: al, key: "subp" + i + j }));
      else linea(it.P, { ...it, p: 1, alfa: al, polvo: visto[i] >= 1 });
    }
    if (w.clave && visto[i] >= 1) {
      const a = Math.max(w.inicio - E.anticipo, b.inicio) + E.entra, q = tramo(t, a, a + 0.25);
      if (q > 0) linea([[s.x - 6, s.y + 18], [s.x + s.w * 0.5, s.y + 15], [s.x + s.w + 8, s.y + 11]], { col: "amarilla", w: 7, p: q, key: "subr" + i });
    }
  });
  erosiona(k, [1, 0, 0, 1, 0, -E.y0], 0.7);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(CAPA, 0, E.y0); g.restore();
}
