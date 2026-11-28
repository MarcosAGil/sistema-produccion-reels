// Los subtítulos del estilo construir: los del formato original, una palabra cada vez, en el centro de la pantalla
// (al 52 % de la altura, donde se juntan el césped y el corte), blanca y gruesa, con contorno oscuro y sombra: se lee
// sobre el cielo, el césped, la tierra o el agua. La palabra clave de cada frase, en amarillo.
// Cada palabra sale entera cuando se oye (nunca antes ni a medio aparecer) y se queda hasta la siguiente; entra con un
// pequeño salto de tamaño.
// Los carga motor/lib/subtitulos.mjs para los vídeos con "estilo": "construir".
import { GlobalFonts } from "@napi-rs/canvas";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = fileURLToPath(new URL("../..", import.meta.url));
GlobalFonts.registerFromPath(join(RAIZ, "estilos", "kit", "fonts", "inter-700-normal.woff2"), "InterConstruir");

const E = { tam: 92, y: 998, contorno: 19, tinta: "#ffffff", clave: "#ffd23f", borde: "#14141c", maxAncho: 960 };

// el texto se lee entero: sin el contorno no hace falta una franja
export const franja = null;

const limpia = (s) => s.replace(/[.,;:!?¡¿«»"()…]/g, "").trim();
const mayus = (s) => s.charAt(0).toLocaleUpperCase("es") + s.slice(1);

// una palabra por bloque (las que van pegadas con un signo, como «60 %», van juntas)
export function bloques(palabras, duracion) {
  const bs = palabras.filter((w) => limpia(w.texto).length).map((w) => ({ palabras: [w], texto: mayus(limpia(w.texto)), clave: !!w.clave, inicio: w.inicio }));
  bs.forEach((b, i) => {
    const sig = bs[i + 1], w = b.palabras[0];
    // hasta la siguiente; si hay una pausa larga, se va 0,5 s después de decirse
    b.fin = sig ? (sig.inicio - w.fin > 0.7 ? Math.min(sig.inicio, w.fin + 0.5) : sig.inicio) : Math.min(duracion, w.fin + 0.8);
  });
  return bs;
}

const atras = (u) => { const c1 = 2.2, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
const tramo = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));

export function dibujar(g, t, b) {
  g.font = `700 ${E.tam}px InterConstruir`;
  const ancho = g.measureText(b.texto).width, esc = Math.min(1, E.maxAncho / ancho);
  const u = tramo(t, b.inicio, b.inicio + 0.09), s = (0.8 + 0.2 * atras(u)) * esc;
  g.translate(540, E.y); g.scale(s, s);
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  // entera desde el primer fotograma en que suena (solo el tamaño hace el salto, nunca la transparencia)
  // un halo oscuro ancho y difuso debajo: separa la palabra de la fachada blanca, el cielo o el agua
  g.shadowColor = "rgba(0,0,0,0.75)"; g.shadowBlur = 28; g.shadowOffsetY = 4;
  g.lineWidth = E.contorno + 8; g.strokeStyle = "rgba(10,10,16,0.55)"; g.strokeText(b.texto, 0, 0);
  g.shadowColor = "rgba(0,0,0,0)";
  g.lineWidth = E.contorno; g.strokeStyle = E.borde; g.strokeText(b.texto, 0, 0);
  g.fillStyle = b.clave ? E.clave : E.tinta; g.fillText(b.texto, 0, 0);
}
