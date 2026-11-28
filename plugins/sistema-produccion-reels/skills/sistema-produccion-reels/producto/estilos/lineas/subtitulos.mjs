// Los subtítulos del estilo líneas: tranquilos, en minúscula y finos, como el resto del dibujo. Pocas palabras cada
// vez, arriba; cada palabra sube un poco y se aclara al decirse, la que suena en blanco y las ya dichas en gris, y la
// palabra clave de cada frase se subraya con una línea de acento que se dibuja de izquierda a derecha.
// motor/lib/subtitulos.mjs los carga solo para los vídeos con "estilo": "lineas".
import { TINTA, c } from "./kit/tinta.js";

const E = { tam: 64, linea: 80, izq: 150, ancho: 780, arriba: 322, hueco: 17, anticipo: 0.08 };

// Dónde va el texto, para comprobar que se lee (el fondo de este estilo es negro casi siempre).
export const franja = [150, 318, 780, 164];

// En minúscula, salvo las siglas (IBM, NASA).
const minus = (s) => s.split(" ").map((w) => (w.replace(/[^\p{L}]/gu, "").length > 1 && w === w.toUpperCase() ? w : w.toLowerCase())).join(" ");

// Bloques de pocas palabras (5 o 26 letras como mucho), sin mezclar frases.
export function bloques(palabras, duracion) {
  const bs = [];
  for (const w of palabras) {
    const b = bs[bs.length - 1];
    const largo = b ? b.palabras.map((p) => p.texto).join(" ").length + w.texto.length + 1 : 0;
    if (!b || b.frase !== w.frase || b.palabras.length >= 5 || largo > 26) bs.push({ frase: w.frase, palabras: [w] });
    else b.palabras.push(w);
  }
  bs.forEach((b, i) => {
    b.inicio = Math.max(0, b.palabras[0].inicio - E.anticipo);
    const sig = bs[i + 1];
    b.fin = sig ? Math.min(sig.palabras[0].inicio - E.anticipo, b.palabras[b.palabras.length - 1].fin + 0.6) : duracion;
  });
  return bs;
}

const tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const salir = (u) => 1 - Math.pow(1 - u, 3);

function colocar(g, b) {
  if (b.sitio) return b.sitio;
  g.font = `400 ${E.tam}px "Poppins Linea"`;
  const textos = b.palabras.map((w) => minus(w.texto)), anchos = textos.map((s) => g.measureText(s).width);
  const lineas = [[]];
  let usado = 0;
  textos.forEach((_, i) => {
    const extra = (lineas[lineas.length - 1].length ? E.hueco : 0) + anchos[i];
    if (usado + extra > E.ancho && lineas[lineas.length - 1].length) { lineas.push([]); usado = 0; }
    usado += (lineas[lineas.length - 1].length ? E.hueco : 0) + anchos[i];
    lineas[lineas.length - 1].push(i);
  });
  const sitio = [], alto = lineas.length * E.linea, y0 = E.arriba + (164 - alto) / 2;
  lineas.forEach((l, j) => {
    const total = l.reduce((s, i, k) => s + anchos[i] + (k ? E.hueco : 0), 0);
    let x = E.izq + (E.ancho - total) / 2;
    for (const i of l) { sitio[i] = { x, w: anchos[i], y: y0 + j * E.linea, texto: textos[i] }; x += anchos[i] + E.hueco; }
  });
  return (b.sitio = sitio);
}

export function dibujar(g, t, b) {
  const sitio = colocar(g, b);
  g.font = `400 ${E.tam}px "Poppins Linea"`;
  g.textBaseline = "middle"; g.textAlign = "left";
  b.palabras.forEach((w, i) => {
    const sale = w.inicio - E.anticipo, u = tramo(t, sale, sale + 0.14);
    if (u <= 0) return;
    const s = sitio[i], sig = b.palabras[i + 1], dicha = !w.clave && sig && t >= sig.inicio - E.anticipo;
    const y = s.y + E.linea / 2 + 12 * (1 - salir(u));
    g.shadowColor = "rgba(0,0,0,0.8)"; g.shadowBlur = 18;
    g.fillStyle = c(dicha ? "150,150,156" : TINTA.linea, salir(u));
    g.fillText(s.texto, s.x, y);
    g.shadowBlur = 0; g.shadowColor = "rgba(0,0,0,0)";
    if (w.clave) {
      // el subrayado: una línea de acento que se dibuja bajo la palabra, con su brillo
      const v = salir(tramo(t, sale + 0.06, sale + 0.34)), yl = s.y + E.linea / 2 + E.tam * 0.52;
      if (v > 0) {
        g.save(); g.globalCompositeOperation = "lighter"; g.lineCap = "round";
        g.beginPath(); g.moveTo(s.x, yl); g.lineTo(s.x + s.w * v, yl);
        g.strokeStyle = c(TINTA.acento, 0.18); g.lineWidth = 12; g.stroke();
        g.strokeStyle = c(TINTA.acento, 1); g.lineWidth = 4; g.stroke();
        g.restore();
      }
    }
  });
}
