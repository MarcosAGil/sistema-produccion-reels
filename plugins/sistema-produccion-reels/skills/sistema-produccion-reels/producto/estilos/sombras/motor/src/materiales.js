// materiales.js: de qué está hecho todo. Una silueta es piel o cartón casi negro pegado a la tela; un calado es un
// agujero por donde pasa la luz (lo más claro del fotograma); un tinte es un trozo de piel teñida que brilla como una
// vidriera; un remache es la articulación; una varilla, el palo que la sostiene. Y una capa es una profundidad: pegada
// a la tela (nítida y negra) o lejos (más clara y borrosa).
//
// La regla de oro: todo lo que se cala se dibuja DENTRO de una capa (capa() o, sin pensarlo, cualquier pieza del kit,
// que se mete sola en una si hace falta). Un agujero hecho fuera de una capa agujerearía la pantalla entera.
import { LOOK, ANCHO, ALTO, P, azar, mezcla, rgba, limita, lerp, TAU } from './base.js';
import { cam, conCamara, paralaje } from './camara.js';

// las capas se dibujan aparte, en lienzos que se reutilizan (se limpian cada vez: nada pasa de un fotograma a otro)
const lienzos = [];
let nivel = 0;
function lienzoCapa() {
  if (!lienzos[nivel]) { const c = document.createElement('canvas'); c.width = ANCHO; c.height = ALTO; lienzos[nivel] = c.getContext('2d'); }
  const k = lienzos[nivel];
  k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-over'; k.globalAlpha = 1; k.filter = 'none';
  k.shadowBlur = 0; k.shadowColor = 'rgba(0,0,0,0)'; k.setLineDash([]);
  k.clearRect(0, 0, ANCHO, ALTO);
  k.__capa = true; k.__tintes = [];
  return k;
}
/** El color de una silueta a la profundidad prof (0: tinta; 1: casi el ámbar de la tela). */
export const colorProf = (prof) => mezcla(LOOK.tinta, LOOK.lejos, limita(prof) * 0.82);

/** Una capa de profundidad. fn(k) dibuja en ella con la cámara puesta (las piezas del kit, siluetas, calados).
 *  o: { prof (0 pegada a la tela, nítida y casi negra; 0,4 media; 1 lejos, clara y borrosa), cam (la cámara del
 *  plano; la capa se mueve menos cuanto más lejos), despega (0 a 1: la capa se va hacia la lámpara: crece, se
 *  emborrona, se aclara y se apaga; con pega() o despega() de tiempo.js), centro ([x, y] de la tela desde donde crece),
 *  color (pinta toda la capa de un color), alfa, desenfoque (px, en vez del de prof) } */
export function capa(g, o, fn) {
  const prof = o.prof ?? 0, d = limita(o.despega ?? 0), c = paralaje(o.cam || cam(), prof);
  const k = lienzoCapa(); nivel++;
  try {
    if (o.matriz) {
      k.setTransform(o.matriz);
      if (d > 0 && o.centro) { const [x, y] = o.centro, s = 1 + 0.5 * d; k.translate(x, y); k.scale(s, s); k.translate(-x, -y); }
      fn(k);
    }
    else conCamara(k, c, (k) => {
      if (d > 0) { const [x, y] = o.centro || [c.x, c.y], s = 1 + 0.5 * d; k.translate(x, y); k.scale(s, s); k.translate(-x, -y); }
      fn(k);
    });
  } finally { nivel--; }
  const col = o.color || (prof > 0.02 || d > 0.02 ? mezcla(colorProf(prof), LOOK.lejos, d * 0.6) : null);
  if (col) { k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = col; k.fillRect(0, 0, ANCHO, ALTO); }
  const blur = (o.desenfoque ?? prof * LOOK.desenfoque) + d * 18;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over';
  g.globalAlpha = (o.alfa ?? 1) * (1 - 0.95 * Math.pow(d, 1.6));
  if (blur > 0.4) g.filter = `blur(${blur.toFixed(1)}px)`;
  g.drawImage(k.canvas, 0, 0);
  g.filter = 'none';
  // el brillo de los tintes: la luz que pasa por la piel teñida se derrama un poco alrededor
  if (!col) for (const tn of k.__tintes) {
    g.setTransform(tn.m); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (o.alfa ?? 1) * tn.brillo;
    g.shadowColor = rgba(tn.color, 0.9); g.shadowBlur = 38; g.fillStyle = rgba(tn.color, 0.22); g.fill(tn.camino);
    g.shadowBlur = 0;
  }
  g.restore();
}
/** Mete fn en una capa si g no lo es ya (para que una pieza se pueda llamar en cualquier sitio). */
export function enCapa(g, fn) {
  if (g.__capa) return fn(g);
  let r; capa(g, { matriz: g.getTransform() }, (k) => { r = fn(k); }); return r;
}

/** Una silueta: el camino relleno de tinta (piel opaca). */
export function silueta(g, camino, o = {}) { g.save(); g.fillStyle = o.color || LOOK.tinta; g.fill(camino, o.regla || 'nonzero'); g.restore(); }
/** Un agujero: por ahí pasa la luz de la tela. */
export function agujero(g, camino) { g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fill(camino); g.restore(); }
/** Un corte fino a lo largo de un camino (separa dos piezas que se solapan; dibuja una línea de luz): grosor en px. */
export function corte(g, camino, grosor = 3) {
  g.save(); g.globalCompositeOperation = 'destination-out'; g.strokeStyle = '#000'; g.lineJoin = 'round'; g.lineCap = 'round';
  g.lineWidth = grosor / escala(g); g.stroke(camino); g.restore();
}
/** La escala de la transformación (para grosores que no cambian con el zoom). */
export const escala = (g) => { const m = g.getTransform(); return Math.hypot(m.a, m.b) || 1; };

/** Piel teñida: un trozo de color que brilla con la luz de detrás (más claro en el centro), con su filo oscuro.
 *  o: { brillo (0 a 1: cuánto se derrama la luz alrededor; 0,8 por defecto), filo (px del borde oscuro), caja
 *  ([x, y, w, h], para centrar el degradado) } */
export function tinte(g, camino, color = LOOK.acento, o = {}) {
  agujero(g, camino);
  const [x, y, w, h] = o.caja || [0, 0, 0, 0];
  g.save();
  if (o.caja) {
    const d = g.createRadialGradient(x + w / 2, y + h * 0.45, 0, x + w / 2, y + h / 2, Math.max(w, h) * 0.7);
    d.addColorStop(0, mezcla(color, LOOK.claro, 0.38)); d.addColorStop(0.6, color); d.addColorStop(1, mezcla(color, LOOK.tinta, 0.35));
    g.fillStyle = d;
  } else g.fillStyle = color;
  g.globalAlpha *= 0.94; g.fill(camino); g.globalAlpha = 1;
  const filo = o.filo ?? LOOK.linea * 0.55;
  if (filo > 0) { g.strokeStyle = LOOK.tinta; g.lineWidth = filo / escala(g); g.lineJoin = 'round'; g.stroke(camino); }
  g.restore();
  if (g.__tintes) g.__tintes.push({ camino, m: g.getTransform(), color, brillo: o.brillo ?? 0.8 });
}

/** Un remache (la articulación): un anillo de luz con el nudo oscuro en medio. r en px del dibujo. */
export function remache(g, x, y, r = 8) {
  g.save(); g.globalCompositeOperation = 'destination-out'; g.strokeStyle = '#000'; g.lineWidth = r * 0.5;
  g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.restore();
}
/** Una varilla: el palo fino que sostiene la pieza, desde (x, y) hasta fuera de la tela (por abajo). o: { dx (cuánto
 *  se inclina al bajar), largo (px; 1500 por defecto: sale por abajo), alfa } */
export function varilla(g, x, y, o = {}) {
  const largo = o.largo ?? 1500, dx = o.dx ?? 60;
  g.save(); g.strokeStyle = LOOK.tinta; g.globalAlpha *= o.alfa ?? 0.8; g.lineCap = 'round';
  g.lineWidth = LOOK.varilla / escala(g);
  g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx, y + largo); g.stroke();
  g.globalAlpha = 1; g.fillStyle = LOOK.tinta; g.beginPath(); g.arc(x, y, 7 / escala(g), 0, TAU); g.fill();
  g.restore();
}

// ============ calados: los dibujos de agujeros que convierten una silueta plana en encaje ============
// patrones: 'rombos' (celosía), 'medialunas' (escamas, tejas), 'monedas' (agujero redondo con un cuadro de piel
// dentro), 'rendijas' (cortes afilados: grietas, lluvia, pelo), 'puntos', 'hojas' (copas), 'rayas' (estratos, agua),
// 'nubes' (volutas), 'cuadros' (rejilla de ventanitas).
export const PATRONES = ['rombos', 'medialunas', 'monedas', 'rendijas', 'puntos', 'hojas', 'rayas', 'nubes', 'cuadros'];

/** Cala un camino con un patrón y le deja su filo macizo alrededor. caja: [x, y, w, h] que lo abarca.
 *  o: { paso (px de la celda), margen (px del filo macizo; LOOK.linea × 2 por defecto, más en piezas grandes),
 *  semilla, giro (radianes, para rendijas y rayas), hueco (0 a 1: cuánto se corta de cada celda; 0,55 por defecto) } */
export function calar(g, camino, patron, caja, o = {}) {
  const [x, y, w, h] = caja, paso = o.paso ?? limita(Math.min(w, h) / 5, 16, 64), hueco = o.hueco ?? 0.55;
  const margen = o.margen ?? Math.max(LOOK.linea * 2, paso * 0.4);
  g.save(); g.clip(camino); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.strokeStyle = '#000';
  patronEn(g, patron, x - paso, y - paso, w + 2 * paso, h + 2 * paso, paso, hueco, o);
  g.restore();
  // el filo macizo (la tira de piel que rodea el calado)
  g.save(); g.clip(camino); g.globalCompositeOperation = 'source-over'; g.strokeStyle = LOOK.tinta; g.lineJoin = 'round';
  g.lineWidth = margen * 2; g.stroke(camino); g.restore();
}

function patronEn(g, patron, x, y, w, h, s, hueco, o) {
  const r = azar(o.semilla ?? 5), filas = Math.ceil(h / s) + 1, cols = Math.ceil(w / s) + 1, p = new Path2D();
  const giro = o.giro ?? 0;
  switch (patron) {
    case 'rombos':
      for (let j = 0; j < filas * 2; j++) for (let i = 0; i < cols; i++) {
        const cx = x + i * s + (j % 2) * s / 2, cy = y + j * s / 2;
        p.addPath(P.rombo(cx, cy, s * 0.5 * hueco, s * 0.5 * hueco));
      }
      g.fill(p); break;
    case 'medialunas':
      for (let j = 0; j < filas * 1.4; j++) for (let i = 0; i < cols; i++) {
        const cx = x + i * s + (j % 2) * s / 2, cy = y + j * s * 0.62;
        p.addPath(P.medialuna(cx, cy, s * 0.5 * (0.7 + hueco * 0.5)));
      }
      g.fill(p); break;
    case 'monedas':
      for (let j = 0; j < filas; j++) for (let i = 0; i < cols; i++) {
        const cx = x + i * s + (j % 2) * s / 2, cy = y + j * s * 0.87, rr = s * 0.42 * (0.6 + hueco * 0.6);
        p.addPath(P.circulo(cx, cy, rr));
      }
      g.fill(p);
      g.globalCompositeOperation = 'source-over'; g.fillStyle = LOOK.tinta;
      for (let j = 0; j < filas; j++) for (let i = 0; i < cols; i++) {
        const cx = x + i * s + (j % 2) * s / 2, cy = y + j * s * 0.87, q = s * 0.16;
        g.fillRect(cx - q, cy - q, 2 * q, 2 * q);
      }
      break;
    case 'rendijas':
      for (let j = 0; j < filas; j++) for (let i = 0; i < cols; i++) {
        const cx = x + i * s + (j % 2) * s / 2 + (r() - 0.5) * s * 0.2, cy = y + j * s + (r() - 0.5) * s * 0.3;
        p.addPath(P.almendra(cx, cy, s * (0.9 + 0.4 * r()) * hueco * 1.5, s * 0.09 + s * 0.06 * hueco, giro + Math.PI / 2 + (r() - 0.5) * 0.25));
      }
      g.fill(p); break;
    case 'puntos':
      for (let j = 0; j < filas; j++) for (let i = 0; i < cols; i++) p.addPath(P.circulo(x + i * s + (j % 2) * s / 2, y + j * s * 0.87, s * 0.22 * (0.5 + hueco)));
      g.fill(p); break;
    case 'hojas':
      for (let j = 0; j < filas; j++) for (let i = 0; i < cols; i++) {
        const cx = x + i * s + (j % 2) * s / 2 + (r() - 0.5) * s * 0.4, cy = y + j * s * 0.8 + (r() - 0.5) * s * 0.4;
        p.addPath(P.almendra(cx, cy, s * 0.72 * (0.6 + hueco * 0.6), s * 0.2, r() * Math.PI));
      }
      g.fill(p); break;
    case 'rayas': {
      g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(giro); g.translate(-(x + w / 2), -(y + h / 2));
      for (let j = 0; j < filas * 1.5; j++) {
        const yy = y - h * 0.25 + j * s * 0.7, x0 = x - w * 0.25 + r() * s;
        for (let xx = x0; xx < x + w * 1.25; ) { const L = s * (1.5 + r() * 3); p.addPath(P.almendra(xx + L / 2, yy, L, s * 0.12 * (0.5 + hueco), 0)); xx += L + s * (0.3 + r() * 0.5); }
      }
      g.fill(p); g.restore(); break;
    }
    case 'nubes':
      g.lineCap = 'round'; g.lineWidth = s * 0.12 * (0.6 + hueco);
      for (let j = 0; j < filas; j++) for (let i = 0; i < cols; i++) {
        const cx = x + i * s + (j % 2) * s / 2, cy = y + j * s * 0.8, rr = s * 0.3, a0 = (i + j) % 2 ? 0 : Math.PI;
        g.beginPath(); g.arc(cx, cy, rr, a0, a0 + Math.PI * 1.5); g.stroke();
        g.beginPath(); g.arc(cx, cy, rr * 0.25, 0, TAU); g.fill();
      }
      break;
    case 'cuadros':
      for (let j = 0; j < filas; j++) for (let i = 0; i < cols; i++) { const q = s * 0.5 * (0.5 + hueco * 0.6); p.rect(x + i * s + (s - q * 1.2) / 2, y + j * s + (s - q * 1.6) / 2, q * 1.2, q * 1.6); }
      g.fill(p); break;
    default:
      throw new Error(`calar: no hay patrón «${patron}». Hay: ${PATRONES.join(', ')}`);
  }
}
