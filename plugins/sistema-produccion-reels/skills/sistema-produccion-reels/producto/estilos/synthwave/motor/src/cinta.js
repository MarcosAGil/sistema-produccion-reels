// cinta.js: el acabado de cinta VHS que lleva TODO fotograma del look (lo pone main.js al final, después del plano):
//   - el rojo y el azul se separan unos px (y el rojo se corre un poco a la derecha, como en una cinta de verdad)
//   - líneas de barrido cada 3 px
//   - una banda de tracking muy suave que baja despacio por la imagen y desplaza un poco las líneas que toca
//   - ruido fino de cinta y la viñeta
//   - el ruido de cabezal en las últimas líneas de abajo (fuera de lo que se ve en Instagram)
//   - el letrero de la cinta (OSD): «▶ PLAY» al empezar el vídeo y el contador de cinta, en letra de máquina
// Sin parpadeos ni cortes de señal: en un reel parecerían un fallo (estilos/NUEVO-LOOK.md). Todo sale de t.
import { LOOK, ANCHO, ALTO, rgba, azar, al, limita } from './base.js';

const tela = () => { const c = document.createElement('canvas'); c.width = ANCHO; c.height = ALTO; return c; };
let A = null, R = null, B = null, barridoP = null, ruidoT = null;
function prepara() {
  if (A) return;
  A = tela(); R = tela(); B = tela();
  const l = document.createElement('canvas'); l.width = 4; l.height = 3;
  const q = l.getContext('2d'); q.fillStyle = '#fff'; q.fillRect(0, 0, 4, 3); q.fillStyle = `rgba(0,0,0,1)`; q.fillRect(0, 2, 4, 1);
  barridoP = l;
  ruidoT = document.createElement('canvas'); ruidoT.width = ruidoT.height = 256;
  const gg = ruidoT.getContext('2d'), im = gg.createImageData(256, 256), r = azar(1986);
  for (let i = 0; i < im.data.length; i += 4) { const v = r() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
  gg.putImageData(im, 0, 0);
}

/** Dónde va la banda de tracking en el segundo t (y su fuerza). Baja de arriba abajo en unos 7 s. */
export const banda = (t) => ({ y: ((t * 0.14 + 0.18) % 1.2) * ALTO - 0.1 * ALTO, alto: 70 });

/** El pase de cinta sobre el lienzo entero. o: { fuerza (0 a 1: 1), separacion (px), tracking (0 a 1: la banda) } */
export function cinta(g, t, o = {}) {
  prepara();
  const f = o.fuerza ?? 1;
  if (f <= 0) return;
  const lienzo = g.canvas, d = (o.separacion ?? LOOK.separacion) * f;
  const a = A.getContext('2d'), r = R.getContext('2d'), b = B.getContext('2d');
  a.globalCompositeOperation = 'copy'; a.drawImage(lienzo, 0, 0);
  // 1. separar canales: R = imagen × rojo; B = imagen × cian; se suman corridos
  r.globalCompositeOperation = 'copy'; r.drawImage(A, 0, 0); r.globalCompositeOperation = 'multiply'; r.fillStyle = '#ff0000'; r.fillRect(0, 0, ANCHO, ALTO);
  b.globalCompositeOperation = 'copy'; b.drawImage(A, 0, 0); b.globalCompositeOperation = 'multiply'; b.fillStyle = '#00ffff'; b.fillRect(0, 0, ANCHO, ALTO);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.shadowBlur = 0; g.filter = 'none';
  g.globalCompositeOperation = 'copy'; g.fillStyle = '#000'; g.fillRect(0, 0, ANCHO, ALTO);
  g.globalCompositeOperation = 'lighter'; g.drawImage(B, -d * 0.5, 0); g.drawImage(R, d, 0);
  // el rojo que se corre a la derecha en los rosas fuertes (la cinta «sangra» el color)
  g.globalCompositeOperation = 'lighten'; g.globalAlpha = 0.35 * f; g.drawImage(R, d + 4, 0); g.globalAlpha = 0.2 * f; g.drawImage(R, d + 9, 0);
  g.globalAlpha = 1;
  // 2. la banda de tracking: tiras de 4 px desplazadas a los lados (poco) y un velo de nieve
  const tr = (o.tracking ?? 1) * f;
  if (tr > 0) {
    a.globalCompositeOperation = 'copy'; a.drawImage(lienzo, 0, 0);
    const { y: yb, alto } = banda(t), fr = Math.floor(t * 30);
    g.globalCompositeOperation = 'source-over';
    for (let y = Math.floor(yb - alto); y < yb + alto; y += 4) {
      if (y < 0 || y >= ALTO) continue;
      const k = 1 - Math.abs(y - yb) / alto, dx = (al(y * 7 + fr * 131) - 0.5) * 16 * k * k * tr + 3 * k * tr;
      g.drawImage(A, 0, y, ANCHO, 4, dx, y, ANCHO, 4);
    }
    g.globalCompositeOperation = 'lighter';
    const v = g.createLinearGradient(0, yb - alto, 0, yb + alto);
    v.addColorStop(0, 'rgba(230,220,255,0)'); v.addColorStop(0.5, `rgba(230,220,255,${0.07 * tr})`); v.addColorStop(1, 'rgba(230,220,255,0)');
    g.fillStyle = v; g.fillRect(0, yb - alto, ANCHO, alto * 2);
    // unas pocas rayas blancas cortas dentro de la banda (nieve de tracking)
    const rr = azar(fr * 7 + 3);
    g.fillStyle = `rgba(240,235,255,${0.35 * tr})`;
    for (let i = 0; i < 7; i++) { const yy = yb + (rr() - 0.5) * alto * 1.4; g.fillRect(rr() * ANCHO, yy, 30 + rr() * 160, 2); }
  }
  // 3. ruido de cabezal: las últimas 14 líneas, corridas y con nieve (y > 1906, lo tapa siempre Instagram)
  g.globalCompositeOperation = 'source-over';
  for (let y = ALTO - 14; y < ALTO; y += 2) g.drawImage(A, 0, y, ANCHO, 2, 18 + al(y + Math.floor(t * 30) * 3) * 30, y, ANCHO, 2);
  // 4. líneas de barrido y ruido fino
  g.globalCompositeOperation = 'multiply'; g.globalAlpha = (o.barrido ?? LOOK.barrido) * f * 1.0;
  g.fillStyle = g.createPattern(barridoP, 'repeat'); g.fillRect(0, 0, ANCHO, ALTO);
  g.globalAlpha = 1;
  const k = Math.floor(t * 30), ox = (k * 97) % 256, oy = (k * 57) % 256;
  g.globalCompositeOperation = 'overlay'; g.globalAlpha = LOOK.grano * 2 * f;
  g.save(); g.translate(-ox, -oy); g.fillStyle = g.createPattern(ruidoT, 'repeat'); g.fillRect(0, 0, ANCHO + 256, ALTO + 256); g.restore();
  // 5. la viñeta (la fuente: 1 - |q|² · 0,62, un poco más ancha que alta)
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  const vi = g.createRadialGradient(540, 960, 520, 540, 960, 1180);
  vi.addColorStop(0, 'rgba(0,0,0,0)'); vi.addColorStop(1, `rgba(0,0,0,${LOOK.vineta * f})`);
  g.fillStyle = vi; g.fillRect(0, 0, ANCHO, ALTO);
  g.restore();
}

/** El letrero de la cinta, nítido encima de todo: «▶ PLAY» los primeros 1,6 s del vídeo y luego el contador «SP 0:00:07».
 *  Va abajo a la izquierda, dentro de la zona útil (x 70, y 1395). o: { play (segundos que dura: 1,6), contador (true),
 *  texto (otro texto en lugar del contador: 'REW ◀◀', 'PAUSE ❚❚') } */
export function osd(g, t, o = {}) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.92; g.shadowBlur = 0;
  g.font = `500 44px "${LOOK.mono}"`; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  const x = 70, y = 1410;
  const escribe = (s) => { g.fillStyle = 'rgba(0,0,0,0.8)'; g.fillText(s, x + 4, y + 4); g.fillStyle = LOOK.tinta; g.fillText(s, x, y); };
  if (o.texto) escribe(o.texto);
  else if (t < (o.play ?? 1.6)) {
    escribe('PLAY');
    const w = g.measureText('PLAY ').width + 6;
    for (const [d, c] of [[4, 'rgba(0,0,0,0.8)'], [0, LOOK.tinta]]) { g.fillStyle = c; g.beginPath(); g.moveTo(x + w + d, y - 34 + d); g.lineTo(x + w + 30 + d, y - 17 + d); g.lineTo(x + w + d, y + d); g.closePath(); g.fill(); }
  } else if (o.contador !== false) {
    const s = Math.floor(t), mm = Math.floor(s / 60), ss = String(s % 60).padStart(2, '0');
    escribe(`SP 0:${String(mm).padStart(2, '0')}:${ss}`);
  }
  g.restore();
}

/** La transición de cinta: la imagen nueva baja como una banda de tracking que tapa la vieja (k de 0 a 1). antes: un
 *  canvas con el plano de antes ya dibujado. La dibuja main.js con tr: 'cinta'. */
export function barridoCinta(g, antes, k, t) {
  prepara();
  const yb = -120 + (ALTO + 240) * k, alto = 110;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  if (yb < ALTO) g.drawImage(antes, 0, Math.max(0, yb), ANCHO, ALTO - Math.max(0, yb), 0, Math.max(0, yb), ANCHO, ALTO - Math.max(0, yb));
  const a = A.getContext('2d'); a.globalCompositeOperation = 'copy'; a.drawImage(g.canvas, 0, 0);
  const fr = Math.floor(t * 30);
  for (let y = Math.floor(yb - alto); y < yb + alto; y += 4) {
    if (y < 0 || y >= ALTO) continue;
    const q = 1 - Math.abs(y - yb) / alto, dx = (al(y * 3 + fr * 17) - 0.5) * 90 * q;
    g.drawImage(A, 0, y, ANCHO, 4, dx, y, ANCHO, 4);
  }
  g.globalCompositeOperation = 'lighter';
  const v = g.createLinearGradient(0, yb - alto, 0, yb + alto);
  v.addColorStop(0, 'rgba(255,61,207,0)'); v.addColorStop(0.5, 'rgba(255,200,245,0.35)'); v.addColorStop(1, 'rgba(60,240,255,0)');
  g.fillStyle = v; g.fillRect(0, yb - alto, ANCHO, alto * 2);
  g.restore();
}
