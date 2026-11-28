// Pantallas que se mueven: una interfaz dibujada en canvas que se pone en un móvil, un portátil, un monitor o un cajero
// y cambia con t (un terminal que escribe, una gráfica que crece, un botón que se pulsa, una notificación que entra).
// La pantalla brilla (mat.pantalla) y por eso se lee en el estudio oscuro.
//
//   const pv = pantallaViva(1024, 640, (g, t, w, h) => { ui.fondo(g, w, h); ui.terminal(g, LINEAS, t, { x: 60, y: 120 }); });
//   const p = portatil({ pantalla: pv.textura });   // o new THREE.Mesh(plano, mat.pantalla(pv.textura))
//   update(t) { pv.pon(t); ... }                     // se vuelve a dibujar en cada fotograma, desde t
//
// Las proporciones: móvil 720 × 1500, portátil 1024 × 700, monitor 1280 × 720. Letra grande: lo que se tiene que
// leer en el vídeo, a 48 px o más en una pantalla de 1024 de ancho (y la cámara cerca).
import * as THREE from 'three';
import { clamp, easeOut, range, backOut } from './anim.js';

export function pantallaViva(w, h, dibuja) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  const textura = new THREE.CanvasTexture(c); textura.colorSpace = THREE.SRGBColorSpace; textura.anisotropy = 8;
  let ultimo = null;
  const pon = (t) => { if (t === ultimo) return; ultimo = t; g.save(); dibuja(g, t, w, h); g.restore(); textura.needsUpdate = true; };
  pon(0);
  return { textura, lienzo: c, pon };
}

// los colores de las interfaces: oscura (lo normal en el estudio) o clara
export const TEMAS = {
  oscuro: { fondo: '#10131a', fondo2: '#1a1f2a', tinta: '#eef1f5', gris: '#8a93a3', linea: 'rgba(255,255,255,0.09)', acento: '#F08A5D', bien: '#3ecf8e', mal: '#ff4d3d' },
  claro:  { fondo: '#f3f2ef', fondo2: '#ffffff', tinta: '#15181e', gris: '#6b7280', linea: 'rgba(0,0,0,0.08)', acento: '#E8562A', bien: '#1f9d63', mal: '#d7372c' },
};

function redondo(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }

export const ui = {
  // el fondo, con un degradado suave (nunca un color plano)
  fondo(g, w, h, { tema = 'oscuro' } = {}) {
    const T = TEMAS[tema], d = g.createLinearGradient(0, 0, w * 0.3, h);
    d.addColorStop(0, T.fondo2); d.addColorStop(1, T.fondo); g.fillStyle = d; g.fillRect(0, 0, w, h);
  },
  // la barra de arriba de una ventana: tres puntos y un título
  barra(g, w, { titulo = '', tema = 'oscuro', alto = 64 } = {}) {
    const T = TEMAS[tema];
    g.fillStyle = T.linea; g.fillRect(0, 0, w, alto);
    ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(34 + i * 30, alto / 2, 9, 0, 7); g.fill(); });
    if (titulo) { g.fillStyle = T.gris; g.font = '500 26px Mono'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(titulo, w / 2, alto / 2); }
  },
  // una tarjeta con título, texto grande y color (aparece con u)
  tarjeta(g, x, y, w, h, { titulo = '', texto = '', color = null, tema = 'oscuro', u = 1 } = {}) {
    if (u <= 0) return;
    const T = TEMAS[tema], k = easeOut(range(u, 0, 0.6));
    g.save(); g.globalAlpha = k; g.translate(0, (1 - k) * 24);
    g.fillStyle = T.fondo2; redondo(g, x, y, w, h, 22); g.fill();
    g.strokeStyle = T.linea; g.lineWidth = 2; g.stroke();
    if (color) { g.fillStyle = color; redondo(g, x, y, 10, h, 5); g.fill(); }
    g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    if (titulo) { g.fillStyle = T.gris; g.font = '500 28px Mono'; g.fillText(titulo.toUpperCase(), x + 34, y + 52); }
    if (texto) { g.fillStyle = T.tinta; g.font = '700 56px InterTight'; g.fillText(texto, x + 32, y + (titulo ? 118 : 76)); }
    g.restore();
  },
  // un botón; pulsado de 0 a 1 lo hunde y lo enciende
  boton(g, x, y, w, h, texto, { pulsado = 0, tema = 'oscuro', color = null } = {}) {
    const T = TEMAS[tema], c = color || T.acento, s = 1 - 0.06 * Math.sin(clamp(pulsado) * Math.PI);
    g.save(); g.translate(x + w / 2, y + h / 2); g.scale(s, s);
    g.fillStyle = c; g.globalAlpha = 0.85 + 0.15 * clamp(pulsado); redondo(g, -w / 2, -h / 2, w, h, h / 2); g.fill();
    g.globalAlpha = 1; g.fillStyle = '#fff'; g.font = '700 40px InterTight'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(texto, 0, 2);
    g.restore();
  },
  // un terminal que escribe: lineas [{ texto, t (cuándo empieza), vel (letras por segundo), color }]; '$ ' delante
  // de lo que se teclea. El cursor parpadea al final de lo último escrito.
  terminal(g, lineas, t, { x = 50, y = 130, tam = 38, alto = 1.45, tema = 'oscuro' } = {}) {
    const T = TEMAS[tema];
    g.font = `500 ${tam}px Mono`; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    let yy = y, cursor = null;
    for (const l of lineas) {
      if (t < (l.t ?? 0)) break;
      const n = l.vel === 0 ? l.texto.length : Math.min(l.texto.length, Math.floor((t - (l.t ?? 0)) * (l.vel ?? 28)));
      const txt = l.texto.slice(0, n);
      g.fillStyle = l.color || (l.texto.startsWith('$') ? T.tinta : T.gris);
      g.fillText(txt, x, yy);
      cursor = [x + g.measureText(txt).width + 4, yy]; yy += tam * alto;
    }
    if (cursor && Math.floor(t * 2.2) % 2 === 0) { g.fillStyle = T.acento; g.fillRect(cursor[0], cursor[1] - tam * 0.8, tam * 0.55, tam * 0.95); }
  },
  // una gráfica de barras o de línea dentro de la pantalla (valores de 0 a 1; crece con u)
  grafica(g, valores, u, { x, y, w, h, tipo = 'barras', tema = 'oscuro', resalta = -1 } = {}) {
    const T = TEMAS[tema], n = valores.length;
    g.strokeStyle = T.linea; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(x, y + (h * i) / 4); g.lineTo(x + w, y + (h * i) / 4); g.stroke(); }
    if (tipo === 'barras') {
      const bw = (w / n) * 0.62;
      valores.forEach((v, i) => { const k = easeOut(range(u, i * 0.06, 0.5 + i * 0.06)), bh = h * v * k; g.fillStyle = i === resalta ? T.acento : T.gris; redondo(g, x + (w / n) * (i + 0.19), y + h - bh, bw, bh, 8); g.fill(); });
    } else {
      g.strokeStyle = T.acento; g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath();
      const m = clamp(u) * (n - 1);
      for (let i = 0; i <= Math.ceil(m); i++) { const j = Math.min(i, m), a = valores[Math.floor(j)], b = valores[Math.min(n - 1, Math.floor(j) + 1)], v = a + (b - a) * (j - Math.floor(j)); const px = x + (w * j) / (n - 1), py = y + h - h * v; if (i === 0) g.moveTo(px, py); else g.lineTo(px, py); }
      g.stroke();
    }
  },
  // una notificación que baja desde arriba (u de 0 a 1)
  aviso(g, w, { titulo = '', texto = '', u = 1, tema = 'oscuro', y = 40 } = {}) {
    if (u <= 0) return;
    const T = TEMAS[tema], k = backOut(range(u, 0, 0.5), 1.2), ww = w - 60, hh = 150;
    g.save(); g.translate(0, (k - 1) * (hh + y + 20));
    g.fillStyle = tema === 'oscuro' ? 'rgba(40,45,58,0.96)' : 'rgba(255,255,255,0.97)'; redondo(g, 30, y, ww, hh, 30); g.fill();
    g.fillStyle = T.acento; redondo(g, 56, y + 34, 82, 82, 20); g.fill();
    g.fillStyle = T.tinta; g.font = '700 40px InterTight'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText(titulo, 162, y + 70);
    g.fillStyle = T.gris; g.font = '500 32px Inter'; g.fillText(texto, 162, y + 116);
    g.restore();
  },
  // un puntero de ratón (o un dedo: dedo true) en x, y; pulsa: 0 a 1 hace el clic (un aro que se abre)
  puntero(g, x, y, { pulsa = 0, dedo = false, tema = 'oscuro' } = {}) {
    const T = TEMAS[tema];
    if (pulsa > 0 && pulsa < 1) { g.strokeStyle = T.acento; g.globalAlpha = 1 - pulsa; g.lineWidth = 5; g.beginPath(); g.arc(x, y, 20 + 50 * pulsa, 0, 7); g.stroke(); g.globalAlpha = 1; }
    if (dedo) { g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.arc(x, y, 34, 0, 7); g.fill(); return; }
    g.save(); g.translate(x, y); g.scale(1.6, 1.6);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 26); g.lineTo(7, 20); g.lineTo(12, 31); g.lineTo(17, 29); g.lineTo(12, 18); g.lineTo(21, 18); g.closePath();
    g.fillStyle = '#fff'; g.fill(); g.strokeStyle = '#111'; g.lineWidth = 1.6; g.stroke(); g.restore();
  },
  // texto suelto dentro de la pantalla
  texto(g, txt, x, y, { tam = 48, peso = 700, color = null, tema = 'oscuro', alinear = 'left', fuente = 'InterTight' } = {}) {
    g.fillStyle = color || TEMAS[tema].tinta; g.font = `${peso} ${tam}px ${fuente}`; g.textAlign = alinear; g.textBaseline = 'alphabetic'; g.fillText(txt, x, y);
  },
};
