// Los subtítulos del look pixel: una caja de diálogo de videojuego abajo (de y 1212 a y 1428, fuera de lo que tapa
// Instagram), con la letra de píxel «texto» del look (12 filas: tildes, ñ, ¿ y ¡) en la misma rejilla que el dibujo:
// 1 píxel de letra = 6 px del vídeo. Cada bloque son una o dos líneas de una frase; las palabras se escriben al
// decirse (como un texto que se teclea), la palabra clave de la frase va en oro y, cuando el bloque está dicho, parpadea
// el triángulo ▼ de «sigue». La caja se abre en dos fotogramas cuando empieza a hablar y se queda mientras hay voz.
// Los carga motor/lib/subtitulos.mjs para los vídeos con "estilo": "pixel".
import { FONTS, textWidth, rasterText } from "./motor/src/pixelfx/core/font.js";

const E = 6;                                   // px del vídeo por píxel del look
const CAJA = { x: 8, y: 202, w: 148, h: 36 };  // en píxeles del look
const PAD = 6, MAXW = CAJA.w - PAD * 2 - 4, LIN = 13;
const BASE = { tinta: "#0b0a10", borde: "#e4dcf0", filo: "#2c2648", fondo: "#141225", letra: "#ffffff", clave: "#ffe066", sombra: "#2c2648", sigue: "#f6d64a" };

// la caja lleva su fondo: se lee sobre cualquier cosa
export const franja = null;

const limpia = (s) => String(s).replace(/\s+/g, " ").trim();
const cabe = (ps) => {
  // ¿caben estas palabras en dos líneas de la caja?
  let lineas = 1, usado = 0;
  for (const w of ps) {
    const a = textWidth(limpia(w.texto), "texto"), extra = (usado ? FONTS.texto.space + FONTS.texto.gap : 0) + a;
    if (usado && usado + extra > MAXW) { lineas++; usado = a; } else usado += extra;
  }
  return lineas <= 2;
};

// bloques: palabras de una misma frase que caben en dos líneas; se cortan en un punto o una coma si el bloque ya
// tiene cuatro palabras o más
export function bloques(palabras, duracion, tratamiento) {
  let colores = BASE;
  if (tratamiento?.id === 'consola-monocroma') {
    const [oscuro,medio,claro,luz] = tratamiento.parametros.paleta;
    colores = { tinta:oscuro,borde:claro,filo:medio,fondo:oscuro,letra:luz,clave:claro,sombra:oscuro,sigue:claro };
  }
  const grupos = [];
  let cur = [];
  palabras.forEach((w, i) => {
    const sig = palabras[i + 1];
    if (cur.length && (!cabe([...cur, w]) || cur[0].frase !== w.frase)) { grupos.push(cur); cur = []; }
    cur.push(w);
    if (sig && sig.frase === w.frase && cur.length >= 4 && /[.,;:?!]$/.test(w.texto)) { grupos.push(cur); cur = []; }
  });
  if (cur.length) grupos.push(cur);
  // Si el último bloque de la frase es una palabra suelta, darle contexto
  // sin ocultar el bloque anterior ni cambiar el orden de los tiempos.
  for(let i=1;i<grupos.length;i++) {
    const prev=grupos[i-1], fin=grupos[i];
    if(fin.length===1 && prev.length>=3 && prev[0].frase===fin[0].frase && cabe([prev.at(-1),fin[0]]))
      fin.unshift(prev.pop());
  }
  return grupos.map((ps, i) => {
    const sig = grupos[i + 1], fin = ps[ps.length - 1].fin;
    const abre = !grupos[i - 1] || grupos[i - 1][0].frase !== ps[0].frase || ps[0].inicio - grupos[i - 1][grupos[i - 1].length - 1].fin > 0.6;
    return { colores, palabras: ps, inicio: Math.max(0, ps[0].inicio - (abre ? 0.14 : 0.06)), abre,
      fin: sig ? (sig[0].inicio - fin < 0.7 ? Math.max(0, sig[0].inicio - 0.06) : fin + 0.45) : Math.min(duracion, fin + 0.6) };
  });
}

// las palabras en sus dos líneas (una vez por bloque)
function colocar(b) {
  if (b.sitio) return b.sitio;
  const sitio = [];
  let x = 0, y = 0;
  const sp = FONTS.texto.space + FONTS.texto.gap;
  b.palabras.forEach((w) => {
    const a = textWidth(limpia(w.texto), "texto");
    if (x && x + sp + a > MAXW) { x = 0; y++; }
    if (x) x += sp;
    sitio.push({ x, y });
    x += a;
  });
  b.lineas = y + 1;
  return (b.sitio = sitio);
}

export function dibujar(g, t, b) {
  const COL=b.colores ?? BASE;
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x) * E, Math.round(y) * E, Math.round(w) * E, Math.round(h) * E); };
  const { x, y, w, h } = CAJA;
  // la caja se abre en dos fotogramas (de una raya a entera) al empezar a hablar
  const k = b.abre ? Math.min(1, (t - b.inicio) / 0.07) : 1;
  const hh = Math.max(4, Math.round(h * k)), yy = y + Math.round((h - hh) / 2);
  R(x + 2, yy + hh, w - 2, 2, COL.tinta); R(x + w, yy + 2, 2, hh - 2, COL.tinta);              // sombra
  R(x + 1, yy, w - 2, hh, COL.tinta); R(x, yy + 1, w, hh - 2, COL.tinta);                       // contorno
  R(x + 2, yy + 1, w - 4, hh - 2, COL.borde); R(x + 1, yy + 2, w - 2, hh - 4, COL.borde);       // borde claro, esquinas cortadas
  R(x + 2, yy + 2, w - 4, hh - 4, COL.filo);
  R(x + 3, yy + 3, w - 6, hh - 6, COL.fondo);
  if (k < 1) return;
  const sitio = colocar(b);
  const y0 = y + (b.lineas === 1 ? Math.round((h - 12) / 2) - 1 : 4) - 2;
  let ultima = -1;
  b.palabras.forEach((wd, i) => {
    if (t < wd.inicio - 0.06) return;
    ultima = i;
    const s = sitio[i], px = x + PAD + 2 + s.x, py = y0 + s.y * LIN;
    const c = wd.clave ? COL.clave : COL.letra;
    rasterText(limpia(wd.texto), "texto", (gx, gy) => R(px + gx + 1, py + gy + 1, 1, 1, COL.sombra));
    rasterText(limpia(wd.texto), "texto", (gx, gy) => R(px + gx, py + gy, 1, 1, c));
  });
  // ▼ cuando el bloque está dicho entero
  const dicha = ultima === b.palabras.length - 1 && t > b.palabras[ultima].fin;
  if (dicha && Math.floor(t * 3) % 2 === 0) { const cx = x + w - 10, cy = y + h - 7; R(cx, cy, 5, 1, COL.sigue); R(cx + 1, cy + 1, 3, 1, COL.sigue); R(cx + 2, cy + 2, 1, 1, COL.sigue); }
}
