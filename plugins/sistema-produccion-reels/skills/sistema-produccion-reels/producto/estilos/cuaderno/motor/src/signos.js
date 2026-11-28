// Los signos del cuaderno: las marcas de grafito que dicen lo que se siente (¿?, ¡!, sudor, destellos), los sellos y
// las marcas de corregir (check, cruz), las líneas de movimiento y la vida pequeña del margen (estrellas, pájaros, el
// avión de papel, una hormiga). Lo único que «salta» en el look es una reacción: un ¡!, un sello, un bote.
//
//   pregunta(x, y, tam, o) · exclama(x, y, tam, o) · sudor(x, y, k) · destello(x, y, r, k) · corazon(x, y, s, o)
//   sello(str, x, y, s, rot, o)      el sello de goma rojo, gastado (o.p 0..1: cae con un golpe)
//   check(x, y, s, part) · cruz(x, y, s, part)
//   movimiento(x, y, ang, largo, o)  tres rayas de velocidad detrás de algo que se mueve hacia ang
//   estrella(x, y, r, o) · pajaro(x, y, s, aleteo) · avion(x, y, ang, s) · vuelo(ruta(t), t, o) · hormiga(x, y, s)
//   margen(t, o)                     la vida del margen de serie: tres estrellas que titilan y el avión que da vueltas
// Adaptado de inkStamp, checkMark, sparkle, sweat, doodleStar, doodleBird y paperPlane del kit «sketchbook» de
// cth9191/animate (MIT, mira LICENCIA-animate.txt).
import { S, TAU, clamp, tramo, EZ, RNG, caja } from "./base.js";
import { C, tinta, grafito, colorea } from "./trazo.js";
import { rotulo, medida } from "./texto.js";

export function pregunta(x, y, tam = 96, o = {}) { rotulo("?", x, y + 6 * Math.sin(S.B * 0.9), tam, { col: o.col ?? C.grafito, key: o.key ?? "pq" + x, jit: 1.5, revela: o.p ?? 1, peso: 0.1 }); }
export function exclama(x, y, tam = 110, o = {}) { const k = EZ.back(clamp(o.p ?? 1)); rotulo("!", x, y, tam * (0.6 + 0.4 * k), { col: o.col ?? C.tinta, key: o.key ?? "ex" + x, peso: 0.14, revela: clamp((o.p ?? 1) * 3) }); }
export function sudor(x, y, k, key = "sd") {   // una gota de lápiz que resbala y se va (k 0..1)
  if (k <= 0 || k >= 1) return;
  const yy = y + k * 40, g = S.g; g.save(); g.globalAlpha *= 1 - k;
  grafito([[x, yy - 16], [x + 8, yy], [x, yy + 7], [x - 8, yy], [x, yy - 16]], { key, w: 2.5, amp: 0.6, paso: 5 });
  g.restore();
}
export function destello(x, y, r, k, key = "ds", col = C.tinta) {   // cuatro rayitas que se abren y se cierran (k 0..1)
  if (k <= 0 || k >= 1) return; const rr = r * Math.sin(Math.PI * clamp(k));
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.3; tinta([[x + Math.cos(a) * rr * 0.25, y + Math.sin(a) * rr * 0.25], [x + Math.cos(a) * rr, y + Math.sin(a) * rr]], { w: 3.5, col, key: key + i, doble: false, amp: 0.5, paso: 6 }); }
}
export function corazon(x, y, s, o = {}) {
  const P = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, X = 16 * Math.sin(a) ** 3, Y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a); P.push([x + X * s / 34, y - Y * s / 34]); }
  colorea(P, o.color ?? C.rosa, { key: "cz" + x, a: clamp((o.p ?? 1) * 2) }); tinta(P, { w: 4.5, key: "czo" + x, part: o.p ?? 1 });
}
// el sello rojo: cae con un golpe (o.p 0..1) y queda gastado
export function sello(str, x, y, s = 1, rot = -0.12, o = {}) {
  const p = o.p ?? 1; if (p <= 0) return;
  const g = S.g, k = 1 + 0.6 * (1 - EZ.o3(clamp(p * 2.5))), key = o.key ?? "sl" + str;
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s * k, s * k); g.globalAlpha *= clamp(p * 4);
  const w = Math.max(300, medida(str, 92, { peso: 0.13 }) + 90);
  tinta(caja(-w / 2, -62, w, 124, 16), { w: 8, col: o.col ?? C.rojo, key: key + "1", doble: false });
  tinta(caja(-w / 2 + 14, -50, w - 28, 100, 12), { w: 3, col: o.col ?? C.rojo, key: key + "2", doble: false });
  rotulo(str, 0, 32, 92, { align: "center", col: o.col ?? C.rojo, peso: 0.13, key: key + "t", jit: 0.6 });
  g.fillStyle = C.papel; const R = RNG("sl", key);
  for (let i = 0; i < 260; i++) { g.globalAlpha = 0.55; g.fillRect(-w / 2 + R.f() * w, -62 + R.f() * 124, 2 + R.f() * 4, 2 + R.f() * 3); }
  g.restore();
}
export function check(x, y, s = 1, part = 1, key = "chk") {
  const g = S.g; g.save(); g.translate(x, y); g.scale(s, s);
  tinta([[-30, 2], [-8, 26], [38, -30]], { w: 12, col: C.verde, key, amp: 1.2, part, paso: 8 });
  g.restore();
}
export function cruz(x, y, s = 1, part = 1, key = "crz") {
  const g = S.g; g.save(); g.translate(x, y); g.scale(s, s);
  tinta([[-26, -26], [26, 26]], { w: 11, col: C.rojo, key: key + "a", part: clamp(part * 2), doble: false });
  tinta([[26, -26], [-26, 26]], { w: 11, col: C.rojo, key: key + "b", part: clamp(part * 2 - 1), doble: false });
  g.restore();
}
export function movimiento(x, y, ang, largo = 120, o = {}) {
  const ca = Math.cos(ang), sa = Math.sin(ang);
  for (let i = -1; i <= 1; i++) { const ox = x - ca * 30 - sa * i * 34, oy = y - sa * 30 + ca * i * 34, L = largo * (i ? 0.7 : 1); grafito([[ox, oy], [ox - ca * L, oy - sa * L]], { key: (o.key ?? "mv") + i, w: 3.2, a: 0.85, pasadas: 1, part: o.p ?? 1 }); }
}
export function estrella(x, y, r, o = {}) {
  const P = []; for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + i * TAU * 2 / 5; P.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
  return grafito(P, { key: o.key ?? "st" + Math.round(x + y), w: o.w ?? 2.8, a: o.a ?? 0.8, amp: 1.2, paso: 8, part: o.p ?? 1, col: o.col ?? C.grafito });
}
export function pajaro(x, y, s = 1, aleteo = 0, key = "pj") {
  const k = 0.35 + 0.65 * aleteo;
  tinta([[x - 26 * s, y - 14 * s * k], [x - 12 * s, y - 16 * s * k], [x, y]], { w: 3 * s, key: key + "l", amp: 0.5, doble: false, paso: 6 });
  tinta([[x, y], [x + 12 * s, y - 16 * s * k], [x + 26 * s, y - 14 * s * k]], { w: 3 * s, key: key + "r", amp: 0.5, doble: false, paso: 6 });
}
export function avion(x, y, ang, s = 1, key = "av") {
  const g = S.g; g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s);
  const arriba = [[48, 0], [-40, -30], [-26, 0]], abajo = [[48, 0], [-26, 0], [-40, 24]];
  colorea(arriba, C.hoja, { off: [0, 0], key: key + "t", amp: 0.8 }); colorea(abajo, "#e9dcc3", { off: [0, 0], key: key + "b", amp: 0.8 });
  tinta([...arriba, arriba[0]], { w: 3.5, key: key + "o1", amp: 0.8 }); tinta([...abajo, abajo[0]], { w: 3.5, key: key + "o2", amp: 0.8 });
  g.restore();
}
// un avión que sigue una ruta(u) (u en vueltas) con su estela de grafito discontinua
export function vuelo(ruta, u, o = {}) {
  const tr = []; for (let i = 0; i <= 24; i++) tr.push(ruta(u - 0.35 + 0.35 * i / 24));
  const g = S.g; g.save(); g.setLineDash([10, 12]); grafito(tr, { key: (o.key ?? "vl") + "e", w: 2.2, a: 0.6, pasadas: 1, amp: 1 }); g.restore();
  const [x, y] = ruta(u), [x2, y2] = ruta(u + 0.01);
  avion(x, y, Math.atan2(y2 - y, x2 - x), o.s ?? 1.2, o.key ?? "vl");
}
export function hormiga(x, y, s = 1, key = "hm") {
  const g = S.g;
  for (let i = 0; i < 3; i++) { g.fillStyle = C.tinta; g.beginPath(); g.ellipse(x + (i - 1) * 11 * s, y - 6 * s, (i === 1 ? 5 : 6.5) * s, 5 * s, 0, 0, TAU); g.fill(); }
  const k = S.B % 2 ? 1 : -1;
  for (let i = 0; i < 3; i++) tinta([[x + (i - 1) * 8 * s, y - 4 * s], [x + (i - 1) * 8 * s + k * (i % 2 ? 5 : -5) * s, y + 3 * s]], { w: 1.8 * s, key: key + i, amp: 0.3, doble: false, paso: 4 });
}
// la vida del margen de serie: o.estrellas [[x, y], ...], o.avion (false: sin él), o.zona [x, y, ancho, alto] del avión
export function margen(t, o = {}) {
  const est = o.estrellas ?? [[110, 560], [170, 760], [96, 930]];
  est.forEach(([x, y], i) => estrella(x, y, 24 + 7 * ((S.B + i) % 3 === 0), { key: "mst" + i, w: 3.2 }));
  if (o.avion !== false) { const [zx, zy, zw, zh] = o.zona ?? [830, 410, 120, 55]; vuelo((u) => [zx + zw * Math.sin(TAU * u), zy + zh * Math.sin(2 * TAU * u)], Math.floor(t * 12) / 12 / 3, { key: "mav" }); }
}
void tramo;
