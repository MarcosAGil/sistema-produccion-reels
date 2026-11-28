// senales.js: lo que se dibuja ENCIMA de las cosas para explicar: flechas de tinta, el plan en lápiz rojo a trazos,
// círculos a mano, tachones, marcas de visto, chispazos, pasos de un proceso, barras de una gráfica y la lupa.
// Todo se dibuja escribiéndose (frac de 0 a 1): una flecha nunca aparece entera, se traza.
import { C, S, TAU, EZ, azar, clamp, lerp, tramo, trazo, forma, solido, elipse, rrect, caja, curva, trozo, puntoEn, material, claro, oscuro, alfa, salta, traza, tiembla } from "./tinta.js";
import { letras, cifra } from "./texto.js";

// una flecha de tinta que se dibuja a lo largo de unos puntos de control (curva suave). o: frac, color, w, key, doble
export function flecha(ctrl, o = {}) {
  const P = ctrl.length > 2 ? curva(ctrl, 50) : ctrl, frac = o.frac ?? 1, w = o.w ?? 7;
  if (frac <= 0) return;
  const Q = trazo(P, { w, color: o.color, frac, key: o.key || "fl", amt: 2, doble: o.doble });
  const n = Q.length; if (n < 2) return;
  const a = Q[n - 1], b = Q[Math.max(0, n - 4)], ang = Math.atan2(a[1] - b[1], a[0] - b[0]), L = o.punta ?? w * 5.5;
  if (frac > 0.15) for (const s of [-1, 1]) trazo([[a[0] - Math.cos(ang + s * 0.5) * L, a[1] - Math.sin(ang + s * 0.5) * L], a], { w, color: o.color, key: (o.key || "fl") + "p" + s, amt: 1 });
}
// flecha recta (con una pizca de curva para que no parezca de regla). curva: cuánto se arquea (px, con signo)
export function flechaRecta(x0, y0, x1, y1, o = {}) {
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, L = Math.hypot(x1 - x0, y1 - y0) || 1, c = o.curva ?? L * 0.08;
  flecha([[x0, y0], [mx - (y1 - y0) / L * c, my + (x1 - x0) / L * c], [x1, y1]], o);
}
// una flecha gorda, rellena de color con trama (para un dato que sube o baja, una dirección importante)
export function flechaGorda(x, y, largoF, ang = 0, o = {}) {
  const w = o.ancho ?? largoF * 0.32, col = o.color || C.terracota, k = o.frac ?? 1; if (k <= 0) return;
  const L = largoF * k, P = [[0, -w * 0.3], [L - w * 0.7, -w * 0.3], [L - w * 0.7, -w * 0.62], [L, 0], [L - w * 0.7, w * 0.62], [L - w * 0.7, w * 0.3], [0, w * 0.3]];
  const c = Math.cos(ang), s = Math.sin(ang);
  solido(P.map(([px, py]) => [x + px * c - py * s, y + px * s + py * c]), col, { key: o.key || "fg", hondo: 0.3, w: 4.5 });
}
// el plan: lápiz rojo a trazos (lo que se va a hacer, antes de hacerlo)
export function plan(P, o = {}) {
  if ((o.frac ?? 1) <= 0) return;
  const g = S.g; g.save(); g.setLineDash(o.trazos ?? [18, 12]);
  trazo(P, { cerrado: o.cerrado, color: o.color ?? C.lapizRojo, w: o.w ?? 4.5, amt: 2.2, key: o.key ?? "plan", frac: o.frac });
  g.restore();
}
// rodear algo a mano: una vuelta y un poco más, que se cierra pasándose (lo importante, lo que se señala)
export function rodea(x, y, rx, ry, o = {}) {
  const P = elipse(x, y, rx, ry, o.rot ?? -0.08, 60, -2.2, -2.2 + TAU * 1.12);
  trazo(P, { w: o.w ?? 6, color: o.color ?? C.rojo, frac: o.frac ?? 1, key: o.key || "rod", amt: 3 });
}
// tachar (de una esquina a otra, con un poco de prisa)
export function tacha(x0, y0, x1, y1, o = {}) {
  trazo([[x0, y0], [lerp(x0, x1, 0.5), lerp(y0, y1, 0.5) - 6], [x1, y1]], { w: o.w ?? 8, color: o.color ?? C.rojo, frac: o.frac ?? 1, key: o.key || "tach", amt: 2 });
  if (o.doble !== false) trazo([[x0, y1], [x1, y0]], { w: o.w ?? 8, color: o.color ?? C.rojo, frac: clamp(((o.frac ?? 1) - 0.5) * 2), key: (o.key || "tach") + "2", amt: 2 });
}
// la marca de visto (✓) en verde, o la equis en rojo (bien: false)
export function marca(x, y, s = 60, o = {}) {
  const bien = o.bien !== false, k = o.frac ?? 1;
  if (bien) trazo([[x - s * 0.5, y], [x - s * 0.12, y + s * 0.4], [x + s * 0.6, y - s * 0.55]], { w: s * 0.16, color: o.color ?? C.verde, frac: k, key: o.key || "ok", amt: 1.5 });
  else tacha(x - s * 0.45, y - s * 0.45, x + s * 0.45, y + s * 0.45, { w: s * 0.15, frac: k, key: o.key || "no" });
}
// el chispazo: rayitas que salen de un punto (algo que pasa, un golpe, un acierto). k: de 0 a 1 (se abre y se va)
export function chispa(x, y, r0, r1, o = {}) {
  const k = o.k ?? 1; if (k <= 0 || k >= 1.01) return;
  const R = azar("chi", o.key ?? "c"), n = o.n ?? 12, g = S.g, e = EZ.sale(k);
  g.save(); g.strokeStyle = o.color || C.tinta; g.lineWidth = o.w ?? 5; g.lineCap = "round"; g.globalAlpha = 1 - clamp((k - 0.7) / 0.3); g.beginPath();
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU + R.n(0.15), a1 = lerp(r0, r1, e * 0.6) * R.r(0.9, 1.1), b1 = lerp(r0, r1, e) * R.r(0.8, 1.15);
    g.moveTo(x + Math.cos(a) * a1, y + Math.sin(a) * a1); g.lineTo(x + Math.cos(a) * b1, y + Math.sin(a) * b1);
  }
  g.stroke(); g.restore();
}
// rayas de movimiento detrás de algo que va deprisa (dir: ángulo hacia donde va)
export function velocidad(x, y, largoV, alto, dir = 0, o = {}) {
  const R = azar("vel", o.key ?? "v"), n = o.n ?? 5;
  for (let i = 0; i < n; i++) {
    const off = lerp(-alto / 2, alto / 2, n > 1 ? i / (n - 1) : 0.5), l = largoV * R.r(0.5, 1), c = Math.cos(dir), s = Math.sin(dir);
    const ax = x - c * 30 - s * off, ay = y - s * 30 + c * off;
    trazo([[ax, ay], [ax - c * l, ay - s * l]], { w: o.w ?? 4, key: (o.key ?? "v") + i, alfa: 0.7, frac: o.frac ?? 1 });
  }
}

// los pasos de un proceso: círculos numerados unidos por flechas que se van encendiendo.
// pasos: [{ x, y, texto, color }]; t: el segundo; t0: cuándo sale el primero; d: lo que tarda cada uno
export function pasos(lista, t, t0, d = 0.6, o = {}) {
  const r = o.r ?? 62;
  lista.forEach((p, i) => {
    const ti = t0 + i * d, s = salta(t, ti);
    if (i > 0) {
      const q = lista[i - 1], L = Math.hypot(p.x - q.x, p.y - q.y) || 1, ux = (p.x - q.x) / L, uy = (p.y - q.y) / L;
      flechaRecta(q.x + ux * (r + 14), q.y + uy * (r + 14), p.x - ux * (r + 18), p.y - uy * (r + 18), { frac: tramo(t, ti - d * 0.6, ti), w: 6, key: "pf" + i, curva: o.curva ?? 18 });
    }
    if (s <= 0) return;
    const g = S.g; g.save(); g.translate(p.x, p.y); g.scale(s, s);
    solido(elipse(0, 0, r, r, 0, 36), p.color || [C.amarillo, C.cielo, C.verdeC, C.rosa, C.naranjaC][i % 5], { key: "pc" + i, hondo: 0.2, w: 5 });
    letras(String(i + 1), 0, r * 0.36, r * 1.05, { alinea: "centro", key: "pn" + i });
    g.restore();
    if (p.texto) letras(p.texto, p.x + (p.lado === "izq" ? -r - 24 : r + 24), p.y + 18, o.size ?? 50, { alinea: p.lado === "izq" ? "der" : "izq", frac: tramo(t, ti + 0.1, ti + 0.5), key: "pt" + i });
  });
}
// barras de una gráfica, rellenas de lápiz y trama, que crecen. valores: números; o: x, y (base), w, h (alto máx),
// colores, max, k (de 0 a 1: lo que han crecido), etiquetas (debajo), cifras (true: el valor encima)
export function barras(valores, o = {}) {
  const n = valores.length, x = o.x ?? 160, y = o.y ?? 1350, w = o.w ?? 760, h = o.h ?? 600, max = o.max ?? Math.max(...valores);
  const hueco = w / n, bw = hueco * 0.62, cols = o.colores || [C.cielo, C.amarillo, C.verde, C.rosa, C.naranja];
  trazo([[x - 20, y], [x + w + 10, y]], { w: 5, key: "bej" });
  valores.forEach((v, i) => {
    const k = Array.isArray(o.k) ? o.k[i] : (o.k ?? 1), bh = Math.max(0, h * v / max * EZ.sale(k)), bx = x + i * hueco + (hueco - bw) / 2;
    if (bh > 4) solido(caja(bx, y - bh, bw, bh), cols[i % cols.length], { key: "ba" + i, hondo: 0.35, w: 4.5, amt: 1.2 });
    if (o.etiquetas) letras(o.etiquetas[i], bx + bw / 2, y + 62, o.size ?? 44, { alinea: "centro", key: "bl" + i });
    if (o.cifras && k > 0.3) letras(String(o.cifras === true ? v : o.cifras[i]), bx + bw / 2, y - bh - 24, o.size ?? 52, { alinea: "centro", key: "bc" + i, frac: clamp((k - 0.3) / 0.5) });
  });
}
// la lupa: un círculo que enseña lo de dentro más grande. dentro(): dibuja la escena normal (la misma función del
// plano); (cx, cy) es lo que se mira, (x, y) dónde va la lupa, r su radio, zoom cuánto aumenta
export function lupa(x, y, r, cx, cy, zoom, dentro, o = {}) {
  const g = S.g;
  // el mango
  const a = o.ang ?? 0.8;
  solido([[x + Math.cos(a) * r * 0.95 - Math.sin(a) * 22, y + Math.sin(a) * r * 0.95 + Math.cos(a) * 22], [x + Math.cos(a) * r * 2.1 - Math.sin(a) * 30, y + Math.sin(a) * r * 2.1 + Math.cos(a) * 30], [x + Math.cos(a) * r * 2.1 + Math.sin(a) * 30, y + Math.sin(a) * r * 2.1 - Math.cos(a) * 30], [x + Math.cos(a) * r * 0.95 + Math.sin(a) * 22, y + Math.sin(a) * r * 0.95 - Math.cos(a) * 22]], C.maderaO, { key: "lum", w: 5 });
  g.save();
  const Q = tiembla(elipse(x, y, r, r, 0, 60), true, 1.4, "luv"); traza(Q, true); g.clip();
  g.translate(x, y); g.scale(zoom, zoom); g.translate(-cx, -cy);
  dentro();
  g.restore();
  g.save(); traza(Q, true); g.clip();
  forma(elipse(x - r * 0.35, y - r * 0.4, r * 0.35, r * 0.18, -0.6, 24), { relleno: "rgba(255,255,255,0.35)", linea: false, key: "lubr" });
  g.restore();
  trazo(elipse(x, y, r, r, 0, 60), { cerrado: true, w: 14, color: C.tinta, key: "lur" });
  trazo(elipse(x, y, r - 9, r - 9, 0, 60), { cerrado: true, w: 4, color: C.gris, key: "lur2" });
}
// una regla con sus marcas, para medir algo (largo, altura, tiempo). frac: lo dibujado
export function regla(x0, y0, x1, y1, o = {}) {
  const L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy, ny = ux, frac = clamp(o.frac ?? 1), paso = o.paso ?? 18, tk = o.marca ?? 9;
  const g = S.g, R = azar("rul", o.key ?? "r", S.B);
  g.save(); g.strokeStyle = o.color || C.tinta; g.lineWidth = o.w ?? 2.5; g.lineCap = "round";
  const jx = R.n(0.8), jy = R.n(0.8); g.beginPath();
  g.moveTo(x0 + jx, y0 + jy); g.lineTo(x0 + ux * L * frac + jx, y0 + uy * L * frac + jy);
  const n = Math.floor(L * frac / paso);
  for (let i = 0; i <= n; i++) { const k = i % 5 === 0 ? tk * 2 : tk, px = x0 + ux * i * paso + jx, py = y0 + uy * i * paso + jy; g.moveTo(px, py); g.lineTo(px + nx * k, py + ny * k); }
  g.stroke(); g.restore();
}

// ---------------------------------------------------------------- lo que gusta y lo que se siente
// un corazón de lápiz (lo que gusta, el cariño). o: color (rojo), late (el segundo: late dos veces por segundo), s
// (escala de salto), key
export function corazon(x, y, r = 60, o = {}) {
  const s = (o.s ?? 1) * (o.late != null ? 1 + 0.08 * Math.max(0, Math.sin(o.late * TAU * 2)) ** 4 : 1); if (s <= 0.01) return;
  const P = [];
  for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, px = 16 * Math.sin(a) ** 3, py = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)); P.push([x + px * r * s / 16, y + py * r * s / 16]); }
  solido(P, o.color || C.rojo, { key: o.key || "cor", hondo: 0.3, w: o.w ?? Math.max(3, r * 0.07) });
  forma(elipse(x - r * 0.45 * s, y - r * 0.35 * s, r * 0.16 * s, r * 0.1 * s, -0.6, 12), { relleno: "rgba(255,250,240,0.75)", linea: false, key: (o.key || "cor") + "b" });
}
// una estrella de cinco puntas, rellena o hueca (una valoración, un favorito, algo que destaca)
export function estrellaVal(x, y, r = 50, o = {}) {
  const P = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; P.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
  if (o.llena === false) trazo(P, { cerrado: true, w: o.w ?? 5, key: o.key || "est", color: o.color || C.tinta });
  else solido(P, o.color || C.amarillo, { key: o.key || "est", hondo: 0.25, w: o.w ?? 4.5 });
}
// la valoración: n estrellas en fila desde (x, y) que se llenan una tras otra (llenas: cuántas, con decimales la
// última se va llenando de un salto). o: r, sep, color
export function valoracion(x, y, llenas, o = {}) {
  const n = o.n ?? 5, r = o.r ?? 56, sep = o.sep ?? r * 2.3;
  for (let i = 0; i < n; i++) {
    const k = clamp(llenas - i), cx = x + i * sep;
    estrellaVal(cx, y, r, { llena: false, key: (o.key || "val") + "h" + i, color: alfa(C.tinta, 0.6) });
    if (k > 0) { const s = EZ.rebote(k); estrellaVal(cx, y, r * s, { key: (o.key || "val") + i, color: o.color }); }
  }
}
// signos de lo que siente alguien, encima de su cabeza: "!" (sorpresa), "?" (duda), "!?" , "gotas" (agobio, sudor),
// "rayitas" (se da cuenta). k: de 0 a 1 (salta y se queda). o: color, size
export function signo(tipo, x, y, k = 1, o = {}) {
  if (k <= 0) return;
  const s = EZ.rebote(clamp(k)), size = (o.size ?? 170) * s, key = o.key || "sig" + tipo, col = o.color || C.terracota;
  if (tipo === "gotas") { for (let i = 0; i < 3; i++) { const a = -2.4 + i * 0.55, px = x + Math.cos(a) * size * 0.8, py = y + Math.sin(a) * size * 0.5; const P = elipse(px, py, size * 0.09, size * 0.15, a + Math.PI / 2, 14); solido(P, C.cieloC, { key: key + i, w: 3, hondo: 0.2 }); } return; }
  if (tipo === "rayitas") { for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.42, r0 = size * 0.35, r1 = size * (0.8 + (i % 2) * 0.15); trazo([[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * r1, y + Math.sin(a) * r1]], { w: 6, color: col, key: key + i, frac: clamp(k * 2) }); } return; }
  const txt = tipo === "!?" ? "!?" : tipo;
  cifra(txt, x, y + size * 0.36, size, { color: col });
}
