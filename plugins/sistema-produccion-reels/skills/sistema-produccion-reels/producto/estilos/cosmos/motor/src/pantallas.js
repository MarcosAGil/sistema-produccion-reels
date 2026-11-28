// pantallas.js: pantallas e interfaz en el look cosmos. Un aparato es un cuerpo violeta oscuro redondeado y su pantalla
// EMITE: brilla, echa un halo azul alrededor y lo de dentro son tarjetas planas de colores vivos (nada de capturas).
//   movil(g, x, y, al, o)         un teléfono de pie (x, y: el centro); o.contenido(g, caja) dibuja dentro
//   monitor(g, x, y, an, o)       una pantalla de mesa con su pie (x, y: el centro de la pantalla)
//   ventana(g, x, y, an, al, o)   una ventana de aplicación (tarjeta con barra y tres puntos), flotando
//   escribe(g, str, x, y, letras, o)   texto que se escribe, con cursor
//   barra(g, x, y, an, p, o)      una barra de progreso con brillo
//   boton(g, texto, x, y, o)      un botón de píldora que se pulsa
//   icono(g, nombre, x, y, s, o)  check, cruz, corazon, rayo, estrella, reloj, lupa, mas, campana, candado, casa, usuario
import { LOOK, P, rgba, tono, mezcla, limita, salta } from './base.js';
import { cuerpo, halo, dentro } from './luz.js';

const CARCASA = '#2a2366', PANTALLA = '#141046';

/** El brillo de una pantalla encendida: el fondo de la pantalla con un degradado y su halo. */
function enciende(g, camino, x, y, w, h, color, luz) {
  halo(g, x + w / 2, y + h / 2, Math.max(w, h) * 0.9, color, 0.45 * luz);
  const l = g.createLinearGradient(x, y, x + w, y + h);
  l.addColorStop(0, mezcla(PANTALLA, color, 0.35 * luz)); l.addColorStop(1, mezcla(PANTALLA, LOOK.violeta, 0.25 * luz));
  g.fillStyle = l; g.fill(camino);
}

export function movil(g, x, y, al, o = {}) {
  const an = al * 0.5, x0 = x - an / 2, y0 = y - al / 2, luz = o.luz ?? 1, color = o.color || LOOK.azul;
  const carcasa = P.rect(x0, y0, an, al, an * 0.16);
  cuerpo(g, carcasa, o.carcasa || CARCASA, { tam: al, noche: 0.5, luz: 0.05, canto: 0.8, caja: [x0, y0, an, al], halo: 0.3 * luz, haloColor: color });
  const m = an * 0.06, pan = [x0 + m, y0 + m, an - 2 * m, al - 2 * m], pc = P.rect(...pan, an * 0.12);
  enciende(g, pc, ...pan, color, luz);
  if (o.contenido) dentro(g, pc, (g) => o.contenido(g, pan));
  g.fillStyle = o.carcasa || CARCASA; g.fill(P.rect(x - an * 0.14, y0 + m + an * 0.03, an * 0.28, an * 0.07, an * 0.035));
  dentro(g, pc, (g) => { g.fillStyle = 'rgba(255,255,255,0.06)'; g.fill(P.poligono([[pan[0], pan[1]], [pan[0] + pan[2] * 0.6, pan[1]], [pan[0], pan[1] + pan[3] * 0.4]])); });
  return pan;
}

export function monitor(g, x, y, an, o = {}) {
  const al = an * 0.62, x0 = x - an / 2, y0 = y - al / 2, luz = o.luz ?? 1, color = o.color || LOOK.azul;
  cuerpo(g, P.blando([[x - an * 0.08, y0 + al], [x + an * 0.08, y0 + al], [x + an * 0.11, y0 + al + an * 0.2], [x - an * 0.11, y0 + al + an * 0.2]], 8), tono(CARCASA, 0.1), { tam: an * 0.2, brillo: 0 });
  cuerpo(g, P.rect(x - an * 0.24, y0 + al + an * 0.19, an * 0.48, an * 0.05, an * 0.025), tono(CARCASA, 0.15), { tam: an * 0.3, brillo: 0 });
  cuerpo(g, P.rect(x0, y0, an, al, an * 0.05), CARCASA, { tam: an, noche: 0.4, luz: 0.04, canto: 0.8, halo: 0.25 * luz, haloColor: color, caja: [x0, y0, an, al] });
  const m = an * 0.035, pan = [x0 + m, y0 + m, an - 2 * m, al - 2 * m], pc = P.rect(...pan, an * 0.03);
  enciende(g, pc, ...pan, color, luz);
  if (o.contenido) dentro(g, pc, (g) => o.contenido(g, pan));
  return pan;
}

/** Una ventana de aplicación: tarjeta violeta con un canto de luz, barra de título con tres puntos (rosa, amarillo,
 *  verde) y título. o: { titulo, color (el de la barra), contenido: (g, [x, y, an, al]) => {}, halo (0,35) } */
export function ventana(g, x, y, an, al, o = {}) {
  const r = Math.min(34, an * 0.06), barra = Math.min(84, al * 0.16), color = o.color || '#3a2f8f';
  const caja = P.rect(x, y, an, al, r);
  cuerpo(g, caja, '#2b2475', { tam: Math.max(an, al), noche: 0.2, luz: 0.03, canto: 0.9, brillo: 0, halo: o.halo ?? 0.35, haloColor: LOOK.violeta });
  dentro(g, caja, (g) => {
    g.fillStyle = color; g.fillRect(x, y, an, barra);
    [LOOK.rosa, LOOK.amarillo, LOOK.verde].forEach((c, i) => { g.fillStyle = c; g.fill(P.circulo(x + barra * 0.5 + i * barra * 0.42, y + barra / 2, barra * 0.13)); });
    if (o.titulo) { g.font = `700 ${barra * 0.42}px "${LOOK.letra}", sans-serif`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = rgba('#ffffff', 0.9); g.fillText(o.titulo, x + barra * 1.8, y + barra / 2 + 2); }
    if (o.contenido) o.contenido(g, [x, y + barra, an, al - barra]);
  });
}

/** Texto que se escribe letra a letra (letras de 0 a 1), con su cursor que parpadea. o: { tam (48), color, peso (400), alinea } */
export function escribe(g, str, x, y, letras, t = 0, o = {}) {
  const { tam = 48, color = '#ffffff', peso = 400 } = o;
  const s = str.slice(0, Math.ceil(str.length * limita(letras)));
  g.save(); g.font = `${peso} ${tam}px "${LOOK.letra}", sans-serif`; g.textAlign = o.alinea || 'left'; g.textBaseline = 'middle';
  g.fillStyle = color; g.fillText(s, x, y);
  const w = g.measureText(s).width, cx = o.alinea === 'center' ? x + w / 2 : x + w;
  if (letras < 1 || Math.sin(t * 9) > 0) { g.fillStyle = LOOK.verde; g.fillRect(cx + 6, y - tam * 0.5, tam * 0.1, tam); }
  g.restore();
}

/** Una barra de progreso redonda: carril oscuro y relleno vivo con brillo. p de 0 a 1. o: { alto (34), color } */
export function barra(g, x, y, an, p, o = {}) {
  const al = o.alto || 34, color = o.color || LOOK.verde;
  g.fillStyle = rgba(LOOK.noche, 0.9); g.fill(P.rect(x, y - al / 2, an, al, al / 2));
  if (p > 0.001) {
    g.save(); g.shadowColor = rgba(color, 0.8); g.shadowBlur = al * 0.8;
    g.fillStyle = color; g.fill(P.rect(x, y - al / 2, Math.max(al, an * limita(p)), al, al / 2)); g.restore();
    g.fillStyle = 'rgba(255,255,255,0.25)'; g.fill(P.rect(x + al * 0.3, y - al * 0.32, Math.max(0, an * limita(p) - al * 0.6), al * 0.18, al * 0.09));
  }
}

/** Un botón de píldora que se pulsa en t0 (se hunde y vuelve). o: { tam (46), color, t, t0 } */
export function boton(g, texto, x, y, o = {}) {
  const tam = o.tam || 46, color = o.color || LOOK.rosa;
  g.save(); g.font = `700 ${tam}px "${LOOK.letra}", sans-serif`;
  const w = g.measureText(texto).width + tam * 1.6, h = tam * 1.8;
  const hund = o.t0 != null && o.t != null && o.t >= o.t0 && o.t < o.t0 + 0.3 ? Math.sin(((o.t - o.t0) / 0.3) * Math.PI) : 0;
  g.translate(x, y); g.scale(1 - 0.08 * hund, 1 - 0.08 * hund);
  g.fillStyle = tono(color, -0.4); g.fill(P.rect(-w / 2, -h / 2 + 8, w, h, h / 2));
  g.shadowColor = rgba(color, 0.7); g.shadowBlur = 30 + 30 * hund;
  g.fillStyle = color; g.fill(P.rect(-w / 2, -h / 2 + 6 * hund, w, h, h / 2));
  g.shadowBlur = 0; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff'; g.fillText(texto, 0, 6 * hund + tam * 0.05);
  g.restore();
}

/** Un icono plano dibujado con formas: en blanco por defecto, sobre lo que haya. s: el tamaño (el lado). o: { color, fondo:
 *  color de un círculo detrás (con brillo), p (0 a 1: salta) } */
export function icono(g, nombre, x, y, s, o = {}) {
  const c = o.color || '#ffffff', p = o.p ?? 1;
  if (p <= 0) return;
  g.save(); g.translate(x, y); g.scale(p, p);
  if (o.fondo) { g.shadowColor = rgba(o.fondo, 0.7); g.shadowBlur = s * 0.4; g.fillStyle = o.fondo; g.fill(P.circulo(0, 0, s * 0.62)); g.shadowBlur = 0; }
  const k = s / 100;
  g.strokeStyle = c; g.fillStyle = c; g.lineWidth = 11 * k; g.lineCap = 'round'; g.lineJoin = 'round';
  const raya = (pts) => { g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a * k, b * k) : g.moveTo(a * k, b * k))); g.stroke(); };
  switch (nombre) {
    case 'check': raya([[-24, 2], [-6, 20], [26, -18]]); break;
    case 'cruz': raya([[-20, -20], [20, 20]]); raya([[20, -20], [-20, 20]]); break;
    case 'mas': raya([[0, -24], [0, 24]]); raya([[-24, 0], [24, 0]]); break;
    case 'corazon': { const h = new Path2D(); h.moveTo(0, 30 * k); h.bezierCurveTo(-48 * k, -2 * k, -26 * k, -42 * k, 0, -16 * k); h.bezierCurveTo(26 * k, -42 * k, 48 * k, -2 * k, 0, 30 * k); g.fill(h); break; }
    case 'rayo': g.fill(P.poligono([[8 * k, -36 * k], [-22 * k, 6 * k], [-2 * k, 6 * k], [-8 * k, 36 * k], [22 * k, -6 * k], [2 * k, -6 * k]])); break;
    case 'estrella': { const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = (i % 2 ? 15 : 34) * k; pts.push([Math.cos(a) * r, Math.sin(a) * r]); } g.fill(P.blando(pts, 3 * k)); break; }
    case 'reloj': g.stroke(P.circulo(0, 0, 30 * k)); raya([[0, -16], [0, 0], [12, 8]]); break;
    case 'lupa': g.stroke(P.circulo(-6 * k, -6 * k, 20 * k)); raya([[9, 9], [28, 28]]); break;
    case 'campana': g.fill(P.blando([[-24 * k, 18 * k], [-18 * k, -12 * k], [0, -28 * k], [18 * k, -12 * k], [24 * k, 18 * k]], 12 * k)); g.fill(P.circulo(0, 26 * k, 7 * k)); break;
    case 'candado': g.fill(P.rect(-24 * k, -4 * k, 48 * k, 38 * k, 8 * k)); g.stroke(P.arco(0, -6 * k, 15 * k, Math.PI, 0)); raya([[-15, -6], [-15, -4]]); raya([[15, -6], [15, -4]]); break;
    case 'casa': g.fill(P.blando([[-28 * k, -2 * k], [0, -30 * k], [28 * k, -2 * k], [22 * k, -2 * k], [22 * k, 28 * k], [-22 * k, 28 * k], [-22 * k, -2 * k]], 5 * k)); break;
    case 'usuario': g.fill(P.circulo(0, -14 * k, 14 * k)); g.fill(P.blando([[-26 * k, 30 * k], [-20 * k, 6 * k], [20 * k, 6 * k], [26 * k, 30 * k]], 10 * k)); break;
    default: g.fill(P.circulo(0, 0, 20 * k));
  }
  g.restore();
}
export const ICONOS = ['check', 'cruz', 'mas', 'corazon', 'rayo', 'estrella', 'reloj', 'lupa', 'campana', 'candado', 'casa', 'usuario'];
