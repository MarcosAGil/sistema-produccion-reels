// tinta.js: el trazo del look. Las formas son listas de puntos (no Path2D) para que la línea pueda HERVIR: cada
// punto se mueve un poco (LOOK.hervor px) y hay tres dibujos que se repiten 12 veces por segundo, como un dibujo
// entintado a mano y fotografiado tres veces. Encima: el relleno plano, UNA banda de sombra dura abajo a la derecha
// (la luz viene de arriba a la izquierda) y el contorno de tinta de grosor constante en pantalla, con cualquier zoom.
import { LOOK, dibujo, azar, limita, lerp, bandaDe } from './base.js';

// ============ FORMAS: listas de puntos ============
// Cada forma es { pts: [[x, y], ...], cerrada }. Se pueden mover, girar y combinar con mover() y girar().
const forma = (pts, cerrada = true) => ({ pts, cerrada });
const nPara = (largo) => Math.round(limita(largo / 9, 18, 220));
export const F = {
  circulo: (x, y, r) => F.elipse(x, y, r, r),
  elipse: (x, y, rx, ry, giro = 0) => {
    const n = nPara(Math.PI * (rx + ry)), c = Math.cos(giro), s = Math.sin(giro), pts = [];
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, px = Math.cos(a) * rx, py = Math.sin(a) * ry; pts.push([x + px * c - py * s, y + px * s + py * c]); }
    return forma(pts);
  },
  /** Rectángulo con esquinas redondas (r) dibujado a puntos. */
  rect: (x, y, w, h, r = 18) => {
    r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    const pts = [], esq = [[x + w - r, y + r, -Math.PI / 2], [x + w - r, y + h - r, 0], [x + r, y + h - r, Math.PI / 2], [x + r, y + r, Math.PI]];
    const nl = (L) => Math.max(1, Math.round(L / 10));
    esq.forEach(([cx, cy, a0], k) => {
      const m = Math.max(3, Math.round(r / 4));
      for (let i = 0; i <= m; i++) { const a = a0 + (i / m) * Math.PI / 2; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
      const sig = esq[(k + 1) % 4], ax = cx + Math.cos(a0 + Math.PI / 2) * r, ay = cy + Math.sin(a0 + Math.PI / 2) * r;
      const bx = sig[0] + Math.cos(sig[2]) * r, by = sig[1] + Math.sin(sig[2]) * r, L = Math.hypot(bx - ax, by - ay), q = nl(L);
      for (let i = 1; i < q; i++) pts.push([lerp(ax, bx, i / q), lerp(ay, by, i / q)]);
    });
    return forma(pts);
  },
  /** Un polígono con las esquinas tal cual (los lados se rellenan de puntos para que también hiervan). */
  poligono: (vs, cerrada = true) => {
    const pts = [], n = vs.length;
    for (let i = 0; i < (cerrada ? n : n - 1); i++) {
      const [a, b] = [vs[i], vs[(i + 1) % n]], q = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 10));
      for (let k = 0; k < q; k++) pts.push([lerp(a[0], b[0], k / q), lerp(a[1], b[1], k / q)]);
    }
    if (!cerrada) pts.push(vs[n - 1]);
    return forma(pts, cerrada);
  },
  /** Una curva suave que pasa por los puntos (abierta o cerrada). */
  curva: (vs, cerrada = false) => {
    const n = vs.length;
    if (n < 3) return F.poligono(vs, cerrada);
    const q = (i) => vs[cerrada ? ((i % n) + n) % n : limita(i, 0, n - 1)], pts = [];
    const tramos = cerrada ? n : n - 1;
    for (let i = 0; i < tramos; i++) {
      const [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)];
      const L = Math.hypot(c[0] - b[0], c[1] - b[1]), m = Math.max(2, Math.round(L / 9));
      for (let k = 0; k < m; k++) {
        const u = k / m, u2 = u * u, u3 = u2 * u;
        pts.push([0, 1].map((j) => 0.5 * ((2 * b[j]) + (-a[j] + c[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u2 + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * u3)));
      }
    }
    if (!cerrada) pts.push(vs[n - 1]);
    return forma(pts, cerrada);
  },
  /** Una cápsula (un dedo, un tubo corto, una pastilla) de a a b con ancho w. */
  capsula: (ax, ay, bx, by, w) => {
    const a = Math.atan2(by - ay, bx - ax), r = w / 2, pts = [], m = Math.max(6, Math.round(r / 2.5));
    for (let i = 0; i <= m; i++) { const k = a - Math.PI / 2 + (i / m) * Math.PI; pts.push([bx + Math.cos(k) * r, by + Math.sin(k) * r]); }
    for (let i = 0; i <= m; i++) { const k = a + Math.PI / 2 + (i / m) * Math.PI; pts.push([ax + Math.cos(k) * r, ay + Math.sin(k) * r]); }
    return forma(pts);
  },
  /** Una estrella de n puntas (golpe, brillo). */
  estrella: (x, y, r, n = 5, dentro = 0.5, giro = -Math.PI / 2) => F.poligono(Array.from({ length: n * 2 }, (_, i) => { const rr = i % 2 ? r * dentro : r, a = giro + (i * Math.PI) / n; return [x + Math.cos(a) * rr, y + Math.sin(a) * rr]; })),
};
/** Mueve una forma. */
export const mover = (f, dx, dy) => forma(f.pts.map(([x, y]) => [x + dx, y + dy]), f.cerrada);
/** Gira una forma alrededor de (cx, cy). */
export const girar = (f, a, cx, cy) => { const c = Math.cos(a), s = Math.sin(a); return forma(f.pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]), f.cerrada); };
/** Solo un trozo de una forma abierta (u de 0 a 1): para lo que se dibuja delante del espectador. */
export const trozo = (f, u) => { const n = Math.max(2, Math.ceil(f.pts.length * limita(u))); return forma(f.pts.slice(0, n), false); };

// ============ EL HERVOR ============
// La semilla sale de la forma (su número de puntos y dónde empieza), así una cosa quieta hierve siempre igual, con sus
// tres dibujos. o.semilla la fija a mano (para que dos cosas iguales no hiervan a la vez).
function semillaDe(f) { const p = f.pts[0] || [0, 0]; return (f.pts.length * 131 + Math.round(p[0] / 7) * 7919 + Math.round(p[1] / 7) * 104729) | 0; }
function hierve(f, o = {}) {
  const h = o.hervor ?? LOOK.hervor;
  if (!h) return f.pts;
  const r = azar((o.semilla ?? semillaDe(f)) * 3 + dibujo() + 1), a1 = r() * 6.28, a2 = r() * 6.28, f1 = 0.18 + r() * 0.2, f2 = 0.11 + r() * 0.15;
  return f.pts.map(([x, y], i) => [x + h * Math.sin(i * f1 + a1), y + h * Math.cos(i * f2 + a2)]);
}
function camino(pts, cerrada) {
  const p = new Path2D();
  pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
  if (cerrada) p.closePath();
  return p;
}
const zoomDe = (g) => { const m = g.getTransform(); return Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) || 1; };
const cajaDe = (pts) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 }; };

// ============ PINTAR CON TINTA ============
/** Pinta una forma con el material del look.
 *  o: { relleno (un gris o null), trazo (LOOK.tinta; null: sin contorno), grosor (LOOK.linea, en px de pantalla),
 *       banda (true: la banda de sombra dura abajo a la derecha; un número: su ancho en fracción del tamaño, 0,14 por
 *       defecto; false: sin banda), colorBanda, brillo (true: la raya blanca de brillo arriba a la izquierda, de lo que
 *       es liso: cristal, metal, loza), alfa, hervor (px; 0 = quieta), semilla, u (0 a 1: lo dibujado del contorno de
 *       una forma abierta) } */
export function tinta(g, f, o = {}) {
  const { relleno = null, trazo = LOOK.tinta, alfa = 1 } = o;
  const pts = hierve(f, o), p = camino(pts, f.cerrada), z = zoomDe(g);
  g.save(); g.globalAlpha *= alfa; g.lineJoin = 'round'; g.lineCap = 'round';
  if (relleno && f.cerrada) {
    g.fillStyle = relleno; g.fill(p);
    const banda = o.banda ?? true;
    if (banda) {
      const c = cajaDe(pts), d = (banda === true ? 0.14 : banda) * Math.min(c.w, c.h);
      g.save(); g.clip(p);
      g.fillStyle = o.colorBanda || bandaDe(relleno); g.fillRect(c.x0 - 2, c.y0 - 2, c.w + 4, c.h + 4);
      g.translate(-d * 0.75, -d); g.fillStyle = relleno; g.fill(p);
      g.restore();
    }
    if (o.brillo) {
      const c = cajaDe(pts);
      g.save(); g.clip(p); g.strokeStyle = LOOK.blanco; g.lineWidth = Math.max(5, c.w * 0.07) / 1; g.lineCap = 'round';
      g.beginPath(); g.moveTo(c.x0 + c.w * 0.22, c.y0 + c.h * 0.22); g.lineTo(c.x0 + c.w * 0.22, c.y0 + c.h * 0.22 + c.h * 0.32); g.stroke();
      g.restore();
    }
  }
  if (trazo) {
    const grosor = (o.grosor ?? LOOK.linea) / z;
    let q = p;
    if (o.u != null && o.u < 1) { if (o.u <= 0) { g.restore(); return; } q = camino(pts.slice(0, Math.max(2, Math.ceil(pts.length * o.u))), false); }
    g.strokeStyle = trazo; g.lineWidth = grosor; g.stroke(q);
  }
  g.restore();
}
/** Una línea de tinta suelta (un pliegue, una costura, una raya de movimiento): grosor en px de pantalla. */
export function raya(g, vs, o = {}) {
  const f = vs.length > 2 && o.suave !== false ? F.curva(vs) : F.poligono(vs, false);
  tinta(g, o.u != null ? trozo(f, o.u) : f, { relleno: null, grosor: o.grosor ?? LOOK.linea * 0.6, trazo: o.color || LOOK.tinta, semilla: o.semilla, alfa: o.alfa });
}
/** Varias formas que se leen como UNA (una mano, una nube): se perfila solo el borde de fuera. Primero todas con la
 *  tinta al doble de grueso, luego todas rellenas encima. o: { relleno, grosor, banda } */
export function juntas(g, formas, o = {}) {
  const relleno = o.relleno || LOOK.blanco, z = zoomDe(g), grosor = (o.grosor ?? LOOK.linea) / z;
  const ps = formas.map((f, i) => camino(hierve(f, { semilla: (o.semilla ?? 7) + i * 13 }), true));
  g.save(); g.lineJoin = 'round'; g.strokeStyle = o.trazo || LOOK.tinta; g.lineWidth = grosor * 2;
  ps.forEach((p) => g.stroke(p));
  g.fillStyle = relleno; ps.forEach((p) => g.fill(p));
  if (o.banda !== false) {
    // la banda de sombra de todo el grupo: un clip con la unión
    const todo = new Path2D(); ps.forEach((p) => todo.addPath(p));
    const c = cajaDe(formas.flatMap((f) => f.pts)), d = (o.banda || 0.1) * Math.min(c.w, c.h);
    g.save(); g.clip(todo); g.fillStyle = bandaDe(relleno); g.fillRect(c.x0 - 2, c.y0 - 2, c.w + 4, c.h + 4);
    g.translate(-d * 0.75, -d); g.fillStyle = relleno; ps.forEach((p) => g.fill(p)); g.restore();
  }
  g.restore();
}
/** La manguera: un tubo de ancho constante de a a b con UNA curva suave (sin codo). curva: cuánto se dobla (en
 *  fracción del largo, con signo). o: { ancho, color (tinta por defecto), contorno (para un tubo claro), u } */
export function manguera(g, a, b, curva = 0.18, o = {}) {
  const ancho = o.ancho ?? 26, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  const m = [(a[0] + b[0]) / 2 - (dy / L) * curva * L, (a[1] + b[1]) / 2 + (dx / L) * curva * L];
  const pts = [], n = Math.max(8, Math.round(L / 10));
  for (let i = 0; i <= n; i++) { const u = i / n; pts.push([(1 - u) ** 2 * a[0] + 2 * u * (1 - u) * m[0] + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * u * (1 - u) * m[1] + u * u * b[1]]); }
  let f = forma(pts, false); if (o.u != null) f = trozo(f, o.u);
  const z = zoomDe(g);
  if (o.contorno) tinta(g, f, { trazo: LOOK.tinta, grosor: ancho * z + LOOK.linea * 2, semilla: o.semilla });
  tinta(g, f, { trazo: o.color || LOOK.tinta, grosor: ancho * z, semilla: o.semilla });
  return m;
}
