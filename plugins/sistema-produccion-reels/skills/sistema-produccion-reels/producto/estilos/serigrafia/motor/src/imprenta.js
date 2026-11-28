// imprenta.js: el taller de serigrafía. Todo lo que se ve pasa por aquí: el papel, las tintas de la paleta, cómo cae
// una tinta (opaca, con su registro movido, su hueco de papel y su canto), la pasada de rasqueta que la revela, las
// bandas que sustituyen a los degradados, la textura del papel y el bastidor. Son ingredientes: no saben de ningún tema.
//
//   usa('noche')                       elige la paleta del plano (main.js lo hace con plano.paleta)
//   hoja(g)                            el papel limpio a sangre
//   tinta(g, camino, TI.medio, o)      una tinta plana sobre un Path2D (o: reg, hueco, canto, regla)
//   letras(g, 'TEXTO', x, y, o)        un texto impreso como tinta
//   pasada(g, u, caja, () => {...})    lo de dentro aparece tras una rasqueta que avanza (u de 0 a 1, lineal)
//   bandas(g, caja, A, B, o)           de la tinta A a la B en bandas que engordan (nunca un degradado)
//   acabado(g)                         la textura del papel encima de todo (lo hace main.js)
import { W, H, limita, lerp, azar, ruido, mezcla, contraste } from './base.js';

// ============ PALETAS: de 4 a 6 tintas + el papel, por papel (de lejos, claro, a cerca, oscuro) ============
// claro: el cielo claro o la pared; cielo: el cielo hondo y sus bandas; lejos: lo de detrás; medio: lo que se cuenta;
// cerca: lo más oscuro (primer término, siluetas, la banda de información, el texto sobre claro); acento: UNA cosa
// (el sol, la ruta, la cifra clave, el botón). El papel sin imprimir es lo más brillante del cartel.
export const PALETAS = {
  noche:     { papel: '#ede2c6', claro: '#3c4e88', cielo: '#1b2452', lejos: '#2c3b72', medio: '#4864a8', cerca: '#0e1427', acento: '#efb842' },
  alba:      { papel: '#f3e8cf', claro: '#f6cf9a', cielo: '#ec9a70', lejos: '#9c7ea6', medio: '#3e7078', cerca: '#1d383c', acento: '#e24a36' },
  puerto:    { papel: '#f1ead8', claro: '#d9e6e6', cielo: '#82b3c6', lejos: '#d6c29c', medio: '#2f6c8c', cerca: '#163042', acento: '#e9573c' },
  invierno:  { papel: '#f0ede4', claro: '#c9d6e2', cielo: '#93a9c2', lejos: '#6e7f9b', medio: '#45597a', cerca: '#1f2a3c', acento: '#f2b134' },
  bosque:    { papel: '#efe6c8', claro: '#e4dca6', cielo: '#a6c497', lejos: '#5f9670', medio: '#2f6a4f', cerca: '#15302a', acento: '#ef8a2b' },
  desierto:  { papel: '#f4e7cb', claro: '#f2d29a', cielo: '#e6a65c', lejos: '#c4673c', medio: '#7b3a2e', cerca: '#2b1a1e', acento: '#2a8f9b' },
  verbena:   { papel: '#f4e9d2', claro: '#f2c2b4', cielo: '#e8695a', lejos: '#2f5f9f', medio: '#22417a', cerca: '#181a36', acento: '#ffd23f' },
};
// TI es SIEMPRE el mismo objeto (usa() lo rellena): se puede guardar en una constante (const { TI } = K).
export const TI = { ...PALETAS.noche, nombre: 'noche' };
/** Elige la paleta (un nombre de PALETAS o un objeto con las siete claves). Una paleta por plano; dos planos seguidos
 *  pueden cambiarla (la «re-entintada»), la geometría no. */
export function usa(p) { Object.assign(TI, typeof p === 'string' ? { ...(PALETAS[p] || PALETAS.noche), nombre: p } : { ...PALETAS.noche, nombre: 'propia', ...p }); return TI; }
/** La tinta de la paleta que mejor se lee sobre un fondo (para texto): prueba las que se le pasen, por orden. */
export function legible(fondo, candidatas = ['papel', 'acento', 'cerca', 'claro']) {
  let mejor = null, cm = 0;
  for (const k of candidatas) { const c = TI[k] || k, x = contraste(c, fondo); if (x >= 4.5) return c; if (x > cm) { cm = x; mejor = c; } }
  return mejor;
}
/** La cara de luz (d < 0) y la de sombra (d > 0) de una tinta: la misma tinta rebajada con base transparente sobre
 *  el papel (d -1: un 32 % hacia el papel) o cargada con la tinta «cerca» (d 1: un 38 % hacia ella). Cuentan como esa
 *  tinta: no suman tintas a la paleta. */
export function paso(color, d = 1) {
  if (d < 0) return mezcla(color, TI.papel, Math.min(0.85, 0.32 * -d));
  return mezcla(color, color === TI.cerca ? '#000000' : TI.cerca, Math.min(0.85, 0.38 * d));
}

// ============ REGISTRO: cada tinta cae un poco movida respecto a las demás ============
// De 1,5 a 3 px en pantalla, siempre el mismo para la misma tinta (es la pantalla de esa tinta). registro(k) lo
// multiplica: registro(6) suelta las capas (el «fuera de registro») y registro(1) las encaja de un golpe.
let REG = 1;
export const registro = (k = 1) => { REG = k; };
export function regDe(color) {
  const r = azar('reg' + color), a = r() * Math.PI * 2, m = 1.6 + 1.4 * r();
  return [Math.cos(a) * m * REG, Math.sin(a) * m * REG];
}

// ============ CAMINOS (Path2D) ============
export const P = {
  rect: (x, y, w, h) => { const p = new Path2D(); p.rect(x, y, w, h); return p; },
  /** rectángulo con esquinas (r): las esquinas de cartel son vivas o muy poco redondas (de 0 a 14). */
  rred: (x, y, w, h, r = 8) => { const p = new Path2D(); p.roundRect(x, y, w, h, Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2))); return p; },
  circulo: (x, y, r) => { const p = new Path2D(); p.arc(x, y, Math.max(0, r), 0, Math.PI * 2); return p; },
  elipse: (x, y, rx, ry, giro = 0) => { const p = new Path2D(); p.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), giro, 0, Math.PI * 2); return p; },
  /** un anillo (con regla 'evenodd' en tinta: o.regla = 'evenodd'; o usa P.anillo, que ya lo trae como dos círculos) */
  anillo: (x, y, r0, r1) => { const p = new Path2D(); p.arc(x, y, r1, 0, Math.PI * 2); p.moveTo(x + r0, y); p.arc(x, y, r0, 0, Math.PI * 2, true); return p; },
  /** un sector (quesito): de a0 a a1 en radianes, 0 arriba y en el sentido del reloj */
  sector: (x, y, r, a0, a1) => { const p = new Path2D(); p.moveTo(x, y); p.arc(x, y, r, a0 - Math.PI / 2, a1 - Math.PI / 2); p.closePath(); return p; },
  poli: (pts, cerrado = true) => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); if (cerrado) p.closePath(); return p; },
  /** una curva suave que pasa por los puntos (abierta o cerrada) */
  curva: (pts, cerrado = true) => {
    const p = new Path2D(), n = pts.length;
    if (n < 3) return P.poli(pts, cerrado);
    const q = (i) => pts[cerrado ? (i + n) % n : limita(i, 0, n - 1)];
    p.moveTo(...q(0));
    for (let i = 0; i < (cerrado ? n : n - 1); i++) {
      const [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)];
      p.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
    }
    if (cerrado) p.closePath();
    return p;
  },
  /** una cinta de grosor fijo a lo largo de unos puntos (brazos, cables, carreteras): un relleno, nunca un trazo */
  cinta: (pts, grosor) => {
    const izq = [], der = [];
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = (-dy / l) * grosor / 2, ny = (dx / l) * grosor / 2;
      izq.push([p[0] + nx, p[1] + ny]); der.push([p[0] - nx, p[1] - ny]);
    });
    const p = P.poli([...izq, ...der.reverse()]);
    const [x0, y0] = pts[0], [x1, y1] = pts[pts.length - 1];
    p.arc(x0, y0, grosor / 2, 0, Math.PI * 2); p.moveTo(x1 + grosor / 2, y1); p.arc(x1, y1, grosor / 2, 0, Math.PI * 2);
    return p;
  },
  /** suma varios caminos en uno (una tinta = un camino) */
  junta: (...ps) => { const p = new Path2D(); for (const q of ps) if (q) p.addPath(q); return p; },
};

// ============ EL PAPEL ============
/** El papel limpio, a sangre y más grande que el fotograma (la cámara puede alejarse). */
export function hoja(g, color = TI.papel) {
  g.fillStyle = color; g.fillRect(-1600, -1600, W + 3200, H + 3200);
}

// ============ LA TINTA ============
/** Una tinta plana y opaca sobre un camino. Lo de debajo queda tapado del todo.
 *  o: { reg: [dx, dy] en px de pantalla (si no, el de esa tinta), hueco: true (bajo la tinta se cala el papel, sin
 *  registro: sale la media luna de papel en un lado), canto: 2,4 (px del canto de luz arriba a la izquierda y de
 *  sombra abajo a la derecha; false sin canto), regla: 'nonzero' | 'evenodd' } */
export function tinta(g, camino, color, o = {}) {
  if (!camino || !color) return;
  const m = g.getTransform(), z = Math.hypot(m.a, m.b) || 1, regla = o.regla || 'nonzero';
  const [rx, ry] = o.reg || regDe(color);
  if (o.hueco !== false) { g.fillStyle = TI.papel; g.fill(camino, regla); }
  g.save();
  g.translate(rx / z, ry / z);
  if (o.canto === false) { g.fillStyle = color; g.fill(camino, regla); g.restore(); return; }
  const r = (o.canto ?? 2.4) / z;
  g.clip(camino, regla);
  g.fillStyle = mezcla(color, TI.papel, 0.3); g.fill(camino, regla);
  g.translate(r, r); g.clip(camino, regla);
  g.fillStyle = mezcla(color, '#000000', 0.3); g.fill(camino, regla);
  g.translate(-2 * r, -2 * r); g.clip(camino, regla);
  g.fillStyle = color; g.fill(camino, regla);
  g.restore();
}
/** Cala papel (un hueco sin tinta): brillos, ventanas, juntas, estrellas. Es una tinta «papel» sin canto. */
export const cala = (g, camino, o = {}) => tinta(g, camino, TI.papel, { canto: false, hueco: false, reg: [0, 0], ...o });

// ============ LAS LETRAS ============
export const LETRA = { cartel: 'Anton', rotulo: 'Montserrat', mono: 'JetBrains Mono' };
/** Un texto impreso como una tinta: papel calado debajo, la tinta movida por su registro y un canto oscuro.
 *  o: { tam, letra ('cartel' | 'rotulo' | 'mono'), color, alinea, espacio (px entre letras; los rótulos van
 *  espaciados), base ('middle' | 'alphabetic'), max (ancho máximo: encoge la letra), hueco, canto } Devuelve el ancho. */
export function letras(g, txt, x, y, o = {}) {
  const tam = o.tam || 64, letra = LETRA[o.letra || 'cartel'] || o.letra, color = o.color || TI.cerca;
  const peso = letra === 'Montserrat' ? 700 : letra === 'JetBrains Mono' ? 500 : 400;
  g.save();
  g.font = `${peso} ${tam}px "${letra}", sans-serif`;
  g.letterSpacing = `${o.espacio ?? (letra === 'Anton' ? tam * 0.03 : tam * 0.12)}px`;
  let w = g.measureText(txt).width;
  if (o.max && w > o.max) { const k = o.max / w; g.font = `${peso} ${tam * k}px "${letra}", sans-serif`; w = o.max; }
  g.textAlign = o.alinea || 'center'; g.textBaseline = o.base || 'middle';
  const m = g.getTransform(), z = Math.hypot(m.a, m.b) || 1, [rx, ry] = o.reg || regDe(color);
  if (o.hueco !== false) { g.fillStyle = TI.papel; g.fillText(txt, x, y); }
  if (o.canto !== false) { g.fillStyle = mezcla(color, '#000000', 0.35); g.fillText(txt, x + (rx + 1.6) / z, y + (ry + 1.6) / z); }
  g.fillStyle = color; g.fillText(txt, x + rx / z, y + ry / z);
  g.restore();
  return w;
}
/** Lo que mide un texto sin dibujarlo. */
export function mide(g, txt, o = {}) {
  const tam = o.tam || 64, letra = LETRA[o.letra || 'cartel'] || o.letra, peso = letra === 'Montserrat' ? 700 : letra === 'JetBrains Mono' ? 500 : 400;
  g.save(); g.font = `${peso} ${tam}px "${letra}", sans-serif`; g.letterSpacing = `${o.espacio ?? (letra === 'Anton' ? tam * 0.03 : tam * 0.12)}px`;
  const w = g.measureText(txt).width; g.restore(); return w;
}

// ============ LA PASADA DE RASQUETA ============
/** Lo que dibuja fn aparece detrás de una rasqueta que cruza la caja. u de 0 a 1 (usa tira(t, t0, d): LINEAL).
 *  caja: [x0, y0, x1, y1] en coordenadas del dibujo. o: { dir: 'abajo' | 'arriba' | 'derecha' | 'izquierda',
 *  color (la tinta del cordón; si no, la de o.colores o el acento), colores: [..] (varias tintas en un cordón: la
 *  «fuente partida»), cola: 34 (px de arrastre del borde rasgado), rasqueta: true (se ve la rasqueta), semilla } */
export function pasada(g, u, caja, fn, o = {}) {
  if (u <= 0) return;
  if (u >= 1) { fn(); return; }
  const [x0, y0, x1, y1] = caja, dir = o.dir || 'abajo', cola = o.cola ?? 34, sem = o.semilla ?? 'pasada';
  const vertical = dir === 'abajo' || dir === 'arriba', sig = dir === 'abajo' || dir === 'derecha' ? 1 : -1;
  const a0 = vertical ? (sig > 0 ? y0 : y1) : (sig > 0 ? x0 : x1), a1 = vertical ? (sig > 0 ? y1 : y0) : (sig > 0 ? x1 : x0);
  const b0 = vertical ? x0 : y0, b1 = vertical ? x1 : y1;
  const largo = Math.abs(a1 - a0) + cola + 40, frente = a0 + sig * (largo * u - 20);
  const pt = (a, b) => (vertical ? [b, a] : [a, b]);
  const pts = [pt(a0 - sig * 60, b0 - 60)];
  for (let i = 0; i <= 48; i++) {
    const b = lerp(b0 - 60, b1 + 60, i / 48), r = ruido((b - b0) / 46, sem) * 0.7 + ruido((b - b0) / 11, sem + 'f') * 0.3;
    pts.push(pt(frente - sig * cola * r, b));
  }
  pts.push(pt(a0 - sig * 60, b1 + 60));
  g.save(); g.clip(P.poli(pts)); fn(); g.restore();
  if (o.rasqueta !== false) rasqueta(g, frente, sig, vertical, b0, b1, u, o);
}
/** La rasqueta: el mango asomando, la goma y el cordón de tinta que empuja (redondo, con su brillo). */
function rasqueta(g, fr, sig, vertical, b0, b1, u, o) {
  const cols = o.colores || [o.color || TI.acento], ancho = b1 - b0;
  const banda = (a, b, ba = b0 - 40, bb = b1 + 40) => (vertical ? P.rred(ba, Math.min(fr + sig * a, fr + sig * b), bb - ba, Math.abs(b - a), 6) : P.rred(Math.min(fr + sig * a, fr + sig * b), ba, Math.abs(b - a), bb - ba, 6));
  const madera = mezcla(TI.cerca, TI.papel, 0.45);
  tinta(g, banda(-30, -2), madera, { reg: [0, 0], hueco: false });                      // el mango (un poco)
  tinta(g, banda(-6, 8), TI.cerca, { reg: [0, 0], hueco: false, canto: 1.6 });            // la goma
  // el cordón: una tinta por tramo (fuente partida) con su mitad de luz, su panza oscura y brillos que ruedan
  cols.forEach((c, i) => {
    const ba = b0 - 40 + ((ancho + 80) * i) / cols.length, bb = b0 - 40 + ((ancho + 80) * (i + 1)) / cols.length;
    tinta(g, banda(6, 30, ba, bb), c, { reg: [0, 0], hueco: false, canto: 3 });
    tinta(g, banda(8, 15, ba + 10, bb - 10), mezcla(c, '#ffffff', 0.35), { reg: [0, 0], hueco: false, canto: false });
  });
  const r = azar('brillos');
  for (let i = 0; i < 9; i++) {
    const b = b0 + (((r() + u * (2 + r() * 2)) % 1) * ancho), l = 14 + 26 * r();
    tinta(g, vertical ? P.rred(b, fr + sig * 10 - 2, l, 4, 2) : P.rred(fr + sig * 10 - 2, b, 4, l, 2), TI.papel, { reg: [0, 0], hueco: false, canto: false });
  }
}

// ============ BANDAS: el degradado de la serigrafía ============
/** De la tinta A a la B: A lisa, luego rayas de B que engordan, luego B lisa. caja [x0, y0, x1, y1].
 *  o: { n: 6 (rayas), desde: 0,3 y hasta: 0,85 (dónde empiezan las rayas y dónde ya es todo B, de 0 a 1), dir:
 *  'abajo' | 'arriba' | 'derecha' | 'izquierda' (hacia dónde gana B), hueco } */
export function bandas(g, caja, A, B, o = {}) {
  const [x0, y0, x1, y1] = caja, n = o.n ?? 6, d0 = o.desde ?? 0.3, d1 = o.hasta ?? 0.85, dir = o.dir || 'abajo';
  const vert = dir === 'abajo' || dir === 'arriba', L = vert ? y1 - y0 : x1 - x0;
  const trozo = (a, b) => {   // de a a b (0 a 1) en el sentido de dir
    const [p, q] = dir === 'abajo' || dir === 'derecha' ? [a, b] : [1 - b, 1 - a];
    return vert ? P.rect(x0, y0 + p * L, x1 - x0, (q - p) * L) : P.rect(x0 + p * L, y0, (q - p) * L, y1 - y0);
  };
  tinta(g, trozo(0, 1), A, { hueco: o.hueco });
  const per = (d1 - d0) / n, rayas = [];
  for (let i = 0; i < n; i++) { const g0 = (i + 1) / (n + 1), e = per * (0.07 + 0.88 * Math.pow(g0, 1.7)); rayas.push(trozo(d0 + per * (i + 1) - e, d0 + per * (i + 1))); }
  rayas.push(trozo(d1, 1));
  tinta(g, P.junta(...rayas), B);
}

// ============ ACABADO: el papel con fibras, moteado y poros ============
// Dos losetas quietas con semilla (se hacen una vez): el moteado + fibras se multiplica sobre todo; los poros son
// puntitos de papel que solo se ven sobre la tinta. Van pegadas al papel: con la cámara se mueven y crecen con él.
const LOSETA = 512;
let moteado = null, poros = {};
function haceMoteado() {
  const c = document.createElement('canvas'); c.width = c.height = LOSETA;
  const g = c.getContext('2d'), im = g.createImageData(LOSETA, LOSETA), d = im.data, gr = azar(7);
  for (let y = 0; y < LOSETA; y++) for (let x = 0; x < LOSETA; x++) {
    // ruido suave que se repite en la loseta (dos octavas: 8 y 16 celdas) + grano fino
    const n = 0.6 * nt(x / 64, y / 64, 8, 1) + 0.4 * nt(x / 32, y / 32, 16, 2);
    const v = 255 - 34 * Math.max(0, n - 0.35) - 7 * gr();
    const i = 4 * (y * LOSETA + x); d[i] = d[i + 1] = v; d[i + 2] = v - 2; d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  const r = azar('fibras');
  for (let i = 0; i < 260; i++) {   // fibras: rayitas curvas, algo más oscuras o más claras
    const x = r() * LOSETA, y = r() * LOSETA, a = r() * Math.PI, l = 8 + r() * 26;
    g.strokeStyle = r() < 0.6 ? 'rgba(120,105,80,0.16)' : 'rgba(255,255,255,0.5)'; g.lineWidth = 0.8 + r();
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + r() * 6, y + Math.sin(a) * l * 0.5 + r() * 6, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  return c;
}
const rejillas = {};
function nt(x, y, per, s) {   // ruido de valor que se repite cada per celdas
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const R = rejillas[s + '/' + per] || (rejillas[s + '/' + per] = (() => { const r = azar(s * 7919 + per), a = new Float32Array(per * per); for (let i = 0; i < a.length; i++) a[i] = r(); return a; })());
  const v = (i, j) => R[((j % per + per) % per) * per + ((i % per + per) % per)];
  return lerp(lerp(v(xi, yi), v(xi + 1, yi), ux), lerp(v(xi, yi + 1), v(xi + 1, yi + 1), ux), uy);
}
function hacePoros(papel) {
  const c = document.createElement('canvas'); c.width = c.height = LOSETA;
  const g = c.getContext('2d'), r = azar('poros');
  g.fillStyle = papel;
  for (let i = 0; i < 420; i++) { const s = r() < 0.85 ? 1.2 + r() * 1.2 : 2.4 + r() * 2; g.globalAlpha = 0.45 + 0.4 * r(); g.beginPath(); g.arc(r() * LOSETA, r() * LOSETA, s / 2, 0, Math.PI * 2); g.fill(); }
  return c;
}
/** La textura del papel encima de lo impreso (main.js la pone en cada plano, con la cámara del plano). */
export function acabado(g, o = {}) {
  if (!moteado) moteado = haceMoteado();
  if (!poros[TI.papel]) poros[TI.papel] = hacePoros(TI.papel);
  g.save();
  g.globalCompositeOperation = 'multiply'; g.globalAlpha = o.moteado ?? 0.55;
  g.fillStyle = g.createPattern(moteado, 'repeat'); g.fillRect(-1600, -1600, W + 3200, H + 3200);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = o.poros ?? 0.55;
  g.fillStyle = g.createPattern(poros[TI.papel], 'repeat'); g.fillRect(-1600, -1600, W + 3200, H + 3200);
  g.restore();
}

// ============ EL BASTIDOR: la pantalla de serigrafía ============
/** El marco con su malla y su cinta, con la forma abierta en la emulsión (forma: un Path2D o null). alza de 0 a 1: la
 *  pantalla se levanta sobre su bisagra de arriba (se aplasta) y su sombra (un anillo, nunca un rectángulo) crece. */
export function bastidor(g, caja, alza = 0, forma = null) {
  const [x0, y0, x1, y1] = caja, k = Math.cos(limita(alza) * Math.PI / 2), b = 34;
  if (k < 0.02) return;
  g.save();
  g.translate(0, y0); g.scale(1, k); g.translate(0, -y0);
  const sombra = 10 + 60 * alza;
  g.save(); g.globalAlpha = 0.22 + 0.1 * alza; g.fillStyle = TI.cerca;
  const anillo = new Path2D(); anillo.rect(x0 - 6, y0 + sombra, x1 - x0 + 12, y1 - y0 + 6); anillo.rect(x0 + b, y0 + b + sombra, x1 - x0 - 2 * b, y1 - y0 - 2 * b);
  g.fill(anillo, 'evenodd'); g.restore();
  // la malla: velo de emulsión (con la forma abierta) y la trama de hilos
  const dentro = P.rect(x0 + b, y0 + b, x1 - x0 - 2 * b, y1 - y0 - 2 * b);
  g.save(); g.clip(dentro);
  const em = new Path2D(); em.addPath(dentro); if (forma) em.addPath(forma);
  g.globalAlpha = 0.32; g.fillStyle = TI.medio; g.fill(em, 'evenodd');
  g.globalAlpha = 0.18; g.strokeStyle = TI.cerca; g.lineWidth = 1;
  g.beginPath(); for (let x = x0; x < x1; x += 7) { g.moveTo(x, y0); g.lineTo(x, y1); } for (let y = y0; y < y1; y += 7) { g.moveTo(x0, y); g.lineTo(x1, y); } g.stroke();
  g.restore();
  // el marco (madera clara), la cinta y la bisagra
  const marco = new Path2D(); marco.rect(x0, y0, x1 - x0, y1 - y0); marco.rect(x0 + b, y0 + b, x1 - x0 - 2 * b, y1 - y0 - 2 * b);
  tinta(g, marco, mezcla(TI.lejos, TI.papel, 0.35), { regla: 'evenodd', reg: [0, 0], hueco: false });
  tinta(g, P.junta(P.rect(x0 + b - 6, y0 + b - 6, x1 - x0 - 2 * b + 12, 18), P.rect(x0 + b - 6, y1 - b - 12, x1 - x0 - 2 * b + 12, 18)), mezcla(TI.acento, TI.papel, 0.25), { reg: [0, 0], hueco: false, canto: 1.5 });
  for (const x of [x0 + 90, x1 - 130]) tinta(g, P.rred(x, y0 - 22, 40, 36, 4), TI.cerca, { reg: [0, 0], hueco: false });
  g.restore();
}
