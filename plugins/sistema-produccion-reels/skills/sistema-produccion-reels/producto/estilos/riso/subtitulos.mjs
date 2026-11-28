// Los subtítulos del look riso: una tarjeta de papel crema con borde de pincel turquesa y las letras en azul tinta
// (turquesa + rosa sobreimpresos), con el fleco rosa y amarillo del desregistro, como la tarjeta de pie de la fuente.
// De 1 a 3 palabras, en minúscula tal cual se dicen, abajo (centro en y 1370, de y 1315 a 1425: justo encima de lo
// que tapa Instagram, por debajo de la línea de suelo de los planos). La última tarjeta del vídeo se queda entera hasta
// el final (no se desvanece) y cada palabra sale de golpe en su color pleno al decirse (nunca a medias, nunca gris).
// La tarjeta sale con un saltito y las palabras se escriben al decirse; la palabra clave de la frase (clave en
// guion.json) va en rosa. Los carga motor/lib/subtitulos.mjs para los vídeos con "estilo": "riso".
import { GlobalFonts } from "@napi-rs/canvas";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = fileURLToPath(new URL(".", import.meta.url));
for (const w of [800, 900]) GlobalFonts.registerFromPath(join(AQUI, "motor", "fonts", `nunito-${w}.ttf`), "Nunito");

// las tintas, con el mismo modelo de sobreimpresión que motor/src/imprenta.js: papel × Π(1 − tono × (1 − tinta/papel))
const PAPEL = [241.5, 235.5, 226.5], TINTAS = { turquesa: [54, 137, 171], rosa: [220, 68, 160], amarillo: [238, 222, 30] };
const tinta = (t) => { const o = PAPEL.slice(); for (const n in t) for (let c = 0; c < 3; c++) o[c] *= 1 - t[n] * (1 - TINTAS[n][c] / PAPEL[c]); return `rgb(${o.map(Math.round).join(",")})`; };
const C = { papel: tinta({}), borde: tinta({ turquesa: 1 }), letras: tinta({ turquesa: 1, rosa: 1 }), clave: tinta({ rosa: 1 }), flecoR: tinta({ rosa: 1 }), flecoA: tinta({ amarillo: 1 }), sombra: tinta({ turquesa: 0.35, rosa: 0.3 }) };

const E = { tam: 64, y: 1370, ancho: 860, hueco: 16, letras: 20 };

// el texto va siempre en su tarjeta de papel: se lee sobre cualquier fondo
export const franja = null;

const CORTAS = new Set("a al de del el la los las lo un una unos unas y e o u ni en con por para sin que se su sus mi tu te me le les no".split(" "));
export function bloques(palabras, duracion) {
  const bs = []; let cur = [];
  const cierra = () => { if (cur.length) bs.push(cur); cur = []; };
  palabras.forEach((w, i) => {
    const sig = palabras[i + 1];
    if (cur.length && cur[0].frase !== w.frase) cierra();
    if (cur.length && [...cur, w].map((x) => x.texto).join(" ").length > E.letras) cierra();
    cur.push(w);
    const signo = /[.,?!;:]$/.test(w.texto), suelta = CORTAS.has(w.texto.toLowerCase()) && sig && sig.frase === w.frase;
    if (signo || (cur.length >= 3 && !suelta) || !sig || sig.frase !== w.frase) cierra();
  });
  cierra();
  return bs.map((p, i) => ({
    palabras: p, inicio: Math.max(0, p[0].inicio - 0.06),
    fin: i + 1 < bs.length ? Math.min(bs[i + 1][0].inicio - 0.06, p[p.length - 1].fin + 0.5) : duracion + 10,
    ultimo: i + 1 >= bs.length,
  }));
}

const tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const rebote = (u) => { const s = 2.2; u -= 1; return u * u * ((s + 1) * u + s) + 1; };
const limpia = (s) => s.replace(/[\u2013\u2014]/g, " ").replace(/[.,;:!?¡¿"«»()]/g, "").toLowerCase();
// azar con semilla (el borde tiembla a doses, 12 veces por segundo, como el dibujo)
const azar = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };

function colocar(g, b) {
  if (b.sitio) return b.sitio;
  g.font = `900 ${E.tam}px Nunito`;
  const anchos = b.palabras.map((w) => g.measureText(limpia(w.texto)).width);
  const total = anchos.reduce((a, x) => a + x, 0) + E.hueco * (anchos.length - 1), k = Math.min(1, (E.ancho - 80) / total);
  let x = 540 - (total * k) / 2;
  b.k = k; b.w = total * k;
  return (b.sitio = anchos.map((w) => { const s = { x }; x += (w + E.hueco) * k; return s; }));
}
function bordeRugoso(g, x0, y0, w, h, semilla) {
  const R = azar(semilla), P = [];
  const lado = (ax, ay, bx, by, n) => { for (let i = 0; i < n; i++) { const u = i / n; P.push([ax + (bx - ax) * u + (R() - 0.5) * 3, ay + (by - ay) * u + (R() - 0.5) * 3]); } };
  lado(x0, y0, x0 + w, y0, 14); lado(x0 + w, y0, x0 + w, y0 + h, 4); lado(x0 + w, y0 + h, x0, y0 + h, 14); lado(x0, y0 + h, x0, y0, 4);
  g.beginPath(); g.moveTo(...P[0]); for (const p of P) g.lineTo(...p); g.closePath();
}

export function dibujar(g, t, b) {
  const sitio = colocar(g, b), tam = E.tam * b.k, paso = Math.floor(t * 12), u = tramo(t, b.inicio, b.inicio + 0.2), sale = b.ultimo ? 0 : tramo(t, b.fin - 0.1, b.fin);
  const s = 0.7 + 0.3 * rebote(u);   // sale de golpe: nunca se ve a medias
  if (u <= 0 || sale >= 1) return;
  const w = b.w + 80, h = tam * 1.7, x0 = 540 - w / 2, y0 = E.y - h / 2;
  g.save();
  g.translate(540, E.y); g.rotate(0.012); g.scale(s, s); g.translate(-540, -E.y);
  // la sombra plana de imprenta, la tarjeta y su borde de pincel (doble pasada que no coincide)
  bordeRugoso(g, x0 + 12, y0 + 14, w, h, 7 + (paso % 3)); g.fillStyle = C.sombra; g.fill();
  bordeRugoso(g, x0, y0, w, h, 3 + (paso % 3)); g.fillStyle = C.papel; g.fill();
  g.lineJoin = "round"; g.lineWidth = 6; g.strokeStyle = C.borde; g.stroke();
  bordeRugoso(g, x0 + 3, y0 + 3, w * 0.4, 0.1, 11 + (paso % 3)); g.lineWidth = 2.5; g.stroke();
  // las letras: el fleco rosa (+4, -3) y amarillo (-3, +4) y encima la tinta, cada palabra al decirse
  g.textAlign = "left"; g.textBaseline = "middle"; g.font = `900 ${tam}px Nunito`;
  const j = paso % 3 === 0 ? 0 : paso % 3 === 1 ? 0.4 : -0.3;
  b.palabras.forEach((wd, i) => {
    if (t < wd.inicio - 0.06) return;
    const txt = limpia(wd.texto), x = sitio[i].x, y = E.y + 2;
    g.save();
    g.fillStyle = C.flecoA; g.fillText(txt, x - 3 + j, y + 4);
    g.fillStyle = wd.clave ? C.borde : C.flecoR; g.fillText(txt, x + 4, y - 3 + j);
    g.fillStyle = wd.clave ? C.clave : C.letras; g.fillText(txt, x, y);
    g.restore();
  });
  g.restore();
}
