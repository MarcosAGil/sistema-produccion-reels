// Lo que va pintado encima (el lienzo 2D de 1080 × 1920, desde update → dibuja(g, cam)): poco y fino, porque lo
// importante ya es 3D (palabras y cifras hinchadas). Tres piezas:
//   etiqueta   una pastilla blanca con su texto ciruela y un hilo de puntos hasta lo que nombra (ancla en el mundo)
//   rotulo     la firma tipográfica: VERSALES ESPACIADAS ciruela, una raya corta y una línea en minúscula debajo
//   globo      un bocadillo blando (lo que dice o piensa una persona), con su rabito hacia la cabeza
//   numero     un círculo de gominola con un número (el paso 1, 2, 3 de un proceso)
// u (0 a 1): cuánto ha entrado; todo entra subiendo, desenfocándose a nítido y con la cola larga.
import { CSS } from './materiales.js';
import { aPantalla } from './camara.js';
import { clamp, colaLarga } from './anim.js';

const redondo = (g, x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const entra = (g, u) => { const k = colaLarga(u); g.globalAlpha = clamp(u * 2.2); g.filter = k < 0.98 ? `blur(${((1 - k) * 7).toFixed(1)}px)` : 'none'; return (1 - k) * 18; };

// etiqueta: ancla [x, y, z] del mundo; x, y: dónde va la pastilla en la pantalla (su centro); texto; nota opcional
export function etiqueta(g, cam, { ancla, x, y, texto, nota = '', u = 1, tam = 46, color = CSS.ciruela, punto = CSS.chicle } = {}) {
  if (u <= 0) return;
  g.save();
  const [ax, ay] = aPantalla(cam, ancla), dy = entra(g, u);
  g.font = `900 ${tam}px Nunito`; const tw = g.measureText(texto).width;
  g.font = `700 ${tam * 0.62}px Nunito`; const nw = nota ? g.measureText(nota).width : 0;
  const w = Math.max(tw, nw) + tam * 1.3, h = nota ? tam * 2.25 : tam * 1.55, px = x - w / 2, py = y - h / 2 + dy;
  // el hilo de puntos, de la pastilla al ancla, que se dibuja con u
  const k = clamp(u * 1.6 - 0.3), bx = clamp(ax, px, px + w), by = ay < py ? py : ay > py + h ? py + h : y;
  g.strokeStyle = color; g.globalAlpha *= 0.7; g.lineWidth = 5; g.lineCap = 'round'; g.setLineDash([0.1, 13]);
  g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + (ax - bx) * k, by + (ay - by) * k); g.stroke(); g.setLineDash([]); g.globalAlpha = clamp(u * 2.2);
  if (k > 0.95) { g.fillStyle = punto; g.beginPath(); g.arc(ax, ay, 11, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ax - 3, ay - 3, 3.5, 0, Math.PI * 2); g.fill(); }
  // la pastilla
  g.shadowColor = 'rgba(90,40,100,0.22)'; g.shadowBlur = 30; g.shadowOffsetY = 10;
  g.fillStyle = 'rgba(255,250,253,0.94)'; redondo(g, px, py, w, h, h / 2); g.fill(); g.shadowColor = 'transparent';
  g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `900 ${tam}px Nunito`; g.fillText(texto, x, py + (nota ? tam * 0.82 : h / 2 + 2));
  if (nota) { g.font = `700 ${tam * 0.62}px Nunito`; g.fillStyle = 'rgba(74,46,78,0.72)'; g.fillText(nota, x, py + tam * 1.6); }
  g.restore();
}

// rótulo: la firma tipográfica del look (como el lema de un anuncio de estudio). arriba: en VERSALES espaciadas;
// abajo: una línea normal. x centrado. Cada palabra de arriba entra un poco después que la anterior.
export function rotulo(g, { arriba = '', abajo = '', x = 540, y = 300, u = 1, tam = 40, color = CSS.ciruela, fondo = true } = {}) {
  if (u <= 0) return;
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  const sep = 0.26;
  g.font = `600 ${tam}px Inter`; if ('letterSpacing' in g) g.letterSpacing = `${tam * sep}px`;
  const pal = arriba.toUpperCase().split(' '), anchos = pal.map((p) => g.measureText(p).width), hueco = tam * 0.7;
  const total = anchos.reduce((a, b) => a + b, 0) + hueco * (pal.length - 1);
  if (fondo) {   // un velo pastel muy suave detrás, para que se lea sobre cualquier cosa
    const r = g.createRadialGradient(x, y + tam, 10, x, y + tam, total * 0.75 + 80);
    r.addColorStop(0, 'rgba(250,240,248,0.75)'); r.addColorStop(0.65, 'rgba(250,240,248,0.45)'); r.addColorStop(1, 'rgba(250,240,248,0)');
    g.globalAlpha = clamp(u * 1.5); g.fillStyle = r; g.fillRect(x - total, y - tam * 2, total * 2, tam * 6);
  }
  let cx = x - total / 2;
  pal.forEach((p, i) => {
    const ui = clamp(u * 1.4 - i * 0.08), dy = entra(g, ui);
    g.fillStyle = color; g.fillText(p, cx + anchos[i] / 2 + tam * sep / 2, y + dy); cx += anchos[i] + hueco;
  });
  g.filter = 'none'; if ('letterSpacing' in g) g.letterSpacing = '0px';
  const kr = colaLarga(clamp(u * 1.3 - 0.2));
  g.globalAlpha = 0.55 * clamp(kr * 1.5); g.fillStyle = color; g.fillRect(x - 32 * kr, y + tam * 0.95, 64 * kr, 3);
  if (abajo) { const ua = clamp(u * 1.3 - 0.3), dy = entra(g, ua); g.font = `800 ${tam * 1.05}px Nunito`; g.fillStyle = color; g.fillText(abajo, x, y + tam * 1.95 + dy); }
  g.restore();
}

// globo: un bocadillo blanco blando con su rabito hacia 'hacia' (punto del mundo: la cabeza de quien habla)
export function globo(g, cam, { hacia, x, y, texto, u = 1, tam = 48, ancho = 520, color = CSS.ciruela, piensa = false } = {}) {
  if (u <= 0) return;
  g.save(); const k = colaLarga(u), s = 0.6 + 0.4 * k; g.globalAlpha = clamp(u * 2.5);
  g.font = `900 ${tam}px Nunito`;
  const lineas = partir(g, texto, ancho - tam), h = lineas.length * tam * 1.2 + tam * 1.1, w = Math.min(ancho, Math.max(...lineas.map((l) => g.measureText(l).width)) + tam * 1.4);
  const [hx, hy] = aPantalla(cam, hacia);
  g.translate(x, y); g.scale(s, s); g.translate(-x, -y);
  g.shadowColor = 'rgba(90,40,100,0.22)'; g.shadowBlur = 34; g.shadowOffsetY = 12; g.fillStyle = '#fffafd';
  redondo(g, x - w / 2, y - h / 2, w, h, Math.min(h / 2, 56)); g.fill();
  const dx = hx - x, dyy = hy - y, L = Math.hypot(dx, dyy) || 1, ex = x + (dx / L) * (h / 2 + 10), ey = y + (dyy / L) * (h / 2 + 10);
  if (piensa) { for (let i = 1; i <= 2; i++) { g.beginPath(); g.arc(ex + (dx / L) * i * 34, ey + (dyy / L) * i * 34, 18 - i * 5, 0, Math.PI * 2); g.fill(); } }
  else { g.beginPath(); g.moveTo(x + (dyy / L) * 34, y - (dx / L) * 34); g.quadraticCurveTo(ex, ey, ex + (dx / L) * 46, ey + (dyy / L) * 46); g.lineTo(x - (dyy / L) * 34, y + (dx / L) * 34); g.fill(); }
  g.shadowColor = 'transparent'; g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
  lineas.forEach((l, i) => g.fillText(l, x, y - ((lineas.length - 1) * tam * 1.2) / 2 + i * tam * 1.2 + 2));
  g.restore();
}

// número: un círculo de gominola con su número, junto a lo que numera (en px de pantalla, o ancla del mundo con cam)
export function numero(g, cam, { ancla = null, x = 0, y = 0, n = 1, u = 1, r = 42, color = CSS.chicle } = {}) {
  if (u <= 0) return;
  if (ancla) [x, y] = aPantalla(cam, ancla);
  g.save(); const k = colaLarga(u), rr = r * (0.5 + 0.5 * k) * (1 + Math.sin(Math.min(u, 1) * Math.PI) * 0.12);
  g.globalAlpha = clamp(u * 2.5);
  const gr = g.createRadialGradient(x - rr * 0.35, y - rr * 0.4, rr * 0.1, x, y, rr);
  gr.addColorStop(0, '#ff9fcb'); gr.addColorStop(0.55, color); gr.addColorStop(1, '#d93e86');
  g.shadowColor = 'rgba(200,40,110,0.35)'; g.shadowBlur = 20; g.shadowOffsetY = 8; g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, Math.PI * 2); g.fill();
  g.shadowColor = 'transparent'; g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(x - rr * 0.3, y - rr * 0.45, rr * 0.32, rr * 0.16, -0.5, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#fff'; g.font = `900 ${rr * 1.15}px Nunito`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), x, y + rr * 0.08);
  g.restore();
}

function partir(g, s, w) {
  const out = []; let l = '';
  for (const p of s.split(' ')) { const t = l ? l + ' ' + p : p; if (g.measureText(t).width > w && l) { out.push(l); l = p; } else l = t; }
  if (l) out.push(l); return out;
}
