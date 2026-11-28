// La base del cuaderno: el estado del fotograma, el azar con semilla, las cuentas y las formas base.
// Todo lo demás del kit (trazo, papel, letra, figuras, objetos, datos) se apoya en esto.
//
// EL ESTADO   S.g es el lienzo 2D que se está dibujando; S.t, el segundo del vídeo; S.B, el «hervor»: cambia 12 veces
//             por segundo (el temblor de la línea se vuelve a sortear cada vez, como un dibujo animado «a dos»).
//             main.js lo pone antes de cada fotograma. Ninguna pieza guarda nada de un fotograma al siguiente.
// EL AZAR     RNG(...claves) da siempre lo mismo con las mismas claves. Lo que es estructura (dónde cae un garabato,
//             cuánto mide una raya) va sin S.B; lo que tiembla lleva S.B en la clave.
// Adaptado del kit «sketchbook» de cth9191/animate (MIT, mira LICENCIA-animate.txt): RNG, resample, subPath, trace.
export const W = 1080, H = 1920, TAU = Math.PI * 2;
export const S = { g: null, t: 0, B: 0 };

// ---------- azar con semilla ----------
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function hash(...xs) {
  let h = 2166136261 >>> 0;
  for (const x of xs) {
    const s = String(x);
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    h ^= 124; h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
export function RNG(...xs) {
  const f = mulberry32(hash(...xs));
  return { f, r: (a, b) => a + (b - a) * f(), n: (amt) => (f() * 2 - 1) * amt, i: (a, b) => a + Math.floor(f() * (b - a + 1)), pick: (arr) => arr[Math.floor(f() * arr.length)] };
}

// ---------- cuentas ----------
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, k) => a + (b - a) * k;
export const tramo = (t, a, b) => clamp((t - a) / (b - a));          // 0..1 entre a y b
export const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export const EZ = {
  o2: (t) => 1 - (1 - clamp(t)) ** 2,
  o3: (t) => 1 - (1 - clamp(t)) ** 3,
  i2: (t) => clamp(t) ** 2,
  io: (t) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2; },
  back: (t) => { t = clamp(t) - 1; return 1 + 2.70158 * t * t * t + 1.70158 * t * t; },
};
// a dos: el tiempo que avanza a saltos de 1/12 s (lo que se mueve «dibujado» va a dos; la cámara, suave)
export const aDos = (t) => Math.floor(t * 12) / 12;
// un salto en t0 (0 antes; sube con rebote): para lo único que no se dibuja, la reacción (¡!, un sello, un bote)
export const salta = (t, t0, d = 0.25) => (t < t0 ? 0 : EZ.back((t - t0) / d));
// se dibuja entre t0 y t0 + d (0..1), para pasar como «dib» a cualquier pieza
export const dibuja = (t, t0, d = 0.8) => clamp((t - t0) / d);

// ---------- puntos ----------
export function resample(P, cerrado, paso) {
  const out = [], n = P.length, m = cerrado ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const a = P[i], b = P[(i + 1) % n], k = Math.max(1, Math.ceil(dist(a, b) / paso));
    for (let j = 0; j < k; j++) out.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]);
  }
  if (!cerrado) out.push(P[n - 1]);
  return out;
}
export function largo(P) { let L = 0; for (let i = 1; i < P.length; i++) L += dist(P[i - 1], P[i]); return L; }
export function subPath(P, frac) {
  let want = largo(P) * clamp(frac);
  const out = [P[0]];
  for (let i = 1; i < P.length; i++) {
    const d = dist(P[i - 1], P[i]);
    if (want >= d) { out.push(P[i]); want -= d; }
    else { const k = want / (d || 1); out.push([lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k)]); break; }
  }
  return out;
}
export function bbox(P, pad = 0) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [x, y] of P) { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; }
  return { x0: x0 - pad, y0: y0 - pad, x1: x1 + pad, y1: y1 + pad };
}
// una polilínea suave (curvas por los puntos medios), en el lienzo g
export function trace(P, cerrado, g = S.g) {
  g.beginPath();
  const n = P.length; if (n < 2) return;
  if (cerrado) {
    g.moveTo((P[n - 1][0] + P[0][0]) / 2, (P[n - 1][1] + P[0][1]) / 2);
    for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n]; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
    g.closePath();
  } else {
    g.moveTo(P[0][0], P[0][1]);
    for (let i = 1; i < n - 1; i++) { const p = P[i], q = P[i + 1]; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
    g.lineTo(P[n - 1][0], P[n - 1][1]);
  }
}

// ---------- formas base (todas devuelven puntos; se dibujan con trazo.js) ----------
export function elipse(cx, cy, rx, ry, rot = 0, n = 64) {
  const P = [], c = Math.cos(rot), s = Math.sin(rot);
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU, x = Math.cos(a) * rx, y = Math.sin(a) * ry; P.push([cx + x * c - y * s, cy + x * s + y * c]); }
  return P;
}
// un arco de a0 a a1 (radianes; 0 a la derecha, π/2 abajo)
export function arco(cx, cy, rx, a0, a1, n = 18, ry = rx) {
  const P = [];
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; P.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
  return P;
}
// un círculo a mano: se pasa de su principio y se abre un poco (sobra: cuánto más de una vuelta)
export function lazo(cx, cy, rx, ry = rx, sobra = 0.07, a0 = -2.2) {
  const N = Math.max(24, Math.ceil((rx + ry) * 0.35)), P = [];
  for (let i = 0; i <= N; i++) { const u = i / N, a = a0 + u * TAU * (1 + sobra), s = 1 + 0.035 * u * Math.sign(sobra); P.push([cx + Math.cos(a) * rx * s, cy + Math.sin(a) * ry * s]); }
  return P;
}
// una caja de un trazo, esquinas redondeadas r; la línea acaba un poco pasada de donde empezó
export function caja(x, y, w, h, r = 0, sobra = 0.04) {
  r = Math.min(r, w / 2, h / 2);
  const P = [], esq = (cx, cy, a0) => { for (let i = 0; i <= 6; i++) { const a = a0 + (i / 6) * Math.PI / 2; P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
  esq(x + w - r, y + r, -Math.PI / 2); esq(x + w - r, y + h - r, 0); esq(x + r, y + h - r, Math.PI / 2); esq(x + r, y + r, Math.PI);
  if (sobra > 0) P.push([x + r + w * sobra, y - 1.5]); else P.push(P[0]);
  return P;
}
// mueve, gira y escala unos puntos
export function mueve(P, tx, ty, rot = 0, sx = 1, sy = sx) {
  const c = Math.cos(rot), s = Math.sin(rot);
  return P.map(([x, y]) => [tx + x * sx * c - y * sy * s, ty + x * sx * s + y * sy * c]);
}
export const cierra = (P) => [...P, P[0]];
// dónde cae (x, y) del mundo en la pantalla (con la cámara puesta)
export function enPantalla(x, y, g = S.g) { const m = g.getTransform(); return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]; }
