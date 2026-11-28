// ---------- pantallas e interfaz: lo que sale DENTRO de un móvil, un portátil o una pantalla ----------
// Mismo trazo que el resto del look (contorno INK, colores vivos, un brillo), pero más fino: el contorno de la interfaz es
// la mitad que el de las cosas (grosor(w) * .5), para que la pantalla se lea como pantalla y no como otro objeto.
// Se dibuja dentro de la función pantalla de drawMovil, drawPortatil o drawPantalla, que ya recortan:
//   drawMovil(ctx, 700, 900, 520, (c, x, y, w, h) => { app(c, x, y, w, h, { titulo: 'Pedidos', dentro: ... }); })
// o suelta y muy grande, cuando la pantalla ES el plano (con un monigote al lado que la señala).

// una ventana de aplicación (x, y arriba a la izquierda). o: { titulo, col (la barra), fondo, dentro: (ctx, x, y, w, h)
// => {} (el contenido, debajo de la barra), sombra (true) }. Devuelve el rectángulo del contenido.
function app(ctx, x, y, w, h, o = {}) {
  const lw = Math.max(3, grosor(w, h) * .5), bh = Math.max(44, h * .1), col = o.col || '#2f63c9';
  if (o.sombra !== false) { rrect(ctx, x + 12, y + 16, w, h, w * .04); ctx.fillStyle = 'rgba(40,20,40,.22)'; ctx.fill(); }
  rrect(ctx, x, y, w, h, w * .04); fillStroke(ctx, o.fondo || '#fbfaf5', lw);
  ctx.save(); rrect(ctx, x, y, w, h, w * .04); ctx.clip();
  ctx.fillStyle = col; ctx.fillRect(x, y, w, bh); line(ctx, x, y + bh, x + w, y + bh, lw);
  ['#ff6b5e', '#ffd23a', '#5fd07a'].forEach((c, i) => { circle(ctx, x + bh * (.5 + i * .55), y + bh / 2, bh * .16); fillStroke(ctx, c, lw * .6); });
  if (o.titulo) text(ctx, o.titulo, x + w / 2, y + bh / 2 + 2, bh * .48, '#ffffff', null, 0, 'Poppins', 700);
  if (o.dentro) o.dentro(ctx, x, y + bh, w, h - bh);
  ctx.restore();
  rrect(ctx, x, y, w, h, w * .04); fillStroke(ctx, null, lw);
  return [x, y + bh, w, h - bh];
}
// un botón (x, y su centro) con su texto; pulsado (0..1) lo hunde; col su color
function boton(ctx, x, y, w, h, txt = '', pulsado = 0, col = '#3fa35b') {
  const lw = Math.max(3, h * .07), hund = h * .12 * clamp(pulsado);
  rrect(ctx, x - w / 2, y - h / 2 + h * .12, w, h, h * .35); fillStroke(ctx, mix(col, '#000000', .35), lw);
  rrect(ctx, x - w / 2, y - h / 2 + hund, w, h, h * .35); fillStroke(ctx, col, lw);
  ctx.save(); rrect(ctx, x - w / 2, y - h / 2 + hund, w, h, h * .35); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fillRect(x - w / 2, y - h / 2 + hund, w, h * .38); ctx.restore();
  if (txt) text(ctx, txt, x, y + hund + h * .03, h * .42, '#ffffff', INK, h * .08, 'Poppins', 700);
}
// el puntero (la punta en x, y). clic: el segundo del clic, con t: hace una onda y se encoge un momento
function cursor(ctx, x, y, s = 60, t = 0, clic = null) {
  const k = clic == null ? 1 : 1 - .18 * Math.sin(Math.PI * clamp((t - clic) / .2));
  if (clic != null) { const d = (t - clic) / .45; if (d > 0 && d < 1) { circle(ctx, x, y, s * (.3 + d * 1.1)); ctx.lineWidth = s * .1 * (1 - d); ctx.strokeStyle = INK; ctx.stroke(); } }
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(-.25);
  path(ctx, [[0, 0], [0, s], [s * .26, s * .76], [s * .44, s * 1.1], [s * .58, s * 1.03], [s * .42, s * .7], [s * .74, s * .7]]);
  fillStroke(ctx, '#ffffff', s * .09);
  ctx.restore();
}
// una notificación que entra desde arriba con rebote en t0 y se va en t1 (x, y su centro). o: { icono (nombre de icono()), col }
function notificacion(ctx, x, y, w, txt, t, t0, t1 = 1e9, o = {}) {
  if (t < t0 || t > t1 + .3) return;
  const h = w * .22, k = backOut(clamp((t - t0) / .3)), sal = easeIn(clamp((t - t1) / .3));
  ctx.save(); ctx.translate(x, y - (1 - k) * h * 1.5 - sal * h * 2); ctx.globalAlpha *= clamp(k * 2) * (1 - sal);
  rrect(ctx, -w / 2 + 8, -h / 2 + 12, w, h, h * .3); ctx.fillStyle = 'rgba(40,20,40,.25)'; ctx.fill();
  rrect(ctx, -w / 2, -h / 2, w, h, h * .3); fillStroke(ctx, '#ffffff', Math.max(3, h * .05));
  circle(ctx, -w / 2 + h * .55, 0, h * .32); fillStroke(ctx, o.col || '#e0392f', Math.max(3, h * .04));
  icono(ctx, o.icono || 'alerta', -w / 2 + h * .55, 0, h * .38, '#ffffff');
  text(ctx, txt, -w / 2 + h * 1.05, 0, Math.min(h * .34, (w - h * 1.3) / Math.max(1, txt.length) * 1.8), INK, null, 0, 'Poppins', 700, 'left');
  ctx.restore();
}
// una barra de progreso (x, y arriba a la izquierda) llena hasta u (0..1); con brillo que corre
function progreso(ctx, x, y, w, h, u, col = '#3fa35b', t = 0) {
  const lw = Math.max(3, h * .12);
  rrect(ctx, x, y, w, h, h / 2); fillStroke(ctx, '#e6e0d6', lw);
  const f = w * clamp(u);
  if (f > h * .5) { ctx.save(); rrect(ctx, x, y, f, h, h / 2); ctx.clip(); ctx.fillStyle = col; ctx.fillRect(x, y, f, h); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(x, y, f, h * .35);
    for (let i = -1; i < f / (h * 1.2) + 1; i++) { const sx = x + i * h * 1.2 + ((t * 120) % (h * 1.2)); path(ctx, [[sx, y + h], [sx + h * .4, y + h], [sx + h, y], [sx + h * .6, y]]); ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fill(); }
    ctx.restore(); }
  rrect(ctx, x, y, w, h, h / 2); fillStroke(ctx, null, lw);
}
// renglones de texto o de código como manchas de color (x, y arriba a la izquierda, n renglones). o: { alto (24),
// hasta (0..1, cuántos se han escrito: aparecen de izquierda a derecha), codigo (true: colores de código y sangrías),
// semilla, col }
function renglones(ctx, x, y, w, n, o = {}) {
  const R = rng(o.semilla || 5), al = o.alto || 24, hasta = o.hasta ?? 1, cols = ['#7a4bc4', '#2f63c9', '#e0392f', '#3fa35b', '#f08a3a'];
  for (let i = 0; i < n; i++) {
    const sang = o.codigo ? Math.floor(R() * 3) * al * 1.4 : 0, largo = (.45 + R() * .5) * (w - sang), u = clamp(hasta * n - i);
    if (u <= 0) break;
    let cx = x + sang, fin = x + sang + largo * u;
    while (cx < fin - 4) { const tw = Math.min(fin - cx, al * (1.5 + R() * 4)); rrect(ctx, cx, y + i * al * 1.7, tw, al, al / 2); ctx.fillStyle = o.codigo ? cols[Math.floor(R() * cols.length)] : (o.col || '#c9c2d6'); ctx.fill(); cx += tw + al * .5; }
  }
}
// una tarjeta (x, y arriba a la izquierda): un recuadro blanco con su icono o dibujo a la izquierda y su título.
// o: { titulo, icono (nombre) o dibujo: (ctx, cx, cy, r) => {}, col (el círculo del icono), renglones (2) }
function tarjeta(ctx, x, y, w, h, o = {}) {
  const lw = Math.max(3, grosor(w, h) * .5), r = h * .3;
  rrect(ctx, x + 8, y + 12, w, h, h * .18); ctx.fillStyle = 'rgba(40,20,40,.2)'; ctx.fill();
  rrect(ctx, x, y, w, h, h * .18); fillStroke(ctx, o.fondo || '#ffffff', lw);
  circle(ctx, x + h * .5, y + h / 2, r); fillStroke(ctx, o.col || '#f2b52a', lw);
  if (o.dibujo) o.dibujo(ctx, x + h * .5, y + h / 2, r); else if (o.icono) icono(ctx, o.icono, x + h * .5, y + h / 2, r * 1.1, '#ffffff');
  if (o.titulo) text(ctx, o.titulo, x + h, y + h * .36, h * .22, INK, null, 0, 'Poppins', 700, 'left');
  renglones(ctx, x + h, y + h * .58, w - h * 1.2, o.renglones ?? 1, { alto: h * .1, semilla: 3 });
}
// un interruptor (x, y su centro, ancho w): on 0..1 (pásalo con tramo para que se deslice)
function interruptor(ctx, x, y, w, on = 0, col = '#3fa35b') {
  const h = w * .5, lw = Math.max(3, h * .08), k = clamp(on);
  rrect(ctx, x - w / 2, y - h / 2, w, h, h / 2); fillStroke(ctx, k > .5 ? col : '#cfc8d8', lw);
  const bx = lerp(x - w / 2 + h / 2, x + w / 2 - h / 2, k); circle(ctx, bx, y, h * .4); fillStroke(ctx, '#ffffff', lw);
}
// iconos sencillos, todos con su contorno (x, y su centro; s su tamaño): 'si', 'no', 'alerta', 'rayo', 'candado',
// 'corazon', 'estrella', 'mas', 'casa', 'persona', 'nube', 'reloj'. col: su relleno (blanco sobre un círculo de color)
function icono(ctx, nombre, x, y, s, col = '#ffffff') {
  const lw = Math.max(3, s * .1);
  ctx.save(); ctx.translate(x, y);
  if (nombre === 'si') { ctx.beginPath(); ctx.moveTo(-s * .4, 0); ctx.lineTo(-s * .1, s * .3); ctx.lineTo(s * .45, -s * .35); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = lw * 2.6; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = lw * 1.3; ctx.strokeStyle = col; ctx.stroke(); }
  else if (nombre === 'no' || nombre === 'mas') { const a = nombre === 'no' ? Math.PI / 4 : 0; ctx.rotate(a); for (const r of [0, Math.PI / 2]) { ctx.save(); ctx.rotate(r); line(ctx, -s * .38, 0, s * .38, 0, lw * 2.6); line(ctx, -s * .38, 0, s * .38, 0, lw * 1.3, col); ctx.restore(); } }
  else if (nombre === 'alerta') { path(ctx, [[0, -s * .5], [s * .5, s * .4], [-s * .5, s * .4]]); fillStroke(ctx, col === '#ffffff' ? '#ffd23a' : col, lw); line(ctx, 0, -s * .15, 0, s * .1, lw * 1.2); circle(ctx, 0, s * .25, lw * .7); ctx.fillStyle = INK; ctx.fill(); }
  else if (nombre === 'rayo') { path(ctx, [[s * .1, -s * .55], [-s * .35, s * .08], [-s * .02, s * .08], [-s * .12, s * .55], [s * .35, -s * .1], [s * .02, -s * .1]]); fillStroke(ctx, col === '#ffffff' ? '#ffd23a' : col, lw); }
  else if (nombre === 'candado') { ctx.beginPath(); ctx.arc(0, -s * .1, s * .25, Math.PI, 0); ctx.lineWidth = lw * 2.2; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = lw; ctx.strokeStyle = '#c3cad4'; ctx.stroke(); rrect(ctx, -s * .38, -s * .1, s * .76, s * .58, s * .1); fillStroke(ctx, col === '#ffffff' ? '#f2b52a' : col, lw); circle(ctx, 0, s * .17, s * .08); ctx.fillStyle = INK; ctx.fill(); }
  else if (nombre === 'corazon') { corazonForma(ctx, 0, 0, s * .45); fillStroke(ctx, col === '#ffffff' ? '#ef3b5d' : col, lw); }
  else if (nombre === 'estrella') { star5(ctx, 0, 0, s * .5, 0, col === '#ffffff' ? '#ffd23a' : col); }
  else if (nombre === 'casa') { path(ctx, [[-s * .45, -s * .02], [0, -s * .45], [s * .45, -s * .02], [s * .32, -s * .02], [s * .32, s * .42], [-s * .32, s * .42], [-s * .32, -s * .02]]); fillStroke(ctx, col, lw); }
  else if (nombre === 'persona') { circle(ctx, 0, -s * .2, s * .2); fillStroke(ctx, col, lw); ctx.beginPath(); ctx.arc(0, s * .45, s * .38, Math.PI, 0); ctx.closePath(); fillStroke(ctx, col, lw); }
  else if (nombre === 'nube') { cloudShape(ctx, 0, 0, s * .32, 2); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = lw * .6; ctx.strokeStyle = INK; ctx.stroke(); }
  else if (nombre === 'reloj') { circle(ctx, 0, 0, s * .45); fillStroke(ctx, col, lw); line(ctx, 0, 0, 0, -s * .28, lw); line(ctx, 0, 0, s * .2, s * .05, lw); }
  ctx.restore();
}

// un terminal o línea de órdenes (x, y arriba a la izquierda; dentro de una pantalla o suelto y grande). Fondo oscuro, el
// símbolo verde, la orden y el cursor que parpadea. o: { t, texto (la orden, CORTA: de 2 a 4 palabras, se escribe en
// Poppins grande, nunca letra pequeña), escrito (0..1, cuánto de la orden), enviado (0..1: la orden se pone verde y salen
// renglones de respuesta), alto (el de la letra: h * .12 por defecto, nunca menos de 44 px en el cuadro final) }
function consola(ctx, x, y, w, h, o = {}) {
  const t = o.t || 0, env = o.enviado || 0, al = o.alto || h * .12, px = x + w * .06, py = y + h * .1 + al * .6;
  ctx.fillStyle = '#1e1a2b'; ctx.fillRect(x, y, w, h);
  ctx.save(); ctx.lineWidth = al * .16; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#5fd07a';
  ctx.beginPath(); ctx.moveTo(px, py - al * .3); ctx.lineTo(px + al * .3, py); ctx.lineTo(px, py + al * .3); ctx.stroke(); ctx.restore();
  const tx = px + al * .6, txt = (o.texto || '').slice(0, Math.round((o.texto || '').length * clamp(o.escrito ?? 1)));
  ctx.font = `700 ${al}px Poppins`;
  let cx = tx;
  if (o.texto) { text(ctx, txt, tx, py + al * .04, al, env > 0 ? mix('#f4f1ea', '#5fd07a', env) : '#f4f1ea', null, 0, 'Poppins', 700, 'left'); cx = tx + ctx.measureText(txt).width; }
  else { const R = rng(4), fin = tx + (w * .7) * clamp(o.escrito ?? 1); while (cx < fin - 2) { const tw = Math.min(fin - cx, al * (1.2 + R() * 3)); rrect(ctx, cx, py - al * .3, tw, al * .6, al * .3); ctx.fillStyle = '#f4f1ea'; ctx.fill(); cx += tw + al * .4; } }
  if (env <= 0 && Math.floor(t * 3) % 2 === 0) { ctx.fillStyle = '#ffd23a'; ctx.fillRect(cx + al * .12, py - al * .45, al * .45, al * .9); }
  if (env > 0) renglones(ctx, px, py + al * 1.2, w * .86, Math.max(1, Math.floor((h - al * 2.6) / (al * .55 * 1.7))), { alto: al * .55, hasta: env, codigo: true, semilla: 9 });
}
// una lista de tareas que se van haciendo solas (x, y arriba a la izquierda): n filas; hechas (0..n, con decimales: la
// que se está marcando). Cada fila: una casilla que se llena de verde con su visto y un renglón. o: { alto (fila, 90),
// col }. Para «lo hace solo», «ya está», «paso a paso»: lo que se termina se ve terminarse.
function lista(ctx, x, y, w, n, hechas = 0, o = {}) {
  const al = o.alto || 90, col = o.col || '#3fa35b', lw = Math.max(3, al * .06);
  for (let i = 0; i < n; i++) {
    const yy = y + i * al * 1.25, k = clamp(hechas - i), cs = al * .8;
    rrect(ctx, x + 6, yy + 8, w, al, al * .25); ctx.fillStyle = 'rgba(40,20,40,.18)'; ctx.fill();
    rrect(ctx, x, yy, w, al, al * .25); fillStroke(ctx, k >= 1 ? '#effaf1' : '#ffffff', lw);
    rrect(ctx, x + al * .1, yy + al * .1, cs, cs, cs * .25); fillStroke(ctx, k > 0 ? col : '#e6e0d6', lw);
    if (k > 0) { ctx.save(); ctx.translate(x + al * .1 + cs / 2, yy + al * .1 + cs / 2); const e = backOut(k); ctx.scale(e, e); icono(ctx, 'si', 0, 0, cs * .9); ctx.restore(); }
    renglones(ctx, x + al * 1.1, yy + al * .38, w - al * 1.3, 1, { alto: al * .24, semilla: 20 + i, col: k >= 1 ? '#9ccfa8' : '#c9c2d6' });
  }
}
