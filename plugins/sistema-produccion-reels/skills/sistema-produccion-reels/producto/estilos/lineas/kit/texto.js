// El texto dentro de la imagen: un rótulo tranquilo en minúscula y una cifra grande y fina que cuenta. Solo lo que el
// subtítulo no dice ya (un número que corre, el nombre de lo que se señala), y quieto al menos medio segundo.
import { fmt } from "#kit";
import { TINTA, c, escala } from "./tinta.js";

// Un rótulo en (x, y) (el centro de la línea). o: tam (40), color, al, alinea ("center", "left", "right"), sube (px
// que sube mientras aparece, con al < 1).
export function rotulo(g, texto, x, y, o = {}) {
  const { tam = 40, color = TINTA.linea, al = 1, alinea = "center", sube = 14 } = o;
  if (al <= 0.004) return;
  const E = escala();
  g.save();
  g.font = `400 ${tam / E}px "Poppins Linea"`; g.textAlign = alinea; g.textBaseline = "middle";
  g.fillStyle = c(color, al);
  g.fillText(texto, x, y + ((1 - al) * sube) / E);
  g.restore();
}

// Una cifra grande y fina en (x, y). valor: el número (se escribe como en España: 1.225; con dec, decimales con coma)
// o un texto tal cual (un año: "1975", sin punto).
// o: tam (190), dec, antes ("×"), despues (" %"), color, al, alinea.
export function cifra(g, valor, x, y, o = {}) {
  const { tam = 190, dec = 0, antes = "", despues = "", color = TINTA.linea, al = 1, alinea = "center" } = o;
  if (al <= 0.004) return;
  const E = escala(), s = antes + (typeof valor === "string" ? valor : fmt(valor, dec)) + despues;
  g.save();
  g.font = `400 ${tam / E}px "Poppins Linea"`; g.textAlign = alinea; g.textBaseline = "middle";
  g.globalCompositeOperation = "lighter";
  g.fillStyle = c(color, 0.12 * al); g.shadowColor = c(color, 0.6 * al); g.shadowBlur = 40;
  g.fillText(s, x, y);
  g.shadowBlur = 0; g.shadowColor = "rgba(0,0,0,0)";
  g.globalCompositeOperation = "source-over";
  g.fillStyle = c(color, al); g.fillText(s, x, y);
  g.restore();
}

// Una etiqueta que señala: un punto en lo que se nombra (x, y), una línea que sale de él y se dobla hasta (tx, ty), y el
// texto al final, apoyado en una raya corta. Como las notas de un plano técnico. u: lo dibujado (el texto sale al
// final). o: tam (38), color (de la línea), colorTexto, lado (1: el texto a la derecha de tx; -1 a la izquierda).
export function etiqueta(g, texto, x, y, tx, ty, u = 1, o = {}) {
  const { tam = 38, lado = tx >= x ? 1 : -1 } = o, col = o.color || TINTA.linea, E = escala();
  const codo = [x + (tx - x) * 0.25, ty], largo = 26 / E;
  const s = Math.min(1, u * 1.4);
  g.save();
  g.fillStyle = c(col, Math.min(1, u * 4)); g.beginPath(); g.arc(x, y, 5 / E, 0, 6.2832); g.fill();
  g.restore();
  if (s > 0) {
    // camino: del punto en diagonal al codo, y recto hasta (tx, ty) y la raya
    const P = [[x, y], [codo[0], ty], [tx, ty], [tx + lado * largo, ty]];
    let L = 0; const acu = [0]; for (let i = 1; i < P.length; i++) { L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); acu.push(L); }
    const hasta = L * s; g.beginPath(); g.moveTo(P[0][0], P[0][1]);
    for (let i = 1; i < P.length; i++) { if (acu[i] <= hasta) g.lineTo(P[i][0], P[i][1]); else { const f = (hasta - acu[i - 1]) / (acu[i] - acu[i - 1] || 1); g.lineTo(P[i - 1][0] + (P[i][0] - P[i - 1][0]) * f, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * f); break; } }
    g.save(); g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = c(col, 0.85 * (o.al ?? 1)); g.lineWidth = 1.8 / E; g.stroke(); g.restore();
  }
  const a = Math.max(0, Math.min(1, (u - 0.7) / 0.3));
  rotulo(g, texto, tx + lado * (largo + 14 / E), ty, { tam, color: o.colorTexto || TINTA.linea, al: a * (o.al ?? 1), alinea: lado > 0 ? "left" : "right" });
}

// Una cota: la medida de algo, de (x1, y1) a (x2, y2), con sus dos topes y el texto en medio (por encima). Se abre
// desde el centro con u. o: tam (36), color, colorTexto, aparte (px que se separa de la cosa, hacia arriba o la izquierda).
export function cota(g, x1, y1, x2, y2, texto, u = 1, o = {}) {
  const E = escala(), d = Math.hypot(x2 - x1, y2 - y1) || 1, nx = (y1 - y2) / d, ny = (x2 - x1) / d, ap = (o.aparte ?? 0) / 1;
  const A = [x1 + nx * ap, y1 + ny * ap], B = [x2 + nx * ap, y2 + ny * ap], M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  const s = Math.max(0, Math.min(1, u * 1.3)), col = o.color || TINTA.tenue, tope = 14 / E;
  g.save(); g.lineCap = "round"; g.strokeStyle = c(col, 0.9 * (o.al ?? 1)); g.lineWidth = 1.6 / E;
  g.beginPath();
  g.moveTo(M[0] + (A[0] - M[0]) * s, M[1] + (A[1] - M[1]) * s); g.lineTo(M[0] + (B[0] - M[0]) * s, M[1] + (B[1] - M[1]) * s);
  if (s >= 1) for (const P of [A, B]) { g.moveTo(P[0] - nx * tope, P[1] - ny * tope); g.lineTo(P[0] + nx * tope, P[1] + ny * tope); }
  g.stroke(); g.restore();
  const a = Math.max(0, Math.min(1, (u - 0.6) / 0.4));
  rotulo(g, texto, M[0] + nx * 34 / E, M[1] + ny * 34 / E, { tam: o.tam || 36, color: o.colorTexto || TINTA.linea, al: a * (o.al ?? 1) });
}

// Un texto que se escribe letra a letra desde (x, y) (a la izquierda, centrado en alto), con su cursor de bloque
// delante. n: las letras escritas (tecleo() da un n que va a saltos). o: tam (44), color, al, mono (true: letra de
// terminal, Inter), cursor (0 a 1: lo encendido; parpadeo(t) para que parpadee), colorCursor. Devuelve dónde acaba.
export function escrito(g, texto, x, y, n, o = {}) {
  const { tam = 44, color = TINTA.linea, al = 1, mono = false, cursor = 0 } = o, E = escala();
  const s = texto.slice(0, Math.max(0, Math.min(texto.length, Math.floor(n))));
  g.save();
  g.font = `400 ${tam / E}px "${mono ? "Inter Linea" : "Poppins Linea"}"`; g.textAlign = "left"; g.textBaseline = "middle";
  const w = g.measureText(s).width;
  if (al > 0.004) { g.fillStyle = c(color, al); g.fillText(s, x, y); }
  if (cursor > 0.004) {
    const cw = tam * 0.52 / E, ch = tam * 1.02 / E, cx = x + w + (s.length ? tam * 0.12 / E : 0);
    g.globalCompositeOperation = "lighter";
    g.fillStyle = c(o.colorCursor || color, 0.18 * cursor * al); g.fillRect(cx - 6 / E, y - ch / 2 - 6 / E, cw + 12 / E, ch + 12 / E);
    g.globalCompositeOperation = "source-over";
    g.fillStyle = c(o.colorCursor || color, 0.9 * cursor * al); g.fillRect(cx, y - ch / 2, cw, ch);
  }
  g.restore();
  return x + w;
}
