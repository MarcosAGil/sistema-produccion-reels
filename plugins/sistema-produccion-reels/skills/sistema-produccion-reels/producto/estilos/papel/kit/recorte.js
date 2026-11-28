// El recortable: lo que hace que algo parezca de cartón. Coge cualquier dibujo y le pone, por fuera, un margen de
// papel blanco (como si lo hubieran recortado con tijeras dejando un borde), debajo el canto del cartón (una franja
// marrón, el grosor) y detrás una sombra suave. Así, cualquier cosa que se dibuje con la pluma del look (una persona,
// una nevera, una flecha, una cifra) sale como un recortable de cartón, sin dibujarle nada más.
//
//   recortable(g, (g) => gr.persona(g, 340), { caja: [260, 380] })      // el dibujo, con el pie en (0, 0) y hacia arriba
//
// Lo usa dePie (camara.js) para todo lo que está de pie; se puede usar a mano dentro de enHoja o de una tarjeta.
//
// También aquí la pluma del look, para dibujar cosas nuevas que hereden el trazo:
//   pluma(g, grosor, color)    la tinta: un trazo con las puntas redondas (grosor en las unidades del dibujo)
//   relleno(g, color, luz)     un relleno plano con su luz de arriba (el papel impreso)
//   linea(g, puntos)           una línea quebrada; poli(g, puntos) la cierra
//   sombra(g, fuerza)          la sombra suave de algo de papel que se levanta; sinSombra(g) la quita
import * as k from "#kit";
import { col, mezcla, paleta } from "./paleta.js";

// ---------------------------------------------------------------- la pluma
// El trazo del look: tinta casi negra, puntas y esquinas redondas. grosor en las unidades en que se dibuja (si un dibujo
// mide 300, grosor 9 a 11; la regla: un 3 % de lo que mide la cosa).
export function pluma(g, grosor = 9, c = "tinta") {
  g.strokeStyle = col(c); g.lineWidth = grosor; g.lineCap = "round"; g.lineJoin = "round";
}
export const linea = (g, pts) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.stroke(); };
export const poli = (g, pts) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); };
// Rellena el camino actual con un color y, encima, una luz que baja de arriba (de y0 a y1): papel impreso, no plástico.
export function relleno(g, c, { y0 = -100, y1 = 100, luz = 0.22 } = {}) {
  g.fillStyle = col(c); g.fill();
  if (luz > 0) {
    const lg = g.createLinearGradient(0, y0, 0, y1);
    lg.addColorStop(0, `rgba(255,255,255,${luz})`); lg.addColorStop(0.55, "rgba(255,255,255,0)"); lg.addColorStop(1, `rgba(0,0,0,${luz * 0.45})`);
    g.fillStyle = lg; g.fill();
  }
}
// Un relleno más claro u oscuro del mismo color (las caras de un bloque, el lado en sombra): tono("azul", 0.3) aclara,
// tono("azul", -0.25) oscurece.
export const tono = (c, u) => (u >= 0 ? mezcla(c, "#ffffff", u) : mezcla(c, "#000000", -u));
export function sombra(g, fuerza = 1, tam = 1) {
  g.shadowColor = `rgba(${paleta.sombra},${(paleta.oscuro ? 0.7 : 0.28) * fuerza})`; g.shadowBlur = 16 * tam; g.shadowOffsetY = 8 * tam;
}
export const sinSombra = (g) => { g.shadowColor = "rgba(0,0,0,0)"; g.shadowBlur = 0; g.shadowOffsetX = 0; g.shadowOffsetY = 0; };

// ---------------------------------------------------------------- el recortable
// Lienzos de trabajo, reutilizados por tamaño (crear uno por fotograma es caro).
const POOL = new Map();
function lienzo(w, h, n) {
  const clave = `${w}x${h}#${n}`;
  let c = POOL.get(clave);
  if (!c) { c = k.lienzo(w, h); POOL.set(clave, c); if (POOL.size > 60) POOL.delete(POOL.keys().next().value); }
  const g = c.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, w, h);
  return c;
}
const ANGULOS = Array.from({ length: 16 }, (_, i) => [Math.cos((i / 16) * Math.PI * 2), Math.sin((i / 16) * Math.PI * 2)]);

// recortable(g, dibuja, opciones): dibuja() en las unidades de ahora, con el pie del recortable en (0, 0).
//   caja     [ancho, alto]: lo que ocupa el dibujo, centrado en x y hacia arriba desde el pie (300, 400). Lo que se
//            salga de la caja se corta: si se corta algo, se agranda. abajo: lo que baja por debajo del pie (20).
//   margen   el borde de papel blanco alrededor, en unidades del dibujo (10)
//   canto    el grosor del cartón que asoma por debajo (7); 0 sin canto
//   sombra   la fuerza de la sombra que deja detrás (1); 0 sin sombra
//   borde    el color del margen ("tarjeta": blanco roto; en kraft, el papel claro)
export function recortable(g, dibuja, { caja = [300, 400], abajo = 20, margen = 10, canto = 7, sombra: fs = 1, borde = "tarjeta" } = {}) {
  const m = g.getTransform(), s = Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) || 1;
  // la resolución del lienzo de trabajo: la de la pantalla, con un tope (algo enorme en pantalla no necesita más)
  const pad = margen + canto + 6, [cw, ch] = caja;
  let r = s;
  const maxLado = 1400;
  if ((cw + pad * 2) * r > maxLado) r = maxLado / (cw + pad * 2);
  if ((ch + abajo + pad * 2) * r > maxLado) r = maxLado / (ch + abajo + pad * 2);
  const W = Math.ceil((cw + pad * 2) * r), H = Math.ceil((ch + abajo + pad * 2) * r);
  if (W < 4 || H < 4) return;
  const ox = (cw / 2 + pad) * r, oy = (ch + pad) * r; // dónde cae el pie en el lienzo de trabajo
  // 1. el dibujo, solo
  const A = lienzo(W, H, 0), ga = A.getContext("2d");
  ga.setTransform(r, 0, 0, r, ox, oy);
  dibuja(ga);
  // 2. la silueta crecida (el margen): el dibujo copiado alrededor de sí mismo y pintado del color del borde
  const B = lienzo(W, H, 1), gb = B.getContext("2d"), mr = margen * r;
  for (const [cx, cy] of ANGULOS) gb.drawImage(A, cx * mr, cy * mr);
  for (const [cx, cy] of ANGULOS.filter((_, i) => i % 2 === 0)) gb.drawImage(A, cx * mr * 0.5, cy * mr * 0.5);
  gb.drawImage(A, 0, 0);
  gb.globalCompositeOperation = "source-in"; gb.fillStyle = col(borde); gb.fillRect(0, 0, W, H);
  gb.globalCompositeOperation = "source-over";
  // 3. al lienzo de verdad: sombra detrás, canto del cartón, el margen y el dibujo encima
  g.save();
  g.translate(-ox / r, -oy / r); g.scale(1 / r, 1 / r);
  if (fs > 0) {
    g.save();
    g.shadowColor = `rgba(${paleta.sombra},${(paleta.oscuro ? 0.75 : 0.3) * fs})`; g.shadowBlur = 22 * s; g.shadowOffsetY = 12 * s; g.shadowOffsetX = 4 * s;
    g.globalAlpha *= 0.999; g.drawImage(B, 0, 0); g.restore();
  }
  if (canto > 0) {
    g.save();
    g.shadowColor = col("canto"); g.shadowBlur = 0; g.shadowOffsetY = canto * s; g.shadowOffsetX = canto * s * 0.25;
    g.drawImage(B, 0, 0); g.restore();
  }
  g.drawImage(B, 0, 0);
  g.drawImage(A, 0, 0);
  g.restore();
}
