// ---------- las cosas: objetos comunes de dibujos con contorno, su lado de sombra y su brillo ----------
// Son modelos: cosas que salen en casi cualquier tema (una mesa, un móvil, una moneda, una bombilla). Lo que no esté aquí
// se hace con las formas base de formas.js (bloque, cilindro, bola, pinta) siguiendo la receta de GUIA.md.
// Todas se apoyan en (x, y) = el centro de su base (lo que toca el suelo o la mesa), salvo las que dicen otra cosa.
// Las medidas van en píxeles del mundo: para que algo tenga el tamaño de verdad, compáralo con el monigote
// (s = su alto: una mesa mide unos .42 s, una caja de mudanza .3 s, una taza .06 s).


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


// dinero y precios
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
// una balanza: base en x, y; incl (-1..1) inclina el brazo (1: baja la derecha); izq y der dibujan lo de cada plato
// (ctx, x, y del plato). o: { brazo (.7: medio brazo, en partes de s), plato (.34: medio plato), col }. Mide de ancho
// 2 * (brazo + plato) * s y de alto 1,4 s: con s 300, unos 620 px. Devuelve dónde quedan los platos y su caja
// [x0, y0, x1, y1] (para encuadrarla con camaraPara o vista).
function drawBalanza(ctx, x, y, s, incl = 0, izq, der, o = {}) {
  const a = incl * .32, L = s * (o.brazo ?? .7), P = s * (o.plato ?? .34), py = y - s * 1.35, col = o.col || '#e8c04a', lw = s * .025;
  const pl = [x - Math.cos(a) * L, py - Math.sin(a) * L], pr = [x + Math.cos(a) * L, py + Math.sin(a) * L];
  sombra(ctx, x, y + 4, s * .9);
  path(ctx, [[x - s * .35, y], [x + s * .35, y], [x + s * .2, y - s * .12], [x - s * .2, y - s * .12]]); fillStroke(ctx, '#b47a43', lw);
  rrect(ctx, x - s * .05, py, s * .1, s * 1.25, s * .03); fillStroke(ctx, col, lw);
  for (const [p, f] of [[pl, izq], [pr, der]]) {
    const cy = p[1] + s * .55;
    line(ctx, p[0], p[1], p[0] - P * .72, cy, s * .012, '#7a5a3a'); line(ctx, p[0], p[1], p[0] + P * .72, cy, s * .012, '#7a5a3a');
    if (f) f(ctx, p[0], cy);
    ctx.beginPath(); ctx.moveTo(p[0] - P, cy); ctx.quadraticCurveTo(p[0], cy + P * .48, p[0] + P, cy); ctx.closePath(); fillStroke(ctx, col, lw);
    ctx.fillStyle = 'rgba(255,255,255,.45)'; ellipse(ctx, p[0] - P * .35, cy + P * .1, P * .24, P * .06); ctx.fill();
  }
  ctx.save(); ctx.translate(x, py); ctx.rotate(a); rrect(ctx, -L - s * .04, -s * .04, (L + s * .04) * 2, s * .08, s * .04); fillStroke(ctx, col, lw); ctx.restore();
  circle(ctx, x, py, s * .07); fillStroke(ctx, '#e0392f', lw);
  return { izq: [pl[0], pl[1] + s * .55], der: [pr[0], pr[1] + s * .55], caja: [x - L - P, py - s * .1, x + L + P, y + s * .05] };
}

// el paso del tiempo: un calendario de pared (x, y = el centro de su borde de arriba; w su ancho; alto 1,15 w).
// hojas: cuántas hojas han caído ya (con decimales: la que cae). o: { texto (lo que pone arriba, grande: 'ENERO',
// 'LUNES', '1 AÑO'; o una función k => texto de la hoja k, que empieza en 1: k => MESES[k - 1]), marca (0..1: un círculo rojo que rodea un día) }. Las hojas son opacas, con su contorno: una hoja
// que cae nunca es un rectángulo transparente. Para «cada día», «en un año», «una semana»; con drawReloj, para horas.
function drawCalendario(ctx, x, y, w, hojas = 0, o = {}) {
  const h = w * 1.15, cols = [VIVOS.rojo, VIVOS.azul, VIVOS.verde, VIVOS.naranja, VIVOS.morado, VIVOS.turquesa, VIVOS.rosa], lw = grosor(w, h);
  const hoja = (c, k) => {
    const col = cols[((k % cols.length) + cols.length) % cols.length];
    pinta(c, () => rrect(c, -w / 2, 0, w, h, w * .05), '#fbfaf5', [-w / 2, 0, w, h], { sombra: .1, lw });
    c.save(); rrect(c, -w / 2, 0, w, h, w * .05); c.clip(); c.fillStyle = col; c.fillRect(-w / 2, 0, w, h * .24); c.restore();
    line(c, -w / 2, h * .24, w / 2, h * .24, lw * .8);
    const tx = typeof o.texto === 'function' ? o.texto(k) : o.texto;
    if (tx) text(c, tx, 0, h * .125, Math.min(h * .13, w * 1.2 / Math.max(3, tx.length)), '#ffffff', INK, h * .02, 'Poppins', 700);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { rrect(c, -w * .4 + j * w * .165, h * .33 + i * h * .155, w * .12, h * .1, 4); c.fillStyle = (i * 5 + j + k) % 7 === 0 ? mix(col, '#ffffff', .4) : '#e6e0d6'; c.fill(); }
    rrect(c, -w / 2, 0, w, h, w * .05); fillStroke(c, null, lw);
  };
  const n = Math.floor(hojas), u = hojas - n;
  ctx.save(); ctx.translate(x, y);
  hoja(ctx, n + 1);
  if (o.marca) { ctx.save(); ctx.beginPath(); ctx.ellipse(w * .08, h * .55, w * .14, h * .09, -.2, 0, TAU * clamp(o.marca)); ctx.lineWidth = lw * 1.4; ctx.strokeStyle = '#e0392f'; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore(); }
  // la que se va: se dobla hacia arriba por las anillas y sale volando hacia abajo a la derecha, entera y opaca
  if (u > 0) { ctx.save(); ctx.translate(u * w * .9, u * h * .9); ctx.rotate(u * 1.4); ctx.scale(1, 1 - .35 * Math.sin(u * Math.PI)); hoja(ctx, n); ctx.restore(); }
  for (const dx of [-w * .25, w * .25]) { rrect(ctx, dx - w * .04, -w * .1, w * .08, w * .2, w * .04); fillStroke(ctx, '#c3cad4', lw * .8); }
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

// ---------- modelos de cosas comunes hechas con las formas base (formas.js): míralas para hacer las tuyas ----------
// una pantalla de ordenador en su pie (x, y = la base del pie; w = ancho). pantalla: (ctx, x, y, w, h) => {} lo de dentro;
// luz (0..1): el halo que echa la pantalla encendida. Devuelve el rectángulo de la pantalla [x, y, w, h].
function drawPantalla(ctx, x, y, w, pantalla, luz = .6, col = '#3a3440') {
  const h = w * .62, top = y - w * .16 - h, lw = grosor(w, h) * .8;
  sombra(ctx, x, y + 4, w * .55);
  path(ctx, [[x - w * .06, y - w * .16], [x + w * .06, y - w * .16], [x + w * .09, y - 4], [x - w * .09, y - 4]]); fillStroke(ctx, mix(col, '#ffffff', .25), lw);
  rrect(ctx, x - w * .24, y - w * .04, w * .48, w * .05, w * .02); fillStroke(ctx, mix(col, '#ffffff', .25), lw);
  halo(ctx, x, top + h / 2, w * .9, luz, '170,220,255');
  rrect(ctx, x - w / 2, top, w, h, w * .04); fillStroke(ctx, col, lw);
  const S = [x - w * .45, top + w * .05, w * .9, h - w * .1];
  ctx.save(); rrect(ctx, ...S, w * .015); ctx.clip(); ctx.fillStyle = '#eaf5ff'; ctx.fillRect(...S);
  if (pantalla) pantalla(ctx, ...S);
  brillo(ctx, S[0] + S[2] * .55, S[1], S[2] * .12, S[3], .18);
  ctx.restore();
  return S;
}
// un coche de lado (x, y = el suelo bajo su centro; w = largo, ~0,9 s del monigote). o: { col, t (las ruedas giran con
// t * vel), vel (0: quieto), flip (-1 mira a la izquierda), carga: (ctx, x0, top, w, h) => {} (lo que lleva en el techo
// o rotulado en la puerta), furgoneta (true: caja alta detrás) }
function drawCoche(ctx, x, y, w, o = {}) {
  const c = o.col || '#2f63c9', lw = grosor(w) * .75, rr = w * .12, t = o.t || 0, vel = o.vel || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip || 1, 1);
  sombra(ctx, 0, 4, w * 1.05);
  const bote = vel ? Math.abs(Math.sin(t * 18)) * w * .006 : 0;
  ctx.translate(0, -bote);
  const yc = -rr * .9;
  if (o.furgoneta) { rrect(ctx, -w * .5, yc - w * .5, w * .62, w * .5, w * .04); fillStroke(ctx, mix(c, '#ffffff', .85), lw); if (o.carga) { ctx.save(); rrect(ctx, -w * .5, yc - w * .5, w * .62, w * .5, w * .04); ctx.clip(); o.carga(ctx, -w * .5, yc - w * .5, w * .62, w * .5); ctx.restore(); } }
  // la cabina con sus ventanas
  const cab = () => { ctx.beginPath(); ctx.moveTo(o.furgoneta ? w * .1 : -w * .3, yc - w * .17); ctx.lineTo(o.furgoneta ? w * .12 : -w * .2, yc - w * .36); ctx.lineTo(w * .2, yc - w * .36); ctx.lineTo(w * .34, yc - w * .17); ctx.closePath(); };
  pinta(ctx, cab, c, [-w * .3, yc - w * .36, w * .64, w * .2], { lw });
  ctx.save(); ctx.translate(0, 0); path(ctx, [[w * .15, yc - w * .32], [w * .2, yc - w * .32], [w * .29, yc - w * .19], [w * .15, yc - w * .19]]); fillStroke(ctx, '#bfe6fa', lw * .7);
  if (!o.furgoneta) { path(ctx, [[-w * .22, yc - w * .19], [-w * .15, yc - w * .32], [w * .1, yc - w * .32], [w * .1, yc - w * .19]]); fillStroke(ctx, '#bfe6fa', lw * .7); }
  ctx.restore();
  // la carrocería
  const car = () => rrect(ctx, -w * .5, yc - w * .2, w, w * .2, w * .06);
  pinta(ctx, car, c, [-w * .5, yc - w * .2, w, w * .2], { lw, brillo: true, lado: .2, sombra: .1 });
  if (o.carga && !o.furgoneta) o.carga(ctx, -w * .3, yc - w * .2, w * .6, w * .2);
  rrect(ctx, w * .44, yc - w * .15, w * .07, w * .05, w * .02); fillStroke(ctx, '#fff3b0', lw * .6); // el faro
  halo(ctx, w * .5, yc - w * .12, w * .2, .5);
  for (const rx of [-w * .3, w * .3]) {
    circle(ctx, rx, -rr, rr); fillStroke(ctx, '#2b2632', lw); circle(ctx, rx, -rr, rr * .45); fillStroke(ctx, '#c3cad4', lw * .6);
    ctx.save(); ctx.translate(rx, -rr); ctx.rotate(t * vel * 6); line(ctx, -rr * .4, 0, rr * .4, 0, lw * .6); ctx.restore();
  }
  ctx.restore();
}
// una casa vista de frente (x, y = el centro del suelo; w = ancho, alto ~1,1 w). o: { col (pared), tejado, luz (0..1: las
// ventanas encendidas, para la noche), puerta (0..1 abierta) }
function drawCasa(ctx, x, y, w, o = {}) {
  const c = o.col || '#f6d36b', h = w * .7, lw = grosor(w) * .7;
  const r = bloque(ctx, x, y, w, h, { col: c, fondo: .18, tapa: o.tejado || '#e0392f' });
  pinta(ctx, () => { ctx.beginPath(); ctx.moveTo(x - w * .6, r.top + 8); ctx.lineTo(x, r.top - w * .42); ctx.lineTo(x + w * .6, r.top + 8); ctx.closePath(); }, o.tejado || '#e0392f', [x - w * .6, r.top - w * .42, w * 1.2, w * .5], { lw, lado: .5 });
  const luz = o.luz || 0;
  for (const sx of [-1, 1]) {
    const vx = x + sx * w * .26 - w * .1, vy = r.top + h * .2;
    if (luz > 0) halo(ctx, vx + w * .1, vy + w * .1, w * .35, luz);
    rrect(ctx, vx, vy, w * .2, w * .2, w * .02); fillStroke(ctx, luz > 0 ? mix('#bfe6fa', '#ffe58a', luz) : '#bfe6fa', lw);
    line(ctx, vx + w * .1, vy, vx + w * .1, vy + w * .2, lw * .7); line(ctx, vx, vy + w * .1, vx + w * .2, vy + w * .1, lw * .7);
  }
  drawPuerta(ctx, x, y, w * .2, h * .5, o.puerta || 0, o.colPuerta || '#2f63c9');
}

// ---------- muebles que se montan, herramientas y sitios para tumbarse ----------
// una estantería (x, y = el centro de su base; w, h). o: { baldas (0..n, cuántas hay puestas; con decimales, la que
// entra desde arriba), n (4), laterales (0..1: los dos laterales suben del suelo), torcido (0..1), libros (0..1), col }.
// Es el modelo de cualquier mueble que se monta por partes: laterales, baldas que entran y se tuerce al final.
function drawEstanteria(ctx, x, y, w, h, o = {}) {
  const mad = o.col || '#b47a43', osc = mix(mad, '#3a1a10', .3), lw = grosor(w, h) * .7, tor = o.torcido || 0, nb = o.n || 4;
  const lat = o.laterales ?? 1;
  sombra(ctx, x + w * .08, y + 6, w * 1.2);
  ctx.save(); ctx.translate(x - w / 2, y);
  ctx.rotate(-.11 * tor); ctx.transform(1, 0, -.12 * tor, 1, 0, 0);
  const pan = w * .09, fondoD = w * .14;
  if (lat >= 1) {
    rrect(ctx, pan, -h, w - pan * 2, h, 6); fillStroke(ctx, mix(mad, '#ffffff', .35), lw * .7);
    ctx.save(); rrect(ctx, pan, -h, w - pan * 2, h, 6); ctx.clip(); for (let i = 1; i < 5; i++) line(ctx, pan, -h + i * h / 5 + 6, w - pan, -h + i * h / 5 - 6, 3, 'rgba(120,70,30,.25)'); ctx.restore();
  }
  for (let i = 0; i < nb; i++) {
    const k = clamp((o.baldas ?? nb) - i); if (k <= 0) continue;
    const by = -h * (.1 + i * (.82 / nb)) - (1 - backOut(k)) * h * .25, inc = (i === 1 ? .16 : i === nb - 1 ? -.07 : .03) * tor;
    ctx.save(); ctx.translate(w / 2, by); ctx.rotate(inc);
    path(ctx, [[-w / 2 + pan, 0], [w / 2 - pan, 0], [w / 2 - pan + fondoD, -fondoD * .5], [-w / 2 + pan + fondoD, -fondoD * .5]]); fillStroke(ctx, mix(mad, '#ffffff', .2), lw);
    rrect(ctx, -w / 2 + pan, 0, w - pan * 2, h * .035, 4); fillStroke(ctx, mad, lw);
    if (o.libros && i < nb - 1) {
      const R = rng(10 + i), resb = i === 1 ? tor * w * .12 : 0; let lx = -w / 2 + pan + w * .04 + resb;
      for (let j = 0; j < 5; j++) { const bw = w * (.06 + R() * .045), bh = (h * .13 + R() * h * .05) * clamp(o.libros * 5 - j), ang = i === 1 ? -.2 * tor * (j + 1) / 5 : 0; if (bh > 2) { ctx.save(); ctx.translate(lx + bw / 2, 0); ctx.rotate(ang); rrect(ctx, -bw / 2, -bh, bw, bh, 4); fillStroke(ctx, PROD[(j + i * 2) % PROD.length], Math.max(3, lw * .6)); ctx.restore(); } lx += bw + 4; }
    }
    ctx.restore();
  }
  // los laterales (suben del suelo con laterales < 1) y el techo
  const lh = h * clamp(lat);
  if (lh > 4) for (const px of [0, w - pan]) pinta(ctx, () => rrect(ctx, px, -lh, pan, lh, 5), mad, [px, -lh, pan, lh], { lw });
  if (lat >= 1) { rrect(ctx, -10, -h - h * .04, w + 20, h * .045, 5); fillStroke(ctx, osc, lw); brillo(ctx, 4, -h, pan * .3, h, .25); }
  ctx.restore();
  return { caja: [x - w / 2 - 10, y - h * 1.05, x + w / 2 + 10, y], balda: i => y - h * (.1 + i * (.82 / nb)) };
}
// una pieza suelta de un mueble por montar (una tabla con sus agujeros), tumbada en el suelo: x, y su centro; w su largo
function drawTabla(ctx, x, y, w, ang = 0, col = '#b47a43') {
  const h = w * .14; ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  sombra(ctx, 0, h * .7, w * 1.02);
  pinta(ctx, () => rrect(ctx, -w / 2, -h / 2, w, h, h * .2), col, [-w / 2, -h / 2, w, h], { lw: grosor(w, h) * 1.2 });
  for (const k of [-.4, -.1, .2, .4]) { circle(ctx, w * k, 0, h * .12); ctx.fillStyle = '#5a3a22'; ctx.fill(); }
  ctx.restore();
}
// herramientas para la mano (con enMano: el mango empieza en (0, 0) y la herramienta va hacia arriba; s su largo)
function drawMartillo(ctx, s = 160) {
  const lw = Math.max(4, s * .035);
  rrect(ctx, -s * .06, -s, s * .12, s, s * .05); fillStroke(ctx, '#e0392f', lw);
  rrect(ctx, -s * .3, -s * 1.12, s * .6, s * .2, s * .05); fillStroke(ctx, '#c3cad4', lw);
  ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(-s * .26, -s * 1.09, s * .5, s * .04);
}
function drawDestornillador(ctx, s = 160) {
  const lw = Math.max(4, s * .035);
  rrect(ctx, -s * .025, -s, s * .05, s * .55, s * .02); fillStroke(ctx, '#c3cad4', lw * .8);
  pinta(ctx, () => rrect(ctx, -s * .09, -s * .45, s * .18, s * .45, s * .07), '#f2b52a', [-s * .09, -s * .45, s * .18, s * .45], { lw, brillo: true });
}
// la llave Allen: una L de metal (gira sola con enMano(..., true))
function drawLlaveAllen(ctx, s = 120) {
  const lw = Math.max(5, s * .1);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -s); ctx.lineTo(s * .4, -s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.lineWidth = lw + 8; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = lw; ctx.strokeStyle = '#c3cad4'; ctx.stroke();
  line(ctx, -lw * .15, -s * .15, -lw * .15, -s * .85, lw * .3, 'rgba(255,255,255,.8)');
}
// un tornillo de pie (x, y la punta; s su alto)
function drawTornillo(ctx, x, y, s = 60) {
  path(ctx, [[x - s * .12, y - s * .75], [x + s * .12, y - s * .75], [x + s * .05, y], [x - s * .05, y]]); fillStroke(ctx, '#c3cad4', Math.max(3, s * .07));
  for (let k = 1; k < 4; k++) line(ctx, x - s * .12, y - s * .2 * k, x + s * .12, y - s * .2 * k - s * .06, Math.max(2, s * .04));
  ellipse(ctx, x, y - s * .78, s * .26, s * .1); fillStroke(ctx, '#dfe4ea', Math.max(3, s * .07));
}
// una tumbona de lona de rayas (x, y = el centro de su base; s su largo). Su asiento queda a y - .3 s:
// persona(..., { pose: POSES.recostado, x: x + .05 * s, y: asiento + .28 * S, shadow: false }) (S el tamaño de la persona)
function drawTumbona(ctx, x, y, s, col = '#e0392f') {
  const lw = grosor(s, s * .4) * .7;
  sombra(ctx, x, y + 6, s * 1.05);
  line(ctx, x - s * .45, y, x + s * .2, y - s * .32, lw * 1.6, INK); line(ctx, x - s * .45, y, x + s * .2, y - s * .32, lw * .9, '#b47a43');
  line(ctx, x + s * .45, y, x - s * .05, y - s * .25, lw * 1.6, INK); line(ctx, x + s * .45, y, x - s * .05, y - s * .25, lw * .9, '#b47a43');
  const lona = () => { ctx.beginPath(); ctx.moveTo(x - s * .5, y - s * .6); ctx.quadraticCurveTo(x - s * .25, y - s * .26, x + s * .05, y - s * .28); ctx.lineTo(x + s * .5, y - s * .3); ctx.lineTo(x + s * .5, y - s * .38); ctx.lineTo(x + s * .03, y - s * .36); ctx.quadraticCurveTo(x - s * .22, y - s * .34, x - s * .38, y - s * .66); ctx.closePath(); };
  lona(); ctx.fillStyle = col; ctx.fill();
  ctx.save(); lona(); ctx.clip(); for (let i = -6; i < 8; i++) { ctx.fillStyle = '#fbf8f2'; ctx.fillRect(x - s * .5 + i * s * .14, y - s, s * .06, s); } ctx.restore();
  lona(); fillStroke(ctx, null, lw);
  return { asiento: y - s * .3 };
}
// una cama vista de lado (x, y = el centro de su base; w su largo). o: { col (la colcha), tapa (0..1: la colcha sube) }.
// Devuelve colchon: la y del colchón, para tumbar a alguien con POSES.tumbado (y: colchon + .17 * S).
function drawCama(ctx, x, y, w, o = {}) {
  const h = w * .22, lw = grosor(w, h) * .8, x0 = x - w / 2, col = o.col || '#2f63c9';
  sombra(ctx, x, y + 6, w * 1.05);
  rrect(ctx, x0 - w * .02, y - h * 2.2, w * .07, h * 2.2, w * .02); fillStroke(ctx, '#b47a43', lw);
  rrect(ctx, x0 + w * .95, y - h * 1.4, w * .07, h * 1.4, w * .02); fillStroke(ctx, '#b47a43', lw);
  rrect(ctx, x0, y - h * .9, w, h * .55, w * .015); fillStroke(ctx, '#b47a43', lw);
  rrect(ctx, x0 + w * .03, y - h * 1.35, w * .94, h * .5, h * .2); fillStroke(ctx, '#fbfaf5', lw);
  pinta(ctx, () => rrect(ctx, x0 + w * .06, y - h * 1.7, w * .2, h * .4, h * .2), '#ffffff', [x0 + w * .06, y - h * 1.7, w * .2, h * .4], { lw });
  return { colchon: y - h * 1.35, colcha: () => { if (!(o.tapa > 0)) return; pinta(ctx, () => rrect(ctx, x0 + w * (.97 - .62 * o.tapa), y - h * 1.6, w * .62 * o.tapa, h * .9, h * .25), col, [x0 + w * .35, y - h * 1.6, w * .62, h * .9], { lw }); } };
}
// un teclado sobre una mesa (x, y = el centro de su canto de delante; w su ancho). o: { pulsa (0..1, la tecla grande
// hundida), luz (0..1, su halo), col (la tecla grande), simbolo ('intro' | 'espacio') }. Devuelve [x, y] de la tecla
// grande (para llevar ahí la mano con hacia o apoya: mira que llegue con llega()).
function drawTeclado(ctx, x, y, w, o = {}) {
  const h = w * .32, lw = grosor(w, h) * .8, x0 = x - w / 2, top = y - h, pulsa = o.pulsa || 0;
  sombra(ctx, x, y + 4, w * 1.05, .25);
  path(ctx, [[x0, y], [x0 + w, y], [x0 + w * .95, top], [x0 + w * .05, top]]); fillStroke(ctx, '#3a3440', lw);
  for (let f = 0; f < 3; f++) for (let c = 0; c < 8; c++) { const kx = x0 + w * (.08 + c * .085), ky = top + h * (.14 + f * .27); rrect(ctx, kx, ky, w * .07, h * .2, 4); fillStroke(ctx, '#e9e4ee', Math.max(2, lw * .5)); }
  const ix = x0 + w * .85, iy = top + h * .5, iw = w * .2, ih = h * .72;
  halo(ctx, ix, iy, w * .4, o.luz || 0, '140,255,170');
  boton(ctx, ix, iy, iw, ih, '', pulsa, o.col || '#3fa35b');
  ctx.save(); ctx.translate(ix, iy + ih * .12 * pulsa); ctx.lineWidth = ih * .12; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(iw * .25, -ih * .22); ctx.lineTo(iw * .25, ih * .08); ctx.lineTo(-iw * .22, ih * .08); ctx.moveTo(-iw * .08, -ih * .06); ctx.lineTo(-iw * .24, ih * .08); ctx.lineTo(-iw * .08, ih * .22); ctx.stroke(); ctx.restore();
  return [ix, iy];
}
