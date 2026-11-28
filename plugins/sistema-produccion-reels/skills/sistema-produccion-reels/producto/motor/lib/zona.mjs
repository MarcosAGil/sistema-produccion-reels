// La zona segura: lo que Instagram tapa con el nombre de la cuenta (arriba), el texto del post (abajo) y la columna de
// botones (a la derecha). Busca los textos del vídeo que caen ahí, sin renderizarlo. Los subtítulos no cuentan: los pone
// el motor en su sitio.
import { dibujar } from "./cuadro.mjs";

export const ZONAS = [
  { nombre: "arriba, donde va el nombre de la cuenta", x0: 0, y0: 0, x1: 1080, y1: 270 },
  { nombre: "abajo, donde va el texto del post", x0: 0, y0: 1440, x1: 1080, y1: 1920 },
  { nombre: "en la columna de botones", x0: 950, y0: 1050, x1: 1080, y1: 1440 },
];
const MARGEN = 4; // px que se perdonan (el borde de una letra)
const SOLO_SIGNOS = /^[\s.,;:·'"«»()\[\]{}\-–]*$/; // una coma suelta no es un texto que se lea

// Los textos que dibuja un lienzo mientras se dibuja el fotograma t: [{ texto, x0, y0, x1, y1 }] en px del vídeo.
function textosLienzo(proy, est, t) {
  const g = est.g, vistos = [];
  const mide = (s, x, y, max) => {
    const texto = String(s).trim();
    if (!texto || g.globalAlpha < 0.15) return;
    const m = g.measureText(String(s));
    let l = x - (m.actualBoundingBoxLeft || 0), r = x + (m.actualBoundingBoxRight || m.width);
    if (max != null && m.width > max && m.width > 0) { const k = max / m.width; l = x + (l - x) * k; r = x + (r - x) * k; }
    const a = y - (m.actualBoundingBoxAscent || 0), b = y + (m.actualBoundingBoxDescent || 0), T = g.getTransform();
    const ps = [[l, a], [r, a], [l, b], [r, b]].map(([px, py]) => [T.a * px + T.c * py + T.e, T.b * px + T.d * py + T.f]);
    vistos.push({ texto, x0: Math.min(...ps.map((p) => p[0])), x1: Math.max(...ps.map((p) => p[0])), y0: Math.min(...ps.map((p) => p[1])), y1: Math.max(...ps.map((p) => p[1])) });
  };
  const { fillText, strokeText } = g;
  g.fillText = function (s, x, y, max) { mide(s, x, y, max); return max === undefined ? fillText.call(this, s, x, y) : fillText.call(this, s, x, y, max); };
  g.strokeText = function (s, x, y, max) { mide(s, x, y, max); return max === undefined ? strokeText.call(this, s, x, y) : strokeText.call(this, s, x, y, max); };
  try { dibujar(proy, est, t, { subtitulos: false }); }
  finally { g.fillText = fillText; g.strokeText = strokeText; }
  return vistos;
}

// Los tramos en los que un texto está en una zona tapada: [{ texto, zona, desde, hasta }]. Se mira cada `paso` y se
// quedan los tramos de al menos `min` segundos (lo que solo cruza al entrar o salir no cuenta).
export function fueraDeZona(proy, est, { paso = 0.2, min = 0.4 } = {}) {
  const ts = [];
  for (let t = 0; t < proy.duracion; t += paso) ts.push(+t.toFixed(3));
  const porT = proy.escena ? proy.escena.textos(ts) : ts.map((t) => textosLienzo(proy, est, t));
  const abiertos = new Map(), tramos = [];
  ts.forEach((t, i) => {
    const ahora = new Set();
    for (const c of porT[i] || []) {
      if (SOLO_SIGNOS.test(c.texto)) continue;
      // lo que está fuera de la pantalla no tapa nada
      const x0 = Math.max(0, c.x0), x1 = Math.min(1080, c.x1), y0 = Math.max(0, c.y0), y1 = Math.min(1920, c.y1);
      if (x1 <= x0 || y1 <= y0) continue;
      for (const z of ZONAS) {
        if (Math.min(x1, z.x1) - Math.max(x0, z.x0) <= MARGEN || Math.min(y1, z.y1) - Math.max(y0, z.y0) <= MARGEN) continue;
        const k = `${c.texto.slice(0, 40)}\u0000${z.nombre}`;
        ahora.add(k);
        if (!abiertos.has(k)) abiertos.set(k, t);
      }
    }
    for (const [k, desde] of abiertos) if (!ahora.has(k)) { cerrar(k, desde, t); abiertos.delete(k); }
  });
  for (const [k, desde] of abiertos) cerrar(k, desde, proy.duracion);
  function cerrar(k, desde, hasta) {
    if (hasta - desde < min - 1e-6) return;
    const [texto, zona] = k.split("\u0000");
    tramos.push({ texto, zona, desde, hasta });
  }
  return tramos.sort((a, b) => a.desde - b.desde);
}

// Los mismos tramos, juntos por zona cuando se solapan o se tocan: [{ zona, desde, hasta, textos }]. Así un rótulo de
// diez palabras o una gráfica que pasa por arriba son un aviso, no veinte.
export function juntarPorZona(tramos, pegados = 0.3) {
  const out = [];
  for (const z of ZONAS) {
    let g = null;
    for (const t of tramos.filter((x) => x.zona === z.nombre).sort((a, b) => a.desde - b.desde)) {
      if (g && t.desde <= g.hasta + pegados) { g.hasta = Math.max(g.hasta, t.hasta); if (!g.textos.includes(t.texto)) g.textos.push(t.texto); }
      else { g = { zona: z.nombre, desde: t.desde, hasta: t.hasta, textos: [t.texto] }; out.push(g); }
    }
  }
  return out.sort((a, b) => a.desde - b.desde);
}
