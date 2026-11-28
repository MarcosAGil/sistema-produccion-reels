// papel.js: EL MATERIAL. Todo lo que se ve en recortable es papel recortado a mano: un borde rasgado que tiembla un
// poco en cada paso, una sombra suave que lo despega del papel de abajo, grano de papel, trazos de cera dentro y, a
// menudo, un estampado (rayas, lunares, vichy, veta) recortado con la forma. Con recorta() cualquier forma es de este
// look; no hay otra manera de pintar un relleno.
//
// Adaptado del kit cut-paper de «animate» (cth9191, MIT; aviso en estilos/recortable/LICENCIA-animate.txt).
import { E, W, H, TAU, azar, limites, tiembla, traza, rect, elipse } from './base.js';

// ---------------------------------------------------------------- la paleta (cálida y saturada, sobre crema)
// naranja es SOLO del protagonista (la chispa, o la cosa de la que va el vídeo): nunca un adorno.
export const PAL = {
  tinta: '#2a1d18', papel: '#fbf6ea', crema: '#f3ead6', blanco: '#efe5cf',
  marino: '#26315f', noche: '#141c40', madera: '#c08048', maderaO: '#97582b', maderaC: '#dba26a', tweed: '#7a6650',
  botella: '#2f7a5c', mostaza: '#d9a441', naranja: '#ec7a4f', naranjaO: '#c4542e', amarillo: '#f6cf55',
  turquesa: '#3f9f9a', menta: '#a9d9c6', rosa: '#f3a3bf', rosaC: '#f8c3d4', cielo: '#cfe2ee', nieve: '#f6fafc', hielo: '#a9c8dc',
  morado: '#8c7ad8', azul: '#4c6fb5', verde: '#5aa05a', verdeO: '#3d7c46', rojo: '#b8463c',
  piel1: '#efc19e', piel2: '#c68a62', piel3: '#8a5638', gris: '#8a8590', carbon: '#4a4550', ladrillo: '#b98576',
};
// las paredes: un color de fondo por escena (cada plano el suyo, para que se distingan en la hoja)
export const PAREDES = {
  cielo: PAL.cielo, mostaza: PAL.mostaza, marino: PAL.marino, menta: PAL.menta, rosa: PAL.rosa, turquesa: PAL.turquesa,
  morado: PAL.morado, crema: PAL.crema, amarillo: PAL.amarillo, noche: PAL.noche, verde: PAL.verde, azul: PAL.azul,
};

// ---------------------------------------------------------------- texturas dentro de una forma (van recortadas por ella)
// trazos de cera de colores en diagonal
export function ceras(bb, o) {
  const ctx = E.ctx, S = azar('ps', o.clave), R = azar('pj', o.clave, E.B);
  const area = (bb.x1 - bb.x0) * (bb.y1 - bb.y0), n = Math.min(o.max ?? 5000, o.n ?? Math.floor(area / (o.per ?? 700)));
  const a = o.a ?? -0.95, L = o.len ?? 14;
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const x = S.r(bb.x0, bb.x1), y = S.r(bb.y0, bb.y1), aa = a + S.n(0.22), l = L * (0.5 + S.f() * 0.7);
    const jx = R.n(1.1), jy = R.n(1.1), dx = Math.cos(aa) * l / 2, dy = Math.sin(aa) * l / 2;
    ctx.moveTo(x - dx + jx, y - dy + jy); ctx.lineTo(x + dx + jx, y + dy + jy);
  }
  ctx.strokeStyle = o.c; ctx.lineWidth = o.w ?? 1.4; ctx.globalAlpha = o.al ?? 0.45; ctx.lineCap = 'round';
  ctx.stroke(); ctx.globalAlpha = 1;
}
// puntitos cuadrados (el grano)
export function puntitos(bb, o) {
  const ctx = E.ctx, S = azar('ss', o.clave), R = azar('sj', o.clave, E.B), n = o.n ?? 400, sz = o.s ?? 2.2, jit = o.jit ?? 0.8;
  ctx.fillStyle = o.c; ctx.globalAlpha = o.al ?? 1; ctx.beginPath();
  for (let i = 0; i < n; i++) { const x = S.r(bb.x0, bb.x1), y = S.r(bb.y0, bb.y1), s = sz * (0.6 + S.f() * 0.8); ctx.rect(x + R.n(jit), y + R.n(jit), s, s); }
  ctx.fill(); ctx.globalAlpha = 1;
}
// el grano del papel: claros, oscuros y fibras
export function granoEn(bb, clave, k = 1) {
  const area = (bb.x1 - bb.x0) * (bb.y1 - bb.y0), n = Math.min(4500, Math.floor(area / 170 * k));
  puntitos(bb, { clave: clave + 'g1', c: 'rgba(255,255,255,0.30)', n, s: 1.5, jit: 0.3 });
  puntitos(bb, { clave: clave + 'g2', c: 'rgba(50,30,15,0.10)', n, s: 1.5, jit: 0.3 });
  ceras(bb, { clave: clave + 'fb', c: '#ffffff', al: 0.10, per: 700, len: 28, w: 1, a: -0.35, max: 1500 });
}

// ---------------------------------------------------------------- estampados (van en la opción pat de recorta)
// pat: patron.rayas('rgba(255,255,255,0.3)', 10, 26) · pat: [patron.rayas(...), patron.lunares(...)] para varios
export const patron = {
  // rayas de ancho w cada hueco, giradas a radianes
  rayas: (c, w, hueco, a = 0) => (bb) => {
    const ctx = E.ctx; ctx.save(); const cx = (bb.x0 + bb.x1) / 2, cy = (bb.y0 + bb.y1) / 2, R = Math.hypot(bb.x1 - bb.x0, bb.y1 - bb.y0) / 2 + 10;
    ctx.translate(cx, cy); ctx.rotate(a); ctx.fillStyle = c; for (let x = -R; x < R; x += hueco) ctx.fillRect(x, -R, w, 2 * R); ctx.restore();
  },
  // lunares al tresbolillo
  lunares: (c, r, hueco) => (bb) => { const ctx = E.ctx; ctx.fillStyle = c; ctx.beginPath(); let f = 0; for (let y = bb.y0; y < bb.y1 + hueco; y += hueco, f++) for (let x = bb.x0 + (f % 2) * hueco / 2; x < bb.x1 + hueco; x += hueco) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); } ctx.fill(); },
  // vichy: rayas cruzadas, como un mantel
  vichy: (c, w) => (bb) => { patron.rayas(c, w, w * 2, 0)(bb); patron.rayas(c, w, w * 2, Math.PI / 2)(bb); },
  // renglones (un cuaderno, una hoja de pedido, ladrillos si son anchos)
  lineas: (c, hueco, y0 = 0, w = 2) => (bb) => { const ctx = E.ctx; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); for (let y = bb.y0 + y0; y < bb.y1; y += hueco) { ctx.moveTo(bb.x0, y); ctx.lineTo(bb.x1, y); } ctx.stroke(); },
  // cuadrícula (papel de cuentas, azulejos, una pantalla de datos)
  cuadricula: (c, hueco, w = 1.6) => (bb) => { const ctx = E.ctx; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); for (let y = bb.y0; y < bb.y1; y += hueco) { ctx.moveTo(bb.x0, y); ctx.lineTo(bb.x1, y); } for (let x = bb.x0; x < bb.x1; x += hueco) { ctx.moveTo(x, bb.y0); ctx.lineTo(x, bb.y1); } ctx.stroke(); },
  // veta de madera
  veta: (c) => (bb) => { const ctx = E.ctx, R = azar('wg', Math.round(bb.x0), Math.round(bb.y0)); ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.beginPath(); for (let y = bb.y0; y < bb.y1; y += R.r(14, 30)) { ctx.moveTo(bb.x0, y); for (let x = bb.x0; x <= bb.x1; x += 40) ctx.lineTo(x, y + Math.sin(x * 0.01 + y) * 4); } ctx.stroke(); },
  // ondas (agua, tela, un campo)
  ondas: (c, hueco, alto = 8, w = 2.4) => (bb) => { const ctx = E.ctx; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); for (let y = bb.y0; y < bb.y1 + hueco; y += hueco) { ctx.moveTo(bb.x0, y); for (let x = bb.x0; x <= bb.x1; x += 12) ctx.lineTo(x, y + Math.sin(x * 0.04 + y * 0.1) * alto); } ctx.stroke(); },
  // un degradado vertical dentro de la forma (un cielo, una pared con luz)
  degradado: (c0, c1) => (bb) => { const ctx = E.ctx, g = ctx.createLinearGradient(0, bb.y0, 0, bb.y1); g.addColorStop(0, c0); g.addColorStop(1, c1); ctx.fillStyle = g; ctx.fillRect(bb.x0, bb.y0, bb.x1 - bb.x0, bb.y1 - bb.y0); },
};

// ---------------------------------------------------------------- el corte de papel
// el borde rasgado: cada punto se separa un poco de la línea, con su semilla (no cambia con el paso)
export function rasga(Q, clave, amt) {
  if (!amt) return Q;
  const R = azar('torn', clave), n = Q.length;
  return Q.map((p, i) => { const a = Q[(i + 1) % n], b = Q[(i - 1 + n) % n]; const nx = a[1] - b[1], ny = b[0] - a[0], l = Math.hypot(nx, ny) || 1, j = R.n(amt); return [p[0] + nx / l * j, p[1] + ny / l * j]; });
}
// recorta(puntos, color, opciones): un trozo de papel con la forma de puntos. Devuelve el contorno de verdad.
//   clave      su nombre (fija el rasgado y el temblor; dos piezas con la misma clave tiemblan igual)
//   rasgado    lo irregular del borde (1,3 por defecto; 0 recto; 2,5 muy rasgado)
//   temblor    lo que hierve el borde en cada paso (0,9)
//   sombra     false sin sombra · sb (desenfoque, 12), sx, sy (desplazamiento, 3 y 7): más alto, más despegado
//   pat        un estampado (o una lista) de patron.*
//   cera       un color: trazos de cera dentro (crAl, crPer, crLen, crA para afinarlos)
//   grano      false, o la densidad del grano (1)
//   luz        false quita el degradado de luz de arriba abajo (claro arriba, oscuro abajo)
//   borde      un color: un contorno de tinta encima (poco; casi nunca hace falta), bw su grosor
export function recorta(P, color, o = {}) {
  const ctx = E.ctx, clave = o.clave ?? 'cut';
  const Q = rasga(tiembla(P, true, o.temblor ?? 0.9, clave, 5), clave, o.rasgado ?? 1.6);
  ctx.save();
  if (o.sombra !== false) { ctx.shadowColor = o.sc ?? 'rgba(35,20,10,0.30)'; ctx.shadowBlur = o.sb ?? 12; ctx.shadowOffsetX = o.sx ?? 3; ctx.shadowOffsetY = o.sy ?? 7; }
  traza(Q, true); ctx.fillStyle = color; ctx.fill();
  ctx.restore();
  ctx.save(); traza(Q, true); ctx.clip(); const bb = limites(Q, 2);
  if (o.pat) for (const p of [].concat(o.pat)) p(bb);
  if (o.cera) ceras(bb, { clave: clave + 'cr', c: o.cera, al: o.crAl ?? 0.4, per: o.crPer ?? 45, len: o.crLen ?? 20, a: o.crA ?? -0.9, w: 1.7, max: 5000 });
  if (o.grano !== false) granoEn(bb, clave, o.grano ?? 1);
  if (o.luz !== false) { const g = ctx.createLinearGradient(bb.x0, bb.y0, bb.x0, bb.y1); g.addColorStop(0, 'rgba(255,255,255,0.10)'); g.addColorStop(1, 'rgba(30,15,5,0.13)'); ctx.fillStyle = g; ctx.fillRect(bb.x0, bb.y0, bb.x1 - bb.x0, bb.y1 - bb.y0); }
  if (o.dentro) o.dentro(bb);   // lo que va pintado dentro (recortado por la forma)
  ctx.restore();
  if (o.borde) { ctx.strokeStyle = o.borde; ctx.lineWidth = o.bw ?? 3; ctx.lineJoin = 'round'; traza(Q, true); ctx.stroke(); }
  return Q;
}
// un agujero: recorta con el color del papel de debajo, sin sombra ni grano (el asa de una taza, el ojo de una llave)
export const agujero = (P, color, clave) => recorta(P, color, { clave, sombra: false, grano: false, luz: false, rasgado: 0.6 });

// ---------------------------------------------------------------- líneas de tinta o de cera (hilos, cables, ramas finas)
// tinta(puntos, { w, color, clave, frac (lo dibujado de 0 a 1), cerrada, temblor, al })
export function tinta(P, o = {}) {
  const ctx = E.ctx, cerrada = !!o.cerrada, clave = o.clave ?? 'ink';
  let Q = tiembla(P, cerrada, o.temblor ?? 1.8, clave), cl = cerrada;
  if (o.frac != null && o.frac < 1) { if (o.frac <= 0) return Q; Q = trozoDe(cerrada ? [...Q, Q[0]] : Q, o.frac); cl = false; }
  ctx.strokeStyle = o.color || PAL.tinta; ctx.lineWidth = o.w ?? 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.globalAlpha = o.al ?? 1; if (o.guiones) ctx.setLineDash(o.guiones);
  traza(Q, cl); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
  return Q;
}
function trozoDe(P, frac) {
  let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
  let quiere = L * frac; const out = [P[0]];
  for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (quiere >= d) { out.push(P[i]); quiere -= d; } else { const k = quiere / (d || 1); out.push([P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k]); break; } }
  return out;
}
export const punto = (x, y, r, c = PAL.tinta) => { const ctx = E.ctx; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };

// ---------------------------------------------------------------- el escenario: pared, suelo, luz
// pared(color, pat): todo el fondo, de un color, con su estampado (empapelado, cielo, pizarra...). Va siempre primero.
export function pared(color, pat = null, clave = 'pared') {
  recorta(rect(-60, -60, W + 120, H + 120, 0), color, { clave: clave + color, sombra: false, rasgado: 0, temblor: 0, pat, grano: 0.8, luz: false });
}
// suelo(y, color, pat): una tira de papel de y hacia abajo, con el borde de arriba rasgado (mesa, suelo, nieve, césped).
// ondula: cuánto sube y baja el borde (0 recto, 40 colinas)
export function suelo(y, color, pat = null, o = {}) {
  const R = azar('suelo', o.clave ?? color), P = [], ond = o.ondula ?? 0;
  for (let x = -80; x <= W + 80; x += 120) P.push([x, y + (ond ? Math.sin(x * 0.006 + R.r(0, 6)) * ond + R.n(ond * 0.3) : 0)]);
  P.push([W + 80, H + 300], [-80, H + 300]);
  return recorta(P, color, { clave: o.clave ?? 'suelo' + color, pat, sy: -6, sb: 14, rasgado: o.rasgado ?? 1.6, ...o.mas });
}
// una luz cálida (lámpara, ventana, sol): un círculo de luz que se suma a lo de debajo
export function luz(x, y, r, color = 'rgba(255,224,140,0.55)') {
  const ctx = E.ctx; ctx.save(); const g = ctx.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, color.replace(/[\d.]+\)$/, '0)'));
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
// el cono de luz de una lámpara: de la pantalla (x0..x1 en y0) hasta el suelo (y1), que se abre ancho
export function cono(x0, x1, y0, y1, ancho, color = 'rgba(255,224,140,0.45)') {
  const ctx = E.ctx; ctx.save(); const cx = (x0 + x1) / 2, g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, color); g.addColorStop(1, color.replace(/[\d.]+\)$/, '0)'));
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y0); ctx.lineTo(cx + ancho / 2, y1); ctx.lineTo(cx - ancho / 2, y1); ctx.closePath(); ctx.fill(); ctx.restore();
}
// la sombra en el suelo de lo que está apoyado (una elipse suave)
export function sombraSuelo(x, y, rx, ry = rx * 0.18, al = 0.22) {
  const ctx = E.ctx; ctx.save(); ctx.fillStyle = `rgba(40,20,10,${al})`; ctx.filter = 'blur(6px)'; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fill(); ctx.restore();
}

// ---------------------------------------------------------------- la ventana rasgada
// Lo de dentro (dibuja()) visto por un agujero rasgado a mano en el papel, con su canto blanco y su sombra: para abrir
// un detalle (lo de dentro de algo, un recuerdo, otro sitio) y para la transición «ventana».
export function ventanaRasgada(P, clave, dibuja, o = {}) {
  const ctx = E.ctx, Q = rasga(tiembla(P, true, 3, clave, 9), clave, o.rasgado ?? 2.4);
  ctx.save(); ctx.shadowColor = 'rgba(35,20,10,0.35)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6; traza(Q, true); ctx.fillStyle = o.fondo ?? PAL.blanco; ctx.fill(); ctx.restore();
  ctx.save(); traza(Q, true); ctx.clip(); dibuja(); ctx.restore();
  ctx.save(); traza(Q, true); ctx.strokeStyle = o.canto ?? '#fbf6ea'; ctx.lineWidth = o.cw ?? 7; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
  return Q;
}
export const agujeroRedondo = (x, y, r) => elipse(x, y, r, r, 0, Math.max(24, Math.round(r / 6)));

// ---------------------------------------------------------------- el grano de toda la pantalla (lo pone main.js)
export function granoPantalla(n = 3000) {
  const ctx = E.ctx; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const R = azar('grain', E.B);
  ctx.fillStyle = 'rgba(70,45,25,0.13)'; ctx.beginPath(); for (let i = 0; i < n; i++) ctx.rect(R.r(0, W), R.r(0, H), 1.7, 1.7); ctx.fill();
  ctx.fillStyle = 'rgba(255,250,236,0.20)'; ctx.beginPath(); for (let i = 0; i < n; i++) ctx.rect(R.r(0, W), R.r(0, H), 1.9, 1.9); ctx.fill();
  ctx.strokeStyle = 'rgba(80,55,35,0.07)'; ctx.lineWidth = 1; ctx.beginPath();
  for (let i = 0; i < 90; i++) { const x = R.r(0, W), y = R.r(0, H), a = R.r(0, TAU), l = R.r(6, 22); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); }
  ctx.stroke();
  // una viñeta cálida muy suave: el papel se oscurece un poco hacia las esquinas
  const g = ctx.createRadialGradient(W / 2, H * 0.46, H * 0.3, W / 2, H / 2, H * 0.72);
  g.addColorStop(0, 'rgba(60,30,10,0)'); g.addColorStop(1, 'rgba(60,30,10,0.16)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
