// fondos.js: lo de detrás. Cielos en bandas, sol con anillos, rayos, sierras, colinas, ciudad, agua, suelo, camino,
// pared, ventana y mesa vista desde arriba. Todo a sangre y más ancho que el fotograma (la cámara puede alejarse).
// Ningún fondo sabe de un tema: un almacén es pared + suelo; una playa, cielo + agua + suelo claro; un despacho, pared
// + ventana con ciudad dentro.
import { W, H, azar, ruido, lerp, limita } from './base.js';
import { TI, P, tinta, cala, bandas, paso } from './imprenta.js';

const IZQ = -700, DER = W + 700;

/** El cielo: de o.de (claro) a o.a (cielo) en bandas, a sangre hasta o.hasta (la y del horizonte, 1300 por defecto).
 *  o: { de, a, hasta, n (rayas), desde, dir, estrellas (cuántas), t } */
export function cielo(g, o = {}) {
  const de = o.de || TI.cielo, a = o.a || TI.claro, y1 = o.hasta ?? 1300;
  bandas(g, [IZQ, -900, DER, y1], de, a, { n: o.n ?? 7, desde: o.desde ?? 0.35, hasta: o.hasta2 ?? 0.86, dir: o.dir || 'abajo' });
  if (o.estrellas) estrellas(g, [IZQ, -900, DER, y1 - 200], o.estrellas, o.t || 0);
}
/** Estrellas: puntitos de papel calado (algunas titilan, a saltos). */
export function estrellas(g, caja, n = 120, t = 0, sem = 'estrellas') {
  const [x0, y0, x1, y1] = caja, r = azar(sem), p = new Path2D(), paso4 = Math.floor(t * 4);
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, r()), y = lerp(y0, y1, r()), s = (r() < 0.9 ? 1.6 + r() * 1.6 : 3.4 + r() * 2) * (azar(sem + i, paso4)() < 0.12 ? 0.4 : 1);
    p.moveTo(x + s, y); p.arc(x, y, s, 0, Math.PI * 2);
  }
  cala(g, p);
}
/** El sol (o la luna, o una lámpara vista de frente): disco de acento, hueco de papel y anillos concéntricos.
 *  o: { color, anillos (2), u (de 0 a 1: los anillos salen uno a uno), hueco (px de papel), latido (t: los anillos
 *  respiran) } */
export function sol(g, x, y, r, o = {}) {
  const color = o.color || TI.acento, n = o.anillos ?? 2, u = o.u ?? 1, gap = o.hueco ?? r * 0.1;
  const lat = o.latido != null ? 1 + 0.03 * Math.sin(o.latido * 3) : 1;
  for (let i = n; i >= 1; i--) {
    if (u < i / (n + 1)) continue;
    const R = (r + gap * (1 + i * 2.2)) * lat;
    tinta(g, P.anillo(x, y, R - gap * 0.75, R), TI.papel, { canto: false, regla: 'evenodd' });
  }
  tinta(g, P.circulo(x, y, r), color);
}
/** Rayos de cartel: cuñas de la tinta B sobre A, desde (x, y), a sangre. o: { n (16), giro (radianes; con t gira) } */
export function rayos(g, x, y, A, B, o = {}) {
  tinta(g, P.rect(IZQ, -900, DER - IZQ, H + 1800), A);
  const n = o.n ?? 16, R = 3200, p = new Path2D(), g0 = o.giro || 0;
  for (let i = 0; i < n; i++) { const a = g0 + (i / n) * Math.PI * 2, b = a + Math.PI / n; p.moveTo(x, y); p.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); p.lineTo(x + Math.cos(b) * R, y + Math.sin(b) * R); p.closePath(); }
  tinta(g, p, B);
}
/** Una sierra: picos con su cara de luz dentada (la ladera izquierda), y nieve de papel si o.nieve.
 *  y: la base de los picos. o: { alto (380), luz (la tinta de la cara de luz), nieve, semilla, x0, x1, base } */
export function sierra(g, y, color, o = {}) {
  const r = azar(o.semilla || 'sierra'), alto = o.alto ?? 380, base = y + (o.base ?? 1200);
  const pts = [], picos = [];
  let x = (o.x0 ?? IZQ) - 100 * r();
  pts.push([x, y]);
  while (x < (o.x1 ?? DER)) {
    const ancho = 220 + 260 * r(), h = alto * (0.55 + 0.45 * r()), px = x + ancho * (0.35 + 0.3 * r());
    picos.push([px, y - h, x, x + ancho]);
    pts.push([px, y - h]); x += ancho; pts.push([x, y - alto * (0.08 + 0.25 * r())]);
  }
  pts.push([x, base], [(o.x0 ?? IZQ) - 100, base]);
  tinta(g, P.poli(pts), color);
  const luz = o.luz || paso(color, -1), caras = new Path2D(), nieve = new Path2D();
  picos.forEach(([px, py, a]) => {
    // la cara de luz: la ladera izquierda entera y, por dentro, un borde dentado que baja del pico
    const h = y - py, cara = [[px, py], [a + 10, y + 4]];
    for (let i = 6; i >= 1; i--) { const k = i / 7; cara.push([lerp(px, a, k * 0.3) + (i % 2 ? 26 : -4) * (0.4 + k), py + h * k]); }
    caras.addPath(P.poli(cara));
    if (o.nieve) nieve.addPath(P.poli([[px, py - 2], [px - h * 0.2, py + h * 0.18], [px - h * 0.08, py + h * 0.14], [px, py + h * 0.22], [px + h * 0.1, py + h * 0.13], [px + h * 0.22, py + h * 0.2]]));
  });
  tinta(g, caras, luz);
  if (o.nieve) tinta(g, nieve, TI.papel, { canto: 1.5 });
}
/** Colinas redondas (un camino suave), a sangre hacia abajo. o: { alto (140), ondas (3), semilla } */
export function colinas(g, y, color, o = {}) {
  const r = azar(o.semilla || 'colinas'), alto = o.alto ?? 140, n = 14, pts = [];
  for (let i = 0; i <= n; i++) { const x = lerp(IZQ, DER, i / n); pts.push([x, y - alto * ruido(i * (o.ondas ?? 3) / n * 2 + r(), o.semilla || 'colinas')]); }
  const p = new Path2D(); p.moveTo(IZQ, H + 900); p.lineTo(...pts[0]);
  for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i]; p.bezierCurveTo((ax + bx) / 2, ay, (ax + bx) / 2, by, bx, by); }
  p.lineTo(DER, H + 900); p.closePath();
  tinta(g, p, color);
}
/** Ciudad: bloques de alturas distintas con ventanas de papel (y alguna encendida en acento). o: { alto (420),
 *  ventanas (0 a 1: cuántas encendidas), semilla, x0, x1 } */
export function ciudad(g, y, color, o = {}) {
  const r = azar(o.semilla || 'ciudad'), alto = o.alto ?? 420, cuerpo = new Path2D(), luces = new Path2D(), apagadas = new Path2D();
  for (let x = o.x0 ?? IZQ; x < (o.x1 ?? DER);) {
    const w = 80 + 110 * r(), h = alto * (0.35 + 0.65 * r());
    cuerpo.rect(x, y - h, w - 6, h + 1000);
    if (r() < 0.3) cuerpo.rect(x + w * 0.35, y - h - 40 - 50 * r(), 10, 60);
    for (let wy = y - h + 26; wy < y - 30; wy += 46) for (let wx = x + 16; wx < x + w - 34; wx += 34) {
      const q = r(); if (q < (o.ventanas ?? 0.15)) luces.rect(wx, wy, 16, 22); else if (q < 0.55) apagadas.rect(wx, wy, 16, 22);
    }
    x += w;
  }
  tinta(g, cuerpo, color);
  tinta(g, apagadas, paso(color, -1), { canto: false });
  tinta(g, luces, TI.acento, { canto: false });
}
/** Agua: un cuerpo plano con barras de brillo de papel que corren (t). o: { color de las barras (papel), t } */
export function agua(g, y, color, o = {}) {
  tinta(g, P.rect(IZQ, y, DER - IZQ, H + 900 - y), color);
  const r = azar('agua'), p = new Path2D(), t = o.t || 0;
  for (let i = 0; i < 26; i++) {
    const fila = i % 9, yy = y + 26 + fila * fila * 9 + r() * 10, w = 40 + 120 * r() * (1 + fila * 0.2);
    const x = ((r() * (W + 600) + t * (20 + 30 * r()) * (i % 2 ? 1 : -1)) % (W + 600) + W + 600) % (W + 600) - 300;
    p.addPath(P.rred(x, yy, w, 6 + fila * 0.8, 3));
  }
  tinta(g, p, o.brillo || TI.papel, { canto: false });
}
/** El suelo: de y hacia abajo, la tinta gana un paso en bandas. o: { tablas (n de juntas en perspectiva), a (la
 *  tinta de abajo), linea (la línea de suelo en «cerca»: true) } */
export function suelo(g, y, color, o = {}) {
  bandas(g, [IZQ, y, DER, H + 900], color, o.a || paso(color, 1), { n: 5, desde: 0.15, hasta: 0.6 });
  if (o.tablas) {
    const p = new Path2D();
    for (let i = -o.tablas; i <= o.tablas * 2; i++) { const x0 = 540 + (i - o.tablas / 2) * (W / o.tablas) * 0.55, x1 = 540 + (i - o.tablas / 2) * (W / o.tablas) * 2.2; p.addPath(P.poli([[x0 - 2, y], [x0 + 2, y], [x1 + 6, H + 200], [x1 - 6, H + 200]])); }
    tinta(g, p, paso(color, 1), { canto: false });
  }
  if (o.linea !== false) tinta(g, P.rect(IZQ, y - 5, DER - IZQ, 10), TI.cerca, { canto: false });
}
/** Un camino en perspectiva de papel (lo más brillante), con peldaños o juntas en una tinta. y0 arriba (estrecho), y1
 *  abajo (ancho). o: { peldanos (9), color (de los peldaños: lejos) } */
export function camino(g, x, y0, y1, w0, w1, o = {}) {
  tinta(g, P.poli([[x - w0 / 2, y0], [x + w0 / 2, y0], [x + w1 / 2, y1], [x - w1 / 2, y1]]), TI.papel, { canto: 2 });
  const n = o.peldanos ?? 9, p = new Path2D();
  for (let i = 1; i <= n; i++) { const k = Math.pow(i / (n + 1), 1.5), y = lerp(y0, y1, k), w = lerp(w0, w1, k), e = lerp(3, 12, k); p.rect(x - w / 2 + 8, y, w - 16, e); }
  tinta(g, p, o.color || TI.lejos, { canto: false });
}
/** Una pared de interior de y0 a y1, con zócalo y rodapié en pasos de la tinta. o: { juntas: 'rayas' | 'baldosa' |
 *  null, zocalo (alto, 0 sin zócalo) } */
export function pared(g, y0, y1, color, o = {}) {
  tinta(g, P.rect(IZQ, y0, DER - IZQ, y1 - y0), color);
  const claro = paso(color, -1), j = new Path2D();
  if (o.juntas === 'rayas') for (let x = IZQ; x < DER; x += 90) j.rect(x, y0, 16, y1 - y0);
  if (o.juntas === 'baldosa') { for (let y = y0 + 80; y < y1; y += 80) j.rect(IZQ, y, DER - IZQ, 5); for (let x = IZQ; x < DER; x += 80) j.rect(x, y0, 5, y1 - y0); }
  if (o.juntas) tinta(g, j, o.juntas === 'baldosa' ? paso(color, 1) : claro, { canto: false });
  const z = o.zocalo ?? 0;
  if (z) { tinta(g, P.rect(IZQ, y1 - z, DER - IZQ, z), paso(color, 1)); tinta(g, P.rect(IZQ, y1 - z, DER - IZQ, 10), claro, { canto: false }); }
}
/** Una ventana con marco: lo que se ve fuera se dibuja en fuera(g) (recortado). o: { marco (tinta: cerca), cruz } */
export function ventanal(g, x, y, w, h, fuera, o = {}) {
  const marco = o.marco || TI.cerca;
  tinta(g, P.rect(x - 22, y - 22, w + 44, h + 44), marco);
  g.save(); g.clip(P.rect(x, y, w, h)); fuera && fuera(g); g.restore();
  if (o.cruz !== false) tinta(g, P.junta(P.rect(x + w / 2 - 9, y, 18, h), P.rect(x, y + h * 0.45 - 9, w, 18)), marco);
  tinta(g, P.rect(x - 40, y + h + 8, w + 80, 26), paso(marco, -1));
}
/** Una mesa o un suelo visto desde arriba (para un plano cenital), a sangre: tablas con su junta y vetas. */
export function mesa(g, color, o = {}) {
  tinta(g, P.rect(IZQ, -900, DER - IZQ, H + 1800), color);
  const r = azar('mesa'), juntas = new Path2D(), vetas = new Path2D(), ancho = o.tabla ?? 190;
  for (let x = IZQ; x < DER; x += ancho) {
    juntas.rect(x, -900, 7, H + 1800);
    for (let k = 0; k < 3; k++) { const vx = x + 30 + r() * (ancho - 60), vy = -200 + r() * (H + 200); vetas.addPath(P.rred(vx, vy, 8, 160 + 200 * r(), 4)); }
  }
  tinta(g, vetas, paso(color, -1), { canto: false });
  tinta(g, juntas, paso(color, 1), { canto: false });
}
