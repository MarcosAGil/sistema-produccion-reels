// papel.js: la hoja de cianotipo y su acabado. La hoja es una textura QUIETA con semilla (se hace una vez por página)
// en coordenadas de la hoja: azul de Prusia irregular entre dos azules, rayas del baño, fibras, motas, pliegues con su
// filo claro y su filo oscuro, y bordes blanqueados. Alrededor, la mesa oscura.
//
//   fondo(g, c, o)     la mesa y la hoja vistas con la cámara c (lo primero de cada plano)
//   acabado(g, t, o)   la luz blanda del centro, la viñeta y el grano (lo último de cada plano)
//   rellenoPapel(g)    rellena el camino actual con el mismo papel (para que un sólido tape lo de detrás)
//   HOJA               (en base.js) dónde está la hoja en el mundo: { x0, y0, w, h }; SITIOS, sus trozos
import { LOOK, ANCHO, ALTO, HOJA, azar, rgba, conCamara, corrido } from './base.js';

// La hoja es unas tres pantallas de ancho y dos y pico de alto: cada vídeo puede vivir en un sitio distinto del papel
// (base.js: SITIOS, sitio). La cámara nunca enseña su borde (base.js: dentroDeHoja).
// los pliegues de la hoja (dónde se dobló): a distancias que no se repiten, para que cada sitio tenga los suyos. En el
// sitio «centro» no parten la cosa principal (y 250, y 1460, x 905).
export const PLIEGUES = [{ eje: 'h', en: -640 }, { eje: 'h', en: 250 }, { eje: 'h', en: 1460 }, { eje: 'h', en: 2420 }, { eje: 'v', en: -360 }, { eje: 'v', en: 905 }, { eje: 'v', en: 1840 }];

let tex = null;
const patrones = new WeakMap();

// ruido de valor suave con semilla (bilineal con interpolación suave), para el fbm del baño
function ruido(semilla, w, h, celda) {
  const cw = Math.ceil(w / celda) + 2, ch = Math.ceil(h / celda) + 2, r = azar(semilla), red = new Float32Array(cw * ch);
  for (let i = 0; i < red.length; i++) red[i] = r();
  return (x, y) => {
    const gx = x / celda, gy = y / celda, ix = Math.floor(gx), iy = Math.floor(gy), fx = gx - ix, fy = gy - iy;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), v = (a, b) => red[(iy + b) * cw + ix + a];
    return (v(0, 0) * (1 - sx) + v(1, 0) * sx) * (1 - sy) + (v(0, 1) * (1 - sx) + v(1, 1) * sx) * sy;
  };
}
const hex3 = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };

function hazTextura() {
  const { w, h } = HOJA, c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  // 1. el baño: fbm entre el azul hondo y el lavado, calculado a 1/5 y ampliado con suavizado
  const bw = Math.ceil(w / 5), bh = Math.ceil(h / 5), b = document.createElement('canvas');
  b.width = bw; b.height = bh;
  const bg = b.getContext('2d'), im = bg.createImageData(bw, bh);
  const n1 = ruido(11, bw, bh, 90), n2 = ruido(12, bw, bh, 38), n3 = ruido(13, bw, bh, 14), n4 = ruido(14, bw, bh, 5);
  const A = hex3(LOOK.papelOscuro), M = hex3(LOOK.papel), C = hex3(LOOK.papelClaro);
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
    let v = 0.5 * n1(x, y) + 0.27 * n2(x, y) + 0.15 * n3(x, y) + 0.08 * n4(x, y);
    // las rayas del baño: el pincel corrió casi en vertical
    v += 0.06 * Math.sin(x * 0.11 + 1.7 * n1(x * 0.3, y * 0.05) * 6);
    v = Math.min(1, Math.max(0, (v - 0.5) * 1.7 + 0.5));
    const [p, q, k] = v < 0.5 ? [A, M, v / 0.5] : [M, C, (v - 0.5) / 0.5], i = (y * bw + x) * 4;
    for (let j = 0; j < 3; j++) im.data[i + j] = p[j] + (q[j] - p[j]) * k;
    im.data[i + 3] = 255;
  }
  bg.putImageData(im, 0, 0);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(b, 0, 0, w, h);
  const r = azar(77);
  // 2. rayas largas del baño (claras y oscuras, casi verticales)
  for (let i = 0; i < 52; i++) {
    const x = r() * w, ww = 20 + r() * 140, claro = r() < 0.5, a = 0.025 + r() * 0.045;
    g.save(); g.translate(x, 0); g.rotate((r() - 0.5) * 0.05);
    const gr = g.createLinearGradient(-ww / 2, 0, ww / 2, 0);
    gr.addColorStop(0, rgba(claro ? '#cfe0ff' : '#06122c', 0)); gr.addColorStop(0.5, rgba(claro ? '#cfe0ff' : '#06122c', a)); gr.addColorStop(1, rgba(claro ? '#cfe0ff' : '#06122c', 0));
    g.fillStyle = gr; g.fillRect(-ww / 2, -50, ww, h + 100); g.restore();
  }
  // 3. fibras del papel y 4. motas
  g.lineCap = 'round';
  for (let i = 0; i < 5600; i++) {
    const x = r() * w, y = r() * h, l = 5 + r() * 26, a = r() * Math.PI * 2, cu = (r() - 0.5) * 10;
    g.strokeStyle = rgba('#dfeaff', 0.035 + r() * 0.07); g.lineWidth = 0.6 + r() * 0.7;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l / 2 + cu, y + Math.sin(a) * l / 2 - cu, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  for (let i = 0; i < 3100; i++) {
    const x = r() * w, y = r() * h, rr = 0.5 + r() * r() * 2.4, claro = r() < 0.75;
    g.fillStyle = claro ? rgba('#e9f2ff', 0.12 + r() * 0.35) : rgba('#071431', 0.25 + r() * 0.3);
    g.beginPath(); g.arc(x, y, rr, 0, Math.PI * 2); g.fill();
  }
  // 5. pliegues: una banda blanqueada, un filo claro, un filo oscuro y el baño saltado a trocitos a lo largo
  for (const p of PLIEGUES) {
    const en = p.eje === 'h' ? p.en - HOJA.y0 : p.en - HOJA.x0, largoP = p.eje === 'h' ? w : h;
    g.save();
    if (p.eje === 'v') { g.translate(en, 0); g.rotate(Math.PI / 2); g.translate(0, 0); } else g.translate(0, en);
    const banda = g.createLinearGradient(0, -26, 0, 26);
    banda.addColorStop(0, rgba('#cfe0ff', 0)); banda.addColorStop(0.5, rgba('#cfe0ff', 0.07)); banda.addColorStop(1, rgba('#cfe0ff', 0));
    g.fillStyle = banda; g.fillRect(0, -26, largoP, 52);
    g.fillStyle = rgba('#dce9ff', 0.16); g.fillRect(0, -1.6, largoP, 1.4);
    g.fillStyle = rgba('#050f27', 0.3); g.fillRect(0, 0.2, largoP, 2.2);
    for (let s = 0; s < largoP; s += 3 + r() * 16) {
      if (r() < 0.55) continue;
      g.fillStyle = rgba('#eef5ff', 0.18 + r() * 0.4); g.fillRect(s, -1.5 + (r() - 0.5) * 2, 1.5 + r() * 7, 1.2 + r() * 1.3);
    }
    g.restore();
  }
  // 6. bordes blanqueados por el sol, y el canto de la hoja un poco irregular
  const borde = 90;
  for (const [x, y, ww, hh, dx, dy] of [[0, 0, w, borde, 0, 1], [0, h - borde, w, borde, 0, -1], [0, 0, borde, h, 1, 0], [w - borde, 0, borde, h, -1, 0]]) {
    const gr = dx ? g.createLinearGradient(dx > 0 ? x : x + ww, 0, dx > 0 ? x + ww : x, 0) : g.createLinearGradient(0, dy > 0 ? y : y + hh, 0, dy > 0 ? y + hh : y);
    gr.addColorStop(0, rgba('#9fc0ec', 0.22)); gr.addColorStop(1, rgba('#9fc0ec', 0));
    g.fillStyle = gr; g.fillRect(x, y, ww, hh);
  }
  return c;
}
function textura() { if (!tex) tex = hazTextura(); return tex; }

/** Rellena el camino actual del contexto con el papel, alineado con la hoja (un sólido tapa lo de detrás y se ve igual
 *  que el papel). Funciona dentro y fuera de la cámara (fuera, como si la cámara estuviera en su sitio de partida). */
export function rellenoPapel(g) {
  let pat = patrones.get(g);
  if (!pat) { pat = g.createPattern(textura(), 'no-repeat'); patrones.set(g, pat); }
  // el patrón va en las unidades del contexto de ahora: se le quita lo que no es de la hoja (el sitio, un giro)
  const hoja = (corrido.m || new DOMMatrix()).translate(HOJA.x0, HOJA.y0);
  pat.setTransform(g.getTransform().inverse().multiply(hoja));
  g.fillStyle = LOOK.papel; g.fill();
  g.fillStyle = pat; g.fill();
}

/** La hoja vista con la cámara c (lo primero de cada plano). La cámara se corrige sola para que la hoja cubra
 *  siempre la pantalla entera: este look ya no enseña la mesa (se veía como un fallo de render). */
export function fondo(g, c, o = {}) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = LOOK.papelOscuro; g.fillRect(0, 0, ANCHO, ALTO);
  g.restore();
  const cc = c || { x: 540, y: 960, z: 1, r: 0 };
  // se dibuja sin el sitio: el papel que se ve es el del sitio (la cámara ya está corrida)
  conCamara(g, { ...cc, ox: 0, oy: 0 }, (g) => { g.drawImage(textura(), HOJA.x0, HOJA.y0, HOJA.w, HOJA.h); });
}

// el grano final: textura quieta con semilla que se desplaza según t
let texturaGrano = null;
/** Lo último de cada plano: la luz blanda del centro de la hoja, la viñeta y el grano.
 *  o: { luz: { x, y, r, a } en la pantalla, vineta, grano } */
export function acabado(g, t, o = {}) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const luz = { x: 560, y: 1000, r: 1050, a: LOOK.luz, ...(o.luz || {}) };
  if (luz.a > 0) {
    const l = g.createRadialGradient(luz.x, luz.y, 0, luz.x, luz.y, luz.r);
    l.addColorStop(0, rgba('#9cc0ff', luz.a)); l.addColorStop(1, rgba('#9cc0ff', 0));
    g.globalCompositeOperation = 'soft-light'; g.fillStyle = l; g.fillRect(0, 0, ANCHO, ALTO);
    g.globalCompositeOperation = 'source-over';
  }
  const v = o.vineta ?? LOOK.vineta;
  if (v > 0) {
    const r = g.createRadialGradient(540, 960, 520, 540, 960, 1280);
    r.addColorStop(0, 'rgba(4,10,28,0)'); r.addColorStop(1, `rgba(4,10,28,${v})`);
    g.fillStyle = r; g.fillRect(0, 0, ANCHO, ALTO);
  }
  const cant = o.grano ?? LOOK.grano;
  if (cant > 0) {
    if (!texturaGrano) {
      texturaGrano = document.createElement('canvas'); texturaGrano.width = texturaGrano.height = 256;
      const gg = texturaGrano.getContext('2d'), im = gg.createImageData(256, 256), r = azar(4242);
      for (let i = 0; i < im.data.length; i += 4) { const x = r() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = x; im.data[i + 3] = 255; }
      gg.putImageData(im, 0, 0);
    }
    const k = Math.floor(t * 30), ox = (k * 97) % 256, oy = (k * 57) % 256;
    g.globalAlpha = cant; g.globalCompositeOperation = 'overlay';
    g.fillStyle = g.createPattern(texturaGrano, 'repeat');
    g.translate(-ox, -oy); g.fillRect(0, 0, ANCHO + 256, ALTO + 256);
  }
  g.restore();
}
/** El nombre de la plantilla: grano(g, t) es acabado(g, t). */
export const grano = acabado;
