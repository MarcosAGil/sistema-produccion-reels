// ---------- las cosas: objetos de dibujos con contorno, su lado de sombra y su brillo ----------
// Todas se apoyan en (x, y) = el centro de su base (lo que toca el suelo o la mesa), salvo las que dicen otra cosa.
// Las medidas van en píxeles del mundo: para que algo tenga el tamaño de verdad, compáralo con el monigote
// (s = su alto: una mesa mide unos .42 s, una caja de mudanza .3 s, una taza .06 s).

// sombra de contacto bajo cualquier cosa
function sombra(ctx, x, y, w, a = .22) { ellipse(ctx, x, y, w / 2, w * .09); ctx.fillStyle = `rgba(40,20,30,${a})`; ctx.fill(); }
// el lado de sombra de una forma ya trazada (clip), de x0 hacia la derecha
function ladoSombra(ctx, forma, x0, ancho, a = .16) { ctx.save(); forma(); ctx.clip(); ctx.fillStyle = `rgba(40,15,40,${a})`; ctx.fillRect(x0, -5000, ancho, 10000); ctx.restore(); }

// una caja de cartón en tres cuartos: frente, lado y tapa. o: { col, abierta (0..1, las solapas), cinta, etiqueta,
// dibujo: (ctx, x, y, w, h) => {} (lo que lleva impreso en el frente), fondo (0..1, cuánto se ve el lado) }
function drawCaja(ctx, x, y, w, h, o = {}) {
  const c = o.col || '#d39a5b', d = w * (o.fondo == null ? .32 : o.fondo), dy = d * .55, lw = Math.max(3, w * .02);
  const x0 = x - w / 2, top = y - h;
  sombra(ctx, x + d * .4, y + 4, w + d);
  // el lado
  path(ctx, [[x0 + w, y], [x0 + w + d, y - dy], [x0 + w + d, top - dy], [x0 + w, top]]); fillStroke(ctx, mix(c, '#5a2a10', .3), lw);
  // la tapa (o el hueco si está abierta)
  const ab = o.abierta || 0;
  path(ctx, [[x0, top], [x0 + w, top], [x0 + w + d, top - dy], [x0 + d, top - dy]]); fillStroke(ctx, ab > 0 ? '#5a3a22' : mix(c, '#ffffff', .15), lw);
  if (ab > 0) {
    const a = ab * 2.2;
    for (const [px, py, qx, qy] of [[x0, top, x0 + d, top - dy], [x0 + w, top, x0 + w + d, top - dy]]) {
      const sd = px === x0 ? -1 : 1, lx = Math.sin(a) * w * .42 * sd, ly = -Math.cos(a) * w * .42 * .55 - Math.sin(a) * w * .05;
      path(ctx, [[px, py], [qx, qy], [qx + lx, qy + ly], [px + lx, py + ly]]); fillStroke(ctx, mix(c, '#ffffff', .1), lw);
    }
  } else if (o.cinta !== false) { path(ctx, [[x0 + w * .44, top], [x0 + w * .56, top], [x0 + w * .56 + d, top - dy], [x0 + w * .44 + d, top - dy]]); ctx.fillStyle = 'rgba(255,230,170,.7)'; ctx.fill(); }
  // el frente
  rrect(ctx, x0, top, w, h, 4); fillStroke(ctx, c, lw);
  ctx.save(); rrect(ctx, x0, top, w, h, 4); ctx.clip();
  ctx.fillStyle = 'rgba(255,240,210,.18)'; ctx.fillRect(x0, top, w * .18, h);
  ctx.strokeStyle = 'rgba(120,70,30,.25)'; ctx.lineWidth = 2; for (let k = 1; k < 6; k++) line(ctx, x0, top + h * k / 6, x0 + w, top + h * k / 6 + 3, 2, 'rgba(120,70,30,.12)');
  if (o.cinta !== false && !ab) { ctx.fillStyle = 'rgba(255,230,170,.7)'; ctx.fillRect(x0 + w * .44, top, w * .12, h * .3); }
  if (o.dibujo) o.dibujo(ctx, x0, top, w, h);
  if (o.etiqueta) text(ctx, o.etiqueta, x, top + h * .62, Math.min(h * .2, w * .14), '#4a2614', null, 0, 'Poppins', 700);
  ctx.restore();
  rrect(ctx, x0, top, w, h, 4); fillStroke(ctx, null, lw);
}
// el paquete plano de un mueble para montar: una caja baja y ancha con el dibujo del mueble y un muñequito
function drawPaquetePlano(ctx, x, y, w, h, o = {}) {
  drawCaja(ctx, x, y, w, h, Object.assign({ col: '#c98b52', fondo: .12, cinta: false, dibujo: (c, x0, t0, ww, hh) => {
    const s = hh * .7; rrect(c, x0 + ww * .12, t0 + hh * .15, s * .6, s, 4); c.lineWidth = Math.max(2, ww * .008); c.strokeStyle = '#4a2614'; c.stroke();
    for (let k = 1; k < 4; k++) line(c, x0 + ww * .12, t0 + hh * .15 + s * k / 4, x0 + ww * .12 + s * .6, t0 + hh * .15 + s * k / 4, Math.max(2, ww * .006), '#4a2614');
    circle(c, x0 + ww * .82, t0 + hh * .35, hh * .1); c.stroke(); line(c, x0 + ww * .82, t0 + hh * .45, x0 + ww * .82, t0 + hh * .72, Math.max(2, ww * .008), '#4a2614');
    rrect(c, x0 + ww * .35, t0 + hh * .25, ww * .32, hh * .5, 6); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill();
  } }, o));
}
// una estantería (base en x, y). o: { col, baldas (4), torcido (radianes: se inclina como un paralelogramo),
// libros (true), montada (0..1: aparecen los laterales, luego las baldas una a una), tiembla (0..1) , t }
function drawEstanteria(ctx, x, y, w, h, o = {}) {
  const c = o.col || '#f2f0ea', n = o.baldas || 4, tor = (o.torcido || 0) + (o.tiembla ? Math.sin((o.t || 0) * 30) * .025 * o.tiembla : 0);
  const m = o.montada == null ? 1 : o.montada, lw = Math.max(4, w * .022), g = w * .08;
  const sk = Math.tan(tor) * h; // cuánto se va lo de arriba hacia un lado
  const P = (u, v) => [x - w / 2 + u * w + sk * v, y - v * h]; // u 0..1 de izquierda a derecha, v 0..1 de abajo arriba
  sombra(ctx, x, y + 4, w * 1.1);
  const lado = (u0, u1, a) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); path(ctx, [P(u0, 0), P(u1, 0), P(u1, 1), P(u0, 1)]); fillStroke(ctx, c, lw); ladoSombra(ctx, () => path(ctx, [P(u0, 0), P(u1, 0), P(u1, 1), P(u0, 1)]), P(u0, 0)[0] + (u1 - u0) * w * .55, w, .14); ctx.restore(); };
  // el fondo
  if (m > .15) { ctx.save(); ctx.globalAlpha *= clamp((m - .15) * 4); path(ctx, [P(.04, .02), P(.96, .02), P(.96, .98), P(.04, .98)]); fillStroke(ctx, mix(c, '#5a3a4a', .12), lw * .6); ctx.restore(); }
  lado(0, g / w, m * 4); lado(1 - g / w, 1, (m - .05) * 4);
  for (let i = 0; i <= n; i++) {
    const a = (m - .3 - i * .12) * 5; if (a <= 0) continue;
    const v = i / n, vv = Math.min(1, v + .035);
    ctx.save(); ctx.globalAlpha *= clamp(a);
    const drop = (1 - clamp(a)) * -60;
    ctx.translate(0, drop);
    path(ctx, [P(0, v), P(1, v), P(1, vv), P(0, vv)]); fillStroke(ctx, mix(c, '#ffffff', .2), lw);
    // libros encima de las baldas de abajo
    if (o.libros !== false && i < n && m >= 1) {
      const R = rng(30 + i); let u = .1;
      while (u < .85) { const bw = .05 + R() * .05, bh = (.5 + R() * .35) / n, col = PROD[Math.floor(R() * PROD.length)], lean = R() < .15 ? .2 : 0; ctx.save(); const b = P(u, vv); ctx.translate(b[0], b[1]); ctx.rotate(tor + lean); rrect(ctx, 0, -bh * h, bw * w, bh * h, 3); fillStroke(ctx, col, lw * .6); line(ctx, bw * w * .2, -bh * h * .8, bw * w * .8, -bh * h * .8, 3, 'rgba(255,255,255,.6)'); ctx.restore(); u += bw + .006 + (lean ? .03 : 0); if (R() < .12) u += .1; }
    }
    ctx.restore();
  }
}
function drawMesa(ctx, x, y, w, h, col = '#b47a43') {
  sombra(ctx, x, y + 4, w * 1.05);
  for (const sx of [-1, 1]) { rrect(ctx, x + sx * w * .42 - 12, y - h, 24, h, 6); fillStroke(ctx, mix(col, '#000', .2), 5); }
  rrect(ctx, x - w / 2, y - h - 26, w, 34, 10); fillStroke(ctx, col, 6);
  ctx.fillStyle = 'rgba(255,240,210,.35)'; ctx.fillRect(x - w / 2 + 14, y - h - 20, w - 28, 7);
}
function drawSilla(ctx, x, y, s, col = '#e0392f') {
  rrect(ctx, x - 70 * s, y - 330 * s, 22 * s, 330 * s, 8 * s); fillStroke(ctx, mix(col, '#000', .2), 5);
  rrect(ctx, x - 80 * s, y - 330 * s, 70 * s, 150 * s, 14 * s); fillStroke(ctx, col, 5);
  rrect(ctx, x - 80 * s, y - 190 * s, 180 * s, 30 * s, 10 * s); fillStroke(ctx, col, 5);
  for (const lx of [-70, 80]) { rrect(ctx, x + lx * s, y - 165 * s, 18 * s, 165 * s, 6 * s); fillStroke(ctx, mix(col, '#000', .25), 5); }
}
function drawSofa(ctx, x, y, s, col = '#3fa35b') {
  const w = 620 * s, h = 300 * s;
  sombra(ctx, x, y + 4, w * 1.05);
  rrect(ctx, x - w / 2, y - h, w, h * .62, 40 * s); fillStroke(ctx, mix(col, '#000', .12), 6);
  for (let i = 0; i < 2; i++) { rrect(ctx, x - w / 2 + 50 * s + i * (w - 100 * s) / 2, y - h * .62, (w - 100 * s) / 2, h * .32, 22 * s); fillStroke(ctx, mix(col, '#fff', .1), 6); }
  for (const sx of [-1, 1]) { rrect(ctx, x + sx * (w / 2 - 40 * s) - 40 * s, y - h * .72, 80 * s, h * .62, 30 * s); fillStroke(ctx, col, 6); }
  rrect(ctx, x - w / 2 + 30 * s, y - h * .3, w - 60 * s, h * .26, 16 * s); fillStroke(ctx, mix(col, '#000', .18), 6);
  ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(x - w / 2 + 70 * s, y - h * .93, w * .5, 10 * s);
}
function drawLamparaPie(ctx, x, y, s = 1, on = 1) {
  line(ctx, x, y, x, y - 560 * s, 10 * s); ellipse(ctx, x, y, 70 * s, 16 * s); fillStroke(ctx, '#3a3440', 5);
  if (on > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y - 560 * s, 10, x, y - 560 * s, 500 * s); g.addColorStop(0, `rgba(255,220,140,${.45 * on})`); g.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = g; ctx.fillRect(x - 600 * s, y - 1100 * s, 1200 * s, 1100 * s); ctx.restore(); }
  path(ctx, [[x - 60 * s, y - 680 * s], [x + 60 * s, y - 680 * s], [x + 110 * s, y - 540 * s], [x - 110 * s, y - 540 * s]]); fillStroke(ctx, on > 0 ? '#ffe9a8' : '#f2d36b', 6);
}
function drawPlanta(ctx, x, y, s = 1, t = 0) {
  path(ctx, [[x - 80 * s, y - 170 * s], [x + 80 * s, y - 170 * s], [x + 60 * s, y], [x - 60 * s, y]]); fillStroke(ctx, '#d0663a', 6);
  ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.fillRect(x + 20 * s, y - 165 * s, 40 * s, 160 * s);
  for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .32 + Math.sin(t * 1.5 + i) * .03, L = (220 + (i % 3) * 60) * s; ctx.save(); ctx.translate(x, y - 170 * s); ctx.rotate(a + Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-50 * s, -L * .5, 0, -L); ctx.quadraticCurveTo(50 * s, -L * .5, 0, 0); fillStroke(ctx, i % 2 ? '#3fa35b' : '#5fc06a', 5); line(ctx, 0, -10, 0, -L * .85, 3, 'rgba(20,60,30,.4)'); ctx.restore(); }
}
function drawCuadro(ctx, x, y, w, h, col = '#5ab8f0') {
  rrect(ctx, x - w / 2, y - h / 2, w, h, 6); fillStroke(ctx, '#b47a43', 6);
  rrect(ctx, x - w / 2 + 16, y - h / 2 + 16, w - 32, h - 32, 4); fillStroke(ctx, col, 4);
  ctx.save(); rrect(ctx, x - w / 2 + 16, y - h / 2 + 16, w - 32, h - 32, 4); ctx.clip(); ellipse(ctx, x, y + h * .5, w * .6, h * .4); ctx.fillStyle = '#5fb35a'; ctx.fill(); circle(ctx, x + w * .22, y - h * .15, h * .12); ctx.fillStyle = '#ffe14d'; ctx.fill(); ctx.restore();
}
function drawPuerta(ctx, x, y, w, h, abre = 0, col = '#b47a43') {
  rrect(ctx, x - w / 2 - 16, y - h - 16, w + 32, h + 16, 6); fillStroke(ctx, '#fbf8f2', 6);
  rrect(ctx, x - w / 2, y - h, w, h, 4); fillStroke(ctx, '#2a1a20', 5);
  const ww = w * Math.cos(abre * 1.3);
  rrect(ctx, x - w / 2, y - h, ww, h, 4); fillStroke(ctx, col, 6);
  if (ww > w * .3) { rrect(ctx, x - w / 2 + ww * .12, y - h * .9, ww * .76, h * .35, 6); fillStroke(ctx, mix(col, '#000', .15), 4); circle(ctx, x - w / 2 + ww * .85, y - h * .48, 14); fillStroke(ctx, '#e8c04a', 4); }
}
function drawArbol(ctx, x, y, s = 1, t = 0) {
  rrect(ctx, x - 26 * s, y - 300 * s, 52 * s, 300 * s, 12 * s); fillStroke(ctx, '#8a5530', 5);
  const sw = Math.sin(t * 1.2 + x) * 6 * s;
  ctx.beginPath(); for (const [bx, by, br] of [[-90, -330, 120], [80, -340, 130], [0, -460, 150], [-20, -300, 110]]) { ctx.moveTo(x + bx * s + sw + br * s, y + by * s); ctx.arc(x + bx * s + sw, y + by * s, br * s, 0, TAU); } fillStroke(ctx, '#4fae5c', 6);
  ctx.beginPath(); for (const [bx, by, br] of [[-110, -360, 60], [40, -500, 70], [90, -380, 50]]) { ctx.moveTo(x + bx * s + sw + br * s, y + by * s); ctx.arc(x + bx * s + sw, y + by * s, br * s, 0, TAU); } ctx.fillStyle = '#7fd06e'; ctx.fill();
}
function drawFrasco(ctx, x, y, s = 1, col = '#2fb3b0', t = 0) {
  const sh = () => { ctx.beginPath(); ctx.moveTo(x - 22 * s, y - 200 * s); ctx.lineTo(x - 22 * s, y - 130 * s); ctx.lineTo(x - 80 * s, y - 20 * s); ctx.quadraticCurveTo(x - 85 * s, y, x - 60 * s, y); ctx.lineTo(x + 60 * s, y); ctx.quadraticCurveTo(x + 85 * s, y, x + 80 * s, y - 20 * s); ctx.lineTo(x + 22 * s, y - 130 * s); ctx.lineTo(x + 22 * s, y - 200 * s); ctx.closePath(); };
  sh(); ctx.fillStyle = 'rgba(220,245,255,.6)'; ctx.fill();
  ctx.save(); sh(); ctx.clip(); ctx.fillStyle = col; ctx.fillRect(x - 100 * s, y - 70 * s + Math.sin(t * 3) * 4, 200 * s, 80 * s); for (let i = 0; i < 3; i++) { const ph = (t * .7 + i * .33) % 1; circle(ctx, x - 20 * s + i * 20 * s, y - 20 * s - ph * 60 * s, 7 * s); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fill(); } ctx.restore();
  sh(); fillStroke(ctx, null, 5); line(ctx, x - 50 * s, y - 40 * s, x - 30 * s, y - 80 * s, 5, 'rgba(255,255,255,.8)');
}

// herramientas (centradas en x, y; ang gira; s = escala, 1 ≈ 100 px)
function drawTornillo(ctx, x, y, s = 1, ang = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  path(ctx, [[-8, -10], [8, -10], [5, 50], [0, 62], [-5, 50]]); fillStroke(ctx, '#c3cad4', 4);
  for (let i = 0; i < 5; i++) line(ctx, -8, i * 11, 8, i * 11 - 6, 3, '#7d8794');
  rrect(ctx, -20, -22, 40, 14, 6); fillStroke(ctx, '#d8dee6', 4); line(ctx, -8, -15, 8, -15, 3, '#5d6670');
  ctx.restore();
}
function drawLlaveAllen(ctx, x, y, s = 1, ang = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-10, -70); ctx.lineTo(-10, 30); ctx.quadraticCurveTo(-10, 46, 6, 46); ctx.lineTo(46, 46);
  ctx.lineWidth = 22; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); ctx.lineWidth = 12; ctx.strokeStyle = '#8d96a3'; ctx.stroke();
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.moveTo(-13, -60); ctx.lineTo(-13, 25); ctx.stroke();
  ctx.restore();
}
function drawMartillo(ctx, x, y, s = 1, ang = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  rrect(ctx, -9, -20, 18, 120, 8); fillStroke(ctx, '#d0663a', 4); rrect(ctx, -45, -50, 90, 34, 8); fillStroke(ctx, '#8d96a3', 4); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(-38, -46, 60, 7);
  ctx.restore();
}
function drawDestornillador(ctx, x, y, s = 1, ang = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  rrect(ctx, -4, -20, 8, 70, 3); fillStroke(ctx, '#c3cad4', 3); rrect(ctx, -14, -90, 28, 72, 12); fillStroke(ctx, '#e0392f', 4); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(-8, -84, 6, 58);
  ctx.restore();
}
// las instrucciones de montaje: una hoja con un muñeco y flechas. pag: qué paso enseña (cambia el dibujo)
function drawInstrucciones(ctx, x, y, w, ang = 0, pag = 1) {
  const h = w * 1.3; ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  rrect(ctx, -w / 2 + 8, -h / 2 + 10, w, h, 6); ctx.fillStyle = 'rgba(40,20,30,.2)'; ctx.fill();
  rrect(ctx, -w / 2, -h / 2, w, h, 6); fillStroke(ctx, '#fbfaf5', Math.max(3, w * .02));
  const lw = Math.max(2, w * .012);
  text(ctx, String(pag), -w * .36, -h * .4, w * .12, INK, null, 0, 'Poppins', 700);
  rrect(ctx, -w * .3, -h * .2, w * .25, w * .4, 3); ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke();
  line(ctx, -w * .05, -h * .05, w * .15, -h * .05, lw); path(ctx, [[w * .18, -h * .05], [w * .12, -h * .09], [w * .12, -h * .01]]); ctx.fillStyle = INK; ctx.fill();
  circle(ctx, w * .3, -h * .18, w * .06); ctx.stroke(); line(ctx, w * .3, -h * .13, w * .3, h * .02, lw); line(ctx, w * .3, -h * .1, w * .2, -h * .02, lw);
  for (let i = 0; i < 3; i++) drawTornillo(ctx, -w * .25 + i * w * .14, h * .25, w * .003, .3);
  text(ctx, '×' + (4 + pag * 2), w * .2, h * .3, w * .1, INK, null, 0, 'Poppins', 700);
  ctx.restore();
}

// dinero
function drawMoneda(ctx, x, y, r, giro = 0, col = '#f2c230') {
  const sx = Math.max(.08, Math.abs(Math.cos(giro)));
  ctx.save(); ctx.translate(x, y); ctx.scale(sx, 1);
  circle(ctx, 0, 0, r); fillStroke(ctx, mix(col, '#a06a10', .35), r * .12);
  circle(ctx, -r * .06, -r * .06, r * .82); ctx.fillStyle = col; ctx.fill();
  circle(ctx, 0, 0, r * .62); ctx.lineWidth = r * .07; ctx.strokeStyle = 'rgba(160,100,10,.5)'; ctx.stroke();
  ellipse(ctx, -r * .35, -r * .4, r * .25, r * .12, -.6); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fill();
  ctx.restore();
}
// una pila de n monedas (de lado), base en x, y; hasta: cuántas se ven (0..n, para que crezca)
function drawPilaMonedas(ctx, x, y, r, n, hasta = n, col = '#f2c230') {
  const eh = r * .3;
  for (let i = 0; i < Math.ceil(hasta); i++) {
    const a = clamp(hasta - i), yy = y - i * eh * 1.05 - (1 - a) * 80;
    ctx.save(); ctx.globalAlpha *= a;
    rrect(ctx, x - r, yy - eh, r * 2, eh, eh * .45); fillStroke(ctx, i % 2 ? col : mix(col, '#ffffff', .15), Math.max(2, r * .07));
    ctx.fillStyle = 'rgba(160,100,10,.25)'; ctx.fillRect(x + r * .4, yy - eh + 3, r * .5, eh - 6);
    ctx.restore();
  }
  if (hasta >= 1) { const yt = y - (Math.ceil(hasta) - 1) * eh * 1.05 - eh; ellipse(ctx, x, yt, r, eh * .55); fillStroke(ctx, mix(col, '#ffffff', .25), Math.max(2, r * .07)); }
}
function drawBillete(ctx, x, y, w, ang = 0, col = '#7fd06e') {
  const h = w * .5; ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  rrect(ctx, -w / 2, -h / 2, w, h, 6); fillStroke(ctx, col, Math.max(3, w * .02));
  rrect(ctx, -w * .42, -h * .36, w * .84, h * .72, 4); ctx.lineWidth = Math.max(2, w * .01); ctx.strokeStyle = 'rgba(30,80,30,.5)'; ctx.stroke();
  circle(ctx, 0, 0, h * .26); fillStroke(ctx, mix(col, '#ffffff', .4), Math.max(2, w * .01));
  ctx.restore();
}
// una etiqueta de precio colgando de su cuerda (x, y = el agujero)
function drawEtiqueta(ctx, x, y, s, texto, ang = 0, col = '#fff6d8') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  path(ctx, [[-s * .22, -s * .18], [s * .22, -s * .18], [s * .5, s * .1], [s * .5, s * 1.0], [-s * .5, s * 1.0], [-s * .5, s * .1]]); fillStroke(ctx, col, s * .04);
  ladoSombra(ctx, () => path(ctx, [[-s * .22, -s * .18], [s * .22, -s * .18], [s * .5, s * .1], [s * .5, s * 1.0], [-s * .5, s * 1.0], [-s * .5, s * .1]]), s * .25, s, .12);
  circle(ctx, 0, 0, s * .07); fillStroke(ctx, '#ffffff', s * .03);
  text(ctx, texto, 0, s * .55, s * (texto.length > 4 ? .26 : .34), '#e0392f', null, 0, 'Poppins', 700);
  ctx.restore();
}
// la paleta de una subasta (x, y = la mano; sube de ahí)
function drawPaleta(ctx, x, y, s, num = '7', ang = 0, col = '#fbfaf5') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  rrect(ctx, -s * .06, -s * .55, s * .12, s * .6, s * .04); fillStroke(ctx, '#b47a43', s * .03);
  circle(ctx, 0, -s * .85, s * .38); fillStroke(ctx, col, s * .035);
  circle(ctx, 0, -s * .85, s * .3); ctx.lineWidth = s * .02; ctx.strokeStyle = '#e0392f'; ctx.stroke();
  text(ctx, num, 0, -s * .83, s * .36, INK, null, 0, 'Poppins', 700);
  ctx.restore();
}
function drawMazo(ctx, x, y, s, ang = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  rrect(ctx, -s * .05, -s * .1, s * .1, s * .8, s * .04); fillStroke(ctx, '#8a5530', s * .03);
  rrect(ctx, -s * .35, -s * .3, s * .7, s * .26, s * .08); fillStroke(ctx, '#b47a43', s * .035);
  ctx.fillStyle = 'rgba(255,240,200,.35)'; ctx.fillRect(-s * .3, -s * .27, s * .5, s * .06);
  ctx.restore();
}
// una balanza: base en x, y; incl (-1..1) inclina el brazo (1: baja la derecha); izq y der dibujan lo de cada plato
// (ctx, x, y del plato). Devuelve dónde quedan los platos.
function drawBalanza(ctx, x, y, s, incl = 0, izq, der) {
  const a = incl * .32, L = s * .9, py = y - s * 1.35;
  const pl = [x - Math.cos(a) * L, py - Math.sin(a) * L], pr = [x + Math.cos(a) * L, py + Math.sin(a) * L];
  sombra(ctx, x, y + 4, s * .9);
  path(ctx, [[x - s * .35, y], [x + s * .35, y], [x + s * .2, y - s * .12], [x - s * .2, y - s * .12]]); fillStroke(ctx, '#b47a43', s * .025);
  rrect(ctx, x - s * .05, py, s * .1, s * 1.25, s * .03); fillStroke(ctx, '#e8c04a', s * .025);
  for (const [p, f] of [[pl, izq], [pr, der]]) {
    const cy = p[1] + s * .55;
    line(ctx, p[0], p[1], p[0] - s * .3, cy, s * .012, '#7a5a3a'); line(ctx, p[0], p[1], p[0] + s * .3, cy, s * .012, '#7a5a3a');
    if (f) f(ctx, p[0], cy);
    ctx.beginPath(); ctx.moveTo(p[0] - s * .42, cy); ctx.quadraticCurveTo(p[0], cy + s * .2, p[0] + s * .42, cy); ctx.closePath(); fillStroke(ctx, '#e8c04a', s * .025);
    ctx.fillStyle = 'rgba(255,255,255,.45)'; ellipse(ctx, p[0] - s * .15, cy + s * .04, s * .1, s * .025); ctx.fill();
  }
  ctx.save(); ctx.translate(x, py); ctx.rotate(a); rrect(ctx, -L - s * .04, -s * .04, (L + s * .04) * 2, s * .08, s * .04); fillStroke(ctx, '#e8c04a', s * .025); ctx.restore();
  circle(ctx, x, py, s * .07); fillStroke(ctx, '#e0392f', s * .025);
  return { izq: [pl[0], pl[1] + s * .55], der: [pr[0], pr[1] + s * .55] };
}
// una grulla de papel, centrada en x, y (su cuerpo), de ancho ~2s. plegado 0: la hoja cuadrada; .5: doblada en un
// rombo; 1: la grulla, con el cuello, la cola y las alas ya fuera. ala: el aleteo (-1..1); flip -1 la gira.
function drawGrulla(ctx, x, y, s, col = '#e0392f', plegado = 1, ala = 0, flip = 1) {
  const u = clamp(plegado), lw = Math.max(3, s * .045), cO = mix(col, '#000000', .3), cL = mix(col, '#ffffff', .3);
  ctx.save(); ctx.translate(x, y); ctx.scale(flip * s, s); ctx.lineJoin = 'round';
  const L = lw / s;
  if (u < .45) {
    // la hoja: gira y se dobla por la diagonal (el triángulo de arriba baja)
    const k = ease(clamp(u / .45)), a = k * Math.PI / 4;
    ctx.save(); ctx.rotate(a);
    rrect(ctx, -.7, -.7, 1.4, 1.4, .03); fillStroke(ctx, col, L);
    ctx.save(); ctx.globalAlpha = .4; line(ctx, -.7, -.7, .7, .7, L * .5, cO); line(ctx, .7, -.7, -.7, .7, L * .5, cO); ctx.restore();
    if (k > .02) { const f = -.7 + 1.4 * k; path(ctx, [[-.7, -.7], [.7, .7], [lerp(.7, -.7, k), lerp(-.7, .7, k)]]); fillStroke(ctx, cL, L); }
    ctx.restore();
  } else {
    const k = ease(clamp((u - .45) / .55)); // cuánto han salido el cuello, la cola y las alas
    const g = (a, b) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
    const sube = -.95 + ala * .5;
    // el ala de atrás
    path(ctx, [[-.36, -.04], [.2, -.06], g([-.05, -.05], [-.3 + ala * .1, sube])]); fillStroke(ctx, cO, L);
    // la cola y el cuello, en punta
    path(ctx, [[-.46, -.02], [-.02, .22], g([-.3, .02], [-1.05, -.66])]); fillStroke(ctx, cO, L);
    path(ctx, [[.46, -.02], [.02, .22], g([.3, .02], [1.02, -.72])]); fillStroke(ctx, cO, L);
    if (k > .6) { const h = g([.3, .02], [1.02, -.72]); path(ctx, [h, [h[0] + .14, h[1] + .13], [h[0] - .05, h[1] + .08]]); fillStroke(ctx, cO, L); }
    // el cuerpo: un rombo
    path(ctx, [[-.5, 0], [0, -.2], [.5, 0], [0, .42]]); fillStroke(ctx, col, L);
    path(ctx, [[0, -.2], [.5, 0], [0, .42]]); ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fill();
    // el ala de delante
    path(ctx, [[-.28, -.02], [.4, -.02], g([.1, -.05], [.14 + ala * .1, sube + .08])]); fillStroke(ctx, cL, L);
    line(ctx, .06, -.02, lerp(.1, .12 + ala * .1, k), lerp(-.05, sube + .05, k) * .55, L * .5, 'rgba(255,255,255,.6)');
  }
  ctx.restore();
}

// aparatos y cosas de casa
function drawMovil(ctx, x, y, s, pantalla, ang = 0) {
  const w = s * .55, h = s; ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  rrect(ctx, -w / 2, -h / 2, w, h, w * .14); fillStroke(ctx, '#2b2632', Math.max(3, s * .025));
  rrect(ctx, -w * .42, -h * .43, w * .84, h * .86, w * .08); ctx.fillStyle = '#e9f4ff'; ctx.fill();
  if (pantalla) { ctx.save(); rrect(ctx, -w * .42, -h * .43, w * .84, h * .86, w * .08); ctx.clip(); pantalla(ctx, -w * .42, -h * .43, w * .84, h * .86); ctx.restore(); }
  ctx.fillStyle = 'rgba(255,255,255,.18)'; path(ctx, [[-w * .42, -h * .43], [-w * .05, -h * .43], [-w * .42, h * .1]]); ctx.fill();
  rrect(ctx, -w * .12, -h * .47, w * .24, h * .02, 4); ctx.fillStyle = '#2b2632'; ctx.fill();
  ctx.restore();
}
function drawPortatil(ctx, x, y, w, abre = 1, pantalla) {
  const h = w * .62 * abre;
  path(ctx, [[x - w * .55, y], [x + w * .55, y], [x + w * .48, y - w * .08], [x - w * .48, y - w * .08]]); fillStroke(ctx, '#c3cad4', Math.max(3, w * .012));
  rrect(ctx, x - w / 2, y - w * .08 - h, w, h, w * .03); fillStroke(ctx, '#3a3440', Math.max(3, w * .012));
  if (abre > .2) { rrect(ctx, x - w * .45, y - w * .08 - h * .92, w * .9, h * .84, w * .015); ctx.fillStyle = '#e9f4ff'; ctx.fill(); if (pantalla) { ctx.save(); rrect(ctx, x - w * .45, y - w * .08 - h * .92, w * .9, h * .84, w * .015); ctx.clip(); pantalla(ctx, x - w * .45, y - w * .08 - h * .92, w * .9, h * .84); ctx.restore(); } }
}
function drawTaza(ctx, x, y, s, col = '#e0392f', t = 0, vapor = 1) {
  ctx.beginPath(); ctx.arc(x + s * .5, y - s * .45, s * .2, -Math.PI / 2, Math.PI / 2); ctx.lineWidth = s * .14; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = s * .07; ctx.strokeStyle = col; ctx.stroke();
  path(ctx, [[x - s * .45, y - s * .85], [x + s * .45, y - s * .85], [x + s * .38, y], [x - s * .38, y]]); fillStroke(ctx, col, s * .06);
  ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(x - s * .3, y - s * .75, s * .1, s * .6);
  ellipse(ctx, x, y - s * .85, s * .45, s * .1); fillStroke(ctx, '#6a3a1e', s * .05);
  if (vapor > 0) for (let i = 0; i < 2; i++) { const ph = (t * .8 + i * .5) % 1; ctx.save(); ctx.globalAlpha = vapor * Math.sin(ph * Math.PI) * .8; ctx.beginPath(); const vx = x - s * .12 + i * s * .24; ctx.moveTo(vx, y - s * .95 - ph * s * .3); ctx.bezierCurveTo(vx - s * .15, y - s * 1.15 - ph * s * .3, vx + s * .15, y - s * 1.3 - ph * s * .3, vx, y - s * 1.5 - ph * s * .3); ctx.lineWidth = s * .06; ctx.strokeStyle = '#ffffff'; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore(); }
}
function drawLibro(ctx, x, y, w, h, col = '#2f63c9', ang = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  rrect(ctx, -w / 2, -h, w, h, 4); fillStroke(ctx, col, Math.max(3, w * .04));
  ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(-w / 2 + w * .12, -h, w * .08, h);
  line(ctx, -w * .2, -h * .7, w * .3, -h * .7, Math.max(2, w * .05), 'rgba(255,255,255,.7)');
  ctx.restore();
}
function drawReloj(ctx, x, y, r, horas = 3, col = '#f2f0ea') {
  circle(ctx, x, y, r); fillStroke(ctx, '#e0392f', r * .08); circle(ctx, x, y, r * .84); fillStroke(ctx, col, r * .04);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(ctx, x + Math.sin(a) * r * .66, y - Math.cos(a) * r * .66, x + Math.sin(a) * r * .76, y - Math.cos(a) * r * .76, r * .05); }
  const am = horas * TAU, ah = horas / 12 * TAU;
  line(ctx, x, y, x + Math.sin(ah) * r * .4, y - Math.cos(ah) * r * .4, r * .09); line(ctx, x, y, x + Math.sin(am) * r * .62, y - Math.cos(am) * r * .62, r * .06);
  circle(ctx, x, y, r * .07); ctx.fillStyle = INK; ctx.fill();
  ellipse(ctx, x - r * .35, y - r * .45, r * .25, r * .1, -.6); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fill();
}
function drawBombilla(ctx, x, y, s, on = 1, t = 0) {
  if (on > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, s * .1, x, y, s * 1.6); g.addColorStop(0, `rgba(255,240,150,${.7 * on})`); g.addColorStop(1, 'rgba(255,220,100,0)'); ctx.fillStyle = g; ctx.fillRect(x - s * 2, y - s * 2, s * 4, s * 4); ctx.restore();
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .2, r0 = s * .75, r1 = s * (1 + .15 * on + .08 * Math.sin(t * 10 + i)); ctx.save(); ctx.globalAlpha = on; line(ctx, x + Math.cos(a) * r0, y + Math.sin(a) * r0, x + Math.cos(a) * r1, y + Math.sin(a) * r1, s * .07, '#ffd23a'); ctx.restore(); } }
  circle(ctx, x, y, s * .5); fillStroke(ctx, on > 0 ? mix('#f6f1e8', '#fff59a', on) : '#f6f1e8', s * .06);
  rrect(ctx, x - s * .22, y + s * .42, s * .44, s * .3, s * .06); fillStroke(ctx, '#a9b2bd', s * .05);
  line(ctx, x - s * .2, y + s * .53, x + s * .2, y + s * .53, s * .04); ellipse(ctx, x - s * .18, y - s * .2, s * .1, s * .16, .5); ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fill();
}
// un medidor de aguja (x, y = su centro): valor 0..1, de rojo a verde
function drawMedidor(ctx, x, y, r, valor = .5, etiqueta = '') {
  ctx.beginPath(); ctx.arc(x, y, r, Math.PI, 0); ctx.closePath(); fillStroke(ctx, '#fbfaf5', r * .06);
  const cols = ['#e0392f', '#f08a3a', '#f2b52a', '#9ccf4a', '#3fa35b'];
  cols.forEach((c, i) => { ctx.beginPath(); ctx.arc(x, y, r * .78, Math.PI + i / 5 * Math.PI, Math.PI + (i + 1) / 5 * Math.PI); ctx.lineWidth = r * .16; ctx.strokeStyle = c; ctx.lineCap = 'butt'; ctx.stroke(); });
  const a = Math.PI + clamp(valor) * Math.PI;
  line(ctx, x, y, x + Math.cos(a) * r * .72, y + Math.sin(a) * r * .72, r * .07); circle(ctx, x, y, r * .1); fillStroke(ctx, '#e0392f', r * .04);
  if (etiqueta) text(ctx, etiqueta, x, y - r * .3, r * .2, INK, null, 0, 'Poppins', 700);
}
// barras que crecen (x, y = la base izquierda): valores 0..1, u 0..1 cuánto han crecido; etiquetas debajo
function drawBarras(ctx, x, y, w, h, valores, cols = PROD, u = 1, etiquetas = []) {
  const n = valores.length, bw = w / n * .62;
  line(ctx, x - 20, y, x + w + 20, y, 8);
  valores.forEach((v, i) => {
    const bx = x + (i + .5) * w / n - bw / 2, k = clamp(u * n - i * .6), bh = h * v * backOut(clamp(k));
    if (bh > 1) { rrect(ctx, bx, y - bh, bw, bh, 10); fillStroke(ctx, cols[i % cols.length], 6); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(bx + 10, y - bh + 10, bw * .15, Math.max(0, bh - 20)); ctx.fillStyle = 'rgba(40,10,40,.15)'; ctx.fillRect(bx + bw * .7, y - bh + 4, bw * .26, Math.max(0, bh - 8)); }
    if (etiquetas[i]) text(ctx, etiquetas[i], bx + bw / 2, y + 50, Math.min(48, bw * .4), INK, null, 0, 'Poppins', 700);
  });
}
function drawTermometro(ctx, x, y, s, valor = .5, col = '#e0392f') {
  rrect(ctx, x - s * .12, y - s * 1.6, s * .24, s * 1.5, s * .12); fillStroke(ctx, '#fbfaf5', s * .05);
  rrect(ctx, x - s * .06, y - s * .2 - s * 1.3 * clamp(valor), s * .12, s * 1.3 * clamp(valor) + s * .1, s * .06); ctx.fillStyle = col; ctx.fill();
  circle(ctx, x, y, s * .26); fillStroke(ctx, col, s * .05);
  for (let i = 1; i < 6; i++) line(ctx, x + s * .12, y - s * .2 - i * s * .24, x + s * .24, y - s * .2 - i * s * .24, s * .03);
}
function drawTrofeo(ctx, x, y, s) {
  rrect(ctx, x - s * .4, y - s * .25, s * .8, s * .25, s * .05); fillStroke(ctx, '#8a5530', s * .04);
  rrect(ctx, x - s * .08, y - s * .55, s * .16, s * .3, s * .04); fillStroke(ctx, '#e8c04a', s * .04);
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(x + sd * s * .42, y - s * 1.05, s * .18, sd > 0 ? -Math.PI / 2 : Math.PI / 2, sd > 0 ? Math.PI / 2 : Math.PI * 1.5); ctx.lineWidth = s * .1; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = s * .05; ctx.strokeStyle = '#e8c04a'; ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(x - s * .45, y - s * 1.3); ctx.lineTo(x + s * .45, y - s * 1.3); ctx.quadraticCurveTo(x + s * .45, y - s * .55, x, y - s * .55); ctx.quadraticCurveTo(x - s * .45, y - s * .55, x - s * .45, y - s * 1.3); fillStroke(ctx, '#f2c230', s * .04);
  ellipse(ctx, x - s * .2, y - s * 1.05, s * .07, s * .18, .2); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fill();
}
// el carro de la compra (base en x, y; ancho s; items: cuántas cosas lleva)
function drawCart(ctx, x, y, s, items = 0, flip = 1, seed = 2) {
  ctx.save(); ctx.translate(x, y); ctx.scale(flip, 1);
  const w = s, h = s * .62, R = rng(seed);
  for (let i = 0; i < items; i++) { const c = PROD[i % PROD.length], bx = -w * .4 + (i % 5) * w * .17 + R() * 10, by = -h * 1.0 - Math.floor(i / 5) * h * .3 - R() * 12; rrect(ctx, bx, by, w * .2, h * .45, 8); fillStroke(ctx, c, 5); }
  path(ctx, [[-w * .5, -h * 1.05], [w * .45, -h * 1.05], [w * .36, -h * .3], [-w * .4, -h * .3]]); fillStroke(ctx, 'rgba(200,215,230,.55)', 7, '#5d6b7a');
  for (let i = 1; i < 6; i++) { const xx = lerp(-w * .5, w * .45, i / 6); line(ctx, xx, -h * 1.05, lerp(-w * .4, w * .36, i / 6), -h * .3, 3, '#5d6b7a'); }
  line(ctx, -w * .42, -h * .3, -w * .38, -h * .05, 7, '#5d6b7a'); line(ctx, w * .36, -h * .3, w * .3, -h * .05, 7, '#5d6b7a');
  line(ctx, w * .45, -h * 1.05, w * .62, -h * 1.3, 8, '#5d6b7a'); line(ctx, w * .58, -h * 1.34, w * .7, -h * 1.22, 14, '#e0392f');
  for (const cx of [-w * .36, w * .28]) { circle(ctx, cx, 0, s * .055); fillStroke(ctx, '#3a3a44', 5); }
  ctx.restore();
}
