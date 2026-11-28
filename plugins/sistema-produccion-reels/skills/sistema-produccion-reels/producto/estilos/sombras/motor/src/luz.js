// luz.js: la pantalla de tela iluminada por detrás. Es el fondo de todos los planos: una lámpara cálida (un lóbulo
// ancho y un foco apretado, más claro en el centro) que parpadea un poco, la trama de la tela, manchas de densidad,
// una viñeta cálida y el resplandor que la luz deja alrededor de los calados. La luz es el mundo: más lámpara es más
// día o más calor; menos lámpara es noche (nunca se añade azul).
import { LOOK, ANCHO, ALTO, azar, ruido, mezcla, luzDe, rgba, limita, lerp } from './base.js';

/** Cuánto da la lámpara en el segundo t: 1 de media, unos pocos % arriba y abajo, como una llama de aceite. */
export function parpadeo(t, semilla = 0) {
  return 1 + 0.028 * Math.sin(t * 44.6 + semilla) * Math.sin(t * 19.5 + 1.3 + semilla) + 0.022 * ruido(t * 7, 11 + semilla);
}

/** La pantalla. o: { luz (0 a 1,3: lo que da la lámpara; 1 normal, 0,45 noche), x, y (dónde está el foco en la
 *  pantalla; por defecto 540, 880), ancho (1: el lóbulo normal; 0,7 apretado, 1,3 abierto), color (otra tela, por
 *  ejemplo LOOK.centro más blanco para un día), t } */
export function pantalla(g, t, o = {}) {
  const k = (o.luz ?? 1) * parpadeo(t, o.semilla || 0), fx = o.x ?? 540, fy = o.y ?? 880, an = o.ancho ?? 1;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.filter = 'none';
  g.fillStyle = LOOK.fondo; g.fillRect(0, 0, ANCHO, ALTO);
  // el lóbulo ancho
  const l = g.createRadialGradient(fx, fy, 0, fx, fy, 1280 * an);
  l.addColorStop(0, luzDe(o.color || LOOK.centro, k));
  l.addColorStop(0.26, luzDe(LOOK.pantalla, k));
  l.addColorStop(0.62, luzDe(LOOK.borde, k * 0.95));
  l.addColorStop(1, luzDe(LOOK.fondo, Math.min(1.2, k)));
  g.fillStyle = l; g.fillRect(0, 0, ANCHO, ALTO);
  // el foco apretado, que se mueve un pelo con la llama
  const hx = fx + 6 * ruido(t * 2.1, 3), hy = fy + 5 * ruido(t * 1.7, 5);
  const h = g.createRadialGradient(hx, hy, 0, hx, hy, 430 * an);
  h.addColorStop(0, `rgba(255,246,214,${limita(0.42 * k - 0.1, 0, 0.5)})`); h.addColorStop(1, 'rgba(255,240,200,0)');
  g.globalCompositeOperation = 'lighter'; g.fillStyle = h; g.fillRect(0, 0, ANCHO, ALTO);
  g.restore();
}

/** Una luz más en la tela (otra lámpara que se acerca a algo): un resplandor cálido que se suma. Encima de las capas
 *  aclara también las siluetas lejanas, como pasa en el teatro. k de 0 a 1 (con pulso() se enciende de golpe). */
export function foco(g, x, y, r = 300, k = 1, color = '#ffd58a') {
  if (k <= 0) return;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter';
  const d = g.createRadialGradient(x, y, 0, x, y, r);
  d.addColorStop(0, rgba(color, 0.55 * k)); d.addColorStop(0.5, rgba(color, 0.18 * k)); d.addColorStop(1, rgba(color, 0));
  g.fillStyle = d; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  g.restore();
}

// --- texturas quietas con semilla (se hacen una vez)
let tela = null, manchas = null, grano = null, mini = null;
function lienzo(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function texturas() {
  if (tela) return;
  // la trama: hilos cruzados (seno por seno) con nudos y fibras
  tela = lienzo(192, 192);
  { const gg = tela.getContext('2d'), im = gg.createImageData(192, 192), r = azar(31);
    for (let y = 0; y < 192; y++) for (let x = 0; x < 192; x++) {
      const w = 0.5 + 0.25 * Math.sin(x * Math.PI / 2) + 0.25 * Math.sin(y * Math.PI / 2 + (x % 8 < 4 ? 0 : Math.PI));
      const v = 255 - 70 * w - 40 * r() * r(), i = (y * 192 + x) * 4;
      im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255;
    }
    gg.putImageData(im, 0, 0);
    gg.strokeStyle = 'rgba(80,50,30,0.25)'; gg.lineWidth = 1;
    for (let i = 0; i < 26; i++) { const x = r() * 192, y = r() * 192, a = r() * Math.PI; gg.beginPath(); gg.moveTo(x, y); gg.lineTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); gg.stroke(); }
  }
  // manchas de densidad: la tela no es igual de gruesa en todas partes
  manchas = lienzo(108, 192);
  { const gg = manchas.getContext('2d'), r = azar(77);
    gg.fillStyle = '#fff'; gg.fillRect(0, 0, 108, 192);
    for (let i = 0; i < 40; i++) {
      const x = r() * 108, y = r() * 192, rr = 8 + r() * 26, d = gg.createRadialGradient(x, y, 0, x, y, rr);
      d.addColorStop(0, `rgba(150,110,80,${0.18 + r() * 0.2})`); d.addColorStop(1, 'rgba(150,110,80,0)');
      gg.fillStyle = d; gg.fillRect(x - rr, y - rr, 2 * rr, 2 * rr);
    }
  }
  grano = lienzo(256, 256);
  { const gg = grano.getContext('2d'), im = gg.createImageData(256, 256), r = azar(4242);
    for (let i = 0; i < im.data.length; i += 4) { const v = r() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
    gg.putImageData(im, 0, 0);
  }
  mini = lienzo(270, 480);
}

/** El acabado, encima de todo (lo pone main.js después de cada plano): el resplandor de la luz alrededor de los
 *  calados, la trama de la tela, las manchas, la viñeta cálida y el grano. o: { halo, tela, vineta } para cambiarlos. */
export function acabado(g, t, o = {}) {
  texturas();
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none';
  // resplandor: la imagen en pequeño, borrosa, sumada en «screen» (la luz se come un poco el borde de la silueta)
  const halo = o.halo ?? LOOK.halo;
  if (halo > 0) {
    const m = mini.getContext('2d');
    m.globalCompositeOperation = 'copy'; m.filter = 'blur(5px)'; m.drawImage(g.canvas, 0, 0, 270, 480); m.filter = 'none';
    g.globalCompositeOperation = 'screen'; g.globalAlpha = halo; g.imageSmoothingEnabled = true;
    g.drawImage(mini, 0, 0, ANCHO, ALTO); g.globalAlpha = 1;
  }
  // la tela
  g.globalCompositeOperation = 'multiply';
  g.globalAlpha = o.tela ?? LOOK.tela; g.fillStyle = g.createPattern(tela, 'repeat'); g.fillRect(0, 0, ANCHO, ALTO);
  g.globalAlpha = 0.55; g.drawImage(manchas, 0, 0, ANCHO, ALTO); g.globalAlpha = 1;
  // la viñeta cálida: hacia marrón, nunca gris
  const v = o.vineta ?? LOOK.vineta;
  const r = g.createRadialGradient(540, 900, 520, 540, 960, 1240);
  r.addColorStop(0, 'rgba(120,48,14,0)'); r.addColorStop(1, `rgba(70,22,6,${v})`);
  g.globalCompositeOperation = 'source-over'; g.fillStyle = r; g.fillRect(0, 0, ANCHO, ALTO);
  // grano
  const k = Math.floor(t * 24), ox = (k * 97) % 256, oy = (k * 57) % 256;
  g.globalAlpha = LOOK.grano; g.globalCompositeOperation = 'overlay';
  g.translate(-ox, -oy); g.fillStyle = g.createPattern(grano, 'repeat'); g.fillRect(0, 0, ANCHO + 256, ALTO + 256);
  g.restore();
}

/** Oscurece toda la pantalla como una lámpara que se apaga (k 0: nada; 1: casi negro cálido). Para transiciones y
 *  para «se hizo de noche». */
export function apagon(g, k) {
  if (k <= 0) return;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over';
  g.fillStyle = `rgba(20,7,2,${limita(k) * 0.94})`; g.fillRect(0, 0, ANCHO, ALTO); g.restore();
}
/** Un fogonazo cálido (lámpara que prende con fuerza): k de 0 a 1. */
export function fogonazo(g, k) {
  if (k <= 0) return;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter';
  g.fillStyle = `rgba(255,200,120,${limita(k) * 0.35})`; g.fillRect(0, 0, ANCHO, ALTO); g.restore();
}
