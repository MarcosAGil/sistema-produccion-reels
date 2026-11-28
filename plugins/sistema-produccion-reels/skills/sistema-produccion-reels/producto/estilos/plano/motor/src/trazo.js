// trazo.js: la pluma del delineante. Todo lo que se dibuja en este look es una línea blanca sobre el papel, así que
// las formas son LISTAS DE PUNTOS (no Path2D): de una lista se sabe cuánto mide, se puede dibujar hasta la mitad y se
// sabe dónde está la punta de la pluma.
//
//   P.rect(x, y, w, h, r)   P.circulo(x, y, r)   P.elipse(x, y, rx, ry, giro)   P.arco(x, y, r, a0, a1)
//   P.poligono(pts)         P.curva(pts, cerrado)   P.linea(a, b)   P.regular(x, y, r, n, giro)
//     → { pts: [[x, y], ...], cerrado }
//   traza(g, forma, o)   la línea (peso, tipo de línea, lo dibujado u, plumín)
//   forma(g, forma, o)   un sólido: se rellena de PAPEL (tapa lo de detrás) y luego se traza su contorno
//   rayado(g, forma, o)  el rayado de sección a 45° dentro de una forma cerrada
//   plumin(g, x, y, o)   la punta de la pluma que brilla donde se está dibujando
//   mueve(f, dx, dy, esc, giro, cx, cy)   estira(f, sx, sy, cx, cy)   gira(f, ang, cx, cy)   (sobre los puntos: la pluma
//                        no engorda ni adelgaza, al contrario que g.scale)
//   alternativa(g, fn, o)   todo lo que dibuje fn sale como POSICIÓN ALTERNATIVA (trazo fantasma, sin relleno)
//   material(g, forma, tipo, o)   el rayado de un material: metal, cruzado, liquido, cristal, madera, hormigon, aislante
import { LOOK, limita, lerp, zoomDe, rgba, azar } from './base.js';
import { rellenoPapel } from './papel.js';

// ============ FORMAS: listas de puntos ============
const N = (r) => Math.max(16, Math.min(160, Math.round(r * 0.5)));   // puntos de una curva según su tamaño
export const P = {
  linea: (a, b) => ({ pts: [a, b], cerrado: false }),
  poligono: (pts, cerrado = true) => ({ pts, cerrado }),
  rect: (x, y, w, h, r = 0) => {
    if (!r) return { pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], cerrado: true };
    r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    const pts = [], esq = [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]];
    for (const [cx, cy, a0] of esq) for (let i = 0; i <= 8; i++) { const a = ((a0 + (i * 90) / 8) * Math.PI) / 180; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    return { pts, cerrado: true };
  },
  /** Un arco de a0 a a1 (en grados; 0 a la derecha, 90 abajo). */
  arco: (x, y, r, a0, a1, ry = r) => {
    const n = Math.max(6, Math.round((N(Math.max(r, ry)) * Math.abs(a1 - a0)) / 360)), pts = [];
    for (let i = 0; i <= n; i++) { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; pts.push([x + r * Math.cos(a), y + ry * Math.sin(a)]); }
    return { pts, cerrado: false };
  },
  circulo: (x, y, r) => P.elipse(x, y, r, r),
  elipse: (x, y, rx, ry, giro = 0) => {
    const n = N(Math.max(rx, ry)), pts = [], c = Math.cos(giro), s = Math.sin(giro);
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 - Math.PI / 2, ex = rx * Math.cos(a), ey = ry * Math.sin(a); pts.push([x + ex * c - ey * s, y + ex * s + ey * c]); }
    return { pts, cerrado: true };
  },
  /** Un polígono regular de n lados (giro en radianes). */
  regular: (x, y, r, n, giro = -Math.PI / 2) => ({ pts: Array.from({ length: n }, (_, i) => [x + r * Math.cos(giro + (i * 2 * Math.PI) / n), y + r * Math.sin(giro + (i * 2 * Math.PI) / n)]), cerrado: true }),
  /** Una curva suave que pasa por los puntos (Catmull-Rom muestreada). */
  curva: (pts, cerrado = false, pasos = 10) => {
    const n = pts.length;
    if (n < 3) return { pts: pts.slice(), cerrado };
    const q = (i) => pts[cerrado ? (i + n) % n : limita(i, 0, n - 1)], out = [];
    const tramos = cerrado ? n : n - 1;
    for (let i = 0; i < tramos; i++) {
      const [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)];
      for (let k = 0; k < pasos; k++) {
        const s = k / pasos, s2 = s * s, s3 = s2 * s;
        const f = (j) => 0.5 * (2 * b[j] + (-a[j] + c[j]) * s + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * s2 + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * s3);
        out.push([f(0), f(1)]);
      }
    }
    if (!cerrado) out.push(pts[n - 1]);
    return { pts: out, cerrado };
  },
};
/** Mueve, escala o gira una forma: mueve(forma, dx, dy, escala, giro, cx, cy). */
export function mueve(f, dx = 0, dy = 0, esc = 1, giro = 0, cx = 0, cy = 0) {
  const c = Math.cos(giro), s = Math.sin(giro);
  return { ...f, pts: f.pts.map(([x, y]) => { const ux = (x - cx) * esc, uy = (y - cy) * esc; return [cx + ux * c - uy * s + dx, cy + ux * s + uy * c + dy]; }) };
}

/** Estira una forma sx en x y sy en y desde (cx, cy), antes de girarla giro radianes: lo que se ve de canto (una
 *  moneda que gira, una puerta que se abre, una tarjeta) es estira(f, cos(a), 1, cx, cy). Trabaja sobre los puntos, así
 *  que la línea mantiene su peso (g.scale en un eje la deformaría). */
export function estira(f, sx = 1, sy = 1, cx = 0, cy = 0, giro = 0) {
  const c = Math.cos(giro), s = Math.sin(giro);
  return { ...f, pts: f.pts.map(([x, y]) => { const ux = (x - cx) * sx, uy = (y - cy) * sy; return [cx + ux * c - uy * s, cy + ux * s + uy * c]; }) };
}
/** Gira una forma ang radianes alrededor de (cx, cy). */
export const gira = (f, ang, cx = 0, cy = 0) => mueve(f, 0, 0, 1, ang, cx, cy);
/** Un punto girado ang radianes alrededor de (cx, cy). */
export const giraPunto = ([x, y], ang, cx = 0, cy = 0) => { const c = Math.cos(ang), s = Math.sin(ang); return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]; };

// ============ POSICIÓN ALTERNATIVA ============
// Mientras dura alternativa(), toda línea sale a trazo fantasma, fina y sin relleno: es la convención de un plano para
// «aquí estaba» o «aquí puede estar» (una puerta abierta, una pieza antes de girar, lo recto de algo torcido).
let fantasma = null;
/** Dibuja fn(g) como posición alternativa. o: { alfa (0.7), u (0 a 1: todo se dibuja a la vez con esta u; si no, cada
 *  pieza con la suya) } */
export function alternativa(g, fn, o = {}) {
  const antes = fantasma;
  fantasma = { alfa: o.alfa ?? 0.7, u: o.u };
  try { fn(g); } finally { fantasma = antes; }
}

// ============ MEDIR Y RECORTAR ============
const puntosDe = (f) => (f.cerrado ? [...f.pts, f.pts[0]] : f.pts);
export function largo(f) {
  const p = puntosDe(f); let L = 0;
  for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
  return L;
}
/** Lo dibujado de una forma con u de 0 a 1: { pts, punta: [x, y] }. */
export function recorta(f, u) {
  const p = puntosDe(f);
  if (u >= 1) return { pts: p, punta: null };
  const L = largo(f) * limita(u), out = [p[0]]; let a = 0;
  for (let i = 1; i < p.length; i++) {
    const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    if (a + d >= L) { const k = d ? (L - a) / d : 0, q = [lerp(p[i - 1][0], p[i][0], k), lerp(p[i - 1][1], p[i][1], k)]; out.push(q); return { pts: out, punta: q }; }
    out.push(p[i]); a += d;
  }
  return { pts: out, punta: p[p.length - 1] };
}
/** El punto a la fracción u del recorrido (para algo que viaja por una línea) y su dirección en radianes. */
export function enRecorrido(f, u) {
  const { pts, punta } = recorta(f, limita(u, 0.0001, 0.9999));
  const a = pts[pts.length - 2] || pts[0], b = punta || pts[pts.length - 1];
  return { x: b[0], y: b[1], ang: Math.atan2(b[1] - a[1], b[0] - a[0]) };
}

// ============ PESOS Y TIPOS DE LÍNEA ============
/** El grosor en unidades del contexto actual: peso es 'contorno' | 'detalle' | 'fina' | 'pelo' | px. */
export function grosor(g, peso = 'contorno') {
  const base = typeof peso === 'number' ? peso : LOOK.pesos[peso] ?? LOOK.linea, z = zoomDe(g);
  return (base * Math.pow(z, 0.65)) / z;
}
// Las convenciones de la línea (en unidades de la hoja: el trazo se queda en el papel aunque la cámara se acerque)
const TIPOS = {
  continua: null,
  eje: [34, 7, 5, 7],          // eje de simetría: largo, corto
  oculta: [12, 8],             // arista oculta: rayitas
  fantasma: [40, 7, 5, 7, 5, 7], // plano de corte, posición alternativa: largo, corto, corto
  puntos: [0.1, 9],            // línea de construcción punteada
};

/** La punta de la pluma: un punto que brilla donde se está dibujando. */
export function plumin(g, x, y, o = {}) {
  const z = zoomDe(g), r = (o.r ?? 9) / Math.pow(z, 0.5);
  g.save();
  const l = g.createRadialGradient(x, y, 0, x, y, r * 3.2);
  l.addColorStop(0, rgba(o.color || LOOK.tinta, 0.95)); l.addColorStop(0.25, rgba(o.color || LOOK.tinta, 0.45)); l.addColorStop(1, rgba(o.color || LOOK.tinta, 0));
  g.fillStyle = l; g.beginPath(); g.arc(x, y, r * 3.2, 0, Math.PI * 2); g.fill();
  g.restore();
}

function camino(g, pts) {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
}

/** Traza una forma con la pluma.
 *  o: { peso ('contorno', 'detalle', 'fina', 'pelo' o px), tipo ('continua', 'eje', 'oculta', 'fantasma', 'puntos'),
 *       u (0 a 1: lo dibujado; la pluma va de principio a fin), color, alfa, plumin (true: brilla la punta mientras
 *       dibuja), sangrado (el halo; LOOK.sangrado) } */
export function traza(g, f, o = {}) {
  if (fantasma) o = { ...o, tipo: o.tipo === 'oculta' || o.tipo === 'eje' ? o.tipo : 'fantasma', peso: o.peso === 'pelo' ? 'pelo' : 'fina', alfa: (o.alfa ?? 1) * fantasma.alfa, plumin: false, u: fantasma.u ?? o.u };
  const u = o.u ?? 1;
  if (u <= 0 || !f || f.pts.length < 2) return;
  const { pts, punta } = recorta(f, u), color = o.color || LOOK.tinta, w = grosor(g, o.peso ?? 'contorno');
  g.save(); g.globalAlpha *= o.alfa ?? 1; g.lineJoin = 'round'; g.lineCap = o.tipo && o.tipo !== 'continua' ? 'butt' : 'round';
  const dash = TIPOS[o.tipo || 'continua'];
  if (o.tipo === 'puntos') g.lineCap = 'round';
  g.setLineDash(dash || []);
  camino(g, pts);
  const s = o.sangrado ?? LOOK.sangrado;
  if (s > 0) { g.strokeStyle = rgba(color, s); g.lineWidth = w * 3.2; g.stroke(); }
  g.strokeStyle = color; g.lineWidth = w; g.stroke();
  g.restore();
  if (punta && o.plumin !== false) plumin(g, punta[0], punta[1], { color });
}

/** Un sólido de dibujo técnico: se rellena (por defecto de PAPEL, que tapa lo que hay detrás, como en un plano: el
 *  orden de pintado hace las ocultaciones) y se traza su contorno.
 *  o: lo de traza, más relleno ('papel' | 'tinte' (velo blanco: la cara iluminada) | '#hex' | null), lleno (0 a 1:
 *  cuánto se ve el relleno; por defecto aparece con el contorno) */
export function forma(g, f, o = {}) {
  if (!f || f.pts.length < 2) return;
  const rel = fantasma ? null : o.relleno === undefined ? 'papel' : o.relleno, u = o.u ?? 1;
  const lleno = o.lleno ?? (u >= 1 ? 1 : limita((u - 0.55) / 0.45));
  if (rel && lleno > 0 && f.cerrado !== false) {
    g.save(); g.globalAlpha *= lleno * (o.alfa ?? 1);
    camino(g, f.pts); g.closePath();
    if (rel === 'papel') rellenoPapel(g); else if (rel === 'tinte') { rellenoPapel(g); g.fillStyle = LOOK.tinte; g.fill(); }
    else { g.fillStyle = rel; g.fill(); }
    g.restore();
  }
  if (o.trazo !== null) traza(g, f, o);
}

/** El rayado de sección: líneas finas a 45° (o.angulo, en grados) dentro de una forma cerrada.
 *  o: { sep (LOOK.rayado), angulo (45), peso ('pelo'), u (0 a 1: el rayado avanza en diagonal), cruzado (true: otra
 *  pasada a -45°, para un material distinto), color, alfa } */
export function rayado(g, f, o = {}) {
  const u = o.u ?? 1;
  if (u <= 0) return;
  const sep = o.sep ?? LOOK.rayado, xs = f.pts.map((p) => p[0]), ys = f.pts.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const R = Math.hypot(x1 - x0, y1 - y0) / 2 + sep;
  g.save();
  camino(g, f.pts); g.closePath(); g.clip();
  g.globalAlpha *= o.alfa ?? 0.85;
  g.strokeStyle = o.color || LOOK.tinta; g.lineWidth = grosor(g, o.peso ?? 'pelo'); g.lineCap = 'round';
  const pasada = (angGrados) => {
    const a = (angGrados * Math.PI) / 180, dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx;
    const n = Math.ceil((2 * R) / sep), hasta = Math.floor(n * u);
    g.beginPath();
    for (let i = 0; i <= hasta; i++) {
      const d = -R + i * sep, px = cx + nx * d, py = cy + ny * d;
      g.moveTo(px - dx * R, py - dy * R); g.lineTo(px + dx * R, py + dy * R);
    }
    g.stroke();
  };
  pasada(o.angulo ?? -45);
  if (o.cruzado) pasada((o.angulo ?? -45) + 90);
  g.restore();
}

/** El rayado de un MATERIAL dentro de una forma cerrada (la sección de un plano: cada material, su rayado).
 *  tipo: 'metal' (45°, el de siempre), 'cruzado' (otro material, o lo que se marca), 'liquido' (rayas horizontales
 *  cortas y alternas: agua, aceite, cualquier líquido), 'cristal' (red de hexágonos: hielo, sal, un cristal), 'madera'
 *  (vetas onduladas con algún nudo), 'hormigon' (puntos y piedrecitas: hormigón, tierra, arena), 'aislante' (zigzag:
 *  espuma, lana, relleno blando). o: { sep (LOOK.rayado), u (0 a 1: se rellena de arriba abajo), alfa, semilla, peso } */
export function material(g, f, tipo = 'metal', o = {}) {
  const u = o.u ?? 1;
  if (u <= 0 || !f) return;
  if (tipo === 'metal' || tipo === 'cruzado') return rayado(g, f, { ...o, cruzado: tipo === 'cruzado' });
  const sep = o.sep ?? LOOK.rayado, xs = f.pts.map((p) => p[0]), ys = f.pts.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), hasta = lerp(y0, y1, limita(u));
  g.save();
  camino(g, f.pts); g.closePath(); g.clip();
  g.beginPath(); g.rect(x0 - 2, y0 - 2, x1 - x0 + 4, hasta - y0 + 2); g.clip();
  g.globalAlpha *= o.alfa ?? 0.85;
  g.strokeStyle = LOOK.tinta; g.fillStyle = LOOK.tinta; g.lineWidth = grosor(g, o.peso ?? 'pelo'); g.lineCap = 'round'; g.lineJoin = 'round';
  const r = azar(o.semilla ?? 3);
  g.beginPath();
  if (tipo === 'liquido') {
    const paso = sep * 1.25, largo = sep * 3.2, hueco = sep * 1.6;
    for (let y = y0 + paso * 0.6, j = 0; y < y1; y += paso, j++) for (let x = x0 - largo + (j % 2) * (largo + hueco) / 2; x < x1; x += largo + hueco) { g.moveTo(x, y); g.lineTo(x + largo, y); }
  } else if (tipo === 'cristal') {
    const a = sep * 1.35, h = a * Math.sqrt(3);
    for (let y = y0 - h, fila = 0; y < y1 + h; y += h / 2, fila++) for (let x = x0 - 3 * a + (fila % 2) * 1.5 * a; x < x1 + 3 * a; x += 3 * a) {
      for (let k = 0; k < 6; k++) { const a0 = (k * Math.PI) / 3, a1 = ((k + 1) * Math.PI) / 3; g.moveTo(x + a * Math.cos(a0), y + a * Math.sin(a0)); g.lineTo(x + a * Math.cos(a1), y + a * Math.sin(a1)); }
    }
  } else if (tipo === 'madera') {
    const paso = sep * 1.1, nudos = [];
    for (let i = 0; i < Math.max(1, Math.round(((x1 - x0) * (y1 - y0)) / 60000)); i++) nudos.push([lerp(x0, x1, 0.15 + 0.7 * r()), lerp(y0, y1, 0.15 + 0.7 * r()), sep * (1.2 + r())]);
    for (let y = y0 + paso / 2; y < y1; y += paso) {
      const fase = r() * 6;
      for (let x = x0; x <= x1 + 8; x += 8) {
        let dy = Math.sin(x * 0.012 + fase) * sep * 0.35;
        for (const [nx, ny, nr] of nudos) { const d = Math.hypot(x - nx, y - ny); if (d < nr * 4) dy += ((y >= ny ? 1 : -1) * nr * 1.6 * (1 - d / (nr * 4)) ** 2); }
        x === x0 ? g.moveTo(x, y + dy) : g.lineTo(x, y + dy);
      }
    }
    for (const [nx, ny, nr] of nudos) { g.moveTo(nx + nr, ny); g.ellipse(nx, ny, nr, nr * 0.55, 0, 0, Math.PI * 2); }
  } else if (tipo === 'hormigon') {
    g.stroke(); g.beginPath();
    const n = Math.round(((x1 - x0) * (y1 - y0)) / (sep * sep * 3.2));
    for (let i = 0; i < n; i++) { const x = lerp(x0, x1, r()), y = lerp(y0, y1, r()), rr = sep * (0.08 + 0.1 * r()); g.moveTo(x + rr, y); g.arc(x, y, rr, 0, Math.PI * 2); }
    g.fill(); g.beginPath();
    for (let i = 0; i < n / 7; i++) { const x = lerp(x0, x1, r()), y = lerp(y0, y1, r()), s = sep * (0.5 + 0.6 * r()), a = r() * 6; for (let k = 0; k <= 3; k++) { const b = a + (k * 2 * Math.PI) / 3; k ? g.lineTo(x + s * Math.cos(b), y + s * Math.sin(b)) : g.moveTo(x + s * Math.cos(b), y + s * Math.sin(b)); } }
  } else if (tipo === 'aislante') {
    const alto = sep * 2.4;
    for (let y = y0; y < y1; y += alto) for (let x = x0, k = 0; x <= x1 + sep; x += sep, k++) k ? g.lineTo(x, y + (k % 2 ? alto : 0)) : g.moveTo(x, y);
  }
  g.stroke();
  g.restore();
}

/** Traza varias formas en orden de delineante dentro de un tramo: cada una empieza cuando acaba la anterior (o con
 *  solape). serie(g, formas, u, o): u de 0 a 1 para todo el grupo; o, lo de forma(). */
export function serie(g, formas, u, o = {}) {
  const n = formas.length, solape = o.solape ?? 0.35;
  formas.forEach((f, i) => {
    const a = (i * (1 - solape)) / (n - solape * (n - 1) || 1), b = a + 1 / (n - solape * (n - 1) || 1);
    const ui = limita((u - a) / (b - a));
    if (o.relleno === null || o.solo === 'traza') traza(g, f, { ...o, u: ui }); else forma(g, f, { ...o, u: ui });
  });
}
