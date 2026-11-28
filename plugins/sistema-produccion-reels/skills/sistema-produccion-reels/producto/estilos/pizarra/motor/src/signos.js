// Los signos de la pizarra: lo que un profesor hace con la tiza alrededor de lo escrito. Todos se escriben (p: 0..1),
// todos en blanco salvo que se diga otro color (y el color solo para lo que la voz marca).
//
//   flecha(pts, o)                 una flecha a mano que pasa por los puntos (curva); o.doble: punta en los dos lados
//   subraya(x0, x1, y, o)          subrayado (o.doble: dos rayas; o.onda: ondulado)
//   rodea(cx, cy, rx, ry, o)       un círculo a mano alrededor de algo
//   tacha(x0, y0, x1, y1, o)       o.modo: 'raya' (una raya), 'x' (dos), 'garabato' (tachón de ida y vuelta)
//   check(x, y, s, o) · cruz(x, y, s, o)     bien y mal
//   pregunta(x, y, s, o) · exclama(x, y, s, o)
//   chispa(x, y, r, o)             rayitas alrededor de algo (idea, brillo, golpe)
//   estrella(x, y, r, o) · corazon(x, y, s, o)
//   llave(x, y0, y1, o)            una llave vertical que agrupa (o.lado: 1 abre a la derecha, -1 a la izquierda)
//   movimiento(x, y, ang, largo, o)   tres rayas de velocidad detrás de algo que se mueve (ang: hacia dónde va)
//   ondas(x, y, r, ang, o)         tres arcos: sonido, señal, olor, calor que sale de algo
//   halo(x, y, rx, ry, o)          la luz de tiza tumbada (canto) detrás de la cosa principal, que se va sombreando
import { RNG, suave, recta, quebrada, lazo, arco, remuestrea } from "./base.js";
import { escribe, grosor } from "./tiza.js";
import { trazosDe } from "./letra.js";

const W0 = 9;
export function cabeza(a, b, s = 30) {   // las dos rayas de la punta de una flecha que va de a a b
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), k = 0.5;
  return [recta([b[0] - Math.cos(ang - k) * s, b[1] - Math.sin(ang - k) * s], b, 0.02, 4), recta(b, [b[0] - Math.cos(ang + k) * s, b[1] - Math.sin(ang + k) * s], 0.02, 4)];
}
export function flecha(pts, o = {}) {
  const P = pts.length > 2 ? suave(pts, 12) : remuestrea(recta(pts[0], pts[1], o.comba ?? 0.03, 12), 10), w = o.w ?? W0, s = o.punta ?? 26 + w * 1.5;
  const n = P.length, [h1, h2] = cabeza(P[Math.max(0, n - 4)], P[n - 1], s), lista = [{ P, col: o.col, w }, { P: h1, col: o.col, w }, { P: h2, col: o.col, w }];
  if (o.doble) { const [c1, c2] = cabeza(P[Math.min(n - 1, 3)], P[0], s); lista.push({ P: c1, col: o.col, w }, { P: c2, col: o.col, w }); }
  return escribe(lista, o.p ?? 1, { key: o.key ?? "fl" + pts[0] + pts[pts.length - 1] });
}
export function subraya(x0, x1, y, o = {}) {
  const w = o.w ?? W0, lista = [];
  if (o.onda) { const P = []; for (let x = x0; x <= x1; x += 6) P.push([x, y + Math.sin((x - x0) / 16) * 7]); lista.push({ P, col: o.col, w }); }
  else lista.push({ P: recta([x0 - 6, y + 3], [x1 + 8, y - 4], 0.01), col: o.col, w });
  if (o.doble) lista.push({ P: recta([x0 + 14, y + 19], [x1 - 22, y + 13], -0.01), col: o.col, w: w * 0.9 });
  return escribe(lista, o.p ?? 1, { key: o.key ?? "sub" + x0 + y });
}
export const rodea = (cx, cy, rx, ry = rx, o = {}) => escribe([{ P: lazo(cx, cy, rx, ry, 0.1, -2.6), col: o.col, w: o.w ?? W0 }], o.p ?? 1, { key: o.key ?? "rod" + cx + cy });
export function tacha(x0, y0, x1, y1, o = {}) {
  const w = o.w ?? W0 * 1.1, modo = o.modo || "raya", lista = [];
  if (modo === "raya") lista.push({ P: recta([x0, (y0 + y1) / 2 + 6], [x1, (y0 + y1) / 2 - 8], 0.02), col: o.col, w });
  else if (modo === "x") lista.push({ P: recta([x0, y0], [x1, y1], 0.02), col: o.col, w }, { P: recta([x1, y0], [x0, y1], -0.02), col: o.col, w });
  else { const R = RNG("tachon", x0, y0), P = []; const n = Math.max(4, Math.round((x1 - x0) / 40)); for (let i = 0; i <= n; i++) { P.push([x0 + (x1 - x0) * i / n, y0 + R.r(0, 0.3) * (y1 - y0)]); P.push([x0 + (x1 - x0) * (i + 0.5) / n, y1 - R.r(0, 0.3) * (y1 - y0)]); } lista.push({ P, col: o.col, w: w * 0.8 }); }
  return escribe(lista, o.p ?? 1, { key: o.key ?? "tch" + x0 + y0 });
}
export const check = (x, y, s = 1, o = {}) => escribe([{ P: quebrada([x - 34 * s, y - 4 * s], [x - 8 * s, y + 26 * s], [x + 44 * s, y - 40 * s]), col: o.col, w: o.w ?? W0 * Math.max(1, s * 0.9) }], o.p ?? 1, { key: o.key ?? "chk" + x + y });
export const cruz = (x, y, s = 1, o = {}) => escribe([{ P: recta([x - 30 * s, y - 30 * s], [x + 30 * s, y + 30 * s], 0.03), col: o.col, w: o.w ?? W0 * Math.max(1, s * 0.9) }, { P: recta([x + 30 * s, y - 30 * s], [x - 30 * s, y + 30 * s], -0.03), col: o.col, w: o.w ?? W0 * Math.max(1, s * 0.9) }], o.p ?? 1, { key: o.key ?? "crz" + x + y });
export const pregunta = (x, y, s = 120, o = {}) => escribe(trazosDe("?", x, y + s * 0.36, s, { align: "center", col: o.col, w: o.w ?? grosor(s, 0.085) }).lista, o.p ?? 1, { key: o.key ?? "preg" + x });
export const exclama = (x, y, s = 120, o = {}) => escribe(trazosDe("!", x, y + s * 0.36, s, { align: "center", col: o.col, w: o.w ?? grosor(s, 0.085) }).lista, o.p ?? 1, { key: o.key ?? "excl" + x });
export function chispa(x, y, r = 80, o = {}) {
  const n = o.n ?? 7, R = RNG("chispa", x, y), lista = [];
  for (let i = 0; i < n; i++) { const a = (o.a0 ?? -Math.PI) + (o.abre ?? Math.PI * 2) * (i + 0.5) / n + R.n(0.12), r0 = r * R.r(0.95, 1.05), r1 = r * R.r(1.35, 1.55); lista.push({ P: recta([x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * r1, y + Math.sin(a) * r1], 0, 3), col: o.col, w: o.w ?? 6 }); }
  return escribe(lista, o.p ?? 1, { key: o.key ?? "ch" + x + y });
}
export function estrella(x, y, r = 50, o = {}) {
  const P = []; for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + i * (Math.PI * 4 / 5); P.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
  return escribe([{ P: quebrada(...P), col: o.col, w: o.w ?? 6 }], o.p ?? 1, { key: o.key ?? "est" + x + y });
}
export function corazon(x, y, s = 100, o = {}) {
  const P = []; for (let i = 0; i <= 40; i++) { const t = Math.PI * 2 * i / 40 + Math.PI / 2; P.push([x + s * 0.5 * 16 * Math.sin(t) ** 3 / 16, y - s * 0.5 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16]); }
  const lista = [{ P, col: o.col, w: o.w ?? 7 }];
  if (o.relleno) lista.push({ relleno: P, col: o.relleno, sep: 13 });
  return escribe(lista, o.p ?? 1, { key: o.key ?? "cor" + x + y });
}
export function llave(x, y0, y1, o = {}) {
  const l = o.lado ?? 1, h = y1 - y0, m = (y0 + y1) / 2, a = 26 * l;
  const P = suave([[x + a, y0], [x + a * 0.15, y0 + h * 0.08], [x + a * 0.1, m - h * 0.12], [x - a * 0.6, m], [x + a * 0.1, m + h * 0.12], [x + a * 0.15, y1 - h * 0.08], [x + a, y1]], 8);
  return escribe([{ P, col: o.col, w: o.w ?? 6 }], o.p ?? 1, { key: o.key ?? "ll" + x + y0 });
}
export function movimiento(x, y, ang = 0, L = 160, o = {}) {
  const c = Math.cos(ang), s = Math.sin(ang), lista = [];
  [-1, 0, 1].forEach((k, i) => { const ox = -s * k * 30, oy = c * k * 30, l = L * (i === 1 ? 1 : 0.7); lista.push({ P: recta([x + ox - c * 20, y + oy - s * 20], [x + ox - c * (20 + l), y + oy - s * (20 + l)], 0, 4), col: o.col, w: o.w ?? 5, alfa: 0.85 }); });
  return escribe(lista, o.p ?? 1, { key: o.key ?? "mov" + x + y });
}
export function ondas(x, y, r = 40, ang = -Math.PI / 2, o = {}) {
  const lista = [1, 2, 3].map((k) => ({ P: arco(x, y, r * k, ang - 0.6, ang + 0.6), col: o.col, w: o.w ?? 6 }));
  return escribe(lista, o.p ?? 1, { key: o.key ?? "ond" + x + y });
}

// la luz de tiza tumbada detrás de la cosa principal: el profesor sombrea con el canto de la tiza una mancha clara
// (franjas anchas y muy flojas) para que lo de delante destaque. Se va sombreando a lo largo del plano (p de 0 a 1):
// es lo que sigue pasando cuando lo importante ya está escrito. (x, y) el centro; rx, ry los radios.
// o: { p, col ("blanca"), alfa (0,1), sep (30), ang (-0,5), key }
export function halo(x, y, rx, ry = rx, o = {}) {
  escribe([{ relleno: lazo(x, y, rx, ry, 0, 0), col: o.col || "blanca", modo: "canto", sep: o.sep ?? 30, alfa: o.alfa ?? 0.1, ang: o.ang ?? -0.5 }], o.p ?? 1, { key: o.key ?? "halo" + Math.round(x) });
}
