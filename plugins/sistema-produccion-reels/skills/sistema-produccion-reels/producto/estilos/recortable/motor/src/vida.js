// vida.js: LOS DETALLES DE VIDA. Cada cuadro de recortable lleva tres o más cosas pequeñas que no cuentan la historia
// pero hacen que el mundo esté vivo: pájaros en un cable, nieve o confeti que cae, banderines, hojas, destellos, una
// polilla en la lámpara. Se mueven solas (con el paso), siempre con semilla.
import { E, W, H, TAU, azar, elipse, rect, capsula, poligono, mod, onda, clamp, curva } from './base.js';
import { PAL, recorta, tinta, punto } from './papel.js';
import { pajaro } from './figuras.js';

// un cable de luz que cuelga de (x1, y1) a (x2, y2), con n pájaros posados que se mueven un poco
export function cable(x1, y1, x2, y2, n = 3, o = {}) {
  const k = o.clave ?? 'cable', P = [], comba = o.comba ?? 60;
  for (let i = 0; i <= 12; i++) { const u = i / 12; P.push([x1 + (x2 - x1) * u, y1 + (y2 - y1) * u + Math.sin(u * Math.PI) * comba]); }
  tinta(P, { w: 3, color: PAL.carbon, temblor: 0.6, clave: k });
  const R = azar('cab', k);
  for (let i = 0; i < n; i++) { const u = 0.2 + i * 0.12 + R.r(0, 0.05), px = x1 + (x2 - x1) * u, py = y1 + (y2 - y1) * u + Math.sin(u * Math.PI) * comba; pajaro(px, py - ((E.B + i * 7) % 23 === 0 ? 6 : 0), 1, o.color ?? '#5a6a86', { clave: k + 'p' + i, flip: R.f() < 0.3 ? -1 : 1 }); }
}
// lo que cae (nieve, hojas, confeti, pétalos): n trozos en la caja [x0, y0, x1, y1], a vel px por segundo
//   tipo 'nieve' (puntos blancos), 'confeti' (tiras de colores que giran), 'hojas', 'estrellas' (destellos quietos que laten)
export function cae(tipo = 'nieve', n = 120, o = {}) {
  const ctx = E.ctx, [x0, y0, x1, y1] = o.caja ?? [-20, 0, W + 20, H], alto = y1 - y0, R = azar('cae', tipo, o.clave ?? '');
  const cols = o.colores ?? [PAL.amarillo, PAL.rosa, PAL.turquesa, PAL.morado, PAL.azul, PAL.verde];
  const t = o.t0 != null ? Math.max(0, E.TT - o.t0) : E.TT;
  for (let i = 0; i < n; i++) {
    const x = R.r(x0, x1), r = R.r(4, 13), vel = (o.vel ?? 60) * R.r(0.7, 1.3), base = R.r(0, alto);
    const y = o.t0 != null ? y0 - 40 + base * 0.15 + t * vel * 2.2 : y0 + mod(base + t * vel, alto);
    if (o.t0 != null && y > y1 + 40) continue;
    const xx = x + Math.sin(t * 1.3 + i) * 14;
    if (tipo === 'nieve') { ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.beginPath(); ctx.arc(xx, y, r * 0.8, 0, TAU); ctx.fill(); }
    else if (tipo === 'confeti') { ctx.save(); ctx.translate(xx, y); ctx.rotate(t * 4 + i); ctx.scale(1, Math.cos(t * 6 + i)); ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(-r, -r * 0.4, r * 2, r * 0.8); ctx.restore(); }
    else if (tipo === 'hojas') recorta(elipse(xx, y, r * 1.6, r * 0.8, t * 2 + i, 12), o.colores ? cols[i % cols.length] : (i % 2 ? PAL.mostaza : PAL.verde), { clave: 'hoja' + i, sb: 4, sy: 3, grano: false });
    else if (tipo === 'estrellas') destello(x, base + y0, r * (0.6 + 0.4 * ((E.B + i) % 3 === 0 ? 1 : 0.6)), o.color ?? '#fff3c4');
  }
}
// un destello de cuatro puntas (brillo, magia, «¡esto!»)
export function destello(x, y, s, c = '#fff8dc') { const ctx = E.ctx; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x, y, x + s, y); ctx.quadraticCurveTo(x, y, x, y + s); ctx.quadraticCurveTo(x, y, x - s, y); ctx.quadraticCurveTo(x, y, x, y - s); ctx.fill(); }
// unos cuantos destellos alrededor de algo que acaba de aparecer o que brilla (laten con el paso)
export function brillos(x, y, r, n = 4, clave = 'br') { const R = azar('brillos', clave); for (let i = 0; i < n; i++) { const a = R.r(0, TAU), d = r * R.r(0.8, 1.2); destello(x + Math.cos(a) * d, y + Math.sin(a) * d, R.r(10, 18) * (0.6 + 0.4 * ((E.B + i) % 2)), '#fff3c4'); } }
// una guirnalda de banderines de (x1, y1) a (x2, y2)
export function banderines(x1, y1, x2, y2, o = {}) {
  const k = o.clave ?? 'band', n = o.n ?? 9, comba = o.comba ?? 70, cols = o.colores ?? [PAL.rosa, PAL.amarillo, PAL.turquesa, PAL.morado, PAL.verde], P = [];
  for (let i = 0; i <= 12; i++) { const u = i / 12; P.push([x1 + (x2 - x1) * u, y1 + (y2 - y1) * u + Math.sin(u * Math.PI) * comba]); }
  tinta(P, { w: 3, color: PAL.tinta, temblor: 0.6, clave: k });
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = x1 + (x2 - x1) * u, y = y1 + (y2 - y1) * u + Math.sin(u * Math.PI) * comba, sw = onda(0.7, i) * 4; recorta([[x - 30, y], [x + 30, y], [x + sw, y + 70]], cols[i % cols.length], { clave: k + i, sb: 5, sy: 4 }); }
}
// el vapor o el humo que sube (de una taza, una chimenea, una idea que «echa humo»)
export function humo(x, y, s = 1, o = {}) {
  const R = azar('humo', o.clave ?? x);
  for (let i = 0; i < (o.n ?? 4); i++) { const u = mod(E.TT * 0.4 + i / (o.n ?? 4), 1), r = (20 + u * 50) * s; E.ctx.save(); E.ctx.globalAlpha = (1 - u) * 0.8; recorta(elipse(x + Math.sin(u * 5 + i) * 30 * s + R.n(10), y - u * 320 * s, r, r * 0.85, 0, 18), o.color ?? '#efe8dc', { clave: 'humo' + i, sombra: false, grano: false, luz: false }); E.ctx.restore(); }
}
// una polilla que da vueltas alrededor de una luz en (x, y)
export function polilla(x, y, clave = 'pol') {
  const ctx = E.ctx; ctx.save(); ctx.translate(x + Math.sin(E.TT * 5.3) * 30, y + Math.cos(E.TT * 4.1) * 18);
  recorta(elipse(-10, 0, 22, 12, 0.6, 14), '#d8d0c4', { clave: clave + '1', sb: 4 }); recorta(elipse(10, 4, 22, 12, -0.4, 14), '#cfc6b8', { clave: clave + '2', sb: 4 }); punto(2, 2, 5);
  ctx.restore();
}
// unas líneas de movimiento detrás de algo que se mueve en el ángulo a (rápido, viento, «zas»)
export function rapido(x, y, a = 0, largo = 120, n = 3, color = 'rgba(255,255,255,0.85)') {
  for (let i = 0; i < n; i++) { const off = (i - (n - 1) / 2) * 26, ox = -Math.sin(a) * off, oy = Math.cos(a) * off, L = largo * (i === 1 ? 1 : 0.7); tinta([[x + ox - Math.cos(a) * 20, y + oy - Math.sin(a) * 20], [x + ox - Math.cos(a) * (20 + L), y + oy - Math.sin(a) * (20 + L)]], { w: 6, color, clave: 'rap' + i, temblor: 0.8 }); }
}
// el golpe de algo que cae o choca: rayitas alrededor (t0: cuando; dura 0,3 s)
export function golpe(x, y, r, t0, color = PAL.tinta) {
  const k = clamp((E.TT - t0) / 0.3); if (E.TT < t0 || k >= 1) return; const R = azar('golpe', Math.round(x));
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + R.n(0.2), r0 = r * (0.8 + k * 0.4), r1 = r * (1.2 + k * 0.7); tinta([[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * r1, y + Math.sin(a) * r1]], { w: 5, color, clave: 'gol' + i, temblor: 0.4 }); }
}
