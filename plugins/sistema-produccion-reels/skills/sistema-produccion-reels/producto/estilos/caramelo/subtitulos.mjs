// Los subtítulos de caramelo: Nunito 900 de 90 px en ciruela #4A2E4E con un contorno claro de 16 px y halo, abajo y
// centrados (x 140 a 940: fuera de la columna de Instagram), en bloques de 2 a 4 palabras. Las palabras cortas van
// pegadas a la siguiente y cada unidad sale de golpe cuando la voz dice su palabra (anticipo de 0,03 s), con un botecito
// de gominola; la palabra clave de la frase va dentro de una pastilla rosa chicle con letra blanca y un brillo arriba.
// Los carga motor/lib/subtitulos.mjs cuando guion.json dice "estilo": "caramelo".
import { GlobalFonts } from "@napi-rs/canvas";
import { fileURLToPath } from "node:url";

for (const f of ["nunito-latin-900-normal", "nunito-latin-ext-900-normal"]) GlobalFonts.registerFromPath(fileURLToPath(new URL(`./motor/fonts/${f}.woff2`, import.meta.url)), "CarameloSub");

export const ESTILO = { tam: 90, linea: 106, centro: 1316, ancho: 800, tinta: "#4A2E4E", acento: "#FF5AA6", acentoOscuro: "#D93E86", halo: "rgba(255,246,251,0.95)", anticipo: 0.03 };
const E = ESTILO;
// Sin franja: la comprobación del motor (subtituloSobreClaro) es para subtítulos BLANCOS, que necesitan fondo oscuro.
// Los de caramelo son tinta ciruela con un contorno claro de 16 px y halo, y la palabra clave va en una pastilla
// opaca con borde ciruela: se leen sobre el pastel claro (lo normal del look) y sobre lo oscuro o lo saturado (un campo
// de bolas, una gominola). Con contorno, el motor no mide el fondo (como «monigotes» o «3d»).
export const franja = null;

const tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const CORTAS = new Set("a al de del el la los las lo un una unos unas y e o u ni en con por para sin que se su sus mi tu te me le les no como pero es ya muy mas".split(" "));
const corta = (w) => { const x = w.texto.toLowerCase().replace(/[¿¡.,;:!?«»"]/g, ""); return CORTAS.has(x) || x.length <= 2; };
const MAX_PAL = 4, MAX_LETRAS = 24;

// Las unidades: una palabra corta («y», «el», «en el») va pegada a la siguiente y sale CON ella, cuando se dice la
// palabra que la sigue. Así nunca queda una palabra corta suelta en pantalla y nada sale antes de decirse (la corta sale
// unas décimas tarde, que no se nota; una palabra larga adelantada sí).
function unidades(palabras) {
  const us = []; let cur = [];
  palabras.forEach((w, i) => {
    cur.push(w);
    const sig = palabras[i + 1];
    const pega = sig && sig.frase === w.frase && corta(w) && !/[.,;:!?]$/.test(w.texto);
    if (!pega) { us.push(cur); cur = []; }
  });
  if (cur.length) us.push(cur);
  return us;
}

// bloques de 2 a 4 palabras (24 letras como mucho, dos líneas), sin pasar de una frase a otra y cortando en la
// puntuación. Cada unidad sale en el inicio de su última palabra (la que la voz trae), con un anticipo de 0,03 s.
export function bloques(palabras, duracion) {
  const us = unidades(palabras), bs = [];
  let cur = [];
  const letras = (ps) => ps.map((x) => x.texto).join(" ").length;
  const cierra = () => { if (cur.length) bs.push(cur); cur = []; };
  us.forEach((u) => {
    const ps = cur.flat();
    if (cur.length && (ps[0].frase !== u[0].frase || ps.length + u.length > MAX_PAL || letras([...ps, ...u]) > MAX_LETRAS)) cierra();
    cur.push(u);
    if (/[.,?!;:]$/.test(u[u.length - 1].texto)) cierra();
  });
  cierra();
  // un bloque de una sola palabra se junta con el de al lado si cabe (misma frase)
  for (let i = 0; i < bs.length; i++) {
    if (bs[i].flat().length > 1) continue;
    const ant = bs[i - 1], sig = bs[i + 1], w = bs[i].flat();
    if (sig && sig[0][0].frase === w[0].frase && sig.flat().length + 1 <= MAX_PAL && letras([...w, ...sig.flat()]) <= MAX_LETRAS + 4) { sig.unshift(...bs[i]); bs.splice(i, 1); i--; }
    else if (ant && ant[0][0].frase === w[0].frase && ant.flat().length + 1 <= MAX_PAL && letras([...ant.flat(), ...w]) <= MAX_LETRAS + 4) { ant.push(...bs[i]); bs.splice(i, 1); i--; }
  }
  const sale = (u) => Math.max(0, u[u.length - 1].inicio - E.anticipo);
  return bs.map((b, i) => {
    const ps = [];
    for (const u of b) { const s = sale(u); for (const w of u) ps.push({ ...w, sale: s }); }
    const sig = bs[i + 1];
    const ini = ps[0].sale, ult = ps[ps.length - 1];
    const fin = sig ? Math.min(sale(sig[0]), ult.fin + 0.7) : Math.min(duracion, ult.fin + 0.5);
    return { palabras: ps, inicio: ini, fin: Math.max(fin, ini + 0.3) };
  });
}

function redondo(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

function colocar(g, b) {
  if (b.sitio) return b.sitio;
  g.font = `900 ${E.tam}px CarameloSub`;
  const hueco = g.measureText(" ").width, anchos = b.palabras.map((w) => g.measureText(w.texto).width + (w.clave ? 56 : 0));
  const lineas = [[]]; let usado = 0;
  anchos.forEach((a, i) => {
    const extra = (lineas[lineas.length - 1].length ? hueco : 0) + a;
    if (usado + extra > E.ancho && lineas[lineas.length - 1].length) { lineas.push([]); usado = 0; }
    usado += (lineas[lineas.length - 1].length ? hueco : 0) + a; lineas[lineas.length - 1].push(i);
  });
  const sitio = [], y0 = E.centro - ((lineas.length - 1) * E.linea) / 2;
  lineas.forEach((l, j) => {
    const total = l.reduce((s, i, k) => s + anchos[i] + (k ? hueco : 0), 0);
    let x = 540 - total / 2;
    for (const i of l) { sitio[i] = { x, w: anchos[i], y: y0 + j * E.linea }; x += anchos[i] + hueco; }
  });
  return (b.sitio = sitio);
}

// el botecito: escala vertical que arranca ya legible (0,78), se pasa (1,12) y vuelve con un vaivén
const bote = (u) => { if (u >= 1) return 1; if (u < 0.45) return 0.78 + (u / 0.45) * 0.34; const w = (u - 0.45) / 0.55; return 1 + 0.12 * Math.cos(w * Math.PI * 1.5) * (1 - w); };

export function dibujar(g, t, b) {
  const sitio = colocar(g, b);
  g.textBaseline = "middle"; g.textAlign = "left";
  g.font = `900 ${E.tam}px CarameloSub`;
  b.palabras.forEach((w, i) => {
    const sale = w.sale ?? w.inicio - E.anticipo, u = tramo(t, sale, sale + 0.22);
    if (u <= 0) return;
    const s = sitio[i], sy = Math.max(0.78, Math.min(1.12, bote(u))), sx = 1 / Math.sqrt(sy);
    g.save();
    // opaca desde el primer fotograma: un fundido de entrada deja fotogramas con la palabra medio transparente, que no
    // se leen (sobre todo la pastilla sobre un fondo de color). Solo bota.
    // escala desde la base de la palabra (como una gominola que bota)
    const cx = s.x + s.w / 2, base = s.y + E.tam * 0.42;
    g.translate(cx, base); g.scale(sx, sy); g.translate(-cx, -base);
    if (w.clave) {
      const h = E.tam * 1.3, y = s.y - h / 2 + 2;
      g.shadowColor = "rgba(200,40,110,0.35)"; g.shadowBlur = 22; g.shadowOffsetY = 8;
      const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, "#FF7DBA"); gr.addColorStop(1, E.acentoOscuro);
      g.fillStyle = gr; redondo(g, s.x, y, s.w, h, h / 2); g.fill();
      g.shadowColor = "rgba(0,0,0,0)";
      // borde claro y luego ciruela: la pastilla se despega de cualquier fondo (rosa sobre rosa, sobre cielo, sobre lila)
      g.lineWidth = 7; g.strokeStyle = "rgba(255,248,252,0.95)"; redondo(g, s.x - 3, y - 3, s.w + 6, h + 6, h / 2 + 3); g.stroke();
      g.lineWidth = 3; g.strokeStyle = E.tinta; redondo(g, s.x - 1, y - 1, s.w + 2, h + 2, h / 2 + 1); g.stroke();
      g.fillStyle = "rgba(255,255,255,0.45)"; redondo(g, s.x + h * 0.32, y + h * 0.1, s.w - h * 0.64, h * 0.2, h * 0.1); g.fill();
      g.lineJoin = "round"; g.lineWidth = 8; g.strokeStyle = "rgba(140,15,75,0.7)"; g.strokeText(w.texto, s.x + 28, s.y + 4);
      g.fillStyle = "#ffffff"; g.fillText(w.texto, s.x + 28, s.y + 4);
    } else {
      g.shadowColor = E.halo; g.shadowBlur = 26;
      g.lineJoin = "round"; g.lineWidth = 16; g.strokeStyle = "rgba(255,248,252,0.9)"; g.strokeText(w.texto, s.x, s.y + 4);
      g.shadowColor = "rgba(0,0,0,0)";
      g.fillStyle = E.tinta; g.fillText(w.texto, s.x, s.y + 4);
    }
    g.restore();
  });
}
