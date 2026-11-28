// figuras.js: los sólidos del look, en 3D de alambre de los 80: caras de cristal oscuro (o de cromo) y aristas de neón,
// con las aristas de detrás finas y tenues, como un gráfico vectorial de recreativa. Todo sale de poliedro(): una caja,
// un cilindro, una esfera o cualquier sólido que se describa con vértices y caras. Con ellos se construye un objeto
// nuevo (una nevera es una caja alta; una lata, un cilindro; un globo terráqueo, una esfera; un tejado, un prisma).
import { LOOK, rgba, mezcla, limita, lerp } from './base.js';
import { neon } from './neon.js';

// ============ LA VISTA 3D ============
/** Una vista: dónde cae en la pantalla el centro (x, y), la escala (px por unidad), el giro (giroY: alrededor de la
 *  vertical, giroX: cuánto se mira desde arriba, 0,3-0,6; en radianes) y la perspectiva (foco: más, más plano). Las unidades del mundo son libres
 *  (en las muestras, 1 = 100 px). Y hacia arriba. */
export const vista = (o = {}) => ({ x: 540, y: 1000, escala: 100, giroY: 0.6, giroX: 0.42, foco: 9, ...o });
/** Gira y proyecta un punto [x, y, z] del mundo: [xp, yp, profundidad]. */
export function proyecta(v, [x, y, z]) {
  const cy = Math.cos(v.giroY), sy = Math.sin(v.giroY), cx = Math.cos(v.giroX), sx = -Math.sin(v.giroX);
  const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
  const y2 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
  const k = v.foco / (v.foco + z2);
  return [v.x + x1 * v.escala * k, v.y - y2 * v.escala * k, z2];
}
const girado = (v, [x, y, z]) => {
  const cy = Math.cos(v.giroY), sy = Math.sin(v.giroY), cx = Math.cos(v.giroX), sx = -Math.sin(v.giroX);
  const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
  return [x1, y * cx - z1 * sx, y * sx + z1 * cx];
};
const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

// ============ POLIEDRO: el que pinta todos los sólidos ============
/** Pinta un sólido: vertices [[x, y, z]], caras [[i, j, k, ...]] (en sentido antihorario visto desde fuera).
 *  o: { color (neón), material ('cristal' | 'cromo' | 'neon': solo alambre), grosor, encendido, alfa, u (0 a 1: las
 *       aristas se dibujan), pliegue (grados: dos caras con menos ángulo entre ellas no pintan su arista; 25),
 *       detras (alfa de las aristas de detrás: 0,22), luz ([x, y, z] de dónde viene la luz) } */
export function poliedro(g, v, vertices, caras, o = {}) {
  const color = o.color || LOOK.magenta, mat = o.material ?? 'cristal', alfa = o.alfa ?? 1, enc = o.encendido ?? 1;
  const P = vertices.map((p) => proyecta(v, p)), R = vertices.map((p) => girado(v, p));
  const camara = [0, 0, -v.foco];
  const luz = unit(o.luz || [-0.5, 0.9, -0.6]);
  const info = caras.map((c) => {
    // la normal por el método de Newell (vale también para caras cóncavas, como la planta de una flecha)
    const nw = [0, 0, 0]; c.forEach((i, k) => { const a = R[i], b = R[c[(k + 1) % c.length]]; nw[0] += (a[1] - b[1]) * (a[2] + b[2]); nw[1] += (a[2] - b[2]) * (a[0] + b[0]); nw[2] += (a[0] - b[0]) * (a[1] + b[1]); });
    const n = unit(nw);
    const centro = c.reduce((s, i) => [s[0] + R[i][0] / c.length, s[1] + R[i][1] / c.length, s[2] + R[i][2] / c.length], [0, 0, 0]);
    const aCam = resta(camara, centro), ve = n[0] * aCam[0] + n[1] * aCam[1] + n[2] * aCam[2] > 0;   // la normal mira a la cámara
    return { c, n, ve, z: centro[2], luz: 0.5 + 0.5 * (n[0] * luz[0] + n[1] * luz[1] + n[2] * luz[2]) };
  });
  // las caras que se ven, de la más lejana a la más cercana
  g.save(); g.globalAlpha *= alfa; g.lineJoin = 'round';
  if (mat !== 'neon') {
    const vistas = info.filter((f) => f.ve).sort((a, b) => b.z - a.z);
    for (const f of vistas) {
      const camino = new Path2D(); f.c.forEach((i, k) => (k ? camino.lineTo(P[i][0], P[i][1]) : camino.moveTo(P[i][0], P[i][1]))); camino.closePath();
      const ys = f.c.map((i) => P[i][1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const sombra = 0.35 + 0.65 * limita(f.luz);
      if (mat === 'cromo') {
        const d = g.createLinearGradient(0, y0, 0, y1 + 1);
        if (f.n[1] > 0.55) { d.addColorStop(0, '#1d4fae'); d.addColorStop(0.6, '#8fd2ff'); d.addColorStop(1, '#f2fbff'); }
        else { const k = 0.55 + 0.45 * sombra; for (const [s, c] of LOOK.cromo) d.addColorStop(s, mezcla('#0a0014', c, k)); }
        g.fillStyle = d;
      } else if (mat === 'cristal') {
        const base = mezcla('#0b0220', color, 0.06 + 0.22 * sombra);
        const d = g.createLinearGradient(0, y0, 0, y1 + 1); d.addColorStop(0, rgba(mezcla(base, color, 0.12), 0.94)); d.addColorStop(1, rgba(base, 0.94));
        g.fillStyle = d;
      } else g.fillStyle = mat;
      g.fill(camino);
    }
  }
  // las aristas: se pintan si separan una cara vista de una no vista (el contorno) o si hacen pliegue
  const aristas = new Map();
  info.forEach((f, fi) => f.c.forEach((a, k) => { const b = f.c[(k + 1) % f.c.length], key = a < b ? `${a}-${b}` : `${b}-${a}`; (aristas.get(key) || aristas.set(key, { a, b, caras: [] }).get(key)).caras.push(fi); }));
  const cosPl = Math.cos(((o.pliegue ?? 25) * Math.PI) / 180);
  const delante = new Path2D(), detras = new Path2D();
  for (const { a, b, caras: cs } of aristas.values()) {
    const fs = cs.map((i) => info[i]), algunaVe = fs.some((f) => f.ve), todasVen = fs.every((f) => f.ve);
    const pliega = fs.length < 2 || (fs[0].n[0] * fs[1].n[0] + fs[0].n[1] * fs[1].n[1] + fs[0].n[2] * fs[1].n[2]) < cosPl;
    const contorno = fs.length === 2 && algunaVe && !todasVen;
    if (!pliega && !contorno) continue;
    const dest = algunaVe ? delante : detras;
    dest.moveTo(P[a][0], P[a][1]); dest.lineTo(P[b][0], P[b][1]);
  }
  const zoom = Math.hypot(g.getTransform().a, g.getTransform().b) || 1, w = (o.grosor ?? LOOK.linea) / zoom;
  if ((o.detras ?? 0.22) > 0) neon(g, detras, { color, grosor: w * zoom * 0.45, alfa: o.detras ?? 0.22, halo: 10, encendido: enc, u: o.u, largo: o.largo || 3000 });
  neon(g, delante, { color, grosor: w * zoom, encendido: enc, u: o.u, largo: o.largo || 3000 });
  g.restore();
  return P;
}

// ============ LOS SÓLIDOS BASE ============
/** Una caja de centro (x, y, z) y medidas an × al × fo. */
export function caja(g, v, { x = 0, y = 0, z = 0, an = 2, al = 2, fo = 2 } = {}, o = {}) {
  const a = an / 2, h = al / 2, f = fo / 2;
  const V = [[x - a, y - h, z - f], [x + a, y - h, z - f], [x + a, y + h, z - f], [x - a, y + h, z - f], [x - a, y - h, z + f], [x + a, y - h, z + f], [x + a, y + h, z + f], [x - a, y + h, z + f]];
  const C = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 4, 7, 3], [1, 2, 6, 5], [3, 7, 6, 2], [0, 1, 5, 4]];
  return poliedro(g, v, V, C, o);
}
/** Un cilindro de pie, de centro de la base (x, y, z), radio r y alto al. o.lados: 28. Con anillos: n rayas alrededor. */
export function cilindro(g, v, { x = 0, y = 0, z = 0, r = 1, al = 2 } = {}, o = {}) {
  const n = o.lados ?? 28, V = [], C = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; V.push([x + Math.cos(a) * r, y, z + Math.sin(a) * r], [x + Math.cos(a) * r, y + al, z + Math.sin(a) * r]); }
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; C.push([2 * i, 2 * i + 1, 2 * j + 1, 2 * j]); }
  C.push([...Array(n).keys()].map((i) => 2 * i)); C.push([...Array(n).keys()].reverse().map((i) => 2 * i + 1));
  const P = poliedro(g, v, V, C, { pliegue: 40, ...o });
  for (let k = 1; k <= (o.anillos ?? 0); k++) {
    const yy = y + (al * k) / ((o.anillos ?? 0) + 1), pts = [];
    for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2, q = proyecta(v, [x + Math.cos(a) * r, yy, z + Math.sin(a) * r]); pts.push(q); }
    const delante = new Path2D(); let pen = false;
    for (let i = 0; i < pts.length; i++) { const [px, py, pz] = pts[i], frente = pz < proyecta(v, [x, yy, z])[2]; if (frente) { pen ? delante.lineTo(px, py) : delante.moveTo(px, py); pen = true; } else pen = false; }
    neon(g, delante, { color: o.color || LOOK.magenta, grosor: (o.grosor ?? LOOK.linea) * 0.5, alfa: (o.alfa ?? 1) * 0.8, encendido: o.encendido ?? 1 });
  }
  return P;
}
/** Una esfera de alambre (meridianos y paralelos), de centro (x, y, z) y radio r. Lo de detrás, tenue.
 *  o: { meridianos (10), paralelos (6), giro (rad: gira sobre su eje), color, material ('cristal': un disco oscuro detrás) } */
export function esfera(g, v, { x = 0, y = 0, z = 0, r = 1 } = {}, o = {}) {
  const color = o.color || LOOK.cian, M = o.meridianos ?? 10, N = o.paralelos ?? 6, giro = o.giro ?? 0;
  const c = proyecta(v, [x, y, z]), rp = (r * v.escala * v.foco) / (v.foco + c[2]);
  g.save(); g.globalAlpha *= o.alfa ?? 1;
  if ((o.material ?? 'cristal') === 'cristal') {
    const d = g.createRadialGradient(c[0] - rp * 0.35, c[1] - rp * 0.4, 0, c[0], c[1], rp);
    d.addColorStop(0, rgba(mezcla('#1a0838', color, 0.3), 0.95)); d.addColorStop(1, rgba('#0a0118', 0.95));
    g.fillStyle = d; g.beginPath(); g.arc(c[0], c[1], rp, 0, Math.PI * 2); g.fill();
  }
  const delante = new Path2D(), detras = new Path2D();
  const linea = (f) => { let antes = null; for (let i = 0; i <= 48; i++) { const p = proyecta(v, f(i / 48)), fr = p[2] <= c[2] + 1e-6; const dest = fr ? delante : detras; if (antes === null || antes !== fr) dest.moveTo(p[0], p[1]); else dest.lineTo(p[0], p[1]); antes = fr; } };
  for (let m = 0; m < M; m++) { const lon = (m / M) * Math.PI + giro; linea((u) => { const lat = u * Math.PI * 2; return [x + r * Math.cos(lat) * Math.cos(lon), y + r * Math.sin(lat), z + r * Math.cos(lat) * Math.sin(lon)]; }); }
  for (let k = 1; k < N; k++) { const lat = -Math.PI / 2 + (k / N) * Math.PI; linea((u) => { const lon = u * Math.PI * 2; return [x + r * Math.cos(lat) * Math.cos(lon), y + r * Math.sin(lat), z + r * Math.cos(lat) * Math.sin(lon)]; }); }
  neon(g, detras, { color, grosor: (o.grosor ?? LOOK.linea) * 0.4, alfa: 0.25, halo: 8, encendido: o.encendido ?? 1 });
  neon(g, delante, { color, grosor: (o.grosor ?? LOOK.linea) * 0.6, halo: 16, encendido: o.encendido ?? 1, u: o.u, largo: 9000 });
  const borde = new Path2D(); borde.arc(c[0], c[1], rp, 0, Math.PI * 2);
  neon(g, borde, { color, grosor: o.grosor ?? LOOK.linea, encendido: o.encendido ?? 1 });
  g.restore();
}
/** Un prisma de base cualquiera (la planta como [[x, z], ...] en antihorario visto desde arriba), extruido de y a y + al.
 *  Sirve para un tejado (base triangular de lado), una flecha gorda, una estrella, una letra de bloque. */
export function prisma(g, v, planta, y = 0, al = 1, o = {}) {
  const n = planta.length, V = [];
  for (const [px, pz] of planta) V.push([px, y, pz], [px, y + al, pz]);
  const C = [];
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; C.push([2 * i, 2 * i + 1, 2 * j + 1, 2 * j]); }
  C.push([...Array(n).keys()].map((i) => 2 * i)); C.push([...Array(n).keys()].reverse().map((i) => 2 * i + 1));
  return poliedro(g, v, V, C, o);
}

// ============ DOS OBJETOS DE MODELO (hechos con los sólidos base, para copiar cómo se construye uno) ============
/** Una moneda de cromo de cara a la cámara, con su símbolo en neón: un cilindro bajo con el eje hacia la cámara.
 *  o: { simbolo ('€'), giro (rad: gira sobre su eje vertical, para que dé vueltas), color } */
export function moneda(g, v, { x = 0, y = 0, z = 0, r = 1.2, grueso = 0.28 } = {}, o = {}) {
  const vv = { ...v, giroY: o.giro ?? 0, giroX: v.giroX * 0.3 }, n = 40, e = grueso / 2, V = [], C = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; V.push([x + Math.cos(a) * r, y + Math.sin(a) * r, z - e], [x + Math.cos(a) * r, y + Math.sin(a) * r, z + e]); }
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; C.push([2 * i, 2 * j, 2 * j + 1, 2 * i + 1]); }
  C.push([...Array(n).keys()].reverse().map((i) => 2 * i)); C.push([...Array(n).keys()].map((i) => 2 * i + 1));
  poliedro(g, vv, V, C, { material: 'cromo', color: o.color || LOOK.magenta, pliegue: 40, ...o });
  // el canto interior (un aro de neón un poco dentro del borde) y el símbolo, sobre la cara que mira a la cámara
  const cara = Math.cos(vv.giroY) >= 0 ? -e - 0.01 : e + 0.01, aro = new Path2D();
  for (let i = 0; i <= 48; i++) { const a = (i / 48) * Math.PI * 2, q = proyecta(vv, [x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8, z + cara]); i ? aro.lineTo(q[0], q[1]) : aro.moveTo(q[0], q[1]); }
  neon(g, aro, { color: o.color || LOOK.magenta, grosor: (o.grosor ?? LOOK.linea) * 0.5, alfa: o.alfa ?? 1 });
  const c = proyecta(vv, [x, y, z + cara]), tam = r * v.escala * 1.0;
  g.save(); g.globalAlpha *= o.alfa ?? 1; g.font = `800 ${tam}px "${LOOK.letra}"`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.translate(c[0], c[1]); g.scale(Math.max(0.05, Math.abs(Math.cos(vv.giroY))), Math.cos(vv.giroX)); g.lineJoin = 'round';
  g.shadowColor = rgba(o.color || LOOK.magenta, 0.95); g.shadowBlur = 22; g.strokeStyle = o.color || LOOK.magenta; g.lineWidth = 7; g.strokeText(o.simbolo ?? '€', 0, tam * 0.04);
  g.shadowBlur = 0; g.fillStyle = '#fff0fb'; g.fillText(o.simbolo ?? '€', 0, tam * 0.04);
  g.restore();
}
/** Una casa: una caja y un tejado (prisma de base triangular), con puerta y ventana en neón fino. */
export function casa(g, v, { x = 0, y = 0, z = 0, an = 2.4, al = 1.6, fo = 2 } = {}, o = {}) {
  const color = o.color || LOOK.cian;
  caja(g, v, { x, y: y + al / 2, z, an, al, fo }, { color, ...o });
  const a = an / 2 + 0.12, f = fo / 2 + 0.12, h = an * 0.42;
  const V = [[x - a, y + al, z - f], [x + a, y + al, z - f], [x, y + al + h, z - f], [x - a, y + al, z + f], [x + a, y + al, z + f], [x, y + al + h, z + f]];
  poliedro(g, v, V, [[0, 2, 1], [3, 4, 5], [0, 3, 5, 2], [1, 2, 5, 4], [0, 1, 4, 3]], { color: o.colorTejado || LOOK.magenta, ...o });
  // puerta y ventana en la fachada (z - fo/2)
  const fz = z - fo / 2 - 0.01, q = (px, py) => proyecta(v, [px, py, fz]).slice(0, 2);
  const puerta = new Path2D(); [q(x - 0.25, y), q(x - 0.25, y + al * 0.62), q(x + 0.25, y + al * 0.62), q(x + 0.25, y)].forEach((p, i) => (i ? puerta.lineTo(...p) : puerta.moveTo(...p)));
  const ventana = new Path2D(); [q(x + 0.5, y + al * 0.45), q(x + 0.5, y + al * 0.78), q(x + 0.95, y + al * 0.78), q(x + 0.95, y + al * 0.45)].forEach((p, i) => (i ? ventana.lineTo(...p) : ventana.moveTo(...p))); ventana.closePath();
  neon(g, puerta, { color: LOOK.amarillo, grosor: (o.grosor ?? LOOK.linea) * 0.6, encendido: o.encendido ?? 1, alfa: o.alfa ?? 1 });
  neon(g, ventana, { color: LOOK.amarillo, grosor: (o.grosor ?? LOOK.linea) * 0.6, encendido: o.encendido ?? 1, alfa: o.alfa ?? 1 });
}
