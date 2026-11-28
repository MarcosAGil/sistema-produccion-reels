// formas.js: las formas base, como listas de puntos [[x, y], ...]. En la acuarela no hay caminos vectoriales: una forma
// es el contorno de una mancha (mancha), el recorrido de una pincelada (trazo) o el del lápiz (lapiz). Con estas se
// construye cualquier cosa (GUIA.md, «Cómo se dibuja algo nuevo»).
import { TAU, azar, lerp, limita } from './base.js';

/** Un círculo (n puntos). */
export function circulo(x, y, r, n = 56) { const p = []; for (let i = 0; i < n; i++) { const a = (i / n) * TAU; p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } return p; }
/** Una elipse, girada giro radianes. */
export function elipse(x, y, rx, ry, giro = 0, n = 56) {
  const p = [], c = Math.cos(giro), s = Math.sin(giro);
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU, u = Math.cos(a) * rx, v = Math.sin(a) * ry; p.push([x + u * c - v * s, y + u * s + v * c]); }
  return p;
}
/** Un rectángulo de esquinas redondeadas (r px). */
export function rect(x, y, w, h, r = 18) {
  r = Math.max(0.01, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
  const p = [], esq = [[x + w - r, y + r, -0.25], [x + w - r, y + h - r, 0], [x + r, y + h - r, 0.25], [x + r, y + r, 0.5]];
  for (const [cx, cy, a0] of esq) for (let i = 0; i <= 6; i++) { const a = (a0 + (i / 6) * 0.25) * TAU; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  return densa(p, 18, true);
}
/** Un polígono de esquinas (cerrado), con puntos intermedios para que su borde pueda temblar. */
export const poligono = (pts, paso = 18) => densa(pts, paso, true);
/** Una forma de hoja o de gota entre dos puntos (ancho en px). */
export function hoja(x0, y0, x1, y1, ancho, n = 28) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, p = [];
  for (let i = 0; i <= n; i++) { const s = i / n, w = Math.sin(Math.PI * s) ** 0.85 * ancho / 2; p.push([x0 + dx * s + nx * w, y0 + dy * s + ny * w]); }
  for (let i = n - 1; i > 0; i--) { const s = i / n, w = Math.sin(Math.PI * s) ** 0.85 * ancho / 2; p.push([x0 + dx * s - nx * w, y0 + dy * s - ny * w]); }
  return p;
}
/** Una franja de ancho variable a lo largo de una línea (para un río, un camino, una banda de cielo). */
export function franja(linea, ancho) {
  const L = suaviza(linea, 10), izq = [], der = [];
  L.forEach((q, i) => {
    const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    const w = (typeof ancho === 'function' ? ancho(i / (L.length - 1)) : ancho) / 2;
    izq.push([q[0] - (dy / d) * w, q[1] + (dx / d) * w]); der.push([q[0] + (dy / d) * w, q[1] - (dx / d) * w]);
  });
  return [...izq, ...der.reverse()];
}

/** Puntos intermedios cada paso px (para que un contorno de pocos puntos pueda temblar). */
export function densa(pts, paso = 18, cerrado = true) {
  const r = [], n = pts.length;
  for (let i = 0; i < (cerrado ? n : n - 1); i++) {
    const a = pts[i], b = pts[(i + 1) % n], k = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / paso));
    for (let j = 0; j < k; j++) r.push([lerp(a[0], b[0], j / k), lerp(a[1], b[1], j / k)]);
  }
  if (!cerrado) r.push(pts[n - 1]);
  return r;
}
/** Una curva suave que pasa por los puntos (Catmull-Rom), muestreada cada paso px. */
export function suaviza(pts, paso = 8, cerrado = false) {
  const n = pts.length; if (n < 3) return densa(pts, paso, cerrado);
  const q = (i) => pts[cerrado ? (i + n) % n : limita(i, 0, n - 1)], r = [];
  for (let i = 0; i < (cerrado ? n : n - 1); i++) {
    const [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)], k = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / paso));
    for (let j = 0; j < k; j++) {
      const t = j / k, t2 = t * t, t3 = t2 * t;
      r.push([0, 1].map((e) => 0.5 * (2 * b[e] + (-a[e] + c[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t2 + (-a[e] + 3 * b[e] - 3 * c[e] + d[e]) * t3)));
    }
  }
  if (!cerrado) r.push(pts[n - 1]);
  return r;
}
/** Hace temblar un contorno cerrado como un borde de agua: amp px hacia fuera o hacia dentro, con semilla. El temblor es
 *  periódico (no deja costura donde se cierra). */
export function deforma(pts, amp = 6, semilla = 1) {
  const r = azar(semilla), n = pts.length, k1 = 2 + Math.floor(r() * 3), k2 = 5 + Math.floor(r() * 5), f1 = r() * TAU, f2 = r() * TAU;
  const [cx, cy] = centro(pts);
  return pts.map(([x, y], i) => {
    const p = i / n, d = amp * (0.6 * Math.sin(TAU * k1 * p + f1) + 0.4 * Math.sin(TAU * k2 * p + f2)) + amp * 0.35 * (r() - 0.5);
    const dx = x - cx, dy = y - cy, l = Math.hypot(dx, dy) || 1;
    return [x + (dx / l) * d, y + (dy / l) * d];
  });
}
export function centro(pts) { let x = 0, y = 0; for (const p of pts) { x += p[0]; y += p[1]; } return [x / pts.length, y / pts.length]; }
export function caja(pts) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 }; }
/** Mueve, escala y gira una lista de puntos alrededor de (ox, oy). */
export function mueve(pts, dx = 0, dy = 0, esc = 1, giro = 0, ox = 0, oy = 0) {
  const c = Math.cos(giro), s = Math.sin(giro);
  return pts.map(([x, y]) => { const u = (x - ox) * esc, v = (y - oy) * esc; return [ox + u * c - v * s + dx, oy + u * s + v * c + dy]; });
}
/** Un arco abierto (para una flecha curva, una guía, un tallo). */
export function arco(x0, y0, x1, y1, comba = 0.25, n = 16) {
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = x1 - x0, dy = y1 - y0, cx = mx - dy * comba, cy = my + dx * comba, p = [];
  for (let i = 0; i <= n; i++) { const t = i / n, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), c = t * t; p.push([a * x0 + b * cx + c * x1, a * y0 + b * cy + c * y1]); }
  return p;
}
/** La sombra propia de algo redondo: una media luna dentro del círculo (x, y, r), del lado ang (radianes; 0,8: abajo a
 *  la derecha, contrario a la luz de arriba a la izquierda), de grueso ancho (fracción del radio). */
export function creciente(x, y, r, ang = 0.8, ancho = 0.45, n = 24) {
  const p = [];
  for (let i = 0; i <= n; i++) { const a = ang - 1.65 + (3.3 * i) / n; p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
  for (let i = n; i >= 0; i--) { const a = ang - 1.65 + (3.3 * i) / n, rr = r * (1 - ancho * Math.max(0, Math.cos((a - ang) * 0.92))); p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
  return p;
}
