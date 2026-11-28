// anotaciones.js: lo que convierte un dibujo en un plano. Cotas que miden (y cuyos números pueden cambiar), globos
// numerados con su línea de referencia, llamadas con nota, ejes de simetría, líneas de corte, flechas de proceso y la
// escala gráfica. Todo en unidades de la hoja (se llama dentro de K.conCamara) y todo con u de 0 a 1 para dibujarse.
//
//   cota(g, a, b, o)              una cota entre dos puntos, con su número
//   globo(g, [x, y], [bx, by], n, o)   un globo numerado unido a un punto
//   llamada(g, [x, y], [lx, ly], texto, o)   una línea de referencia con su nota
//   cruzEje(g, x, y, r, o)        la cruz de centro de un círculo
//   eje(g, a, b, o)               un eje de simetría (línea de trazo y punto)
//   corte(g, a, b, letra, o)      la línea de corte A-A con sus flechas
//   flecha(g, forma, o)           una flecha que sigue una forma (proceso, fuerza, recorrido), con algo que viaja
//   escala(g, x, y, o)            la escala gráfica 0 · 1 · 2
//   cotaAngulo(g, [cx, cy], r, a0, a1, o)   la cota de un ángulo: arco con sus puntas y su valor (12°, α)
//   marcaNivel(g, x, y, o)        el ▽ del nivel de un líquido, con sus rayitas debajo
//   montaje(g, desde, hasta, o)   la flecha de montaje: a rayas, de donde está la pieza a donde encaja, con su diana
import { LOOK, limita, rgba } from './base.js';
import { P, traza, grosor, enRecorrido } from './trazo.js';
import { rotulo } from './letra.js';

const sub = (u, a, b) => limita((u - a) / (b - a));

/** La punta de flecha de cota: un triángulo fino y lleno, en (x, y) apuntando con el ángulo ang. */
export function punta(g, x, y, ang, o = {}) {
  const L = o.largo ?? 26, A = o.ancho ?? 7.5;
  g.save(); g.translate(x, y); g.rotate(ang);
  g.beginPath(); g.moveTo(0, 0); g.lineTo(-L, -A / 2); g.lineTo(-L * 0.82, 0); g.lineTo(-L, A / 2); g.closePath();
  g.fillStyle = o.color || LOOK.tinta; g.globalAlpha *= o.alfa ?? 1; g.fill();
  g.restore();
}

/** Una cota entre a y b ([x, y]), desplazada sep unidades hacia un lado (positivo: a la izquierda del sentido a→b).
 *  o: { texto (por defecto, la distancia redondeada), sep (60), tam (30), u (0 a 1: líneas de referencia, línea de
 *  cota, puntas y el número escrito), alfa, color, prefijo ('Ø', 'R'...), sufijo } */
export function cota(g, a, b, o = {}) {
  const u = o.u ?? 1;
  if (u <= 0) return;
  const sep = o.sep ?? 60, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, tx = dx / L, ty = dy / L, nx = ty, ny = -tx;
  const A = [a[0] + nx * sep, a[1] + ny * sep], B = [b[0] + nx * sep, b[1] + ny * sep], sg = Math.sign(sep) || 1;
  const c = { color: o.color, alfa: o.alfa, plumin: false };
  // las líneas de referencia: de cerca de la pieza a un poco más allá de la cota
  const ext = (p) => P.linea([p[0] + nx * 10 * sg, p[1] + ny * 10 * sg], [p[0] + nx * (sep + 14 * sg), p[1] + ny * (sep + 14 * sg)]);
  traza(g, ext(a), { ...c, peso: 'pelo', u: sub(u, 0, 0.3) });
  traza(g, ext(b), { ...c, peso: 'pelo', u: sub(u, 0.05, 0.35) });
  // la línea de cota, desde el centro hacia los dos lados
  const k = sub(u, 0.25, 0.65), M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  if (k > 0) {
    traza(g, P.linea(M, [M[0] + (A[0] - M[0]) * k, M[1] + (A[1] - M[1]) * k]), { ...c, peso: 'fina' });
    traza(g, P.linea(M, [M[0] + (B[0] - M[0]) * k, M[1] + (B[1] - M[1]) * k]), { ...c, peso: 'fina' });
  }
  const kp = sub(u, 0.6, 0.7);
  if (kp > 0) { punta(g, A[0], A[1], Math.atan2(-ty, -tx), { color: o.color, alfa: kp * (o.alfa ?? 1) }); punta(g, B[0], B[1], Math.atan2(ty, tx), { color: o.color, alfa: kp * (o.alfa ?? 1) }); }
  // el número, encima de la línea, girado con ella (nunca boca abajo)
  const txt = (o.prefijo || '') + (o.texto ?? String(Math.round(L))) + (o.sufijo || ''), tam = o.tam ?? 30;
  let ang = Math.atan2(ty, tx); if (ang > Math.PI / 2 + 0.01) ang -= Math.PI; if (ang < -Math.PI / 2 - 0.01) ang += Math.PI;
  g.save(); g.translate(M[0] + nx * sg * (tam * 0.95), M[1] + ny * sg * (tam * 0.95)); g.rotate(ang);
  rotulo(g, txt, 0, 0, { tam, alinea: 'center', color: o.color || LOOK.tinta, u: sub(u, 0.62, 1), alfa: o.alfa });
  g.restore();
}

/** Un globo numerado: un círculo con el número, unido con una línea fina a un punto de la pieza (con un puntito).
 *  o: { r (30), tam, u, color, alfa } */
export function globo(g, p, b, n, o = {}) {
  const u = o.u ?? 1;
  if (u <= 0) return;
  const r = o.r ?? 30, c = { color: o.color, alfa: o.alfa, plumin: false };
  const d = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, fin = [b[0] - ((b[0] - p[0]) / d) * r, b[1] - ((b[1] - p[1]) / d) * r];
  if (sub(u, 0, 0.1) > 0) { g.save(); g.globalAlpha *= sub(u, 0, 0.1) * (o.alfa ?? 1); g.fillStyle = o.color || LOOK.tinta; g.beginPath(); g.arc(p[0], p[1], 4.5, 0, Math.PI * 2); g.fill(); g.restore(); }
  traza(g, P.linea(p, fin), { ...c, peso: 'pelo', u: sub(u, 0.05, 0.45) });
  traza(g, P.circulo(b[0], b[1], r), { ...c, peso: 'fina', u: sub(u, 0.4, 0.75) });
  rotulo(g, String(n), b[0], b[1], { tam: o.tam ?? r * 0.95, alinea: 'center', color: o.color || LOOK.tinta, u: sub(u, 0.7, 1), alfa: o.alfa });
}

/** Una llamada: línea de referencia desde un punto, un tramo horizontal y la nota escrita detrás.
 *  o: { tam (34), u, color, alfa, lado ('auto' | 'izq' | 'der'), max (ancho de la nota) } */
export function llamada(g, p, l, texto, o = {}) {
  const u = o.u ?? 1;
  if (u <= 0) return;
  const lado = o.lado === 'izq' ? -1 : o.lado === 'der' ? 1 : l[0] >= p[0] ? 1 : -1, hombro = 34 * lado, tam = o.tam ?? 34;
  const c = { color: o.color, alfa: o.alfa, plumin: false };
  if (sub(u, 0, 0.1) > 0) { g.save(); g.globalAlpha *= sub(u, 0, 0.1) * (o.alfa ?? 1); g.fillStyle = o.color || LOOK.tinta; g.beginPath(); g.arc(p[0], p[1], 4.5, 0, Math.PI * 2); g.fill(); g.restore(); }
  traza(g, P.poligono([p, l, [l[0] + hombro, l[1]]], false), { ...c, peso: 'pelo', u: sub(u, 0.05, 0.4) });
  rotulo(g, texto, l[0] + hombro + 14 * lado, l[1], { tam, alinea: lado > 0 ? 'left' : 'right', color: o.color || LOOK.tinta, u: sub(u, 0.4, 1), alfa: o.alfa, max: o.max });
}

/** La cruz de centro de un círculo de radio r (sobresale un poco). o: { u, alfa } */
export function cruzEje(g, x, y, r, o = {}) {
  const e = r + 22, u = o.u ?? 1;
  traza(g, P.linea([x - e, y], [x + e, y]), { peso: 'pelo', tipo: 'eje', u, alfa: o.alfa ?? 0.85, color: o.color || LOOK.apagado, plumin: false });
  traza(g, P.linea([x, y - e], [x, y + e]), { peso: 'pelo', tipo: 'eje', u, alfa: o.alfa ?? 0.85, color: o.color || LOOK.apagado, plumin: false });
}
/** Un eje de simetría de a a b (trazo y punto, fino). o: { u, alfa } */
export function eje(g, a, b, o = {}) {
  traza(g, P.linea(a, b), { peso: 'pelo', tipo: 'eje', u: o.u ?? 1, alfa: o.alfa ?? 0.85, color: o.color || LOOK.apagado, plumin: o.plumin ?? false });
}

/** La línea de corte: trazo fantasma de a a b, gruesa en los extremos, con flechas que miran hacia donde se mira y la
 *  letra. o: { u, lado (1 o -1: hacia dónde miran las flechas), tam } */
export function corte(g, a, b, letra = 'A', o = {}) {
  const u = o.u ?? 1;
  if (u <= 0) return;
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, tx = dx / L, ty = dy / L, s = o.lado ?? 1, nx = -ty * s, ny = tx * s;
  traza(g, P.linea(a, b), { peso: 'fina', tipo: 'fantasma', u: sub(u, 0, 0.6), plumin: false });
  for (const [p, i] of [[a, 0], [b, 1]]) {
    const k = sub(u, 0.5 + i * 0.1, 0.75 + i * 0.1);
    if (k <= 0) continue;
    const dir = i ? -1 : 1;
    traza(g, P.linea(p, [p[0] + tx * 40 * dir, p[1] + ty * 40 * dir]), { peso: 'contorno', u: k, plumin: false });
    const q = [p[0] + nx * 56, p[1] + ny * 56];
    traza(g, P.linea(p, q), { peso: 'fina', u: k, plumin: false });
    punta(g, q[0], q[1], Math.atan2(ny, nx), { alfa: k });
    rotulo(g, letra, q[0] + nx * 34, q[1] + ny * 34, { tam: o.tam ?? 40, alinea: 'center', u: sub(u, 0.8, 1) });
  }
}

/** Una flecha que sigue una forma (P.linea, P.curva...): el proceso, la fuerza, el recorrido de algo.
 *  o: { u (lo dibujado; la punta aparece al final), peso ('detalle'), tipo, viaja (null | t: un punto que va del
 *  principio al final una y otra vez, cada periodo s), periodo (1.6), color, alfa, doble (punta en los dos lados) } */
export function flecha(g, f, o = {}) {
  const u = o.u ?? 1;
  if (u <= 0) return;
  traza(g, f, { peso: o.peso ?? 'detalle', tipo: o.tipo, u, color: o.color, alfa: o.alfa, plumin: o.plumin });
  if (u >= 0.98) {
    const e = enRecorrido(f, 0.9999), w = grosor(g, o.peso ?? 'detalle');
    punta(g, e.x, e.y, e.ang, { largo: 20 + w * 4, ancho: 9 + w * 2.2, color: o.color, alfa: o.alfa });
    if (o.doble) { const s = enRecorrido(f, 0.0002); punta(g, f.pts[0][0], f.pts[0][1], s.ang + Math.PI, { largo: 20 + w * 4, ancho: 9 + w * 2.2, color: o.color, alfa: o.alfa }); }
  }
  if (o.viaja != null && u >= 1) {
    const per = o.periodo ?? 1.6, k = ((o.viaja % per) + per) % per / per, e = enRecorrido(f, k);
    g.save(); g.globalAlpha *= Math.sin(Math.PI * k) * (o.alfa ?? 1);
    const l = g.createRadialGradient(e.x, e.y, 0, e.x, e.y, 26);
    l.addColorStop(0, rgba(o.color || LOOK.tinta, 1)); l.addColorStop(0.3, rgba(o.color || LOOK.tinta, 0.5)); l.addColorStop(1, rgba(o.color || LOOK.tinta, 0));
    g.fillStyle = l; g.beginPath(); g.arc(e.x, e.y, 26, 0, Math.PI * 2); g.fill();
    g.restore();
  }
}

/** La escala gráfica: una barra partida en tramos alternos (rayado y vacío) con sus números.
 *  o: { tramos (4), largo (320), unidad ('M'), paso (1: lo que vale cada tramo), u } */
export function escala(g, x, y, o = {}) {
  const n = o.tramos ?? 4, L = o.largo ?? 320, h = 14, u = o.u ?? 1, w = L / n;
  for (let i = 0; i < n; i++) {
    const k = sub(u, i / n * 0.7, i / n * 0.7 + 0.3);
    if (k <= 0) continue;
    const r = P.rect(x + i * w, y, w, h);
    traza(g, r, { peso: 'fina', u: k, plumin: false });
    if (i % 2 === 0 && k >= 1) { g.save(); g.globalAlpha *= 0.85; g.fillStyle = LOOK.tinta; g.fillRect(x + i * w, y, w, h); g.restore(); }
    rotulo(g, String((o.paso ?? 1) * i), x + i * w, y + h + 26, { tam: 26, alinea: 'center', u: k });
  }
  rotulo(g, `${(o.paso ?? 1) * n} ${o.unidad ?? 'M'}`, x + L, y + h + 26, { tam: 26, alinea: 'center', u: sub(u, 0.8, 1) });
}

/** La cota de un ángulo: un arco de radio r alrededor de c, de a0 a a1 (grados; 0 a la derecha, 90 abajo), con sus
 *  puntas y el valor en el medio, por fuera. o: { texto (por defecto, los grados: «12°»; vale «α»), tam (30), u,
 *  lineas (true: las dos líneas de referencia desde el centro), largo (r + 40: lo que miden esas líneas), alfa } */
export function cotaAngulo(g, c, r, a0, a1, o = {}) {
  const u = o.u ?? 1;
  if (u <= 0) return;
  const rad = (d) => (d * Math.PI) / 180, pt = (a, rr) => [c[0] + Math.cos(rad(a)) * rr, c[1] + Math.sin(rad(a)) * rr];
  const cc = { color: o.color, alfa: o.alfa, plumin: false }, L = o.largo ?? r + 40;
  if (o.lineas !== false) {
    traza(g, P.linea(c, pt(a0, L)), { ...cc, peso: 'pelo', u: sub(u, 0, 0.3) });
    traza(g, P.linea(c, pt(a1, L)), { ...cc, peso: 'pelo', u: sub(u, 0.05, 0.35) });
  }
  const k = sub(u, 0.25, 0.7), am = (a0 + a1) / 2;
  if (k > 0) {
    traza(g, P.arco(c[0], c[1], r, am, am + (a0 - am) * k), { ...cc, peso: 'fina' });
    traza(g, P.arco(c[0], c[1], r, am, am + (a1 - am) * k), { ...cc, peso: 'fina' });
  }
  const kp = sub(u, 0.65, 0.75), sg = Math.sign(a1 - a0) || 1;
  if (kp > 0 && Math.abs(a1 - a0) > 4) {
    const [xa, ya] = pt(a0, r), [xb, yb] = pt(a1, r), lp = Math.min(22, (Math.abs(rad(a1 - a0)) * r) / 3);
    punta(g, xa, ya, rad(a0) - (sg * Math.PI) / 2, { largo: lp, ancho: lp * 0.3, color: o.color, alfa: kp * (o.alfa ?? 1) });
    punta(g, xb, yb, rad(a1) + (sg * Math.PI) / 2, { largo: lp, ancho: lp * 0.3, color: o.color, alfa: kp * (o.alfa ?? 1) });
  }
  const tam = o.tam ?? 30, txt = o.texto ?? `${Math.round(Math.abs(a1 - a0))}°`, [tx, ty] = pt(am, r + tam * 1.1);
  rotulo(g, txt, tx, ty, { tam, alinea: 'center', color: o.color || LOOK.tinta, u: sub(u, 0.7, 1), alfa: o.alfa });
}

/** El nivel de un líquido: el triángulo ▽ con la punta en (x, y) y dos rayitas debajo. o: { tam (26), u, texto (al
 *  lado: «NIVEL», «H₁»...) } */
export function marcaNivel(g, x, y, o = {}) {
  const u = o.u ?? 1, s = o.tam ?? 26;
  if (u <= 0) return;
  const cc = { plumin: false, alfa: o.alfa };
  traza(g, P.poligono([[x - s * 0.6, y - s * 0.95], [x + s * 0.6, y - s * 0.95], [x, y]]), { ...cc, peso: 'fina', u: sub(u, 0, 0.6) });
  traza(g, P.linea([x - s * 0.55, y + s * 0.35], [x + s * 0.55, y + s * 0.35]), { ...cc, peso: 'pelo', u: sub(u, 0.5, 0.8) });
  traza(g, P.linea([x - s * 0.3, y + s * 0.65], [x + s * 0.3, y + s * 0.65]), { ...cc, peso: 'pelo', u: sub(u, 0.6, 0.9) });
  if (o.texto) rotulo(g, o.texto, x + s * 0.95, y - s * 0.5, { tam: s * 0.85, u: sub(u, 0.6, 1) });
}

/** La flecha de montaje: a rayas, de donde está la pieza (desde) a donde encaja (hasta), con una diana pequeña en el
 *  sitio de llegada. Se usa con K.llega (la pieza se acerca) y se apaga cuando la pieza ha llegado (o.alfa).
 *  o: { u, alfa, curva (0: recta; px: lo que se comba), diana (true) } */
export function montaje(g, a, b, o = {}) {
  const u = o.u ?? 1;
  if (u <= 0) return;
  const cv = o.curva ?? 0, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const f = cv ? P.curva([a, [m[0] - ((b[1] - a[1]) / d) * cv, m[1] + ((b[0] - a[0]) / d) * cv], b]) : P.linea(a, b);
  flecha(g, f, { peso: 'detalle', tipo: 'oculta', u, alfa: o.alfa, plumin: false });
  if (o.diana !== false) {
    const k = sub(u, 0.5, 1);
    traza(g, P.circulo(b[0], b[1], 13), { peso: 'pelo', u: k, alfa: o.alfa, plumin: false });
    traza(g, P.linea([b[0] - 22, b[1]], [b[0] + 22, b[1]]), { peso: 'pelo', u: k, alfa: o.alfa, plumin: false });
    traza(g, P.linea([b[0], b[1] - 22], [b[0], b[1] + 22]), { peso: 'pelo', u: k, alfa: o.alfa, plumin: false });
  }
}
