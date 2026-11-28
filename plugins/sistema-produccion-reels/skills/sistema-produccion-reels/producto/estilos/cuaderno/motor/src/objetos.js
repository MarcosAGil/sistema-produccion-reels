// Los objetos del cuaderno: pocos y muy comunes, hechos con las formas base y «pinta». Sirven de modelo de CÓMO se
// dibuja algo nuevo (mira GUIA.md, «Cómo se dibuja algo nuevo»): unas capas en una caja de 1 × 1 alrededor de (0, 0),
// cada una con su línea, su relleno de color y, si hace falta, su trama; «pinta» las dibuja en el orden del look.
//
// Todos: nombre(x, y, s, o): (x, y) el centro, s el tamaño en píxeles (lo que mide de alto, más o menos).
//   o: dib (0..1, se dibuja), key, lapiz (false: sin el lápiz que dibuja), protagonista (true: su color pasa a terracota),
//      color (el color de su relleno principal), rot
// caja · bolsa · movil · portatil · ventana · cursor · moneda · bombilla · casa · arbol · reloj · taza · silla · mesa ·
// hoja · nube · sol · vaso · agua · calendario · engranaje · tecla · teclado · destornillador · martillo · llave ·
// tornillo · estanteria
//
// LO QUE TIENE COLOR PROPIO (el agua, el hielo, una moneda, una hoja): con protagonista: true se queda con su color y el
// terracota pasa a un detalle (la banda, el mango, el borde). Lo dice la guía: el terracota marca, no disfraza.
import { S, TAU, clamp, tramo, EZ, lazo, arco, elipse, caja as rect, mueve, RNG, aDos, lerp } from "./base.js";
import { C, tinta, grafito, colorea, garabato, pinta, recorta, trama } from "./trazo.js";
import { rotulo } from "./texto.js";

const prot = (o, col) => (o.protagonista ? C.terracota : o.color ?? col);
const dibu = (capas, x, y, s, o) => pinta(capas, { dib: o.dib ?? 1, key: o.key, x, y, s, rot: o.rot ?? 0, lapiz: o.lapiz });
// de la caja 1 × 1 de un objeto al mundo
const aMundo = (x, y, s, rot = 0) => (p) => { const c = Math.cos(rot), sn = Math.sin(rot); return [x + (p[0] * c - p[1] * sn) * s, y + (p[0] * sn + p[1] * c) * s]; };

// ---------- una caja de cartón (un paquete, un envío, un almacén) ----------
export function caja(x, y, s, o = {}) {
  const key = o.key ?? "caja", col = prot(o, C.carton);
  const frente = [[-0.5, -0.12], [0.18, -0.12], [0.18, 0.45], [-0.5, 0.45]], lado = [[0.18, -0.12], [0.5, -0.32], [0.5, 0.25], [0.18, 0.45]], tapa = [[-0.5, -0.12], [-0.18, -0.32], [0.5, -0.32], [0.18, -0.12]];
  const capas = [
    { P: frente, c: true, color: col, relleno: "los dos", papel: true },
    { P: lado, c: true, color: col, relleno: "los dos", papel: true, trama: { gap: 9, a: 0.45 } },
    { P: tapa, c: true, color: col, relleno: "plano", papel: true, a: 1 },
    { P: [[-0.34, -0.22], [-0.3, -0.26], [0.38, -0.26], [0.34, -0.22]], c: true, color: C.cinta, relleno: "plano", w: 3, doble: false },
    { P: [[-0.2, -0.12], [-0.2, 0.08], [-0.12, 0.08], [-0.12, -0.12]], color: C.cinta, relleno: "plano", c: true, w: 3, doble: false },
  ];
  if (o.etiqueta !== false) capas.push({ P: rect(-0.02, 0.18, 0.15, 0.17, 0.02, 0), c: true, color: C.hoja, relleno: "plano", w: 3, doble: false });
  dibu(capas, x, y, s, { ...o, key });
  if ((o.dib ?? 1) > 0.8 && o.etiqueta !== false) { const m = aMundo(x, y, s, o.rot); for (let i = 0; i < 3; i++) grafito([m([0.01, 0.23 + i * 0.04]), m([0.1 - i * 0.02, 0.23 + i * 0.04])], { key: key + "e" + i, w: 2, pasadas: 1, amp: 0.5, part: tramo(o.dib ?? 1, 0.8 + i * 0.05, 0.9 + i * 0.05) }); }
}
// una bolsa de la compra (una tienda, un pedido, comprar)
export function bolsa(x, y, s, o = {}) {
  const col = prot(o, C.salvia);
  dibu([
    { P: [[-0.36, -0.2], [0.36, -0.2], [0.42, 0.48], [-0.42, 0.48]], c: true, color: col, relleno: "los dos", papel: true, trama: { gap: 9, a: 0.3, ang: 0.8 } },
    { P: [...arco(0, -0.2, 0.2, Math.PI, TAU, 12, 0.28)], w: 5, doble: false },
    { P: [[-0.15, 0.04], [0.15, 0.04]], w: 3, doble: false, grafito: true },
  ], x, y, s, { ...o, key: o.key ?? "bolsa" });
}

// ---------- pantallas: el móvil, el portátil y la ventana de una aplicación ----------
// o.pantalla(x0, y0, w, h, p): dibuja lo de dentro en coordenadas del mundo (p: 0..1, lo dibujado); si no, unas rayas
export function movil(x, y, s, o = {}) {
  const key = o.key ?? "movil", dib = o.dib ?? 1;
  dibu([
    { P: rect(-0.27, -0.5, 0.54, 1, 0.08, 0), c: true, w: 6, color: prot(o, C.mina), relleno: "plano", papel: true },
    { P: rect(-0.23, -0.43, 0.46, 0.84, 0.03, 0), c: true, w: 3, color: C.hoja, relleno: "plano", doble: false },
    { P: [[-0.06, -0.465], [0.06, -0.465]], w: 4, col: C.crema, doble: false, sinLapiz: true },
  ], x, y, s, { ...o, key });
  pantallaDe(x - 0.23 * s, y - 0.43 * s, 0.46 * s, 0.84 * s, tramo(dib, 0.8, 1), o, key);
}
export function portatil(x, y, s, o = {}) {
  const key = o.key ?? "port", dib = o.dib ?? 1;
  dibu([
    { P: rect(-0.5, -0.42, 1, 0.66, 0.04, 0), c: true, w: 6, color: prot(o, C.gris), relleno: "plano", papel: true },
    { P: rect(-0.45, -0.37, 0.9, 0.56, 0.02, 0), c: true, w: 3, color: C.hoja, relleno: "plano", doble: false },
    { P: [[-0.5, 0.24], [0.5, 0.24], [0.62, 0.36], [-0.62, 0.36]], c: true, w: 5, color: C.gris, relleno: "los dos", papel: true, trama: { gap: 8, a: 0.35 } },
    { P: [[-0.1, 0.3], [0.1, 0.3]], w: 3, doble: false },
  ], x, y, s, { ...o, key });
  pantallaDe(x - 0.45 * s, y - 0.37 * s, 0.9 * s, 0.56 * s, tramo(dib, 0.8, 1), o, key);
}
function pantallaDe(x0, y0, w, h, p, o, key) {
  if (p <= 0) return;
  if (o.pantalla) { o.pantalla(x0, y0, w, h, p); return; }
  for (let i = 0; i < 4; i++) grafito([[x0 + w * 0.12, y0 + h * (0.2 + i * 0.17)], [x0 + w * (0.12 + [0.7, 0.55, 0.65, 0.4][i]), y0 + h * (0.2 + i * 0.17)]], { key: key + "pl" + i, w: 3, pasadas: 1, amp: 0.8, part: tramo(p, i * 0.15, 0.4 + i * 0.15) });
}
// la ventana de una aplicación, una web o un terminal, en el mundo: caja (x, y) arriba a la izquierda, w × h.
// o: tipo ('app' | 'web' | 'terminal'), titulo, lineas (textos; en terminal, lo que se escribe), boton (texto), p (0..1)
export function ventana(x, y, w, h, o = {}) {
  const p = o.p ?? 1, key = o.key ?? "vent", tipo = o.tipo ?? "app", g = S.g; if (p <= 0) return;
  const oscuro = tipo === "terminal", marco = rect(x, y, w, h, 18, 0), barra = 78;
  // primero el contorno (p 0 a 0,3) y luego el color, que se pasa de arriba abajo con el rotulador (p 0,22 a 0,5):
  // así ni el fondo oscuro del terminal aparece de golpe
  const fp = tramo(p, 0.22, 0.5);
  if (fp > 0) {
    const fy = y - 40 + (h + 120) * EZ.io(fp);
    g.save(); g.beginPath(); g.moveTo(x - 20, y - 20); g.lineTo(x + w + 30, y - 20); g.lineTo(x + w + 30, fy - 40); g.lineTo(x - 20, fy + 40); g.closePath(); g.clip();
    colorea(marco, oscuro ? "#2f2925" : C.hoja, { off: [6, 6], key: key + "f" });
    if (oscuro) { g.save(); recorta(marco); trama(x, y, x + w, y + h, { ang: -0.7, gap: 6, col: C.tinta, w: 2, a: 0.6, key: key + "tr" }); g.restore(); }
    colorea([[x + 16, y + 2], [x + w - 16, y + 2], [x + w - 2, y + 16], [x + w - 2, y + barra], [x + 2, y + barra], [x + 2, y + 16]], oscuro ? C.mina : C.crema, { off: [0, 0], key: key + "b" });
    g.restore();
    if (fp < 1) { g.save(); recorta(marco); tinta([[x - 10, fy + 30], [x + w * 0.5, fy - 2 + 6 * Math.sin(S.B)], [x + w + 10, fy - 34]], { w: 14, col: oscuro ? "#2f2925" : C.hoja, key: key + "fr", doble: false, amp: 3 }); g.restore(); }
  }
  tinta(marco, { w: 5, key: key + "o", part: clamp(p / 0.3) });
  tinta([[x, y + barra], [x + w, y + barra]], { w: 3.5, key: key + "l", part: tramo(p, 0.3, 0.5), doble: false });
  for (let i = 0; i < 3; i++) tinta(lazo(x + 40 + i * 36, y + barra / 2, 10, 10, 0.1), { w: 3, key: key + "p" + i, part: tramo(p, 0.4 + i * 0.04, 0.5 + i * 0.04), doble: false, col: oscuro ? C.crema : C.tinta });
  if (tipo === "web") { tinta(rect(x + 160, y + 20, w - 200, barra - 40, 18, 0), { w: 3, key: key + "url", part: tramo(p, 0.45, 0.6), doble: false }); }
  if (o.titulo && tipo !== "web") rotulo(o.titulo, x + 160, y + barra / 2 + 16, 44, { revela: tramo(p, 0.45, 0.65), key: key + "tt", col: oscuro ? C.crema : C.tinta });
  const L = o.lineas ?? 4, tam = o.tam ?? (oscuro ? 50 : 52);
  if (typeof L === "number") for (let i = 0; i < L; i++) grafito([[x + 40, y + barra + 60 + i * 60], [x + 40 + (w - 80) * [0.8, 0.6, 0.9, 0.5, 0.7][i % 5], y + barra + 60 + i * 60]], { key: key + "ln" + i, w: 3.2, pasadas: 1, amp: 1, part: tramo(p, 0.5 + i * 0.08, 0.7 + i * 0.08), col: oscuro ? C.crema : C.grafito });
  else L.forEach((l, i) => rotulo(l, x + 40, y + barra + tam * 1.35 + i * tam * 1.3, tam, { revela: tramo(p, 0.5 + i * 0.12, 0.75 + i * 0.12), key: key + "tx" + i + l, col: oscuro ? (i === L.length - 1 ? C.amarillo : C.crema) : C.tinta }));
  if (o.boton) {
    const bw = Math.max(220, o.boton.length * 30 + 80), bx = x + w - bw - 40, by = y + h - 120;
    const B = rect(bx, by, bw, 84, 20, 0), bp = tramo(p, 0.7, 0.9);
    if (bp > 0) { garabato(B, o.colorBoton ?? C.salvia, { key: key + "bg", part: bp, base: 0.5 }); tinta(B, { w: 4.5, key: key + "bo", part: bp }); rotulo(o.boton, bx + bw / 2, by + 56, 46, { align: "center", revela: tramo(p, 0.8, 1), key: key + "bt" }); }
  }
}
// el puntero del ratón (o.clic: el segundo del clic, hace ondas)
export function cursor(x, y, s = 80, o = {}) {
  const P = [[0, 0], [0, 0.78], [0.2, 0.6], [0.34, 0.92], [0.46, 0.86], [0.32, 0.56], [0.56, 0.54]];
  pinta([{ P, c: true, color: C.hoja, relleno: "plano", papel: true, w: 4.5, doble: false }], { dib: o.dib ?? 1, key: o.key ?? "cur", x, y, s, lapiz: false });
  if (o.clic != null) { const k = (S.t - o.clic) / 0.45; if (k > 0 && k < 1) for (let i = 0; i < 3; i++) { const a = -2.4 + i * 0.5, r0 = 20 + 30 * EZ.o2(k), r1 = r0 + 26; tinta([[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * r1, y + Math.sin(a) * r1]], { w: 4, key: "clic" + i, doble: false, a: 1 - k }); } }
}

// ---------- dinero, luz, casa ----------
export function moneda(x, y, s, o = {}) {
  const key = o.key ?? "mon", dib = o.dib ?? 1;
  dibu([
    { P: elipse(0.05, 0.04, 0.5, 0.5, 0, 40), c: true, color: C.madera, relleno: "plano", papel: true, w: 4, sinLapiz: true, doble: false },
    { P: lazo(0, 0, 0.5, 0.5, 0.06), w: 5.5, color: prot(o, C.lapiz), relleno: "los dos", papel: true, trama: { gap: 8, a: 0.4 }, luz: true },
    { P: lazo(0, 0, 0.37, 0.37, 0.04), w: 3, doble: false },
  ], x, y, s, { ...o, key });
  rotulo(o.simbolo ?? "€", x, y + s * 0.2, s * 0.52, { align: "center", peso: 0.11, revela: tramo(dib, 0.7, 0.95), key: key + "s" });
}
export function bombilla(x, y, s, o = {}) {
  const key = o.key ?? "bomb", dib = o.dib ?? 1, P = [];
  for (let i = 0; i <= 36; i++) { const a = Math.PI / 2 - 0.6 - (i / 36) * (TAU - 1.2); P.push([Math.cos(a) * 0.36, -0.12 + Math.sin(a) * 0.36]); }
  P.push([-0.13, 0.28], [-0.12, 0.42], [0.12, 0.42], [0.13, 0.28]);
  const on = o.encendida ?? 1;
  if (on > 0 && dib >= 1) for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU - Math.PI / 2; if (Math.sin(a) > 0.6) continue;
    const r0 = 0.48 * s, r1 = s * (0.62 + 0.05 * ((S.B + i) % 2));
    tinta([[x + Math.cos(a) * r0, y - 0.12 * s + Math.sin(a) * r0], [x + Math.cos(a) * r1, y - 0.12 * s + Math.sin(a) * r1]], { w: 5, key: key + "r" + i, part: on, doble: false, amp: 0.8, paso: 8 });
  }
  dibu([
    { P, c: true, w: 6, color: on > 0 ? C.amarillo : null, relleno: "garabato", papel: true },
    { P: [[-0.04, 0.28], [-0.08, -0.02], [0, -0.1], [0.08, -0.02], [0.04, 0.28]], w: 3, col: C.grafito, doble: false },
    { P: [[-0.14, 0.32], [0.14, 0.31]], w: 4, doble: false }, { P: [[-0.14, 0.37], [0.14, 0.36]], w: 4, doble: false },
  ], x, y, s, { ...o, key });
}
export function casa(x, y, s, o = {}) {
  dibu([
    { P: [[-0.36, 0.45], [-0.36, -0.05], [0.36, -0.05], [0.36, 0.45]], c: true, color: prot(o, C.crema), relleno: "plano", papel: true },
    { P: [[-0.48, 0.0], [0, -0.45], [0.48, 0.0]], c: true, color: o.tejado ?? C.rosa, relleno: "garabato", papel: true, trama: { gap: 9, a: 0.3 } },
    { P: [[-0.1, 0.45], [-0.1, 0.14], [0.1, 0.14], [0.1, 0.45]], w: 4, color: C.madera, relleno: "plano" },
    { P: rect(0.16, 0.06, 0.13, 0.13, 0.01, 0), c: true, w: 3.5, color: C.cristal, relleno: "plano", doble: false },
    { P: [[0.24, -0.23], [0.24, -0.38], [0.33, -0.38], [0.33, -0.15]], w: 4, doble: false },
  ], x, y, s, { ...o, key: o.key ?? "casa" });
}
export function arbol(x, y, s, o = {}) {
  const sway = 0.04 * Math.sin(S.t * 3), copa = [...arco(-0.18, -0.12, 0.2, Math.PI * 0.6, Math.PI * 1.5, 8), ...arco(0.03, -0.3, 0.21, Math.PI * 1.1, Math.PI * 2.0, 8), ...arco(0.2, -0.08, 0.2, Math.PI * 1.5, Math.PI * 2.5, 8), [0.02, 0.1], [-0.18, 0.08]];
  dibu([
    { P: [[-0.04, 0.5], [-0.03, 0.05]], w: 5, doble: false }, { P: [[0.05, 0.5], [0.04, 0.05]], w: 5, doble: false },
    { P: mueve(copa, 0, 0, sway), c: true, color: prot(o, C.salvia), relleno: "garabato", papel: true, trama: { gap: 8, a: 0.45 }, luz: true },
  ], x, y, s, { ...o, key: o.key ?? "arbol" });
}
// un reloj de pared: o.hora (0..12, con decimales)
export function reloj(x, y, s, o = {}) {
  const key = o.key ?? "reloj", dib = o.dib ?? 1, hora = o.hora ?? 10.1, m = (hora % 1) * TAU - Math.PI / 2, hh = (hora / 12) * TAU - Math.PI / 2;
  const capas = [{ P: lazo(0, 0, 0.48, 0.48, 0.06), w: 6, color: prot(o, C.hoja), relleno: "plano", papel: true }];
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; capas.push({ P: [[Math.cos(a) * 0.36, Math.sin(a) * 0.36], [Math.cos(a) * (i % 3 ? 0.4 : 0.42), Math.sin(a) * (i % 3 ? 0.4 : 0.42)]], w: i % 3 ? 2.5 : 4, doble: false, sinLapiz: true }); }
  capas.push({ P: [[0, 0], [Math.cos(hh) * 0.22, Math.sin(hh) * 0.22]], w: 6, doble: false }, { P: [[0, 0], [Math.cos(m) * 0.33, Math.sin(m) * 0.33]], w: 4, doble: false });
  dibu(capas, x, y, s, { ...o, key });
  if (dib >= 1) { S.g.fillStyle = C.tinta; S.g.beginPath(); S.g.arc(x, y, s * 0.03, 0, TAU); S.g.fill(); }
}
export function taza(x, y, s, o = {}) {
  const key = o.key ?? "taza";
  dibu([
    { P: [...arco(0.32, 0.02, 0.15, -Math.PI / 2, Math.PI / 2, 10, 0.16)], w: 5, doble: false },
    { P: [[-0.32, -0.2], [0.32, -0.2], [0.27, 0.36], [-0.27, 0.36]], c: true, color: prot(o, C.azul), relleno: "los dos", papel: true, trama: { gap: 9, a: 0.35 } },
    { P: elipse(0, -0.2, 0.32, 0.06, 0, 24), c: true, w: 4, color: "#7a5a43", relleno: "plano", doble: false },
  ], x, y, s, { ...o, key });
  if ((o.dib ?? 1) >= 1 && o.humo !== false) for (let k = 0; k < 2; k++) { const P = []; for (let i = 0; i <= 10; i++) P.push([x + (k ? 0.1 : -0.08) * s + Math.sin(i * 0.9 - S.t * 5 + k) * s * 0.04, y - 0.3 * s - i * s * 0.035]); grafito(P, { key: key + "h" + k, w: 2.6, a: 0.6 }); }
}
export function silla(x, y, s, o = {}) {
  dibu([
    { P: [[-0.25, -0.5], [-0.25, 0.5]], w: 5, doble: false }, { P: [[0.25, 0.02], [0.25, 0.5]], w: 5, doble: false },
    { P: [[-0.3, -0.02], [0.32, -0.02], [0.32, 0.06], [-0.3, 0.06]], c: true, color: prot(o, C.madera), relleno: "plano", papel: true, w: 4.5 },
    { P: rect(-0.32, -0.5, 0.14, 0.34, 0.03, 0), c: true, color: prot(o, C.madera), relleno: "plano", w: 4, papel: true },
  ], x, y, s, { ...o, key: o.key ?? "silla" });
}
export function mesa(x, y, s, o = {}) {
  dibu([
    { P: [[-0.5, -0.1], [0.5, -0.1], [0.5, -0.02], [-0.5, -0.02]], c: true, color: prot(o, C.madera), relleno: "los dos", papel: true, w: 5, trama: { gap: 10, a: 0.3, ang: 0.05 } },
    { P: [[-0.42, -0.02], [-0.42, 0.5]], w: 5, doble: false }, { P: [[0.42, -0.02], [0.42, 0.5]], w: 5, doble: false },
  ], x, y, s, { ...o, key: o.key ?? "mesa" });
}
// una hoja de papel (un documento, un contrato, una factura): o.lineas, o.sello
export function hoja(x, y, s, o = {}) {
  const key = o.key ?? "hoja", dib = o.dib ?? 1;
  dibu([{ P: [[-0.36, -0.5], [0.22, -0.5], [0.36, -0.36], [0.36, 0.5], [-0.36, 0.5]], c: true, color: prot(o, C.hoja), relleno: "plano", papel: true, w: 4.5 }, { P: [[0.22, -0.5], [0.22, -0.36], [0.36, -0.36]], w: 3.5, doble: false }], x, y, s, { ...o, key });
  const m = aMundo(x, y, s, o.rot);
  for (let i = 0; i < (o.lineas ?? 6); i++) grafito([m([-0.26, -0.3 + i * 0.12]), m([-0.26 + [0.5, 0.42, 0.52, 0.3, 0.46, 0.38][i % 6], -0.3 + i * 0.12])], { key: key + "l" + i, w: 2.6, pasadas: 1, amp: 0.8, part: tramo(dib, 0.7 + i * 0.04, 0.8 + i * 0.04) });
}
export function nube(x, y, s, o = {}) {
  const P = [[-0.48, 0.18], ...arco(-0.3, 0.05, 0.18, Math.PI * 0.9, Math.PI * 1.75, 8), ...arco(0.02, -0.06, 0.26, Math.PI * 1.1, Math.PI * 1.95, 9), ...arco(0.3, 0.06, 0.18, Math.PI * 1.35, Math.PI * 2.2, 7), [0.5, 0.2]];
  if (o.lapizSolo) { grafito(P, { key: o.key ?? "nube", w: 3, a: 0.75, part: o.dib ?? 1 }); return; }
  dibu([{ P, c: true, color: o.color ?? C.hoja, relleno: "plano", papel: true, w: 4.5 }], x, y, s, { ...o, key: o.key ?? "nube" });
}
export function sol(x, y, s, o = {}) {
  const key = o.key ?? "sol", dib = o.dib ?? 1;
  if (dib >= 0.7) for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + S.t * 0.25, r0 = s * 0.6, r1 = s * (0.75 + 0.06 * ((S.B + i) % 2)); tinta([[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * r1, y + Math.sin(a) * r1]], { w: 5, key: key + "r" + i, part: tramo(dib, 0.7 + i * 0.015, 0.85 + i * 0.015), doble: false, amp: 0.8, paso: 8 }); }
  dibu([{ P: lazo(0, 0, 0.5, 0.5, 0.06), w: 6, color: C.amarillo, relleno: "garabato", papel: true }], x, y, s, { ...o, key });
}

// ---------- recipientes y agua ----------
// un vaso (o un recipiente cualquiera): un trapecio de cristal con su líquido. (x, y): el centro; s: lo que mide de alto.
//   o: nivel (0..1 de líquido), liquido (color; por defecto el del agua), ola (0..1: se mueve la superficie),
//      ancho (0..1 de la boca respecto al alto; por defecto 0,62), fondo (0..1 del fondo respecto a la boca)
// Devuelve dónde está la superficie: { y, x0, x1 } en el mundo (para poner algo flotando o que cae dentro).
// Lo que flota se dibuja ENTRE dos llamadas: vaso(..., { solo: "atras" }), lo que flota, vaso(..., { solo: "delante" }):
// así el líquido de delante tapa la parte sumergida con su velo.
export function vaso(x, y, s, o = {}) {
  const key = o.key ?? "vaso", dib = o.dib ?? 1, nivel = o.nivel ?? 0.65, bw = (o.ancho ?? 0.62) / 2, fw = bw * (o.fondo ?? 0.78);
  const liq = o.liquido ?? C.agua, ola = o.ola ?? 0.4, solo = o.solo;
  const Pv = [[-bw, -0.5], [bw, -0.5], [fw, 0.5], [-fw, 0.5]], m = aMundo(x, y, s, o.rot);
  const ys = 0.5 - nivel, xs = (yy) => lerp(fw, bw, (0.5 - yy));   // media anchura a la altura yy
  const sup = [], T = aDos(S.t);
  for (let i = 0; i <= 16; i++) { const u = i / 16, xx = lerp(-xs(ys) + 0.02, xs(ys) - 0.02, u); sup.push([xx, ys + Math.sin(u * 9 + T * 5) * 0.008 * ola * 2]); }
  const Pl = [...sup, [fw - 0.02, 0.48], [-fw + 0.02, 0.48]];
  const atras = [
    { P: Pv, c: true, w: 3, color: C.hoja, relleno: "plano", papel: true, doble: false, sinLapiz: true, a: 0.9 },
    { P: Pl, c: true, color: liq, relleno: "los dos", w: 3.5, col: C.azulTinta, doble: false, a: 0.95 },
  ], delante = [
    { P: Pv, c: true, w: 5.5 },
    { P: [[-bw + 0.07, -0.4], [-fw + 0.08, 0.3]], w: 3, grafito: true, doble: false },
    { P: [[-fw + 0.03, 0.44], [fw - 0.03, 0.44]], w: 3, doble: false, grafito: true },
  ];
  if (!solo) dibu([...atras, ...delante], x, y, s, { ...o, key });
  else if (solo === "atras") dibu(atras, x, y, s, { ...o, key });
  else {
    if (dib >= 0.7) { const g = S.g; g.save(); g.globalAlpha = 0.3 * tramo(dib, 0.7, 1); g.fillStyle = liq; g.beginPath(); Pl.map(m).forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py))); g.closePath(); g.fill(); g.restore(); grafito(sup.map(m), { key: key + "sup", w: 3.5, col: C.azulTinta, a: 0.9 * tramo(dib, 0.7, 1), amp: 1 }); }
    dibu(delante, x, y, s, { ...o, key: key + "d", lapiz: false });
  }
  const [lx, ly] = m([-xs(ys), ys]), [rx] = m([xs(ys), ys]);
  return { y: ly, x0: lx, x1: rx };
}
// una superficie de agua (un mar, un estanque, una piscina): la línea de olas de x0 a x1 en y, y el agua hasta y1
//   o: ola (0..1), p (0..1: se dibuja la línea y luego se llena), color, key
export function agua(x0, y, x1, y1, o = {}) {
  const p = o.p ?? 1, key = o.key ?? "agua", T = aDos(S.t), ola = o.ola ?? 0.5, n = Math.max(12, Math.round((x1 - x0) / 30)), P = [];
  if (p <= 0) return y;
  for (let i = 0; i <= n; i++) { const u = i / n; P.push([lerp(x0, x1, u), y + Math.sin(u * n * 0.9 + T * 4) * 9 * ola]); }
  const fp = tramo(p, 0.45, 1);
  if (fp > 0) { garabato([...P, [x1, y1], [x0, y1]], o.color ?? C.agua, { key: key + "g", part: fp, base: 0.45, gap: 13, ang: -0.15 }); }
  tinta(P, { w: 4.5, col: C.azulTinta, key: key + "l", part: clamp(p / 0.5), doble: false, amp: 1.2 });
  if (fp >= 1) for (let i = 0; i < 3; i++) { const yy = y + (y1 - y) * (0.3 + i * 0.22), xx = lerp(x0, x1, 0.18 + i * 0.27); grafito([[xx, yy], [xx + 60, yy]], { key: key + "r" + i, w: 2.6, col: C.azulTinta, a: 0.6, pasadas: 1 }); }
  return y;
}

// ---------- el tiempo en un calendario ----------
// la hoja de un calendario de taco (un día, una fecha, un plazo). (x, y): el centro; s: lo que mide de ancho.
//   o: dia (texto grande, «12»), mes (texto de la banda, «marzo»), banda (color), protagonista (la banda en terracota),
//      cruz (0..1: una equis roja que tacha el día), alto (proporción, 1,1 por defecto)
export function calendario(x, y, s, o = {}) {
  const key = o.key ?? "cal", dib = o.dib ?? 1, a = o.alto ?? 1.1, top = -a / 2;
  dibu([
    { P: rect(-0.5, top, 1, a, 0.04, 0), c: true, w: 6, color: C.hoja, relleno: "plano", papel: true },
    { P: rect(-0.5, top, 1, 0.26, 0.04, 0), c: true, w: 5, color: o.protagonista ? C.terracota : o.banda ?? C.rojoSuave, relleno: "los dos", trama: { gap: 9, a: 0.35 } },
    { P: [[0.38, top + 0.26], [0.5, top + 0.26], [0.5, -top], [0.38, -top]], c: true, w: 3, doble: false, trama: { gap: 9, a: 0.25 }, sinLapiz: true },
    { P: rect(-0.28, top - 0.08, 0.07, 0.18, 0.03, 0), c: true, w: 4, color: C.gris, relleno: "plano", papel: true },
    { P: rect(0.21, top - 0.08, 0.07, 0.18, 0.03, 0), c: true, w: 4, color: C.gris, relleno: "plano", papel: true },
  ], x, y, s, { ...o, key });
  const m = aMundo(x, y, s, o.rot), rv = tramo(dib, 0.75, 1);
  if (o.mes) { const [mx, my] = m([0, top + 0.18]); rotulo(o.mes, mx, my, s * 0.12, { align: "center", col: C.hoja, peso: 0.11, revela: rv, key: key + "m" }); }
  if (o.dia != null) { const [dx, dy] = m([-0.06, top + 0.26 + (a - 0.26) * 0.72]); rotulo(String(o.dia), dx, dy, s * 0.48, { align: "center", peso: 0.12, revela: rv, key: key + "d" }); }
  if (o.cruz) { const [x0, y0] = m([-0.36, top + 0.36]), [x1, y1] = m([0.3, -top - 0.08]); tinta([[x0, y0], [x1, y1]], { w: 8, col: C.rojo, key: key + "x1", part: clamp(o.cruz * 2), doble: false }); tinta([[x1, y0], [x0, y1]], { w: 8, col: C.rojo, key: key + "x2", part: clamp(o.cruz * 2 - 1), doble: false }); }
}

// ---------- el programa que trabaja: un engranaje ----------
// (x, y): el centro; s: el diámetro. o: dientes (9), vel (vueltas por segundo, con signo; gira a dos), fase, color,
//   protagonista. Dos engranajes que engranan: el segundo con vel = -vel * dientes1 / dientes2 y fase de medio diente.
export function engranaje(x, y, s, o = {}) {
  const n = o.dientes ?? 9, ang = (o.fase ?? 0) + TAU * (o.vel ?? 0.15) * aDos(S.t), P = [];
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * TAU + ang, d = TAU / n;
    for (const [f, r] of [[0, 0.39], [0.18, 0.39], [0.28, 0.5], [0.56, 0.5], [0.66, 0.39], [0.84, 0.39]]) P.push([Math.cos(a0 + f * d) * r, Math.sin(a0 + f * d) * r]);
  }
  dibu([
    { P, c: true, w: 5, color: prot(o, C.gris), relleno: "los dos", papel: true, trama: { gap: 9, a: 0.35 }, luz: true },
    { P: lazo(0, 0, 0.13, 0.13, 0.06), w: 4.5, color: C.papel, relleno: "plano", papel: true, doble: false },
  ], x, y, s, { ...o, key: o.key ?? "eng" });
}

// ---------- teclas y teclado ----------
// una tecla grande (intro, espacio, una letra): (x, y) el centro; s el ancho. o: texto, pulsa (0..1: baja y vuelve),
//   ancho (proporción alto/ancho, 0,62), protagonista (en terracota: la tecla que importa), color
export function tecla(x, y, s, o = {}) {
  const key = o.key ?? "tecla", dib = o.dib ?? 1, h = o.alto ?? 0.62, pz = o.pulsa ? Math.sin(Math.PI * clamp(o.pulsa)) : 0, dy = 0.07 * pz;
  dibu([
    { P: rect(-0.5, -h / 2 + 0.06, 1, h, 0.12, 0), c: true, w: 5, color: C.gris, relleno: "plano", papel: true, trama: { gap: 9, a: 0.4 } },
    { P: rect(-0.42, -h / 2 + dy, 0.84, h - 0.16, 0.1, 0), c: true, w: 5, color: prot(o, C.hoja), relleno: o.protagonista ? "los dos" : "plano", papel: true },
  ], x, y, s, { ...o, key });
  if (o.texto && dib > 0.75) rotulo(o.texto, x, y + s * (dy + 0.03), s * Math.min(0.26, 0.9 / Math.max(1, o.texto.length * 0.5)), { align: "center", revela: tramo(dib, 0.75, 1), key: key + "t", peso: 0.1 });
  if (pz > 0.3) for (const sg of [-1, 1]) tinta([[x + sg * s * 0.58, y - s * 0.1], [x + sg * s * 0.7, y - s * 0.16]], { w: 4, key: key + "pz" + sg, doble: false });
}
// un teclado: filas de teclas en un solo «pinta» (barato). (x, y): el centro; s: el ancho. o: destaca (índice de la
//   tecla en terracota, la de abajo a la derecha es «intro»), pulsa (0..1, la destacada)
export function teclado(x, y, s, o = {}) {
  const key = o.key ?? "tecl", filas = [11, 11, 10, 7], h = 0.36, capas = [{ P: rect(-0.5, -h / 2, 1, h, 0.04, 0), c: true, w: 5, color: C.gris, relleno: "los dos", papel: true, trama: { gap: 10, a: 0.3 } }];
  let idx = 0, dest = null;
  filas.forEach((nf, f) => {
    const kw = 0.84 / 11, y0 = -h / 2 + 0.035 + f * 0.075, x0 = -0.46 + f * 0.012;
    for (let i = 0; i < nf; i++) {
      const ancho = f === 3 && i === 3 ? kw * 4.6 : kw * 0.86, xx = f === 3 && i > 3 ? x0 + (i + 3.6) * kw : x0 + i * kw;
      const pr = idx === o.destaca ? Math.sin(Math.PI * clamp(o.pulsa ?? 0)) * 0.012 : 0;
      const P = rect(xx, y0 + pr, ancho, 0.06, 0.012, 0);
      capas.push(idx === o.destaca ? (dest = { P, c: true, w: 3.5, color: C.terracota, relleno: "plano", doble: false }) : { P, c: true, w: 2.6, doble: false, color: C.hoja, relleno: "plano", sinLapiz: true });
      idx++;
    }
  });
  dibu(capas, x, y, s, { ...o, key });
  return dest;
}

// ---------- herramientas de montar ----------
// todas: (x, y) el centro, s el largo, o.rot el giro (0: horizontal, la punta a la derecha), o.protagonista
export function destornillador(x, y, s, o = {}) {
  dibu([
    { P: [[0.05, -0.025], [0.44, -0.02], [0.5, 0], [0.44, 0.02], [0.05, 0.025]], c: true, w: 4, color: C.gris, relleno: "plano", papel: true, doble: false },
    { P: [[-0.5, -0.07], [0.02, -0.08], [0.07, -0.05], [0.07, 0.05], [0.02, 0.08], [-0.5, 0.07]], c: true, w: 5, color: prot(o, C.salvia), relleno: "los dos", papel: true, trama: { gap: 8, a: 0.35 } },
    { P: [[-0.4, -0.03], [-0.05, -0.03]], w: 3, grafito: true, doble: false },
  ], x, y, s, { ...o, key: o.key ?? "dest" });
}
export function martillo(x, y, s, o = {}) {
  dibu([
    { P: [[-0.5, -0.04], [0.28, -0.035], [0.28, 0.035], [-0.5, 0.04]], c: true, w: 5, color: prot(o, C.madera), relleno: "los dos", papel: true, trama: { gap: 9, a: 0.3 } },
    { P: [[0.22, -0.2], [0.42, -0.2], [0.42, 0.14], [0.34, 0.2], [0.22, 0.2]], c: true, w: 5.5, color: C.gris, relleno: "los dos", papel: true, trama: { gap: 8, a: 0.45 } },
  ], x, y, s, { ...o, key: o.key ?? "mart" });
}
// la llave Allen: una L de hierro
export function llave(x, y, s, o = {}) {
  dibu([{ P: [[-0.5, -0.04], [0.3, -0.04], [0.38, 0.0], [0.38, 0.34], [0.3, 0.34], [0.3, 0.04], [-0.5, 0.04]], c: true, w: 4.5, color: prot(o, C.mina), relleno: "plano", papel: true, doble: false }], x, y, s, { ...o, key: o.key ?? "llave" });
}
// un tornillo (de pie: la cabeza arriba). Varios tornillos: varias llamadas con key distinta
export function tornillo(x, y, s, o = {}) {
  dibu([
    { P: [[-0.07, -0.3], [0.07, -0.3], [0.06, 0.42], [0, 0.5], [-0.06, 0.42]], c: true, w: 3.5, color: C.gris, relleno: "plano", papel: true, doble: false },
    { P: [[-0.2, -0.5], [0.2, -0.5], [0.2, -0.36], [0.12, -0.3], [-0.12, -0.3], [-0.2, -0.36]], c: true, w: 4, color: prot(o, C.gris), relleno: "plano", papel: true, doble: false },
    ...[0, 1, 2, 3, 4].map((i) => ({ P: [[-0.07, -0.2 + i * 0.13], [0.07, -0.15 + i * 0.13]], w: 2.5, doble: false, sinLapiz: true })),
  ], x, y, s, { ...o, key: o.key ?? "torn" });
}

// ---------- un mueble de montar ----------
// una estantería: dos laterales, un fondo con trama, sus baldas y, si o.libros, cosas encima. (x, y): el centro del
//   suelo (la base); s: el alto. o: baldas (4), inclina (radianes: se tuerce como un paralelogramo; 0,1 se ve torcido),
//   ancho (0,62), libros (true), suelta (índice de una balda que cuelga de un lado), color, protagonista
export function estanteria(x, y, s, o = {}) {
  const key = o.key ?? "est", nb = o.baldas ?? 4, w = o.ancho ?? 0.62, inc = o.inclina ?? 0, gr = 0.045;
  const sh = (px, py) => [px - py * Math.tan(inc), py];   // la base queda en el suelo; arriba se va de lado
  const P = (pts) => pts.map(([a, b]) => sh(a, b));
  const col = prot(o, C.madera), capas = [
    { P: P([[-w / 2, -1], [w / 2, -1], [w / 2, 0], [-w / 2, 0]]), c: true, w: 3, color: C.carton, relleno: "plano", papel: true, trama: { gap: 11, a: 0.25, ang: 0.6 }, doble: false },
    { P: P([[-w / 2 - gr, -1], [-w / 2, -1], [-w / 2, 0], [-w / 2 - gr, 0]]), c: true, w: 5, color: col, relleno: "los dos", papel: true, trama: { gap: 8, a: 0.35 } },
    { P: P([[w / 2, -1], [w / 2 + gr, -1], [w / 2 + gr, 0], [w / 2, 0]]), c: true, w: 5, color: col, relleno: "los dos", papel: true, trama: { gap: 8, a: 0.4 } },
  ];
  for (let i = 0; i < nb; i++) {
    const yy = -1 + (i / (nb - 1)) * (1 - 0.04), cae = o.suelta === i ? 0.16 : 0;
    capas.push({ P: P([[-w / 2, yy], [w / 2, yy + cae], [w / 2, yy + cae + 0.04], [-w / 2, yy + 0.04]]), c: true, w: 4.5, color: col, relleno: "plano", papel: true });
  }
  if (o.libros !== false) {
    const L = [[-0.25, 0.05, 0.19, C.azul], [-0.19, 0.045, 0.16, C.salvia], [-0.14, 0.05, 0.2, C.rosa], [0.1, 0.06, 0.15, C.lila]];
    const yb = -1 + (1 / (nb - 1)) * 0.96 * 1;
    L.forEach(([lx, lw, lh, lc]) => capas.push({ P: P([[lx, yb - lh], [lx + lw, yb - lh], [lx + lw, yb], [lx, yb]]), c: true, w: 3.5, color: lc, relleno: "plano", papel: true, doble: false }));
  }
  dibu(capas, x, y, s, { ...o, key });
}
void RNG; void garabato;
