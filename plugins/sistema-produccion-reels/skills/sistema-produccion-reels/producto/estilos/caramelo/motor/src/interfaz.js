// Las pantallas de caramelo: interfaces pastel de tarjetas muy redondas, letra Nunito, un solo color vivo (chicle) y
// sombras suaves de lila. Se dibujan en un lienzo 2D que es la textura de la pantalla (de movil() o monitor()) y se
// vuelven a dibujar en cada fotograma desde t: escribir, cargar, llegar un mensaje, encenderse un interruptor.
//
//   const pv = pantallaViva(720, 1440, (g, t, w, h) => { ui.fondo(g, w, h); ui.mensaje(g, 'hola', 60, 300, ...); });
//   movil({ pantalla: pv.textura });  ...  en update: pv.set(t)
import * as THREE from 'three';
import { CSS } from './materiales.js';
import { clamp, easeOut } from './anim.js';

export function pantallaViva(w, h, dibuja) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), textura = new THREE.CanvasTexture(c);
  textura.colorSpace = THREE.SRGBColorSpace; textura.anisotropy = 8;
  let ultimo = null;
  const set = (t) => { const k = Math.round(t * 30); if (k === ultimo) return; ultimo = k; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); dibuja(g, t, w, h); textura.needsUpdate = true; };
  set(0);
  return { textura, set, lienzo: c };
}

const redondo = (g, x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const T = (tam, peso = 800) => `${peso} ${tam}px Nunito`;

// Las piezas de una interfaz. Todas con (g, ...) y coordenadas del lienzo de la pantalla. u (0-1): lo que han entrado.
export const ui = {
  redondo,
  // el fondo: un degradado pastel suave (de arriba a abajo)
  fondo(g, w, h, a = '#fbf3f8', b = '#efe4f6') { const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, a); l.addColorStop(1, b); g.fillStyle = l; g.fillRect(0, 0, w, h); },
  // una tarjeta blanca con sombra lila (u: entra subiendo)
  tarjeta(g, x, y, w, h, { color = '#ffffff', r = 34, u = 1, sombra = true } = {}) {
    if (u <= 0) return; const k = easeOut(u), dy = (1 - k) * 40;
    g.save(); g.globalAlpha = clamp(u * 2);
    if (sombra) { g.shadowColor = 'rgba(120,80,150,0.22)'; g.shadowBlur = 30; g.shadowOffsetY = 10; }
    g.fillStyle = color; redondo(g, x, y + dy, w, h, r); g.fill(); g.restore();
  },
  // texto (izquierda por defecto)
  texto(g, s, x, y, { tam = 44, peso = 800, color = CSS.ciruela, alinea = 'left', u = 1 } = {}) {
    if (u <= 0) return; g.save(); g.globalAlpha = clamp(u * 2); g.font = T(tam, peso); g.fillStyle = color; g.textAlign = alinea; g.textBaseline = 'middle'; g.fillText(s, x, y); g.restore();
  },
  // líneas grises de texto falso (n líneas; u: cuántas se han escrito)
  lineas(g, x, y, w, n = 3, { alto = 22, hueco = 22, u = 1, color = '#e6d8ec' } = {}) {
    for (let i = 0; i < n; i++) { const k = clamp(u * n - i); if (k <= 0) break; const ww = (i === n - 1 ? 0.6 : 0.95 - (i % 2) * 0.12) * w * k; g.fillStyle = color; redondo(g, x, y + i * (alto + hueco), ww, alto, alto / 2); g.fill(); }
  },
  // un botón de pastilla (pulsado: se hunde un poco y se oscurece)
  boton(g, s, x, y, w, h, { color = CSS.chicle, tinta = '#ffffff', pulsado = 0, tam = 40 } = {}) {
    g.save(); g.shadowColor = 'rgba(255,90,166,0.35)'; g.shadowBlur = 24 * (1 - pulsado); g.shadowOffsetY = 8 * (1 - pulsado);
    g.fillStyle = color; redondo(g, x, y + pulsado * 6, w, h, h / 2); g.fill(); g.restore();
    g.font = T(tam, 900); g.fillStyle = tinta; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x + w / 2, y + h / 2 + pulsado * 6 + 2);
  },
  // una barra de progreso (u de 0 a 1)
  progreso(g, x, y, w, u, { alto = 30, color = CSS.chicle, fondo = '#eadcf2' } = {}) {
    g.fillStyle = fondo; redondo(g, x, y, w, alto, alto / 2); g.fill();
    if (u > 0) { g.fillStyle = color; redondo(g, x, y, Math.max(alto, w * clamp(u)), alto, alto / 2); g.fill(); }
  },
  // un interruptor (u: 0 apagado, 1 encendido)
  interruptor(g, x, y, { ancho = 120, u = 1, color = CSS.chicle } = {}) {
    const h = ancho * 0.56; g.fillStyle = u > 0.5 ? color : '#dccfe6'; redondo(g, x, y, ancho, h, h / 2); g.fill();
    g.save(); g.shadowColor = 'rgba(80,40,90,0.3)'; g.shadowBlur = 10; g.fillStyle = '#fff'; g.beginPath(); g.arc(x + h / 2 + (ancho - h) * easeOut(u), y + h / 2, h * 0.4, 0, Math.PI * 2); g.fill(); g.restore();
  },
  // un avatar (círculo de color con una inicial)
  avatar(g, x, y, r, { color = CSS.lila, letra = '' } = {}) {
    g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    if (letra) { g.font = T(r * 1.1, 900); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(letra, x, y + r * 0.06); }
  },
  // un mensaje de chat (burbuja; mio: a la derecha y de color)
  mensaje(g, s, x, y, w, { mio = false, u = 1, tam = 40 } = {}) {
    if (u <= 0) return; const k = easeOut(u); g.save(); g.globalAlpha = clamp(u * 2);
    g.font = T(tam, 800); const tw = Math.min(w, g.measureText(s).width + 56), h = tam * 1.9, xx = mio ? x + w - tw : x;
    g.translate(xx + (mio ? tw : 0), y + h); g.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); g.translate(-(xx + (mio ? tw : 0)), -(y + h));
    g.shadowColor = 'rgba(120,80,150,0.2)'; g.shadowBlur = 18; g.shadowOffsetY = 6;
    g.fillStyle = mio ? CSS.chicle : '#ffffff'; redondo(g, xx, y, tw, h, h / 2); g.fill(); g.shadowColor = 'transparent';
    g.fillStyle = mio ? '#ffffff' : CSS.ciruela; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(s, xx + 28, y + h / 2 + 2); g.restore();
  },
  // código o texto de máquina que se escribe letra a letra (lineas: [texto], u: lo escrito de 0 a 1), con cursor
  codigo(g, lineas, x, y, { tam = 34, u = 1, color = CSS.ciruela, marca = CSS.chicle, t = 0 } = {}) {
    const total = lineas.reduce((s, l) => s + l.length, 0); let quedan = Math.floor(total * clamp(u)), cx = x, cy = y;
    g.font = `700 ${tam}px Inter`; g.textBaseline = 'middle'; g.textAlign = 'left';
    for (const [i, l] of lineas.entries()) {
      const s = l.slice(0, Math.max(0, quedan)); quedan -= l.length;
      g.fillStyle = l.startsWith('$') || l.startsWith('>') ? marca : color; g.fillText(s, x, y + i * tam * 1.6);
      if (s.length) { cx = x + g.measureText(s).width; cy = y + i * tam * 1.6; }
      if (quedan < 0) break;
    }
    if (Math.floor(t * 2.2) % 2 === 0) { g.fillStyle = marca; redondo(g, cx + 6, cy - tam * 0.5, tam * 0.5, tam, 6); g.fill(); }
  },
  // una gráfica de barras redondas (valores 0-1; u: crecen; resalta: el índice en color vivo)
  grafica(g, valores, x, y, w, h, { u = 1, resalta = -1 } = {}) {
    const n = valores.length, bw = (w / n) * 0.62;
    valores.forEach((v, i) => { const k = easeOut(clamp(u * n * 0.6 - i * 0.6 + 0.6)), bh = h * v * k; g.fillStyle = i === resalta ? CSS.chicle : '#d9c9f2'; redondo(g, x + (i + 0.19) * (w / n), y + h - bh, bw, Math.max(bw, bh), bw / 2); if (k > 0) g.fill(); });
  },
  // un check en círculo (u: se dibuja)
  hecho(g, x, y, r, { u = 1, color = CSS.chicle } = {}) {
    if (u <= 0) return; g.fillStyle = color; g.beginPath(); g.arc(x, y, r * easeOut(u), 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = r * 0.22; g.lineCap = 'round'; g.lineJoin = 'round'; const k = clamp(u * 2 - 0.6);
    g.beginPath(); g.moveTo(x - r * 0.4, y + r * 0.02); g.lineTo(x - r * 0.4 + r * 0.3 * Math.min(1, k * 2), y + r * 0.02 + r * 0.3 * Math.min(1, k * 2)); if (k > 0.5) g.lineTo(x - r * 0.1 + r * 0.55 * (k - 0.5) * 2, y + r * 0.32 - r * 0.62 * (k - 0.5) * 2); g.stroke();
  },
  // la barra de arriba de una app (título centrado)
  barra(g, w, titulo = '', { alto = 150, color = CSS.ciruela } = {}) { g.font = T(46, 900); g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(titulo, w / 2, alto * 0.62); },
};
