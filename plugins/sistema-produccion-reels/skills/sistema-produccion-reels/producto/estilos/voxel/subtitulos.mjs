// Los subtítulos del look voxel: Inter Tight extranegrita, en minúscula de frase, rectos (ni giros ni ondas), en tinta
// oscura sobre una tarjeta crema de esquinas redondeadas con una sombra suave. La tarjeta los hace legibles sobre
// cualquier fondo (claro, oscuro o con piezas detrás). Van arriba, entre y 300 y 520, centrados y sin pasar de
// x 130 a 950. De 1 a 3 palabras por bloque, 2 líneas como mucho, letra de 76 px (nunca menos de 58).
// Cada palabra sube 14 px y aparece al decirse; la palabra clave de la frase lleva su pastilla de color (terracota,
// con la letra crema), que entra con un pequeño rebote de escala (de 0,9 a 1, sin girar).
// Los carga motor/lib/subtitulos.mjs para los vídeos con "estilo": "voxel".
import { GlobalFonts } from "@napi-rs/canvas";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = fileURLToPath(new URL(".", import.meta.url));
GlobalFonts.registerFromPath(join(AQUI, "motor", "fonts", "inter-tight-latin-800-normal.woff2"), "VoxelSub");

const E = {
  tam: 76, minimo: 58, linea: 96, y: 318, x0: 130, x1: 950, hueco: 20, padX: 30, padY: 16, radio: 26,
  tarjeta: "#faf5ea", tinta: "#22303a", clave: "#c9583f", tintaClave: "#faf5ea", sombra: "rgba(30,20,12,0.28)",
  anticipo: 0.06,
};

export const franja = null; // la tarjeta separa la letra de cualquier fondo

const limpia = (s) => s.replace(/[«»"()…;:,.]+/g, "").replace(/[-–]/g, " ").trim();
const CORTAS = new Set("a al de del el la los las lo un una unos unas y e o u ni en con por para sin que se su sus mi tu te me le les no".split(" "));

// bloques de 1 a 3 palabras, sin pasar de una frase a otra ni de un signo; una palabra corta no se queda sola al final
export function bloques(palabras, duracion) {
  const bs = []; let cur = [];
  const cierra = () => { if (cur.length) bs.push(cur); cur = []; };
  palabras.forEach((w, i) => {
    const sig = palabras[i + 1];
    cur.push(w);
    const texto = cur.map((x) => limpia(x.texto)).join(" ");
    const signo = /[.,?!;:]$/.test(w.texto), otraFrase = sig && sig.frase !== w.frase;
    const suelta = CORTAS.has(limpia(w.texto).toLowerCase()) && sig && !otraFrase;
    if (signo || otraFrase || ((cur.length >= 3 || texto.length >= 16) && !suelta)) cierra();
  });
  cierra();
  return bs.map((ps, i) => ({
    palabras: ps, texto: ps.map((x) => limpia(x.texto)).filter(Boolean).join(" "),
    claves: ps.map((x) => !!x.clave),
    inicio: Math.max(0, ps[0].inicio - E.anticipo),
    fin: i + 1 < bs.length ? Math.max(0, bs[i + 1][0].inicio - E.anticipo) : Math.min(duracion, ps[ps.length - 1].fin + 0.6),
  }));
}

const clamp = (x) => Math.max(0, Math.min(1, x));
const salir = (u) => 1 - Math.pow(1 - clamp(u), 3);
const rebote = (u) => { const s = 2.2; u = clamp(u) - 1; return u * u * ((s + 1) * u + s) + 1; };

// Dónde va cada palabra (una vez por bloque): el tamaño baja si una palabra sola no cabe en el ancho.
function colocar(g, b) {
  if (b.sitio) return b.sitio;
  const ancho = E.x1 - E.x0 - 2 * E.padX;
  const ps = b.palabras.map((w, i) => ({ p: limpia(w.texto), clave: b.claves[i], t: w.inicio })).filter((x) => x.p);
  // la primera letra del bloque en mayúscula si empieza frase (el texto viene como se dice)
  let tam = E.tam;
  const mide = (s) => { g.font = `800 ${tam}px VoxelSub`; return g.measureText(s).width; };
  while (tam > E.minimo && Math.max(...ps.map((x) => mide(x.p) + (x.clave ? 24 : 0))) > ancho) tam -= 2;
  const hueco = E.hueco * tam / E.tam;
  const lineas = [[]]; let usado = 0;
  for (const x of ps) {
    x.w = mide(x.p) + (x.clave ? 24 : 0);
    const extra = (lineas[lineas.length - 1].length ? hueco : 0) + x.w;
    if (usado + extra > ancho && lineas[lineas.length - 1].length && lineas.length < 2) { lineas.push([]); usado = 0; }
    usado += (lineas[lineas.length - 1].length ? hueco : 0) + x.w;
    lineas[lineas.length - 1].push(x);
  }
  const linea = E.linea * tam / E.tam, alto = lineas.length * linea;
  const y0 = E.y + (lineas.length === 1 ? linea * 0.45 : 0);
  const filas = lineas.map((l, j) => {
    const total = l.reduce((s, x, k) => s + x.w + (k ? hueco : 0), 0);
    let x = 540 - total / 2;
    const y = y0 + j * linea;
    for (const w of l) { w.x = x; w.y = y; x += w.w + hueco; }
    return { x0: 540 - total / 2 - E.padX, x1: 540 + total / 2 + E.padX, y, palabras: l };
  });
  return (b.sitio = { tam, linea, alto, filas });
}

function redondo(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, Math.min(r, h / 2)); }

export function dibujar(g, t, b) {
  const S = colocar(g, b), { tam, linea } = S;
  const a = t - b.inicio, entra = salir(a / 0.16);
  if (entra <= 0) return;
  g.save();
  g.textBaseline = "middle";
  g.font = `800 ${tam}px VoxelSub`;
  // la tarjeta de cada línea, con su sombra (entra subiendo 10 px y aclarándose)
  for (const f of S.filas) {
    const alto = linea - 8, y = f.y + (1 - entra) * 10;
    // la tarjeta crece con las palabras que ya han sonado (de izquierda a derecha, suave)
    let x1 = null, antes = f.x0 + 2 * E.padX;
    for (const w of f.palabras) {
      const u = clamp((t - Math.max(b.inicio, w.t - E.anticipo)) / 0.14), fin = w.x + w.w + E.padX;
      if (u > 0) x1 = antes + (fin - antes) * salir(u);
      antes = fin;
    }
    if (x1 == null) continue;
    g.globalAlpha = entra;
    g.save(); g.shadowColor = E.sombra; g.shadowBlur = 22; g.shadowOffsetY = 6;
    g.fillStyle = E.tarjeta; redondo(g, f.x0, y, x1 - f.x0, alto, E.radio); g.fill(); g.restore();
    for (const w of f.palabras) {
      const u = (t - Math.max(b.inicio, w.t - E.anticipo)) / 0.14;
      if (u <= 0) continue;
      const k = salir(u), dy = (1 - k) * 14, cy = y + alto / 2 + dy;
      g.globalAlpha = entra * k;
      if (w.clave) {
        const s = 0.9 + 0.1 * rebote(u), cx = w.x + w.w / 2;
        g.save(); g.translate(cx, cy); g.scale(s, s); g.translate(-cx, -cy);
        g.fillStyle = E.clave; redondo(g, w.x - 4, cy - alto / 2 + 7, w.w + 8, alto - 14, 18); g.fill();
        g.fillStyle = E.tintaClave; g.fillText(w.p, w.x + 12, cy + tam * 0.03);
        g.restore();
      } else {
        g.fillStyle = E.tinta; g.fillText(w.p, w.x, cy + tam * 0.03);
      }
    }
  }
  g.restore();
}
