// signos.js: lo que explica sin ser un objeto: flechas que se tumban en un plano, guías punteadas, un punto que viaja,
// cotas, cifras de bulto que se levantan del suelo y barras de cajas. Todo en el mismo trazo; lo que importa, con foco().
//
// Propio del look (no viene de la fuente).
import { X, PAL, HAIR, hair, polyPath, pluma, punteado, sinPunteado, zoomNow, foco, limita, lerp, TAU, SANS, MONO, numero } from './trazo.js';
import { iso, isoP, vadd, vsub, vsc, vcross, vnorm, vlen, vdot, VISTA, fondo } from './proyeccion.js';
import { extruir, caja } from './solidos.js';
import { caraDe, textoCara } from './caras.js';
import { muelle } from './movimiento.js';

/**
 * Una flecha tumbada en un plano: sale de o (punto del mundo) hacia dir, en el plano que tiene esa normal
 * (normal [0, 0, 1]: en el suelo; [0, 1, 0]: de pie mirando a +y). op: { ancho, grosor (0: plana), progreso (0..1:
 * crece), foco (true: con el acento) }.
 */
export function flecha(o, dir, normal, largo, op = {}) {
  if (op.foco) { const k = op.foco === true ? 1 : op.foco; return foco(() => flecha(o, dir, normal, largo, { ...op, foco: 0 }), k); }
  const L = largo * limita(op.progreso ?? 1);
  if (L < 2) return;
  const a = vnorm(dir), b = vnorm(vcross(normal, a)), an = op.ancho ?? 30, hw = an / 2, hs = an * 0.17, lc = Math.min(L * 0.6, an * 1.05);
  const P = [[0, -hs], [L - lc, -hs], [L - lc, -hw], [L, 0], [L - lc, hw], [L - lc, hs], [0, hs]];
  let n = vnorm(normal); if (vdot(n, VISTA) < 0) n = vsc(n, -1);
  extruir(P, o, a, b, n, op.grosor ?? 6, { pliegue: false });
}
/** Una flecha que gira: un arco alrededor de c en el plano (e1, e2) de radio r, de a0 a a1 grados. op: { ancho, foco } */
export function flechaGiro(c, r, a0, a1, op = {}) {
  if (op.foco) { const k = op.foco === true ? 1 : op.foco; return foco(() => flechaGiro(c, r, a0, a1, { ...op, foco: 0 }), k); }
  const e1 = op.e1 ?? [1, 0, 0], e2 = op.e2 ?? [0, 1, 0], an = op.ancho ?? 26, hw = an / 2, hs = an * 0.18;
  const A0 = (a0 * Math.PI) / 180, A1 = (a1 * Math.PI) / 180, sg = Math.sign(A1 - A0) || 1, ac = sg * Math.min(Math.abs(A1 - A0) * 0.5, (an * 1.1) / r);
  const pt = (a, rr) => [Math.cos(a) * rr, Math.sin(a) * rr], P = [];
  const n = 28;
  for (let i = 0; i <= n; i++) P.push(pt(lerp(A0, A1 - ac, i / n), r + hs));
  P.push(pt(A1 - ac, r + hw), pt(A1, r), pt(A1 - ac, r - hw));
  for (let i = n; i >= 0; i--) P.push(pt(lerp(A0, A1 - ac, i / n), r - hs));
  let nn = vnorm(vcross(e1, e2)); if (vdot(nn, VISTA) < 0) nn = vsc(nn, -1);
  extruir(P, c, e1, e2, nn, op.grosor ?? 5, { pliegue: false });
}
/** Una guía punteada por esos puntos del mundo. op: { progreso (0..1: se va dibujando), paso (px), color } */
export function guia(P3, op = {}) {
  const c = X(), Q = P3.map(isoP), k = limita(op.progreso ?? 1);
  if (k <= 0 || Q.length < 2) return;
  const parte = recorte(Q, k);
  polyPath(parte, false); hair(op.color ?? pluma().borde, op.w ?? HAIR * 1.3); punteado(op.paso ?? 13); c.stroke(); sinPunteado();
}
// el trozo de una línea quebrada de 0 a k de su largo
function recorte(Q, k) {
  const Ls = [0]; for (let i = 1; i < Q.length; i++) Ls.push(Ls[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]));
  const meta = Ls[Ls.length - 1] * k, out = [Q[0]];
  for (let i = 1; i < Q.length; i++) {
    if (Ls[i] <= meta) { out.push(Q[i]); continue; }
    const u = (meta - Ls[i - 1]) / ((Ls[i] - Ls[i - 1]) || 1); out.push([lerp(Q[i - 1][0], Q[i][0], u), lerp(Q[i - 1][1], Q[i][1], u)]); break;
  }
  return out;
}
/** El punto del mundo a una fracción k (0..1) del camino P3 (para mover algo por una ruta). */
export function recorrido(P3, k) {
  const Ls = [0]; for (let i = 1; i < P3.length; i++) Ls.push(Ls[i - 1] + vlen(vsub(P3[i], P3[i - 1])));
  const meta = Ls[Ls.length - 1] * limita(k);
  for (let i = 1; i < P3.length; i++) if (Ls[i] >= meta) { const u = (meta - Ls[i - 1]) / ((Ls[i] - Ls[i - 1]) || 1); return vadd(P3[i - 1], vsc(vsub(P3[i], P3[i - 1]), u)); }
  return P3[P3.length - 1];
}
/** El punto que viaja: un círculo lleno del acento con un aro blanco, siempre del mismo tamaño en pantalla. */
export function viajero(p3, op = {}) {
  const c = X(), [x, y] = isoP(p3), z = zoomNow(), r = (op.r ?? 11) / z;
  c.beginPath(); c.arc(x, y, r + 5 / z, 0, TAU); c.fillStyle = PAL.papel; c.fill();
  c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = op.color ?? PAL.acento; c.fill();
  if (op.halo) { c.beginPath(); c.arc(x, y, r + (8 + 14 * op.halo) / z, 0, TAU); hair(op.color ?? PAL.acento); c.globalAlpha = 1 - op.halo; c.stroke(); c.globalAlpha = 1; }
}
/** Una cota entre p y q (mundo), separada «aparte» (vector del mundo), con su texto en mono. op: { p (aparición 0..1) } */
export function cota(p, q, aparte, texto, op = {}) {
  const c = X(), k = limita(op.p ?? 1); if (k <= 0) return;
  const P = vadd(p, aparte), Q = vadd(q, aparte), M = vsc(vadd(P, Q), 0.5);
  hair(pluma().borde);
  polyPath([isoP(p), isoP(vadd(p, vsc(aparte, 1.15)))], false); c.stroke();
  polyPath([isoP(q), isoP(vadd(q, vsc(aparte, 1.15)))], false); c.stroke();
  const A = vadd(M, vsc(vsub(P, M), k)), B = vadd(M, vsc(vsub(Q, M), k));
  polyPath([isoP(A), isoP(B)], false); c.stroke();
  const d = vnorm(vsub(Q, P)), t = vnorm(vadd(d, vnorm(aparte)));
  for (const X0 of [A, B]) { polyPath([isoP(vadd(X0, vsc(t, -9))), isoP(vadd(X0, vsc(t, 9)))], false); c.stroke(); }
  if (texto && k > 0.6) {
    const [mx, my] = isoP(M), z = zoomNow(), tam = (op.tam ?? 40) / z;
    c.save(); c.font = `500 ${tam}px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    const w = c.measureText(texto).width; c.fillStyle = PAL.papel; c.fillRect(mx - w / 2 - 10 / z, my - tam * 0.62, w + 20 / z, tam * 1.24);
    c.globalAlpha = limita((k - 0.6) / 0.4); c.fillStyle = PAL.texto; c.fillText(texto, mx, my); c.restore();
  }
}
/**
 * Letras o cifras de bulto: el texto metido en un plano y levantado «alto» unidades (líneas finas, caras blancas).
 * o: punto del mundo donde empieza la línea de base. plano: 'suelo' (tumbado, se lee a lo largo de x), 'frente' (de pie,
 * mira a +y) o 'lado' (de pie, mira a +x). op: { alto, peso, letra, foco, sube (0..1: se levanta del plano) }
 */
export function bulto(str, o, tam, op = {}) {
  if (op.foco) { const k = op.foco === true ? 1 : op.foco; return foco(() => bulto(str, o, tam, { ...op, foco: 0 }), k); }
  const c = X(), plano = op.plano ?? 'suelo';
  const [a, b, n] = plano === 'frente' ? [[1, 0, 0], [0, 0, -1], [0, 1, 0]] : plano === 'lado' ? [[0, -1, 0], [0, 0, -1], [1, 0, 0]] : [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const alto = (op.alto ?? tam * 0.14) * limita(op.sube ?? 1), pen = pluma();
  const capa = (k, modo) => {
    const fp = caraDe(vadd(o, vsc(n, k)), a, b), p0 = isoP(fp(0, 0)), pu = isoP(fp(1, 0)), pv = isoP(fp(0, 1));
    c.save(); c.transform(pu[0] - p0[0], pu[1] - p0[1], pv[0] - p0[0], pv[1] - p0[1], p0[0], p0[1]);
    c.font = `${op.peso ?? 600} ${tam}px ${op.letra ?? SANS}`; c.textAlign = op.alinea ?? 'left'; c.textBaseline = 'alphabetic';
    if (modo === 'borde') { hair(pen.borde); c.strokeText(str, 0, 0); }
    else if (modo === 'tapa') { c.fillStyle = op.tapa ?? pen.cara; c.fillText(str, 0, 0); hair(pen.borde); c.strokeText(str, 0, 0); }
    else { c.fillStyle = pen.cara; c.fillText(str, 0, 0); }
    c.restore();
  };
  if (alto > 0.5) { capa(0, 'borde'); for (let k = 0.8; k < alto; k += 0.8) capa(k, 'relleno'); }
  capa(alto, 'tapa');
}
/**
 * Barras de cajas sobre el suelo, a lo largo de x: valores (números), op: { ancho, fondo, hueco, altoMax (la mayor),
 * t, t0 (crecen en onda desde t0), foco (índice de la barra con el acento), cifras (true: el valor encima, en mono),
 * formato (v => texto) }. Devuelve los puntos de arriba de cada barra.
 */
export function barras(x, y, z, valores, op = {}) {
  const an = op.ancho ?? 56, fo = op.fondo ?? 56, hu = op.hueco ?? 30, mx = Math.max(...valores) || 1, am = op.altoMax ?? 320, t = op.t ?? 0;
  const tops = [];
  valores.forEach((v, i) => {
    const s = op.t0 == null ? 1 : muelle(t, op.t0 + i * 0.12, { k: 120, amort: 0.62 }), h = Math.max(1, (v / mx) * am * s), bx = x + i * (an + hu);
    const dib = () => caja(bx, y, z, an, fo, h, { r: 4 });
    if (op.foco === i) foco(dib); else dib();
    tops.push([bx + an / 2, y + fo / 2, z + h]);
    if (op.cifras !== false && s > 0.3) {
      const [px, py] = isoP([bx + an / 2, y + fo / 2, z + h]), c = X(), zz = zoomNow();
      c.save(); c.font = `500 ${40 / zz}px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.globalAlpha = limita((s - 0.3) / 0.4);
      c.fillStyle = op.foco === i ? PAL.acento : PAL.texto; c.fillText((op.formato ?? ((q) => numero(q)))(v * Math.min(1, s)), px, py - 30 / zz); c.restore();
    }
  });
  return tops;
}
/**
 * La cota de un ángulo: un arco de radio r alrededor de c, en el plano (e1, e2), de a0 a a1 grados, con sus dos rayas
 * de los extremos y el texto (en mono, recto) en medio. Para «torcido», «inclinado», «gira 90°».
 * op: { p (aparición 0..1), tam, foco }
 */
export function cotaAngulo(c3, r, a0, a1, texto, op = {}) {
  if (op.foco) { const k = op.foco === true ? 1 : op.foco; return foco(() => cotaAngulo(c3, r, a0, a1, texto, { ...op, foco: 0 }), k); }
  const g = X(), k = limita(op.p ?? 1); if (k <= 0) return;
  const e1 = op.e1 ?? [1, 0, 0], e2 = op.e2 ?? [0, 0, 1], A0 = (a0 * Math.PI) / 180, A1 = (a1 * Math.PI) / 180, Am = lerp(A0, A1, k);
  const pt = (a, rr) => vadd(c3, vadd(vsc(e1, Math.cos(a) * rr), vsc(e2, Math.sin(a) * rr)));
  const P = []; for (let i = 0; i <= 32; i++) P.push(isoP(pt(lerp(A0, Am, i / 32), r)));
  polyPath(P, false); hair(pluma().borde); g.stroke();
  for (const a of [A0, Am]) { polyPath([isoP(pt(a, r - 12)), isoP(pt(a, r + 12))], false); g.stroke(); }
  if (texto && k > 0.6) {
    const [mx, my] = isoP(pt((A0 + A1) / 2, r + (op.aparte ?? 34))), z = zoomNow(), tam = (op.tam ?? 40) / z;
    g.save(); g.font = `500 ${tam}px ${MONO}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.globalAlpha = limita((k - 0.6) / 0.4);
    g.fillStyle = pluma().acento ? PAL.acento : PAL.texto; g.fillText(texto, mx, my); g.restore();
  }
}

// ------------------------------------------------------------------ líneas que se trazan (1.2.0)
/** Una línea continua que se va trazando por esos puntos del mundo, de 0 a k de su largo. op: { color, w, foco } */
export function trazaLinea(P3, k, op = {}) {
  const c = X(), Q = P3.map(isoP); k = limita(k);
  if (k <= 0 || Q.length < 2) return;
  polyPath(recorte(Q, k), false); hair(op.color ?? (op.foco ? PAL.acento : pluma().borde), op.w); c.stroke();
}
/**
 * Una caja que se dibuja como un plano técnico: primero sus aristas se trazan (k de 0 a 1, las nueve que se ven, una
 * detrás de otra) y luego se rellena (lo hace quien llama: if (k < 1) trazaCaja(...) else caja(...)).
 */
export function trazaCaja(x, y, z, w, d, h, k, op = {}) {
  k = limita(k); if (k <= 0) return;
  const A = [
    [[x, y + d, z], [x + w, y + d, z]], [[x + w, y + d, z], [x + w, y, z]],
    [[x, y + d, z], [x, y + d, z + h]], [[x + w, y + d, z], [x + w, y + d, z + h]], [[x + w, y, z], [x + w, y, z + h]],
    [[x, y + d, z + h], [x + w, y + d, z + h]], [[x + w, y + d, z + h], [x + w, y, z + h]],
    [[x + w, y, z + h], [x, y, z + h]], [[x, y, z + h], [x, y + d, z + h]],
  ];
  const c = X(), n = A.length;
  A.forEach(([p, q], i) => {
    const u = limita((k - (i * 0.6) / (n - 1)) / 0.4); if (u <= 0) return;
    polyPath([isoP(p), isoP(vadd(p, vsc(vsub(q, p), u)))], false); hair(op.color ?? (op.foco ? PAL.acento : pluma().borde)); c.stroke();
  });
}
/** El acento que recorre un camino: una línea del acento que se traza de 0 a k y el punto que viaja en su punta. */
export function recorreAcento(P3, k, op = {}) {
  k = limita(k); if (k <= 0) return;
  trazaLinea(P3, k, { color: PAL.acento, w: op.w ?? 7 });
  viajero(recorrido(P3, k), { r: op.r ?? 13, halo: op.halo });
}
