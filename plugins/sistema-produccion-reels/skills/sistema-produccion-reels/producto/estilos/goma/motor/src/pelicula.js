// pelicula.js: la copia de película vieja proyectada. No es parte de ningún plano: main.js la pone ENCIMA de cada
// fotograma, siempre, para que todos los vídeos con el look se vean igual de gastados sin que un plano lo pida.
//   - vaivén del fotograma (±1,2 px, lento) con algún salto raro, y un saltito en cada corte
//   - parpadeo de brillo (±4 %) a 24 por segundo y empujón de contraste (negros ricos, blancos limpios)
//   - de 0 a 3 rayas verticales que se arrastran, de 3 a 8 motas de polvo por fotograma y, a veces, un pelo
//   - viñeta fuerte, grano y las esquinas redondeadas de la ventanilla del proyector
// Todo con semilla sacada del número de fotograma a 24: cualquier fotograma se puede dibujar suelto.
import { LOOK, ANCHO, ALTO, azar, rgba } from './base.js';

let texturaGrano = null;
function grano() {
  if (texturaGrano) return texturaGrano;
  texturaGrano = document.createElement('canvas'); texturaGrano.width = texturaGrano.height = 256;
  const gg = texturaGrano.getContext('2d'), im = gg.createImageData(256, 256), r = azar(4242);
  for (let i = 0; i < im.data.length; i += 4) { const v = r() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
  gg.putImageData(im, 0, 0);
  return texturaGrano;
}

/** Pone en g (el lienzo final) la imagen img (el plano ya dibujado) como una copia de película proyectada.
 *  t: el segundo del vídeo; desdeCorte: los segundos desde el último corte (para el saltito). o.suave: la mitad de
 *  todo (para las muestras). */
export function pelicula(g, img, t, desdeCorte = 9, o = {}) {
  const f = Math.floor(t * 24), r = azar(f * 7 + 3), m = o.suave ? 0.5 : 1;
  let dx = (1.2 * Math.sin(t * 2.3) + 0.5 * Math.sin(t * 7.1 + 1)) * m, dy = (1.2 * Math.cos(t * 1.7) + 0.5 * Math.sin(t * 5.9)) * m;
  const ventana = Math.floor(t / 1.7);
  if (azar(ventana * 13 + 1)() < 0.22 && t - ventana * 1.7 < 2 / 24) dy += 6 * m;
  if (desdeCorte < 2 / 24) dy += 8 * m; else if (desdeCorte < 4 / 24) dy += 3 * m;
  const brillo = 1 + LOOK.parpadeo * m * (r() * 2 - 1);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = LOOK.tinta; g.fillRect(0, 0, ANCHO, ALTO);
  g.filter = `contrast(${LOOK.contraste}) brightness(${brillo.toFixed(3)}) blur(0.45px)`;
  g.drawImage(img, -10 + dx, -10 + dy, ANCHO + 20, ALTO + 20);
  g.filter = 'none';

  // rayas verticales: cambian cada 1,3 s; se arrastran despacio
  const tramo = Math.floor(t / 1.3), rr = azar(tramo * 31 + 5), n = Math.floor(rr() * 3.4 * m);
  for (let i = 0; i < n; i++) {
    const x = 60 + rr() * (ANCHO - 120) + (t - tramo * 1.3) * (rr() - 0.5) * 60, y0 = rr() < 0.5 ? 0 : rr() * ALTO * 0.5, y1 = y0 + ALTO * (0.4 + rr() * 0.6);
    g.strokeStyle = rr() < 0.6 ? rgba(LOOK.blanco, 0.4) : rgba(LOOK.tinta, 0.45); g.lineWidth = 1.4 + rr() * 1.6;
    g.beginPath(); g.moveTo(x, y0); g.lineTo(x + (rr() - 0.5) * 6, y1); g.stroke();
  }
  // polvo: de 3 a 8 motas, cada fotograma otras
  const motas = Math.round((3 + r() * 5) * m);
  for (let i = 0; i < motas; i++) {
    const x = r() * ANCHO, y = r() * ALTO, s = 1.5 + r() * 5, claro = r() < 0.3;
    g.fillStyle = claro ? rgba(LOOK.blanco, 0.7) : rgba(LOOK.tinta, 0.75);
    g.beginPath(); g.ellipse(x, y, s, s * (0.5 + r() * 0.8), r() * 3, 0, Math.PI * 2); g.fill();
    if (r() < 0.25) { g.strokeStyle = g.fillStyle; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (r() - 0.5) * 30, y + (r() - 0.5) * 30, x + (r() - 0.5) * 40, y + (r() - 0.5) * 40); g.stroke(); }
  }
  // un pelo, de vez en cuando (0,3 s en una de cada tres ventanas de 3 s), pegado a un borde
  const vp = Math.floor(t / 3), rp = azar(vp * 17 + 9);
  if (!o.suave && rp() < 0.34 && t - vp * 3 < 0.3) {
    const x = rp() < 0.5 ? 40 + rp() * 120 : ANCHO - 40 - rp() * 120, y = 200 + rp() * (ALTO - 400);
    g.strokeStyle = rgba(LOOK.tinta, 0.7); g.lineWidth = 2; g.beginPath(); g.moveTo(x, y);
    g.bezierCurveTo(x + 40, y + 60, x - 30, y + 120, x + 20, y + 200); g.stroke();
  }
  // grano
  if (LOOK.grano > 0) {
    const ox = (f * 97) % 256, oy = (f * 57) % 256;
    g.save(); g.globalAlpha = LOOK.grano * m; g.globalCompositeOperation = 'overlay';
    g.fillStyle = g.createPattern(grano(), 'repeat'); g.translate(-ox, -oy); g.fillRect(0, 0, ANCHO + 256, ALTO + 256); g.restore();
  }
  // viñeta
  const v = g.createRadialGradient(ANCHO / 2, ALTO / 2, ALTO * 0.3, ANCHO / 2, ALTO / 2, ALTO * 0.62);
  v.addColorStop(0, rgba(LOOK.tinta, 0)); v.addColorStop(1, rgba(LOOK.tinta, LOOK.vineta * (o.suave ? 0.7 : 1)));
  g.fillStyle = v; g.fillRect(0, 0, ANCHO, ALTO);
  // la ventanilla: esquinas redondas negras y una sombra suave hacia dentro
  const ven = new Path2D(); ven.rect(0, 0, ANCHO, ALTO); ven.roundRect(10, 10, ANCHO - 20, ALTO - 20, 36);
  g.fillStyle = LOOK.tinta; g.fill(ven, 'evenodd');
  g.save(); const dentro = new Path2D(); dentro.roundRect(10, 10, ANCHO - 20, ALTO - 20, 36); g.clip(dentro);
  g.shadowColor = rgba(LOOK.tinta, 0.8); g.shadowBlur = 30; g.strokeStyle = LOOK.tinta; g.lineWidth = 16; g.stroke(dentro); g.restore();
  g.restore();
}

/** El iris: todo negro menos un círculo de radio r alrededor de (x, y), con su aro de tinta. k de 0 (cerrado) a 1
 *  (abierto del todo). Se usa para empezar, terminar o cambiar de sitio con gracia (tr: 'iris' en un plano). */
export function iris(g, x, y, k) {
  if (k >= 1) return;
  const R = Math.hypot(Math.max(x, ANCHO - x), Math.max(y, ALTO - y)) * k;
  const p = new Path2D(); p.rect(-50, -50, ANCHO + 100, ALTO + 100); p.arc(x, y, Math.max(0, R), 0, Math.PI * 2);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = LOOK.tinta; g.fill(p, 'evenodd'); g.restore();
}
