// Los dibujos de línea: las cosas de las que habla un vídeo de datos (un carrito, una tarjeta, un camión, un
// formulario...), dibujadas con la misma tinta y el mismo grosor que las gráficas, grandes y con un relleno de papel
// para que se levanten de la hoja. Cada uno se dibuja centrado en (0, 0) y mide unos «tam» píxeles de ancho.
// Se ponen en la hoja con enHoja: enHoja(g, cam, x, y, () => carrito(g, 200, { lleno: 1 })).
//
// Las opciones de siempre: color (la tinta: "tinta", "rojo"...), al (transparencia), relleno (el color de dentro).
import * as k from "#kit";
import { color, mezcla, tema } from "#estilos/papel/kit/paleta.js";

const col = (c) => tema[c] || c;
function pluma(g, s, c = "tinta", grosor = 9) {
  g.strokeStyle = col(c); g.fillStyle = col(c); g.lineWidth = grosor * s; g.lineCap = "round"; g.lineJoin = "round";
}
const linea = (g, pts) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.stroke(); };
// la sombra suave de algo de papel que se levanta de la hoja
function sombra(g, s, fuerza = 1) {
  g.shadowColor = `rgba(${tema.sombra},${(tema.oscuro ? 0.7 : 0.28) * fuerza})`; g.shadowBlur = 16 * s; g.shadowOffsetY = 8 * s;
}
const sinSombra = (g) => { g.shadowColor = "rgba(0,0,0,0)"; g.shadowBlur = 0; g.shadowOffsetY = 0; };

// Un carrito de la compra. lleno: de 0 a 1, las cajas van cayendo dentro (tres, una tras otra). cajas: el color de las
// cajas. vuelca: de 0 a 1, el carrito se vacía (las cajas saltan fuera y se van). marca: "si" (un check verde encima)
// o "no" (una cruz roja); uMarca: lo dibujada que está la marca.
export function carrito(g, tam = 200, { color: c = "tinta", lleno = 0, cajas = "ambar", al = 1, vuelca = 0, marca = null, uMarca = 1 } = {}) {
  const s = tam / 200;
  g.save(); g.globalAlpha *= al; g.scale(s, s);
  // las cajas de dentro, detrás de la rejilla de la cesta (caen desde arriba, una tras otra)
  const CAJAS = [[-30, 2, 58, 52, 0], [30, -6, 64, 66, 0.3], [-6, -46, 52, 44, 0.6]];
  for (const [cx, cy, w, h, d] of CAJAS) {
    const u = k.tramo(lleno, d, d + 0.4);
    if (u <= 0) continue;
    const caer = 1 - k.entra(u), v = vuelca > 0 ? k.tramo(vuelca, d * 0.5, d * 0.5 + 0.5) : 0;
    const y = cy - 220 * caer - 160 * v * v + 40 * v, x = cx + 120 * v, ang = 0.6 * v * (cx > 0 ? 1 : -1);
    g.save(); g.globalAlpha *= Math.min(1, u * 3) * (1 - v);
    g.translate(x, y); g.rotate(ang);
    sombra(g, 1, 0.8);
    k.redondo(g, -w / 2, -h / 2, w, h, 6); g.fillStyle = mezcla(cajas, "fondo", 0.15); g.fill(); sinSombra(g);
    pluma(g, 1, c, 7); g.stroke();
    g.lineWidth = 5; linea(g, [[-w / 2 + 8, -h / 2 + h * 0.32], [w / 2 - 8, -h / 2 + h * 0.32]]);
    g.restore();
  }
  // la cesta: el borde de arriba, el de abajo, el asa y la rejilla
  pluma(g, 1, c, 10);
  g.save(); g.globalAlpha *= 0.14; g.beginPath(); g.moveTo(-64, -38); g.lineTo(92, -38); g.lineTo(74, 26); g.lineTo(-44, 26); g.closePath(); g.fillStyle = col(c); g.fill(); g.restore();
  linea(g, [[-100, -72], [-76, -72], [-46, 26], [74, 26], [92, -38], [-64, -38]]);
  g.lineWidth = 6;
  for (const x of [-22, 6, 34, 60]) linea(g, [[x + (x + 46) * -0.06, -36], [x - (x + 46) * 0.05 + 4, 24]]);
  linea(g, [[-55, -6], [82, -6]]);
  // la barra de abajo y las ruedas
  g.lineWidth = 10;
  linea(g, [[-46, 26], [-36, 52], [80, 52]]);
  for (const x of [-20, 66]) { g.beginPath(); g.arc(x, 72, 13, 0, Math.PI * 2); g.fillStyle = tema.tarjeta; g.fill(); g.stroke(); }
  // la marca encima
  if (marca) {
    g.translate(70, -110);
    const mc = marca === "si" ? "verde" : "rojo";
    g.save(); sombra(g, 1, 0.8); g.beginPath(); g.arc(0, 0, 40 * k.entra(k.tramo(uMarca, 0, 0.4)), 0, Math.PI * 2); g.fillStyle = col(mc); g.fill(); g.restore();
    pluma(g, 1, "#ffffff", 9);
    if (marca === "si") tick(g, k.tramo(uMarca, 0.3, 1));
    else cruzUnit(g, k.tramo(uMarca, 0.3, 1));
  }
  g.restore();
}
function tick(g, u) {
  if (u <= 0) return;
  const pts = [[-17, 1], [-5, 14], [19, -13]], L1 = 17, L2 = 36, d = u * (L1 + L2);
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  if (d <= L1) g.lineTo(pts[0][0] + ((pts[1][0] - pts[0][0]) * d) / L1, pts[0][1] + ((pts[1][1] - pts[0][1]) * d) / L1);
  else { g.lineTo(pts[1][0], pts[1][1]); const f = (d - L1) / L2; g.lineTo(pts[1][0] + (pts[2][0] - pts[1][0]) * f, pts[1][1] + (pts[2][1] - pts[1][1]) * f); }
  g.stroke();
}
function cruzUnit(g, u) {
  const a = Math.min(1, u * 2), b = Math.max(0, u * 2 - 1), r = 14;
  if (a > 0) linea(g, [[-r, -r], [-r + 2 * r * a, -r + 2 * r * a]]);
  if (b > 0) linea(g, [[r, -r], [r - 2 * r * b, -r + 2 * r * b]]);
}

// Una marca suelta: check(g, tam, u, color) o cruz(g, tam, u, color), dibujándose con u (0 a 1), en un círculo.
export function check(g, tam = 80, u = 1, c = "verde", fondo = true) {
  const s = tam / 80; g.save(); g.scale(s, s);
  if (fondo) { sombra(g, 1, 0.8); g.beginPath(); g.arc(0, 0, 40 * k.entra(k.tramo(u, 0, 0.4)), 0, Math.PI * 2); g.fillStyle = col(c); g.fill(); sinSombra(g); pluma(g, 1, "#ffffff", 9); }
  else pluma(g, 1, c, 9);
  tick(g, k.tramo(u, 0.3, 1)); g.restore();
}
export function cruz(g, tam = 80, u = 1, c = "rojo", fondo = true) {
  const s = tam / 80; g.save(); g.scale(s, s);
  if (fondo) { sombra(g, 1, 0.8); g.beginPath(); g.arc(0, 0, 40 * k.entra(k.tramo(u, 0, 0.4)), 0, Math.PI * 2); g.fillStyle = col(c); g.fill(); sinSombra(g); pluma(g, 1, "#ffffff", 9); }
  else pluma(g, 1, c, 9);
  cruzUnit(g, k.tramo(u, 0.3, 1)); g.restore();
}

// Un ojo (mirar, las visitas). abre: de 0 a 1 (0 cerrado).
export function ojo(g, tam = 160, { color: c = "tinta", abre = 1, al = 1 } = {}) {
  const s = tam / 160; g.save(); g.globalAlpha *= al; g.scale(s, s); pluma(g, 1, c, 9);
  const h = 46 * Math.max(0.05, abre);
  g.beginPath(); g.moveTo(-78, 0); g.quadraticCurveTo(0, -h * 2, 78, 0); g.quadraticCurveTo(0, h * 2, -78, 0); g.closePath();
  g.fillStyle = tema.tarjeta; g.fill(); g.stroke();
  if (abre > 0.3) { g.save(); g.clip(); g.beginPath(); g.arc(0, 0, 30, 0, Math.PI * 2); g.fillStyle = col(c); g.fill(); g.beginPath(); g.arc(9, -9, 8, 0, Math.PI * 2); g.fillStyle = tema.tarjeta; g.fill(); g.restore(); }
  g.restore();
}

// Una tarjeta de crédito, con su chip y su banda.
export function tarjetaCredito(g, tam = 200, { color: c = "tinta", relleno = "azul", al = 1 } = {}) {
  const s = tam / 200; g.save(); g.globalAlpha *= al; g.scale(s, s);
  sombra(g, 1); k.redondo(g, -100, -64, 200, 128, 16); g.fillStyle = mezcla(relleno, "fondo", 0.2); g.fill(); sinSombra(g);
  pluma(g, 1, c, 9); g.stroke();
  g.fillStyle = col(c); g.fillRect(-100, -34, 200, 22);
  k.redondo(g, -76, 2, 40, 30, 6); g.fillStyle = tema.ambar; g.fill(); g.lineWidth = 5; g.stroke();
  g.lineWidth = 7; linea(g, [[-14, 40], [70, 40]]);
  g.restore();
}

// Un camión de reparto (el envío), mirando a la derecha. rueda: el giro de las ruedas (en vueltas).
export function camion(g, tam = 220, { color: c = "tinta", relleno = "fondo", al = 1, rueda = 0 } = {}) {
  const s = tam / 220; g.save(); g.globalAlpha *= al; g.scale(s, s);
  sombra(g, 1);
  k.redondo(g, -110, -70, 130, 104, 8); g.fillStyle = mezcla(relleno, "tarjeta", 0.3); g.fill();
  g.beginPath(); g.moveTo(26, -40); g.lineTo(76, -40); g.lineTo(106, -6); g.lineTo(106, 34); g.lineTo(26, 34); g.closePath(); g.fillStyle = tema.tarjeta; g.fill();
  sinSombra(g); pluma(g, 1, c, 9);
  k.redondo(g, -110, -70, 130, 104, 8); g.stroke();
  g.beginPath(); g.moveTo(26, -40); g.lineTo(76, -40); g.lineTo(106, -6); g.lineTo(106, 34); g.lineTo(26, 34); g.closePath(); g.stroke();
  g.lineWidth = 6; linea(g, [[40, -28], [70, -28], [88, -8], [40, -8], [40, -28]]);
  for (const x of [-70, 70]) {
    g.lineWidth = 9; g.beginPath(); g.arc(x, 44, 19, 0, Math.PI * 2); g.fillStyle = tema.tarjeta; g.fill(); g.stroke();
    g.lineWidth = 5; const a = rueda * Math.PI * 2; linea(g, [[x - Math.cos(a) * 9, 44 - Math.sin(a) * 9], [x + Math.cos(a) * 9, 44 + Math.sin(a) * 9]]);
  }
  g.restore();
}

// Un reloj: aguja: la hora en vueltas (0 a 1; gira si se le pasa t).
export function reloj(g, tam = 160, { color: c = "tinta", al = 1, aguja = 0.1 } = {}) {
  const s = tam / 160; g.save(); g.globalAlpha *= al; g.scale(s, s);
  sombra(g, 1); g.beginPath(); g.arc(0, 0, 74, 0, Math.PI * 2); g.fillStyle = tema.tarjeta; g.fill(); sinSombra(g);
  pluma(g, 1, c, 9); g.stroke();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.lineWidth = i % 3 ? 4 : 7; linea(g, [[Math.cos(a) * 58, Math.sin(a) * 58], [Math.cos(a) * 66, Math.sin(a) * 66]]); }
  const a1 = aguja * Math.PI * 2 - Math.PI / 2, a2 = aguja * 12 * Math.PI * 2 - Math.PI / 2;
  g.lineWidth = 9; linea(g, [[0, 0], [Math.cos(a1) * 34, Math.sin(a1) * 34]]);
  g.lineWidth = 7; linea(g, [[0, 0], [Math.cos(a2) * 52, Math.sin(a2) * 52]]);
  g.beginPath(); g.arc(0, 0, 8, 0, Math.PI * 2); g.fill();
  g.restore();
}

// Una persona (la cuenta, el cliente): cabeza y hombros. mas: true, con un «+» (crear una cuenta).
export function persona(g, tam = 160, { color: c = "tinta", al = 1, mas = false, relleno = "tarjeta" } = {}) {
  const s = tam / 160; g.save(); g.globalAlpha *= al; g.scale(s, s);
  sombra(g, 1);
  g.beginPath(); g.arc(-8, -30, 32, 0, Math.PI * 2); g.fillStyle = col(relleno); g.fill();
  g.beginPath(); g.moveTo(-70, 68); g.quadraticCurveTo(-68, 10, -8, 10); g.quadraticCurveTo(52, 10, 54, 68); g.closePath(); g.fill();
  sinSombra(g); pluma(g, 1, c, 9);
  g.beginPath(); g.arc(-8, -30, 32, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(-70, 68); g.quadraticCurveTo(-68, 10, -8, 10); g.quadraticCurveTo(52, 10, 54, 68); g.closePath(); g.stroke();
  if (mas) { g.lineWidth = 9; linea(g, [[58, -30], [58, 6]]); linea(g, [[40, -12], [76, -12]]); }
  g.restore();
}

// Un paquete (una caja de envío), con su cinta.
export function paquete(g, tam = 160, { color: c = "tinta", relleno = "ambar", al = 1 } = {}) {
  const s = tam / 160; g.save(); g.globalAlpha *= al; g.scale(s, s);
  const caraTop = [[-70, -30], [0, -62], [70, -30], [0, 2]], izq = [[-70, -30], [0, 2], [0, 74], [-70, 42]], der = [[0, 2], [70, -30], [70, 42], [0, 74]];
  sombra(g, 1);
  const cara = (pts, f) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); g.fillStyle = mezcla(relleno, f < 0 ? "tinta" : "fondo", Math.abs(f)); g.fill(); };
  cara(izq, 0.1); sinSombra(g); cara(der, -0.12); cara(caraTop, 0.35);
  pluma(g, 1, c, 8);
  for (const pts of [caraTop, izq, der]) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); g.stroke(); }
  g.lineWidth = 6; linea(g, [[-35, -46], [35, -14]]);
  g.restore();
}

// Una casilla de un formulario: un rectángulo con su rótulo encima (una raya gris) y, si escrito > 0, una raya de
// tinta dentro que se escribe. Su esquina de arriba a la izquierda en (0, 0); mide ancho × alto.
export function casilla(g, ancho = 520, alto = 64, { color: c = "tinta", escrito = 0, al = 1, rotulo = true, borde = "suave" } = {}) {
  g.save(); g.globalAlpha *= al;
  if (rotulo) { g.fillStyle = col("gris"); k.redondo(g, 4, -30, ancho * 0.28, 12, 6); g.fill(); }
  k.redondo(g, 0, 0, ancho, alto, 12); g.fillStyle = tema.tarjeta; g.fill();
  g.strokeStyle = col(borde); g.lineWidth = 4; g.stroke();
  if (escrito > 0) { g.fillStyle = col(c); k.redondo(g, 22, alto / 2 - 7, (ancho * 0.55) * escrito, 14, 7); g.fill(); }
  g.restore();
}

// Un botón («Pagar»): un rectángulo de color con su texto. Su centro en (0, 0).
export function boton(g, ancho = 420, alto = 110, texto = "Pagar", { relleno = "tinta", al = 1, aprieta = 0 } = {}) {
  g.save(); g.globalAlpha *= al; g.translate(0, aprieta * 6);
  g.shadowColor = `rgba(${tema.sombra},${0.35 * (1 - aprieta)})`; g.shadowBlur = 20; g.shadowOffsetY = 10 * (1 - aprieta);
  k.redondo(g, -ancho / 2, -alto / 2, ancho, alto, alto * 0.3); g.fillStyle = col(relleno); g.fill(); sinSombra(g);
  g.fillStyle = tema.oscuro && relleno === "tinta" ? tema.fondo : "#ffffff"; g.font = `800 ${alto * 0.42}px "Inter Tight"`; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(texto, 0, 2);
  g.restore();
}

// Un estudio (un papel con su título y su gráfica pequeña): para contar «50 estudios». col: el color de su barrita.
export function estudio(g, tam = 120, { color: c = "tinta", acento = "azul", al = 1, semilla = 1 } = {}) {
  const s = tam / 120; g.save(); g.globalAlpha *= al; g.scale(s, s);
  sombra(g, 1, 0.7);
  g.beginPath(); g.moveTo(-46, -60); g.lineTo(26, -60); g.lineTo(46, -40); g.lineTo(46, 60); g.lineTo(-46, 60); g.closePath(); g.fillStyle = tema.tarjeta; g.fill();
  sinSombra(g); pluma(g, 1, c, 6); g.stroke();
  linea(g, [[26, -60], [26, -40], [46, -40]]);
  g.lineWidth = 6; linea(g, [[-32, -40], [8, -40]]);
  g.lineWidth = 4; g.strokeStyle = col("suave"); linea(g, [[-32, -24], [30, -24]]); linea(g, [[-32, -12], [22, -12]]);
  // su gráfica de barras pequeña (decorativa, siempre la misma forma: no es un dato)
  const az = k.azar(semilla), hs = [0.4, 0.7, 0.55, 0.9].map((h) => h * (0.8 + 0.4 * az()));
  hs.forEach((h, i) => { g.fillStyle = i === 3 ? col(acento) : col("suave"); g.fillRect(-30 + i * 16, 44 - 40 * h, 11, 40 * h); });
  g.restore();
}

// Un ticket de compra: un papel con el borde de abajo en dientes y n líneas; las de la lista lineas = [{ texto, color }]
// salen escritas (las demás, rayas grises). Su centro arriba en (0, 0); mide 300 de ancho.
export function ticket(g, { n = 4, lineas = [], u = 1, al = 1 } = {}) {
  g.save(); g.globalAlpha *= al;
  const alto = 70 + (n + lineas.length) * 46 * u + 60;
  sombra(g, 1);
  g.beginPath(); g.moveTo(-150, 0); g.lineTo(150, 0); g.lineTo(150, alto);
  for (let x = 150; x > -150; x -= 25) { g.lineTo(x - 12.5, alto - 14); g.lineTo(x - 25, alto); }
  g.closePath(); g.fillStyle = tema.tarjeta; g.fill(); sinSombra(g);
  g.strokeStyle = col("suave"); g.lineWidth = 3; g.stroke();
  for (let i = 0; i < n; i++) { g.fillStyle = col("suave"); g.fillRect(-110, 50 + i * 46, 140 - (i % 2) * 40, 12); g.fillRect(70, 50 + i * 46, 40, 12); }
  lineas.forEach((l, j) => {
    const y = 50 + (n + j) * 46, a = k.tramo(u, j / lineas.length, (j + 0.6) / lineas.length);
    if (a <= 0) return;
    g.globalAlpha = al * a; g.fillStyle = col(l.color || "tinta"); g.font = `700 34px Inter`; g.textBaseline = "middle"; g.fillText(l.texto, -110, y + 6);
    g.textAlign = "right"; g.fillText("+", 110, y + 6); g.textAlign = "left";
  });
  g.restore();
}
