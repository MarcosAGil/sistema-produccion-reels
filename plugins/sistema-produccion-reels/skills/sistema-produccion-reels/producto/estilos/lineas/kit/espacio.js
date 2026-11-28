// Las líneas en 3D: puntos, rectas, aros y un suelo de puntos en el mundo de la cámara del kit (#kit: mira, ruta,
// proyecta). Lo lejano sale más fino y más apagado, como con niebla: eso es el volumen de este estilo.
import { F, proyecta } from "#kit";
import { TINTA, c } from "./tinta.js";
import { pintar } from "./trazo.js";
import { punto } from "./puntos.js";

// Cuánto se ve algo a distancia z: 1 hasta cerca, y se apaga hasta 0,15 en lejos.
export const niebla = (z, cerca = 30, lejos = 160) => 1 - 0.85 * Math.max(0, Math.min(1, (z - cerca) / (lejos - cerca)));
// El grosor en pantalla de una línea de ancho 'ancho' (px a la distancia ref) a distancia z.
const grosor = (ancho, z, ref) => Math.max(0.6, Math.min(ancho * 2.6, (ancho * ref) / z));

// Una recta en el mundo, de A a B, dibujada hasta u. o: las de trazo, más ref (la distancia a la que mide 'ancho') y
// niebla [cerca, lejos].
export function linea3d(g, cam, A, B, u = 1, o = {}) {
  if (u <= 0) return null;
  const Bu = [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, A[2] + (B[2] - A[2]) * u];
  const a = proyecta(cam, A), b = proyecta(cam, Bu);
  if (!a || !b) return null;
  const z = (a.z + b.z) / 2, nb = o.niebla ? niebla(z, ...o.niebla) : 1;
  g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y);
  pintar(g, { ...o, ancho: grosor(o.ancho || 2.4, z, o.ref || 40), al: (o.al ?? 1) * nb });
  return b;
}

// Un camino de puntos del mundo, dibujado hasta u (por número de puntos, no por largo).
export function trazo3d(g, cam, pts, u = 1, o = {}) {
  const n = (pts.length - 1) * Math.max(0, Math.min(1, u));
  if (n <= 0) return null;
  const P = [];
  for (let i = 0; i <= Math.floor(n); i++) P.push(proyecta(cam, pts[i]));
  const i = Math.floor(n), f = n - i;
  if (f > 0 && i + 1 < pts.length) { const A = pts[i], B = pts[i + 1]; P.push(proyecta(cam, [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, A[2] + (B[2] - A[2]) * f])); }
  const ok = P.filter(Boolean);
  if (ok.length < 2) return null;
  const z = ok.reduce((s, p) => s + p.z, 0) / ok.length, nb = o.niebla ? niebla(z, ...o.niebla) : 1;
  g.beginPath(); ok.forEach((p, k) => (k ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
  pintar(g, { ...o, ancho: grosor(o.ancho || 2.4, z, o.ref || 40), al: (o.al ?? 1) * nb });
  return ok[ok.length - 1];
}

// Un punto macizo del mundo, de radio r (unidades del mundo). Devuelve dónde sale ({ x, y, z, r }) o null.
export function punto3d(g, cam, X, r, o = {}) {
  const p = proyecta(cam, X);
  if (!p) return null;
  const R = (F * r) / p.z, nb = o.niebla ? niebla(p.z, ...o.niebla) : 1;
  if (R > 0.3) punto(g, p.x, p.y, R, { ...o, al: (o.al ?? 1) * nb });
  return { ...p, r: R };
}

// Un aro en el mundo: centro, radio y los dos ejes de su plano (por defecto, tumbado en el suelo). Hasta u.
export function aro3d(g, cam, centro, radio, u = 1, o = {}) {
  const e1 = o.e1 || [1, 0, 0], e2 = o.e2 || [0, 0, 1], n = 72, pts = [], a0 = o.inicio || 0;
  for (let i = 0; i <= n; i++) {
    const a = a0 + (i / n) * 6.2832;
    pts.push([0, 1, 2].map((k) => centro[k] + radio * (Math.cos(a) * e1[k] + Math.sin(a) * e2[k])));
  }
  return trazo3d(g, cam, pts, u, o);
}

// Un suelo de puntos a la altura y: una rejilla que se pierde a lo lejos y que da el «dónde estamos» al moverse la
// cámara. paso y medida en unidades del mundo, alrededor de centro [x, z].
export function suelo(g, cam, o = {}) {
  const { y = 0, paso = 4, medida = 120, centro = [0, 0], al = 0.35, cerca = 10, lejos = 140 } = o;
  const x0 = Math.round(centro[0] / paso) * paso, z0 = Math.round(centro[1] / paso) * paso;
  g.save(); g.globalCompositeOperation = "lighter";
  for (let x = x0 - medida; x <= x0 + medida; x += paso) for (let z = z0 - medida; z <= z0 + medida; z += paso) {
    const p = proyecta(cam, [x, y, z]);
    if (!p || p.x < -10 || p.x > 1090 || p.y < -10 || p.y > 1930) continue;
    const r = Math.max(0.7, Math.min(3.2, 60 / p.z)), a = al * niebla(p.z, cerca, lejos);
    g.fillStyle = c(TINTA.linea, a); g.fillRect(p.x - r / 2, p.y - r / 2, r, r);
  }
  g.restore();
}

// Una caja de alambre en el mundo: centro [x, y, z] de su base, medidas [ancho, alto, fondo] y giro alrededor del eje
// vertical. u: primero la base, luego las aristas que suben y al final la tapa. Lo de cerca más grueso, por la niebla.
// Sirve para cualquier volumen en 3D: un edificio, un mueble, un paquete, un bloque de datos.
export function caja3d(g, cam, centro, medidas, u = 1, o = {}) {
  const [w, h, d] = medidas, gi = o.giro || 0, cg = Math.cos(gi), sg = Math.sin(gi);
  const P = (sx, sy, sz) => [centro[0] + (sx * w / 2) * cg - (sz * d / 2) * sg, centro[1] + sy * h, centro[2] + (sx * w / 2) * sg + (sz * d / 2) * cg];
  const base = [P(-1, 0, -1), P(1, 0, -1), P(1, 0, 1), P(-1, 0, 1)], tapa = [P(-1, 1, -1), P(1, 1, -1), P(1, 1, 1), P(-1, 1, 1)];
  const tr = (a, b) => Math.max(0, Math.min(1, (u - a) / (b - a)));
  for (let i = 0; i < 4; i++) linea3d(g, cam, base[i], base[(i + 1) % 4], tr(i * 0.08, i * 0.08 + 0.2), o);
  for (let i = 0; i < 4; i++) linea3d(g, cam, base[i], tapa[i], tr(0.35, 0.65), o);
  for (let i = 0; i < 4; i++) linea3d(g, cam, tapa[i], tapa[(i + 1) % 4], tr(0.65 + i * 0.07, 0.85 + i * 0.05), o);
  return { base, tapa };
}
