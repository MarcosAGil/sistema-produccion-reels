// Los subtítulos del look explicativo-3d: de 1 a 3 palabras, Montserrat Bold blanca con sombra y un halo oscuro cerca de
// la letra (se lee sobre el suelo claro de un estudio y sobre un cielo), centrados en y 1320: por encima de la franja
// que tapa Instagram (y > 1440) y por debajo de lo importante del plano. Cada bloque entra con un pequeño empujón.
// Los carga motor/lib/subtitulos.mjs cuando guion.json dice "estilo": "explicativo-3d" (sustituyen al aspecto "3d" de
// la carpeta, que los ponía en y 1490, dentro de lo que tapa Instagram).
import { GlobalFonts } from "@napi-rs/canvas";
import { fileURLToPath } from "node:url";

for (const p of ["latin", "latin-ext"]) GlobalFonts.registerFromPath(fileURLToPath(new URL(`../../letra/Montserrat-Bold-${p}.woff2`, import.meta.url)), "Montserrat");

// centro: la línea media del texto; ancho: el máximo (si un bloque es más largo, la letra baja hasta caber)
export const ESTILO = { tam: 69, centro: 1320, ancho: 900 };
const E = ESTILO;
// null: lleva halo y sombra, se lee sobre cualquier fondo (revisar.mjs no mide el contraste de una franja)
export const franja = null;

const tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const atras = (u) => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
const CORTAS = new Set("a al de del el la los las lo un una unos unas y e o u ni en con por para sin que se su sus mi tu te me le les no como pero es".split(" "));

// de 1 a 3 palabras (18 letras), partiendo en los signos; una palabra corta no se queda sola al final
export function bloques(palabras, duracion) {
  const bs = [];
  let cur = [];
  palabras.forEach((w, i) => {
    cur.push(w);
    const texto = cur.map((x) => x.texto).join(" ");
    const signo = /[.,?!;:]$/.test(w.texto), suelta = CORTAS.has(w.texto.toLowerCase()) && i + 1 < palabras.length && cur.length < 4;
    const cambia = i + 1 < palabras.length && palabras[i + 1].frase !== w.frase;
    if (signo || cambia || ((cur.length >= 3 || texto.length >= 18) && !suelta)) { bs.push(cur); cur = []; }
  });
  if (cur.length) bs.push(cur);
  return bs.map((ps, i) => ({ palabras: ps, texto: ps.map((x) => x.texto).join(" ").replace(/[.,;:]+$/, ""), inicio: ps[0].inicio,
    fin: i + 1 < bs.length ? bs[i + 1][0].inicio : Math.min(duracion, ps[ps.length - 1].fin + 0.3) }));
}

export function dibujar(g, t, b) {
  let tam = E.tam;
  g.font = `700 ${tam}px Montserrat`;
  while (g.measureText(b.texto).width > E.ancho && tam > 48) { tam -= 3; g.font = `700 ${tam}px Montserrat`; }
  const u = tramo(t, b.inicio, b.inicio + 0.12), sc = 0.9 + 0.1 * atras(u);
  g.translate(540, E.centro); g.scale(sc, sc);
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#ffffff";
  // la sombra del look, más un halo oscuro cerca de la letra para que se lea sobre el suelo claro del estudio
  for (const [blur, y, a] of [[33, 0, 0.3], [15, 4.5, 0.6], [6, 0, 0.75], [2, 0, 0.75]]) {
    g.shadowColor = `rgba(0,0,0,${a})`; g.shadowBlur = blur; g.shadowOffsetY = y; g.fillText(b.texto, 0, 0);
  }
  g.shadowColor = "rgba(0,0,0,0)"; g.lineWidth = 0.9; g.strokeStyle = "rgba(0,0,0,0.25)"; g.strokeText(b.texto, 0, 0);
}
