// ---------- cifras, flechas y procesos con el trazo del look ----------
// Un esquema en este look nunca es una diapositiva: va dentro de un sitio (en una pizarra, en una pantalla, en el suelo
// del escenario, sobre fondoRayos como mucho una vez) y con un monigote que lo señala o reacciona. Todo crece con un
// número u (0..1) que sacas de tramo(t, palabra('x'), palabra('x') + .6): así entra en la palabra que lo nombra.
// Lo que ya hay en otros archivos: cifra, rotulo, flecha (efectos.js); drawBarras, drawMedidor, drawTermometro (cosas.js).

// un proceso en pasos: nodos redondos unidos por un camino grueso, que se encienden uno a uno.
// pts: [[x, y], ...]; u: por dónde va (0 nada, 1 el primero encendido, n todos); o: { r (70), col (el encendido),
// apagado, dibuja: (ctx, i, x, y, r) => {} (lo de dentro de cada nodo; si no, su número), curva (.15) }
function pasos(ctx, pts, u, o = {}) {
  const r = o.r || 70, col = o.col || '#3fa35b', apag = o.apagado || '#e6e0d6', cur = o.curva ?? .15;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], d = Math.hypot(x1 - x0, y1 - y0), k = clamp(u - 1 - i);
    const ax = x0 + (x1 - x0) * r / d, ay = y0 + (y1 - y0) * r / d, bx = x1 - (x1 - x0) * (r + 18) / d, by = y1 - (y1 - y0) * (r + 18) / d;
    flechaPlana(ctx, ax, ay, bx, by, 1, apag, cur, r * .22, false);
    if (k > 0) flechaPlana(ctx, ax, ay, bx, by, easeOut(k), col, cur, r * .22, k > .95);
  }
  pts.forEach(([x, y], i) => {
    const on = clamp(u - i), pop = on > 0 ? backOut(clamp(on * 3)) : 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(pop, pop);
    if (on >= 1 && u < i + 2) halo(ctx, 0, 0, r * 2.2, .7);
    bola(ctx, 0, 0, r, on > 0 ? col : apag, { lw: grosor(r * 2) * 1.3 });
    if (o.dibuja) o.dibuja(ctx, i, 0, 0, r); else text(ctx, String(i + 1), 0, 4, r * .9, on > 0 ? '#ffffff' : '#9a92a6', INK, on > 0 ? r * .14 : 0, 'Poppins', 700);
    ctx.restore();
  });
}
// una flecha de trazo plano (sin la curva de dibujo de flecha()): de (x0, y0) a (x1, y1), hasta p; punta: si lleva punta
function flechaPlana(ctx, x0, y0, x1, y1, p = 1, col = '#e0392f', curva = 0, gr = 16, punta = true) {
  if (p <= 0) return;
  const mx = (x0 + x1) / 2 - (y1 - y0) * curva, my = (y0 + y1) / 2 + (x1 - x0) * curva;
  const pt = u => [(1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * mx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * my + u * u * y1];
  ctx.beginPath(); for (let i = 0; i <= 24; i++) { const q = pt(i / 24 * p); i ? ctx.lineTo(...q) : ctx.moveTo(...q); }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = gr + Math.max(8, gr * .5); ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = gr; ctx.strokeStyle = col; ctx.stroke();
  if (punta) { const a = pt(p), b = pt(Math.max(0, p - .04)), an = Math.atan2(a[1] - b[1], a[0] - b[0]); ctx.save(); ctx.translate(...a); ctx.rotate(an); path(ctx, [[gr * 1.5, 0], [-gr * .8, -gr * 1.4], [-gr * .8, gr * 1.4]]); fillStroke(ctx, col, Math.max(5, gr * .3)); ctx.restore(); }
}
// un recorrido: un camino ancho (carretera, cinta, cable, río) por pts, con línea discontinua, y algo que viaja por él.
// p: dónde va el viajero (0..1 del camino); o: { ancho (70), col, raya, viajero: (ctx, x, y, angulo) => {}, hasta (1:
// cuánto camino se ha dibujado) }. Devuelve [x, y] del viajero.
function recorrido(ctx, pts, p, o = {}) {
  const an = o.ancho || 70, col = o.col || '#5a5862', raya = o.raya || '#f4f1ea';
  const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
  const en = u => { let d = clamp(u) * tot; for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) { const k = L[i] ? clamp(d / L[i]) : 0; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k), Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0])]; } d -= L[i]; } };
  const hasta = o.hasta ?? 1;
  ctx.beginPath(); ctx.moveTo(...pts[0]); for (let u = .01; u <= hasta + 1e-6; u += .01) ctx.lineTo(...en(u).slice(0, 2));
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.lineWidth = an + 14; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = an; ctx.strokeStyle = col; ctx.stroke();
  ctx.setLineDash([an * .5, an * .5]); ctx.lineWidth = an * .1; ctx.strokeStyle = raya; ctx.stroke(); ctx.setLineDash([]);
  const v = en(p); if (o.viajero) o.viajero(ctx, v[0], v[1], v[2]);
  return v;
}
// una tarta de quesitos con grosor (x, y su centro; r su radio). partes: [0.25, 0.75] (suman 1); u (0..1) cuánto se ha
// dibujado; saca: el índice de la porción que se separa (o -1); etiquetas: textos dentro de cada porción
function tarta(ctx, x, y, r, partes, u = 1, cols = PROD, saca = -1, etiquetas = []) {
  const gr = r * .16, ry = r * .62, lw = grosor(r * 2) * .8;
  sombra(ctx, x, y + ry + gr + 6, r * 2.1);
  let a0 = -Math.PI / 2; const fin = a0 + TAU * clamp(u);
  partes.forEach((pp, i) => {
    let a1 = Math.min(a0 + pp * TAU, fin); if (a1 <= a0) return;
    const m = (a0 + a1) / 2, off = i === saca ? r * .18 : 0, ox = Math.cos(m) * off, oy = Math.sin(m) * off * .62, c = cols[i % cols.length];
    // el canto (solo lo que mira hacia delante)
    ctx.beginPath(); ctx.ellipse(x + ox, y + oy + gr, r, ry, 0, Math.max(a0, 0), Math.min(a1, Math.PI)); ctx.ellipse(x + ox, y + oy, r, ry, 0, Math.min(a1, Math.PI), Math.max(a0, 0), true); ctx.closePath();
    if (Math.min(a1, Math.PI) > Math.max(a0, 0)) fillStroke(ctx, mix(c, '#2a1030', .3), lw);
    ctx.beginPath(); ctx.moveTo(x + ox, y + oy); ctx.ellipse(x + ox, y + oy, r, ry, 0, a0, a1); ctx.closePath(); fillStroke(ctx, c, lw);
    if (etiquetas[i] && u >= 1) text(ctx, etiquetas[i], x + ox + Math.cos(m) * r * .55, y + oy + Math.sin(m) * ry * .55, r * .22, '#ffffff', INK, r * .04, 'Poppins', 700);
    a0 += pp * TAU;
  });
  ellipse(ctx, x - r * .35, y - ry * .5, r * .25, ry * .12, -.3); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fill();
}
// una lupa: lo de dentro se ve más grande (x, y el centro del cristal; r su radio). dentro: (ctx) => {} dibuja el
// mundo; se dibuja con zoom alrededor de (cx, cy) del mundo. ang: hacia dónde sale el mango
function lupa(ctx, x, y, r, dentro, zoom = 2.2, cx = x, cy = y, ang = .8) {
  const lw = grosor(r * 2) * 1.2;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  rrect(ctx, r * .95, -r * .16, r * 1.1, r * .32, r * .14); fillStroke(ctx, '#3a3440', lw); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(r * 1.05, -r * .1, r * .9, r * .06);
  ctx.restore();
  ctx.save(); circle(ctx, x, y, r); ctx.clip(); ctx.fillStyle = '#f4f1ea'; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.translate(x, y); ctx.scale(zoom, zoom); ctx.translate(-cx, -cy); if (dentro) dentro(ctx); ctx.restore();
  ctx.save(); circle(ctx, x, y, r); ctx.clip(); ctx.fillStyle = 'rgba(200,235,255,.15)'; ctx.fillRect(x - r, y - r, r * 2, r * 2); brillo(ctx, x - r * .7, y - r, r * .22, r * 2, .3); ctx.restore();
  circle(ctx, x, y, r); ctx.lineWidth = r * .14 + lw; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = r * .14; ctx.strokeStyle = '#e0392f'; ctx.stroke();
}
// un pictograma de gente: n monigotes en filas (x, y = la base del primero; s su tamaño), los k primeros de color y el
// resto en gris. «1 de cada 4», «3 de cada 10». u: cuántos se han pintado ya (0..k, para que se enciendan uno a uno)
function pictograma(ctx, x, y, n, k, s = 170, cols = 5, u = k, col = PAL.red, base = REPARTO.gente) {
  for (let i = 0; i < n; i++) {
    const c = i % cols, f = Math.floor(i / cols), on = clamp(u - i);
    const o = { x: x + c * s * .62, y: y + f * s * 1.05, s, shadow: false, cara: on > 0 ? 'feliz' : 'normal', squash: 1 + .08 * Math.sin(Math.PI * on) };
    persona(ctx, on > 0 ? Object.assign({}, base, { cols: col, hat: 'pelo' }) : base, o);
  }
}
