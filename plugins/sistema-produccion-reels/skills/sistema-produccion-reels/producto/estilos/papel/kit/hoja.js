// La hoja: el papel sobre el que pasa todo el vídeo. Un color cálido con su rejilla fina en perspectiva (que se
// apaga a lo lejos), el grano del papel, la luz que cae en el centro y las esquinas un poco más oscuras. Encima, las
// tarjetas: trozos de papel blanco que se levantan de la hoja con su sombra (un formulario, un ticket, una ficha).
import * as k from "#kit";
import { P, desproyecta, enHoja } from "./camara.js";
import { color, estado, tema } from "./paleta.js";

const grano = k.ruido(512, 41, 160, 2, "crudo");
const fibras = k.ruido(512, 43, 5, 3, "crudo");

// Un segmento de la hoja, de A a B, en n trozos que se apagan con la distancia (la niebla de la rejilla).
function segmentoNiebla(g, cam, A, B, n, lejos) {
  let ant = P(cam, A[0], A[1]);
  for (let i = 1; i <= n; i++) {
    const u = i / n, q = P(cam, A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u);
    if (ant && q) {
      const al = Math.max(0, 1 - ((ant.z + q.z) / 2 - lejos * 0.35) / lejos);
      if (al > 0.02) { g.globalAlpha = al; g.beginPath(); g.moveTo(ant.x, ant.y); g.lineTo(q.x, q.y); g.stroke(); }
    }
    ant = q;
  }
}

// hoja(g, cam, opciones): el fondo de cada fotograma. Va siempre lo primero.
//   paso      la distancia entre las líneas finas de la rejilla (60); cada 5, una más marcada
//   rejilla   lo visible que es (1); 0 para una hoja lisa
//   luz       [x, y] en pantalla: dónde cae la luz (en el centro si no)
export function hoja(g, cam, { paso = 60, rejilla = 1, luz = null } = {}) {
  estado.acento = tema.rojo;
  g.fillStyle = tema.fondo; g.fillRect(0, 0, 1080, 1920);
  // la luz que cae sobre el papel
  const [lx, ly] = luz || [540, 900];
  const lg = g.createRadialGradient(lx, ly, 80, lx, ly, 1250);
  lg.addColorStop(0, `rgba(${tema.luz},${tema.oscuro ? 0.5 : 0.85})`); lg.addColorStop(1, `rgba(${tema.luz},0)`);
  g.fillStyle = lg; g.fillRect(0, 0, 1080, 1920);
  // la rejilla, en la hoja (se tumba y se aleja con la cámara)
  if (rejilla > 0) {
    const esq = [[0, 0], [1080, 0], [0, 1920], [1080, 1920]].map(([x, y]) => desproyecta(cam, x, y) || desproyecta(cam, x, Math.max(y, 700)));
    const v = esq.filter(Boolean);
    if (v.length) {
      const lejos = 9000 / Math.max(0.05, cam.zoom);
      const xs = v.map((p) => p[0]), ys = v.map((p) => p[1]);
      let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const cx = cam.foco[0], cy = cam.foco[1], lim = lejos * 1.4;
      x0 = Math.max(x0, cx - lim); x1 = Math.min(x1, cx + lim); y0 = Math.max(y0, cy - lim); y1 = Math.min(y1, cy + lim);
      // si la rejilla fina sale de menos de 9 px, solo la gruesa
      const fino = paso * (P(cam, cx, cy)?.s ?? 1) >= 9;
      const p5 = paso * 5, pasoV = fino ? paso : p5;
      // como mucho 400 líneas por lado, alrededor del foco (la cámara muy tumbada ve muchísima hoja; más allá la niebla
      // ya las ha borrado). Antes, con más, no se dibujaba ninguna y la rejilla se apagaba de golpe.
      const media = 199 * pasoV;
      x0 = Math.max(x0, cx - media); x1 = Math.min(x1, cx + media); y0 = Math.max(y0, cy - media); y1 = Math.min(y1, cy + media);
      g.save(); g.lineCap = "butt";
      const linea = (A, B, gruesa) => {
        g.strokeStyle = gruesa ? tema.rejilla2 : tema.rejilla;
        g.lineWidth = gruesa ? 2 : 1.4;
        const al = rejilla * (gruesa ? 1 : 0.85);
        g.save(); g.globalAlpha = al; segmentoNiebla(g, cam, A, B, 10, lejos); g.restore();
      };
      const n0x = Math.floor(x0 / pasoV), n1x = Math.ceil(x1 / pasoV), n0y = Math.floor(y0 / pasoV), n1y = Math.ceil(y1 / pasoV);
      for (let i = n0x; i <= n1x; i++) linea([i * pasoV, y0], [i * pasoV, y1], (i * pasoV) % p5 === 0);
      for (let j = n0y; j <= n1y; j++) linea([x0, j * pasoV], [x1, j * pasoV], (j * pasoV) % p5 === 0);
      g.restore();
    }
  }
  // el grano y las fibras del papel
  g.save();
  g.globalCompositeOperation = tema.oscuro ? "screen" : "multiply";
  g.globalAlpha = tema.oscuro ? 0.04 : 0.035; g.drawImage(fibras, 0, 0, 1080, 1920);
  g.globalAlpha = tema.oscuro ? 0.05 : 0.06; g.drawImage(grano, 0, 0, 1080, 1080); g.drawImage(grano, 0, 1080, 1080, 1080);
  g.restore();
}

// Las esquinas un poco más oscuras: va lo último del plano (antes de los subtítulos), para dar profundidad.
export function vineta(g, fuerza = 1) {
  const vg = g.createRadialGradient(540, 960, 650, 540, 960, 1350);
  vg.addColorStop(0, `rgba(${tema.sombra},0)`); vg.addColorStop(1, `rgba(${tema.sombra},${(tema.oscuro ? 0.6 : 0.16) * fuerza})`);
  g.fillStyle = vg; g.fillRect(0, 0, 1080, 1920);
}

// Un velo del color del papel detrás del subtítulo, cuando algo grande o muy cargado pasa por debajo (0 a 1).
export function veloArriba(g, al = 1) {
  if (al <= 0.01) return;
  const vg = g.createLinearGradient(0, 250, 0, 560);
  vg.addColorStop(0, color("fondo", 0.92 * al)); vg.addColorStop(0.7, color("fondo", 0.8 * al)); vg.addColorStop(1, color("fondo", 0));
  g.fillStyle = vg; g.fillRect(0, 250, 1080, 310);
}

// Una tarjeta: un trozo de papel más claro, levantado de la hoja, con su sombra suave. (x, y) es su esquina de arriba
// a la izquierda en la hoja; ancho y alto en píxeles de hoja. alto0: lo que se levanta (0 = pegada, 14 = flota).
// dentro(): lo que va dibujado en ella, en sus unidades (0, 0 en su esquina). al: transparencia de toda la tarjeta.
export function tarjeta(g, cam, x, y, ancho, alto, { levanta = 10, radio = 22, al = 1, dentro = null, borde = true } = {}) {
  if (al <= 0.005) return;
  // la sombra, en el papel, corrida hacia abajo según lo que se levanta
  enHoja(g, cam, x, y, () => {
    g.save();
    g.globalAlpha *= al * (tema.oscuro ? 0.9 : 0.55);
    g.shadowColor = `rgba(${tema.sombra},${tema.oscuro ? 0.9 : 0.45})`; g.shadowBlur = 10 + levanta * 2.2; g.shadowOffsetY = levanta * 1.1;
    k.redondo(g, 0, 0, ancho, alto, radio); g.fillStyle = `rgba(${tema.sombra},0.35)`; g.fill();
    g.restore();
  });
  enHoja(g, cam, x, y, () => {
    g.save();
    g.globalAlpha *= al;
    k.redondo(g, 0, 0, ancho, alto, radio);
    const tg = g.createLinearGradient(0, 0, 0, alto);
    tg.addColorStop(0, tema.tarjeta); tg.addColorStop(1, tema.oscuro ? "#101012" : "#f6f3ec");
    g.fillStyle = tg; g.fill();
    if (borde) { g.strokeStyle = color("suave", tema.oscuro ? 0.6 : 0.7); g.lineWidth = 2; g.stroke(); }
    if (dentro) { g.save(); k.redondo(g, 0, 0, ancho, alto, radio); g.clip(); dentro(); g.restore(); }
    g.restore();
  }, levanta);
}

// Una luz suave en un punto de la pantalla (un foco sobre lo que importa): se suma al papel. color: un "r,g,b" o un
// nombre del tema.
export function foco(g, x, y, r, al = 0.5, c = null) {
  if (al <= 0.005) return;
  const rgbc = c ? (tema[c] ? hexRgb(tema[c]) : c) : tema.luz;
  const fg = g.createRadialGradient(x, y, 0, x, y, r);
  fg.addColorStop(0, `rgba(${rgbc},${al})`); fg.addColorStop(1, `rgba(${rgbc},0)`);
  g.save(); g.globalCompositeOperation = tema.oscuro ? "lighter" : "source-over"; g.fillStyle = fg; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
}
const hexRgb = (h) => `${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)}`;
