// La tinta y el papel del estilo líneas: un negro con algo de luz, líneas finas color hueso, un gris para lo de
// fondo y un solo color de acento para lo que la voz marca. Y la vista: el encuadre 2D (centro, zoom y giro) que hace de
// cámara para lo que se dibuja plano.
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const FUENTES = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "kit", "fonts");
GlobalFonts.registerFromPath(join(FUENTES, "poppins-latin-400-normal.woff2"), "Poppins Linea");
GlobalFonts.registerFromPath(join(FUENTES, "inter-500-normal.woff2"), "Inter Linea");

// Los colores, como "r,g,b" (para c(TINTA.linea, 0.5)). Uno de acento por vídeo como mucho dos: lo que importa.
export const TINTA = {
  linea: "238,234,226",  // hueso: casi todo
  tenue: "122,122,128",  // lo de fondo, lo ya dicho, lo que se aparta
  acento: "255,98,66",   // coral: lo que la voz marca, lo que está mal, lo que cuesta
  frio: "116,196,255",   // azul: lo que está bien, lo que funciona (el contrario del acento)
  oro: "255,198,96",     // ámbar: lo que vale, el premio
  fondo: "#060607",
};
export const c = (rgb, a = 1) => `rgba(${rgb},${Math.max(0, Math.min(1, a)).toFixed(3)})`;

// ---------------------------------------------------------------- la vista
// Lo que se dibuja plano va en coordenadas del mundo 2D (1080 × 1920 a zoom 1) y la vista lo encuadra: x, y es el punto
// del mundo que queda en el centro de la pantalla. Las líneas no engordan al acercarse (las piezas dividen su ancho
// por el zoom): siempre son finas.
let ESC = 1;
export const escala = () => ESC;
export function vista(g, { x = 540, y = 960, zoom = 1, giro = 0 } = {}) {
  g.translate(540, 960); g.rotate(giro); g.scale(zoom, zoom); g.translate(-x, -y);
  ESC = zoom;
}
// Lo mismo que save + vista + restore, y al salir deja la escala de la pantalla bien puesta (después de un g.restore()
// a mano, la escala de las líneas y las letras sigue siendo la del zoom hasta que llamas a pantalla(g)).
export function mundo(g, V, fn) {
  g.save(); vista(g, V);
  try { fn(g); } finally { g.restore(); ESC = 1; }
}
// Vuelve a la pantalla tal cual (para lo que va pegado a ella: una cifra, un rótulo).
export function pantalla(g) { g.setTransform(1, 0, 0, 1, 0, 0); ESC = 1; }
// Dónde sale en pantalla un punto del mundo 2D con esa vista (para colocar cosas pegadas a él).
export function enVista(V, x, y) {
  const z = V.zoom ?? 1, gi = V.giro ?? 0, dx = (x - (V.x ?? 540)) * z, dy = (y - (V.y ?? 960)) * z;
  return { x: 540 + dx * Math.cos(gi) - dy * Math.sin(gi), y: 960 + dx * Math.sin(gi) + dy * Math.cos(gi) };
}

// Cuánto se puede ver un punto del mundo 2D con esa vista sin que lo tape Instagram (0 a 1): 1 dentro de la zona
// útil, y se apaga en `margen` px al acercarse a y 270 por arriba, a y 1440 por abajo o a la columna x > 950 desde
// y 1050. Para un texto que la cámara lleva hacia el borde: rotulo(..., { al: seVe(V, x, y) }).
export function seVe(V, x, y, margen = 40) {
  const p = V ? enVista(V, x, y) : { x, y }, q = (d) => Math.max(0, Math.min(1, d / margen));
  return q(p.y - 270) * q(1440 - p.y) * q(p.x - 20) * q(1060 - p.x) * (p.y > 1050 - margen ? q(950 - p.x) : 1);
}

// ---------------------------------------------------------------- el fondo
const grano = (() => {
  const l = createCanvas(540, 960), x = l.getContext("2d"), d = x.createImageData(540, 960);
  let s = 91;
  const az = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < d.data.length; i += 4) { const v = az() < 0.5 ? 255 : 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = Math.round(az() * 10); }
  x.putImageData(d, 0, 0);
  return l;
})();

// El fondo de cada fotograma: negro con una luz suave en el centro (o donde digas), viñeta y un grano muy fino.
// Llámalo lo primero en cada dibuja(): también pone la vista a cero.
//   luz: { x, y, r, al } de la luz de fondo; acento: 0 a 1, tiñe la luz del color de acento (un momento fuerte).
//   foco: { x, y, r, al, color } la luz de la escena: un charco de luz más fuerte (al 0,12-0,22) detrás de lo que
//         manda, del color del sitio. Cada sitio la pone en su lado (arriba a la izquierda, abajo a la derecha...):
//         así dos sitios se distinguen desde lejos y un corte se nota aunque todo sea línea fina sobre negro.
export function fondo(g, o = {}) {
  ESC = 1;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = TINTA.fondo; g.fillRect(0, 0, 1080, 1920);
  const L = { x: 540, y: 1000, r: 1150, al: 0.07, ...(o.luz || {}) }, ac = o.acento || 0;
  const rg = g.createRadialGradient(L.x, L.y, 0, L.x, L.y, L.r);
  const tono = ac > 0 ? mezRgb("255,255,255", TINTA.acento, ac) : "255,255,255";
  rg.addColorStop(0, c(tono, L.al * (1 + ac))); rg.addColorStop(0.55, c(tono, L.al * 0.35 * (1 + ac))); rg.addColorStop(1, c(tono, 0));
  g.fillStyle = rg; g.fillRect(0, 0, 1080, 1920);
  if (o.foco) {
    const F = { x: 540, y: 1000, r: 780, al: 0.16, color: "255,255,255", ...o.foco };
    const fg = g.createRadialGradient(F.x, F.y, 0, F.x, F.y, F.r), tf = ac > 0 ? mezRgb(F.color, TINTA.acento, ac) : F.color;
    fg.addColorStop(0, c(tf, F.al * (1 + 0.6 * ac))); fg.addColorStop(0.35, c(tf, F.al * 0.62 * (1 + 0.6 * ac))); fg.addColorStop(0.7, c(tf, F.al * 0.2)); fg.addColorStop(1, c(tf, 0));
    g.save(); g.globalCompositeOperation = "lighter"; g.fillStyle = fg; g.fillRect(0, 0, 1080, 1920); g.restore();
  }
  const vg = g.createRadialGradient(540, 960, 600, 540, 960, 1250);
  vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.55)");
  g.fillStyle = vg; g.fillRect(0, 0, 1080, 1920);
  g.save(); g.globalCompositeOperation = "lighter"; g.drawImage(grano, 0, 0, 1080, 1920); g.restore();
}

// Una rejilla de puntos en el mundo 2D, que se mueve con la vista: así se nota que la cámara se mueve aunque solo haya
// cuatro líneas. paso: separación; al: lo que se ve (0,1 a 0,25). Llámala con la vista ya puesta.
export function rejilla(g, V, o = {}) {
  const paso = o.paso || 90, al = o.al ?? 0.22, z = V.zoom ?? 1, r = (o.r || 2) / Math.max(0.35, z);
  const medio = 1250 / z, x0 = Math.floor(((V.x ?? 540) - medio) / paso) * paso, y0 = Math.floor(((V.y ?? 960) - medio) / paso) * paso;
  g.save();
  g.fillStyle = c(TINTA.linea, al);
  for (let x = x0; x < (V.x ?? 540) + medio; x += paso) for (let y = y0; y < (V.y ?? 960) + medio; y += paso) { g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); }
  g.restore();
}

// ---------------------------------------------------------------- grupo
// Dibuja varias piezas como una sola: las mueve, gira, tuerce, escala y transparenta juntas. Sin save, translate ni
// restore a mano. fn(g) dibuja en coordenadas del grupo: (0, 0) es el pivote.
//   x, y   dónde va el pivote (en el mundo o en la pantalla, según dónde se llame)
//   giro   radianes; sesgo: tuerce lo de arriba hacia un lado (un mueble mal montado, algo que se vence: 0,1-0,2)
//   escala 1 lo normal (las líneas siguen igual de finas); al: transparencia común (aparecer o irse todo a la vez)
export function grupo(g, o, fn) {
  const { x = 0, y = 0, giro = 0, sesgo = 0, escala: s = 1, al = 1 } = o || {};
  if (al <= 0.004) return;
  const antes = ESC;
  g.save();
  g.translate(x, y);
  if (giro) g.rotate(giro);
  if (sesgo) g.transform(1, 0, -Math.tan(sesgo), 1, 0, 0);
  if (s !== 1) { g.scale(s, s); ESC = antes * s; }
  if (al < 1) g.globalAlpha *= al;
  try { fn(g); } finally { g.restore(); ESC = antes; }
}

// ---------------------------------------------------------------- colores
export const mezRgb = (a, b, u) => { const x = a.split(","), y = b.split(","); return x.map((v, i) => Math.round(+v + (y[i] - v) * u)).join(","); };
