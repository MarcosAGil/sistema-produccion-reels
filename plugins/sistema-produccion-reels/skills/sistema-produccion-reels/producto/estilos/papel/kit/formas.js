// Las formas base: con ellas se construye cualquier objeto que el kit no tiene (una nevera es un bloque alto y blanco,
// un vaso un cilindro de cielo, un edificio un bloque con ventanas en la cara, una pelota una bola). Todas:
//   - tienen el PIE en (0, 0) y crecen hacia arriba (y negativa), centradas en x: listas para dePie;
//   - van rellenas de un color plano con la luz de arriba y contorno de tinta (un 3 % de lo que miden, mínimo 5);
//   - aceptan cara(g, x0, y0, w, h): lo que va dibujado en su cara de delante (una puerta, un rótulo, unas ventanas),
//     recortado a ella, con (x0, y0) su esquina de arriba a la izquierda.
//
//   bloque(g, ancho, alto, { color, fondo, cara })   una caja vista un poco desde arriba y de lado (tapa y costado)
//   cilindro(g, ancho, alto, { color, cara })         un bote, un vaso, una pila, un tronco
//   placa(g, ancho, alto, { color, radio, cara })     una pieza plana de pie (un cartel, una puerta, una tarjeta)
//   bola(g, r, { color })                            una esfera con su brillo
//   cuna(g, ancho, alto, { color })                  un triángulo (un tejado, una montaña, una señal)

import { linea, pluma, poli, relleno, tono } from "./recorte.js";

const grosorDe = (tam) => Math.max(5, tam * 0.03);

export function bloque(g, ancho = 200, alto = 200, { color: c = "carton", fondo = null, cara = null, grosor = null, al = 1 } = {}) {
  const w = ancho, h = alto, p = fondo ?? Math.min(w, h) * 0.32, dx = p * 0.62, dy = p * 0.46, lw = grosor ?? grosorDe(Math.max(w, h));
  g.save(); g.globalAlpha *= al; g.translate(-dx / 2, 0);
  const x0 = -w / 2, x1 = w / 2;
  const frente = [[x0, -h], [x1, -h], [x1, 0], [x0, 0]], tapa = [[x0, -h], [x0 + dx, -h - dy], [x1 + dx, -h - dy], [x1, -h]], lado = [[x1, -h], [x1 + dx, -h - dy], [x1 + dx, -dy], [x1, 0]];
  poli(g, lado); relleno(g, tono(c, -0.2), { y0: -h, y1: 0, luz: 0.1 });
  poli(g, tapa); relleno(g, tono(c, 0.3), { luz: 0 });
  poli(g, frente); relleno(g, c, { y0: -h, y1: 0 });
  if (cara) { g.save(); poli(g, frente); g.clip(); cara(g, x0, -h, w, h); g.restore(); }
  pluma(g, lw);
  for (const pts of [lado, tapa, frente]) { poli(g, pts); g.stroke(); }
  g.restore();
}

export function cilindro(g, ancho = 160, alto = 220, { color: c = "cielo", cara = null, grosor = null, al = 1, tapa = true } = {}) {
  const w = ancho, h = alto, ry = w * 0.17, lw = grosor ?? grosorDe(Math.max(w, h));
  g.save(); g.globalAlpha *= al;
  const cuerpo = () => { g.beginPath(); g.moveTo(-w / 2, -h); g.lineTo(-w / 2, 0); g.ellipse(0, 0, w / 2, ry, 0, Math.PI, 0, true); g.lineTo(w / 2, -h); g.ellipse(0, -h, w / 2, ry, 0, 0, Math.PI, false); g.closePath(); };
  cuerpo(); relleno(g, c, { y0: -h, y1: 0 });
  // el volumen: más oscuro a los lados
  const lg = g.createLinearGradient(-w / 2, 0, w / 2, 0);
  lg.addColorStop(0, "rgba(0,0,0,0.16)"); lg.addColorStop(0.35, "rgba(255,255,255,0.12)"); lg.addColorStop(0.6, "rgba(0,0,0,0)"); lg.addColorStop(1, "rgba(0,0,0,0.2)");
  cuerpo(); g.fillStyle = lg; g.fill();
  if (cara) { g.save(); cuerpo(); g.clip(); cara(g, -w / 2, -h, w, h); g.restore(); }
  pluma(g, lw); cuerpo(); g.stroke();
  if (tapa) { g.beginPath(); g.ellipse(0, -h, w / 2, ry, 0, 0, Math.PI * 2); g.fillStyle = tono(c, 0.32); g.fill(); g.stroke(); }
  g.restore();
}

export function placa(g, ancho = 200, alto = 260, { color: c = "tarjeta", radio = null, cara = null, grosor = null, al = 1 } = {}) {
  const w = ancho, h = alto, r = radio ?? Math.min(w, h) * 0.1, lw = grosor ?? grosorDe(Math.max(w, h));
  g.save(); g.globalAlpha *= al;
  const forma = () => { g.beginPath(); g.roundRect(-w / 2, -h, w, h, r); };
  forma(); relleno(g, c, { y0: -h, y1: 0 });
  if (cara) { g.save(); forma(); g.clip(); cara(g, -w / 2, -h, w, h); g.restore(); }
  pluma(g, lw); forma(); g.stroke();
  g.restore();
}

export function bola(g, r = 80, { color: c = "rojo", grosor = null, al = 1, brillo = true } = {}) {
  const lw = grosor ?? grosorDe(r * 2);
  g.save(); g.globalAlpha *= al;
  g.beginPath(); g.arc(0, -r, r, 0, Math.PI * 2); relleno(g, c, { y0: -2 * r, y1: 0, luz: 0.15 });
  const rg = g.createRadialGradient(-r * 0.35, -r * 1.35, r * 0.1, 0, -r, r * 1.05);
  rg.addColorStop(0, "rgba(255,255,255,0.45)"); rg.addColorStop(0.45, "rgba(255,255,255,0)"); rg.addColorStop(1, "rgba(0,0,0,0.22)");
  g.fillStyle = rg; g.fill();
  if (brillo) { g.beginPath(); g.ellipse(-r * 0.38, -r * 1.42, r * 0.2, r * 0.12, -0.6, 0, Math.PI * 2); g.fillStyle = "rgba(255,255,255,0.8)"; g.fill(); }
  pluma(g, lw); g.beginPath(); g.arc(0, -r, r, 0, Math.PI * 2); g.stroke();
  g.restore();
}

export function cuna(g, ancho = 220, alto = 160, { color: c = "rojo", grosor = null, al = 1 } = {}) {
  const lw = grosor ?? grosorDe(Math.max(ancho, alto));
  g.save(); g.globalAlpha *= al;
  poli(g, [[-ancho / 2, 0], [0, -alto], [ancho / 2, 0]]); relleno(g, c, { y0: -alto, y1: 0 });
  pluma(g, lw); g.stroke();
  g.restore();
}

// Rayas de detalle dentro de una cara (los renglones de una etiqueta, las tablas de una puerta): de la pluma, finas.
export function rayas(g, x0, y0, w, n, { paso = 26, color: c = "tinta", grosor = 5, largo = [1, 0.7] } = {}) {
  pluma(g, grosor, c);
  for (let i = 0; i < n; i++) linea(g, [[x0, y0 + i * paso], [x0 + w * largo[i % largo.length], y0 + i * paso]]);
}
