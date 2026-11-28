// ---------- los efectos de dibujos animados: lo que dice cómo se siente algo o que algo acaba de pasar ----------
// Todos salen de un momento (t0, el segundo en que pasa) y del tiempo t: nada se guarda de un fotograma al siguiente.
// Los de cuerpo.js y lib.js siguen valiendo: puff (polvo, humo), burst (estrella de impacto), star5, sweat (gota),
// sparkle (destello).

// corazones que salen de (x, y) desde t0 y suben, laten y se van (n, tamaño s)
function corazones(ctx, x, y, t, t0, n = 4, s = 50, dura = 1.4) {
  const R = rng(Math.round(t0 * 100) + 3);
  for (let i = 0; i < n; i++) {
    const d = t - t0 - i * .12; const dx = (R() - .5) * s * 4, dy = s * (2.5 + R() * 2); if (d < 0 || d > dura) continue;
    const k = d / dura, sc = backOut(clamp(d / .2)) * (1 + .08 * Math.sin(d * 18));
    ctx.save(); ctx.globalAlpha *= 1 - clamp((k - .7) / .3);
    const cx = x + dx * easeOut(k), cy = y - dy * easeOut(k);
    ctx.translate(cx, cy); ctx.rotate((R() - .5) * .5); corazonForma(ctx, 0, 0, s * sc); fillStroke(ctx, '#ef3b5d', s * .12);
    ellipse(ctx, -s * .35 * sc, -s * .25 * sc, s * .18 * sc, s * .1 * sc, -.5); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fill();
    ctx.restore();
  }
}
// un signo que salta encima de una cabeza: '!' sorpresa, '?' duda, '!?'... (aparece en t0, se va en t1)
function signo(ctx, x, y, t, t0, t1, txt = '!', s = 130, col = '#ffe14d') {
  if (t < t0 || t > t1) return;
  const a = backOut(clamp((t - t0) / .15)) * (1 - clamp((t - t1 + .12) / .12));
  ctx.save(); ctx.translate(x, y - 20 * Math.sin(clamp((t - t0) / .25) * Math.PI)); ctx.scale(a, a); ctx.rotate(Math.sin((t - t0) * 9) * .06);
  text(ctx, txt, 0, 0, s, col, INK, s * .12, 'Poppins', 700); ctx.restore();
}
// rayitas de sorpresa alrededor de una cabeza (x, y el centro, r su radio); a 0..1
function emanata(ctx, x, y, r, a = 1, n = 7) {
  if (a <= 0) return;
  for (let i = 0; i < n; i++) { const an = -Math.PI * .95 + i / (n - 1) * Math.PI * .9, r0 = r * (1.15 + .1 * (1 - a)), r1 = r0 + r * .35 * a; line(ctx, x + Math.cos(an) * r0, y + Math.sin(an) * r0, x + Math.cos(an) * r1, y + Math.sin(an) * r1, Math.max(4, r * .06), INK); }
}
// líneas de velocidad detrás de algo que se mueve (x, y su centro; dir: ángulo hacia donde va; a 0..1)
function lineasVelocidad(ctx, x, y, dir, largo, ancho, a = 1, t = 0, n = 6) {
  if (a <= 0) return; const R = rng(7);
  ctx.save(); ctx.translate(x, y); ctx.rotate(dir + Math.PI); ctx.globalAlpha *= a;
  for (let i = 0; i < n; i++) { const off = (R() - .5) * ancho, l = largo * (.5 + R() * .5), s = ((t * 3 + R()) % 1) * largo * .2; line(ctx, ancho * .2 + s, off, ancho * .2 + s + l, off, 6 + R() * 5, 'rgba(255,255,255,.9)'); line(ctx, ancho * .2 + s, off, ancho * .2 + s + l, off, 2.5, INK); }
  ctx.restore();
}
// un número que corre de a a b entre t0 y t1 y salta al llegar (formato: n => texto)
function cifra(ctx, x, y, t, t0, t1, a, b, formato = n => String(Math.round(n)), s = 120, col = '#ffe14d', rot = -.05) {
  if (t < t0) return;
  const k = clamp((t - t0) / (t1 - t0)), v = lerp(a, b, easeOut(k)), pop = 1 + .22 * Math.max(0, 1 - Math.abs(t - t1) * 7), ent = backOut(clamp((t - t0) / .18));
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(pop * ent, pop * ent);
  ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
  text(ctx, formato(v), 0, 0, s, col, INK, s * .16, 'Poppins', 700); ctx.shadowColor = 'transparent'; text(ctx, formato(v), 0, 0, s, col, INK, 0, 'Poppins', 700);
  ctx.restore();
}
// un rótulo grande que entra de golpe y se queda (lo que el subtítulo no dice: una cifra, un nombre)
function rotulo(ctx, txt, x, y, t, t0, s = 110, fondo = '#ffd23a', col = INK, rot = -.04) {
  if (t < t0) return;
  const k = backOut(clamp((t - t0) / .2));
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  ctx.font = `700 ${s}px Poppins`; const w = ctx.measureText(txt).width + s * .8;
  rrect(ctx, -w / 2 + 10, -s * .7 + 12, w, s * 1.4, s * .3); ctx.fillStyle = 'rgba(40,20,30,.3)'; ctx.fill();
  rrect(ctx, -w / 2, -s * .7, w, s * 1.4, s * .3); fillStroke(ctx, fondo, s * .08);
  text(ctx, txt, 0, s * .04, s, col, null, 0, 'Poppins', 700);
  ctx.restore();
}
// un bocadillo (x, y = la punta, hacia donde habla; dentro, dibuja(ctx, cx, cy) o un texto)
function bocadillo(ctx, x, y, w, h, a = 1, dentro, lado = 1, nube = false) {
  if (a <= 0) return; const cx = x + lado * w * .35, cy = y - h * .75;
  ctx.save(); ctx.translate(x, y); ctx.scale(a, a); ctx.translate(-x, -y);
  if (nube) { ctx.beginPath(); for (let i = 0; i < 9; i++) { const an = i / 9 * TAU; ctx.moveTo(cx + Math.cos(an) * w * .42 + h * .2, cy + Math.sin(an) * h * .38); ctx.arc(cx + Math.cos(an) * w * .42, cy + Math.sin(an) * h * .38, h * .2, 0, TAU); } fillStroke(ctx, '#ffffff', 6); ellipse(ctx, cx, cy, w * .44, h * .4); ctx.fillStyle = '#fff'; ctx.fill(); for (const [k, r] of [[.25, .07], [.12, .045]]) { circle(ctx, lerp(x, cx, k), lerp(y, cy + h * .4, k), h * r); fillStroke(ctx, '#fff', 5); } }
  else { ctx.beginPath(); ctx.ellipse(cx, cy, w / 2, h / 2, 0, 0, TAU); ctx.moveTo(cx - lado * w * .12, cy + h * .4); ctx.lineTo(x, y); ctx.lineTo(cx + lado * w * .05, cy + h * .45); fillStroke(ctx, '#ffffff', 6); ellipse(ctx, cx, cy, w / 2 - 3, h / 2 - 3); ctx.fillStyle = '#fff'; ctx.fill(); }
  if (typeof dentro === 'function') dentro(ctx, cx, cy); else if (dentro) text(ctx, dentro, cx, cy, Math.min(h * .4, w * .9 / Math.max(1, dentro.length) * 1.7), INK, null, 0, 'Poppins', 700);
  ctx.restore();
}
// una onda que se abre desde (x, y) en t0 (un golpe, algo que aparece)
function onda(ctx, x, y, t, t0, r = 300, col = '#ffffff', dura = .45) {
  const d = (t - t0) / dura; if (d < 0 || d > 1) return;
  circle(ctx, x, y, r * easeOut(d)); ctx.lineWidth = 18 * (1 - d) + 2; ctx.strokeStyle = col; ctx.globalAlpha = 1 - d; ctx.stroke(); ctx.globalAlpha = 1;
}
// un golpe de dibujos: estrella de impacto + onda + polvo, en t0 (dura ~.5 s); txt opcional ('¡PAM!')
function impacto(ctx, x, y, t, t0, s = 1, txt = '') {
  const k = t - t0; if (k < 0 || k > .55) return;
  const sc = backOut(clamp(k / .1)) * (1 - clamp((k - .3) / .25));
  onda(ctx, x, y, t, t0, 260 * s, '#fff6c4');
  ctx.save(); ctx.translate(x, y); ctx.scale(sc * s, sc * s); burst(ctx, 0, 0, 170, 12, '#ffd23a', 7 + Math.round(t0 * 10)); burst(ctx, 0, 0, 90, 10, '#fff6c4', 9);
  if (txt) text(ctx, txt, 0, 0, 80, '#e0392f', INK, 14, 'Poppins', 700);
  ctx.restore();
  puff(ctx, x - 120 * s, y + 60 * s, 60 * s * (1 + k * 2), t, '#f3efe6', 5, 1 - k / .55); puff(ctx, x + 130 * s, y + 50 * s, 55 * s * (1 + k * 2), t, '#f3efe6', 6, 1 - k / .55);
}
// estrellitas que giran sobre una cabeza (mareo)
function estrellasMareo(ctx, x, y, r, t, n = 3) { for (let i = 0; i < n; i++) { const a = t * 5 + i * TAU / n; star5(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r * .25, r * .22, t * 3, '#ffe14d'); } }
// zzz de quien duerme o se aburre
function zzz(ctx, x, y, t, s = 60) { for (let i = 0; i < 3; i++) { const ph = (t * .6 + i / 3) % 1; ctx.save(); ctx.globalAlpha = Math.sin(ph * Math.PI); text(ctx, 'z', x + ph * s * 1.2, y - ph * s * 2.4, s * (.6 + ph * .6), '#ffffff', INK, s * .1, 'Poppins', 700); ctx.restore(); } }
// una nube negra con lluvia sobre una cabeza (fastidio, mala suerte)
function nubeNegra(ctx, x, y, s, t, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a;
  for (let i = 0; i < 6; i++) { const ph = (t * 2.2 + i / 6) % 1; line(ctx, x - s * .8 + i * s * .32, y + s * .3 + ph * s * 1.4, x - s * .85 + i * s * .32, y + s * .45 + ph * s * 1.4, s * .06, '#5ab8f0'); }
  ctx.beginPath(); for (const [bx, by, br] of [[-.6, .1, .45], [0, -.2, .6], [.6, .05, .45]]) { ctx.moveTo(x + bx * s + br * s, y + by * s); ctx.arc(x + bx * s, y + by * s, br * s, 0, TAU); } fillStroke(ctx, '#5a5868', s * .06);
  ctx.restore();
}
// un sello que cae y se estampa (x, y su centro) en t0; txt en mayúsculas
function sello(ctx, x, y, t, t0, txt, s = 1, col = '#d42a2a', rot = -.2) {
  const k = t - t0; if (k < -.15) return;
  const sc = k < 0 ? 1.6 + (-k / .15) * .6 : k < .08 ? 1.15 - k : 1;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc * s, sc * s); ctx.globalAlpha *= k < 0 ? .5 : .92;
  ctx.font = '700 120px Poppins'; const w = ctx.measureText(txt).width + 110;
  rrect(ctx, -w / 2, -100, w, 200, 24); ctx.lineWidth = 20; ctx.strokeStyle = col; ctx.stroke();
  rrect(ctx, -w / 2 + 26, -74, w - 52, 148, 14); ctx.lineWidth = 6; ctx.stroke();
  text(ctx, txt, 0, 8, 120, col, null, 0, 'Poppins', 700);
  ctx.globalCompositeOperation = 'destination-out'; const R = rng(77); for (let i = 0; i < 60; i++) { circle(ctx, -w / 2 + R() * w, -100 + R() * 200, 1.5 + R() * 3.5); ctx.fill(); }
  ctx.restore();
}
// confeti que cae desde arriba a partir de t0
function confeti(ctx, t, t0, n = 60, dura = 2.2) {
  const d = t - t0; if (d < 0 || d > dura) return; const R = rng(91);
  for (let i = 0; i < n; i++) { const x = R() * 1200 - 60, v = 500 + R() * 600, y = -60 + d * v - R() * 400, a = R() * TAU + d * (3 + R() * 5); if (y < -50 || y > 2000) continue; ctx.save(); ctx.translate(x + Math.sin(d * 3 + i) * 30, y); ctx.rotate(a); ctx.scale(1, Math.cos(d * 8 + i)); ctx.fillStyle = PROD[i % PROD.length]; ctx.fillRect(-14, -8, 28, 16); ctx.restore(); }
}
// una flecha curva de dibujos de (x0, y0) a (x1, y1), dibujada hasta p (0..1)
function flecha(ctx, x0, y0, x1, y1, p = 1, col = '#e0392f', curva = .3, grosor = 16) {
  if (p <= 0) return;
  const mx = (x0 + x1) / 2 - (y1 - y0) * curva, my = (y0 + y1) / 2 + (x1 - x0) * curva;
  const pt = u => [(1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * mx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * my + u * u * y1];
  ctx.beginPath(); for (let i = 0; i <= 30; i++) { const q = pt(i / 30 * p); i ? ctx.lineTo(...q) : ctx.moveTo(...q); }
  ctx.lineCap = 'round'; ctx.lineWidth = grosor + 10; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = grosor; ctx.strokeStyle = col; ctx.stroke();
  const a = pt(p), b = pt(Math.max(0, p - .05)), an = Math.atan2(a[1] - b[1], a[0] - b[0]);
  ctx.save(); ctx.translate(...a); ctx.rotate(an); path(ctx, [[grosor * 1.6, 0], [-grosor, -grosor * 1.4], [-grosor, grosor * 1.4]]); fillStroke(ctx, col, 6); ctx.restore();
}
// un fogonazo de pantalla entera (blanco) que se apaga; a: cuánto, ya calculado (0..1)
function fogonazo(ctx, a, col = '255,250,230') { if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(${col},${clamp(a)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
// rayas de temblor a los lados de algo que se tambalea (x, y, alto h)
function tembleque(ctx, x, y, h, a = 1, t = 0) {
  if (a <= 0) return;
  for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const yy = y - h * (.3 + i * .22), xx = x + sd * (h * .45 + i * 8) + Math.sin(t * 40 + i) * 4; ctx.save(); ctx.globalAlpha *= a; ctx.beginPath(); ctx.arc(xx, yy, 30 + i * 12, sd > 0 ? -.6 : Math.PI - .6, sd > 0 ? .6 : Math.PI + .6); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore(); }
}

// agua y líquidos: una gota de pie (base en x, y; s su alto) con su brillo y, si se quiere, cara (caraEn). o: { col, cara, t }
function drawGota(ctx, x, y, s, o = {}) {
  const w = s * .78, top = y - s, col = o.col || '#4aa8ec';
  const forma = () => { ctx.beginPath(); ctx.moveTo(x, top); ctx.bezierCurveTo(x + w * .25, top + s * .3, x + w * .5, top + s * .45, x + w * .5, top + s * .7);
    ctx.bezierCurveTo(x + w * .5, y + s * .02, x - w * .5, y + s * .02, x - w * .5, top + s * .7); ctx.bezierCurveTo(x - w * .5, top + s * .45, x - w * .25, top + s * .3, x, top); ctx.closePath(); };
  if (o.sombra !== false) sombra(ctx, x, y + 2, w * .9);
  pinta(ctx, forma, col, [x - w / 2, top, w, s], { brillo: true });
  if (o.cara) caraEn(ctx, x, top + s * .66, w * .3, o.cara, o.t || 0);
}
// una salpicadura en t0 (x, y = la superficie del líquido): una corona que sube y baja y gotas que saltan y caen.
// s: tamaño (1 para un cubito en un vaso grande); col: el color del líquido. Dura unos .8 s.
function salpicadura(ctx, x, y, t, t0, s = 1, col = '#7cc7f2') {
  const d = t - t0; if (d < 0 || d > .8) return; const R = rng(33), lw = Math.max(3, 5 * s);
  const cor = Math.sin(clamp(d / .45) * Math.PI);
  if (cor > 0) { ctx.beginPath(); const n = 7, ww = 150 * s * (1 + d); ctx.moveTo(x - ww, y);
    for (let i = 0; i <= n; i++) { const xx = x - ww + 2 * ww * i / n; ctx.lineTo(xx, y - (i % 2 ? 40 : 110) * s * cor); }
    ctx.lineTo(x + ww, y); ctx.closePath(); fillStroke(ctx, col, lw); }
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (R() - .5) * 2.2, v = (500 + R() * 500) * s, px = x + Math.cos(a) * v * d, py = y + Math.sin(a) * v * d + 1400 * s * d * d;
    circle(ctx, px, py, (16 + R() * 14) * s * (1 - d)); fillStroke(ctx, col, lw); }
}
// la superficie de un líquido vista de lado, con su ola (x0 a x1, en y): para un vaso, un lago, una bañera. Se dibuja
// recortada dentro de su recipiente; a: cuánto se mueve (0 quieta)
function superficie(ctx, x0, x1, y, t, a = 1, col = '#5ab4ee', fondo = 400) {
  ctx.beginPath(); ctx.moveTo(x0, y + fondo);
  for (let x = x0; x <= x1 + 1; x += 12) ctx.lineTo(x, y + Math.sin(x * .02 + t * 4) * 10 * a);
  ctx.lineTo(x1, y + fondo); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  ctx.beginPath(); for (let x = x0; x <= x1 + 1; x += 12) { const yy = y + Math.sin(x * .02 + t * 4) * 10 * a; x === x0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); }
  ctx.lineWidth = 6; ctx.strokeStyle = mix(col, '#ffffff', .5); ctx.stroke();
}
