// objetos.js: las formas base con volumen (cubo, cilindro, esfera, losa) y unas cuantas cosas de todos los días
// hechas con ellas. Las cosas son MODELOS de cómo se construye algo nuevo: una caja de cartón es un cubo con su
// cinta; una taza, un cilindro con un asa; una casa, un cubo con un tejado. Lo que el kit no tenga se hace igual
// (mira GUIA.md, «Cómo se dibuja algo nuevo»).
// La luz viene de arriba a la izquierda: la cara de arriba es la más clara, la de la derecha la más oscura y la
// sombra cae en el suelo abajo a la derecha, siempre rayada.
import { C, S, TAU, EZ, azar, clamp, lerp, tramo, claro, oscuro, alfa, mezcla, forma, solido, trazo, elipse, rrect, caja, arco, remuestrea, sombraSuelo, luzSuave, material, bbox } from "./tinta.js";
import { tubo } from "./figuras.js";
import { letras } from "./texto.js";
import { exterior } from "./fondos.js";
import { chispa, tacha } from "./senales.js";

// ---------------------------------------------------------------- formas base
// cubo: la cara de delante con su esquina de arriba a la izquierda en (x, y), ancho w, alto h y fondo d (hacia arriba
// a la derecha). Sirve para cajas, muebles, edificios, electrodomésticos, ladrillos, bloques de datos.
// o: tapa (color de la tapa), lado (color del lado), sombra (true), key, w (grosor de línea)
export function cubo(x, y, w, h, d, color, o = {}) {
  const dx = d * 0.55, dy = -d * 0.45, key = o.key || "cubo", lw = o.w ?? 4;
  if (o.sombra !== false) forma([[x + 10, y + h], [x + w, y + h], [x + w + dx, y + h + dy], [x + w + dx + d * 0.5, y + h + 18], [x + w * 0.3 + d * 0.5, y + h + 30]], { relleno: "rgba(58,36,23,0.15)", linea: false, key: key + "ss", tex: [{ k: "trama", a: 0.8, gap: 5, al: 0.5 }] });
  const lado = remuestrea([[x + w, y], [x + w + dx, y + dy], [x + w + dx, y + h + dy], [x + w, y + h]], true, 30);
  const tapa = remuestrea([[x, y], [x + dx, y + dy], [x + w + dx, y + dy], [x + w, y]], true, 30);
  if (d > 0) {
    solido(lado, o.lado || oscuro(color, 0.18), { key: key + "l", w: lw, desde: 0, hasta: 0.8, hondo: 0.7 });
    solido(tapa, o.tapa || claro(color, 0.3), { key: key + "t", w: lw, hondo: 0, desde: 0.7, liso: true });
  }
  solido(caja(x, y, w, h), color, { key: key + "f", w: lw, hondo: o.hondo ?? 0.3 });
  return { frente: [x, y, w, h], tapa: [x + dx / 2, y + dy / 2], dx, dy };
}
// cilindro: centro de la base en (cx, y), radio rx y alto h (botes, tazas, latas, vasos, columnas, monedas de canto)
// o: tapa (color), abierto (se ve por dentro: tazas, vasos), sombra
export function cilindro(cx, y, rx, h, color, o = {}) {
  const ry = o.ry ?? rx * 0.3, top = y - h, key = o.key || "cil", lw = o.w ?? 4;
  if (o.sombra !== false) sombraSuelo(cx + rx * 0.35, y + ry * 0.35, rx * 1.15, ry * 1.2, key + "ss");
  const cuerpo = [...remuestrea([[cx - rx, top], [cx - rx, y]], false, 20), ...elipse(cx, y, rx, ry, 0, 24, Math.PI, 0).slice(1, -1), ...remuestrea([[cx + rx, y], [cx + rx, top]], false, 20)];
  const dens = (px) => clamp(((px - cx) / rx + 0.15) / 0.95);
  solido(cuerpo, color, { key: key + "c", w: lw, dens, hondo: 0.6 });
  const tapa = elipse(cx, top, rx, ry, 0, 32);
  if (o.abierto) {
    solido(tapa, oscuro(color, 0.3), { key: key + "a", w: lw, dens: (px, py) => clamp(1 - (py - top + ry) / (ry * 2)), hondo: 0.8 });
    return { top, ry };
  }
  solido(tapa, o.tapa || claro(color, 0.3), { key: key + "t", w: lw, hondo: 0, liso: true });
  return { top, ry };
}
// esfera: brillo arriba a la izquierda, sombra abajo a la derecha (pelotas, frutas, planetas, gotas, cabezas de algo)
export function esfera(cx, cy, r, color, o = {}) {
  const key = o.key || "esf", hx = cx - r * 0.4, hy = cy - r * 0.4;
  if (o.sombra !== false) sombraSuelo(cx + r * 0.3, cy + r * 0.95, r * 0.9, r * 0.22, key + "ss");
  const dens = (px, py) => clamp((Math.hypot(px - hx, py - hy) / (r * 1.7) - 0.25) / 0.6);
  solido(elipse(cx, cy, r, r, 0, 48), color, { key, w: o.w ?? 4, dens, hondo: 0.6 });
  forma(elipse(hx + r * 0.05, hy + r * 0.02, r * 0.2, r * 0.12, -0.7, 16), { relleno: "rgba(255,252,240,0.75)", linea: false, key: key + "b" });
}
// losa: un rectángulo redondeado con grosor (tableros, tarjetas, móviles tumbados, baldas, botones grandes)
export function losa(x, y, w, h, grosor, color, o = {}) {
  const key = o.key || "losa", r = o.r ?? 18;
  solido(rrect(x, y + grosor, w, h, r), oscuro(color, 0.25), { key: key + "g", w: o.w ?? 4, hondo: 0.6 });
  solido(rrect(x, y, w, h, r), color, { key, w: o.w ?? 4, hondo: o.hondo ?? 0.25 });
}

// ---------------------------------------------------------------- cosas de todos los días (modelos)
// caja de cartón (un paquete, una mudanza, un envío): cubo de color cartón con su cinta. abre: de 0 a 1, las solapas
export function carton(x, y, w, h, d, o = {}) {
  const col = o.color || "#c99a62", key = o.key || "cart";
  const c = cubo(x, y, w, h, d, col, { key, ...o });
  const dx = c.dx, dy = c.dy;
  // la cinta: por la tapa y bajando por delante
  forma(remuestrea([[x + w * 0.44, y], [x + w * 0.44 + dx, y + dy], [x + w * 0.56 + dx, y + dy], [x + w * 0.56, y]], true, 20), { relleno: "#e8cf9a", key: key + "ct", w: 2.5 });
  forma(caja(x + w * 0.44, y, w * 0.12, h * 0.32), { relleno: "#e8cf9a", key: key + "cf", w: 2.5, tex: [{ k: "trama", a: 1.2, gap: 6, al: 0.25 }] });
  if (o.texto) letras(o.texto, x + w / 2, y + h * 0.7, Math.min(64, w * 0.14), { alinea: "centro", key: key + "tx", color: oscuro(col, 0.6) });
}
// taza (de café, de té): cilindro abierto con asa, café dentro y vaho si humea
export function taza(x, y, s = 160, o = {}) {
  const col = o.color || "#f2ede2", key = o.key || "taza", rx = s * 0.42, h = s * 0.8;
  solido(tubo(arco(x + rx * 0.95, y - h * 0.5, h * 0.27, -Math.PI * 0.45, Math.PI * 0.45, 14, 1.1), s * 0.065), col, { key: key + "as", hondo: 0.4 });
  const { top, ry } = cilindro(x, y, rx, h, col, { key, abierto: true });
  forma(elipse(x, top + ry * 0.25, rx * 0.86, ry * 0.7, 0, 28), { relleno: o.bebida || "#6e4128", key: key + "cf", w: 2, tex: [{ k: "cruzada", c: "#2e170b", al: 0.35, gap: 5 }] });
  if (o.vaho !== false) for (let i = 0; i < 3; i++) { const P = []; for (let k = 0; k <= 10; k++) P.push([x - s * 0.2 + i * s * 0.2 + Math.sin(k * 0.8 + S.t * 3 + i) * s * 0.06, top - s * 0.15 - k * s * 0.08]); trazo(P, { w: 3, color: "rgba(58,36,23,0.45)", key: key + "v" + i }); }
}
// planta en maceta: hojas que se mecen un poco
export function planta(x, y, s = 300, o = {}) {
  const key = o.key || "pla", R = azar(key), hojas = o.hojas ?? 7;
  for (let i = 0; i < hojas; i++) {
    const a = -Math.PI / 2 + lerp(-1.1, 1.1, i / (hojas - 1)) + R.n(0.15) + Math.sin(S.t * 1.6 + i) * 0.04, L = s * R.r(0.55, 0.8);
    const bx = x + Math.cos(a) * L * 0.55, by = y - s * 0.42 + Math.sin(a) * L * 0.55;
    const P = elipse(bx, by, L * 0.5, L * 0.17, a, 28);
    solido(P, i % 2 ? C.verde : mezcla(C.verde, C.verdeC, 0.4), { key: key + "h" + i, hondo: 0.3, w: 3.5 });
    trazo([[x + Math.cos(a) * L * 0.1, y - s * 0.42 + Math.sin(a) * L * 0.1], [x + Math.cos(a) * L * 0.95, y - s * 0.42 + Math.sin(a) * L * 0.95]], { w: 2, key: key + "n" + i, alfa: 0.7 });
  }
  const m = s * 0.5;
  sombraSuelo(x + m * 0.2, y + 6, m * 0.6, m * 0.12, key + "ss");
  solido([[x - m * 0.5, y - m * 0.85], [x + m * 0.5, y - m * 0.85], [x + m * 0.38, y], [x - m * 0.38, y]], o.maceta || C.terracota, { key: key + "m", hondo: 0.4 });
  solido(caja(x - m * 0.56, y - m * 0.98, m * 1.12, m * 0.18), oscuro(o.maceta || C.terracota, 0.08), { key: key + "mb", hondo: 0.3 });
}
// ventana con su marco de madera y lo de fuera dentro (cielo, sol, colinas). o: noche, fuera (una función propia)
export function ventana(x, y, w, h, o = {}) {
  const key = o.key || "ven", g = S.g, mc = o.marco || C.madera;
  solido(caja(x - 18, y - 18, w + 36, h + 36), mc, { key: key + "mc", hondo: 0.3 });
  g.save(); forma(caja(x, y, w, h), { linea: false, key: key + "cl" }); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.save(); g.translate(x, y); g.scale(w / 1080, h / 1500);
  if (o.fuera) o.fuera(); else if (o.noche) { g.fillStyle = C.marino2; g.fillRect(-100, -100, 1300, 1800); for (let i = 0; i < 14; i++) { const R = azar(key + "st", i); g.fillStyle = C.blanco; g.fillRect(R.r(0, 1080), R.r(0, 1100), 6, 6); } }
  else exterior({ horizonte: 1050, sol: [700, 640, 150], key: key + "ex" });
  g.restore();
  // el reflejo del cristal
  forma([[x + w * 0.1, y + h], [x + w * 0.55, y], [x + w * 0.7, y], [x + w * 0.25, y + h]], { relleno: "rgba(255,255,255,0.12)", linea: false, key: key + "re", tex: [{ k: "lapiz", c: "#ffffff", al: 0.35, per: 120, a: -1.1 }] });
  g.restore();
  trazo(caja(x, y, w, h), { cerrado: true, w: 4, key: key + "bo" });
  solido(caja(x + w / 2 - 8, y, 16, h), mc, { key: key + "mv", hondo: 0.2, w: 3 });
  solido(caja(x, y + h / 2 - 8, w, 16), mc, { key: key + "mh", hondo: 0.2, w: 3 });
  solido(caja(x - 34, y + h + 14, w + 68, 26), mc, { key: key + "al", hondo: 0.4 });
}
// reloj de pared. hora: [h, m] o, si no, las agujas van solas (gira: vueltas del minutero por segundo)
export function reloj(x, y, r = 120, o = {}) {
  const key = o.key || "rel", g = S.g;
  sombraSuelo(x + r * 0.15, y + r * 0.15, r * 1.02, r * 1.02, key + "ss", { al: 0.35 });
  solido(elipse(x, y, r, r, 0, 48), o.aro || C.terracota, { key: key + "a", hondo: 0.4 });
  solido(elipse(x, y, r * 0.82, r * 0.82, 0, 48), C.papel, { key: key + "e", hondo: 0.1, liso: true });
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; trazo([[x + Math.cos(a) * r * 0.66, y + Math.sin(a) * r * 0.66], [x + Math.cos(a) * r * (i % 3 ? 0.74 : 0.78), y + Math.sin(a) * r * (i % 3 ? 0.74 : 0.78)]], { w: i % 3 ? 3 : 5, key: key + "m" + i, amt: 0.5 }); }
  const [hh, mm] = o.hora || [10, 10 + S.t * 60 * (o.gira ?? 0.25)];
  const am = (mm / 60) * TAU - Math.PI / 2, ah = ((hh % 12) / 12 + mm / 720) * TAU - Math.PI / 2;
  trazo([[x, y], [x + Math.cos(ah) * r * 0.42, y + Math.sin(ah) * r * 0.42]], { w: 8, key: key + "h", amt: 0.5 });
  trazo([[x, y], [x + Math.cos(am) * r * 0.64, y + Math.sin(am) * r * 0.64]], { w: 5, key: key + "mi", amt: 0.5 });
  g.fillStyle = C.tinta; g.beginPath(); g.arc(x, y, 8, 0, TAU); g.fill();
}
// lámpara de techo: cable, pantalla y su cono de luz cálida
export function lampara(x, y, s = 260, o = {}) {
  const key = o.key || "lam", col = o.color || C.verde;
  trazo([[x, y - s * 3], [x, y]], { w: 3, key: key + "ca" });
  if (o.encendida !== false) luzSuave([[x - s * 0.3, y + s * 0.4], [x + s * 0.3, y + s * 0.4], [x + s * 1.3, y + s * 3.4], [x - s * 1.3, y + s * 3.4]], "#fff1b8", key + "lu", 0.55);
  solido(elipse(x, y + s * 0.42, s * 0.18, s * 0.12, 0, 18), o.encendida !== false ? C.amarilloC : C.gris, { key: key + "bo", hondo: 0, liso: true });
  solido([[x - s * 0.14, y], [x + s * 0.14, y], [x + s * 0.48, y + s * 0.42], [x - s * 0.48, y + s * 0.42]], col, { key, hondo: 0.5 });
}
// bombilla (una idea, la luz, la energía): encendida, amarilla y con su chispazo; apagada, de cristal
export function bombilla(x, y, s = 240, o = {}) {
  const key = o.key || "bom", on = o.encendida ?? 1;
  if (on > 0) chispa(x, y - s * 0.12, s * 0.62, s * 0.95, { k: 0.55, n: 12, w: 6, key: key + "r", color: C.amarilloO });
  const P = [...elipse(x, y - s * 0.12, s * 0.42, s * 0.42, 0, 30, Math.PI * 0.72, Math.PI * 2.28), [x + s * 0.2, y + s * 0.3], [x - s * 0.2, y + s * 0.3]];
  solido(P, on > 0 ? mezcla(C.amarilloC, C.amarillo, 0.5) : "#e9eef0", { key, hondo: 0.2, desde: 0.5 });
  trazo([[x - s * 0.1, y + s * 0.25], [x - s * 0.06, y - s * 0.05], [x, y + s * 0.04], [x + s * 0.06, y - s * 0.05], [x + s * 0.1, y + s * 0.25]], { w: 3, key: key + "fi", color: on > 0 ? C.naranjaO : C.grisO });
  for (let i = 0; i < 3; i++) solido(rrect(x - s * 0.21, y + s * (0.3 + i * 0.09), s * 0.42, s * 0.09, s * 0.03), C.gris, { key: key + "ro" + i, hondo: 0.4 });
  solido(elipse(x, y + s * 0.6, s * 0.09, s * 0.05, 0, 12), C.tinta, { key: key + "pu", liso: true });
}
// moneda con su símbolo. o: simbolo ("€"), color, giro (radianes: gira sobre su eje vertical; 0 de frente, PI/2 de
// canto: la cara se estrecha y se ve el canto acanalado; de PI/2 a 3PI/2, el revés), tumbada (de 0,2 a 0,6: echada
// en una mesa, vista en perspectiva, con su grosor hacia abajo)
export function moneda(x, y, r = 90, o = {}) {
  const key = o.key || "mon", col = o.color || C.amarillo, g = S.g, gr = r * 0.15;
  if (o.tumbada) {
    const ry = r * o.tumbada;
    solido([[x - r, y], [x - r, y + gr], ...elipse(x, y + gr, r, ry, 0, 24, Math.PI, 0), [x + r, y]], oscuro(col, 0.3), { key: key + "cg", hondo: 0.6 });
    solido(elipse(x, y, r, ry, 0, 40), col, { key, hondo: 0.25 });
    trazo(elipse(x, y, r * 0.78, ry * 0.78, 0, 40), { cerrado: true, w: 3, key: key + "i", alfa: 0.8 });
    g.save(); g.translate(x, y); g.scale(1, o.tumbada); letras(o.simbolo ?? "€", 0, r * 0.36, r, { alinea: "centro", color: oscuro(col, 0.55), key: key + "s" }); g.restore();
    return;
  }
  const giro = o.giro ?? 0, cs = Math.cos(giro), sn = Math.sin(giro), sx = Math.abs(cs);
  // el canto: una banda entre la cara y su copia desplazada hacia el lado que se ve
  const e = Math.max(r * 0.08, gr * Math.abs(sn)) * (sn >= 0 ? 1 : -1);
  const rx = Math.max(r * 0.02, r * sx);
  const atras = elipse(x + e, y + r * 0.04, rx, r, 0, 40);
  solido(atras, oscuro(col, 0.35), { key: key + "c", hondo: 0.5 });
  if (Math.abs(e) > r * 0.06) {
    solido([[x, y - r], [x + e, y - r + r * 0.04], [x + e, y + r + r * 0.04], [x, y + r]], oscuro(col, 0.28), { key: key + "cb", hondo: 0.6 });
    for (let i = 1; i < 10; i++) { const yy = y - r + (2 * r * i) / 10; trazo([[x, yy], [x + e, yy + r * 0.004]], { w: 2, key: key + "ac" + i, alfa: 0.6, amt: 0.4 }); }
  }
  if (rx < r * 0.06) return;
  solido(elipse(x, y, rx, r, 0, 40), col, { key, hondo: 0.35 });
  trazo(elipse(x, y, rx * 0.78, r * 0.78, 0, 40), { cerrado: true, w: 3, key: key + "i", alfa: 0.8 });
  g.save(); g.translate(x, y); g.scale(sx, 1);
  letras(cs >= 0 ? (o.simbolo ?? "€") : (o.reves ?? "1"), 0, r * 0.36, r, { alinea: "centro", color: oscuro(col, 0.55), key: key + "s" });
  g.restore();
}
// una pila de monedas de canto (ahorro, precio, coste): n monedas, la de arriba con su cara
export function pilaMonedas(x, y, r = 80, n = 5, o = {}) {
  const col = o.color || C.amarillo, h = r * 0.2, key = o.key || "pila";
  sombraSuelo(x + r * 0.35, y + 8, r * 1.15, r * 0.3, key + "ss");
  for (let i = 0; i < n; i++) cilindro(x + (i % 2 ? 3 : -3), y - i * h, r, h, col, { key: key + i, sombra: false, ry: r * 0.32 });
  const top = y - n * h;
  trazo(elipse(x + (n % 2 ? 3 : -3) - 6, top, r * 0.72, r * 0.22, 0, 30), { cerrado: true, w: 2.5, key: key + "cr", alfa: 0.7 });
}
// mesa de frente (con sus patas): tablero de madera y lo que se ponga encima va en y - grosor
export function mesa(x, y, w, h = 300, o = {}) {
  const col = o.color || C.madera, key = o.key || "mesa", gr = o.grosor ?? 44;
  sombraSuelo(x + w / 2 + 40, y + h + 6, w * 0.55, 26, key + "ss");
  for (const px of [x + 30, x + w - 70]) solido(caja(px, y + gr - 4, 40, h - gr + 4), oscuro(col, 0.12), { key: key + "p" + px, hondo: 0.5 });
  cubo(x, y, w, gr, o.fondo ?? 60, col, { key, sombra: false });
}
// libro cerrado (de canto o de frente): tapa de color, lomo y páginas rayadas
export function libro(x, y, w, h, color = C.rojo, o = {}) {
  const key = o.key || "lib", d = o.grueso ?? w * 0.22;
  cubo(x, y, w, h, d, color, { key, tapa: "#f6efdd", lado: "#efe4c9", sombra: o.sombra });
  forma(remuestrea([[x + w, y], [x + w + d * 0.55, y - d * 0.45], [x + w + d * 0.55, y + h - d * 0.45], [x + w, y + h]], true, 20), { linea: false, key: key + "pg", tex: [{ k: "trama", a: -0.69, gap: 4, al: 0.45, w: 1 }] });
  solido(caja(x, y, w * 0.12, h), oscuro(color, 0.2), { key: key + "lo", hondo: 0.3 });
  if (o.titulo) letras(o.titulo, x + w * 0.56, y + h * 0.35, Math.min(48, w * 0.16), { alinea: "centro", color: claro(color, 0.8), key: key + "ti" });
}
// puerta con su marco; abre: de 0 (cerrada) a 1 (abierta: se ve la luz de dentro)
export function puerta(x, y, w, h, o = {}) {
  const key = o.key || "pue", col = o.color || C.rojo, k = clamp(o.abre ?? 0);
  solido(caja(x - 24, y - 24, w + 48, h + 24), o.marco || C.crema, { key: key + "m", hondo: 0.3 });
  forma(caja(x, y, w, h), { relleno: o.dentro || "#fff1c9", key: key + "in", tex: [{ k: "lapiz", c: "#ffe9a8", al: 0.6, per: 300 }] });
  const ww = w * (1 - 0.82 * k), sk = h * 0.06 * k;
  const P = remuestrea([[x, y], [x + ww, y + sk], [x + ww, y + h - sk], [x, y + h]], true, 30);
  solido(P, col, { key, hondo: 0.4 });
  if (k < 0.7) {
    for (const [py, ph] of [[0.08, 0.36], [0.52, 0.4]]) trazo(remuestrea([[x + ww * 0.15, y + h * py + sk * 0.5], [x + ww * 0.85, y + h * py + sk * 0.5], [x + ww * 0.85, y + h * (py + ph) - sk * 0.5], [x + ww * 0.15, y + h * (py + ph) - sk * 0.5]], true, 30), { cerrado: true, w: 3, key: key + "pa" + py, alfa: 0.8 });
    esfera(x + ww * 0.82, y + h * 0.5, 14, C.amarillo, { key: key + "po", sombra: false, w: 3 });
  }
}
// casa (un hogar, una tienda, un destino): cubo con tejado, puerta y ventanas
export function casa(x, y, w, h, o = {}) {
  const key = o.key || "casa", col = o.color || C.crema, d = o.fondo ?? w * 0.45;
  const c = cubo(x, y, w, h, d, col, { key, sombra: o.sombra });
  const tj = o.tejado || C.rojo, alto = h * 0.55;
  solido(remuestrea([[x - 24, y + 4], [x + w / 2, y - alto], [x + w + 24, y + 4]], true, 30), tj, { key: key + "tj", hondo: 0.3 });
  solido(remuestrea([[x + w / 2, y - alto], [x + w / 2 + c.dx, y - alto + c.dy], [x + w + 24 + c.dx, y + 4 + c.dy], [x + w + 24, y + 4]], true, 30), oscuro(tj, 0.2), { key: key + "tl", hondo: 0.6, desde: 0 });
  solido(caja(x + w * 0.38, y + h * 0.5, w * 0.24, h * 0.5), o.puerta || C.verdeO, { key: key + "pu", hondo: 0.4 });
  for (const vx of [x + w * 0.1, x + w * 0.7]) { solido(caja(vx, y + h * 0.2, w * 0.2, h * 0.25), C.cieloC, { key: key + "v" + vx, hondo: 0.2 }); trazo([[vx + w * 0.1, y + h * 0.2], [vx + w * 0.1, y + h * 0.45]], { w: 3, key: key + "vv" + vx }); }
}
// árbol: tronco y copa de bultos verdes
export function arbol(x, y, s = 500, o = {}) {
  const key = o.key || "arb", col = o.color || C.verde;
  sombraSuelo(x + s * 0.12, y + 4, s * 0.32, s * 0.06, key + "ss");
  solido([[x - s * 0.05, y], [x - s * 0.035, y - s * 0.5], [x + s * 0.035, y - s * 0.5], [x + s * 0.06, y]], C.maderaO, { key: key + "t", hondo: 0.5 });
  const R = azar(key);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + R.n(0.3), rr = s * R.r(0.17, 0.24); solido(elipse(x + Math.cos(a) * s * 0.17, y - s * 0.66 + Math.sin(a) * s * 0.13, rr, rr * 0.9, 0, 28), i % 2 ? col : mezcla(col, C.verdeC, 0.35), { key: key + "c" + i, hondo: 0.4 }); }
  solido(elipse(x, y - s * 0.68, s * 0.22, s * 0.2, 0, 28), mezcla(col, C.verdeC, 0.2), { key: key + "cc", hondo: 0.3 });
}

// ---------------------------------------------------------------- muebles
// estantería abierta de madera en tres cuartos: laterales, techo, base, fondo y baldas. (x, yb): la esquina de abajo a
// la izquierda (los pies en el suelo); w, h, d (fondo). o: baldas (3), color, fondoColor, inclina (radianes: se tuerce
// sobre la pata de la derecha), comba (px: la balda de en medio se descuelga por la derecha), cajon (de 0 a 1: un cajón
// abajo, abierto lo que diga; null sin cajón), llega(i) (de 0 a 1: la pieza i cae a su sitio; 0 fondo, 1 laterales,
// 2.. baldas, para montarla; caen desde caida px más arriba, 280), sobre(i, x, y, w) (lo que va encima de cada balda), key.
// Devuelve las y de las baldas (lo de encima se apoya en ellas).
export function estanteria(x, yb, w, h, d = 70, o = {}) {
  const col = o.color || "#e2b06f", key = o.key || "est", g = S.g, n = o.baldas ?? 3, lat = Math.max(26, w * 0.09), y0 = yb - h;
  // caida: desde cuánto más arriba cae cada pieza al montarse (poco: lo que cae no debe cruzar el subtítulo)
  const caida = o.caida ?? 280, llega = o.llega || (() => 1), cae = (k, dy) => (k >= 1 ? 0 : (1 - EZ.rebote(k)) * dy);
  const dx = d * 0.55, dy = -d * 0.45;
  if (o.sombra !== false) sombraSuelo(x + w * 0.6 + dx, yb + 8, w * 0.62, 26, key + "ss");
  g.save();
  if (o.inclina) { g.translate(x + w, yb); g.rotate(o.inclina); g.translate(-x - w, -yb); }
  const hueco = (h - lat * 2) / n, base = o.cajon != null ? 1 : 0, ys = [];
  for (let i = 1; i <= n - 1 + (base ? 0 : 0); i++) ys.push(y0 + lat + hueco * i);
  // el fondo, más oscuro (está en sombra)
  const kf = llega(0);
  if (kf > 0) solido(caja(x + lat + dx * 0.9, y0 + dy * 0.9 - cae(kf, caida * 0.8), w - 2 * lat, h - lat), oscuro(o.fondoColor || col, 0.12), { key: key + "fo", hondo: 0.8, desde: 0.1 });
  // las baldas (de atrás adelante: la tapa y el canto)
  ys.forEach((yy, i) => {
    const k = llega(2 + i); if (k <= 0) return;
    const c = i === Math.floor((ys.length - 1) / 2) ? (o.comba ?? 0) : 0, dd = -cae(k, caida);
    const y1 = yy + dd;
    solido(remuestrea([[x + lat, y1], [x + lat + dx, y1 + dy], [x + w - lat + dx, y1 + dy + c * 0.6], [x + w - lat, y1 + c]], true, 30), claro(col, 0.3), { key: key + "bt" + i, hondo: 0, liso: true, desde: 0.7 });
    solido(remuestrea([[x + lat, y1], [x + w - lat, y1 + c], [x + w - lat, y1 + c + 26], [x + lat, y1 + 26]], true, 30), col, { key: key + "bc" + i, hondo: 0.35 });
    if (o.sobre && k >= 1) { g.save(); if (c) { g.translate(x + lat, y1); g.rotate(Math.atan2(c, w - 2 * lat)); g.translate(-x - lat, -y1); } o.sobre(i, x + lat, y1 + dy * 0.5, w - 2 * lat); g.restore(); }
  });
  // el cajón de abajo
  if (o.cajon != null && llega(2 + ys.length) > 0) {
    const ab = clamp(o.cajon) * 90, cy = yb - lat - hueco + 16, ch = hueco - 30;
    if (ab > 2) solido(remuestrea([[x + lat + 10, cy + ab * 0.2], [x + lat + 10 + dx, cy + dy + ab * 0.2], [x + w - lat - 10 + dx, cy + dy + ab * 0.2], [x + w - lat - 10, cy + ab * 0.2]], true, 30), oscuro(col, 0.3), { key: key + "cd", hondo: 0.8 });
    cubo(x + lat + 10, cy + ab * 0.2, w - 2 * lat - 20, ch, Math.min(ab, 60), col, { key: key + "cj", sombra: false });
    solido(rrect(x + w / 2 - 50, cy + ab * 0.2 + ch * 0.4, 100, 24, 12), C.grisO, { key: key + "ti", hondo: 0.3, w: 3 });
  }
  // los laterales, el techo y la base
  const kl = llega(1);
  if (kl > 0) {
    const dl = -cae(kl, caida * 1.1);
    cubo(x, y0 + dl, lat, h, d, col, { key: key + "li", sombra: false });
    cubo(x + w - lat, y0 + dl, lat, h, d, col, { key: key + "ld", sombra: false });
    cubo(x, y0 + dl, w, lat, d, col, { key: key + "te", sombra: false });
    cubo(x + lat, yb - lat + dl, w - 2 * lat, lat, 0, oscuro(col, 0.05), { key: key + "ba", sombra: false });
  }
  g.restore();
  return ys;
}
// silla de madera en tres cuartos (de frente y un poco de lado): asiento, cuatro patas y respaldo de dos travesaños.
// (x, yb): la pata de delante a la izquierda en el suelo; s: el alto total (el asiento queda a s * 0,5).
// o: color, cojin (color o nada), dir (1: el respaldo atrás a la derecha; -1, a la izquierda), key. Devuelve la y del asiento
export function silla(x, yb, s = 520, o = {}) {
  const col = o.color || C.madera, key = o.key || "sil", w = s * 0.5, d = s * 0.42, ya = yb - s * 0.5, gr = s * 0.05, pl = s * 0.045;
  const dx = d * 0.55, dy = -d * 0.45;
  sombraSuelo(x + w * 0.6 + dx * 0.5, yb + 6, w * 0.75, 22, key + "ss");
  // las patas de atrás y el respaldo (detrás del asiento)
  solido(caja(x + w - pl + dx, ya + dy, pl, yb - ya - dy * 0.2), oscuro(col, 0.2), { key: key + "p3", hondo: 0.6 });
  for (const [px, k] of [[x + dx, "r1"], [x + w - pl + dx, "r2"]]) solido(caja(px, ya + dy - s * 0.5, pl, s * 0.5 + 4), col, { key: key + k, hondo: 0.45 });
  for (const [yy, k] of [[ya + dy - s * 0.46, "t1"], [ya + dy - s * 0.3, "t2"]]) cubo(x + dx, yy, w, s * 0.08, 14, col, { key: key + k, sombra: false });
  solido(caja(x + dx, ya + dy, pl, yb - ya - dy * 0.3), oscuro(col, 0.2), { key: key + "p4", hondo: 0.6 });
  // el asiento y las patas de delante
  cubo(x, ya, w, gr, d, col, { key: key + "as", sombra: false });
  if (o.cojin) solido(remuestrea([[x + 14, ya - 4], [x + 14 + dx, ya + dy - 2], [x + w - 14 + dx, ya + dy - 2], [x + w - 14, ya - 4], [x + w - 20, ya - 22], [x + 20, ya - 22]], true, 20), o.cojin, { key: key + "co", hondo: 0.3 });
  for (const [px, k] of [[x, "p1"], [x + w - pl, "p2"]]) solido(caja(px, ya + gr, pl, yb - ya - gr), col, { key: key + k, hondo: 0.45 });
  return ya;
}

// ---------------------------------------------------------------- herramientas y cosas de mano
// una herramienta de mano: "destornillador" | "martillo" | "llave" | "boligrafo" | "nivel". (x, y): por donde se coge;
// s: el largo en px; ang: hacia dónde apunta la punta (radianes, 0 = derecha). o: color (el mango), burbuja (en el
// nivel: de -1 a 1, lo descentrada que va), key. Para que una persona la coja: persona({ enMano: { der: (x, y, a) =>
// K.herramienta("martillo", x, y, 300, a) } })
export function herramienta(tipo, x, y, s = 300, ang = 0, o = {}) {
  const g = S.g, key = o.key || "her" + tipo, u = s / 100, col = o.color || (tipo === "boligrafo" ? C.cieloO : tipo === "nivel" ? C.amarillo : C.terracota);
  g.save(); g.translate(x, y); g.rotate(ang);
  const R = (x0, y0, w, h, r = 2) => rrect(x0 * u, y0 * u, w * u, h * u, r * u);
  if (tipo === "destornillador") {
    solido(R(36, -2.2, 56, 4.4, 2), C.gris, { key: key + "va", hondo: 0.5, w: 3 });
    solido([[90 * u, -2.2 * u], [99 * u, -0.8 * u], [99 * u, 0.8 * u], [90 * u, 2.2 * u]], C.grisO, { key: key + "pu", hondo: 0.5, w: 3 });
    solido(R(-12, -8, 50, 16, 7), col, { key, hondo: 0.35 });
    for (let i = 0; i < 4; i++) trazo([[(-4 + i * 10) * u, -5 * u], [(-4 + i * 10) * u, 5 * u]], { w: 2.5, key: key + "e" + i, alfa: 0.6 });
    solido(R(34, -6, 6, 12, 1.5), C.grisO, { key: key + "vi", hondo: 0.4, w: 3 });
  } else if (tipo === "martillo") {
    solido(tubo([[-22 * u, 0], [74 * u, 0]], 4.5 * u, 3.6 * u), C.madera, { key: key + "ma", hondo: 0.4 });
    solido(R(-22, -5.5, 26, 11, 4), col, { key: key + "pu", hondo: 0.35 });
    solido([[68 * u, -10 * u], [86 * u, -10 * u], [88 * u, -26 * u], [96 * u, -26 * u], [98 * u, 16 * u], [84 * u, 18 * u], [84 * u, 10 * u], [68 * u, 10 * u]], C.gris, { key: key + "ca", hondo: 0.6 });
  } else if (tipo === "llave") {
    solido(R(-20, -5, 92, 10, 4), C.gris, { key: key + "cu", hondo: 0.5 });
    solido([[70 * u, -12 * u], [100 * u, -14 * u], [100 * u, -4 * u], [88 * u, -4 * u], [88 * u, 4 * u], [100 * u, 4 * u], [100 * u, 14 * u], [70 * u, 12 * u]], C.gris, { key: key + "bo", hondo: 0.6 });
    trazo(elipse(-12 * u, 0, 3 * u, 3 * u, 0, 14), { cerrado: true, w: 3, key: key + "ag" });
  } else if (tipo === "boligrafo") {
    solido([[86 * u, -3.6 * u], [99 * u, -0.6 * u], [99 * u, 0.6 * u], [86 * u, 3.6 * u]], C.crema, { key: key + "pu", hondo: 0.4, w: 3 });
    solido(R(-14, -4, 102, 8, 3.5), col, { key, hondo: 0.35, w: 3.5 });
    solido(R(-14, -4.6, 26, 9.2, 3.5), oscuro(col, 0.2), { key: key + "ca", hondo: 0.3, w: 3.5 });
    solido(R(-10, -8, 22, 3.4, 1.5), C.gris, { key: key + "cl", hondo: 0.3, w: 2.5 });
  } else if (tipo === "nivel") {
    losa(-50 * u, -9 * u, 100 * u, 18 * u, 4 * u, col, { key, r: 3 * u });
    solido(rrect(-14 * u, -5.5 * u, 28 * u, 11 * u, 5 * u), "#cfe8b8", { key: key + "v", hondo: 0.2, w: 3 });
    trazo([[-5 * u, -5.5 * u], [-5 * u, 5.5 * u]], { w: 2.5, key: key + "m1" }); trazo([[5 * u, -5.5 * u], [5 * u, 5.5 * u]], { w: 2.5, key: key + "m2" });
    solido(elipse(clamp(o.burbuja ?? 0, -1, 1) * 9 * u, 0, 3.4 * u, 2.6 * u, 0, 16), "#f4fbe9", { key: key + "b", hondo: 0, liso: true, w: 2.5 });
  }
  g.restore();
}

// ---------------------------------------------------------------- papel con algo dentro
// una foto de papel (polaroid, cromo, recuerdo): marco crema con el pie más ancho y un paisajito dentro (o lo que
// dibuje dentro(x, y, w, h), recortado). o: rot, s (escala: salta), n (el tinte del paisaje: 0..8), pie (texto a mano)
export function foto(cx, cy, w = 300, h = 360, o = {}) {
  const s = o.s ?? 1; if (s <= 0.01) return;
  const g = S.g, key = o.key || "foto" + (o.n ?? 0);
  g.save(); g.translate(cx, cy); g.rotate(o.rot ?? 0); g.scale(s, s);
  forma(rrect(-w / 2 + 12, -h / 2 + 16, w, h, 8), { relleno: "rgba(58,36,23,0.22)", linea: false, key: key + "ss", tex: [{ k: "trama", a: 0.8, gap: 5, al: 0.5 }] });
  solido(rrect(-w / 2, -h / 2, w, h, 8), C.papel, { key: key + "p", hondo: 0, liso: true, w: 3.5 });
  const m = w * 0.07, pw = w - 2 * m, ph = h - m - h * 0.2, px = -pw / 2, py = -h / 2 + m;
  g.save(); g.beginPath(); g.rect(px, py, pw, ph); g.clip();
  if (o.dentro) o.dentro(px, py, pw, ph);
  else {
    const T = [[C.cieloC, C.verde], [C.rosaC, C.naranja], [C.amarilloC, C.turquesa], [C.malvaC, C.verdeO], [C.naranjaC, C.rojo], [C.cieloC, C.malva], [C.verdeC, C.amarilloO], [C.rosaC, C.turquesa], [C.amarilloC, C.rojo]];
    const [cie, col] = T[(o.n ?? 0) % T.length];
    forma(caja(px - 4, py - 4, pw + 8, ph + 8), { relleno: cie, linea: false, key: key + "c", tex: [{ k: "lapiz", c: claro(cie, 0.4), al: 0.5, per: 120 }] });
    solido(elipse(px + pw * 0.4, py + ph * 1.08, pw * 0.75, ph * 0.5, 0, 24), col, { key: key + "h", hondo: 0.3, w: 2.5 });
    solido(elipse(px + pw * 0.75, py + ph * 0.3, ph * 0.13, ph * 0.13, 0, 16), C.amarillo, { key: key + "so", liso: true, w: 2 });
  }
  g.restore();
  trazo(caja(px, py, pw, ph), { cerrado: true, w: 2.5, key: key + "bo" });
  if (o.pie) letras(o.pie, 0, h / 2 - h * 0.06, Math.min(44, h * 0.12), { alinea: "centro", tipo: "nota", key: key + "pie" });
  g.restore();
}
// la hoja de un calendario: la franja de color con el mes, las anillas y el día en grande. arranca (de 0 a 1): la hoja
// se va volando arriba a la derecha y deja ver la siguiente (siguiente). Con rejilla: true es el mes entero, una
// rejilla de días que se van tachando (tachados: cuántos, puede ir con decimales para que el último se vaya tachando).
// o: dia, mes, color, arranca, siguiente, rejilla, dias (30), tachados, key
export function calendario(x, y, w = 420, h = 460, o = {}) {
  const g = S.g, key = o.key || "cal", col = o.color || C.rojo;
  sombraSuelo(x + w * 0.62, y + h + 14, w * 0.55, 24, key + "ss", { al: 0.4 });
  cubo(x, y, w, h, 26, C.crema, { key: key + "cu", sombra: false, lado: "#e2d4b4", tapa: "#f4ead2" });
  const hoja = (dia, k, kk) => {
    solido(caja(x + 12, y + 12, w - 24, h - 24), "#fbf5e6", { key: key + "h" + kk, hondo: 0.1, liso: true });
    solido(caja(x + 12, y + 12, w - 24, h * 0.24), col, { key: key + "f" + kk, hondo: 0.3 });
    if (o.mes) letras(o.mes, x + w / 2, y + 12 + h * 0.17, h * 0.12, { alinea: "centro", color: C.papel, key: key + "m" + kk });
    if (o.rejilla) {
      const n = o.dias ?? 30, cols = 7, filas = Math.ceil(n / cols), cw = (w - 60) / cols, ch = (h * 0.68 - 30) / filas, x0 = x + 30, y0 = y + h * 0.3;
      for (let i = 0; i < n; i++) {
        const cx = x0 + (i % cols) * cw, cy = y0 + Math.floor(i / cols) * ch;
        letras(String(i + 1), cx + cw / 2, cy + ch * 0.68, Math.min(ch, cw) * 0.5, { alinea: "centro", key: key + "d" + i, peso: 400 });
        const t = clamp((o.tachados ?? 0) - i);
        if (t > 0) tacha(cx + cw * 0.15, cy + ch * 0.18, cx + cw * 0.85, cy + ch * 0.85, { frac: t, w: 4, key: key + "x" + i, doble: true });
      }
    } else if (dia != null) {
      letras(String(dia), x + w / 2, y + h * 0.78, h * 0.42, { alinea: "centro", key: key + "n" + kk });
    }
    for (let i = 0; i < 4; i++) solido(elipse(x + w * (0.2 + i * 0.2), y + 12, 11, 17, 0, 14), C.gris, { key: key + "a" + kk + i, hondo: 0.5, w: 3 });
  };
  const k = clamp(o.arranca ?? 0);
  hoja(k > 0 ? (o.siguiente ?? "") : o.dia, 0, "atras");
  if (k > 0 && k < 1) {
    const e = EZ.entra(k);
    g.save(); g.translate(x + w / 2 + e * 620, y + h / 2 - e * 520 + Math.sin(k * 3) * 30); g.rotate(e * 0.9); g.translate(-x - w / 2, -y - h / 2);
    hoja(o.dia, 0, "dela"); g.restore();
  }
}
