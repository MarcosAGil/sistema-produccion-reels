// El aspecto del estilo gráfica: la hoja, la tinta, los acentos y la letra. Todo lo demás del kit lee de aquí, así
// que un vídeo entero cambia de papel a noche con una línea en su mundo.js: gr.usar("noche").
//
//   papel  una hoja crema con su rejilla fina, tinta casi negra (lo normal)
//   noche  la misma hoja en negro, tinta blanca, los acentos encendidos
//
// Los acentos son pocos y siempre significan lo mismo en todo el vídeo:
//   rojo   lo que se pierde, lo que está mal, lo que se va
//   verde  lo que se gana, lo que se arregla
//   azul   lo que se señala sin juzgar (un dato de referencia)
//   ambar  un aviso, lo que está a medias
import { GlobalFonts } from "@napi-rs/canvas";
import { fileURLToPath } from "node:url";

const FUENTES = fileURLToPath(new URL("../../kit/fonts/", import.meta.url));
for (const [f, nombre] of [
  ["inter-500-normal.woff2", "Inter"], ["inter-600-normal.woff2", "Inter"], ["inter-700-normal.woff2", "Inter"],
  ["inter-tight-latin-700-normal.woff2", "Inter Tight"], ["inter-tight-latin-800-normal.woff2", "Inter Tight"],
  ["jetbrains-mono-latin-500-normal.woff2", "JetBrains Mono"],
]) GlobalFonts.registerFromPath(FUENTES + f, nombre);

export const PALETAS = {
  papel: {
    nombre: "papel", oscuro: false,
    fondo: "#f4f1e9", luz: "255,252,244", sombra: "60,48,30",
    tinta: "#15130f", gris: "#8b867c", suave: "#c9c2b4", rejilla: "#ded8cb", rejilla2: "#d5cdbf", tarjeta: "#fbfaf6",
    rojo: "#e5412d", verde: "#0f9a58", azul: "#2a62f0", ambar: "#f0a01a",
  },
  noche: {
    nombre: "noche", oscuro: true,
    fondo: "#0b0b0c", luz: "70,72,80", sombra: "0,0,0",
    tinta: "#f4f3ef", gris: "#8a8a86", suave: "#4a4a48", rejilla: "#1d1d1f", rejilla2: "#2a2a2c", tarjeta: "#151517",
    rojo: "#ff5a44", verde: "#2fd27f", azul: "#5b8cff", ambar: "#ffb733",
  },
};

// El tema del vídeo. Lo cambia gr.usar("noche") en el mundo.js; los planos leen gr.tema.tinta, gr.tema.rojo...
export const tema = { ...PALETAS.papel };
export function usar(nombre, cambios = {}) {
  const p = PALETAS[nombre];
  if (!p) throw new Error(`No hay tema «${nombre}»: hay ${Object.keys(PALETAS).join(", ")}.`);
  Object.assign(tema, p, cambios);
  return tema;
}

// Lo que cambia de un fotograma a otro y leen los subtítulos (el acento de la palabra clave). hoja() lo pone a su
// valor normal al empezar cada fotograma; un plano lo cambia después si quiere: gr.estado.acento = gr.tema.verde.
export const estado = { acento: null };

// "#e5412d" o un nombre del tema ("rojo") → "r,g,b"
export function rgb(c) {
  const h = tema[c] || c;
  if (h.startsWith("#")) return `${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)}`;
  const m = h.match(/\d+(\.\d+)?/g);
  return m ? m.slice(0, 3).join(",") : "0,0,0";
}
// Un color del tema (o cualquiera) con transparencia: color("rojo", 0.4).
export const color = (c, al = 1) => `rgba(${rgb(c)},${al})`;
// Mezcla dos colores: mezcla("tinta", "rojo", 0.5).
export function mezcla(a, b, u) {
  const x = rgb(a).split(",").map(Number), y = rgb(b).split(",").map(Number);
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * u)).join(",")})`;
}

// La letra. cifra: Inter Tight muy negra (los números grandes); titulo: Inter Tight; texto: Inter; mono: JetBrains Mono.
const FAM = { cifra: "Inter Tight", titulo: "Inter Tight", texto: "Inter", mono: "JetBrains Mono" };
const PESO = { cifra: 800, titulo: 700, texto: 600, mono: 500 };
export function letra(g, tam, tipo = "texto", peso) {
  g.font = `${peso || PESO[tipo]} ${tam}px "${FAM[tipo]}"`;
}
