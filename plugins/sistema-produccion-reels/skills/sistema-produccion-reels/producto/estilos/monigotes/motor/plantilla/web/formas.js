// ---------- las formas base: así se hace CUALQUIER cosa en este look ----------
// La receta de una cosa es siempre la misma, y estas piezas la hacen sola:
//   1. su sombra de contacto en el suelo                         sombra(ctx, x, y, ancho)
//   2. el relleno de un color vivo                               pinta(ctx, forma, color, caja)
//   3. el lado de sombra (la luz viene de arriba a la izquierda)  (pinta lo hace: un 16 % más oscuro a la derecha)
//   4. un brillo blanco (si es liso o brillante)                  (pinta lo hace con brillo: true)
//   5. el contorno de tinta INK, grueso                           (pinta lo hace: un 3,5 % del lado menor, 4 px mínimo)
// Con bloque (una caja en tres cuartos), cilindro (bote, vaso, pila, columna) y bola (fruta, planeta, globo) se arma casi
// todo: una nevera es un bloque alto; un servidor, bloques apilados; una lata, un cilindro; una molécula, bolas.
// Todas se apoyan en (x, y) = el centro de su base, salvo bola (su centro).

// sombra de contacto bajo cualquier cosa (w: su ancho)
function sombra(ctx, x, y, w, a = .22) { ellipse(ctx, x, y, w / 2, w * .09); ctx.fillStyle = `rgba(40,20,30,${a})`; ctx.fill(); }
// el lado de sombra de una forma ya trazada (clip), de x0 hacia la derecha
function ladoSombra(ctx, forma, x0, ancho, a = .16) { ctx.save(); forma(); ctx.clip(); ctx.fillStyle = `rgba(40,15,40,${a})`; ctx.fillRect(x0, -5000, ancho, 10000); ctx.restore(); }
// el grosor de contorno que toca a algo de ancho w y alto h
const grosor = (w, h = w) => Math.max(4, Math.min(w, h) * .035);

// pinta una forma con la receta del look. forma: () => { ctx.beginPath(); ... } (sin rellenar); caja: [x, y, w, h] su
// rectángulo; o: { sombra (.16, cuánto se oscurece su lado), lado (.38, qué parte del ancho), brillo (false: una franja
// blanca), lw (el contorno), luz (-1: la sombra a la derecha; 1, a la izquierda) }
function pinta(ctx, forma, col, caja, o = {}) {
  const [x, y, w, h] = caja, lw = o.lw ?? grosor(w, h), lado = o.lado ?? .38;
  forma(); ctx.fillStyle = col; ctx.fill();
  ctx.save(); forma(); ctx.clip();
  if ((o.sombra ?? .16) > 0) { ctx.fillStyle = `rgba(40,15,40,${o.sombra ?? .16})`; if ((o.luz ?? -1) < 0) ctx.fillRect(x + w * (1 - lado), y - 5, w * lado + 10, h + 10); else ctx.fillRect(x - 5, y - 5, w * lado + 5, h + 10); }
  if (o.brillo) { ctx.fillStyle = 'rgba(255,255,255,.38)'; path(ctx, [[x + w * .12, y], [x + w * .3, y], [x + w * .12, y + h], [x - w * .06, y + h]]); ctx.fill(); }
  ctx.restore();
  if (lw > 0) { forma(); fillStroke(ctx, null, lw); }
}
// una franja de brillo suelta (sobre algo ya dibujado): de (x, y) con ancho w y alto h, inclinada
function brillo(ctx, x, y, w, h, a = .45) { ctx.save(); ctx.fillStyle = `rgba(255,255,255,${a})`; path(ctx, [[x + h * .25, y], [x + h * .25 + w, y], [x + w, y + h], [x, y + h]]); ctx.fill(); ctx.restore(); }

// un bloque en tres cuartos (frente, lado derecho y tapa): electrodomésticos, edificios, cajas, servidores, muebles.
// o: { col, fondo (.3: cuánto se ve el lado, en partes del ancho), r (radio del frente), tapa (color), lado (color),
//      frente: (ctx, x0, top, w, h) => {} (lo que lleva delante: puertas, botones, una etiqueta), brillo, sombra (true) }
// Devuelve { x0, top, w, h, d, dy } para poner cosas encima (la tapa está en top - dy).
function bloque(ctx, x, y, w, h, o = {}) {
  const c = o.col || '#e0392f', d = w * (o.fondo ?? .3), dy = d * .55, lw = o.lw ?? grosor(w, h), x0 = x - w / 2, top = y - h, r = o.r ?? Math.min(w, h) * .04;
  if (o.sombra !== false) sombra(ctx, x + d * .4, y + 4, w + d);
  if (d > 0) {
    path(ctx, [[x0 + w, y], [x0 + w + d, y - dy], [x0 + w + d, top - dy], [x0 + w, top]]); fillStroke(ctx, o.lado || mix(c, '#3a1a30', .3), lw);
    path(ctx, [[x0, top], [x0 + w, top], [x0 + w + d, top - dy], [x0 + d, top - dy]]); fillStroke(ctx, o.tapa || mix(c, '#ffffff', .22), lw);
  }
  const fr = () => rrect(ctx, x0, top, w, h, r);
  fr(); ctx.fillStyle = c; ctx.fill();
  ctx.save(); fr(); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(x0, top, w * .16, h);
  if (o.brillo) brillo(ctx, x0 + w * .22, top, w * .1, h, .3);
  if (o.frente) o.frente(ctx, x0, top, w, h);
  ctx.restore();
  fr(); fillStroke(ctx, null, lw);
  return { x0, top, w, h, d, dy };
}
// un cilindro de pie (bote, vaso, lata, pila, depósito, columna). o: { col, tapa (color de la boca), banda: [v0, v1, color]
// (una franja de etiqueta, de 0 abajo a 1 arriba), frente: (ctx, x0, top, w, h) => {}, vidrio (true: transparente), lleno
// (0..1, el líquido si es de vidrio), liquido (color) }
function cilindro(ctx, x, y, w, h, o = {}) {
  const c = o.col || '#2fb3b0', e = w * .18, lw = o.lw ?? grosor(w, h), x0 = x - w / 2, top = y - h;
  sombra(ctx, x, y + 4, w * 1.15);
  const cuerpo = () => { ctx.beginPath(); ctx.moveTo(x0, top); ctx.lineTo(x0, y); ctx.ellipse(x, y, w / 2, e, 0, Math.PI, 0, true); ctx.lineTo(x0 + w, top); ctx.closePath(); };
  if (o.vidrio) {
    cuerpo(); ctx.fillStyle = 'rgba(215,240,255,.55)'; ctx.fill();
    if (o.lleno) { ctx.save(); cuerpo(); ctx.clip(); const ly = y - h * clamp(o.lleno); ctx.fillStyle = o.liquido || c; ctx.fillRect(x0 - 5, ly, w + 10, h + e * 2); ellipse(ctx, x, ly, w / 2, e); ctx.fillStyle = mix(o.liquido || c, '#ffffff', .3); ctx.fill(); ctx.restore(); }
  } else { cuerpo(); ctx.fillStyle = c; ctx.fill(); }
  ctx.save(); cuerpo(); ctx.clip();
  if (o.banda) { const [v0, v1, bc] = o.banda; ctx.fillStyle = bc; ctx.fillRect(x0 - 5, y - h * v1, w + 10, h * (v1 - v0)); }
  if (o.frente) o.frente(ctx, x0, top, w, h);
  ctx.fillStyle = 'rgba(40,15,40,.16)'; ctx.fillRect(x0 + w * .64, top - e, w * .4, h + e * 2);
  ctx.fillStyle = `rgba(255,255,255,${o.vidrio ? .6 : .35})`; ctx.fillRect(x0 + w * .14, top + e, w * .08, h - e * 1.5);
  ctx.restore();
  cuerpo(); fillStroke(ctx, null, lw);
  ellipse(ctx, x, top, w / 2, e); fillStroke(ctx, o.tapa || (o.vidrio ? 'rgba(235,248,255,.7)' : mix(c, '#ffffff', .25)), lw);
}
// una bola con su volumen (centro en x, y): fruta, planeta, pelota, átomo, globo. o: { brillo (true), sombra (true: la del suelo, a r * 1.1 debajo) }
function bola(ctx, x, y, r, col = '#e0392f', o = {}) {
  if (o.sombra) sombra(ctx, x, y + r * 1.05, r * 1.6);
  circle(ctx, x, y, r); ctx.fillStyle = col; ctx.fill();
  ctx.save(); circle(ctx, x, y, r); ctx.clip();
  ctx.beginPath(); ctx.arc(x, y, r + 2, 0, TAU); ctx.arc(x - r * .22, y - r * .22, r * 1.02, 0, TAU, true); ctx.fillStyle = 'rgba(40,15,40,.2)'; ctx.fill();
  ctx.restore();
  if (o.brillo !== false) { ellipse(ctx, x - r * .38, y - r * .42, r * .24, r * .13, -.7); ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fill(); }
  circle(ctx, x, y, r); fillStroke(ctx, null, o.lw ?? grosor(r * 2));
}
