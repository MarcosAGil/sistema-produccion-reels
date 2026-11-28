// La base de la pizarra: el estado del fotograma, el azar con semilla, las cuentas y las formas base.
// Todo lo demás del kit (tiza, letra, texto, figuras, objetos, pantallas, datos, signos) se apoya en esto.
// Sirve igual en la escena (Chrome) y en los subtítulos (Node, @napi-rs/canvas): no toca nada del navegador al cargar.
//
// EL ESTADO  S.g es la capa de tiza que se está dibujando (un lienzo 2D); S.fondo, el lienzo de la pizarra (debajo);
//            S.t, el segundo del vídeo; S.B, el paso «a doce» (cambia 12 veces por segundo, para el polvo).
//            main.js lo pone antes de cada plano. Ninguna pieza guarda nada de un fotograma al siguiente.
// EL AZAR    RNG(...claves) da siempre lo mismo con las mismas claves. Lo que es forma (cuánto tiembla una línea,
//            dónde caen los granos de polvo al levantar la tiza) va sin S.B; lo que se mueve solo (el polvo que cae
//            de la punta mientras escribe) lleva S.B.
export const W = 1080, H = 1920, TAU = Math.PI * 2;
export const S = { g: null, fondo: null, t: 0, B: 0, fabrica: null };

// un lienzo nuevo: en Chrome, del documento; en Node, el que se ponga en S.fabrica (createCanvas de @napi-rs/canvas)
export function lienzo(w, h) {
  if (S.fabrica) return S.fabrica(w, h);
  const c = globalThis.document.createElement("canvas"); c.width = w; c.height = h; return c;
}

// ---------- azar con semilla ----------
export function hash(...xs) {
  let h = 0x811c9dc5;
  for (const x of xs) {
    const s = String(x);
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
    h = Math.imul(h ^ 0x5f, 0x01000193);
  }
  return h >>> 0;
}
export function RNG(...xs) {
  let a = hash(...xs) || 1;
  const f = () => {   // xorshift32
    a ^= a << 13; a >>>= 0; a ^= a >>> 17; a ^= a << 5; a >>>= 0;
    return a / 4294967296;
  };
  for (let i = 0; i < 3; i++) f();
  return { f, r: (lo, hi) => lo + (hi - lo) * f(), n: (amt) => (f() * 2 - 1) * amt, i: (lo, hi) => lo + Math.floor(f() * (hi - lo + 1)), pick: (arr) => arr[Math.floor(f() * arr.length)] };
}
// ruido suave de una dimensión (0..1 a lo largo de una línea): para la presión y los huecos de la tiza
export function ruido1(x, semilla) {
  const i = Math.floor(x), k = x - i, s = k * k * (3 - 2 * k);
  const a = (hash(semilla, i) % 10000) / 10000, b = (hash(semilla, i + 1) % 10000) / 10000;
  return a + (b - a) * s;
}

// ---------- cuentas ----------
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, k) => a + (b - a) * k;
export const tramo = (t, a, b) => clamp((t - a) / (b - a));         // 0..1 entre a y b
export const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export const EZ = {
  o2: (t) => 1 - (1 - clamp(t)) ** 2,
  o3: (t) => 1 - (1 - clamp(t)) ** 3,
  i2: (t) => clamp(t) ** 2,
  io: (t) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2; },
  back: (t) => { t = clamp(t) - 1; return 1 + 2.6 * t * t * t + 1.6 * t * t; },
};
// el tiempo a saltos de 1/12 s: lo que se mueve dibujado en tiza (una persona que anda) va «a doce», como una
// animación de tiza fotograma a fotograma; la cámara y el borrador, suaves
export const aDoce = (t) => Math.floor(t * 12 + 1e-6) / 12;
// se dibuja entre t0 y t0 + d: el 0..1 que piden todas las piezas en «p»
export const dibuja = (t, t0, d = 0.8) => clamp((t - t0) / d);
// un rótulo se escribe a su ritmo: unas 0,055 s por letra (con un mínimo de 0,3 s)
export const escribe = (t, t0, texto, ritmo = 0.055) => clamp((t - t0) / Math.max(0.3, String(texto).length * ritmo));
// un bote en t0 (0 antes; sube con rebote): para lo poco que no se escribe (un sello, un salto)
export const salta = (t, t0, d = 0.25) => (t < t0 ? 0 : EZ.back((t - t0) / d));

// ---------- puntos ----------
export function largo(P) { let L = 0; for (let i = 1; i < P.length; i++) L += dist(P[i - 1], P[i]); return L; }
// los mismos puntos, a paso fijo (más o menos)
export function remuestrea(P, paso) {
  const out = [P[0]];
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i], k = Math.max(1, Math.ceil(dist(a, b) / paso));
    for (let j = 1; j <= k; j++) out.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]);
  }
  return out;
}
// el trozo del principio de una polilínea: la fracción k de su largo
export function trozo(P, k) {
  let falta = largo(P) * clamp(k);
  const out = [P[0]];
  for (let i = 1; i < P.length; i++) {
    const d = dist(P[i - 1], P[i]);
    if (falta >= d) { out.push(P[i]); falta -= d; continue; }
    const q = falta / (d || 1); out.push([lerp(P[i - 1][0], P[i][0], q), lerp(P[i - 1][1], P[i][1], q)]); break;
  }
  return out;
}
export function caja2(P, pad = 0) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [x, y] of P) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  return { x0: x0 - pad, y0: y0 - pad, x1: x1 + pad, y1: y1 + pad };
}

// ---------- formas base (devuelven puntos; se escriben con tiza.js) ----------
// una recta a mano: se comba un poco (comba en fracción del largo; el signo dice hacia qué lado)
export function recta(a, b, comba = 0.012, n = 10) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, P = [];
  for (let i = 0; i <= n; i++) { const k = i / n, s = Math.sin(Math.PI * k) * comba * L; P.push([a[0] + dx * k + nx * s, a[1] + dy * k + ny * s]); }
  return P;
}
// varias rectas seguidas (una polilínea a mano, con las esquinas marcadas)
export function quebrada(...pts) { const P = [pts[0]]; for (let i = 1; i < pts.length; i++) P.push(...recta(pts[i - 1], pts[i], 0.008, 6).slice(1)); return P; }
// un arco de a0 a a1 (radianes; 0 a la derecha, π/2 abajo)
export function arco(cx, cy, rx, a0, a1, ry = rx, n) {
  n = n || Math.max(10, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 14));
  const P = [];
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; P.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
  return P;
}
// un círculo a mano: empieza arriba a la izquierda y se pasa un poco de donde empezó (sobra: fracción de vuelta)
export function lazo(cx, cy, rx, ry = rx, sobra = 0.06, a0 = -2.3) {
  const n = Math.max(28, Math.ceil((rx + ry) * 0.3)), P = [];
  for (let i = 0; i <= n; i++) { const u = i / n, a = a0 + u * TAU * (1 + sobra), s = 1 + 0.03 * u; P.push([cx + Math.cos(a) * rx * s, cy + Math.sin(a) * ry * s]); }
  return P;
}
// una elipse cerrada exacta (para rellenar y recortar)
export function elipse(cx, cy, rx, ry = rx, n = 48) { const P = []; for (let i = 0; i < n; i++) { const a = (i / n) * TAU; P.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return P; }
// un rectángulo de un solo trazo, con esquinas redondeadas r; acaba un poco pasado de donde empezó
export function rect(x, y, w, h, r = 0, sobra = 0.05) {
  r = Math.min(r, w / 2, h / 2);
  const P = [], esq = (cx, cy, a0) => { if (r <= 0) { P.push([cx, cy]); return; } for (let i = 0; i <= 5; i++) { const a = a0 + (i / 5) * Math.PI / 2; P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
  P.push([x + r, y]);
  esq(x + w - r, y + r, -Math.PI / 2); esq(x + w - r, y + h - r, 0); esq(x + r, y + h - r, Math.PI / 2); esq(x + r, y + r, Math.PI);
  P.push([x + r + w * sobra, y - 1]);
  return remuestrea(P, 40);
}
// el contorno cerrado de un rectángulo (para rellenar)
export const contorno = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
// mueve, gira y escala unos puntos
export function mueve(P, tx, ty, rot = 0, sx = 1, sy = sx) {
  const c = Math.cos(rot), s = Math.sin(rot);
  return P.map(([x, y]) => [tx + x * sx * c - y * sy * s, ty + x * sx * s + y * sy * c]);
}
// dónde cae (x, y) del mundo en la pantalla con la cámara puesta en g
export function enPantalla(x, y, g = S.g) { const m = g.getTransform(); return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]; }
// una curva suave que pasa por unos puntos (Catmull-Rom): para flechas, caminos y gráficas
export function suave(pts, n = 10) {
  if (pts.length < 3) return remuestrea(pts, 12);
  const P = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      P.push([0, 1].map((d) => 0.5 * (2 * p1[d] + (-p0[d] + p2[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3)));
    }
  }
  P.push(pts[pts.length - 1]);
  return P;
}
