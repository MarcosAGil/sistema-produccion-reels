// Flechas, caminos y procesos hechos de luz: un tubo de luz que se dibuja solo de un punto a otro, un camino con un
// pulso que lo recorre (algo que viaja: un pedido, una señal, un dato), y nodos que se encienden (los pasos de un
// proceso). Todo se suma ("lighter") y deja su brillo sobre lo que tiene debajo.
import { mezRgb } from "./base.js";
import { brillo } from "./luz.js";

// Muestrea una curva por puntos [[x, y], ...] (pasa suave por el medio de cada tramo, como una ruta) en n puntos.
function muestrea(pts, n = 80) {
  if (pts.length === 2) { const o = []; for (let i = 0; i <= n; i++) { const u = i / n; o.push([pts[0][0] + (pts[1][0] - pts[0][0]) * u, pts[0][1] + (pts[1][1] - pts[0][1]) * u]); } return o; }
  const out = [], segs = pts.length - 2;
  for (let s = 0; s < segs; s++) {
    const a = s === 0 ? pts[0] : [(pts[s][0] + pts[s + 1][0]) / 2, (pts[s][1] + pts[s + 1][1]) / 2];
    const c = pts[s + 1], b = s === segs - 1 ? pts[s + 2] : [(pts[s + 1][0] + pts[s + 2][0]) / 2, (pts[s + 1][1] + pts[s + 2][1]) / 2];
    const m = Math.ceil(n / segs);
    for (let i = s === 0 ? 0 : 1; i <= m; i++) { const u = i / m, v = 1 - u; out.push([v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], v * v * a[1] + 2 * v * u * c[1] + u * u * b[1]]); }
  }
  return out;
}
// Las longitudes acumuladas de una lista de puntos.
function largos(m) { const L = [0]; for (let i = 1; i < m.length; i++) L.push(L[i - 1] + Math.hypot(m[i][0] - m[i - 1][0], m[i][1] - m[i - 1][1])); return L; }

// puntoEn(pts, u): dónde está y hacia dónde va algo que recorre el camino pts en u (0 a 1): { x, y, ang }.
// Para poner encima lo que viaja (una caja, un coche, una gota, una persona).
export function puntoEn(pts, u) {
  const m = muestrea(pts), L = largos(m), d = Math.max(0, Math.min(1, u)) * L[L.length - 1];
  let i = 1; while (i < m.length - 1 && L[i] < d) i++;
  const f = (d - L[i - 1]) / ((L[i] - L[i - 1]) || 1), x = m[i - 1][0] + (m[i][0] - m[i - 1][0]) * f, y = m[i - 1][1] + (m[i][1] - m[i - 1][1]) * f;
  return { x, y, ang: Math.atan2(m[i][1] - m[i - 1][1], m[i][0] - m[i - 1][0]) };
}

// camino(g, pts, u, o): un tubo de luz que pasa suave por los puntos pts ([[x, y], ...]) y se dibuja de principio a fin
// según u (0 a 1). o.color "r,g,b" · o.grosor (18) · o.al · o.desde: de 0 a 1, dónde empieza (para que se borre por
// detrás) · o.pulso: posición de 0 a 1 de un destello que lo recorre (null, ninguno) · o.discontinuo: true para
// trazos (lo que aún no ha pasado, lo que se planea). Devuelve la punta { x, y, ang }.
export function camino(g, pts, u, o = {}) {
  const { color = "120,220,255", grosor = 18, al = 1, desde = 0, pulso = null, discontinuo = false } = o;
  const m = muestrea(pts), L = largos(m), tot = L[L.length - 1], d0 = desde * tot, d1 = Math.max(0, Math.min(1, u)) * tot;
  const tramo = []; let punta = null;
  for (let i = 0; i < m.length; i++) {
    if (L[i] < d0) continue;
    if (L[i] > d1) { if (i > 0 && L[i - 1] <= d1) { const f = (d1 - L[i - 1]) / ((L[i] - L[i - 1]) || 1); tramo.push([m[i - 1][0] + (m[i][0] - m[i - 1][0]) * f, m[i - 1][1] + (m[i][1] - m[i - 1][1]) * f]); } break; }
    tramo.push(m[i]);
  }
  if (tramo.length >= 2) {
    const a = tramo[tramo.length - 2], b = tramo[tramo.length - 1];
    punta = { x: b[0], y: b[1], ang: Math.atan2(b[1] - a[1], b[0] - a[0]) };
    const A = g.globalAlpha;
    g.save(); g.globalAlpha = A * al; g.lineCap = "round"; g.lineJoin = "round";
    if (discontinuo) g.setLineDash([grosor * 1.6, grosor * 1.4]);
    const traza = () => { g.beginPath(); tramo.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); };
    g.strokeStyle = "rgba(0,0,0,0.45)"; g.lineWidth = grosor * 1.25; g.save(); g.translate(4, 8); traza(); g.restore();
    g.globalCompositeOperation = "lighter";
    g.strokeStyle = `rgba(${color},0.22)`; g.lineWidth = grosor * 3.2; traza();
    g.strokeStyle = `rgba(${color},0.95)`; g.lineWidth = grosor; traza();
    g.strokeStyle = `rgba(${mezRgb(color, "255,255,255", 0.7)},0.9)`; g.lineWidth = grosor * 0.32; traza();
    g.restore();
  } else if (tramo.length === 1) punta = { x: tramo[0][0], y: tramo[0][1], ang: 0 };
  if (pulso != null && pulso >= 0 && pulso <= 1) { const p = puntoEn(pts, pulso); brillo(g, p.x, p.y, grosor * 9, color, al); brillo(g, p.x, p.y, grosor * 3, "255,255,255", al * 0.9); }
  return punta;
}

// flecha(g, pts, u, o): un camino de luz con su punta de flecha, que se dibuja de inicio a fin con u. pts: dos puntos
// (recta) o más (curva por ellos). o: lo de camino, más o.curva: para dos puntos, cuánto se arquea (−1 a 1).
export function flecha(g, pts, u, o = {}) {
  const { color = "120,220,255", grosor = 18, al = 1, curva = 0 } = o;
  let P = pts;
  if (pts.length === 2 && curva) {
    const [a, b] = pts, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1];
    P = [a, [mx - dy * curva * 0.5, my + dx * curva * 0.5], b];
  }
  // el trazo se acorta un poco para que acabe donde empieza la punta
  const p = camino(g, P, u * 0.985, o);
  if (!p || u <= 0.02) return p;
  const A = g.globalAlpha, s = grosor * 2.6 * Math.min(1, u * 6);
  g.save(); g.globalAlpha = A * al; g.translate(p.x, p.y); g.rotate(p.ang);
  g.beginPath(); g.moveTo(s * 0.9, 0); g.lineTo(-s * 0.55, -s * 0.7); g.lineTo(-s * 0.25, 0); g.lineTo(-s * 0.55, s * 0.7); g.closePath();
  g.fillStyle = "rgba(0,0,0,0.4)"; g.save(); g.translate(3, 6); g.fill(); g.restore();
  g.globalCompositeOperation = "lighter"; g.fillStyle = `rgba(${color},1)`; g.fill();
  g.fillStyle = `rgba(${mezRgb(color, "255,255,255", 0.6)},0.7)`; g.beginPath(); g.moveTo(s * 0.6, 0); g.lineTo(-s * 0.3, -s * 0.35); g.lineTo(-s * 0.15, 0); g.closePath(); g.fill();
  g.restore();
  brillo(g, p.x, p.y, s * 4, color, 0.5 * al);
  return p;
}

// nodo(g, x, y, r, o): un paso de un proceso: un disco de cristal oscuro con anillo de luz que se enciende (o.luz de
// 0 a 1). o.color "r,g,b" · o.texto: un número o una palabra corta dentro · o.al · o.dibuja(g, x, y, r): un icono
// propio dentro (una casa, un sobre, una caja), dibujado con las formas del kit.
export function nodo(g, x, y, r, o = {}) {
  const { color = "120,220,255", luz = 1, texto = "", al = 1 } = o;
  if (al <= 0.003) return;
  const A = g.globalAlpha;
  g.save(); g.globalAlpha = A * al;
  brillo(g, x, y, r * 5, color, 0.15 + 0.55 * luz);
  g.shadowColor = "rgba(0,0,0,0.6)"; g.shadowBlur = r * 0.5; g.shadowOffsetY = r * 0.18;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
  const dg = g.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.1, x, y, r);
  dg.addColorStop(0, `rgba(${mezRgb("30,36,56", color, 0.35 * luz)},1)`); dg.addColorStop(1, "rgba(8,10,18,1)");
  g.fillStyle = dg; g.fill();
  g.shadowColor = "rgba(0,0,0,0)";
  g.strokeStyle = `rgba(${mezRgb("120,130,150", color, luz)},${0.6 + 0.4 * luz})`; g.lineWidth = r * 0.1;
  if (luz > 0.02) { g.shadowColor = `rgba(${color},${luz})`; g.shadowBlur = r * 0.4; }
  g.beginPath(); g.arc(x, y, r * 0.93, 0, Math.PI * 2); g.stroke();
  g.shadowBlur = 0; g.shadowColor = "rgba(0,0,0,0)";
  g.strokeStyle = "rgba(255,255,255,0.25)"; g.lineWidth = r * 0.04; g.beginPath(); g.arc(x, y, r * 0.8, Math.PI * 1.1, Math.PI * 1.6); g.stroke();
  if (o.dibuja) o.dibuja(g, x, y, r);
  else if (texto) {
    g.font = `800 ${Math.round(r * (String(texto).length > 2 ? 0.5 : 0.9))}px Figtree`; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = luz > 0.5 ? "#ffffff" : "rgba(255,255,255,0.55)"; if (luz > 0.5) { g.shadowColor = `rgba(${color},0.9)`; g.shadowBlur = r * 0.25; }
    g.fillText(String(texto), x, y + r * 0.05);
  }
  g.restore();
}
