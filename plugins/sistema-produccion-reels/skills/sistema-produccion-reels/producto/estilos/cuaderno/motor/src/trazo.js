// El trazo del cuaderno: la paleta, las dos plumas (tinta y grafito), el color de garabato, la trama, el resaltador
// y «pinta», que dibuja cualquier cosa hecha de capas en el orden del look: lápiz, luego tinta, luego color.
//
// LAS DOS PLUMAS  tinta(): una pasada firme y otra fina que no coincide del todo (lo decidido).
//                 grafito(): dos pasadas sueltas y claras (lo provisional, el lío, el fondo).
// EL HERVOR       el temblor se vuelve a sortear 12 veces por segundo (S.B); la forma no se mueve, solo tiembla.
// EL COLOR        sale de la línea unos píxeles (colorea) o es un garabato de vaivén (garabato); la sombra es trama,
//                 nunca un degradado.
// Adaptado del kit «sketchbook» de cth9191/animate (MIT, mira LICENCIA-animate.txt): gline, gpencil, gfill, ghatch,
// litHatch, scribbleFill, graphiteScribble, highlight.
import { S, TAU, RNG, clamp, lerp, tramo, EZ, resample, subPath, trace, bbox, lazo, cierra } from "./base.js";

// ---------- la paleta (un color, un papel) ----------
export const C = {
  papel: "#f2ead8",          // la página
  hoja: "#fffdf6",           // una hoja o tarjeta más blanca encima de la página
  tinta: "#2a2420",          // lo decidido: contornos, letras, ojos
  grafito: "#6f6a63",        // lo provisional, el lío, la trama, la vida del margen
  grafitoClaro: "#9a948b",
  terracota: "#d97757",      // EL ACENTO: solo la cosa protagonista del plano
  terracotaSombra: "#b85c3f",
  crema: "#f7ecd9",
  amarillo: "#f7d64a",       // el resaltador: la palabra que hay que leer, o la única cosa que brilla
  rojo: "#e0483a",           // el rotulador rojo: un subrayado de título, un sello, una tachadura; una vez por plano
  verde: "#4f9d5d",          // el check: hecho, bien
  // colores de objeto: pequeños, con su garabato y casi siempre a medio tono
  azul: "#7d9cc7", salvia: "#9cbf8f", rosa: "#ef9aa6", lila: "#b6a3cf", gris: "#b9b3a8",
  madera: "#ecc995", carton: "#dcc08f", cristal: "#9cc6d8", lapiz: "#f1bf2c", cinta: "#efe2b4", mina: "#3b3632",
  agua: "#8fbfe0", azulTinta: "#3d6f9e", hielo: "#d6ecf5", rojoSuave: "#e98b7c",
};

// ---------- la mano ----------
// temblor a lo largo de la normal; las fases cambian con el hervor (S.B) y van por índice: el temblor recorre la línea
export function tiembla(P, key, amp) {
  const R = RNG("gw", key, S.B), p1 = R.r(0, TAU), p2 = R.r(0, TAU), f1 = 0.28 + R.f() * 0.25, f2 = 0.9 + R.f() * 0.5;
  const n = P.length, out = new Array(n);
  for (let i = 0; i < n; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)];
    let nx = a[1] - b[1], ny = b[0] - a[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    const o = amp * (0.62 * Math.sin(i * f1 + p1) + 0.38 * Math.sin(i * f2 + p2));
    out[i] = [P[i][0] + nx * o, P[i][1] + ny * o];
  }
  return out;
}
// lo que ya se ha escrito de una línea (part 0..1, por largo); null si aún nada
export function escrito(P, part) {
  if (part >= 1) return P;
  if (part <= 0) return null;
  const Q = subPath(P, part);
  return Q.length > 1 ? Q : null;
}
// dónde está la punta del lápiz cuando se ha escrito part de P
export function punta(P, part, cerrado = false) { const Q = escrito(resample(cerrado ? cierra(P) : P, false, 12), clamp(part)); return Q ? Q[Q.length - 1] : P[0]; }

// la tinta: una pasada firme y otra fina que no coincide. o: w, col, a, key, amp, part, paso, doble, cerrado
export function tinta(P, o = {}) {
  const { w = 5, col = C.tinta, a = 1, key = "tn", amp = 1.7, part = 1, paso = 12, doble = true } = o, g = S.g;
  const Q = escrito(resample(o.cerrado ? cierra(P) : P, false, paso), part); if (!Q) return null;
  g.save(); g.globalAlpha *= a; g.strokeStyle = col; g.lineCap = "round"; g.lineJoin = "round";
  g.lineWidth = w; trace(tiembla(Q, key, amp), false); g.stroke();
  if (doble) { g.globalAlpha *= 0.55; g.lineWidth = w * 0.42; trace(tiembla(Q, key + "~", amp * 1.6), false); g.stroke(); }
  g.restore();
  return Q;
}
// el grafito: dos pasadas claras, la segunda más suelta. o: w, col, a, key, amp, part, paso, pasadas, cerrado
export function grafito(P, o = {}) {
  const { w = 2.4, col = C.grafito, a = 0.8, key = "gf", amp = 2.4, part = 1, paso = 12, pasadas = 2 } = o, g = S.g;
  const Q = escrito(resample(o.cerrado ? cierra(P) : P, false, paso), part); if (!Q) return null;
  g.save(); g.strokeStyle = col; g.lineCap = "round"; g.lineJoin = "round";
  for (let k = 0; k < pasadas; k++) {
    g.globalAlpha = a * (k ? 0.5 : 0.85); g.lineWidth = w * (k ? 0.8 : 1);
    trace(tiembla(Q, key + ":" + k, amp * (1 + k * 0.6)), false); g.stroke();
  }
  g.restore();
  return Q;
}
// un color plano que no registra con la tinta: sale unos píxeles de la línea (off)
export function colorea(P, col, o = {}) {
  const { a = 1, off = [4, 3], key = "cl", amp = 2, paso = 14 } = o, g = S.g;
  const Q = tiembla(resample(P, true, paso), key, amp);
  g.save(); g.globalAlpha *= a; g.fillStyle = col; g.translate(off[0], off[1]); trace(Q, false); g.closePath(); g.fill(); g.restore();
}
// paso: cada cuánto se vuelven a muestrear los puntos (en las unidades de P: si P va en una caja de 1 × 1, pásalo escalado)
export function recorta(P, paso = 16) { trace(resample(P, true, paso), false); S.g.closePath(); S.g.clip(); }
// trama de rayas paralelas dentro de un recorte ya puesto (la forma no se mueve; tiembla con el hervor)
export function trama(x0, y0, x1, y1, o = {}) {
  const { ang = -0.85, gap = 7, col = C.grafito, w = 2, a = 0.5, key = "tr", cruzada = false } = o, g = S.g;
  const Sd = RNG("trs", key), R = RNG("trj", key, S.B);
  g.save(); g.strokeStyle = col; g.lineWidth = w; g.globalAlpha *= a; g.lineCap = "round";
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rad = Math.hypot(x1 - x0, y1 - y0) / 2 + 4;
  g.beginPath();
  for (const an of cruzada ? [ang, ang + 1.4] : [ang]) {
    const ca = Math.cos(an), sa = Math.sin(an);
    for (let d = -rad; d <= rad; d += gap) {
      const j = R.n(1.1), len = rad * (0.8 + Sd.f() * 0.25), px = cx - sa * (d + j), py = cy + ca * (d + j);
      g.moveTo(px - ca * len, py - sa * len); g.lineTo(px + ca * len, py + sa * len);
    }
  }
  g.stroke(); g.restore();
}
// sombra de trama en una forma, dejando un círculo de luz arriba a la izquierda (así se sombrea lo redondo)
export function tramaLuz(P, o = {}) {
  const b = bbox(P), cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2, r = Math.max(b.x1 - b.x0, b.y1 - b.y0) / 2, g = S.g;
  g.save(); recorta(P, o.paso ?? 16);
  g.beginPath(); g.rect(b.x0 - r, b.y0 - r, 4 * r, 4 * r); g.arc(cx - r * (o.lx ?? 0.3), cy - r * (o.ly ?? 0.34), r * (o.lr ?? 1.02), 0, TAU); g.clip("evenodd");
  trama(b.x0, b.y0, b.x1, b.y1, o); g.restore();
}
// un garabato de vaivén que colorea una forma (recortado; se escribe con part). base: el velo de debajo
export function garabato(P, col, o = {}) {
  const { ang = -0.6, gap = 11, w = 3.2, a = 0.85, key = "gb", part = 1, amp = 1.3, base = 0.3, paso = 16 } = o, g = S.g;
  if (part <= 0) return;
  const b = bbox(P, 6), cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2, rad = Math.hypot(b.x1 - b.x0, b.y1 - b.y0) / 2;
  const ca = Math.cos(ang), sa = Math.sin(ang), Sd = RNG("gbs", key), Z = [];
  for (let d = -rad, i = 0; d <= rad; d += gap, i++) { const e = i % 2 ? 1 : -1, L = rad * (0.9 + Sd.f() * 0.15); Z.push([cx - sa * d + ca * L * e, cy + ca * d + sa * L * e]); }
  g.save(); recorta(P, paso);
  if (base > 0) { g.globalAlpha = base * clamp(part * 3); g.fillStyle = col; g.fillRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0); g.globalAlpha = 1; }
  tinta(Z, { w, col, a, key: key + "z", amp, part, paso: 14, doble: false });
  g.restore();
}
// una maraña de grafito: lo que está sin ordenar, el lío, el primer intento
export function maraña(cx, cy, w, h, key, o = {}) {
  const Sd = RNG("mr", key), n = o.n ?? 34, P = [], a1 = 1.2 + Sd.f() * 1.6, a2 = 2.3 + Sd.f() * 1.9, ph = Sd.f() * TAU;
  for (let i = 0; i < n; i++) { const u = (i / n) * Math.PI * 4; P.push([cx + Math.sin(u * a1 * 0.5 + ph) * w / 2 * (0.55 + 0.45 * Sd.f()), cy + Math.cos(u * a2 * 0.5) * h / 2 * (0.55 + 0.45 * Sd.f())]); }
  return grafito(P, { key: "mr" + key, amp: 1.4, w: o.w ?? 2.8, a: o.a ?? 0.85, paso: 10, col: o.col ?? C.grafito, part: o.part ?? 1 });
}
// una mancha de grafito (un dedo que arrastra el lápiz): sin borde; es la única «sombra» que se pone debajo de algo
export function manchaEn(g, x, y, rx, ry, a = 0.12, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(1, ry / rx);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx);
  gr.addColorStop(0, `rgba(80,76,70,${a})`); gr.addColorStop(0.55, `rgba(80,76,70,${a * 0.5})`); gr.addColorStop(1, "rgba(80,76,70,0)");
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill(); g.restore();
}
export const mancha = (x, y, rx, ry, a, rot) => manchaEn(S.g, x, y, rx, ry, a, rot);

// ---------- marcas sobre lo dibujado ----------
// el resaltador: una pasada amarilla, multiplicada (la letra queda encima), de x0 a x1 a la altura y
export function resalta(x0, x1, y, h, part = 1, o = {}) {
  if (part <= 0) return; const g = S.g;
  const xe = lerp(x0, x1, EZ.o3(part));
  g.save(); g.globalCompositeOperation = "multiply"; g.globalAlpha = o.a ?? 0.8; g.strokeStyle = o.col ?? C.amarillo; g.lineCap = "butt"; g.lineWidth = h;
  trace(tiembla(resample([[x0 - 8, y + 3], [xe + 8, y - 3]], false, 18), "rs" + (o.key ?? x0), 2.5), false); g.stroke(); g.restore();
}
// un subrayado rápido, un poco combado, que se escribe
export function subraya(x0, x1, y, o = {}) {
  return tinta([[x0 - 6, y], [lerp(x0, x1, 0.5), y + (o.comba ?? 6)], [x1 + 10, y - 5]], { w: o.w ?? 5, col: o.col ?? C.tinta, key: o.key ?? "sb" + Math.round(x0), part: o.part ?? 1, amp: 2.2, doble: false });
}
// un círculo a mano alrededor de algo (caja x0,y0,x1,y1); rojo o tinta
export function rodea(x0, y0, x1, y1, o = {}) {
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  return tinta(lazo(cx, cy, (x1 - x0) / 2 + (o.holgura ?? 26), (y1 - y0) / 2 + (o.holgura ?? 26) * 0.8, 0.12, o.a0 ?? -2.6), { w: o.w ?? 5, col: o.col ?? C.rojo, key: o.key ?? "rd" + Math.round(cx), part: o.part ?? 1, doble: false, amp: 2 });
}
// tachar: dos rayas en aspa o una raya (o.una)
export function tacha(x0, y0, x1, y1, o = {}) {
  const part = o.part ?? 1, col = o.col ?? C.rojo, w = o.w ?? 7, k = o.key ?? "tc" + Math.round(x0);
  tinta([[x0, y0], [x1, y1]], { w, col, key: k + "a", part: clamp(part * (o.una ? 1 : 2)), doble: false, amp: 1.2 });
  if (!o.una) tinta([[x1, y0], [x0, y1]], { w, col, key: k + "b", part: clamp(part * 2 - 1), doble: false, amp: 1.2 });
}
// una flecha a mano por los puntos P (curva si van más de dos); la punta sale al final. o: tinta (si no, grafito)
export function flecha(P, o = {}) {
  const part = o.part ?? 1, col = o.col ?? (o.tinta ? C.tinta : C.grafito), w = o.w ?? (o.tinta ? 5 : 3.2), key = o.key ?? "fl" + Math.round(P[0][0] + P[0][1]);
  const linea = o.tinta ? tinta : grafito;
  const Q = P.length > 2 ? curva(P) : P;
  linea(Q, { part, col, w, key, a: o.a ?? 0.95, doble: false, pasadas: 2 });
  if (part > 0.85) {
    const R = resample(Q, false, 6), e = R[R.length - 1], q = R[Math.max(0, R.length - 4)], an = Math.atan2(e[1] - q[1], e[0] - q[0]), hk = clamp((part - 0.85) / 0.15), L = (o.punta ?? 30) * hk;
    for (const s of [-1, 1]) linea([e, [e[0] - Math.cos(an + s * 0.5) * L, e[1] - Math.sin(an + s * 0.5) * L]], { col, w, key: key + s, amp: 0.6, pasadas: 1, doble: false });
  }
}
// una curva suave que pasa por los puntos (Catmull-Rom), para flechas y caminos
export function curva(P, n = 10) {
  if (P.length < 3) return P;
  const out = [];
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
    }
  }
  out.push(P[P.length - 1]);
  return out;
}

// ---------- herramientas que se ven ----------
// el lápiz que dibuja: la punta en (tx, ty), el cuerpo hacia arriba a la derecha
export function lapiz(tx, ty, ang = -0.75, s = 1) {
  const g = S.g; g.save(); g.translate(tx, ty); g.rotate(ang); g.scale(s, s);
  colorea([[0, 0], [38, -13], [38, 13]], C.madera, { off: [0, 0], key: "lp1", amp: 0.6 });
  colorea([[0, 0], [12, -4], [12, 4]], C.mina, { off: [0, 0], key: "lp2", amp: 0.3 });
  const cuerpo = [[38, -13], [250, -13], [250, 13], [38, 13]];
  colorea(cuerpo, C.lapiz, { off: [3, 2], key: "lp3", amp: 0.8 });
  g.save(); recorta(cuerpo); trama(38, -13, 250, 13, { ang: 0.02, gap: 8.5, col: "#c9931a", w: 2, a: 0.5, key: "lp4" }); g.restore();
  colorea([[250, -14], [278, -14], [278, 14], [250, 14]], C.gris, { off: [0, 0], key: "lp5", amp: 0.6 });
  colorea([[278, -13], [300, -12], [302, 12], [278, 13]], C.rosa, { off: [0, 0], key: "lp6", amp: 0.6 });
  tinta([[0, 0], [38, -13], [300, -13], [302, 12], [38, 13], [0, 0]], { w: 3.2, key: "lp7", amp: 0.8, doble: false });
  tinta([[38, -13], [38, 13]], { w: 2, key: "lp8", amp: 0.6, doble: false }); tinta([[250, -14], [250, 14]], { w: 2, key: "lp9", amp: 0.6, doble: false });
  g.restore();
}
// la goma que borra (con sus migas si o.migas 0..1)
export function goma(x, y, ang = 0, s = 1, o = {}) {
  const g = S.g; g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s);
  colorea(cajaR(-80, -42, 160, 84, 18), C.rosa, { off: [4, 3], key: "gm1" });
  colorea([[-5, -46], [86, -46], [86, 46], [-5, 46]], "#f4efe4", { off: [2, 2], key: "gm2", amp: 1 });
  colorea([[20, -46], [42, -46], [42, 46], [20, 46]], "#5a7fb8", { a: 0.9, off: [0, 0], key: "gm3", amp: 1 });
  tinta(cajaR(-80, -42, 160, 84, 18), { w: 4, key: "gm4", cerrado: true });
  tinta([[-5, -46], [86, -46], [86, 46], [-5, 46], [-5, -46]], { w: 3.5, key: "gm5", doble: false });
  g.restore();
  if (o.migas) { const R = RNG("migas", Math.round(x)); g.save(); g.fillStyle = C.rosa; for (let i = 0; i < 9; i++) { const k = clamp(o.migas * 1.4 - i * 0.04); g.globalAlpha = 0.8 * (1 - k * 0.3); g.beginPath(); g.ellipse(x - 60 + R.r(-50, 50) - k * 40 * R.f(), y + 70 + R.r(0, 50) + k * 60, 5, 4, R.f(), 0, TAU); g.fill(); } g.restore(); }
}
function cajaR(x, y, w, h, r) { const P = [], esq = (cx, cy, a0) => { for (let i = 0; i <= 6; i++) { const a = a0 + (i / 6) * Math.PI / 2; P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } }; esq(x + w - r, y + r, -Math.PI / 2); esq(x + w - r, y + h - r, 0); esq(x + r, y + h - r, Math.PI / 2); esq(x + r, y + r, Math.PI); return P; }

// ---------- pinta: cualquier cosa hecha de capas, dibujada en el orden del look ----------
// Una capa: { P, c (cerrada), w (ancho de tinta), col (color de la tinta), color (relleno), relleno ('garabato' |
//   'plano' | 'los dos'), papel (true: se rellena de papel antes de la tinta, para tapar lo de detrás), trama (true o
//   { ang, gap }: sombra rayada), luz (con trama: deja la luz arriba a la izquierda), grafito (true: se queda en lápiz),
//   sinLapiz (no tiene línea de construcción), a (opacidad) }.
// o: { dib (0..1: 0-0,4 el lápiz, 0,3-0,75 la tinta, 0,7-1 el color), key, x, y, s, rot, lapiz (true: se ve el lápiz
//   que dibuja), punta (true: devuelve dónde está) }. El grosor de la línea no cambia con la escala: es la misma pluma.
// Devuelve dónde está la punta del lápiz en el mundo (o null si ya está todo dibujado).
export function pinta(capas, o = {}) {
  const g = S.g, dib = clamp(o.dib ?? 1), key = o.key ?? "pt", s = o.s ?? 1, k = 1 / s;
  const fl = tramo(dib, 0, 0.4), ft = tramo(dib, 0.3, 0.75), fc = tramo(dib, 0.7, 1);
  const lista = capas.filter(Boolean), Ls = lista.map((c) => Math.max(1, longitud(c))), total = Ls.reduce((a, b) => a + b, 0);
  const tinteables = lista.map((c, i) => (c.grafito ? 0 : Ls[i])), totalT = tinteables.reduce((a, b) => a + b, 0) || 1;
  const conColor = lista.map((c) => (c.color || c.trama ? 1 : 0)), nColor = conColor.reduce((a, b) => a + b, 0) || 1;
  let acL = 0, acT = 0, iC = 0, pen = null, penC = null;
  const fuera = g.getTransform().inverse();   // para volver de la pantalla a las coordenadas de quien llama
  g.save(); g.translate(o.x ?? 0, o.y ?? 0); g.rotate(o.rot ?? 0); g.scale(s, s);
  lista.forEach((c, i) => {
    const kc = key + i, pl = clamp((fl * total - acL) / Ls[i]), pt = c.grafito ? 0 : clamp((ft * totalT - acT) / tinteables[i]);
    const pc = conColor[i] ? clamp(fc * nColor - iC) : 0;
    acL += Ls[i]; acT += tinteables[i]; if (conColor[i]) iC++;
    g.save(); g.globalAlpha *= c.a ?? 1;
    // el color, el papel y la trama van por una copia densa de la forma: un polígono de pocas esquinas (un trapecio, una
    // tarjeta) se llena entero y con sus esquinas, a cualquier escala (antes salía una mancha redondeada)
    const Pf = (c.papel || c.color || c.trama) ? resample(c.P, true, 12 * k) : c.P;
    if (c.papel && pt > 0) colorea(Pf, C.papel, { off: [0, 0], key: kc + "p", a: clamp(pt * 3), amp: 1.2 * k, paso: 14 * k });
    if (c.color && pc > 0) {
      const rel = c.relleno ?? "garabato";
      if (rel !== "garabato") colorea(Pf, c.color, { off: [4 * k, 3 * k], key: kc + "c", a: (rel === "plano" ? 1 : 0.35) * clamp(pc * 2), amp: 2 * k, paso: 14 * k });
      if (rel !== "plano") garabato(Pf, c.color, { key: kc + "g", part: pc, gap: (c.gap ?? 11) * k, w: 3.4 * k, amp: 1.3 * k, base: rel === "garabato" ? 0.3 : 0, a: 0.85, paso: 16 * k });
      if (pc > 0 && pc < 1) penC = c.P;
    }
    if (c.trama && pc > 0.4) {
      const tr = c.trama === true ? {} : c.trama, ob = { ang: tr.ang ?? -0.85, gap: (tr.gap ?? 8) * k, col: tr.col ?? (c.color === C.terracota ? C.terracotaSombra : C.grafito), w: 2 * k, a: (tr.a ?? 0.5) * clamp((pc - 0.4) / 0.6), key: kc + "t", cruzada: tr.cruzada };
      if (c.luz) tramaLuz(Pf, { ...ob, paso: 16 * k }); else { const b = bbox(Pf); g.save(); recorta(Pf, 16 * k); trama(b.x0, b.y0, b.x1, b.y1, ob); g.restore(); }
    }
    const lapizA = c.grafito ? 1 : 1 - 0.6 * pt;
    if (!c.sinLapiz && pl > 0 && lapizA > 0.05) grafito(c.P, { cerrado: c.c, w: (c.grafito ? 2.8 : 2.4) * k, a: (c.grafito ? 0.85 : 0.6) * lapizA, amp: 2.6 * k, key: kc + "l", part: pl, paso: 12 * k, col: c.colGrafito });
    if (pt > 0) tinta(c.P, { cerrado: c.c, w: (c.w ?? 5) * k, col: c.col ?? C.tinta, key: kc + "i", part: pt, amp: (c.amp ?? 1.7) * k, paso: 12 * k, doble: c.doble ?? true });
    if (!pen && ((fl < 1 && pl > 0 && pl < 1) || (fl >= 1 && pt > 0 && pt < 1))) pen = mundo(g, fuera, punta(c.P, fl < 1 ? pl : pt, c.c));
    g.restore();
  });
  g.restore();
  if (!pen && penC && fc < 1) { const b = bbox(penC), R = RNG("pc", S.B); const mx = (b.x0 + b.x1) / 2 + Math.sin(S.B * 2.1) * (b.x1 - b.x0) * 0.35, my = lerp(b.y0, b.y1, 0.2 + 0.6 * fc) + R.n(0.02 * (b.y1 - b.y0)); pen = mundoDe(o, [mx, my]); }
  if (pen && o.lapiz !== false && dib > 0 && dib < 1) lapiz(pen[0], pen[1], -0.75 + 0.08 * Math.sin(S.B * 1.7), o.lapizS ?? 1);
  return dib < 1 ? pen : null;
}
function longitud(c) { let L = 0; const P = c.c ? cierra(c.P) : c.P; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return L; }
// de las coordenadas de dentro de pinta (ya transformadas en g) a las de quien llama a pinta
function mundo(g, fuera, p) { const m = g.getTransform(), sx = m.a * p[0] + m.c * p[1] + m.e, sy = m.b * p[0] + m.d * p[1] + m.f; return [fuera.a * sx + fuera.c * sy + fuera.e, fuera.b * sx + fuera.d * sy + fuera.f]; }
function mundoDe(o, p) { const s = o.s ?? 1, r = o.rot ?? 0, c = Math.cos(r), sn = Math.sin(r); return [(o.x ?? 0) + (p[0] * c - p[1] * sn) * s, (o.y ?? 0) + (p[0] * sn + p[1] * c) * s]; }
