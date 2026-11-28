// Los subtítulos del estilo gráfica: sobrios, como el pie de una gráfica de periódico. Pocas palabras cada vez, arriba
// (en la misma franja que los de la casa), en Inter Tight: la palabra que suena en tinta, las ya dichas en gris, y la
// palabra clave subrayada con una barra del color del acento que se dibuja de izquierda a derecha. Sin cajas ni
// sombras: un halo del color del fondo los separa de la rejilla.
// La tinta se elige mirando el fondo que tienen detrás en ese fotograma: oscura sobre el papel, clara sobre la noche.
// El acento es el del momento (gr.estado.acento: rojo si no se dice otra cosa).
import { estado, tema } from "./kit/tema.js";

const E = { tam: 70, linea: 84, izq: 150, ancho: 780, arriba: 322, hueco: 18, anticipo: 0.08 };
export const franja = null; // se lee sobre cualquier fondo: elige su tinta según lo que tiene detrás

// Bloques de pocas palabras (6 o 30 letras como mucho), sin mezclar frases. Igual que los de la casa.
export function bloques(palabras, duracion) {
  const bs = [];
  for (const w of palabras) {
    const b = bs[bs.length - 1];
    const largo = b ? b.palabras.map((p) => p.texto).join(" ").length + w.texto.length + 1 : 0;
    if (!b || b.frase !== w.frase || b.palabras.length >= 6 || largo > 30) bs.push({ frase: w.frase, palabras: [w] });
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
  g.font = `700 ${E.tam}px "Inter Tight"`;
  const anchos = b.palabras.map((w) => g.measureText(w.texto).width), lineas = [[]];
  let usado = 0;
  b.palabras.forEach((w, i) => {
    const extra = (lineas[lineas.length - 1].length ? E.hueco : 0) + anchos[i];
    if (usado + extra > E.ancho && lineas[lineas.length - 1].length) { lineas.push([]); usado = 0; }
    usado += (lineas[lineas.length - 1].length ? E.hueco : 0) + anchos[i];
    lineas[lineas.length - 1].push(i);
  });
  const sitio = [];
  lineas.forEach((l, j) => {
    const total = l.reduce((s, i, k) => s + anchos[i] + (k ? E.hueco : 0), 0);
    let x = E.izq + (E.ancho - total) / 2;
    for (const i of l) { sitio[i] = { x, w: anchos[i], y: E.arriba + j * E.linea }; x += anchos[i] + E.hueco; }
  });
  return (b.sitio = sitio);
}

// El fondo que hay detrás de la franja: su color medio (para elegir la tinta y el halo).
function fondoDetras(g) {
  const d = g.getImageData(E.izq, E.arriba, E.ancho, E.linea * 2).data;
  let r = 0, gg = 0, bb = 0, n = 0;
  for (let i = 0; i < d.length; i += 4 * 37) { r += d[i]; gg += d[i + 1]; bb += d[i + 2]; n++; }
  return [r / n, gg / n, bb / n];
}

export function dibujar(g, t, b) {
  const sitio = colocar(g, b), fondo = fondoDetras(g);
  const lum = (0.2126 * fondo[0] + 0.7152 * fondo[1] + 0.0722 * fondo[2]) / 255, claro = lum > 0.5;
  const tinta = claro ? "#15130f" : "#f4f3ef", dicha = claro ? "rgba(21,19,15,0.42)" : "rgba(244,243,239,0.45)";
  const halo = `rgba(${fondo.map(Math.round).join(",")},0.9)`;
  const acento = estado.acento || tema.rojo;
  g.textBaseline = "middle";
  b.palabras.forEach((w, i) => {
    const sale = w.inicio - E.anticipo, u = tramo(t, sale, sale + 0.09);
    if (u <= 0) return;
    const s = sitio[i], sig = b.palabras[i + 1], yaDicha = !w.clave && sig && t >= sig.inicio - E.anticipo;
    const y = s.y + E.linea / 2 + (1 - salir(u)) * 14;
    g.globalAlpha = salir(u);
    g.font = `700 ${E.tam}px "Inter Tight"`;
    g.lineJoin = "round"; g.lineWidth = 12; g.strokeStyle = halo; g.strokeText(w.texto, s.x, y);
    // la barra de la palabra clave, debajo, que se dibuja de izquierda a derecha
    if (w.clave) {
      const ub = salir(tramo(t, sale + 0.05, sale + 0.3));
      if (ub > 0) { g.fillStyle = acento; g.fillRect(s.x - 4, s.y + E.linea * 0.8, (s.w + 8) * ub, 10); }
    }
    g.fillStyle = yaDicha ? dicha : tinta;
    g.fillText(w.texto, s.x, y);
  });
}
