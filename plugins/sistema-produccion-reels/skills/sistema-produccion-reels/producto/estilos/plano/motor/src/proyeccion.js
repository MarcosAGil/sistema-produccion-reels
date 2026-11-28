// proyeccion.js: cómo un plano enseña volumen sin dejar de ser línea. Perspectiva isométrica (caja, cilindro), la
// extrusión oblicua que convierte una planta en objeto (el factor k va de 0, plano, a 1, con fondo) y el tiempo de
// un despiece. Nunca sombreado 3D: solo líneas, relleno de papel que tapa lo de detrás y, como mucho, un velo blanco en
// la cara de arriba.
//
//   vista(ox, oy, s)                 una vista isométrica: origen en la pantalla de la hoja y escala
//   iso(v, x, y, z)                  el punto 3D (x hacia la derecha y al fondo, y hacia la izquierda y al fondo, z arriba)
//   caja(g, v, [x, y, z], [w, d, h], o)      un prisma con aristas ocultas, cara de luz y rayado opcional
//   cilindro(g, v, [x, y, z], r, h, o)       un cilindro de eje vertical
//   extruye(g, forma, prof, k, o)    la forma (de frente) con su fondo en oblicuo: de plano a objeto
//   separa(t, t0, i, o)              cuánto se ha separado la pieza i en un despiece (y cuándo vuelve)
//   llega(t, t0, i, o)               el despiece al revés: la pieza i llega de lejos y encaja (de 1, lejos, a 0)
//   enCara(g, v, [x, y, z], cara, fn)   dibuja fn sobre una cara isométrica ('arriba', 'izq', 'der'): un rótulo, una
//                                    tecla, una ventana pintados en la cara de una caja
//   rotuloIso(g, v, [x, y, z], texto, cara, o)   un rótulo escrito sobre una cara
//   C30, S30                         cos 30° y sen 30°, por si hace falta proyectar a mano
import { limita, curva } from './base.js';
import { P, traza, forma, rayado } from './trazo.js';
import { eje } from './anotaciones.js';
import { rotulo } from './letra.js';

const sub = (u, a, b) => limita((u - a) / (b - a));
export const C30 = Math.cos(Math.PI / 6), S30 = 0.5;

export const vista = (ox = 540, oy = 1000, s = 1) => ({ ox, oy, s });
export const iso = (v, x, y, z = 0) => [v.ox + (x - y) * C30 * v.s, v.oy + (x + y) * S30 * v.s - z * v.s];

/** Un prisma recto en isométrica. Orden de delineante con u: contorno, aristas de dentro, ocultas, rayado.
 *  o: { u, ocultas (true: las aristas de detrás en trazo de rayitas), luz (true: velo blanco en la cara de arriba),
 *  rayado (null | 'arriba' | 'izq' | 'der': la cara rayada, como un corte), peso, alfa } */
export function caja(g, v, [x, y, z], [w, d, h], o = {}) {
  const u = o.u ?? 1;
  const p = (a, b, c) => iso(v, x + a * w, y + b * d, z + c * h);
  const arriba = P.poligono([p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1)]);
  const der = P.poligono([p(1, 0, 1), p(1, 0, 0), p(1, 1, 0), p(1, 1, 1)]);   // la cara x = w (se ve a la derecha)
  const izq = P.poligono([p(0, 1, 1), p(1, 1, 1), p(1, 1, 0), p(0, 1, 0)]);   // la cara y = d (se ve a la izquierda)
  const silueta = P.poligono([p(0, 0, 1), p(1, 0, 1), p(1, 0, 0), p(1, 1, 0), p(0, 1, 0), p(0, 1, 1)]);
  if (u <= 0) return { arriba, izq, der, silueta, p };   // sin dibujar aún, pero con sus puntos (para cotas y notas)
  const lleno = sub(u, 0.25, 0.6), c = { alfa: o.alfa, plumin: o.plumin };
  // primero el papel de las caras (tapa lo de detrás); las aristas ocultas van después, a rayitas, como en un plano
  forma(g, izq, { trazo: null, lleno }); forma(g, der, { trazo: null, lleno });
  forma(g, arriba, { trazo: null, lleno, relleno: o.luz === false ? 'papel' : 'tinte' });
  if (o.rayado) rayado(g, { arriba, izq, der }[o.rayado], { u: sub(u, 0.75, 1) });
  traza(g, silueta, { ...c, peso: o.peso ?? 'contorno', u: sub(u, 0, 0.55) });
  const k = sub(u, 0.45, 0.8);
  for (const [a, b] of [[p(1, 1, 1), p(0, 1, 1)], [p(1, 1, 1), p(1, 0, 1)], [p(1, 1, 1), p(1, 1, 0)]]) traza(g, P.linea(a, b), { ...c, peso: 'detalle', u: k });
  if (o.ocultas !== false) {
    const ko = sub(u, 0.65, 0.95);
    for (const [a, b] of [[p(0, 0, 0), p(1, 0, 0)], [p(0, 0, 0), p(0, 1, 0)], [p(0, 0, 0), p(0, 0, 1)]]) traza(g, P.linea(a, b), { peso: 'pelo', tipo: 'oculta', u: ko, alfa: 0.7, plumin: false });
  }
  return { arriba, izq, der, silueta, p };
}

/** Un cilindro de eje vertical en isométrica, con su eje de trazo y punto.
 *  o: { u, ocultas (true), luz (true), eje (true), peso } */
export function cilindro(g, v, [x, y, z], r, h, o = {}) {
  const u = o.u ?? 1;
  const [cx, cy] = iso(v, x, y, z), rx = r * v.s * Math.SQRT2 * C30, ry = r * v.s * Math.SQRT2 * S30, H = h * v.s;
  if (u <= 0) return { cx, cy, rx, ry, H };
  const lleno = sub(u, 0.25, 0.6), c = { alfa: o.alfa, plumin: o.plumin };
  // el cuerpo: medio óvalo de abajo + lados + medio óvalo de arriba
  const abajoDelante = P.arco(cx, cy, rx, 0, 180, ry), abajoDetras = P.arco(cx, cy, rx, 180, 360, ry);
  const cuerpo = P.poligono([...abajoDelante.pts, [cx - rx, cy - H], ...P.arco(cx, cy - H, rx, 180, 360, ry).pts, [cx + rx, cy]]);
  forma(g, cuerpo, { trazo: null, lleno });
  const tapa = P.elipse(cx, cy - H, rx, ry);
  forma(g, tapa, { trazo: null, lleno, relleno: o.luz === false ? 'papel' : 'tinte' });
  if (o.ocultas !== false) traza(g, abajoDetras, { peso: 'pelo', tipo: 'oculta', u: sub(u, 0.6, 0.9), alfa: 0.7, plumin: false });
  traza(g, P.linea([cx - rx, cy - H], [cx - rx, cy]), { ...c, peso: o.peso ?? 'contorno', u: sub(u, 0, 0.3) });
  traza(g, abajoDelante, { ...c, peso: o.peso ?? 'contorno', u: sub(u, 0.15, 0.45) });
  traza(g, P.linea([cx + rx, cy], [cx + rx, cy - H]), { ...c, peso: o.peso ?? 'contorno', u: sub(u, 0.3, 0.55) });
  traza(g, tapa, { ...c, peso: o.peso ?? 'contorno', u: sub(u, 0.4, 0.75) });
  if (o.eje !== false) eje(g, [cx, cy + ry + 30], [cx, cy - H - ry - 30], { u: sub(u, 0.7, 1) });
  return { cx, cy, rx, ry, H };
}

/** Extrusión oblicua: la forma (vista de frente) gana fondo hacia arriba a la derecha. k = 0 es la planta plana; k = 1
 *  el objeto con todo su fondo (prof unidades). Animar k de 0 a 1 es «el plano se convierte en objeto».
 *  o: { u, angulo (-40°: hacia dónde va el fondo), relleno ('papel' | 'tinte'), peso, rayado (true: la cara de frente
 *  rayada, como un corte) } */
export function extruye(g, f, prof, k, o = {}) {
  const u = o.u ?? 1;
  if (u <= 0) return;
  const a = ((o.angulo ?? -40) * Math.PI) / 180, dx = Math.cos(a) * prof * k, dy = Math.sin(a) * prof * k;
  const pts = f.pts, n = pts.length, cerr = f.cerrado !== false;
  const atras = { ...f, pts: pts.map(([x, y]) => [x + dx, y + dy]) };
  const lleno = sub(u, 0.3, 0.6);
  if (k > 0.01) {
    // el papel de los lados (tapa lo que hay detrás del volumen)
    for (let i = 0; i < (cerr ? n : n - 1); i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      forma(g, P.poligono([p, q, [q[0] + dx, q[1] + dy], [p[0] + dx, p[1] + dy]]), { trazo: null, lleno });
    }
    forma(g, atras, { relleno: 'papel', peso: 'detalle', u: sub(u, 0.2, 0.6), lleno, alfa: limita(k * 4) });
    // las aristas que unen frente y fondo: las de la silueta y las esquinas vivas
    const L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, proy = pts.map(([x, y]) => x * nx + y * ny);
    const esquinas = new Set([proy.indexOf(Math.min(...proy)), proy.indexOf(Math.max(...proy))]);
    if (n <= 24) for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n];
      const a1 = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), a2 = Math.atan2(p2[1] - p1[1], p2[0] - p1[0]);
      let d = Math.abs(a2 - a1); if (d > Math.PI) d = 2 * Math.PI - d;
      if (d > 0.5) esquinas.add(i);
    }
    for (const i of esquinas) traza(g, P.linea(pts[i], [pts[i][0] + dx, pts[i][1] + dy]), { peso: 'detalle', u: sub(u, 0.4, 0.7), alfa: limita(k * 4), plumin: false });
  }
  forma(g, f, { relleno: o.relleno ?? 'tinte', peso: o.peso ?? 'contorno', u: sub(u, 0, 0.5), lleno });
  if (o.rayado) rayado(g, f, { u: sub(u, 0.7, 1) });
  return { dx, dy };
}

/** Cuánto se ha separado la pieza i de un despiece: las piezas salen una detrás de otra desde t0 (cada paso s) y, si
 *  se da vuelta, vuelven una a una desde vuelta. Devuelve de 0 (en su sitio) a 1 (separada): multiplícalo por la
 *  distancia en la dirección que quieras (de lado mejor que hacia arriba: arriba están los subtítulos).
 *  o: { paso (0.12), dur (0.45), vuelta (null | segundo) } */
export function separa(t, t0, i, o = {}) {
  const paso = o.paso ?? 0.12, dur = o.dur ?? 0.45;
  let k = curva.sale(limita((t - t0 - i * paso) / dur));
  if (o.vuelta != null) k *= 1 - curva.rebote(limita((t - o.vuelta - i * paso) / dur), 1.2);
  return k;
}

/** El despiece al revés (montar): la pieza i llega desde lejos y encaja. Devuelve de 1 (lejos, antes de t0) a 0 (en su
 *  sitio), con un pequeño asiento al llegar. Multiplícalo por la distancia desde donde viene (de lado mejor que desde
 *  arriba). Con K.montaje dibuja la flecha de montaje mientras viaja. o: { paso (0.18 entre pieza y pieza), dur (0.5) } */
export function llega(t, t0, i = 0, o = {}) {
  const paso = o.paso ?? 0.18, dur = o.dur ?? 0.5, x = limita((t - t0 - i * paso) / dur);
  return 1 - curva.rebote(x, 1.1);
}

/** Los ejes de una cara isométrica en la pantalla: u hacia donde se lee, w hacia abajo de la cara. */
const CARAS = {
  arriba: [[C30, S30], [-C30, S30]],   // el suelo o la tapa: u = +x, w = +y
  izq: [[C30, S30], [0, 1]],           // la cara y = fondo (la de la izquierda en caja()): u = +x, w = abajo
  der: [[C30, -S30], [0, 1]],          // la cara x = ancho (la de la derecha en caja()): u = -y, w = abajo
};
/** Dibuja fn(g) en el plano de una cara isométrica, con el origen en el punto 3D [x, y, z]: dentro de fn, una unidad
 *  es una unidad del mundo isométrico, x hacia donde se lee y y hacia abajo de la cara. Para rotular una tapa, poner un
 *  botón en un costado o una ventana en una fachada sin hacer la proyección a mano. cara: 'arriba' | 'izq' | 'der'. */
export function enCara(g, v, p, cara, fn) {
  const [a, b] = CARAS[cara] || CARAS.izq, [ox, oy] = iso(v, p[0], p[1], p[2]);
  g.save(); g.translate(ox, oy); g.transform(a[0] * v.s, a[1] * v.s, b[0] * v.s, b[1] * v.s, 0, 0);
  try { fn(g); } finally { g.restore(); }
}
/** Un rótulo escrito sobre una cara isométrica, centrado en el punto 3D p. o: lo de rotulo (tam en unidades del mundo). */
export function rotuloIso(g, v, p, texto, cara, o = {}) {
  enCara(g, v, p, cara, (g) => rotulo(g, texto, 0, 0, { alinea: 'center', ...o }));
}
