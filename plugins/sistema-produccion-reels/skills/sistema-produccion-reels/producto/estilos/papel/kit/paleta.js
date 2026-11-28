// La paleta del look papel: la hoja, la tinta, el cartón de los recortables, los acentos, la piel y la letra. Todo lo
// demás del kit lee de aquí, así que un vídeo entero cambia de hoja con una línea en su mundo.js: gr.usar("noche").
//
//   papel  una hoja crema con su rejilla fina y tinta casi negra (lo normal)
//   kraft  papel de estraza marrón, tinta café, recortables en blanco roto (cálido, de taller, de casa)
//   noche  la misma hoja en negro, tinta blanca, los acentos encendidos
//
// Los acentos son pocos y significan lo mismo en todo el vídeo (se decide en el plan y no se cambia):
//   rojo   lo que se pierde, lo que está mal, lo que se va
//   verde  lo que se gana, lo que se arregla, lo que sale bien
//   azul   lo que se señala sin juzgar (una referencia, «tú»)
//   ambar  un aviso, lo que está a medias, el calor
//   cielo  el agua, el frío, el cristal, una pantalla encendida (relleno, no texto)
//   rosa   un segundo protagonista, algo vivo o blando (relleno, no texto)
//
// gr.paleta es la paleta en uso (gr.tema, el mismo objeto con su nombre antiguo).
import { GlobalFonts } from "@napi-rs/canvas";
import { fileURLToPath } from "node:url";

const FUENTES = fileURLToPath(new URL("../../kit/fonts/", import.meta.url));
for (const [f, nombre] of [
  ["inter-500-normal.woff2", "Inter"], ["inter-600-normal.woff2", "Inter"], ["inter-700-normal.woff2", "Inter"],
  ["inter-tight-latin-700-normal.woff2", "Inter Tight"], ["inter-tight-latin-800-normal.woff2", "Inter Tight"],
  ["jetbrains-mono-latin-500-normal.woff2", "JetBrains Mono"],
]) GlobalFonts.registerFromPath(FUENTES + f, nombre);

// piel: cuatro tonos (de claro a oscuro); pelo: tres. Se eligen con un número (piel: 0 a 3) o un color.
const PIEL = ["#f6cfaa", "#e0a77c", "#b0714a", "#6f4630"], PELO = ["#2a1d14", "#7a4a26", "#d9a441"];

export const PALETAS = {
  papel: {
    nombre: "papel", oscuro: false,
    fondo: "#f4f1e9", luz: "255,252,244", sombra: "60,48,30",
    tinta: "#15130f", gris: "#8b867c", suave: "#c9c2b4", rejilla: "#ded8cb", rejilla2: "#d5cdbf", tarjeta: "#fbfaf6",
    canto: "#c49a66", carton: "#dcb98a",
    rojo: "#e5412d", verde: "#0f9a58", azul: "#2a62f0", ambar: "#f0a01a", cielo: "#7cc3ee", rosa: "#f08ab0",
    piel: PIEL, pelo: PELO,
  },
  kraft: {
    nombre: "kraft", oscuro: false,
    fondo: "#c9a274", luz: "246,222,184", sombra: "58,36,16",
    tinta: "#22160b", gris: "#6e5236", suave: "#a98458", rejilla: "#b8915f", rejilla2: "#ad8653", tarjeta: "#f7ecd9",
    canto: "#8f6a3e", carton: "#e8cfa4",
    rojo: "#d8381f", verde: "#11804a", azul: "#2150c8", ambar: "#f2a516", cielo: "#73b8e2", rosa: "#e87aa2",
    piel: PIEL, pelo: PELO,
  },
  noche: {
    nombre: "noche", oscuro: true,
    fondo: "#0b0b0c", luz: "70,72,80", sombra: "0,0,0",
    tinta: "#f4f3ef", gris: "#8a8a86", suave: "#4a4a48", rejilla: "#1d1d1f", rejilla2: "#2a2a2c", tarjeta: "#1b1b1e",
    canto: "#3a3a40", carton: "#2c2c31",
    rojo: "#ff5a44", verde: "#2fd27f", azul: "#5b8cff", ambar: "#ffb733", cielo: "#6cc8ff", rosa: "#ff8fbd",
    piel: PIEL, pelo: PELO,
  },
};

// La paleta del vídeo. La cambia gr.usar("kraft") en el mundo.js; las piezas leen gr.paleta.tinta, gr.paleta.rojo...
export const paleta = { ...PALETAS.papel };
export const tema = paleta; // el nombre antiguo (el ejemplo lo usa)
export function usar(nombre, cambios = {}) {
  const p = PALETAS[nombre];
  if (!p) throw new Error(`No hay paleta «${nombre}»: hay ${Object.keys(PALETAS).join(", ")}.`);
  Object.assign(paleta, p, cambios);
  return paleta;
}

// Lo que cambia de un fotograma a otro y leen los subtítulos (el acento de la palabra clave). hoja() lo pone a su
// valor normal al empezar cada fotograma; un plano lo cambia después si quiere: gr.estado.acento = gr.paleta.verde.
export const estado = { acento: null };

// Un color por su nombre de la paleta ("rojo"), un tono de piel (piel(2)) o cualquier color CSS.
export const col = (c) => (typeof c === "string" && typeof paleta[c] === "string" ? paleta[c] : c);
export const piel = (n = 0) => (typeof n === "number" ? paleta.piel[Math.max(0, Math.min(3, n))] : n);
export const pelo = (n = 0) => (typeof n === "number" ? paleta.pelo[Math.max(0, Math.min(2, n))] : n);

// "#e5412d" o un nombre de la paleta ("rojo") → "r,g,b"
export function rgb(c) {
  const h = col(c);
  if (h.startsWith("#")) return `${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)}`;
  const m = h.match(/\d+(\.\d+)?/g);
  return m ? m.slice(0, 3).join(",") : "0,0,0";
}
// Un color con transparencia: color("rojo", 0.4).
export const color = (c, al = 1) => `rgba(${rgb(c)},${al})`;
// Mezcla dos colores: mezcla("tinta", "rojo", 0.5). Para aclarar un relleno: mezcla("azul", "tarjeta", 0.4).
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
