// fondo.js: lo que hay detrás de los tubos. Una pared o una calle de noche APENAS insinuada: casi negra, y solo se
// ve donde la alcanza la luz de los tubos (eso lo pone luz.js: aquí se pinta sin luz). Todo se dibuja dentro de la
// cámara (con conCamara), así que se mueve con ella.
//
//   pared(g, { tipo, tono })     ladrillo | azulejo | revoque | persiana | liso. Llena todo lo que se ve.
//   tablero(g, x, y, an, al, { color })   el tablero pintado donde va montado un letrero (azul marino, burdeos...)
//   ventana(g, x, y, an, al, { luz })      bajante(g, x, y0, y1)      cable(g, x0, y0, x1, y1, cae)
//   suelo(g, y, { charcos, moja })   el suelo mojado desde la altura y (del mundo): asfalto, charcos y el reflejo
//   lluvia(k)                        lluvia fina en este fotograma (0: nada; 0,5: la de la casa; 1: chaparrón)
//   calle(g, t, o)                   todo junto: pared + bajante, ventana y cable + suelo + lluvia
import { LOOK, azar, mezcla, rgba, hondo } from './base.js';
import { cogeLuz, cuadro, foco } from './luz.js';

const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const TEX = {};
const vari = (hex, r, k = 0.25) => mezcla(hex, r() > 0.5 ? '#000000' : '#3a302a', r() * k);

function textura(tipo, tono) {
  const clave = tipo + tono;
  if (TEX[clave]) return TEX[clave];
  const c = lienzo(512, 512), g = c.getContext('2d'), r = azar(tipo.length * 131 + 7);
  const ruido = (n, a) => { for (let i = 0; i < n; i++) { const v = r(); g.fillStyle = `rgba(${v > 0.5 ? '255,255,255' : '0,0,0'},${a * r()})`; g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 3); } };
  const manchas = (n, a) => { for (let i = 0; i < n; i++) { const x = r() * 512, y = r() * 512, rr = 30 + r() * 110, d = g.createRadialGradient(x, y, 0, x, y, rr); d.addColorStop(0, `rgba(0,0,0,${a * r()})`); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); } };
  if (tipo === 'ladrillo') {
    g.fillStyle = mezcla(tono, '#000000', 0.55); g.fillRect(0, 0, 512, 512);               // la junta
    for (let f = 0; f < 512 / 32; f++) for (let k = -1; k < 512 / 128 + 1; k++) {
      const x = k * 128 + (f % 2 ? 64 : 0), y = f * 32;
      g.fillStyle = vari(tono, r, 0.35); g.fillRect(x + 3, y + 3, 122, 26);
      g.fillStyle = 'rgba(255,255,255,0.035)'; g.fillRect(x + 3, y + 3, 122, 3);              // el canto de arriba coge luz
      g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x + 3, y + 26, 122, 3);
    }
    ruido(5000, 0.18); manchas(14, 0.35);
  } else if (tipo === 'azulejo') {
    g.fillStyle = mezcla(tono, '#000000', 0.6); g.fillRect(0, 0, 512, 512);
    for (let f = 0; f < 8; f++) for (let k = 0; k < 8; k++) {
      const x = k * 64, y = f * 64; g.fillStyle = vari(tono, r, 0.3); g.fillRect(x + 2, y + 2, 60, 60);
      const d = g.createLinearGradient(x, y, x + 60, y + 60); d.addColorStop(0, 'rgba(255,255,255,0.06)'); d.addColorStop(0.5, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(x + 2, y + 2, 60, 60);
    }
    ruido(2500, 0.12); manchas(8, 0.3);
  } else if (tipo === 'persiana') {
    g.fillStyle = tono; g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 32) {
      const d = g.createLinearGradient(0, y, 0, y + 32);
      d.addColorStop(0, 'rgba(255,255,255,0.06)'); d.addColorStop(0.45, 'rgba(255,255,255,0.02)'); d.addColorStop(0.9, 'rgba(0,0,0,0.35)'); d.addColorStop(1, 'rgba(0,0,0,0.6)');
      g.fillStyle = d; g.fillRect(0, y, 512, 32);
    }
    ruido(3000, 0.12); manchas(10, 0.3);
  } else if (tipo === 'revoque') {
    g.fillStyle = tono; g.fillRect(0, 0, 512, 512);
    manchas(26, 0.5);
    for (let i = 0; i < 18; i++) { const x = r() * 512, y = r() * 512, rr = 40 + r() * 90, d = g.createRadialGradient(x, y, 0, x, y, rr); d.addColorStop(0, 'rgba(255,255,255,0.04)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
    g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 1;
    for (let i = 0; i < 5; i++) { let x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 8; j++) { x += (r() - 0.5) * 30; y += 8 + r() * 14; g.lineTo(x, y); } g.stroke(); }
    ruido(7000, 0.16);
  } else {
    g.fillStyle = tono; g.fillRect(0, 0, 512, 512); ruido(4000, 0.1); manchas(10, 0.4);
  }
  return (TEX[clave] = c);
}

const TONOS = { ladrillo: '#22170f', azulejo: '#121b24', persiana: '#16191e', revoque: '#19171a', liso: '#0e0f12' };

/** La pared: llena todo lo que se ve con su textura (en el mundo: se mueve con la cámara). */
export function pared(g, o = {}) {
  const tipo = o.tipo || 'ladrillo', tono = o.tono || TONOS[tipo] || LOOK.pared;
  g.save();
  g.fillStyle = g.createPattern(textura(tipo, tono), 'repeat');
  g.fillRect(-3000, -3000, 7080, 7920);
  // de noche: oscura arriba (no llega la luz) y un poco menos abajo
  const d = g.createLinearGradient(0, -400, 0, 2200);
  d.addColorStop(0, 'rgba(0,0,0,0.7)'); d.addColorStop(0.5, 'rgba(0,0,0,0.35)'); d.addColorStop(1, 'rgba(0,0,0,0.5)');
  g.fillStyle = d; g.fillRect(-3000, -3000, 7080, 7920);
  g.restore();
  cogeLuz(g);
}

/** El tablero del letrero: pintado del color hondo de su tubo, con su canto, su sombra en la pared y cuatro tornillos. */
export function tablero(g, x, y, an, al, o = {}) {
  const base = o.fondo || hondo(o.color || LOOK.acento, 0.86), r = o.radio ?? 8;
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.75)'; g.shadowBlur = 40; g.shadowOffsetX = 10; g.shadowOffsetY = 22;
  g.fillStyle = base; g.beginPath(); g.roundRect(x, y, an, al, r); g.fill();
  g.shadowColor = 'rgba(0,0,0,0)';
  const d = g.createLinearGradient(0, y, 0, y + al);
  d.addColorStop(0, 'rgba(255,255,255,0.05)'); d.addColorStop(0.4, 'rgba(255,255,255,0)'); d.addColorStop(1, 'rgba(0,0,0,0.3)');
  g.fillStyle = d; g.beginPath(); g.roundRect(x, y, an, al, r); g.fill();
  // pintura gastada
  const rr = azar(Math.round(x * 7 + y * 3));
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(0,0,0,${0.12 * rr()})`; g.beginPath(); g.ellipse(x + rr() * an, y + rr() * al, 6 + rr() * 30, 3 + rr() * 12, rr() * 3, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = 'rgba(255,255,255,0.08)'; g.lineWidth = 3; g.beginPath(); g.roundRect(x + 2, y + 2, an - 4, al - 4, r); g.stroke();
  g.strokeStyle = 'rgba(0,0,0,0.6)'; g.lineWidth = 3; g.beginPath(); g.roundRect(x, y, an, al, r); g.stroke();
  if (o.tornillos !== false) for (const [tx, ty] of [[x + 18, y + 18], [x + an - 18, y + 18], [x + 18, y + al - 18], [x + an - 18, y + al - 18]]) {
    g.fillStyle = 'rgba(0,0,0,0.6)'; g.beginPath(); g.arc(tx + 1, ty + 2, 5, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(170,175,185,0.35)'; g.beginPath(); g.arc(tx, ty, 4, 0, Math.PI * 2); g.fill();
  }
  g.restore();
  cogeLuz(g);
}

/** Una ventana oscura (o con una luz tenue dentro): marco, cristal y un reflejo. */
export function ventana(g, x, y, an, al, o = {}) {
  g.save();
  g.fillStyle = '#050607'; g.fillRect(x - 10, y - 10, an + 20, al + 20);
  const d = g.createLinearGradient(x, y, x, y + al);
  const dentro = o.luz ? mezcla('#0b0a09', o.luz, 0.18) : '#0a0c10';
  d.addColorStop(0, dentro); d.addColorStop(1, '#030405');
  g.fillStyle = d; g.fillRect(x, y, an, al);
  g.fillStyle = '#060708'; g.fillRect(x + an / 2 - 4, y, 8, al); g.fillRect(x, y + al * 0.45 - 4, an, 8);
  g.fillStyle = 'rgba(255,255,255,0.025)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + an * 0.4, y); g.lineTo(x, y + al * 0.5); g.fill();
  g.restore();
  if (o.luz) foco(g, x + an / 2, y + al * 0.6, Math.max(an, al) * 0.6, o.luz, 0.12);
}
/** Una bajante: el tubo de desagüe de la fachada, oscuro, con su brillo. */
export function bajante(g, x, y0, y1, an = 26) {
  g.save();
  const d = g.createLinearGradient(x - an / 2, 0, x + an / 2, 0);
  d.addColorStop(0, '#060708'); d.addColorStop(0.35, '#22252b'); d.addColorStop(0.5, '#2c3038'); d.addColorStop(1, '#050506');
  g.fillStyle = d; g.fillRect(x - an / 2, y0, an, y1 - y0);
  g.fillStyle = '#0a0b0d'; for (let y = y0 + 120; y < y1; y += 260) g.fillRect(x - an / 2 - 5, y, an + 10, 14);
  g.restore();
}
/** Un cable que cuelga de (x0, y0) a (x1, y1); cae: cuánto baja en el medio. */
export function cable(g, x0, y0, x1, y1, cae = 60) {
  g.save(); g.strokeStyle = '#050505'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + cae * 2, x1, y1); g.stroke();
  g.restore();
}

/** El suelo mojado desde la altura y del mundo hacia abajo (lo pinta luz.js al final, con el reflejo de lo de arriba).
 *  o: { charcos (4), moja (0 a 1: cuánto refleja), semilla }. Va por debajo de la zona útil (y 1440 o más abajo):
 *  así la parte que tapa Instagram enseña el reflejo, no nada importante. */
export function suelo(g, y = 1470, o = {}) {
  const m = g.getTransform();
  cuadro.suelo = { y: m.d * y + m.f, dx: m.e, charcos: o.charcos ?? 4, moja: o.moja ?? 1, semilla: o.semilla ?? 5 };
}
/** La lluvia de este fotograma (0 a 1). */
export const lluvia = (k = 0.5) => { cuadro.lluvia = k; };

/** La calle de noche, apenas insinuada: pared, una bajante, una ventana, un cable, suelo mojado y lluvia.
 *  o: { tipo ('ladrillo'), suelo (y del mundo: 1470; null sin suelo), lluvia (0,5), bajante (x o null), ventana
 *  ([x, y, an, al] o null), luzVentana (color o null), cable (true) } */
export function calle(g, t, o = {}) {
  pared(g, { tipo: o.tipo, tono: o.tono });
  if (o.bajante !== null) bajante(g, o.bajante ?? 70, -600, (o.suelo ?? 1470) + 10);
  if (o.ventana) ventana(g, ...o.ventana, { luz: o.luzVentana });
  if (o.cable !== false) cable(g, -200, 200, 1300, 150, 70);
  cogeLuz(g);
  if (o.suelo !== null) suelo(g, o.suelo ?? 1470, { charcos: o.charcos, moja: o.moja, semilla: o.semilla });
  lluvia(o.lluvia ?? 0.5);
}
export { rgba };
