// trazos.js: la geometría de los tubos. En neón todo es un tubo de vidrio doblado: un DIBUJO es una lista de TRAMOS, y
// cada tramo es una lista de puntos [x, y] (un tubo seguido, con un electrodo en cada punta). Un tramo cerrado acaba
// en su primer punto (los dos electrodos juntos, como en un letrero de verdad).
// Este archivo no dibuja: solo hace puntos (lo usan también los subtítulos, en Node). Lo pinta tubo() (tubo.js).
//
//   T.linea(x0, y0, x1, y1)          T.poli([[x, y], ...])          T.curva([[x, y], ...], cerrado)
//   T.arco(cx, cy, r, a0, a1)        T.circulo(cx, cy, r)           T.elipse(cx, cy, rx, ry)
//   T.rect(x, y, an, al, radio)      T.onda(x0, y, x1, alto, vueltas)   T.zigzag(...)   T.espiral(...)
//   T.mueve(dibujo, dx, dy, escala, giro, cx, cy)    T.junta(a, b, ...)    largo(tramo)    trozo(tramo, s0, s1)
// Los ángulos van en grados, con 0 a la derecha y 90 abajo (como el canvas).

const R = Math.PI / 180;
const paso = 7;   // un punto cada 7 px en los arcos: los tubos se ven lisos

/** Un arco como lista de puntos (grados; de a0 a a1, en el sentido que sea). */
export function arcoPts(cx, cy, rx, ry, a0, a1) {
  const n = Math.max(4, Math.ceil((Math.abs(a1 - a0) * R * Math.max(rx, ry)) / paso));
  const pts = [];
  for (let i = 0; i <= n; i++) { const a = (a0 + ((a1 - a0) * i) / n) * R; pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); }
  return pts;
}
/** Junta trozos de puntos en un solo tramo (sin repetir el punto de unión). */
export function seguido(...partes) {
  const out = [];
  for (const p of partes) for (const q of p) { const u = out[out.length - 1]; if (!u || Math.hypot(u[0] - q[0], u[1] - q[1]) > 0.01) out.push(q); }
  return out;
}
/** Redondea las esquinas de una poligonal (radio r): el vidrio se dobla con un radio de un grueso de tubo, más o menos. */
export function redondea(pts, r = 14, cerrado = false) {
  if (pts.length < 3 || r <= 0) return pts;
  const n = pts.length, out = [];
  const q = cerrado ? pts.slice(0, pts[0][0] === pts[n - 1][0] && pts[0][1] === pts[n - 1][1] ? n - 1 : n) : pts;
  const m = q.length;
  for (let i = 0; i < m; i++) {
    const b = q[i];
    if (!cerrado && (i === 0 || i === m - 1)) { out.push(b); continue; }
    const a = q[(i - 1 + m) % m], c = q[(i + 1) % m];
    const la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const rr = Math.min(r, la * 0.45, lc * 0.45);
    const p1 = [b[0] + ((a[0] - b[0]) / la) * rr, b[1] + ((a[1] - b[1]) / la) * rr], p2 = [b[0] + ((c[0] - b[0]) / lc) * rr, b[1] + ((c[1] - b[1]) / lc) * rr];
    const k = 6;
    for (let j = 0; j <= k; j++) { const u = j / k, v = 1 - u; out.push([v * v * p1[0] + 2 * v * u * b[0] + u * u * p2[0], v * v * p1[1] + 2 * v * u * b[1] + u * u * p2[1]]); }
  }
  if (cerrado) out.push(out[0]);
  return out;
}
/** Curva suave (Catmull-Rom) por los puntos. */
export function suaviza(pts, cerrado = false, sub = 8) {
  const n = pts.length;
  if (n < 3) return pts.slice();
  const q = (i) => pts[cerrado ? (i + n) % n : Math.max(0, Math.min(n - 1, i))], out = [];
  const tramos = cerrado ? n : n - 1;
  for (let i = 0; i < tramos; i++) {
    const [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)];
    const l = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.max(2, Math.min(sub * 3, Math.ceil(l / paso)));
    for (let j = 0; j < k; j++) {
      const u = j / k, u2 = u * u, u3 = u2 * u;
      out.push([0, 1].map((e) => 0.5 * (2 * b[e] + (-a[e] + c[e]) * u + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * u2 + (-a[e] + 3 * b[e] - 3 * c[e] + d[e]) * u3)));
    }
  }
  out.push(cerrado ? out[0] : pts[n - 1]);
  return out;
}

// ============ las formas base: cada una devuelve un DIBUJO (lista de tramos) ============
export const T = {
  linea: (x0, y0, x1, y1) => [[[x0, y0], [x1, y1]]],
  /** Poligonal con las esquinas dobladas (r: radio de la dobladura). */
  poli: (pts, r = 12, cerrado = false) => [redondea(cerrado ? [...pts, pts[0]] : pts, r, cerrado)],
  curva: (pts, cerrado = false) => [suaviza(pts, cerrado)],
  arco: (cx, cy, r, a0, a1) => [arcoPts(cx, cy, r, r, a0, a1)],
  /** Un círculo cerrado; empieza y acaba abajo (ahí van los electrodos), o en el ángulo a0. */
  circulo: (cx, cy, r, a0 = 90) => [arcoPts(cx, cy, r, r, a0, a0 + 360)],
  elipse: (cx, cy, rx, ry, a0 = 90) => [arcoPts(cx, cy, rx, ry, a0, a0 + 360)],
  /** Un rectángulo de tubo, cerrado, con las esquinas dobladas (radio r). Empieza abajo en el centro. */
  rect: (x, y, an, al, r = 18) => {
    const m = x + an / 2;
    return [redondea([[m, y + al], [x, y + al], [x, y], [x + an, y], [x + an, y + al], [m, y + al]], r, false)];
  },
  /** Una onda de x0 a x1 a la altura y (alto: lo que sube y baja; vueltas: cuántas ondas). */
  onda: (x0, y, x1, alto = 20, vueltas = 3, fase = 0) => {
    const n = Math.max(8, Math.ceil(Math.abs(x1 - x0) / paso)), pts = [];
    for (let i = 0; i <= n; i++) { const u = i / n; pts.push([x0 + (x1 - x0) * u, y + alto * Math.sin(u * vueltas * 2 * Math.PI + fase)]); }
    return [pts];
  },
  zigzag: (x0, y0, x1, y1, n = 5, alto = 30) => {
    const pts = [], dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
    for (let i = 0; i <= n * 2; i++) { const u = i / (n * 2), s = i === 0 || i === n * 2 ? 0 : i % 2 ? 1 : -1; pts.push([x0 + dx * u + nx * alto * s, y0 + dy * u + ny * alto * s]); }
    return [redondea(pts, 8)];
  },
  espiral: (cx, cy, r0, r1, vueltas = 2.5, a0 = 0) => {
    const n = Math.ceil(vueltas * 60), pts = [];
    for (let i = 0; i <= n; i++) { const u = i / n, a = (a0 + u * vueltas * 360) * R, r = r0 + (r1 - r0) * u; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    return [pts];
  },
  /** Una estrella de n puntas (r: fuera; ri: dentro). */
  estrella: (cx, cy, r, ri = r * 0.45, n = 5, giro = -90) => {
    const pts = [];
    for (let i = 0; i < n * 2; i++) { const a = (giro + (i * 180) / n) * R, rr = i % 2 ? ri : r; pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); }
    return [redondea([...pts, pts[0]], 6, true)];
  },
  /** Mueve, escala y gira un dibujo (alrededor de cx, cy). */
  mueve: (d, dx = 0, dy = 0, s = 1, giro = 0, cx = 0, cy = 0) => {
    const co = Math.cos(giro * R), si = Math.sin(giro * R);
    return d.map((tr) => tr.map(([x, y]) => { const u = (x - cx) * s, v = (y - cy) * s; return [cx + u * co - v * si + dx, cy + u * si + v * co + dy]; }));
  },
  /** Varios dibujos en uno. */
  junta: (...ds) => ds.flat(),
};

// ============ medir y partir ============
/** Lo que mide un tramo, y las distancias acumuladas. */
export function largo(tr) {
  let s = 0; const ac = [0];
  for (let i = 1; i < tr.length; i++) { s += Math.hypot(tr[i][0] - tr[i - 1][0], tr[i][1] - tr[i - 1][1]); ac.push(s); }
  return { total: s, ac };
}
/** El trozo de un tramo entre las distancias s0 y s1 (en px a lo largo del tubo). */
export function trozo(tr, s0, s1, med = largo(tr)) {
  const { ac, total } = med;
  s0 = Math.max(0, s0); s1 = Math.min(total, s1);
  if (s1 <= s0) return [];
  const punto = (s) => {
    let i = 1; while (i < ac.length - 1 && ac[i] < s) i++;
    const d = ac[i] - ac[i - 1] || 1, u = (s - ac[i - 1]) / d;
    return [tr[i - 1][0] + (tr[i][0] - tr[i - 1][0]) * u, tr[i - 1][1] + (tr[i][1] - tr[i - 1][1]) * u];
  };
  const out = [punto(s0)];
  for (let i = 0; i < tr.length; i++) if (ac[i] > s0 && ac[i] < s1) out.push(tr[i]);
  out.push(punto(s1));
  return out;
}
/** El punto y la dirección a la distancia s de un tramo. */
export function enTramo(tr, s, med = largo(tr)) {
  const p = trozo(tr, Math.max(0, s - 2), Math.min(med.total, s + 2), med);
  const a = p[0] || tr[0], b = p[p.length - 1] || tr[tr.length - 1];
  return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) };
}
/** La caja de un dibujo: { x0, y0, x1, y1 }. */
export function limites(d) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const tr of d) for (const [x, y] of tr) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  return { x0, y0, x1, y1 };
}
