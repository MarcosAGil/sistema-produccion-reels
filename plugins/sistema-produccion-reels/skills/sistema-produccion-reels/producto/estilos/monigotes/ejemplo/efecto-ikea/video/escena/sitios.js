// ---------- los sitios: fondos enteros, con luz y profundidad, para cualquier tema ----------
// Cada sitio se dibuja en coordenadas del mundo (1080 × 1920 de base, pero se pasa de los bordes para que la cámara
// pueda moverse y acercarse) y devuelve dónde está su suelo, para poner encima a la gente y las cosas.
// Se usan después de applyCam(ctx, cam, profundidad): lo lejano con menos profundidad (se mueve menos) da paralaje.

const PARED = { crema: '#f6e7c8', menta: '#cfeee0', cielo: '#cfe6f7', melocoton: '#ffd9b8', lila: '#e4d8f5', amarillo: '#fff0a8' };

// una habitación vista de frente: la pared del fondo, el rodapié y el suelo en perspectiva.
// o: { pared, suelo: 'madera'|'baldosa'|'moqueta', sueloCol, base (y del rodapié, 1250), fuga ([x, y] del punto de
//      fuga), ventana: [x, y, w, h] (con cielo y la luz que entra), luz (0..1, la mancha de sol en el suelo), papel }
function habitacion(ctx, t, o = {}) {
  const base = o.base || 1250, pared = o.pared || PARED.crema, X0 = -900, X1 = 1980;
  const fx = o.fuga ? o.fuga[0] : 540, fy = o.fuga ? o.fuga[1] : base - 420;
  // la pared: degradado de la luz y un papel pintado suave
  const g = ctx.createLinearGradient(0, -400, 0, base); g.addColorStop(0, mix(pared, '#ffffff', .25)); g.addColorStop(1, mix(pared, '#5a3a4a', .12));
  ctx.fillStyle = g; ctx.fillRect(X0, -1200, X1 - X0, base + 1200);
  ctx.save(); ctx.globalAlpha = .1; ctx.strokeStyle = mix(pared, '#7a5040', .6); ctx.lineWidth = 6;
  if ((o.papel || 'rayas') === 'rayas') for (let x = X0; x < X1; x += 90) line(ctx, x, -1200, x, base, 6, ctx.strokeStyle);
  else { ctx.fillStyle = mix(pared, '#7a5040', .6); for (let y = -1100; y < base; y += 110) for (let x = X0 + ((y / 110) % 2) * 55; x < X1; x += 110) { circle(ctx, x, y, 7); ctx.fill(); } }
  ctx.restore();
  if (o.ventana) ventana(ctx, t, ...o.ventana);
  // el suelo
  const sc = o.sueloCol || { madera: '#c98b52', baldosa: '#e9e2d6', moqueta: '#7c6fc4' }[o.suelo || 'madera'];
  const gs = ctx.createLinearGradient(0, base, 0, base + 900); gs.addColorStop(0, mix(sc, '#2a1a20', .18)); gs.addColorStop(1, mix(sc, '#ffffff', .1));
  ctx.fillStyle = gs; ctx.fillRect(X0, base, X1 - X0, 2400);
  const bajo = base + 2400;
  if ((o.suelo || 'madera') === 'madera') {
    for (let i = -14; i <= 14; i++) { const bx = fx + i * 230, k = (base - fy) / (bajo - fy); line(ctx, fx + (bx - fx) * k, base, bx, bajo, 4, mix(sc, '#3a2010', .45)); }
    for (let j = 1; j < 12; j++) { const y = base + Math.pow(j / 12, 1.8) * 2400; for (let i = -10; i <= 10; i++) { const x = fx + (i * 300 + (j % 2) * 150) * (y - fy) / (bajo - fy); line(ctx, x, y, x, y + 10 + j * 3, 3, mix(sc, '#3a2010', .4)); } }
  } else if (o.suelo === 'baldosa') {
    for (let i = -14; i <= 14; i++) { const bx = fx + i * 260, k = (base - fy) / (bajo - fy); line(ctx, fx + (bx - fx) * k, base, bx, bajo, 3, mix(sc, '#5a4a40', .35)); }
    for (let j = 1; j < 14; j++) { const y = base + Math.pow(j / 14, 1.9) * 2400; line(ctx, X0, y, X1, y, 3, mix(sc, '#5a4a40', .35)); }
  } else {
    const R = rng(4); ctx.fillStyle = mix(sc, '#ffffff', .15); for (let i = 0; i < 260; i++) { circle(ctx, X0 + R() * (X1 - X0), base + R() * 1200, 2 + R() * 3); ctx.fill(); }
  }
  // la luz de la ventana en el suelo
  if (o.ventana && (o.luz == null || o.luz > 0)) {
    const [vx, vy, vw] = o.ventana, a = o.luz == null ? 1 : o.luz;
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = .35 * a;
    path(ctx, [[vx + 40, base + 10], [vx + vw - 40, base + 10], [vx + vw * 1.7, base + 900], [vx + vw * .3, base + 900]]); ctx.fillStyle = '#fff3c4'; ctx.fill(); ctx.restore();
  }
  // el rodapié y la sombra del rincón
  rrect(ctx, X0, base - 36, X1 - X0, 42, 0); fillStroke(ctx, mix(pared, '#ffffff', .6), 5);
  ctx.fillStyle = 'rgba(40,20,30,.18)'; ctx.fillRect(X0, base + 6, X1 - X0, 22);
  return { base, fuga: [fx, fy] };
}
// una ventana con su cielo y una nube que pasa
function ventana(ctx, t, x, y, w, h, cielo = ['#5ab8f0', '#d4f0ff']) {
  rrect(ctx, x - 22, y - 22, w + 44, h + 44, 14); fillStroke(ctx, '#fbf8f2', 6);
  ctx.save(); rrect(ctx, x, y, w, h, 6); ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, cielo[0]); g.addColorStop(1, cielo[1]); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  drawCloud(ctx, x + ((t * 18) % (w + 300)) - 100, y + h * .35, w * .16, 3);
  ctx.fillStyle = 'rgba(255,255,255,.3)'; path(ctx, [[x + w * .1, y], [x + w * .35, y], [x + w * .05, y + h], [x - w * .2, y + h]]); ctx.fill();
  ctx.restore();
  rrect(ctx, x, y, w, h, 6); fillStroke(ctx, null, 6);
  line(ctx, x + w / 2, y, x + w / 2, y + h, 12, '#fbf8f2'); line(ctx, x, y + h / 2, x + w, y + h / 2, 12, '#fbf8f2');
  line(ctx, x + w / 2, y, x + w / 2, y + h, 3, INK);
  rrect(ctx, x - 40, y + h + 14, w + 80, 26, 8); fillStroke(ctx, '#fbf8f2', 5); // el alféizar
}

// el salón: sofá, alfombra, planta, lámpara de pie y ventana. o: lo de habitacion + { sofa (color), alfombra (color) }
function salon(ctx, t, o = {}) {
  const r = habitacion(ctx, t, Object.assign({ pared: PARED.melocoton, ventana: [620, 330, 330, 420], suelo: 'madera' }, o));
  const b = r.base;
  drawCuadro(ctx, 210, 470, 220, 170, '#5ab8f0');
  drawLamparaPie(ctx, 960, b + 40, 1, o.lampara);
  drawSofa(ctx, 330, b + 60, 1, o.sofa || '#3fa35b');
  ellipse(ctx, 540, b + 420, 620, 120); fillStroke(ctx, o.alfombra || '#e85d9a', 6);
  ellipse(ctx, 540, b + 420, 470, 85); ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.stroke();
  drawPlanta(ctx, -60, b + 120, 1.2, t);
  return r;
}
// la cocina: azulejos, encimera con muebles y la nevera
function cocina(ctx, t, o = {}) {
  const r = habitacion(ctx, t, Object.assign({ pared: '#e8f4f0', suelo: 'baldosa', base: 1300, ventana: [380, 300, 320, 330] }, o));
  ctx.save(); ctx.globalAlpha = .5; for (let y = 700; y < 1000; y += 60) for (let x = -900; x < 1980; x += 60) { rrect(ctx, x + 3, y + 3, 54, 54, 6); ctx.strokeStyle = '#9ccfc2'; ctx.lineWidth = 3; ctx.stroke(); } ctx.restore();
  rrect(ctx, -900, 980, 2880, 40, 6); fillStroke(ctx, '#f2ece2', 6); // la encimera
  for (let x = -840; x < 1900; x += 260) { rrect(ctx, x, 1022, 250, 270, 10); fillStroke(ctx, o.muebles || '#f08a3a', 6); rrect(ctx, x + 105, 1050, 40, 14, 6); fillStroke(ctx, '#f6f1e8', 4); }
  ctx.fillStyle = 'rgba(40,20,30,.15)'; ctx.fillRect(-900, 1022, 2880, 30);
  // la nevera
  rrect(ctx, 860, 380, 300, 920, 30); fillStroke(ctx, '#f4f6f8', 7);
  line(ctx, 860, 720, 1160, 720, 6); rrect(ctx, 885, 560, 18, 120, 8); fillStroke(ctx, '#b9c2cc', 4); rrect(ctx, 885, 760, 18, 160, 8); fillStroke(ctx, '#b9c2cc', 4);
  ctx.fillStyle = 'rgba(80,100,130,.12)'; ctx.fillRect(1060, 384, 96, 912);
  return r;
}
// un laboratorio o un aula: pizarra, una mesa larga, estanterías con frascos. o: { pizarra: (ctx, x, y, w, h) => {} }
function laboratorio(ctx, t, o = {}) {
  const r = habitacion(ctx, t, Object.assign({ pared: PARED.menta, suelo: 'baldosa', sueloCol: '#d9e4ea', papel: 'puntos' }, o));
  const px = 150, py = 330, pw = 780, ph = 480;
  rrect(ctx, px - 24, py - 24, pw + 48, ph + 48, 12); fillStroke(ctx, '#b47a43', 6);
  rrect(ctx, px, py, pw, ph, 6); fillStroke(ctx, '#2f5a4a', 5);
  ctx.save(); rrect(ctx, px, py, pw, ph, 6); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fillRect(px, py, pw * .4, ph);
  if (o.pizarra) o.pizarra(ctx, px, py, pw, ph);
  ctx.restore();
  rrect(ctx, px - 10, py + ph + 18, pw + 20, 20, 6); fillStroke(ctx, '#b47a43', 5);
  for (const [x, c] of [[-300, '#e0392f'], [-200, '#2fb3b0'], [1300, '#f2b52a'], [1400, '#7a4bc4']]) drawFrasco(ctx, x, 1000, 1, c, t);
  return r;
}
// un escenario: telón, suelo de tablas y focos. o: { focos: [[x, a], ...] (dónde apunta cada foco y cuánto se enciende), telon }
function escenario(ctx, t, o = {}) {
  const base = o.base || 1300;
  const g = ctx.createRadialGradient(540, 700, 100, 540, 700, 1300); g.addColorStop(0, '#5a2a5a'); g.addColorStop(1, '#1d0f24');
  ctx.fillStyle = g; ctx.fillRect(-900, -1200, 2880, base + 1200);
  const tc = o.telon || '#c62d3a';
  for (let x = -900; x < 1980; x += 120) { rrect(ctx, x, -1200, 120, base + 1180, 50); const gg = ctx.createLinearGradient(x, 0, x + 120, 0); gg.addColorStop(0, mix(tc, '#000000', .35)); gg.addColorStop(.45, mix(tc, '#ffffff', .12)); gg.addColorStop(1, mix(tc, '#000000', .45)); ctx.fillStyle = gg; ctx.fill(); }
  ctx.save(); ctx.globalAlpha = .9; ctx.fillStyle = 'rgba(25,10,30,.55)'; ctx.fillRect(-60, -1200, 1200, base + 1200); ctx.restore(); // el hueco del telón abierto
  rrect(ctx, -900, -1200, 2880, 1350, 0); const gv = ctx.createLinearGradient(0, -200, 0, 150); gv.addColorStop(0, mix(tc, '#000', .3)); gv.addColorStop(1, tc); ctx.fillStyle = gv; ctx.fill();
  for (let x = -900; x < 1980; x += 160) { ctx.beginPath(); ctx.arc(x + 80, 150, 80, 0, Math.PI); ctx.fillStyle = mix(tc, '#000', .25); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); }
  line(ctx, -900, 150, 1980, 150, 18, '#e8c04a');
  const gs = ctx.createLinearGradient(0, base, 0, base + 800); gs.addColorStop(0, '#7a4521'); gs.addColorStop(1, '#c98b52'); ctx.fillStyle = gs; ctx.fillRect(-900, base, 2880, 2000);
  for (let i = -12; i <= 12; i++) line(ctx, 540 + i * 70, base, 540 + i * 300, base + 2000, 4, '#5a3018');
  rrect(ctx, -900, base - 10, 2880, 26, 0); fillStroke(ctx, '#9a5a2a', 5);
  for (const [x, a] of o.focos || [[540, 1]]) foco(ctx, x, -300, x, base + 200, a);
  return { base };
}
// un cono de luz que baja de (x0, y0) a un círculo en el suelo (x1, y1); a: cuánto se enciende
function foco(ctx, x0, y0, x1, y1, a = 1, ancho = 300, col = '255,240,190') {
  if (a <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, `rgba(${col},${.05 * a})`); g.addColorStop(1, `rgba(${col},${.3 * a})`);
  path(ctx, [[x0 - 30, y0], [x0 + 30, y0], [x1 + ancho, y1], [x1 - ancho, y1]]); ctx.fillStyle = g; ctx.fill();
  ellipse(ctx, x1, y1, ancho, ancho * .22); ctx.fillStyle = `rgba(${col},${.35 * a})`; ctx.fill();
  ctx.restore();
}
// una calle: cielo, una fila de casas con ventanas y toldos, la acera y la calzada. o: { base, cielo, sol }
function calle(ctx, t, o = {}, cam) {
  const base = o.base || 1350;
  drawSky(ctx, '#45a8ec', '#cfeefc', -600, base);
  if (o.sol !== false) drawSun(ctx, 860, 160, 80, t, .8);
  drawCloud(ctx, 120 + t * 8, 300, 110, 1); drawCloud(ctx, 760 + t * 5, 180, 80, 2);
  const R = rng(o.semilla || 8), cols = ['#f08a3a', '#f6d36b', '#e85d9a', '#7ccfa5', '#7fb6f0', '#c98bd6'];
  for (let x = -900, i = 0; x < 1980; i++) {
    const w = 260 + R() * 120, h = 520 + R() * 380, c = cols[i % cols.length];
    rrect(ctx, x, base - h, w, h + 20, 6); fillStroke(ctx, c, 6);
    ctx.save(); rrect(ctx, x, base - h, w, h, 6); ctx.clip(); ctx.fillStyle = 'rgba(40,20,40,.13)'; ctx.fillRect(x + w * .7, base - h, w, h); ctx.restore();
    rrect(ctx, x - 10, base - h - 26, w + 20, 34, 6); fillStroke(ctx, mix(c, '#000', .25), 5);
    for (let yy = base - h + 60; yy < base - 300; yy += 150) for (let xx = x + 34; xx < x + w - 80; xx += 100) { rrect(ctx, xx, yy, 60, 84, 6); fillStroke(ctx, '#bfe3f7', 4); line(ctx, xx + 30, yy, xx + 30, yy + 84, 3); }
    // la tienda de abajo con su toldo
    rrect(ctx, x + 30, base - 250, w - 60, 250, 4); fillStroke(ctx, '#3a3440', 5);
    rrect(ctx, x + 44, base - 230, w - 88, 170, 4); fillStroke(ctx, '#ffe9a8', 4);
    for (let k = 0; k < 6; k++) { const kx = x + 20 + k * (w - 40) / 6; path(ctx, [[kx, base - 300], [kx + (w - 40) / 6, base - 300], [kx + (w - 40) / 6, base - 250], [kx, base - 250]]); fillStroke(ctx, k % 2 ? '#fbf8f2' : mix(c, '#e0392f', .5), 4); }
    x += w;
  }
  ctx.fillStyle = '#cfc6b8'; ctx.fillRect(-900, base, 2880, 180); for (let x = -900; x < 1980; x += 140) line(ctx, x, base, x - 30, base + 180, 3, '#a89e90');
  rrect(ctx, -900, base + 170, 2880, 22, 0); fillStroke(ctx, '#e8e2d6', 4);
  ctx.fillStyle = '#5a5862'; ctx.fillRect(-900, base + 192, 2880, 2000);
  for (let x = -900; x < 1980; x += 260) { rrect(ctx, x, base + 420, 140, 20, 8); ctx.fillStyle = '#f4f1ea'; ctx.fill(); }
  return { base, acera: base + 120 };
}
// el campo: cielo, sol, colinas, árboles y hierba
function campo(ctx, t, o = {}) {
  const base = o.base || 1250;
  drawSky(ctx, '#3ea6ee', '#d9f2fb', -600, base);
  if (o.sol !== false) drawSun(ctx, 820, 260, 90, t, 1);
  drawCloud(ctx, 160 + t * 6, 330, 120, 1); drawCloud(ctx, 760 + t * 4, 210, 90, 2);
  for (const [cx, r, c] of [[-200, 900, '#8fd07a'], [700, 1100, '#7cc46a'], [1500, 800, '#8fd07a']]) { ellipse(ctx, cx, base + 120, r, 420); fillStroke(ctx, c, 6); }
  for (const [x, s] of [[-80, .8], [120, 1], [900, .9], [1150, .75]]) drawArbol(ctx, x, base + 60, s, t);
  const g = ctx.createLinearGradient(0, base, 0, base + 900); g.addColorStop(0, '#5fb35a'); g.addColorStop(1, '#86d06e'); ctx.fillStyle = g; ctx.fillRect(-900, base + 40, 2880, 2400);
  line(ctx, -900, base + 40, 1980, base + 40, 6);
  const R = rng(12); for (let i = 0; i < 140; i++) { const x = -800 + R() * 2700, y = base + 80 + R() * R() * 900, s = 8 + (y - base) * .03; ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x, y - s * 2.2); ctx.lineTo(x + s, y); ctx.strokeStyle = '#3f8f45'; ctx.lineWidth = 3; ctx.stroke(); }
  return { base: base + 40 };
}
// un fondo de rayos que giran, para lo que se explica fuera de un sitio (una idea, una cifra, un antes y un después)
function fondoRayos(ctx, t, c1 = '#ffd23a', c2 = '#ffb22a', cx = 540, cy = 900, vel = .15) {
  // en coordenadas del mundo (va después de applyCam, como los demás sitios): se pasa de los bordes de sobra
  ctx.save();
  ctx.fillStyle = c2; ctx.fillRect(-1500, -1500, 4080, 4920);
  ctx.translate(cx, cy); ctx.rotate(t * vel);
  for (let i = 0; i < 18; i++) { ctx.rotate(TAU / 18); path(ctx, [[0, 0], [-260, 3200], [260, 3200]]); ctx.fillStyle = c1; ctx.fill(); }
  ctx.restore();
  const g = ctx.createRadialGradient(cx, cy, 100, cx, cy, 1300); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(120,40,0,.25)'); ctx.fillStyle = g; ctx.fillRect(-1500, -1500, 4080, 4920);
}

// ---------- el súper (de la muestra de la leche): pasillo en perspectiva, estantería de frente, nevera, carro ----------
const PROD = ['#e0392f', '#f2b52a', '#3fa35b', '#2f63c9', '#7a4bc4', '#f08a3a', '#e85d9a', '#2fb3b0'];
const quad = (q, u, v) => [lerp(lerp(q[0][0], q[2][0], u), lerp(q[1][0], q[3][0], u), v), lerp(lerp(q[0][1], q[2][1], u), lerp(q[1][1], q[3][1], u), v)];
const prof = d => d * 1.6 / (d + .6); // la profundidad de verdad (0 cerca, 1 al fondo) a la del dibujo: lo lejano se aprieta
function drawMilk(ctx, x, y, s, label = false) {
  const h = s * 1.9;
  path(ctx, [[x - s / 2, y], [x + s / 2, y], [x + s / 2, y - h * .72], [x, y - h * .9], [x - s / 2, y - h * .72]]); fillStroke(ctx, '#ffffff', Math.max(1.5, s * .07));
  path(ctx, [[x - s / 2, y - h * .72], [x, y - h * .9], [x + s / 2, y - h * .72]], false); fillStroke(ctx, null, Math.max(1.5, s * .07));
  rrect(ctx, x - s * .14, y - h * 1.02, s * .28, h * .14, s * .05); fillStroke(ctx, '#2f63c9', Math.max(1, s * .05));
  ctx.save(); path(ctx, [[x - s / 2, y], [x + s / 2, y], [x + s / 2, y - h * .5], [x - s / 2, y - h * .5]]); ctx.fillStyle = '#4a86d8'; ctx.fill(); ctx.restore();
  if (label) text(ctx, 'LECHE', x, y - h * .3, s * .26, '#fff', INK, 0, 'Poppins', 700);
}
function drawMilkFridge(ctx, x0, y0, x1, y1, glow = 0, frost = 0) {
  const w = x1 - x0, h = y1 - y0;
  rrect(ctx, x0, y0, w, h, w * .03); fillStroke(ctx, '#dfeef7', Math.max(3, w * .012));
  ctx.save(); rrect(ctx, x0, y0, w, h, w * .03); ctx.clip();
  const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#f4fbff'); g.addColorStop(1, '#bcdcef'); ctx.fillStyle = g; ctx.fillRect(x0, y0, w, h);
  for (let r = 0; r < 3; r++) { const by = y0 + h * (.3 + r * .27); line(ctx, x0, by, x1, by, Math.max(2, w * .01), '#8fb7cf'); for (let i = 0; i < 7; i++) drawMilk(ctx, x0 + w * (.1 + i * .133), by - 2, w * .055); }
  for (let i = 1; i < 3; i++) line(ctx, x0 + w * i / 3, y0, x0 + w * i / 3, y1, Math.max(2, w * .012), '#7fa6bd');
  ctx.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x0 + w * (i / 3 + .04), y0); ctx.lineTo(x0 + w * (i / 3 + .12), y0); ctx.lineTo(x0 + w * (i / 3 + .02), y1); ctx.lineTo(x0 + w * (i / 3 - .06), y1); ctx.fill(); }
  if (frost > 0) { ctx.fillStyle = `rgba(235,248,255,${.55 * frost})`; ctx.fillRect(x0, y0, w, h); }
  ctx.restore();
  rrect(ctx, x0, y0, w, h, w * .03); fillStroke(ctx, null, Math.max(3, w * .012));
  if (glow > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const gg = ctx.createRadialGradient((x0 + x1) / 2, (y0 + y1) / 2, 0, (x0 + x1) / 2, (y0 + y1) / 2, w * 1.1); gg.addColorStop(0, `rgba(170,225,255,${.7 * glow})`); gg.addColorStop(1, 'rgba(170,225,255,0)'); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc((x0 + x1) / 2, (y0 + y1) / 2, w * 1.1, 0, TAU); ctx.fill(); ctx.restore(); }
}
function aisleSide(ctx, side, F, seed) {
  const mx = x => side < 0 ? x : W - x;
  const q = [[mx(-60), 170], [mx(-60), 1720], [mx(F.x0), F.y0], [mx(F.x0), F.y1]];
  path(ctx, [q[0], q[2], q[3], q[1]]); fillStroke(ctx, '#f3ede2', 6);
  const R = rng(seed);
  for (let r = 0; r < 4; r++) {
    const v0 = .07 + r * .235, v1 = v0 + .17;
    for (let i = 0; i < 16; i++) { const u0 = prof(i / 16), u1 = prof((i + .78) / 16), col = PROD[Math.floor(R() * PROD.length)], tall = .55 + R() * .45; path(ctx, [quad(q, u0, v1 - (v1 - v0) * tall), quad(q, u1, v1 - (v1 - v0) * tall), quad(q, u1, v1), quad(q, u0, v1)]); fillStroke(ctx, col, Math.max(1.5, 4 * (1 - u0))); }
    const a = quad(q, 0, v1 + .012), b = quad(q, 1, v1 + .012); line(ctx, a[0], a[1], b[0], b[1], 9, '#9a8f80');
  }
  path(ctx, [q[0], q[2], q[3], q[1]]); fillStroke(ctx, null, 6);
}
// el pasillo del súper; o.far 0..1 lo estira (el fondo se va lejos), o.glow ilumina la nevera del fondo
function drawAisle(ctx, t, o = {}) {
  const far = o.far || 0, vx = 540, vy = 760, s = lerp(1, .38, far);
  const F = { x0: lerp(vx, 370, s), y0: lerp(vy, 560, s), y1: lerp(vy, 930, s) };
  ctx.fillStyle = '#fbf8f2'; ctx.fillRect(-200, -200, W + 400, H + 400);
  path(ctx, [[-60, 170], [W + 60, 170], [W - F.x0, F.y0], [F.x0, F.y0]]); fillStroke(ctx, '#fffdf8', 0);
  for (let k = 0; k < 6; k++) { const u = prof(k / 6 + .04), a = quad([[300, 90], [300, 90], [F.x0 + (540 - F.x0) * .4, F.y0 - 10], [F.x0 + (540 - F.x0) * .4, F.y0 - 10]], u, 0), b = [W - a[0], a[1]]; line(ctx, a[0], a[1], b[0], b[1], Math.max(3, 14 * (1 - u)), '#fff6c9'); }
  path(ctx, [[-60, 1720], [W + 60, 1720], [W - F.x0, F.y1], [F.x0, F.y1]]); fillStroke(ctx, '#e7dfd2', 0);
  ctx.fillStyle = '#e7dfd2'; ctx.fillRect(-200, 1715, W + 400, 600);
  for (let k = 1; k < 9; k++) { const u = prof(k / 9), y = lerp(1720, F.y1, u), x = lerp(-60, F.x0, u); line(ctx, x, y, W - x, y, 3, 'rgba(120,100,80,.22)'); }
  for (let k = -3; k <= 3; k++) line(ctx, 540 + k * 260, 1900, 540 + k * (W / 2 - F.x0) / 3.2, F.y1, 3, 'rgba(120,100,80,.18)');
  ctx.fillStyle = '#efe6d8'; ctx.fillRect(F.x0, F.y0, W - 2 * F.x0, F.y1 - F.y0);
  drawMilkFridge(ctx, F.x0 + 6, F.y0 + (F.y1 - F.y0) * .08, W - F.x0 - 6, F.y1 - 4, o.glow || 0);
  aisleSide(ctx, -1, F, 7); aisleSide(ctx, 1, F, 19);
  return F;
}
// una estantería del súper vista de frente, que pasa de derecha a izquierda (off: cuánto se ha movido)
function shelfFlat(ctx, off, y0 = 330, y1 = 1450) {
  ctx.fillStyle = '#fbf8f2'; ctx.fillRect(-200, -200, W + 400, H + 400);
  const R = rng(9), cols = [];
  for (let i = 0; i < 60; i++) cols.push([PROD[Math.floor(R() * PROD.length)], .55 + R() * .45]);
  const bw = 120, rows = 4, rh = (y1 - y0) / rows;
  for (let r = 0; r < rows; r++) {
    const by = y0 + (r + 1) * rh - 18;
    for (let i = -2; i < 14; i++) { const k = Math.floor(off / bw), x = (i * bw) - (off % bw), c = cols[(((i + k + r * 7) % 60) + 60) % 60], h = (rh - 40) * c[1]; rrect(ctx, x + 10, by - h, bw - 20, h, 10); fillStroke(ctx, c[0], 5); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x + 20, by - h * .7, bw - 40, h * .22); }
    line(ctx, -100, by + 4, W + 100, by + 4, 12, '#9a8f80');
  }
  ctx.fillStyle = '#e7dfd2'; ctx.fillRect(-200, y1, W + 400, H); line(ctx, -200, y1, W + 200, y1, 6, INK);
}
