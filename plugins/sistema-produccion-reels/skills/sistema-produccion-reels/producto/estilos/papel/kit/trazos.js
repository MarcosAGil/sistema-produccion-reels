// Los trazos: la línea que se dibuja sola, con el mismo grosor de tinta en todo el vídeo y en perspectiva de verdad
// (más fina a lo lejos). Todo en coordenadas de la hoja.
//
//   const c = curva([[0, 0], [200, -80], [400, -300]]);    // una curva suave que pasa por esos puntos
//   const punta = trazo(g, cam, c, 0.6, { ancho: 10 });    // dibuja el 60 % de su largo; devuelve dónde va la punta
import * as k from "#kit";
import { P, enHoja } from "./camara.js";
import { color, tema } from "./paleta.js";

// curva(puntos, n): una curva suave (Catmull-Rom) que pasa por todos los puntos, partida en trozos cortos, con su
// largo acumulado. recta: true la deja con esquinas (una línea quebrada, una escalera).
export function curva(puntos, { n = 18, recta = false } = {}) {
  const pts = [];
  if (recta || puntos.length < 3) {
    for (let i = 0; i < puntos.length - 1; i++) {
      const [a, b] = [puntos[i], puntos[i + 1]];
      for (let j = 0; j < n; j++) pts.push([a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n]);
    }
    pts.push(puntos[puntos.length - 1]);
  } else {
    for (let i = 0; i < puntos.length - 1; i++) {
      const p0 = puntos[Math.max(0, i - 1)], p1 = puntos[i], p2 = puntos[i + 1], p3 = puntos[Math.min(puntos.length - 1, i + 2)];
      for (let j = 0; j < n; j++) {
        const u = j / n, u2 = u * u, u3 = u2 * u;
        const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3);
        pts.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
      }
    }
    pts.push(puntos[puntos.length - 1]);
  }
  const L = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, L, largo: L[L.length - 1], nodos: puntos };
}

// El punto a una fracción u del largo de la curva (0 el principio, 1 el final): [x, y, ángulo].
export function en(c, u) {
  const s = Math.max(0, Math.min(1, u)) * c.largo;
  let i = 1;
  while (i < c.L.length - 1 && c.L[i] < s) i++;
  const a = c.pts[i - 1], b = c.pts[i], f = (s - c.L[i - 1]) / ((c.L[i] - c.L[i - 1]) || 1);
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[1] - a[1], b[0] - a[0])];
}
// La fracción del largo a la que la curva llega a la x dada (para que la punta llegue a un mes, a un dato).
export function enX(c, x) {
  for (let i = 1; i < c.pts.length; i++) if (c.pts[i][0] >= x) {
    const a = c.pts[i - 1], b = c.pts[i], f = (x - a[0]) / ((b[0] - a[0]) || 1);
    return (c.L[i - 1] + (c.L[i] - c.L[i - 1]) * f) / c.largo;
  }
  return 1;
}

// Los puntos de la curva de la fracción u0 a la u1.
function tramoDe(c, u0, u1) {
  const s0 = u0 * c.largo, s1 = u1 * c.largo, out = [en(c, u0)];
  for (let i = 1; i < c.pts.length - 1; i++) if (c.L[i] > s0 && c.L[i] < s1) out.push(c.pts[i]);
  out.push(en(c, u1));
  return out;
}

// trazo(g, cam, curva, u, opciones): dibuja la curva de 0 a u (o de desde a u) como una cinta de tinta con las puntas
// redondas, más fina a lo lejos. Devuelve la punta: { x, y (hoja), ang, p (en pantalla) }.
//   ancho   el grosor en píxeles de hoja (10 por defecto: la línea principal; 5 una secundaria; 3 un apunte)
//   color   un color del tema ("tinta", "rojo") o cualquiera
//   al      transparencia
//   desde   la fracción donde empieza (para que la cola se vaya: desde = u - 0,2)
//   alto    a qué altura sobre el papel (0 pegada)
export function trazo(g, cam, c, u = 1, { ancho = 10, color: col = "tinta", al = 1, desde = 0, alto = 0 } = {}) {
  u = Math.max(0, Math.min(1, u)); desde = Math.max(0, Math.min(u, desde));
  const punta = en(c, u);
  if (u - desde <= 1e-4 || al <= 0.003) return { x: punta[0], y: punta[1], ang: punta[2], p: P(cam, punta[0], punta[1], alto) };
  const ps = tramoDe(c, desde, u).map((q) => P(cam, q[0], q[1], alto)).filter(Boolean);
  if (ps.length < 2) return { x: punta[0], y: punta[1], ang: punta[2], p: ps[0] || null };
  // los dos bordes de la cinta y, en cada punta, media vuelta (así es un solo camino y la transparencia no se dobla)
  const izq = [], der = [], ang = [];
  for (let i = 0; i < ps.length; i++) {
    const a = ps[Math.max(0, i - 1)], b = ps[Math.min(ps.length - 1, i + 1)];
    let nx = -(b.y - a.y), ny = b.x - a.x;
    const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    const w = (ancho * ps[i].s) / 2;
    izq.push([ps[i].x + nx * w, ps[i].y + ny * w]); der.push([ps[i].x - nx * w, ps[i].y - ny * w]); ang.push(Math.atan2(ny, nx));
  }
  const n = ps.length - 1, w0 = (ancho * ps[0].s) / 2, w1 = (ancho * ps[n].s) / 2;
  g.save();
  g.globalAlpha *= al;
  g.fillStyle = tema[col] || col;
  g.beginPath();
  g.moveTo(izq[0][0], izq[0][1]);
  for (const q of izq) g.lineTo(q[0], q[1]);
  g.arc(ps[n].x, ps[n].y, w1, ang[n], ang[n] - Math.PI, true);
  for (let i = n; i >= 0; i--) g.lineTo(der[i][0], der[i][1]);
  g.arc(ps[0].x, ps[0].y, w0, ang[0] + Math.PI, ang[0], true);
  g.closePath(); g.fill();
  g.restore();
  return { x: punta[0], y: punta[1], ang: punta[2], p: ps[ps.length - 1] };
}

// Una línea a trazos (una referencia, una media, la caída de un punto al eje), de A a B en la hoja, dibujada hasta u.
export function discontinua(g, cam, A, B, u = 1, { ancho = 3, color: col = "gris", raya = 14, hueco = 12, al = 1 } = {}) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]) * Math.max(0, Math.min(1, u));
  if (L <= 0) return;
  const dx = (B[0] - A[0]) / Math.hypot(B[0] - A[0], B[1] - A[1]), dy = (B[1] - A[1]) / Math.hypot(B[0] - A[0], B[1] - A[1]);
  for (let s = 0; s < L; s += raya + hueco) {
    const e = Math.min(L, s + raya);
    trazo(g, cam, curva([[A[0] + dx * s, A[1] + dy * s], [A[0] + dx * e, A[1] + dy * e]], { n: 1 }), 1, { ancho, color: col, al });
  }
}

// Una flecha de A a B (en la hoja), dibujada hasta u; la cabeza sale al final.
export function flecha(g, cam, A, B, u = 1, { ancho = 6, color: col = "tinta", cabeza = 26, al = 1 } = {}) {
  if (u <= 0) return;
  const p = trazo(g, cam, curva([A, B], { n: 6 }), u, { ancho, color: col, al });
  const c = k.tramo(u, 0.75, 1);
  if (c <= 0) return;
  const ang = Math.atan2(B[1] - A[1], B[0] - A[0]), h = cabeza * c;
  for (const s of [1, -1]) trazo(g, cam, curva([[p.x, p.y], [p.x - Math.cos(ang + s * 0.5) * h, p.y - Math.sin(ang + s * 0.5) * h]], { n: 2 }), 1, { ancho, color: col, al });
}

// Un arco o un anillo alrededor de (x, y) en la hoja, de radio r, dibujado hasta u (empieza arriba y va en el sentido
// del reloj). Para marcar algo («este») o como una tarta de una sola porción (70 %).
export function arco(g, cam, x, y, r, u = 1, { ancho = 8, color: col = "rojo", al = 1, empieza = -Math.PI / 2 } = {}) {
  if (u <= 0) return;
  const n = Math.max(8, Math.ceil(64 * u)), pts = [];
  for (let i = 0; i <= n; i++) { const a = empieza + (i / n) * u * Math.PI * 2; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
  trazo(g, cam, curva(pts, { recta: true, n: 1 }), 1, { ancho, color: col, al });
}

// La punta de una línea: un punto de tinta con el centro del color del papel y, si late, un anillo que se abre.
// late: de 0 a 1 (k.pulso). tam: el radio en píxeles de hoja.
export function punta(g, cam, x, y, { tam = 16, color: col = "tinta", late = 0, al = 1 } = {}) {
  enHoja(g, cam, x, y, () => {
    g.save();
    g.globalAlpha *= al;
    if (late > 0.01) {
      g.strokeStyle = color(col, 0.55 * late); g.lineWidth = 4;
      g.beginPath(); g.arc(0, 0, tam + 70 * (1 - late) + 8, 0, Math.PI * 2); g.stroke();
    }
    g.fillStyle = tema[col] || col; g.beginPath(); g.arc(0, 0, tam, 0, Math.PI * 2); g.fill();
    g.fillStyle = tema.fondo; g.beginPath(); g.arc(0, 0, tam * 0.45, 0, Math.PI * 2); g.fill();
    g.restore();
  });
}

// Una cota, como en un plano técnico: una línea con dos topes entre A y B y su texto en medio (lo que va de un valor a
// otro: «−11», «+35 %»). Se dibuja desde el centro hacia los dos lados hasta u.
export function cota(g, cam, A, B, u = 1, { texto = "", color: col = "tinta", ancho = 4, tope = 22, tam = 54, lado = 1, al = 1 } = {}) {
  if (u <= 0) return;
  const M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], ang = Math.atan2(B[1] - A[1], B[0] - A[0]), nx = -Math.sin(ang), ny = Math.cos(ang);
  const a = [M[0] + (A[0] - M[0]) * u, M[1] + (A[1] - M[1]) * u], b = [M[0] + (B[0] - M[0]) * u, M[1] + (B[1] - M[1]) * u];
  trazo(g, cam, curva([a, b], { n: 8 }), 1, { ancho, color: col, al });
  const t = k.tramo(u, 0.85, 1);
  if (t > 0) for (const q of [A, B]) trazo(g, cam, curva([[q[0] - nx * tope * t, q[1] - ny * tope * t], [q[0] + nx * tope * t, q[1] + ny * tope * t]], { n: 1 }), 1, { ancho, color: col, al });
  if (texto && t > 0) {
    enHoja(g, cam, M[0] + nx * lado * (tam * 0.9), M[1] + ny * lado * (tam * 0.9), () => {
      g.save(); g.globalAlpha *= al * t;
      g.font = `800 ${tam}px "Inter Tight"`; g.textAlign = "center"; g.textBaseline = "middle";
      g.lineWidth = 14; g.lineJoin = "round"; g.strokeStyle = tema.fondo; g.strokeText(texto, 0, 0);
      g.fillStyle = tema[col] || col; g.fillText(texto, 0, 0);
      g.restore();
    });
  }
}

// Una flecha que se curva (de una cosa a otra, como dibujada a mano): de A a B con la tripa hacia un lado.
// curva: lo que se curva (0 recta; 0,3 una curva clara; negativo, hacia el otro lado). La cabeza sigue a la punta.
export function flechaCurva(g, cam, A, B, u = 1, { curva: cv = 0.3, ancho = 8, color: col = "tinta", cabeza = 30, al = 1 } = {}) {
  if (u <= 0) return;
  const M = [(A[0] + B[0]) / 2 - (B[1] - A[1]) * cv, (A[1] + B[1]) / 2 + (B[0] - A[0]) * cv];
  const c = curva([A, M, B], { n: 16 }), p = trazo(g, cam, c, u, { ancho, color: col, al });
  const q = en(c, Math.max(0, u - 0.02)), ang = Math.atan2(p.y - q[1], p.x - q[0]), h = cabeza * k.entra(k.tramo(u, 0.1, 0.4));
  if (h <= 0) return;
  for (const s of [1, -1]) trazo(g, cam, curva([[p.x, p.y], [p.x - Math.cos(ang + s * 0.5) * h, p.y - Math.sin(ang + s * 0.5) * h]], { n: 2 }), 1, { ancho, color: col, al });
}

// Tachar algo: un garabato de tinta en zigzag sobre lo que se va (de A a B, en la hoja), dibujado hasta u.
export function tacha(g, cam, A, B, u = 1, { color: col = "rojo", ancho = 12, alto = 40, vueltas = 3, al = 1 } = {}) {
  if (u <= 0) return;
  const pts = [];
  for (let i = 0; i <= vueltas * 2; i++) {
    const f = i / (vueltas * 2), s = i % 2 ? 1 : -1;
    pts.push([A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f + s * alto * 0.5 * (i === 0 || i === vueltas * 2 ? 0.3 : 1)]);
  }
  trazo(g, cam, curva(pts, { n: 8 }), u, { ancho, color: col, al });
}

// El hilo: la línea de tinta que une una cosa con la siguiente en el orden en que se cuentan, y va por delante de la
// cámara cuando viaja. puntos: [{ p: [x, y], t }, ...]: por dónde pasa y en qué segundo llega a cada punto.
//   const h = hilo([{ p: [-470, 0], t: 0.5 }, { p: [-470, 1400], t: 3 }]);
//   h.dibuja(g, cam, t)          // en cada fotograma, antes de las cosas (va por debajo)
//   h.u(t)                       // cuánto lleva dibujado (0 a 1); h.punta(t): dónde está su punta en la hoja
export function hilo(puntos, { ancho = 5, color: col = "tinta", al = 0.85, punta: conPunta = true } = {}) {
  if (puntos.length < 2) return { dibuja() {}, u: () => 0, punta: () => puntos[0]?.p || [0, 0], curva: null };
  const c = curva(puntos.map((h) => h.p), { n: 14 });
  const us = [0];
  for (let i = 1; i < puntos.length; i++) us.push(us[i - 1] + Math.hypot(puntos[i].p[0] - puntos[i - 1].p[0], puntos[i].p[1] - puntos[i - 1].p[1]));
  const ks = puntos.map((h, i) => [h.t, us[i] / us[us.length - 1]]), f = k.curva(ks);
  const u = (t) => (t <= ks[0][0] ? 0 : t >= ks[ks.length - 1][0] ? 1 : Math.max(0, Math.min(1, f(t))));
  return {
    curva: c, u,
    punta: (t) => en(c, u(t)),
    dibuja(g, cam, t) {
      const uu = u(t);
      if (uu <= 0) return;
      const p = trazo(g, cam, c, uu, { ancho, color: col, al });
      if (conPunta && uu < 1) punta(g, cam, p.x, p.y, { tam: ancho * 2.2, color: col, al });
    },
  };
}
