// pantallas.js: pantallas e interfaz a plumilla. Un monitor, un portátil o un móvil son un marco oscuro con su pantalla;
// lo de dentro (contenido) se dibuja recortado a la pantalla con las mismas piezas: app(), lineas(), boton(),
// terminal(), aviso(), cursor(). Dos maneras de pantalla:
//   clara   papel y tinta, como un boceto de una app (lo normal: se lee y es del look)
//   noche   marino con líneas pervinca y letras que brillan: «dentro de la máquina» (código, datos, lo que no se ve)
// No se dibujan logos ni apps de marcas reales: una app es una ventana con su título.
import { C, S, TAU, EZ, azar, clamp, tramo, claro, oscuro, alfa, forma, solido, trazo, elipse, rrect, caja, salta, remuestrea } from "./tinta.js";
import { letras, mono, ancho } from "./texto.js";

const MARCO = "#2b2a33";
function pantalla(x, y, w, h, o, key) {
  const g = S.g, noche = o.noche;
  forma(rrect(x, y, w, h, o.r ?? 10), { relleno: noche ? C.marino2 : (o.fondo || "#fbf7ee"), key: key + "pa", w: 3, linea: noche ? C.pervincaO : C.tinta, tex: noche ? [] : [{ k: "lapiz", c: "#ffffff", al: 0.5, per: 300 }] });
  if (o.contenido) { g.save(); g.beginPath(); g.roundRect(x, y, w, h, o.r ?? 10); g.clip(); o.contenido(x, y, w, h); g.restore(); }
  // el reflejo, una banda de lápiz blanco en diagonal
  g.save(); g.beginPath(); g.roundRect(x, y, w, h, o.r ?? 10); g.clip();
  forma([[x + w * 0.62, y], [x + w * 0.78, y], [x + w * 0.3, y + h], [x + w * 0.14, y + h]], { relleno: "rgba(255,255,255,0.05)", linea: false, key: key + "re", tex: [{ k: "lapiz", c: "#ffffff", al: noche ? 0.12 : 0.3, per: 200, a: -1.2 }] });
  g.restore();
}
// monitor de mesa con su pie. o: contenido(x, y, w, h), noche, fondo. Devuelve el rectángulo de la pantalla
export function monitor(x, y, w, h, o = {}) {
  const key = o.key || "mon", b = Math.max(18, w * 0.035);
  solido([[x + w * 0.42, y + h], [x + w * 0.58, y + h], [x + w * 0.62, y + h + h * 0.22], [x + w * 0.38, y + h + h * 0.22]], C.gris, { key: key + "pie", hondo: 0.5 });
  solido(elipse(x + w / 2, y + h + h * 0.24, w * 0.22, h * 0.035, 0, 24), C.gris, { key: key + "ba", hondo: 0.3 });
  solido(rrect(x, y, w, h, 22), MARCO, { key: key + "m", hondo: 0.3 });
  pantalla(x + b, y + b, w - 2 * b, h - 2 * b, o, key);
  return [x + b, y + b, w - 2 * b, h - 2 * b];
}
// portátil abierto, de frente: pantalla y la base con el teclado rayado
export function portatil(x, y, w, h, o = {}) {
  const key = o.key || "por", b = Math.max(16, w * 0.03);
  solido([[x - w * 0.06, y + h], [x + w * 1.06, y + h], [x + w * 1.12, y + h + h * 0.13], [x - w * 0.12, y + h + h * 0.13]], C.gris, { key: key + "base", hondo: 0.4 });
  forma([[x + w * 0.02, y + h + 6], [x + w * 0.98, y + h + 6], [x + w * 1.02, y + h + h * 0.08], [x - w * 0.02, y + h + h * 0.08]], { relleno: "#9e998e", key: key + "tec", w: 2, tex: [{ k: "trama", a: 0, gap: 7, al: 0.5 }, { k: "trama", a: Math.PI / 2, gap: 22, al: 0.5 }] });
  solido(rrect(x, y, w, h, 18), MARCO, { key: key + "m", hondo: 0.3 });
  pantalla(x + b, y + b, w - 2 * b, h - 2 * b, o, key);
  return [x + b, y + b, w - 2 * b, h - 2 * b];
}
// móvil de pie (de frente). o: contenido, noche, rot (inclinado). Devuelve el rectángulo de la pantalla
export function movil(x, y, w, h, o = {}) {
  const key = o.key || "mov", g = S.g, b = w * 0.05;
  g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(o.rot ?? 0); g.translate(-x - w / 2, -y - h / 2);
  forma(rrect(x + 16, y + 22, w, h, w * 0.14), { relleno: "rgba(58,36,23,0.18)", linea: false, key: key + "ss", tex: [{ k: "trama", a: 0.8, gap: 5, al: 0.5 }] });
  solido(rrect(x, y, w, h, w * 0.14), o.color || MARCO, { key: key + "m", hondo: 0.3 });
  pantalla(x + b, y + b * 1.2, w - 2 * b, h - 2.4 * b, { ...o, r: w * 0.1 }, key);
  forma(rrect(x + w * 0.38, y + b * 1.6, w * 0.24, w * 0.05, w * 0.025), { relleno: MARCO, key: key + "no", w: 2 });
  g.restore();
  return [x + b, y + b * 1.2, w - 2 * b, h - 2.4 * b];
}
// una ventana de app: barra de título con tres puntos y su título, y el cuerpo. Devuelve el rectángulo del cuerpo
export function app(x, y, w, h, o = {}) {
  const key = o.key || "app", noche = o.noche, bh = o.barra ?? Math.max(54, h * 0.09);
  forma(rrect(x + 10, y + 14, w, h, 18), { relleno: "rgba(58,36,23,0.18)", linea: false, key: key + "ss", tex: [{ k: "trama", a: 0.8, gap: 5, al: 0.5 }] });
  forma(rrect(x, y, w, h, 18), { relleno: noche ? C.marino2 : "#fbf7ee", key: key + "cu", w: 4, linea: noche ? C.pervinca : C.tinta, tex: noche ? [] : [{ k: "lapiz", c: "#efe3c8", al: 0.5, per: 200 }] });
  S.g.save(); S.g.beginPath(); S.g.roundRect(x, y, w, h, 18); S.g.clip();
  forma(caja(x - 4, y - 4, w + 8, bh + 4), { relleno: noche ? "#20234d" : (o.color || C.cieloC), linea: false, key: key + "ba", tex: [{ k: "lapiz", c: noche ? C.pervincaO : C.cielo, al: 0.45, per: 120 }] });
  S.g.restore();
  trazo([[x, y + bh], [x + w, y + bh]], { w: 3, key: key + "li", color: noche ? C.pervinca : C.tinta });
  [C.rojoC, C.amarillo, C.verdeC].forEach((c, i) => solido(elipse(x + 34 + i * 34, y + bh / 2, 10, 10, 0, 14), c, { key: key + "p" + i, w: 2.5, hondo: 0, liso: true }));
  if (o.titulo) mono(o.titulo, x + 140, y + bh / 2 + 12, Math.min(34, bh * 0.5), { color: noche ? C.pervinca : C.tinta, key: key + "t" });
  return [x + 24, y + bh + 24, w - 48, h - bh - 48];
}
// líneas de texto de relleno (lo que hay escrito y no hace falta leer): n líneas que se escriben (frac de 0 a 1)
export function lineas(x, y, w, n = 4, o = {}) {
  const sep = o.sep ?? 46, R = azar("lin", o.key || "l");
  for (let i = 0; i < n; i++) {
    const k = tramo((o.frac ?? 1) * n, i, i + 1), lw = w * (i === n - 1 ? 0.55 : R.r(0.72, 1));
    trazo([[x, y + i * sep], [x + lw, y + i * sep]], { w: o.grosor ?? 9, color: o.color || "rgba(58,36,23,0.35)", frac: k, key: (o.key || "l") + i, amt: 1.2 });
  }
}
// un botón: pastilla de color con su texto. pulsado: de 0 a 1 (baja y se oscurece)
export function boton(x, y, w, h, texto, o = {}) {
  const key = o.key || "bot", p = clamp(o.pulsado ?? 0), col = o.color || C.terracota;
  forma(rrect(x + 6, y + 10, w, h, h / 2), { relleno: oscuro(col, 0.45), key: key + "s", w: 3.5 });
  solido(rrect(x + p * 5, y + p * 8, w, h, h / 2), p > 0.5 ? oscuro(col, 0.12) : col, { key, w: 3.5, hondo: 0.2 });
  letras(texto, x + w / 2 + p * 5, y + h * 0.66 + p * 8, o.size ?? h * 0.44, { alinea: "centro", color: o.tinta || C.papel, key: key + "t" });
}
// terminal: líneas de texto de máquina que se teclean una tras otra desde t0 (vel: letras por segundo).
// lista: textos; las que empiezan por "$ " son órdenes (blanco), las demás, respuestas (cian). Siempre de noche.
// o: size, vel, fin (el segundo en que termina de teclearse todo: si se da, manda sobre vel), caja (false: sin su caja,
// para ponerlo dentro de la pantalla de un monitor o un portátil), borde, respuesta (color), key
export function terminal(x, y, w, h, lista, t, t0, o = {}) {
  const key = o.key || "ter", size = o.size ?? 36, sep = size * 1.55;
  let vel = o.vel ?? 28;
  if (o.fin != null) { const letrasO = lista.filter((l) => l.startsWith("$ ")).reduce((a, l) => a + l.length, 0), pausas = lista.reduce((a, l) => a + (l.startsWith("$ ") ? 0.25 : 0.27), 0); vel = letrasO / Math.max(0.2, o.fin - t0 - pausas); }
  if (o.caja !== false) forma(rrect(x, y, w, h, 18), { relleno: C.marino2, key: key + "f", w: 4, linea: o.borde || C.tinta });
  let tt = t0, ult = null;
  lista.forEach((l, i) => {
    const orden = l.startsWith("$ "), dur = orden ? l.length / vel : 0.15, n = Math.floor(clamp((t - tt) / dur) * l.length);
    if (t >= tt) { mono(l, x + 30, y + 30 + size + i * sep, size, { color: orden ? C.blanco : (o.respuesta || C.cian), cuantas: n, key: key + i }); ult = [i, n, l]; }
    tt += dur + (orden ? 0.25 : 0.12);
  });
  if (ult && Math.floor(S.t * 2.5) % 2 === 0) { const [i, n, l] = ult; const cw = ancho("M", size, "mono"); S.g.fillStyle = C.brillo; S.g.fillRect(x + 30 + Math.min(n, l.length) * cw + 4, y + 30 + i * sep + size * 0.2, size * 0.55, size * 0.95); }
}
// una sola orden grande que se teclea entre t0 y t1, con su cursor de bloque (parpadea cuando acaba). Para una
// pantalla en primer plano: «escribes esto». o: color, cursor (color), size
export function orden(texto, x, y, size, t, t0, t1, o = {}) {
  const n = Math.floor(clamp((t - t0) / Math.max(0.05, t1 - t0)) * texto.length);
  const w = mono(texto, x, y, size, { cuantas: n, color: o.color || C.blanco, key: o.key || "ord" });
  if (t < t1 || Math.floor(S.t * 2.5) % 2 === 0) { S.g.fillStyle = o.cursor || C.brillo; S.g.fillRect(x + w + 6, y - size * 0.78, size * 0.55, size * 0.95); }
  return w;
}
// un teclado visto de frente y un poco desde arriba (la fila de atrás más estrecha). (x, y): la esquina de arriba a la
// izquierda; w, h. o: pulsa { tecla: "intro" | "espacio" | [fila, columna], k } (de 0 a 1: la tecla baja),
// teclea (el segundo: las teclas bajan solas, como alguien que escribe), acento (color de intro), color, key.
// Devuelve tecla(nombre o [fila, col]) -> [x, y]: el centro de esa tecla (para poner ahí un dedo o un chispazo)
export function teclado(x, y, w, h, o = {}) {
  const key = o.key || "tec", filas = 4, cols = 12, g = S.g, cuerpo = o.color || "#a9a49a", tecla0 = "#f2ecdf";
  const encoge = 0.1, at = (f, c) => { const k = f / filas, ww = w * (1 - encoge * (1 - k)), x0 = x + (w - ww) / 2 + 20, yy = y + 18 + k * (h - 36); return [x0 + (ww - 40) * (c / cols), yy]; };
  // la caja del teclado y su grosor
  const P = [[x + w * encoge / 2, y], [x + w - w * encoge / 2, y], [x + w, y + h], [x, y + h]];
  solido(remuestrea([[x, y + h], [x + w, y + h], [x + w, y + h + 26], [x, y + h + 26]], true, 30), oscuro(cuerpo, 0.25), { key: key + "g", hondo: 0.6 });
  solido(remuestrea(P, true, 30), cuerpo, { key, hondo: 0.35 });
  const quad = (f0, c0, f1, c1) => { const a = at(f0, c0), b = at(f0, c1), c = at(f1, c1), d = at(f1, c0), m = 4; return [[a[0] + m, a[1] + m], [b[0] - m, b[1] + m], [c[0] - m, c[1] - m], [d[0] + m, d[1] - m]]; };
  const lista = [];
  for (let f = 0; f < filas; f++) for (let c = 0; c < cols; c++) {
    if (f === 3 && c >= 3 && c < 9) continue;
    if ((f === 1 || f === 2) && c >= 10) continue;
    lista.push({ n: [f, c], q: quad(f, c, f + 1, c + 1) });
  }
  lista.push({ n: "espacio", q: quad(3, 3, 4, 9) });
  lista.push({ n: "intro", q: quad(1, 10, 3, 12), acento: true });
  const pulsada = (t) => {
    const p = o.pulsa, mismo = (a, b) => (Array.isArray(a) && Array.isArray(b) ? a[0] === b[0] && a[1] === b[1] : a === b);
    let k = p && mismo(p.tecla, t.n) ? clamp(p.k ?? 1) : 0;
    if (o.teclea != null && Array.isArray(t.n)) { const i = t.n[0] * cols + t.n[1]; if (Math.floor(o.teclea * 9 + i * 1.7) % 11 === 0) k = Math.max(k, 0.8); }
    return k;
  };
  for (const t of lista) {
    const k = pulsada(t), baja = 7 * k, q = t.q;
    const col = t.acento ? (o.acento || C.amarilloC) : tecla0;
    const hondo = q.map(([px, py]) => [px, py + 9]);
    forma(remuestrea(hondo, true, 14), { relleno: oscuro(col, 0.35), key: key + "s" + t.n, w: 2.2 });
    solido(remuestrea(q.map(([px, py]) => [px, py + baja]), true, 14), k > 0.4 ? oscuro(col, 0.12) : col, { key: key + "k" + t.n, hondo: 0.1, w: 2.4, desde: 0.6, per: 260 });
    if (t.n === "intro") letras("intro", (q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2 + 12 + baja, Math.min(34, (q[1][0] - q[0][0]) * 0.32), { alinea: "centro", key: key + "it" });
  }
  return (n) => { const t = lista.find((e) => (Array.isArray(n) ? Array.isArray(e.n) && e.n[0] === n[0] && e.n[1] === n[1] : e.n === n)); if (!t) return [x + w / 2, y + h / 2]; const q = t.q; return [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2]; };
}
// la pastilla de un paso (una herramienta que se usa, una acción del sistema): «Leer(notas.txt)». Sale de un salto en t0.
export function pastilla(nombre, arg, x, y, t, t0, o = {}) {
  const size = o.size ?? 34, s = salta(t, t0); if (s <= 0) return;
  const g = S.g, cw = ancho("M", size, "mono"), texto = nombre + "(" + arg + ")", w = 80 + cw * texto.length, h = size * 1.75;
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(o.rot ?? -0.02);
  forma(rrect(5, 8, w, h, 16), { relleno: "rgba(58,36,23,0.3)", linea: false, key: "pash" + nombre });
  forma(rrect(0, 0, w, h, 16), { relleno: C.papel, key: "pas" + nombre, w: 3.5, tex: [{ k: "lapiz", c: "#e8d6b0", al: 0.6, per: 90 }] });
  g.beginPath(); g.arc(34, h / 2, 10, 0, TAU); g.fillStyle = o.punto || C.verde; g.fill(); g.lineWidth = 2.5; g.strokeStyle = C.tinta; g.stroke();
  mono(nombre, 56, h / 2 + size * 0.36, size, { key: "pn" + nombre });
  mono("(" + arg + ")", 56 + cw * nombre.length, h / 2 + size * 0.36, size, { color: "#8a5a3a", key: "pa" + nombre });
  g.restore();
}
// el puntero del ratón; clic: de 0 a 1 (un círculo que se abre al pulsar)
export function cursor(x, y, o = {}) {
  const s = o.s ?? 1, key = o.key || "cur";
  if (o.clic > 0 && o.clic < 1) trazo(elipse(x, y, 20 + 50 * EZ.sale(o.clic), 20 + 50 * EZ.sale(o.clic), 0, 30), { cerrado: true, w: 4, color: C.terracota, alfa: 1 - o.clic, key: key + "cl" });
  const P = [[0, 0], [0, 64], [16, 50], [28, 76], [40, 70], [28, 45], [48, 44]].map(([a, b]) => [x + a * s, y + b * s]);
  forma(P, { relleno: C.blanco, key, w: 4 });
}
// un aviso (notificación) que baja de un salto: icono redondo, título y una línea
export function aviso(x, y, w, titulo, t, t0, o = {}) {
  const s = salta(t, t0); if (s <= 0) return;
  const g = S.g, h = o.alto ?? 150, key = o.key || "avi";
  g.save(); g.translate(x + w / 2, y); g.scale(s, s); g.translate(-x - w / 2, -y);
  forma(rrect(x + 8, y + 12, w, h, 30), { relleno: "rgba(58,36,23,0.25)", linea: false, key: key + "s", tex: [{ k: "trama", a: 0.8, gap: 5, al: 0.5 }] });
  forma(rrect(x, y, w, h, 30), { relleno: C.papel, key, w: 4, tex: [{ k: "lapiz", c: "#e8d6b0", al: 0.5, per: 120 }] });
  solido(elipse(x + 70, y + h / 2, 40, 40, 0, 24), o.color || C.terracota, { key: key + "i", hondo: 0.2 });
  letras(o.icono ?? "!", x + 70, y + h / 2 + 18, 52, { alinea: "centro", color: C.papel, key: key + "ic" });
  letras(titulo, x + 132, y + h * 0.44, o.size ?? 44, { key: key + "t" });
  if (o.texto) letras(o.texto, x + 132, y + h * 0.78, (o.size ?? 44) * 0.72, { key: key + "x", peso: 400, color: oscuro(C.papel, 0.6) });
  g.restore();
}
