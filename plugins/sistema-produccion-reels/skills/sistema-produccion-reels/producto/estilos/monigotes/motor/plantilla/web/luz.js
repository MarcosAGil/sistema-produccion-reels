// ---------- la luz: cielo, sol, halos, haces y tintes ----------
// En este look todo sitio tiene una fuente de luz que se ve (una ventana, un foco, una lámpara, el sol, una pantalla) y
// esa luz deja huella: una mancha en el suelo, un halo alrededor, un lado de las cosas más oscuro que el otro.
// Todo va en coordenadas del mundo (después de applyCam), salvo oscuridad(), que cubre la pantalla.

// el cielo: un degradado de arriba (top) abajo (bot) entre y0 e y1; se pasa de los bordes de sobra
function drawSky(ctx, top = '#3ea6ee', bot = '#c9ecfb', y0 = -400, y1 = 1100) {
  const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, top); g.addColorStop(1, bot);
  ctx.fillStyle = g; ctx.fillRect(-2000, y0 - 2000, 5080, y1 - y0 + 4000);
}
// el sol con su resplandor y sus rayos que giran despacio; power 0..1
function drawSun(ctx, x, y, r, t, power = 1) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, r * .2, x, y, r * 4.5);
  g.addColorStop(0, `rgba(255,250,210,${.9 * power})`); g.addColorStop(.25, `rgba(255,230,150,${.35 * power})`); g.addColorStop(1, 'rgba(255,220,150,0)');
  ctx.fillStyle = g; ctx.fillRect(x - r * 5, y - r * 5, r * 10, r * 10);
  ctx.translate(x, y); ctx.rotate(t * .15);
  for (let i = 0; i < 12; i++) { ctx.rotate(TAU / 12); ctx.beginPath(); ctx.moveTo(-r * .18, r * 1.2); ctx.lineTo(r * .18, r * 1.2); ctx.lineTo(0, r * (2.6 + (i % 2) * .8)); ctx.closePath(); ctx.fillStyle = `rgba(255,240,170,${.22 * power})`; ctx.fill(); }
  ctx.restore();
  circle(ctx, x, y, r); ctx.fillStyle = '#fffbe6'; ctx.fill();
  circle(ctx, x, y, r * .82); ctx.fillStyle = '#fff6c4'; ctx.fill();
}
// un halo de luz alrededor de (x, y): lo que emite una bombilla, una pantalla, algo mágico. col 'r,g,b'; a 0..1
function halo(ctx, x, y, r, a = 1, col = '255,226,140') {
  if (a <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, r * .05, x, y, r); g.addColorStop(0, `rgba(${col},${.6 * a})`); g.addColorStop(.45, `rgba(${col},${.2 * a})`); g.addColorStop(1, `rgba(${col},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
// un haz de luz que baja (de una ventana alta, una trampilla, una nave): arriba en (x0, y0), ancho wTop, abajo wBot
function lightShaft(ctx, x0, y0, wTop, wBot, len, a = 1, col = '255,236,190') {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(0, y0, 0, y0 + len); g.addColorStop(0, `rgba(${col},${.5 * a})`); g.addColorStop(1, `rgba(${col},0)`);
  path(ctx, [[x0 - wTop / 2, y0], [x0 + wTop / 2, y0], [x0 + wBot / 2, y0 + len], [x0 - wBot / 2, y0 + len]]); ctx.fillStyle = g; ctx.fill();
  ctx.restore();
}
const haz = lightShaft;
// la mancha de luz en el suelo (debajo de un foco, de una ventana, de una lámpara)
function manchaLuz(ctx, x, y, w, a = 1, col = '255,243,196') {
  if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'screen';
  const g = ctx.createRadialGradient(x, y, 0, x, y, w / 2); g.addColorStop(0, `rgba(${col},${.55 * a})`); g.addColorStop(1, `rgba(${col},0)`);
  ctx.fillStyle = g; ellipse(ctx, x, y, w / 2, w * .16); ctx.fill(); ctx.restore();
}
// toda la pantalla a oscuras (a 0..1): un apagón, un «y de repente»
function darkness(ctx, a, col = '#050407') { if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(a); ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.restore(); }
const oscuridad = darkness;
// un tinte de la hora del día sobre lo ya dibujado: 'tarde' (naranja), 'noche' (azul), 'frio' (gris azulado); a 0..1.
// Después del tinte, dibuja encima lo que da luz (ventanas, farolas, pantallas) con halo(): así se encienden de verdad.
function tinte(ctx, cual = 'noche', a = 1) {
  if (a <= 0) return;
  const T = { tarde: ['#ff7a2a', .5], noche: ['#1d2a6b', .62], frio: ['#6f86a8', .4] }[cual] || [cual, .4];
  // va en coordenadas del mundo (después de applyCam), con un rectángulo de sobra: cubre todo lo que se ve
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = T[1] * clamp(a);
  ctx.fillStyle = T[0]; ctx.fillRect(-6000, -6000, 13000, 13000); ctx.restore();
}
