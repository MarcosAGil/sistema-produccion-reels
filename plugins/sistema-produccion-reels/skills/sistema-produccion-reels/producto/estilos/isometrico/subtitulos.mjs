// Los subtítulos del look isométrico (1.2.0): ARRIBA, como el título de una lámina técnica, y el dibujo debajo
// llenando la pantalla. Inter 600 en tinta casi negra, de 66 px (nunca menos de 56: si un bloque no cabe se parte
// antes), de 2 a 4 palabras, centrados en y 400 con una raya corta encima. Cada palabra sube y aparece cuando se dice.
// La palabra clave de la frase (clave en guion.json) va en negativo: una pastilla de tinta con la letra en blanco, la
// marca más fuerte que hay en blanco y negro. Sin color: el acento es del dibujo, no del subtítulo.
// La 1.1 los ponía debajo del dibujo (y 1350) y a 60 px que se encogían: se quedaban pequeños y dejaban la pantalla
// partida en dos. Los carga motor/lib/subtitulos.mjs para los vídeos con "estilo": "isometrico".
import { GlobalFonts } from "@napi-rs/canvas";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = fileURLToPath(new URL(".", import.meta.url));
for (const w of [500, 600]) GlobalFonts.registerFromPath(join(AQUI, "motor", "fonts", `inter-${w}-normal.woff2`), "IsoInter");

const E = {
  tam: 66, min: 56, y: 400, ancho: 900, hueco: 18,
  tinta: "#1f2027", borde: "#2e2f37", papel: "#ffffff",
  letras: 22,          // un bloque, 22 letras como mucho (una línea)
};

// texto oscuro sobre blanco, con un velo blanco suave detrás: se lee sin comprobar la franja
export const franja = null;

const CORTAS = new Set("a al de del el la los las lo un una unos unas y e o u ni en con por para sin que se su sus mi tu te me le les no como pero es más".split(" "));
export function bloques(palabras, duracion) {
  const bs = [];
  let cur = [];
  const cierra = () => { if (cur.length) bs.push(cur); cur = []; };
  palabras.forEach((w, i) => {
    const sig = palabras[i + 1];
    if (cur.length && cur[0].frase !== w.frase) cierra();
    const largo = [...cur, w].map((x) => x.texto).join(" ").length;
    if (cur.length && largo > E.letras) cierra();
    cur.push(w);
    const signo = /[.,?!;:]$/.test(w.texto), suelta = CORTAS.has(w.texto.toLowerCase()) && sig && sig.frase === w.frase;
    if (signo || (cur.length >= 4 && !suelta) || !sig || sig.frase !== w.frase) cierra();
  });
  cierra();
  return bs.map((p, i) => ({
    palabras: p, inicio: p[0].inicio - 0.06,
    // el último bloque se queda hasta el final del vídeo, entero y sin apagarse (antes se iba gris en el último segundo)
    fin: i + 1 < bs.length ? Math.min(bs[i + 1][0].inicio - 0.06, p[p.length - 1].fin + 0.5) : duracion + 1,
    ultimo: i + 1 === bs.length,
  }));
}

const tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const sale = (u) => 1 - (1 - u) ** 3;

function anchos(g, b) {
  if (b.anchos) return b.anchos;
  const an = b.palabras.map((w) => { g.font = `600 ${E.tam}px IsoInter`; return g.measureText(w.texto).width + (w.clave ? 40 : 0); });
  const total = an.reduce((a, x) => a + x, 0) + E.hueco * (an.length - 1);
  b.k = Math.max(E.min / E.tam, Math.min(1, E.ancho / total));
  return (b.anchos = an);
}

// La línea va SIEMPRE centrada con lo que ya se ha dicho: cada palabra nueva empuja suave a las de antes hacia la
// izquierda (antes se reservaba el sitio de la frase entera y una palabra suelta quedaba descentrada).
export function dibujar(g, t, b) {
  const an = anchos(g, b), k = b.k, tam = E.tam * k, fuera = b.ultimo ? 0 : tramo(t, b.fin - 0.08, b.fin);
  const u = b.palabras.map((w) => sale(tramo(t, w.inicio - 0.06, w.inicio + 0.12)));
  let visto = 0;
  an.forEach((w, i) => { visto += (w + (i ? E.hueco : 0)) * u[i]; });
  let x = 540 - (visto * k) / 2;
  g.textAlign = "center"; g.textBaseline = "middle";
  // la raya fina de encima (como el pie de una lámina)
  const a0 = tramo(t, b.inicio, b.inicio + 0.2) * (1 - fuera);
  g.globalAlpha = a0; g.strokeStyle = E.borde; g.lineWidth = 4.6; g.lineCap = "round";
  g.beginPath(); g.moveTo(540 - 28, E.y - 74); g.lineTo(540 + 28, E.y - 74); g.stroke();
  b.palabras.forEach((w, i) => {
    const cx = x + (an[i] * k) / 2;
    x += (an[i] + E.hueco) * k;
    if (u[i] <= 0.001) return;
    g.save();
    // la letra que llega solo se mueve (sube); el color, desde el primer momento, el de la tinta: nada se queda gris
    g.globalAlpha = Math.min(1, u[i] * 1.6) * (1 - fuera);
    g.translate(cx, E.y + (1 - u[i]) * 14);
    g.font = `600 ${tam}px IsoInter`;
    if (w.clave) {
      // la palabra clave en negativo: pastilla de tinta, letra blanca
      const ww = an[i] * k, hh = tam * 1.3, r = 14;
      g.fillStyle = E.tinta; g.beginPath(); g.roundRect(-ww / 2, -hh / 2 - 2, ww, hh, r); g.fill();
      g.fillStyle = E.papel; g.fillText(w.texto, 0, 2);
    } else {
      // un velo blanco suave detrás: si algo del dibujo pasa por aquí, la letra se sigue leyendo
      g.shadowColor = "rgba(255,255,255,0.95)"; g.shadowBlur = 14;
      g.fillStyle = E.tinta; g.fillText(w.texto, 0, 2);
      g.shadowBlur = 0; g.fillText(w.texto, 0, 2);
    }
    g.restore();
  });
  g.globalAlpha = 1;
}
