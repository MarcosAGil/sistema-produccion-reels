// La interfaz: pantallas, ventanas y lo que va dentro (una app, una web, un terminal, un formulario). Hechas de papel
// como todo lo demás: una ventana es una tarjeta con su barra; un botón, una pastilla de color con sombra.
//
//   ventana(g, ancho, alto, { titulo, oscura, barra, dentro })   una ventana de pie (el PIE en (0, 0), como las figuras)
//   Lo de dentro (dentro de una ventana, de movil o de pantalla), con (x, y) su esquina de arriba a la izquierda:
//   renglones(g, x, y, ancho, n, { u })        texto de mentira que se escribe (u de 0 a 1)
//   codigo(g, x, y, lineas, { u, tam })        líneas de un terminal que se escriben letra a letra, con su cursor
//   casilla(g, x, y, ancho, alto, { escrito }) una casilla de formulario
//   boton(g, x, y, ancho, alto, texto, { relleno, aprieta })
//   interruptor(g, x, y, tam, u)               un interruptor que se enciende (u de 0 a 1)
//   puntero(g, x, y, tam, { clic })            la flecha del ratón; clic de 0 a 1 abre una onda
import * as k from "#kit";
import { col, color } from "./paleta.js";
import { linea, pluma, poli, relleno, sinSombra, sombra } from "./recorte.js";

export function ventana(g, ancho = 520, alto = 380, { titulo = "", oscura = false, barra = "azul", dentro = null, al = 1 } = {}) {
  const w = ancho, h = alto, s = Math.max(w, h) / 520, bh = 46 * s, r = 18 * s;
  g.save(); g.globalAlpha *= al;
  g.beginPath(); g.roundRect(-w / 2, -h, w, h, r); g.fillStyle = oscura ? "#1b1d22" : col("tarjeta"); g.fill();
  g.save(); g.beginPath(); g.roundRect(-w / 2, -h, w, bh, [r, r, 0, 0]); relleno(g, oscura ? "#2a2d34" : barra, { y0: -h, y1: -h + bh, luz: 0.2 }); g.restore();
  ["rojo", "ambar", "verde"].forEach((c, i) => { g.beginPath(); g.arc(-w / 2 + (26 + i * 26) * s, -h + bh / 2, 8 * s, 0, Math.PI * 2); g.fillStyle = oscura ? col(c) : "rgba(255,255,255,0.85)"; g.fill(); });
  if (titulo) { g.fillStyle = "#ffffff"; g.font = `700 ${22 * s}px Inter`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(titulo, 0, -h + bh / 2 + 1); g.textAlign = "left"; }
  if (dentro) { g.save(); g.beginPath(); g.rect(-w / 2, -h + bh, w, h - bh); g.clip(); g.translate(-w / 2, -h + bh); dentro(g, w, h - bh); g.restore(); }
  pluma(g, 8 * s); g.beginPath(); g.roundRect(-w / 2, -h, w, h, r); g.stroke();
  linea(g, [[-w / 2, -h + bh], [w / 2, -h + bh]]);
  g.restore();
}

// Renglones de texto de mentira (gris), que se escriben de arriba abajo con u. El primero, más oscuro (un título).
export function renglones(g, x, y, ancho, n = 4, { u = 1, paso = 34, grueso = 14, color: c = "suave", titulo = "tinta" } = {}) {
  for (let i = 0; i < n; i++) {
    const a = k.tramo(u, i / n, (i + 1) / n), L = ancho * (i === 0 ? 0.6 : [1, 0.86, 0.94, 0.7][i % 4]) * a;
    if (L <= 0) continue;
    g.fillStyle = col(i === 0 && titulo ? titulo : c);
    g.beginPath(); g.roundRect(x, y + i * paso, L, grueso * (i === 0 ? 1.3 : 1), grueso / 2); g.fill();
  }
}

// Un terminal: lineas = ["$ npm run build", { texto: "listo", color: "verde" }]. Se escriben seguidas, letra a letra,
// con u de 0 a 1 (todas en el mismo tiempo); el cursor late al final. tam: alto de la letra.
export function codigo(g, x, y, lineas, { u = 1, tam = 26, color: c = "#e8e6df", t = 0 } = {}) {
  const ls = lineas.map((l) => (typeof l === "string" ? { texto: l } : l)), total = ls.reduce((a, l) => a + l.texto.length, 0);
  let quedan = Math.floor(total * Math.max(0, Math.min(1, u))), cx = x, cy = y;
  g.font = `500 ${tam}px "JetBrains Mono"`; g.textBaseline = "top"; g.textAlign = "left";
  for (const [i, l] of ls.entries()) {
    const s = l.texto.slice(0, Math.max(0, quedan)); quedan -= l.texto.length;
    cy = y + i * tam * 1.5;
    if (!s.length && quedan < 0) break;
    g.fillStyle = l.color ? col(l.color) : s.startsWith("$") ? col("verde") : c;
    g.fillText(s, x, cy); cx = x + g.measureText(s).width;
    if (quedan < 0) break;
  }
  if (Math.sin(t * 10) > -0.2) { g.fillStyle = c; g.fillRect(cx + 4, cy, tam * 0.55, tam * 1.05); }
}

export function casilla(g, x, y, ancho = 420, alto = 64, { escrito = 0, rotulo = true, color: c = "tinta", borde = "suave", al = 1 } = {}) {
  g.save(); g.globalAlpha *= al;
  if (rotulo) { g.fillStyle = col("gris"); g.beginPath(); g.roundRect(x + 4, y - 26, ancho * 0.28, 12, 6); g.fill(); }
  g.beginPath(); g.roundRect(x, y, ancho, alto, 12); g.fillStyle = col("tarjeta"); g.fill();
  g.strokeStyle = col(borde); g.lineWidth = 4; g.stroke();
  if (escrito > 0) { g.fillStyle = col(c); g.beginPath(); g.roundRect(x + 22, y + alto / 2 - 7, ancho * 0.55 * escrito, 14, 7); g.fill(); }
  g.restore();
}

export function boton(g, x, y, ancho = 300, alto = 90, texto = "", { relleno: c = "azul", al = 1, aprieta = 0, tinta = "#ffffff" } = {}) {
  g.save(); g.globalAlpha *= al; g.translate(0, aprieta * 6);
  sombra(g, 1.2 * (1 - aprieta), 0.8);
  g.beginPath(); g.roundRect(x, y, ancho, alto, alto * 0.3); relleno(g, c, { y0: y, y1: y + alto, luz: 0.25 }); sinSombra(g);
  pluma(g, Math.max(4, alto * 0.06)); g.stroke();
  if (texto) { g.fillStyle = tinta; g.font = `800 ${alto * 0.42}px "Inter Tight"`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(texto, x + ancho / 2, y + alto / 2 + 2); g.textAlign = "left"; }
  g.restore();
}

export function interruptor(g, x, y, tam = 120, u = 1) {
  const w = tam, h = tam * 0.56, e = k.entra(Math.max(0, Math.min(1, u)));
  g.beginPath(); g.roundRect(x, y, w, h, h / 2); g.fillStyle = k.mezColor(col("suave"), col("verde"), e); g.fill(); pluma(g, Math.max(4, tam * 0.05)); g.stroke();
  sombra(g, 0.8, 0.5); g.beginPath(); g.arc(x + h / 2 + (w - h) * e, y + h / 2, h * 0.38, 0, Math.PI * 2); g.fillStyle = "#ffffff"; g.fill(); sinSombra(g); g.stroke();
}

// La flecha del ratón con su punta en (x, y). clic: de 0 a 1, una onda que se abre (el momento del clic).
export function puntero(g, x, y, tam = 70, { clic = 0, color: c = "tarjeta" } = {}) {
  const s = tam / 70;
  if (clic > 0 && clic < 1) { g.save(); g.strokeStyle = color("azul", 0.7 * (1 - clic)); g.lineWidth = 6 * s; g.beginPath(); g.arc(x, y, (14 + 46 * clic) * s, 0, Math.PI * 2); g.stroke(); g.restore(); }
  g.save(); g.translate(x, y); g.scale(s, s);
  sombra(g, 1, 0.5);
  poli(g, [[0, 0], [0, 56], [14, 44], [24, 66], [34, 61], [24, 40], [42, 40]]); g.fillStyle = col(c); g.fill(); sinSombra(g);
  pluma(g, 5); g.stroke();
  g.restore();
}
