// Cifras y datos con luz: un número enorme con volumen que corre hasta su valor, columnas de luz que crecen, un anillo
// que se llena y una moneda. Las cifras son de verdad (salen de idea.md): el kit solo las dibuja.
import { entra, mezRgb, redondo, tramo } from "./base.js";
import { brillo } from "./luz.js";
import { sombraSuelo, tonos } from "./volumen.js";

// cuenta(t, t0, t1, desde, hasta): el valor que va corriendo entre dos segundos (llega rápido y frena al final).
// Se escribe con fmt(valor, decimales): cifra(g, 540, 1000, fmt(cuenta(t, a, b, 0, 1200)) + " €").
export const cuenta = (t, t0, t1, desde, hasta) => desde + (hasta - desde) * entra(tramo(t, t0, t1));

// cifra(g, x, y, texto, o): un número (o una palabra corta) enorme, centrado en (x, y), con relleno degradado como
// metal iluminado, su brillo de color alrededor, su sombra y un filo de luz arriba.
//   o.tam (220): alto de la letra · o.color ("255,206,110") · o.unidad: texto pequeño detrás ("%", "€", "kg")
//   o.al · o.golpe: 0 a 1 (un pulso de luz y tamaño en la palabra de la cifra) · o.alinea: "center", "left", "right".
export function cifra(g, x, y, texto, o = {}) {
  const { tam = 220, color = "255,206,110", unidad = "", al = 1, golpe = 0, alinea = "center" } = o;
  if (al <= 0.003) return;
  const A = g.globalAlpha, s = 1 + 0.08 * golpe, T = tam * s;
  g.save(); g.globalAlpha = A * al;
  g.font = `800 ${T}px Figtree`;
  const w1 = g.measureText(texto).width;
  g.font = `800 ${T * 0.42}px Figtree`;
  const w2 = unidad ? g.measureText(unidad).width + T * 0.06 : 0, W = w1 + w2;
  const x0 = alinea === "left" ? x : alinea === "right" ? x - W : x - W / 2, base = y + T * 0.36;
  brillo(g, x0 + W / 2, y, Math.max(W, T) * 1.9, color, 0.32 + 0.45 * golpe);
  g.textBaseline = "alphabetic"; g.textAlign = "left";
  // la sombra
  g.font = `800 ${T}px Figtree`;
  g.fillStyle = "rgba(0,0,0,0.55)"; g.fillText(texto, x0 + T * 0.025, base + T * 0.045);
  // el relleno: de claro arriba a su color abajo
  const fg = g.createLinearGradient(0, base - T * 0.78, 0, base + T * 0.05);
  fg.addColorStop(0, "#ffffff"); fg.addColorStop(0.35, `rgb(${mezRgb(color, "255,255,255", 0.45)})`); fg.addColorStop(0.75, `rgb(${color})`); fg.addColorStop(1, `rgb(${mezRgb(color, "0,0,0", 0.35)})`);
  g.shadowColor = `rgba(${color},0.8)`; g.shadowBlur = T * 0.12;
  g.fillStyle = fg; g.fillText(texto, x0, base);
  g.shadowColor = "rgba(0,0,0,0)"; g.shadowBlur = 0;
  g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = Math.max(1.5, T * 0.008); g.strokeText(texto, x0, base);
  if (unidad) { g.font = `800 ${T * 0.42}px Figtree`; g.fillStyle = fg; g.fillText(unidad, x0 + w1 + T * 0.06, base); }
  g.restore();
}

// columnas(g, x, y, w, h, valores, u, o): columnas de luz que crecen desde la línea y (su base) hasta su valor,
// repartidas en el ancho w; la más alta llega a h px. u: de 0 a 1, cuánto han crecido (se escalonan solas).
//   o.colores: lista de "#rrggbb" (una por columna o una para todas) · o.etiquetas: texto bajo cada una ·
//   o.valores_texto: texto encima de cada una (el dato) · o.max: el valor que llega arriba · o.resalta: índice que brilla.
export function columnas(g, x, y, w, h, valores, u, o = {}) {
  const { colores = ["#4d8dff"], etiquetas = [], valores_texto = [], max = Math.max(...valores), resalta = -1 } = o;
  const n = valores.length, paso = w / n, cw = paso * 0.62, d = cw * 0.35;
  g.save();
  // el suelo de luz
  const sg = g.createLinearGradient(x, 0, x + w, 0); sg.addColorStop(0, "rgba(255,255,255,0)"); sg.addColorStop(0.5, "rgba(255,255,255,0.35)"); sg.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = sg; g.fillRect(x, y, w, 3);
  for (let i = 0; i < n; i++) {
    const ui = entra(Math.max(0, Math.min(1, u * (1 + 0.5 * (n - 1) / n) * 1.0 - (i / n) * 0.5))), hh = Math.max(2, (valores[i] / max) * h * ui);
    const cx = x + paso * (i + 0.5), x0 = cx - cw / 2, c = colores[i % colores.length], [cl, cm, cs] = tonos(c), rgb = cm.match(/\w\w/g).map((q) => parseInt(q, 16)).join(",");
    const luz = i === resalta ? 1 : 0.45;
    sombraSuelo(g, cx + d * 0.3, y, cw * 1.4, 0.5);
    brillo(g, cx, y - hh * 0.5, Math.max(cw * 2.6, hh * 1.1), rgb, 0.22 * luz + 0.1);
    // el lateral y la tapa (como una caja)
    g.beginPath(); g.moveTo(x0 + cw, y - hh); g.lineTo(x0 + cw + d * 0.62, y - hh - d * 0.5); g.lineTo(x0 + cw + d * 0.62, y - d * 0.5); g.lineTo(x0 + cw, y); g.closePath(); g.fillStyle = cs; g.fill();
    g.beginPath(); g.moveTo(x0, y - hh); g.lineTo(x0 + d * 0.62, y - hh - d * 0.5); g.lineTo(x0 + cw + d * 0.62, y - hh - d * 0.5); g.lineTo(x0 + cw, y - hh); g.closePath(); g.fillStyle = "#ffffff"; g.globalAlpha = 0.85; g.fill(); g.globalAlpha = 1;
    const fg = g.createLinearGradient(x0, 0, x0 + cw, 0); fg.addColorStop(0, cl); fg.addColorStop(0.5, cm); fg.addColorStop(1, cs);
    g.fillStyle = fg; g.fillRect(x0, y - hh, cw, hh);
    const vg = g.createLinearGradient(0, y - hh, 0, y); vg.addColorStop(0, "rgba(255,255,255,0.35)"); vg.addColorStop(0.3, "rgba(255,255,255,0)");
    g.fillStyle = vg; g.fillRect(x0, y - hh, cw, hh);
    if (valores_texto[i] && ui > 0.7) {
      g.globalAlpha = Math.min(1, (ui - 0.7) / 0.3);
      g.font = `800 ${Math.round(Math.min(64, cw * 0.5))}px Figtree`; g.textAlign = "center"; g.fillStyle = "#ffffff";
      g.shadowColor = `rgba(${rgb},0.9)`; g.shadowBlur = 18; g.fillText(valores_texto[i], cx, y - hh - d * 0.5 - 20); g.shadowBlur = 0; g.globalAlpha = 1;
    }
    if (etiquetas[i]) { g.font = `700 ${Math.round(Math.min(46, cw * 0.36))}px Figtree`; g.textAlign = "center"; g.fillStyle = "rgba(255,255,255,0.85)"; g.fillText(etiquetas[i], cx, y + 60); }
  }
  g.restore();
}

// anillo(g, x, y, r, u, o): un anillo de luz que se llena hasta u (0 a 1) desde arriba, en el sentido del reloj, con
// la cabeza brillante. Un porcentaje, un tiempo que pasa, una carga. o.color "r,g,b" · o.grosor (r × 0,16) · o.al.
export function anillo(g, x, y, r, u, o = {}) {
  const { color = "120,230,255", grosor = r * 0.16, al = 1 } = o;
  if (al <= 0.003) return;
  const A = g.globalAlpha, a0 = -Math.PI / 2, a1 = a0 + Math.PI * 2 * Math.max(0, Math.min(1, u));
  g.save(); g.globalAlpha = A * al; g.lineCap = "round";
  g.strokeStyle = "rgba(255,255,255,0.08)"; g.lineWidth = grosor; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
  if (u > 0.002) {
    g.shadowColor = `rgba(${color},0.9)`; g.shadowBlur = grosor * 1.2;
    g.strokeStyle = `rgb(${color})`; g.lineWidth = grosor; g.beginPath(); g.arc(x, y, r, a0, a1); g.stroke();
    g.shadowBlur = 0; g.strokeStyle = "rgba(255,255,255,0.55)"; g.lineWidth = grosor * 0.25; g.beginPath(); g.arc(x, y, r - grosor * 0.18, a0, a1); g.stroke();
    brillo(g, x + r * Math.cos(a1), y + r * Math.sin(a1), grosor * 5, color, 0.9);
  }
  g.restore();
}

// moneda(g, x, y, r, o): una moneda de metal vista de frente que puede girar (o.giro en radianes: 0 de frente,
// PI/2 de canto) con su canto, relieve y brillo. o.color: tonos del metal ("#e0b04a" oro, "#c9ced6" plata) · o.marca:
// lo que lleva grabado ("€", "1", un símbolo).
export function moneda(g, x, y, r, o = {}) {
  const { giro = 0, color = "#e0b04a", marca = "€", sombra = true } = o, [cl, cm, cs] = tonos(color), sx = Math.max(0.06, Math.abs(Math.cos(giro))), canto = r * 0.16 * Math.abs(Math.sin(giro)) + r * 0.04;
  if (sombra) sombraSuelo(g, x, y + r * 1.05, r * 1.6, 0.45);
  g.save(); g.translate(x, y);
  // el canto
  g.fillStyle = cs; g.beginPath(); g.ellipse(canto, 0, r * sx, r, 0, 0, Math.PI * 2); g.fill();
  g.fillRect(0, -r, canto, r * 2);
  // la cara
  g.beginPath(); g.ellipse(0, 0, r * sx, r, 0, 0, Math.PI * 2);
  const fg = g.createLinearGradient(-r * sx, -r, r * sx, r); fg.addColorStop(0, cl); fg.addColorStop(0.45, cm); fg.addColorStop(1, cs);
  g.fillStyle = fg; g.fill();
  g.strokeStyle = cs; g.lineWidth = r * 0.06; g.beginPath(); g.ellipse(0, 0, r * sx * 0.82, r * 0.82, 0, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = r * 0.03; g.beginPath(); g.ellipse(-r * 0.02, -r * 0.02, r * sx * 0.84, r * 0.84, 0, Math.PI * 0.9, Math.PI * 1.6); g.stroke();
  if (marca && sx > 0.3) {
    g.save(); g.scale(sx, 1); g.font = `800 ${r * 0.95}px Figtree`; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = cs; g.fillText(marca, r * 0.03, r * 0.07); g.fillStyle = cl; g.fillText(marca, 0, r * 0.04); g.restore();
  }
  const bg = g.createLinearGradient(-r, -r, r * 0.4, r * 0.2); bg.addColorStop(0, "rgba(255,255,255,0)"); bg.addColorStop(0.45, "rgba(255,255,255,0.35)"); bg.addColorStop(0.55, "rgba(255,255,255,0)");
  g.beginPath(); g.ellipse(0, 0, r * sx, r, 0, 0, Math.PI * 2); g.fillStyle = bg; g.fill();
  g.restore();
}

// fichaDato(g, x, y, titulo, valor, o): una tarjeta pequeña de cristal oscuro con un dato («Ahorro al mes» · «120 €»),
// con su esquina de arriba a la izquierda en (x, y). Para poner un dato junto a una cosa. o.color "r,g,b" · o.al · o.w.
export function fichaDato(g, x, y, titulo, valor, o = {}) {
  const { color = "255,206,110", al = 1, w = 420 } = o, h = 190;
  if (al <= 0.003) return;
  const A = g.globalAlpha;
  g.save(); g.globalAlpha = A * al;
  g.shadowColor = "rgba(0,0,0,0.6)"; g.shadowBlur = 40; g.shadowOffsetY = 18;
  redondo(g, x, y, w, h, 30); g.fillStyle = "rgba(12,15,26,0.88)"; g.fill();
  g.shadowColor = "rgba(0,0,0,0)"; g.strokeStyle = `rgba(${color},0.55)`; g.lineWidth = 3; g.stroke();
  g.fillStyle = `rgb(${color})`; g.fillRect(x + 30, y + 34, 8, h - 68);
  g.textBaseline = "alphabetic"; g.textAlign = "left";
  g.font = "700 40px Figtree"; g.fillStyle = "rgba(255,255,255,0.75)"; g.fillText(titulo, x + 60, y + 72);
  g.font = "800 78px Figtree"; g.fillStyle = `rgb(${mezRgb(color, "255,255,255", 0.3)})`; g.shadowColor = `rgba(${color},0.7)`; g.shadowBlur = 16; g.fillText(valor, x + 60, y + 156);
  g.restore();
}

