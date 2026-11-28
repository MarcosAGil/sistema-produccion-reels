// El trazo: la línea que se dibuja sola. Todo el estilo sale de aquí: un camino de puntos que se dibuja hasta u (de 0
// a 1), fino, con un brillo suave alrededor y, si quieres, una cabeza (el punto que va dibujando).
import { TINTA, c, escala } from "./tinta.js";

// Opciones comunes de todas las piezas de línea:
//   ancho  grosor en px de pantalla (2,4 lo normal; 1,2 lo de fondo; 4 lo que manda)
//   color  "r,g,b" (TINTA.linea si no dices nada)
//   al     transparencia (0 a 1)
//   brillo cuánto brilla alrededor (0 sin brillo, 1 lo normal, 2 encendido)
//   discontinua [trazo, hueco] en px; corre: desplaza los trazos (para que la línea avance, como una cinta)
//   cabeza radio del punto que dibuja (0 sin punto)
//   desde  empieza a dibujar en ese punto del camino (0 a 1): con u, se ve solo un tramo que viaja
// (una opción que llega como undefined se ignora: se queda la de por defecto)
const sinVacios = (o = {}) => { const r = {}; for (const k in o) if (o[k] !== undefined) r[k] = o[k]; return r; };
const O = (o) => ({ ancho: 2.4, color: TINTA.linea, al: 1, brillo: 1, discontinua: null, corre: 0, cabeza: 0, desde: 0, ...sinVacios(o) });

// Lo largo que es cada tramo de un camino (se puede guardar: no cambia).
export function medir(pts) {
  const acu = [0];
  for (let i = 1; i < pts.length; i++) acu.push(acu[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return acu;
}
// El punto del camino a u de su largo (0 a 1), con su dirección: { x, y, ang }.
export function enCamino(pts, u, acu = medir(pts)) {
  const L = acu[acu.length - 1] * Math.max(0, Math.min(1, u));
  let i = 1;
  while (i < pts.length - 1 && acu[i] < L) i++;
  const a = pts[i - 1], b = pts[i], s = acu[i] - acu[i - 1] || 1, f = (L - acu[i - 1]) / s;
  return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) };
}

function camino(g, pts, u0, u1, acu) {
  const L = acu[acu.length - 1], A = L * u0, B = L * u1;
  g.beginPath();
  let empezado = false;
  for (let i = 1; i < pts.length; i++) {
    if (acu[i] < A) continue;
    const a = pts[i - 1], b = pts[i], s = acu[i] - acu[i - 1] || 1;
    if (!empezado) { const f = Math.max(0, (A - acu[i - 1]) / s); g.moveTo(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f); empezado = true; }
    if (acu[i] >= B) { const f = (B - acu[i - 1]) / s; g.lineTo(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f); return; }
    g.lineTo(b[0], b[1]);
  }
}

// Pinta un camino ya hecho (g.beginPath...) con el estilo: brillo ancho y suave por debajo, línea fina encima.
export function pintar(g, o) {
  o = O(o);
  if (o.al <= 0.004) return;
  const E = escala();
  g.save();
  g.lineCap = "round"; g.lineJoin = "round";
  g.globalCompositeOperation = "lighter";
  if (o.discontinua) { g.setLineDash(o.discontinua.map((x) => x / E)); g.lineDashOffset = -o.corre / E; }
  if (o.brillo > 0) {
    g.strokeStyle = c(o.color, 0.07 * o.brillo * o.al); g.lineWidth = (o.ancho * 6) / E; g.stroke();
    g.strokeStyle = c(o.color, 0.16 * o.brillo * o.al); g.lineWidth = (o.ancho * 2.6) / E; g.stroke();
  }
  g.strokeStyle = c(o.color, o.al); g.lineWidth = o.ancho / E; g.stroke();
  g.restore();
}

// Un camino de puntos [[x, y], ...] dibujado hasta u. Devuelve dónde va la punta ({ x, y, ang }).
export function trazo(g, pts, u = 1, o = {}) {
  if (pts.length < 2) return null;
  o = O(o);
  const acu = o.acu || medir(pts), u1 = Math.max(0, Math.min(1, u)), u0 = Math.min(u1, o.desde);
  if (u1 <= u0 + 1e-4) return null;
  camino(g, pts, u0, u1, acu);
  pintar(g, o);
  const p = enCamino(pts, u1, acu);
  if (o.cabeza > 0 && u1 < 1) cabeza(g, p.x, p.y, o.cabeza, o);
  return p;
}

// El punto que va dibujando: macizo, con un brillo.
export function cabeza(g, x, y, r, o = {}) {
  o = O(o);
  const E = escala(), R = r / E;
  g.save();
  g.globalCompositeOperation = "lighter";
  const h = g.createRadialGradient(x, y, 0, x, y, R * 4);
  h.addColorStop(0, c(o.color, 0.45 * o.al)); h.addColorStop(1, c(o.color, 0));
  g.fillStyle = h; g.beginPath(); g.arc(x, y, R * 4, 0, 6.2832); g.fill();
  g.restore();
  g.fillStyle = c(o.color, o.al); g.beginPath(); g.arc(x, y, R, 0, 6.2832); g.fill();
}

// Una recta de a a b, dibujada hasta u.
export const linea = (g, x1, y1, x2, y2, u = 1, o = {}) => trazo(g, [[x1, y1], [x2, y2]], u, o);

// Un camino suave que pasa por esos puntos (Catmull-Rom): devuelve los puntos para trazo(). n: puntos por tramo.
export function suavizar(pts, n = 16, cerrado = false) {
  const P = cerrado ? [pts[pts.length - 1], ...pts, pts[0], pts[1]] : [pts[0], ...pts, pts[pts.length - 1]], out = [];
  for (let i = 1; i < P.length - 2; i++) {
    const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
    for (let s = 0; s < n; s++) {
      const t = s / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)));
    }
  }
  out.push(cerrado ? out[0] : pts[pts.length - 1]);
  return out;
}

// Un arco de circunferencia de a0 a a1 (radianes; 0 a la derecha, crece en el sentido del reloj), dibujado hasta u.
export function arco(g, x, y, r, a0, a1, u = 1, o = {}) {
  const n = Math.max(8, Math.ceil(Math.abs(a1 - a0) * r / 6)), pts = [];
  for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
  return trazo(g, pts, u, o);
}
// Un círculo que se dibuja desde arriba, en el sentido del reloj.
export const circulo = (g, x, y, r, u = 1, o = {}) => arco(g, x, y, r, -Math.PI / 2 + (o.inicio || 0), Math.PI * 1.5 + (o.inicio || 0), u, o);
// Una elipse (rx, ry) girada giro, dibujada hasta u desde el ángulo inicio.
export function elipse(g, x, y, rx, ry, giro = 0, u = 1, o = {}) {
  const n = 96, pts = [], a0 = o.inicio ?? -Math.PI / 2, cg = Math.cos(giro), sg = Math.sin(giro);
  for (let i = 0; i <= n; i++) { const a = a0 + (i / n) * Math.PI * 2, ex = Math.cos(a) * rx, ey = Math.sin(a) * ry; pts.push([x + ex * cg - ey * sg, y + ex * sg + ey * cg]); }
  return trazo(g, pts, u, o);
}
// Un polígono regular de n lados (radio r), dibujado hasta u. giro: 0 = un vértice arriba.
export function poligono(g, x, y, r, n, u = 1, o = {}) {
  const pts = [];
  for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + (o.giro || 0) + (i / n) * Math.PI * 2; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
  return trazo(g, pts, u, o);
}
// Un rectángulo (x, y: esquina de arriba a la izquierda), dibujado hasta u desde esa esquina.
export const rect = (g, x, y, w, h, u = 1, o = {}) => trazo(g, [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], u, o);

// Una flecha: el camino hasta u, y la punta (dos líneas cortas) cuando ya ha salido. tam: lo largo de la punta.
export function flecha(g, pts, u = 1, o = {}) {
  const p = trazo(g, pts, u, { ...o, cabeza: 0 });
  if (!p) return null;
  const tam = (o.tam || 34) * Math.min(1, u * 6), E = escala(), T = tam / E;
  const A = p.ang + Math.PI;
  g.beginPath();
  g.moveTo(p.x + Math.cos(A + 0.45) * T, p.y + Math.sin(A + 0.45) * T); g.lineTo(p.x, p.y); g.lineTo(p.x + Math.cos(A - 0.45) * T, p.y + Math.sin(A - 0.45) * T);
  pintar(g, o);
  return p;
}

// Una superficie que ondea de x0 a x1 a la altura y (el agua de un vaso, un mar, una tela): devuelve los puntos para
// trazo() o velo(). o: amp (6 px), largo (la longitud de la onda, 160), vel (lo que corre, 3), n (puntos, 40),
// quietos (true: los extremos no se mueven, como el agua pegada a las paredes).
export function ola(x0, x1, y, t = 0, o = {}) {
  const { amp = 6, largo = 160, vel = 3, n = 40, quietos = true } = o, pts = [];
  for (let i = 0; i <= n; i++) {
    const q = i / n, x = x0 + (x1 - x0) * q, borde = quietos ? Math.sin(q * Math.PI) : 1;
    pts.push([x, y + Math.sin((x / largo) * 6.2832 - t * vel) * amp * borde + Math.sin((x / largo) * 3.1 + t * vel * 0.7) * amp * 0.35 * borde]);
  }
  return pts;
}
