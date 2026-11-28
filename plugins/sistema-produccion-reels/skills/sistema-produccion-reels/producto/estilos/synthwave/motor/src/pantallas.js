// pantallas.js: las pantallas y la interfaz del look: una ventana de sistema de los 80-90 (cristal oscuro, marco de
// neón, barra de título con degradado magenta y sus tres botones cuadrados), el texto que se escribe en letra de
// máquina con su cursor, una barra que se llena y un botón. Sirven para una app, una web, un programa, un mensaje,
// un formulario o el panel de cualquier aparato.
import { LOOK, P, rgba, mezcla, limita, degradado } from './base.js';
import { silueta, neon, luz } from './neon.js';

/** Una ventana de (x, y) arriba a la izquierda, de w × h. o: { titulo, color (el marco: cian), p (0 a 1: se abre como
 *  una ventana que salta), contenido(g, area) (dibuja dentro: area = { x, y, w, h }), encendido }.
 *  Devuelve el área de dentro. */
export function ventana(g, x, y, w, h, o = {}) {
  const p = o.p ?? 1, color = o.color || LOOK.cian;
  if (p <= 0) return null;
  const cx = x + w / 2, cy = y + h / 2, s = 0.6 + 0.4 * p;
  g.save(); g.globalAlpha *= limita(p * 1.5);
  g.translate(cx, cy); g.scale(s, s); g.translate(-cx, -cy);
  const barra = Math.max(54, h * 0.11), r = LOOK.redondeo;
  silueta(g, [P.rect(x, y, w, h, r)], { color, y0: y, y1: y + h, encendido: o.encendido });
  // la barra de título
  g.save(); g.clip(P.rect(x, y, w, h, r));
  g.fillStyle = degradado(g, x, 0, x + w, 0, [[0, mezcla(LOOK.magenta, '#3a0a5a', 0.35)], [1, mezcla(LOOK.cielo3, '#1a063d', 0.3)]]);
  g.fillRect(x, y, w, barra);
  g.fillStyle = rgba('#ffffff', 0.12); g.fillRect(x, y, w, barra * 0.45);
  g.restore();
  neon(g, P.poligono([[x + 6, y + barra], [x + w - 6, y + barra]], false), { color, grosor: LOOK.linea * 0.45, halo: 10 });
  // los tres botones cuadrados
  for (let i = 0; i < 3; i++) {
    const bx = x + w - (i + 1) * (barra * 0.62) - 10, by = y + barra * 0.24, b = barra * 0.5;
    g.fillStyle = rgba('#0a0014', 0.6); g.fillRect(bx, by, b, b);
    g.strokeStyle = rgba(LOOK.tinta, 0.85); g.lineWidth = 2.5; g.strokeRect(bx, by, b, b);
  }
  if (o.titulo) {
    g.font = `500 ${Math.round(barra * 0.48)}px "${LOOK.mono}"`; g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillStyle = LOOK.tinta; g.fillText(o.titulo, x + 22, y + barra * 0.53, w - barra * 2.2 - 30);
  }
  const area = { x: x + 24, y: y + barra + 22, w: w - 48, h: h - barra - 44 };
  if (o.contenido) { g.save(); g.beginPath(); g.rect(x + 4, y + barra + 2, w - 8, h - barra - 6); g.clip(); o.contenido(g, area); g.restore(); }
  g.restore();
  return area;
}

/** Líneas de texto de máquina que se escriben letra a letra desde t0 (vel letras por segundo), con su cursor de bloque
 *  al final. lineas: ['> texto', ...]. o: { tam (44), color, colorPrimero (el de los dos primeros caracteres: un
 *  indicador como '> '), interlinea (1,45), vel (28), max (ancho) }. Devuelve cuántas letras van escritas. */
export function escribe(g, lineas, x, y, t, t0, o = {}) {
  const tam = o.tam ?? 44, vel = o.vel ?? 28, il = (o.interlinea ?? 1.45) * tam;
  let quedan = Math.max(0, Math.floor((t - t0) * vel)), cursor = null;
  const total = lineas.reduce((s, l) => s + l.length, 0);
  g.save(); g.font = `500 ${tam}px "${LOOK.mono}"`; g.textAlign = 'left'; g.textBaseline = 'middle';
  lineas.forEach((l, i) => {
    if (cursor && quedan <= 0) return;
    const n = Math.min(l.length, quedan), s = l.slice(0, n), yy = y + i * il;
    quedan -= n;
    if (n > 0) {
      const ind = o.colorPrimero ? 2 : 0;
      g.shadowColor = rgba(o.color || LOOK.cian, 0.8); g.shadowBlur = 12;
      if (ind) { g.fillStyle = o.colorPrimero; g.fillText(s.slice(0, ind), x, yy); }
      g.fillStyle = o.color || LOOK.cian; g.fillText(s.slice(ind), x + (ind ? g.measureText(s.slice(0, ind)).width : 0), yy, o.max);
      g.shadowBlur = 0;
    }
    cursor = [x + g.measureText(s).width + 6, yy];
    if (n < l.length) quedan = 0;
  });
  if (cursor) {   // el cursor de bloque: late suave (no se apaga de golpe)
    const a = 0.55 + 0.45 * Math.cos(t * Math.PI * 2 * 1.1);
    g.fillStyle = rgba(o.color || LOOK.cian, a); g.fillRect(cursor[0], cursor[1] - tam * 0.55, tam * 0.55, tam * 1.05);
  }
  g.restore();
  return Math.min(total, Math.max(0, Math.floor((t - t0) * vel)));
}

/** Una barra que se llena (de 0 a 1, k), en neón, con su luz en la punta. o: { color, alto (40), texto (encima, a la
 *  derecha: '73 %') } */
export function barra(g, x, y, w, k, o = {}) {
  const h = o.alto ?? 40, color = o.color || LOOK.magenta, kk = limita(k);
  silueta(g, [P.rect(x, y, w, h, h / 2)], { color: LOOK.cian, grosor: LOOK.linea * 0.6, y0: y, y1: y + h });
  if (kk > 0) {
    const ww = Math.max(h - 12, (w - 12) * kk);
    g.save(); g.globalCompositeOperation = 'lighter';
    g.fillStyle = degradado(g, x, 0, x + w, 0, [[0, LOOK.magenta2], [0.6, color], [1, LOOK.amarillo]]);
    g.shadowColor = rgba(color, 0.9); g.shadowBlur = 24;
    g.fill(P.rect(x + 6, y + 6, ww, h - 12, (h - 12) / 2));
    g.restore();
    luz(g, x + 6 + ww - (h - 12) / 2, y + h / 2, h * 1.2, LOOK.amarillo, 0.8);
  }
  if (o.texto) { g.save(); g.font = `500 ${Math.max(44, h)}px "${LOOK.mono}"`; g.textAlign = 'right'; g.textBaseline = 'bottom'; g.fillStyle = LOOK.tinta; g.fillText(o.texto, x + w, y - 12); g.restore(); }
}

/** Un botón de neón con su texto (se pulsa: pulso de 0 a 1 lo hunde y lo enciende). o: { color, tam (46), pulso } */
export function boton(g, str, x, y, o = {}) {
  const tam = o.tam ?? 46, color = o.color || LOOK.magenta, k = limita(o.pulso ?? 0);
  g.save(); g.font = `700 ${tam}px "${LOOK.letra}"`;
  const w = g.measureText(str).width + tam * 1.4, h = tam * 1.7;
  g.translate(x, y + k * 6); g.scale(1 - k * 0.05, 1 - k * 0.05);
  silueta(g, [P.rect(-w / 2, -h / 2, w, h, h / 2)], { color, y0: -h / 2, y1: h / 2, material: k > 0 ? degradado(g, 0, -h / 2, 0, h / 2, [[0, rgba(color, 0.5 * k)], [1, rgba('#1a0838', 0.95)]]) : 'cristal' });
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = LOOK.tinta; g.shadowColor = rgba(color, 0.9); g.shadowBlur = 14;
  g.fillText(str, 0, tam * 0.04);
  g.restore();
}
