// La rejilla de 5 × 7 con la que se CONSTRUYEN cifras y signos de cubos (texto.js): mayúsculas, cifras, tildes, eñe y
// los signos de un guion en castellano. No es la letra con la que se escribe: los rótulos, las pantallas y los
// subtítulos van en Inter Tight (figuras.js y subtitulos.mjs). No depende de nada.
//
//   pixeles("37 %")   -> { px: [[x, y], ...], ancho, alto: 7, arriba }   y = 0 es la fila de arriba de la letra;
//                        las tildes y la eñe ocupan las filas -2 y -1 (arriba = 2 si el texto lleva alguna)
//   pintaTexto(g, "HOLA", x, y, k, color)   en un canvas 2D: cada píxel de la letra es un cuadrado de k × k
//   anchoTexto("HOLA", k)                    lo que ocupa en px de canvas
// Las minúsculas se escriben en mayúsculas (la letra solo tiene mayúsculas: se lee mejor a este tamaño).

const G = {
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
  C: [".###.", "#...#", "#....", "#....", "#....", "#...#", ".###."],
  D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
  E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  F: ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
  G: [".###.", "#...#", "#....", "#.###", "#...#", "#...#", ".###."],
  H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  I: ["###", ".#.", ".#.", ".#.", ".#.", ".#.", "###"],
  J: ["..###", "...#.", "...#.", "...#.", "#..#.", "#..#.", ".##.."],
  K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
  L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
  N: ["#...#", "#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#"],
  O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
  Q: [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  V: ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
  W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "#.#.#", ".#.#."],
  X: ["#...#", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "#...#"],
  Y: ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
  Z: ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
  0: [".###.", "#...#", "#..##", "#.#.#", "##..#", "#...#", ".###."],
  1: ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
  2: [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
  3: ["####.", "....#", "....#", ".###.", "....#", "....#", "####."],
  4: ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
  5: ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
  6: [".###.", "#....", "#....", "####.", "#...#", "#...#", ".###."],
  7: ["#####", "....#", "...#.", "..#..", ".#...", ".#...", ".#..."],
  8: [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
  9: [".###.", "#...#", "#...#", ".####", "....#", "....#", ".###."],
  "%": ["##..#", "##..#", "...#.", "..#..", ".#...", "#..##", "#..##"],
  "€": ["..###", ".#...", "####.", ".#...", "####.", ".#...", "..###"],
  "$": ["..#..", ".####", "#.#..", ".###.", "..#.#", "####.", "..#.."],
  ".": [".", ".", ".", ".", ".", ".", "#"],
  ",": ["..", "..", "..", "..", "..", ".#", "#."],
  ":": [".", ".", "#", ".", ".", "#", "."],
  ";": ["..", "..", ".#", "..", "..", ".#", "#."],
  "!": ["#", "#", "#", "#", "#", ".", "#"],
  "¡": ["#", ".", "#", "#", "#", "#", "#"],
  "?": [".###.", "#...#", "....#", "...#.", "..#..", ".....", "..#.."],
  "¿": ["..#..", ".....", "..#..", ".#...", "#....", "#...#", ".###."],
  "-": ["...", "...", "...", "###", "...", "...", "..."],
  "+": [".....", "..#..", "..#..", "#####", "..#..", "..#..", "....."],
  "=": [".....", ".....", "#####", ".....", "#####", ".....", "....."],
  "/": ["....#", "....#", "...#.", "..#..", ".#...", "#....", "#...."],
  "×": [".....", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "....."],
  "(": [".#", "#.", "#.", "#.", "#.", "#.", ".#"],
  ")": ["#.", ".#", ".#", ".#", ".#", ".#", "#."],
  "'": ["#", "#", ".", ".", ".", ".", "."],
  '"': ["#.#", "#.#", "...", "...", "...", "...", "..."],
  "«": [".....", ".....", ".#..#", "#..#.", ".#..#", ".....", "....."],
  "»": [".....", ".....", "#..#.", ".#..#", "#..#.", ".....", "....."],
  "<": ["...#", "..#.", ".#..", "#...", ".#..", "..#.", "...#"],
  ">": ["#...", ".#..", "..#.", "...#", "..#.", ".#..", "#..."],
  "º": [".#.", "#.#", ".#.", "...", "...", "...", "..."],
  "#": [".#.#.", "#####", ".#.#.", ".#.#.", ".#.#.", "#####", ".#.#."],
  "&": [".##..", "#..#.", ".##..", ".#...", "#.#.#", "#..#.", ".##.#"],
  "*": [".....", "#.#.#", ".###.", "#####", ".###.", "#.#.#", "....."],
  "_": [".....", ".....", ".....", ".....", ".....", ".....", "#####"],
};
G["°"] = G["º"];
G["ª"] = G["º"];
// las tildes, encima de la letra (filas -2 y -1)
const AGUDA = ["...#.", "..#.."], DIERESIS = [".....", ".#.#."], VIRGULILLA = [".##.#", "#.##."];
const CON = { "Á": ["A", AGUDA], "É": ["E", AGUDA], "Í": ["I", ["..#", ".#."]], "Ó": ["O", AGUDA], "Ú": ["U", AGUDA], "Ü": ["U", DIERESIS], "Ñ": ["N", VIRGULILLA] };

export const ESPACIO = 3; // columnas de un espacio
export const HUECO = 1;   // columnas entre dos letras

function glifo(ch) {
  const c = ch.toLocaleUpperCase("es");
  if (CON[c]) { const [base, ac] = CON[c]; return { filas: G[base], acento: ac }; }
  if (G[c]) return { filas: G[c], acento: null };
  const sin = c.normalize("NFD").replace(/[̀-ͯ]/g, "");
  if (G[sin]) return { filas: G[sin], acento: null };
  return { filas: G["?"], acento: null };
}

// Los píxeles de un texto en una línea: [[x, y], ...] (x hacia la derecha, y hacia abajo, y = 0 arriba de la letra).
export function pixeles(texto, { hueco = HUECO, espacio = ESPACIO } = {}) {
  const px = [];
  let x = 0, arriba = 0;
  const letras = [...String(texto)];
  letras.forEach((ch, i) => {
    if (ch === " ") { x += espacio; return; }
    const { filas, acento } = glifo(ch), w = filas[0].length;
    filas.forEach((f, y) => { for (let k = 0; k < w; k++) if (f[k] === "#") px.push([x + k, y, i]); });
    if (acento) {
      arriba = 2;
      const off = Math.floor((w - acento[0].length) / 2);
      acento.forEach((f, j) => { for (let k = 0; k < f.length; k++) if (f[k] === "#") px.push([x + off + k, j - 2, i]); });
    }
    x += w + hueco;
  });
  return { px, ancho: Math.max(0, x - hueco), alto: 7, arriba };
}

export const anchoTexto = (texto, k = 1) => pixeles(texto).ancho * k;

// Pinta un texto en un canvas 2D. (x, y): esquina de arriba a la izquierda de la letra (sin tildes). k: px por píxel.
export function pintaTexto(g, texto, x, y, k, color) {
  g.fillStyle = color;
  for (const [a, b] of pixeles(texto).px) g.fillRect(Math.round(x + a * k), Math.round(y + b * k), Math.ceil(k), Math.ceil(k));
}

// Pinta la rejilla con una sombra desplazada (solo para pruebas de la rejilla; el look no escribe así).
export function pintaConSombra(g, texto, x, y, k, { color = "#ffffff", sombra = "#2f2a25", desplaza = 0.62, contorno = 0.22 } = {}) {
  const { px } = pixeles(texto), d = k * desplaza, c = k * contorno;
  g.fillStyle = sombra;
  for (const [a, b] of px) g.fillRect(Math.round(x + a * k + d), Math.round(y + b * k + d), Math.ceil(k), Math.ceil(k));
  if (contorno > 0) for (const [a, b] of px) g.fillRect(Math.round(x + a * k - c), Math.round(y + b * k - c), Math.ceil(k + 2 * c), Math.ceil(k + 2 * c));
  pintaTexto(g, texto, x, y, k, color);
}
