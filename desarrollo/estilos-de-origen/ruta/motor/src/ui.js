// La capa 2D, encima del 3D: tarjetas, etiquetas, cifras e instrucciones de giro, como en el mapa del móvil. Se dibuja en
// cada fotograma, pegada a su sitio del mundo con P(x, y, z) -> { x, y, visible } (la cámara del plano).
// Letra: Inter (texto) e Inter Tight (cifras). Nada importante entre y 318 y 482 (el subtítulo), ni por encima de 270,
// ni por debajo de 1440, ni a la derecha de 950 desde y 1050 (lo que tapa Instagram).
import { back, clamp, easeOut } from './anim.js';

export const TINTA = '#16181b', GRIS = '#6b6f75', ACENTO = '#2f7cf6';

function redondo(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
function sombra(g, a = 1) { g.shadowColor = `rgba(20,30,50,${0.2 * a})`; g.shadowBlur = 34; g.shadowOffsetY = 12; }
const sinSombra = (g) => { g.shadowColor = 'rgba(0,0,0,0)'; g.shadowBlur = 0; g.shadowOffsetY = 0; };

// una tarjeta blanca con su pico hacia (x, y): titulo grande, linea pequeña con un punto del color. u: 0 → 1 al entrar
export function tarjeta(g, x, y, { titulo = '', linea = '', color = ACENTO, icono = null, pico = true } = {}, u = 1) {
  if (u <= 0) return;
  g.save();
  const e = back(u, 2.2), a = clamp(u * 2.5);
  g.font = '700 46px Inter'; const w1 = g.measureText(titulo).width;
  g.font = '500 34px Inter'; const w2 = linea ? g.measureText(linea).width + 30 : 0;
  const ic = icono ? 84 : 0, W = Math.max(w1, w2) + 64 + ic, H = linea ? 136 : 96;
  const cx = clamp(x, 70 + W / 2, 1010 - W / 2), top = y - H - (pico ? 26 : 0);
  g.translate(x, y); g.scale(0.6 + 0.4 * e, 0.6 + 0.4 * e); g.translate(-x, -y + 18 * (1 - e));
  g.globalAlpha = a;
  sombra(g); g.fillStyle = '#ffffff';
  redondo(g, cx - W / 2, top, W, H, 30); g.fill();
  if (pico) { g.beginPath(); g.moveTo(x - 20, top + H - 2); g.lineTo(x, y); g.lineTo(x + 20, top + H - 2); g.closePath(); g.fill(); }
  sinSombra(g);
  let tx = cx - W / 2 + 32;
  if (icono) { icono(g, tx + 32, top + H / 2, color); tx += ic; }
  g.textBaseline = 'alphabetic'; g.fillStyle = TINTA; g.font = '700 46px Inter';
  g.fillText(titulo, tx, top + (linea ? 62 : 64));
  if (linea) {
    g.fillStyle = color; g.beginPath(); g.arc(tx + 9, top + 100, 9, 0, Math.PI * 2); g.fill();
    g.fillStyle = GRIS; g.font = '500 34px Inter'; g.fillText(linea, tx + 30, top + 112);
  }
  g.restore();
}

// un nombre pequeño en gris con halo blanco (calles, barrios, ciudades)
export function etiqueta(g, x, y, texto, u = 1, { tam = 32, color = '#5f646b', peso = 600 } = {}) {
  if (u <= 0) return;
  g.save(); g.globalAlpha = clamp(u); g.font = `${peso} ${tam}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = 'rgba(255,255,255,0.92)'; g.strokeText(texto, x, y);
  g.fillStyle = color; g.fillText(texto, x, y); g.restore();
}

// una cifra grande en su pastilla: { texto: '46 millones', sub: 'de kilómetros', color }
export function cifra(g, x, y, { texto, sub = '', color = TINTA, fondo = '#ffffff', tam = 92 } = {}, u = 1) {
  if (u <= 0) return;
  g.save();
  const e = back(u, 1.8), a = clamp(u * 2.5);
  g.font = `800 ${tam}px InterTight`; const w1 = g.measureText(texto).width;
  g.font = '600 36px Inter'; const w2 = sub ? g.measureText(sub).width : 0;
  const W = Math.max(w1, w2) + 80, H = tam * 1.05 + (sub ? 64 : 34);
  const cx = clamp(x, 70 + W / 2, 1010 - W / 2);
  g.translate(cx, y); g.scale(0.7 + 0.3 * e, 0.7 + 0.3 * e); g.translate(-cx, -y);
  g.globalAlpha = a; sombra(g); g.fillStyle = fondo;
  redondo(g, cx - W / 2, y - H / 2, W, H, 36); g.fill(); sinSombra(g);
  g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = color; g.font = `800 ${tam}px InterTight`;
  g.fillText(texto, cx, y - H / 2 + tam * 0.98 + 10);
  if (sub) { g.fillStyle = GRIS; g.font = '600 36px Inter'; g.fillText(sub, cx, y + H / 2 - 30); }
  g.restore();
}

// la instrucción de giro del navegador: una flecha en un cuadrado del color, con su texto. lado: 'izquierda' | 'derecha'
export function giro(g, x, y, lado, { texto = '', color = ACENTO, tachado = 0 } = {}, u = 1) {
  if (u <= 0) return;
  g.save();
  const e = back(u, 2), a = clamp(u * 2.5);
  g.font = '700 44px Inter'; const wt = texto ? g.measureText(texto).width + 36 : 0;
  const W = 150 + wt, H = 150, x0 = clamp(x - W / 2, 70, 1010 - W);
  g.translate(x, y); g.scale(0.6 + 0.4 * e, 0.6 + 0.4 * e); g.translate(-x, -y);
  g.globalAlpha = a; sombra(g); g.fillStyle = '#ffffff'; redondo(g, x0, y - H / 2, W, H, 34); g.fill(); sinSombra(g);
  g.fillStyle = color; redondo(g, x0 + 18, y - H / 2 + 18, 114, 114, 26); g.fill();
  flecha(g, x0 + 75, y + 6, lado, '#ffffff');
  if (texto) { g.fillStyle = TINTA; g.textBaseline = 'middle'; g.fillText(texto, x0 + 150, y + 2); }
  if (tachado > 0) { // una raya roja que lo tacha (lo que no se hace)
    const k = easeOut(tachado);
    g.strokeStyle = '#ef3b33'; g.lineWidth = 14; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x0 + 20, y + H / 2 - 20); g.lineTo(x0 + 20 + (W - 40) * k, y + H / 2 - 20 - (H - 40) * k); g.stroke();
  }
  g.restore();
}
// la flecha de giro, centrada en (x, y)
export function flecha(g, x, y, lado, color = '#ffffff', s = 1) {
  const d = lado === 'izquierda' ? -1 : 1;
  g.save(); g.translate(x, y); g.scale(s * d, s);
  g.strokeStyle = color; g.lineWidth = 15; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(-14, 34); g.lineTo(-14, -2); g.quadraticCurveTo(-14, -18, 2, -18); g.lineTo(20, -18); g.stroke();
  g.fillStyle = color; g.beginPath(); g.moveTo(36, -18); g.lineTo(14, -38); g.lineTo(14, 2); g.closePath(); g.fill();
  g.restore();
}

// la barra del navegador: lo que queda (minutos, distancia), arriba del todo pero por debajo del subtítulo
export function barra(g, { titulo, linea = '', color = ACENTO, x = 540, y = 560, icono = null } = {}, u = 1) {
  tarjeta(g, x, y + 68, { titulo, linea, color, icono, pico: false }, u);
}

// un icono de reloj y uno de paquete, para las tarjetas
export const icReloj = (g, x, y, c) => {
  g.fillStyle = c; g.beginPath(); g.arc(x, y, 30, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y - 16); g.lineTo(x, y); g.lineTo(x + 12, y + 8); g.stroke();
};
export const icPaquete = (g, x, y, c) => {
  g.fillStyle = c; redondo(g, x - 30, y - 30, 60, 60, 14); g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 16, y - 8); g.lineTo(x, y - 16); g.lineTo(x + 16, y - 8); g.lineTo(x + 16, y + 12); g.lineTo(x, y + 20); g.lineTo(x - 16, y + 12); g.closePath(); g.moveTo(x - 16, y - 8); g.lineTo(x, y); g.lineTo(x + 16, y - 8); g.moveTo(x, y); g.lineTo(x, y + 20); g.stroke();
};
