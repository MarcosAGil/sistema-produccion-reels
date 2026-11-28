// objetos.js: COSAS DE TODOS LOS DÍAS, hechas con las formas base (rect, elipse, capsula, poligono) y recorta(). No
// son de ningún tema: son el modelo de cómo se construye una cosa en este look. Cada una es de 3 a 8 trozos de papel,
// de grande a pequeño, con un estampado o una cera en el trozo principal y un detalle claro arriba (un brillo, un
// canto). Muchas aceptan cara: { animo } para que actúen.
import { E, TAU, azar, rect, elipse, capsula, poligono, gira, onda, clamp } from './base.js';
import { PAL, recorta, agujero, tinta, punto, patron, luz, cono, ventanaRasgada } from './papel.js';
import { cara } from './figuras.js';
import { escribe, anchoTexto } from './texto.js';

// ---------------------------------------------------------------- en la mesa
// una taza (o vaso) con asa y vapor; la base en (x, y + 96 s)
export function taza(x, y, s = 1, color = PAL.crema, o = {}) {
  const k = o.clave ?? 'taza';
  recorta(elipse(x + 46 * s, y + 30 * s, 22 * s, 26 * s, 0, 18), color, { clave: k + 'hd', sb: 4 });
  recorta(elipse(x + 46 * s, y + 30 * s, 10 * s, 14 * s, 0, 14), o.fondo ?? PAL.madera, { clave: k + 'hh', sombra: false, grano: false, luz: false });
  recorta(rect(x - 44 * s, y, 88 * s, 96 * s, 14 * s), color, { clave: k + 'b', pat: o.pat });
  if (o.vapor !== false) for (let i = 0; i < 3; i++) { const P = []; for (let j = 0; j <= 10; j++) P.push([x - 22 * s + i * 22 * s + Math.sin(j * 0.9 + i + E.TT * 4) * 9 * s, y - 14 * s - j * 9 * s]); tinta(P, { w: 4 * s, color: 'rgba(255,255,255,0.75)', temblor: 0.8, clave: k + 'st' + i }); }
  if (o.cara) cara(x, y + 44 * s, s * 0.6, o.cara.animo ?? 'sonrie', { clave: k });
}
// una planta en su maceta; la base de la maceta en (x, y + 60 s)
export function planta(x, y, s = 1, maceta = PAL.azul, clave = 'planta') {
  const R = azar('pl', clave);
  for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + R.n(0.9) + onda(0.3, i) * 0.03, L = R.r(90, 150) * s, cx = x + Math.cos(a) * L * 0.5, cy = y - 40 * s + Math.sin(a) * L * 0.5; recorta(gira(elipse(cx, cy, L * 0.5, 20 * s, 0, 16), cx, cy, a), i % 2 ? PAL.verde : PAL.verdeO, { clave: clave + 'l' + i, sb: 5 }); }
  recorta([[x - 56 * s, y - 40 * s], [x + 56 * s, y - 40 * s], [x + 42 * s, y + 60 * s], [x - 42 * s, y + 60 * s]], maceta, { clave: clave + 'p', pat: patron.rayas('rgba(255,255,255,0.18)', 8, 26) });
}
// un montón de libros tumbados; la base en (x, y)
export function libros(x, y, s = 1, clave = 'libros', n = 4) {
  const cols = [PAL.turquesa, PAL.rosa, PAL.morado, PAL.amarillo, PAL.azul, PAL.verde], R = azar('bk', clave);
  let yy = y;
  for (let i = 0; i < n; i++) { const w = R.r(150, 200) * s, h = R.r(30, 42) * s; recorta(rect(x - w / 2 + R.n(10), yy - h, w, h, 4), cols[(i + clave.length) % cols.length], { clave: clave + i, sb: 5, pat: patron.rayas('rgba(255,255,255,0.35)', 6, 1000) }); yy -= h; }
  return yy;
}
// un reloj de pared a las h:m (con t: las agujas se mueven)
export function reloj(x, y, r, h = 10, m = 10, clave = 'reloj') {
  recorta(elipse(x, y, r, r, 0, 36), PAL.maderaO, { clave: clave + 'o' });
  recorta(elipse(x, y, r * 0.84, r * 0.84, 0, 36), PAL.papel, { clave: clave + 'i', sombra: false });
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; tinta([[x + Math.cos(a) * r * 0.66, y + Math.sin(a) * r * 0.66], [x + Math.cos(a) * r * 0.76, y + Math.sin(a) * r * 0.76]], { w: 4, temblor: 0.2, clave: clave + 't' + i }); }
  const ah = (h % 12 + m / 60) / 12 * TAU - Math.PI / 2, am = m / 60 * TAU - Math.PI / 2;
  tinta([[x, y], [x + Math.cos(ah) * r * 0.42, y + Math.sin(ah) * r * 0.42]], { w: 7, temblor: 0.3, clave: clave + 'h' });
  tinta([[x, y], [x + Math.cos(am) * r * 0.64, y + Math.sin(am) * r * 0.64]], { w: 5, temblor: 0.3, clave: clave + 'm' });
  punto(x, y, 6);
}
// una lámpara de pie o de mesa con su cono de luz; la base en (x, y); encendida: false la apaga
export function lampara(x, y, s = 1, o = {}) {
  const k = o.clave ?? 'lamp', c = o.color ?? PAL.botella, hx = x + 80 * s, hy = y - 270 * s;
  if (o.encendida !== false) { cono(hx - 110 * s, hx + 110 * s, hy + 70 * s, y + 260 * s, 760 * s); luz(hx, hy + 80 * s, 260 * s, 'rgba(255,224,140,0.5)'); }
  recorta(elipse(x, y, 90 * s, 26 * s, 0, 24), c, { clave: k + 'b' });
  recorta(capsula(x, y - 10 * s, hx, hy + 40 * s, 22 * s), PAL.mostaza, { clave: k + 'a' });
  recorta([[hx - 70 * s, hy + 70 * s], [hx - 40 * s, hy - 10 * s], [hx + 40 * s, hy - 10 * s], [hx + 70 * s, hy + 70 * s]], c, { clave: k + 'p', pat: patron.rayas('rgba(255,255,255,0.12)', 10, 30) });
}
// una mesa vista de frente: el tablero de x - w/2 a x + w/2 a la altura y
export function mesa(x, y, w, o = {}) {
  const k = o.clave ?? 'mesa', c = o.color ?? PAL.madera, h = o.alto ?? 260;
  for (const lado of [-1, 1]) recorta(rect(x + lado * (w / 2 - 50) - 16, y + 10, 32, h, 6), PAL.maderaO, { clave: k + 'p' + lado, sb: 8 });
  recorta(rect(x - w / 2, y - 26, w, 44, 6), c, { clave: k + 't', pat: patron.veta('rgba(120,60,20,0.2)') });
}

// ---------------------------------------------------------------- fuera
// una casa o un edificio: el bajo en (x, y), de ancho w y alto h. o: color, tejado (color), ventanas (columnas, filas),
// puerta, cartel (texto en una tabla encima de la puerta), plano (true: azotea en vez de tejado), pat, clave
export function casa(x, y, w, h, o = {}) {
  const k = o.clave ?? 'casa', c = o.color ?? PAL.ladrillo;
  recorta(rect(x - w / 2, y - h, w, h, 4), c, { clave: k + 'm', pat: o.pat ?? patron.lineas('rgba(255,255,255,0.22)', 34) });
  if (!o.plano) recorta([[x - w / 2 - 34, y - h + 16], [x, y - h - w * 0.42], [x + w / 2 + 34, y - h + 16], [x + w / 2 + 6, y - h + 34], [x - w / 2 - 6, y - h + 34]], o.tejado ?? '#7d5b52', { clave: k + 't' });
  else recorta(rect(x - w / 2 - 14, y - h - 24, w + 28, 34, 4), o.tejado ?? PAL.carbon, { clave: k + 't' });
  const [nc, nf] = o.ventanas ?? [2, Math.max(1, Math.round(h / 260))], vw = w * 0.2, vh = Math.min(110, h * 0.2);
  for (let i = 0; i < nc; i++) for (let j = 0; j < nf; j++) {
    const vx = x - w / 2 + (i + 0.5) * (w / nc) - vw / 2, vy = y - h + 60 + j * (h - 180) / Math.max(1, nf - 1 || 1) * (nf > 1 ? 1 : 0);
    if (o.puerta !== false && j === nf - 1 && nf > 1 && Math.abs(vx + vw / 2 - x) < w * 0.2) continue;
    recorta(rect(vx, vy, vw, vh, 3), o.cristal ?? '#3d4a63', { clave: k + 'v' + i + j, sb: 5, pat: (bb) => { E.ctx.fillStyle = 'rgba(255,255,255,0.18)'; E.ctx.fillRect(bb.x0, bb.y0, (bb.x1 - bb.x0) * 0.3, bb.y1 - bb.y0); } });
  }
  if (o.puerta !== false) recorta(rect(x - w * 0.14, y - Math.min(220, h * 0.45), w * 0.28, Math.min(220, h * 0.45), 6), o.colorPuerta ?? '#6b4a3a', { clave: k + 'p' });
  if (o.cartel) { const tw = anchoTexto(o.cartel, 46) + 50, ty = y - Math.min(220, h * 0.45) - 60; recorta(rect(x - tw / 2, ty - 34, tw, 66, 4), PAL.maderaC, { clave: k + 'c' }); escribe(o.cartel, x, ty + 16, 46, PAL.tinta, { alinea: 'centro', clave: k + 'ct' }); }
}
// un árbol: copa redonda (o desnudo: true, solo ramas), el pie en (x, y)
export function arbol(x, y, s = 1, o = {}) {
  const k = o.clave ?? 'arbol', R = azar('ar', k);
  recorta(capsula(x, y + 20 * s, x + 6 * s, y - 260 * s, 30 * s), '#6e5038', { clave: k + 'tr' });
  if (o.desnudo) { [[-1, 0.5], [1, 0.35], [-1, 0.2], [1, 0.65]].forEach(([d, f], i) => recorta(capsula(x + 2 * s, y - 260 * s * f, x + d * 110 * s, y - 260 * s * f - 90 * s, 12 * s), '#6e5038', { clave: k + 'b' + i, sb: 4 })); return; }
  const col = o.color ?? PAL.verde;
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + R.n(0.3), d = R.r(40, 80) * s; recorta(elipse(x + Math.cos(a) * d, y - 300 * s + Math.sin(a) * d * 0.8, R.r(80, 110) * s, R.r(70, 95) * s, 0, 22), i % 2 ? col : PAL.verdeO, { clave: k + 'c' + i, sb: 8 }); }
  if (o.frutas) for (let i = 0; i < 5; i++) recorta(elipse(x + R.n(110 * s), y - 300 * s + R.n(80 * s), 14 * s, 14 * s, 0, 12), o.frutas, { clave: k + 'f' + i, sb: 3 });
}
// una nube de papel (con cara si o.cara = { animo }); se desliza sola si o.viento > 0 (px por segundo)
export function nube(x, y, s = 1, o = {}) {
  const k = o.clave ?? 'nube' + Math.round(x), dx = (o.viento ?? 0) * E.TT;
  x = ((x + dx + 300) % 1680 + 1680) % 1680 - 300;
  recorta([...elipse(x - 70 * s, y, 70 * s, 50 * s, 0, 16, Math.PI * 0.5, Math.PI * 1.55), ...elipse(x + 10 * s, y - 30 * s, 80 * s, 70 * s, 0, 18, Math.PI * 1.05, Math.PI * 1.95), ...elipse(x + 90 * s, y, 66 * s, 48 * s, 0, 16, Math.PI * 1.45, Math.PI * 2.5)], o.color ?? PAL.nieve, { clave: k, sb: 10, sy: 6 });
  if (o.cara) cara(x + 10 * s, y + 2 * s, s * 0.8, o.cara.animo ?? 'sonrie', { clave: k });
}
// un sol de papel con rayos que giran despacio (cara: { animo } opcional)
export function sol(x, y, r, o = {}) {
  const k = o.clave ?? 'sol', n = 12, gira0 = E.TT * 0.15;
  for (let i = 0; i < n; i++) { const a = gira0 + i / n * TAU; recorta(poligono(x + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * 1.35, r * 0.28, 3, a), o.rayos ?? PAL.mostaza, { clave: k + 'r' + i, sb: 5 }); }
  recorta(elipse(x, y, r, r, 0, 34), o.color ?? PAL.amarillo, { clave: k + 'c', cera: PAL.mostaza, crAl: 0.3 });
  if (o.cara) cara(x, y + r * 0.05, r / 70, o.cara.animo ?? 'sonrie', { clave: k });
}
// una ventana con su marco, lo de fuera dentro (fuera(bb): dibuja el paisaje, recortado) y dos cortinas
export function ventana(x, y, w, h, fuera, o = {}) {
  const k = o.clave ?? 'ventana';
  recorta(rect(x - w / 2, y - h / 2, w, h, 6), o.marco ?? PAL.maderaO, { clave: k + 'm' });
  recorta(rect(x - w / 2 + 22, y - h / 2 + 22, w - 44, h - 44, 2), o.cielo ?? PAL.cielo, { clave: k + 'c', sombra: false, dentro: fuera });
  tinta([[x, y - h / 2 + 22], [x, y + h / 2 - 22]], { w: 10, color: o.marco ?? PAL.maderaO, clave: k + 'b1' });
  tinta([[x - w / 2 + 22, y], [x + w / 2 - 22, y]], { w: 10, color: o.marco ?? PAL.maderaO, clave: k + 'b2' });
  if (o.cortinas !== false) {
    const c = o.cortina ?? PAL.mostaza;
    recorta([[x - w / 2 - 40, y - h / 2 - 20], [x - w / 2 + 40, y - h / 2 - 20], [x - w / 2 + 30, y + h / 2 + 30], [x - w / 2 - 20, y + h / 2 + 60], [x - w / 2 - 60, y + h / 2 + 30]], c, { clave: k + 'ci', pat: patron.lunares('rgba(255,255,255,0.35)', 4, 26) });
    recorta([[x + w / 2 - 40, y - h / 2 - 20], [x + w / 2 + 40, y - h / 2 - 20], [x + w / 2 + 60, y + h / 2 + 30], [x + w / 2 + 20, y + h / 2 + 60], [x + w / 2 - 30, y + h / 2 + 30]], c, { clave: k + 'cd', pat: patron.lunares('rgba(255,255,255,0.35)', 4, 26) });
  }
}

// ---------------------------------------------------------------- cosas con las que se cuenta algo
// una moneda de papel dorado, con su símbolo (o.simbolo, '€' por defecto) y su canto; gira: de -1 a 1 la achata
export function moneda(x, y, r, o = {}) {
  const k = o.clave ?? 'moneda' + Math.round(x), g = Math.max(0.12, Math.abs(o.gira ?? 1));
  recorta(elipse(x + 6, y + 6, r * g, r, 0, 30), PAL.maderaO, { clave: k + 'c', sb: 6 });
  recorta(elipse(x, y, r * g, r, 0, 30), o.color ?? PAL.amarillo, { clave: k, cera: PAL.mostaza, crAl: 0.35, sombra: false });
  recorta(elipse(x, y, r * 0.74 * g, r * 0.74, 0, 26), o.color ?? PAL.amarillo, { clave: k + 'i', sb: 3, sy: 2, sx: 1, cera: PAL.mostaza, crAl: 0.2 });
  if (g > 0.5) { const ctx = E.ctx; ctx.save(); ctx.translate(x, y); ctx.scale(g, 1); escribe(o.simbolo ?? '€', 0, r * 0.36, r, PAL.maderaO, { alinea: 'centro', peso: 900, clave: k + 's' }); ctx.restore(); }
}
// una caja de cartón con su cinta (paquete, envío, almacén, mudanza); la base en (x, y), lado w. abierta: solapas arriba
export function caja(x, y, w, o = {}) {
  const k = o.clave ?? 'caja', h = o.alto ?? w * 0.8, c = o.color ?? '#c99a5e';
  if (o.abierta) { recorta([[x - w / 2, y - h], [x - w / 2 - w * 0.2, y - h - w * 0.28], [x - w * 0.05, y - h - w * 0.2], [x, y - h]], '#b5844a', { clave: k + 's1' }); recorta([[x + w / 2, y - h], [x + w / 2 + w * 0.2, y - h - w * 0.28], [x + w * 0.05, y - h - w * 0.2], [x, y - h]], '#b5844a', { clave: k + 's2' }); }
  recorta(rect(x - w / 2, y - h, w, h, 4), c, { clave: k, cera: '#a87a42', crAl: 0.25, crPer: 90 });
  if (!o.abierta) recorta(rect(x - w * 0.09, y - h, w * 0.18, h, 1), 'rgba(235,215,160,0.85)', { clave: k + 'cinta', sombra: false, grano: 0.4, luz: false });
  if (o.etiqueta !== false) { recorta(rect(x + w * 0.12, y - h * 0.42, w * 0.3, h * 0.24, 2), PAL.papel, { clave: k + 'e', sb: 4 }); for (let i = 0; i < 3; i++) tinta([[x + w * 0.16, y - h * 0.36 + i * h * 0.06], [x + w * (0.38 - i * 0.06), y - h * 0.36 + i * h * 0.06]], { w: 3, temblor: 0.3, clave: k + 'el' + i, al: 0.7 }); }
  if (o.cara) cara(x - w * 0.18, y - h * 0.45, w / 260, o.cara.animo ?? 'sonrie', { clave: k });
}
// un coche o furgoneta de perfil, mirando a la derecha; las ruedas giran con el paso. o: color, furgoneta, flip, anda
export function coche(x, y, s = 1, o = {}) {
  const k = o.clave ?? 'coche', c = o.color ?? PAL.turquesa, ctx = E.ctx, f = o.flip ?? 1, bote = o.anda ? (E.B % 2) * 3 : 0;
  ctx.save(); ctx.translate(x, y - bote); ctx.scale(f, 1);
  if (o.furgoneta) {
    recorta(rect(-260 * s, -270 * s, 340 * s, 220 * s, 14 * s), c, { clave: k + 'c', pat: patron.rayas('rgba(255,255,255,0.2)', 14 * s, 1000, 0) });
    recorta([[80 * s, -210 * s], [190 * s, -200 * s], [250 * s, -120 * s], [250 * s, -50 * s], [80 * s, -50 * s]], c, { clave: k + 'f' });
    recorta([[100 * s, -190 * s], [180 * s, -184 * s], [225 * s, -125 * s], [100 * s, -125 * s]], '#bfe0ee', { clave: k + 'v', sb: 4 });
  } else {
    recorta([[-230 * s, -60 * s], [-210 * s, -140 * s], [-120 * s, -150 * s], [-70 * s, -230 * s], [90 * s, -230 * s], [150 * s, -150 * s], [230 * s, -130 * s], [240 * s, -60 * s]], c, { clave: k + 'c' });
    recorta([[-50 * s, -150 * s], [-20 * s, -210 * s], [70 * s, -210 * s], [110 * s, -150 * s]], '#bfe0ee', { clave: k + 'v', sb: 4 });
  }
  for (const wx of [-150 * s, 150 * s]) {
    recorta(elipse(wx, -40 * s, 52 * s, 52 * s, 0, 24), PAL.carbon, { clave: k + 'r' + wx });
    recorta(elipse(wx, -40 * s, 22 * s, 22 * s, 0, 16), PAL.gris, { clave: k + 'rc' + wx, sombra: false });
    const a = -E.TT * 9; tinta([[wx + Math.cos(a) * 20 * s, -40 * s + Math.sin(a) * 20 * s], [wx - Math.cos(a) * 20 * s, -40 * s - Math.sin(a) * 20 * s]], { w: 4 * s, color: PAL.carbon, temblor: 0.2, clave: k + 'rr' + wx });
  }
  recorta(elipse(225 * s, -105 * s, 14 * s, 12 * s, 0, 12), PAL.amarillo, { clave: k + 'faro', sombra: false });
  ctx.restore();
}

// ---------------------------------------------------------------- pantallas e interfaz
// pantalla(x, y, w, h, o): un móvil (por defecto), un portátil (tipo: 'portatil') o un monitor ('monitor'), con lo
// de dentro dibujado por o.dentro(bb) (recortado por el cristal). bb = { x0, y0, x1, y1 } del cristal.
// Lo de dentro se hace con ui.* (trozos de papel de colores, no píxeles): una pantalla es un collage como lo demás.
export function pantalla(x, y, w, h, o = {}) {
  const k = o.clave ?? 'pantalla', tipo = o.tipo ?? 'movil', marco = o.marco ?? PAL.carbon;
  if (tipo === 'portatil') {
    recorta([[x - w * 0.6, y + h / 2], [x + w * 0.6, y + h / 2], [x + w * 0.68, y + h / 2 + 50], [x - w * 0.68, y + h / 2 + 50]], PAL.gris, { clave: k + 'base' });
  }
  if (tipo === 'monitor') { recorta(rect(x - 26, y + h / 2, 52, 110, 6), marco, { clave: k + 'pie' }); recorta(elipse(x, y + h / 2 + 110, 120, 22, 0, 20), marco, { clave: k + 'pie2' }); }
  const bisel = tipo === 'movil' ? w * 0.06 : w * 0.035;
  recorta(rect(x - w / 2, y - h / 2, w, h, tipo === 'movil' ? w * 0.14 : 18), marco, { clave: k + 'm', sb: 16, sy: 10 });
  const bb = { x0: x - w / 2 + bisel, y0: y - h / 2 + bisel * (tipo === 'movil' ? 1.8 : 1), x1: x + w / 2 - bisel, y1: y + h / 2 - bisel * (tipo === 'movil' ? 1.8 : 1) };
  recorta(rect(bb.x0, bb.y0, bb.x1 - bb.x0, bb.y1 - bb.y0, tipo === 'movil' ? w * 0.07 : 6), o.fondo ?? PAL.papel, { clave: k + 'c', sombra: false, grano: 0.5, rasgado: 0.4, temblor: 0.5, dentro: o.dentro ? () => o.dentro(bb) : null });
  // el brillo del cristal
  const ctx = E.ctx; ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(bb.x0, bb.y0); ctx.lineTo(bb.x0 + (bb.x1 - bb.x0) * 0.45, bb.y0); ctx.lineTo(bb.x0, bb.y0 + (bb.y1 - bb.y0) * 0.35); ctx.closePath(); ctx.fill(); ctx.restore();
  if (tipo === 'movil') recorta(rect(x - w * 0.12, y - h / 2 + bisel * 0.6, w * 0.24, bisel * 0.6, bisel * 0.3), '#1c1a20', { clave: k + 'isla', sombra: false, grano: false });
  return bb;
}
// lo de dentro de una pantalla: trozos de papel de colores, sin texto pequeño (en un móvil no se leería)
export const ui = {
  // la barra de arriba de una app, con un título
  cabecera(bb, texto, color = PAL.azul, o = {}) { const h = o.alto ?? 110; recorta(rect(bb.x0 - 10, bb.y0 - 10, bb.x1 - bb.x0 + 20, h + 10, 0), color, { clave: 'uicab' + texto, sb: 6, sy: 4, rasgado: 0.8 }); if (texto) escribe(texto, (bb.x0 + bb.x1) / 2, bb.y0 + h * 0.62, o.tam ?? 44, PAL.papel, { alinea: 'centro', clave: 'uict' + texto }); return bb.y0 + h; },
  // una tarjeta: un rectángulo de papel con una «foto» (un cuadro de color) y dos rayas de texto
  tarjeta(x, y, w, h, color = PAL.menta, o = {}) { const k = o.clave ?? 'uitar' + Math.round(x) + Math.round(y); recorta(rect(x, y, w, h, 10), PAL.papel, { clave: k, sb: 8, sy: 5 }); recorta(rect(x + 14, y + 14, h - 28, h - 28, 8), color, { clave: k + 'f', sombra: false }); for (let i = 0; i < 2; i++) recorta(rect(x + h, y + h * (0.3 + i * 0.28), (w - h - 20) * (i ? 0.6 : 0.9), h * 0.12, 4), i ? '#d9d0bd' : '#b8ad97', { clave: k + 'r' + i, sombra: false, grano: false }); },
  // un botón grande con su palabra (pulsado: de 0 a 1, se hunde)
  boton(texto, x, y, w, h, color = PAL.verde, o = {}) { const p = clamp(o.pulsado ?? 0), k = o.clave ?? 'uibot' + texto; recorta(rect(x - w / 2, y - h / 2 + p * 6, w, h, h / 2), color, { clave: k, sb: 10 - p * 8, sy: 7 - p * 5 }); escribe(texto, x, y + h * 0.18 + p * 6, o.tam ?? h * 0.48, PAL.papel, { alinea: 'centro', clave: k + 't' }); },
  // una fila de lista: un círculo y una raya (para «muchas cosas en una lista»)
  fila(x, y, w, color = PAL.rosa, k = 'uifila') { recorta(elipse(x + 30, y, 26, 26, 0, 16), color, { clave: k + 'c', sb: 4 }); recorta(rect(x + 76, y - 12, w - 90, 24, 6), '#d9d0bd', { clave: k + 'r', sombra: false, grano: false }); },
  // un aviso que cae desde arriba (con t0: entra en t0)
  aviso(bb, texto, t0, color = PAL.papel) { const k = clamp((E.TT - t0) / 0.3); if (k <= 0) return; const h = 120, y = bb.y0 + 20 - (1 - (1 - (1 - k) ** 3)) * 160; recorta(rect(bb.x0 + 18, y, bb.x1 - bb.x0 - 36, h, 22), color, { clave: 'uiav' + texto, sb: 14, sy: 9 }); recorta(elipse(bb.x0 + 80, y + h / 2, 30, 30, 0, 16), PAL.naranja, { clave: 'uiavi' + texto, sombra: false }); escribe(texto, bb.x0 + 130, y + h * 0.62, 40, PAL.tinta, { clave: 'uiavt' + texto }); },
  // un cursor de flecha (de papel negro con canto blanco)
  cursor(x, y, s = 1) { recorta([[x, y], [x, y + 70 * s], [x + 18 * s, y + 54 * s], [x + 32 * s, y + 84 * s], [x + 44 * s, y + 78 * s], [x + 30 * s, y + 50 * s], [x + 54 * s, y + 50 * s]], PAL.tinta, { clave: 'uicur', borde: PAL.papel, bw: 4, sb: 6 }); },
};

// ---------------------------------------------------------------- lupa (para mirar lo pequeño o lo de dentro)
// lupa(x, y, r, dentro, o): un aro de papel con mango; lo de dentro (dentro(), en coordenadas del mundo, ampliado) se
// ve por una ventana rasgada. o.s escala (aparece), o.mango ángulo del mango
export function lupa(x, y, r, dentro, o = {}) {
  const ctx = E.ctx, s = o.s ?? 1; if (s <= 0.01) return; const k = o.clave ?? 'lupa', a = o.mango ?? 0.8;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-x, -y);
  recorta(capsula(x + Math.cos(a) * r * 1.05, y + Math.sin(a) * r * 1.05, x + Math.cos(a) * r * 1.85, y + Math.sin(a) * r * 1.85, r * 0.26), PAL.maderaO, { clave: k + 'mg' });
  recorta(elipse(x, y, r * 1.12, r * 1.12, 0, 40), o.aro ?? PAL.carbon, { clave: k + 'a', sb: 14, sy: 9 });
  ventanaRasgada(elipse(x, y, r, r, 0, 40), k + 'v', () => { ctx.fillStyle = o.fondo ?? PAL.papel; ctx.fillRect(x - r * 1.2, y - r * 1.2, r * 2.4, r * 2.4); dentro && dentro(); }, { rasgado: 0.6, canto: '#dfe9ef', cw: 5 });
  ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x - r * 0.35, y - r * 0.4, r * 0.35, r * 0.18, -0.6, 0, TAU); ctx.fill(); ctx.restore();
  ctx.restore();
}
