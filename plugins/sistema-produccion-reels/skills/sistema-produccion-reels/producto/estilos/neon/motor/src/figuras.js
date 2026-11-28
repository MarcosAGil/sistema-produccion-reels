// figuras.js: personas y cosas hechas de tubo. La regla del neón: una figura es UN tubo de contorno por pose (más unos
// pocos tubos finos: ojos, boca, detalles). No se deforma ni se interpola: CAMBIA de pose de golpe, en el tiempo.
//
//   contorno(formas, o)   EL ingrediente para dibujar algo nuevo: juntas formas base (círculos, cápsulas, cajas,
//                         polígonos, aros) y sale el tubo de su silueta, cerrado y con los electrodos abajo.
//   silueta(g, formas, o) = tubo(g, contorno(formas), o)
//   persona(g, x, y, alto, pose, o)   una persona de letrero (cabeza aparte, cuerpo de un tubo). Poses en POSES.
//   anda(t, ritmo)        la pose que toca al andar (cambia cada `ritmo` segundos: anda1, anda2).
//   Modelos de cómo se dibuja una cosa con formas base (cada uno sirve de ejemplo para otras): casa, taza, caja,
//   moneda, corazon, bombilla, reloj.
// Formas: { c: [x, y, r] } círculo · { s: [x1, y1, x2, y2, r] } cápsula · { b: [x, y, an, al, radio] } caja ·
//   { p: [[x, y], ...] } polígono · { a: [x, y, r, grueso] } aro · { e: [x, y, rx, ry] } elipse. Con { menos: true }
//   la forma se RESTA (un agujero, un bocado).
import { LOOK, GAS, toca } from './base.js';
import { tubo } from './tubo.js';
import { T } from './trazos.js';
import { rotulo } from './letras.js';

// ============ contorno: de formas base a un tubo ============
const segDist = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)); return Math.hypot(px - ax - dx * u, py - ay - dy * u); };
function dist(f, x, y) {
  if (f.c) return Math.hypot(x - f.c[0], y - f.c[1]) - f.c[2];
  if (f.s) return segDist(x, y, f.s[0], f.s[1], f.s[2], f.s[3]) - f.s[4];
  if (f.e) return (Math.hypot((x - f.e[0]) / f.e[2], (y - f.e[1]) / f.e[3]) - 1) * Math.min(f.e[2], f.e[3]);
  if (f.a) return Math.abs(Math.hypot(x - f.a[0], y - f.a[1]) - f.a[2]) - f.a[3] / 2;
  if (f.b) {
    const [bx, by, an, al, r = 0] = f.b, cx = bx + an / 2, cy = by + al / 2, qx = Math.abs(x - cx) - an / 2 + r, qy = Math.abs(y - cy) - al / 2 + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  if (f.p) {
    const v = f.p; let d = Infinity, s = 1;
    for (let i = 0, j = v.length - 1; i < v.length; j = i++) {
      d = Math.min(d, segDist(x, y, v[j][0], v[j][1], v[i][0], v[i][1]));
      if ((v[i][1] > y) !== (v[j][1] > y) && x < ((v[j][0] - v[i][0]) * (y - v[i][1])) / (v[j][1] - v[i][1]) + v[i][0]) s = -s;
    }
    return s * d - (f.r || 0);
  }
  return Infinity;
}
const smin = (a, b, k) => { if (k <= 0) return Math.min(a, b); const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - (h * h * k) / 4; };
const CACHE = new Map();

/** El contorno de la unión de unas formas: un dibujo (lista de tramos) listo para tubo().
 *  o: { suave (px de redondeo de las uniones: 10), paso (rejilla, px), todos (también los agujeros: false),
 *       abre ('abajo': por dónde entran los electrodos; o un ángulo en grados) } */
export function contorno(formas, o = {}) {
  const clave = JSON.stringify([formas, o.suave, o.paso, o.todos, o.abre]);
  if (CACHE.has(clave)) return CACHE.get(clave);
  const k = o.suave ?? 10;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const f of formas) {
    if (f.menos) continue;
    const pts = f.c ? [[f.c[0] - f.c[2], f.c[1] - f.c[2]], [f.c[0] + f.c[2], f.c[1] + f.c[2]]] : f.s ? [[Math.min(f.s[0], f.s[2]) - f.s[4], Math.min(f.s[1], f.s[3]) - f.s[4]], [Math.max(f.s[0], f.s[2]) + f.s[4], Math.max(f.s[1], f.s[3]) + f.s[4]]]
      : f.e ? [[f.e[0] - f.e[2], f.e[1] - f.e[3]], [f.e[0] + f.e[2], f.e[1] + f.e[3]]] : f.a ? [[f.a[0] - f.a[2] - f.a[3], f.a[1] - f.a[2] - f.a[3]], [f.a[0] + f.a[2] + f.a[3], f.a[1] + f.a[2] + f.a[3]]]
      : f.b ? [[f.b[0], f.b[1]], [f.b[0] + f.b[2], f.b[1] + f.b[3]]] : f.p ? f.p : [];
    for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  }
  const m = k + 12; x0 -= m; y0 -= m; x1 += m; y1 += m;
  const h = o.paso ?? Math.max(2, Math.min(6, Math.max(x1 - x0, y1 - y0) / 120));
  const nx = Math.ceil((x1 - x0) / h) + 1, ny = Math.ceil((y1 - y0) / h) + 1;
  const F = new Float32Array(nx * ny);
  const suma = formas.filter((f) => !f.menos), resta = formas.filter((f) => f.menos);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const x = x0 + i * h, y = y0 + j * h;
    let d = Infinity;
    for (const f of suma) d = smin(d, dist(f, x, y), d === Infinity ? 0 : k);
    for (const f of resta) d = Math.max(d, -dist(f, x, y));
    F[j * nx + i] = d;
  }
  // cuadrados que marchan: un segmento por celda (dos en los casos dudosos), unidos por las aristas que comparten
  const v = (i, j) => F[j * nx + i];
  const pt = (id) => {
    const [t, i, j] = id;
    if (t === 0) { const a = v(i, j), b = v(i + 1, j), u = a / (a - b); return [x0 + (i + u) * h, y0 + j * h]; }
    const a = v(i, j), b = v(i, j + 1), u = a / (a - b); return [x0 + i * h, y0 + (j + u) * h];
  };
  const vecinos = new Map(), key = (e) => e.join(',');
  const une = (a, b) => { const ka = key(a), kb = key(b); if (!vecinos.has(ka)) vecinos.set(ka, { e: a, n: [] }); if (!vecinos.has(kb)) vecinos.set(kb, { e: b, n: [] }); vecinos.get(ka).n.push(kb); vecinos.get(kb).n.push(ka); };
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const c = (v(i, j) < 0 ? 8 : 0) | (v(i + 1, j) < 0 ? 4 : 0) | (v(i + 1, j + 1) < 0 ? 2 : 0) | (v(i, j + 1) < 0 ? 1 : 0);
    if (c === 0 || c === 15) continue;
    const arriba = [0, i, j], abajo = [0, i, j + 1], izq = [1, i, j], der = [1, i + 1, j];
    const S = { 1: [[izq, abajo]], 2: [[abajo, der]], 3: [[izq, der]], 4: [[arriba, der]], 6: [[arriba, abajo]], 7: [[izq, arriba]], 8: [[izq, arriba]], 9: [[arriba, abajo]], 11: [[arriba, der]], 12: [[izq, der]], 13: [[abajo, der]], 14: [[izq, abajo]] };
    const centro = (v(i, j) + v(i + 1, j) + v(i + 1, j + 1) + v(i, j + 1)) / 4 < 0;
    const segs = c === 5 ? (centro ? [[izq, arriba], [abajo, der]] : [[izq, abajo], [arriba, der]]) : c === 10 ? (centro ? [[izq, abajo], [arriba, der]] : [[izq, arriba], [abajo, der]]) : S[c];
    for (const [a, b] of segs) une(a, b);
  }
  const vistos = new Set(), lazos = [];
  for (const [k0, nodo] of vecinos) {
    if (vistos.has(k0)) continue;
    const lazo = []; let cur = k0, prev = null;
    while (cur && !vistos.has(cur)) {
      vistos.add(cur); const nd = vecinos.get(cur); lazo.push(pt(nd.e));
      const sig = nd.n.find((x) => x !== prev && !vistos.has(x)); prev = cur; cur = sig;
    }
    if (lazo.length > 6) lazos.push(lazo);
  }
  const area = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return Math.abs(a / 2); };
  lazos.sort((a, b) => area(b) - area(a));
  const elegidos = o.todos ? lazos.filter((l) => area(l) > 200) : lazos.slice(0, 1);
  const res = elegidos.map((l) => abre(alisa(l), o.abre ?? 'abajo'));
  CACHE.set(clave, res);
  return res;
}
// Chaikin dos veces y un punto cada 5 px
function alisa(p) {
  let q = p;
  for (let it = 0; it < 2; it++) { const r = []; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; r.push([0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]], [0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1]]); } q = r; }
  const out = [q[0]]; let acc = 0;
  for (let i = 1; i <= q.length; i++) { const a = q[i - 1], b = q[i % q.length]; acc += Math.hypot(b[0] - a[0], b[1] - a[1]); if (acc >= 5) { out.push(b); acc = 0; } }
  return out;
}
// abre el lazo por su punto más bajo (o por el ángulo pedido, desde el centro): ahí van los electrodos
function abre(p, por) {
  let i0 = 0;
  if (por === 'abajo') { for (let i = 1; i < p.length; i++) if (p[i][1] > p[i0][1]) i0 = i; }
  else { const cx = p.reduce((a, q) => a + q[0], 0) / p.length, cy = p.reduce((a, q) => a + q[1], 0) / p.length, a0 = (por * Math.PI) / 180; let best = -2; p.forEach((q, i) => { const d = Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - a0); if (d > best) { best = d; i0 = i; } }); }
  const r = [...p.slice(i0), ...p.slice(0, i0)];
  r.push(r[0]);
  return r;
}
/** Una silueta de tubo: contorno + tubo, con las opciones de los dos. */
export const silueta = (g, formas, o = {}) => tubo(g, contorno(formas, o), o);

// ============ personas ============
// Ángulos en grados desde la vertical hacia abajo: positivo, hacia la derecha de la pantalla. [brazo, antebrazo] y
// [muslo, pierna]. Una pose nueva: copia una y cambia los ángulos (180 es hacia arriba).
export const POSES = {
  'de pie': { bI: [-12, -6], bD: [12, 6], pI: [-4, -2], pD: [4, 2] },
  saluda: { bI: [-12, -6], bD: [125, 165], pI: [-4, -2], pD: [4, 2] },
  celebra: { bI: [-140, -165], bD: [140, 165], pI: [-12, -4], pD: [12, 4] },
  senala: { bI: [-12, -6], bD: [86, 92], pI: [-5, -2], pD: [6, 3] },
  anda1: { bI: [-28, -12], bD: [26, 48], pI: [-24, -8], pD: [26, 10] },
  anda2: { bI: [24, 44], bD: [-24, -10], pI: [22, 6], pD: [-26, -40] },
  sostiene: { bI: [-24, 96], bD: [24, -96], pI: [-4, -2], pD: [4, 2] },
  piensa: { bI: [-12, -6], bD: [30, -150], pI: [-4, -2], pD: [4, 2] },
  jarras: { bI: [-42, 40], bD: [42, -40], pI: [-8, -3], pD: [8, 3] },
  agachada: { bI: [-14, 40], bD: [14, -40], pI: [-80, 0], pD: [80, 0] },
};
const R = Math.PI / 180;
const hacia = (x, y, l, a) => [x + l * Math.sin(a * R), y + l * Math.cos(a * R)];

/** Las formas del cuerpo (sin cabeza) para una pose; x, y: entre los pies, en el suelo; alto: de los pies a la coronilla. */
export function cuerpo(x, y, alto, pose = 'de pie') {
  const P = typeof pose === 'string' ? POSES[pose] || POSES['de pie'] : pose, h = alto;
  const sentada = P.pI[0] <= -60;   // muslos abiertos: la cadera baja (agachada)
  const yC = sentada ? y - 0.24 * h : y;      // sentada: la cadera baja
  const cad = [x, yC - 0.47 * h], hom = yC - 0.755 * h;
  const f = [{ s: [x, hom + 0.02 * h, x, cad[1] - 0.02 * h, 0.098 * h] }, { s: [x - 0.1 * h, hom, x + 0.1 * h, hom, 0.05 * h] },
    { s: [x - 0.05 * h, cad[1], x + 0.05 * h, cad[1], 0.068 * h] }, { s: [x, hom - 0.02 * h, x, hom - 0.07 * h, 0.034 * h] }];
  for (const [lado, b] of [[-1, P.bI], [1, P.bD]]) {
    const s = [x + lado * 0.125 * h, hom + 0.01 * h], c = hacia(...s, 0.25 * h, b[0]), m = hacia(...c, 0.23 * h, b[1]);
    f.push({ s: [...s, ...c, 0.041 * h] }, { s: [...c, ...m, 0.035 * h] }, { c: [...m, 0.043 * h] });
  }
  for (const [lado, p] of [[-1, P.pI], [1, P.pD]]) {
    const s = [x + lado * 0.058 * h, cad[1] + 0.02 * h], r = hacia(...s, 0.245 * h, p[0]), t = hacia(...r, 0.235 * h, p[1]);
    const pie = [t[0] + lado * 0.055 * h, t[1] + 0.005 * h];
    f.push({ s: [...s, ...r, 0.05 * h] }, { s: [...r, ...t, 0.04 * h] }, { s: [...t, ...pie, 0.03 * h] });
  }
  return { formas: f, cabeza: [x, hom - 0.135 * h, 0.088 * h] };
}

/** Una persona de letrero: el cuerpo es un tubo de contorno; la cabeza, otro; la cara (si se quiere), tubos finos.
 *  o: { color, encendido, cara (true: ojos y boca), gesto ('sonrie' | 'serio' | 'sorpresa'), pelo ('corto' | 'largo' |
 *       'mono' | null), grosor, corre, u, t, persigue... (lo de tubo) }. Devuelve dónde están la cabeza y las manos. */
export function persona(g, x, y, alto, pose = 'de pie', o = {}) {
  const { formas, cabeza } = cuerpo(x, y, alto, pose);
  const grosor = o.grosor ?? Math.max(7, Math.min(20, alto * 0.024));
  const op = { ...o, grosor, color: o.color || LOOK.acento2 };
  tubo(g, contorno(formas, { suave: alto * 0.03, paso: Math.max(2, alto / 150) }), op);
  const [hx, hy, hr] = cabeza;
  tubo(g, T.circulo(hx, hy, hr, 90), op);
  const fino = { ...op, grosor: grosor * 0.6, apoyos: false };
  if (o.pelo === 'corto') tubo(g, T.arco(hx, hy, hr * 1.32, 195, 345), fino);
  if (o.pelo === 'largo') tubo(g, [[...T.arco(hx, hy, hr * 1.3, 120, 420)[0]]], fino);
  if (o.pelo === 'mono') { tubo(g, T.arco(hx, hy, hr * 1.3, 200, 340), fino); tubo(g, T.circulo(hx, hy - hr * 1.62, hr * 0.32), fino); }
  if (o.cara !== false) {
    const ojo = { ...fino, color: o.colorCara || GAS.rosa, grosor: grosor * 0.5, electrodos: false };
    tubo(g, T.circulo(hx - hr * 0.36, hy - hr * 0.12, hr * 0.07), ojo); tubo(g, T.circulo(hx + hr * 0.36, hy - hr * 0.12, hr * 0.07), ojo);
    if (o.gesto === 'sorpresa') tubo(g, T.circulo(hx, hy + hr * 0.4, hr * 0.15), ojo);
    else if (o.gesto === 'serio') tubo(g, T.linea(hx - hr * 0.28, hy + hr * 0.42, hx + hr * 0.28, hy + hr * 0.42), ojo);
    else tubo(g, T.arco(hx, hy + hr * 0.12, hr * 0.42, 30, 150), ojo);
  }
  return { cabeza: [hx, hy, hr] };
}
/** La pose de andar que toca en t (cambia de golpe cada `ritmo` s, como un letrero animado). */
export const anda = (t, ritmo = 0.25) => (toca(t, ritmo, 2) ? 'anda2' : 'anda1');

// ============ cosas: modelos de cómo se dibuja algo con formas base ============
// Todas: (g, x, y, tam, o) con x, y el centro y tam el alto aproximado en px; o: lo de tubo (color, encendido, t...).
// Lo que no está aquí se dibuja igual: unas formas base → silueta(); los detalles, tubos finos sueltos.
const fino = (o, k = 0.65) => ({ ...o, grosor: (o.grosor ?? LOOK.tubo) * k });

/** Casa: caja + tejado (polígono) en una silueta; puerta y ventana, tubos sueltos. */
export function casa(g, x, y, tam, o = {}) {
  const s = tam / 2, col = o.color || GAS.ambar;
  silueta(g, [{ b: [x - s * 0.8, y - s * 0.15, s * 1.6, s * 1.15, 6] }, { p: [[x - s * 1.0, y - s * 0.1], [x, y - s * 1.0], [x + s * 1.0, y - s * 0.1]] }], { suave: 4, ...o, color: col });
  tubo(g, T.rect(x - s * 0.18, y + s * 0.38, s * 0.36, s * 0.62, 10), fino({ ...o, color: o.color2 || GAS.rosa }));
  tubo(g, T.rect(x + s * 0.32, y + s * 0.12, s * 0.3, s * 0.3, 6), fino({ ...o, color: col }));
}
/** Taza: cuerpo (caja) + asa (aro con la mitad de dentro quitada) en una silueta; el vapor, ondas sueltas. */
export function taza(g, x, y, tam, o = {}) {
  const s = tam / 2, col = o.color || GAS.blanco;
  silueta(g, [{ b: [x - s * 0.62, y - s * 0.5, s * 1.1, s * 1.25, s * 0.18] }, { a: [x + s * 0.5, y + s * 0.05, s * 0.32, s * 0.16] }], { suave: 6, ...o, color: col });
  tubo(g, T.linea(x - s * 0.9, y + s * 0.92, x + s * 0.75, y + s * 0.92), fino({ ...o, color: col }));
  const t = o.t || 0;
  for (let i = 0; i < 3; i++) {
    const vx = x - s * 0.35 + i * s * 0.28, pts = [];
    for (let k = 0; k <= 12; k++) { const u = k / 12; pts.push([vx + Math.sin(u * 7 + i + Math.floor(t * 4) * 1.3) * s * 0.07, y - s * 0.62 - u * s * 0.55]); }
    tubo(g, [pts], fino({ ...o, color: o.color2 || GAS.rosa }, 0.5));
  }
}
/** Caja (un paquete) en tres cuartos: cara, tapa y lado como tubos doblados, y la cinta. */
export function caja(g, x, y, tam, o = {}) {
  const s = tam / 2, col = o.color || GAS.ambar, d = s * 0.45;
  const A = [x - s * 0.8, y - s * 0.4], B = [x + s * 0.5, y - s * 0.4], C = [x + s * 0.5, y + s * 0.8], D = [x - s * 0.8, y + s * 0.8];
  const up = (p) => [p[0] + d, p[1] - d * 0.8];
  tubo(g, [T.poli([D, A, B, C, D], 10, false)[0]], { ...o, color: col });
  tubo(g, [T.poli([A, up(A), up(B), up(C), C], 10, false)[0]], { ...o, color: col });
  tubo(g, T.linea(B[0], B[1], up(B)[0], up(B)[1]), fino({ ...o, color: col }, 0.8));
  const m = (A[0] + B[0]) / 2;
  tubo(g, [T.poli([[m, D[1]], [m, A[1]], up([m, A[1]])], 6)[0]], fino({ ...o, color: o.color2 || GAS.rosa }));
}
/** Moneda: dos círculos y el signo (rotulo). */
export function moneda(g, x, y, tam, o = {}) {
  const r = tam / 2, col = o.color || GAS.ambar;
  tubo(g, T.circulo(x, y, r), { ...o, color: col });
  tubo(g, T.circulo(x, y, r * 0.78, 270), fino({ ...o, color: col }, 0.55));
  rotulo(g, o.signo || '€', x, y, { ...o, tam: r * 0.95, color: col, grosor: (o.grosor ?? LOOK.tubo) * 0.85 });
}
/** Corazón: dos círculos y un triángulo en una silueta. */
export function corazon(g, x, y, tam, o = {}) {
  const s = tam / 2;
  silueta(g, [{ c: [x - s * 0.45, y - s * 0.3, s * 0.5] }, { c: [x + s * 0.45, y - s * 0.3, s * 0.5] }, { p: [[x - s * 0.9, y - s * 0.12], [x + s * 0.9, y - s * 0.12], [x, y + s * 0.92]] }], { suave: 8, abre: 270, ...o, color: o.color || GAS.rosa });
}
/** Bombilla: globo y casquillo en una silueta; el filamento, un zigzag fino. Una idea, una luz. */
export function bombilla(g, x, y, tam, o = {}) {
  const s = tam / 2, col = o.color || GAS.ambar;
  silueta(g, [{ c: [x, y - s * 0.25, s * 0.62] }, { b: [x - s * 0.28, y + s * 0.2, s * 0.56, s * 0.42, 6] }], { suave: 14, ...o, color: col });
  for (let i = 0; i < 3; i++) tubo(g, T.linea(x - s * 0.26, y + s * (0.68 + i * 0.12), x + s * 0.26, y + s * (0.68 + i * 0.12)), fino({ ...o, color: GAS.blanco }, 0.5));
  tubo(g, T.zigzag(x - s * 0.2, y - s * 0.2, x + s * 0.2, y - s * 0.2, 3, s * 0.09), fino({ ...o, color: GAS.blanco }, 0.5));
}
/** Reloj: un círculo, cuatro marcas y dos agujas que SALTAN (hora en horas, de 0 a 12). */
export function reloj(g, x, y, tam, o = {}) {
  const r = tam / 2, col = o.color || GAS.cian, hora = o.hora ?? 3;
  tubo(g, T.circulo(x, y, r), { ...o, color: col });
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; tubo(g, T.linea(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, x + Math.cos(a) * r * 0.84, y + Math.sin(a) * r * 0.84), fino({ ...o, color: col }, 0.5)); }
  const aH = ((Math.floor(hora * 4) / 4) / 12) * Math.PI * 2 - Math.PI / 2, aM = ((hora % 1) * Math.PI * 2) - Math.PI / 2;
  tubo(g, [[[x + Math.cos(aH) * r * 0.45, y + Math.sin(aH) * r * 0.45], [x, y], [x + Math.cos(aM) * r * 0.66, y + Math.sin(aM) * r * 0.66]]], fino({ ...o, color: o.color2 || GAS.rosa }, 0.7));
}
