// Los subtítulos del look tipografia: forman parte de la maqueta, no son una franja aparte. Una línea alineada a la
// izquierda en la columna 1 (x 72), Inter Tight 800 negra sobre una tira de papel, con un filete de tinta encima que
// crece de izquierda a derecha. El bloque entra entero, en corte seco; la palabra clave de la frase (clave en
// guion.json) se cala al decirse: un bloque de tinta sube por detrás en un golpe de 0,1 s y la letra pasa a papel.
// El color de señal NO se usa aquí (es del plano y uno por vídeo). Nada se funde.
//
// Lo que ya ha fallado y se arregla aquí (estilos/tipografia/GUIA.md, apartado 6):
//   - el bloque que se iba hacia arriba por su recorte se veía cortado a media salida: ahora se va de golpe, entero,
//     en el mismo fotograma en que entra el siguiente (corte seco, como el montaje del look);
//   - bloques que terminaban en una palabra de relleno («Escribes una frase en el») o que eran una palabra suelta
//     («y», «El»): ahora se parte cada frase por grupos de sentido (el corte que menos cuesta, abajo);
//   - huecos sin subtítulo en las pausas: el bloque se queda hasta que empieza el siguiente (y el último, hasta el
//     final del vídeo);
//   - el contador «02 / 05» repetía el de las marcas del plano: ya no hay contador.
// De 1 a 5 palabras (unas 22 letras; si pasa, la línea se estrecha), en la franja de arriba (y 318 a 482). La tira
// tapa lo que haya detrás, así que se lee sobre cualquier fondo. Los carga motor/lib/subtitulos.mjs.
import { GlobalFonts } from "@napi-rs/canvas";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = fileURLToPath(new URL(".", import.meta.url));
GlobalFonts.registerFromPath(join(AQUI, "motor", "fonts", "inter-tight-latin-800-normal.woff2"), "InterTightTipografia");

const C = { papel: "#F2F0EA", tinta: "#111111" };
const E = { tam: 72, x: 72, base: 438, ancho: 936, hueco: 20, arriba: 338, abajo: 474, objetivo: 15, max: 24 };

// la tira de papel va siempre debajo del texto: se lee sobre cualquier fondo
export const franja = null;

// palabras que no pueden cerrar un bloque (se quedarían colgando) ni ir solas
const CORTAS = new Set(("a al de del el la los las lo un una unos unas y e o u ni en con por para sin que se su sus mi mis tu tus " +
  "te me le les nos os no es muy más tan como hay ha he han").split(" "));
const limpia = (s) => s.replace(/[\u2013\u2014]/g, " ").replace(/[,;:"«»()]/g, "").replace(/\.$/, "");
const base = (s) => s.toLowerCase().replace(/[^a-záéíóúüñ]/g, "");

// el coste de un bloque de palabras ps[a..b) dentro de su frase (cuanto menos, mejor)
function coste(ps, a, b) {
  const p = ps.slice(a, b), txt = p.map((w) => limpia(w.texto)).join(" "), n = txt.length, ultima = p[p.length - 1];
  let c = (n - E.objetivo) ** 2 * 0.6;
  if (n > E.max) c += (n - E.max) * 40;
  if (p.length > 5) c += 400;
  const finDeFrase = b === ps.length, signoFinal = /[.,?!;:]$/.test(ultima.texto);
  if (!finDeFrase && CORTAS.has(base(ultima.texto))) c += 500;               // termina colgando: «frase en el»
  if (p.length === 1 && (CORTAS.has(base(p[0].texto)) || base(p[0].texto).length <= 4)) c += 700;   // «y», «El» solos
  if (p.length === 1 && !p[0].clave) c += 120;
  for (let i = 0; i < p.length - 1; i++) if (/[.,?!;:]$/.test(p[i].texto)) c += 260;   // un signo por dentro: mejor partir ahí
  if (!finDeFrase && !signoFinal) c += 30;
  return c;
}
// la partición de una frase que menos cuesta (programación dinámica sobre dónde se corta)
function partirFrase(ps) {
  const n = ps.length, mejor = new Array(n + 1).fill(Infinity), desde = new Array(n + 1).fill(0);
  mejor[0] = 0;
  for (let b = 1; b <= n; b++) for (let a = Math.max(0, b - 6); a < b; a++) {
    const c = mejor[a] + coste(ps, a, b);
    if (c < mejor[b]) { mejor[b] = c; desde[b] = a; }
  }
  const cortes = []; for (let b = n; b > 0; b = desde[b]) cortes.unshift([desde[b], b]);
  return cortes.map(([a, b]) => ps.slice(a, b));
}

export function bloques(palabras, duracion) {
  const frases = [];
  for (const w of palabras) { if (!frases.length || frases[frases.length - 1][0].frase !== w.frase) frases.push([]); frases[frases.length - 1].push(w); }
  const bs = frases.flatMap(partirFrase);
  return bs.map((p, i) => ({
    n: i + 1, total: bs.length, palabras: p, inicio: Math.max(0, p[0].inicio - 0.06),
    // se queda hasta que entra el siguiente: nunca un hueco vacío en una pausa
    fin: i + 1 < bs.length ? Math.max(0, bs[i + 1][0].inicio - 0.06) : duracion + 1,
  }));
}

const tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
// la curva exacta del look, cubic-bezier(.7,0,.2,1), aproximada
const exacta = (u) => { u = Math.max(0, Math.min(1, u)); let lo = 0, hi = 1, s = u; for (let i = 0; i < 18; i++) { s = (lo + hi) / 2; const x = 3 * 0.7 * s * (1 - s) ** 2 + 3 * 0.2 * s * s * (1 - s) + s ** 3; if (x < u) lo = s; else hi = s; } return 3 * s * s * (1 - s) + s ** 3; };

function colocar(g, b) {
  if (b.sitio) return b.sitio;
  g.font = `800 ${E.tam}px InterTightTipografia`;
  const anchos = b.palabras.map((w) => g.measureText(limpia(w.texto)).width + (w.clave ? E.tam * 0.3 : 0));
  const total = anchos.reduce((a, x) => a + x, 0) + E.hueco * (anchos.length - 1), k = Math.min(1, E.ancho / total);
  b.k = k; b.w = total * k;
  let x = E.x;
  return (b.sitio = anchos.map((w) => { const s = { x, w: w * k }; x += (w + E.hueco) * k; return s; }));
}

export function dibujar(g, t, b) {
  if (t < b.inicio || t >= b.fin) return;
  const sitio = colocar(g, b), tam = E.tam * b.k, u = tramo(t, b.inicio, b.inicio + 0.2);
  g.save();
  // la tira de papel y el filete de tinta que crece (lineal) encima
  g.fillStyle = C.papel; g.fillRect(E.x - 24, E.arriba - 8, b.w + 48, E.abajo - E.arriba + 16);
  g.fillStyle = C.tinta; g.fillRect(E.x, E.arriba, Math.max(b.w, E.ancho * 0.5) * u, 4);
  g.textAlign = "left"; g.textBaseline = "alphabetic"; g.font = `800 ${tam}px InterTightTipografia`;
  const top = E.arriba + 14, alto = E.abajo - top;
  b.palabras.forEach((wd, i) => {
    // el bloque entra entero (nunca una palabra suelta en pantalla esperando a las demás); lo que llega al decirse es
    // el calado de la palabra clave: el bloque de tinta sube por detrás de ella en un golpe de 0,1 s
    const txt = limpia(wd.texto), s = sitio[i];
    if (wd.clave) {
      const k = exacta(tramo(t, wd.inicio - 0.06, wd.inicio + 0.04));
      g.save(); g.beginPath(); g.rect(s.x - 10, top, s.w + 20, alto); g.clip();
      if (k > 0) { g.fillStyle = C.tinta; g.fillRect(s.x - 4, top + 6 + (1 - k) * alto, s.w + 8, alto - 12); }
      g.fillStyle = k >= 0.5 ? C.papel : C.tinta; g.fillText(txt, s.x + tam * 0.13, E.base);
      g.restore();
    } else { g.fillStyle = C.tinta; g.fillText(txt, s.x, E.base); }
  });
  g.restore();
}
