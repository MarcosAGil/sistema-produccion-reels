// base.js: lo que usa todo el motor recortable. El estado del fotograma (el lienzo, el segundo y el «paso» de
// animación), el azar con semilla, las curvas, la geometría de las formas y la cámara.
//
// Este motor adapta el kit cut-paper de «animate» (cth9191, licencia MIT; aviso en estilos/recortable/LICENCIA-animate.txt).
//
// EL PASO (lo que hace que se mueva como un recortable): todo se anima «de dos en dos», a 12 imágenes por segundo.
//   E.t   el segundo de verdad (continuo)
//   E.TT  el segundo «a pasos» (múltiplo de 1/12): úsalo para TODO lo que se mueve; así el vídeo parece stop motion
//   E.B   el número de paso: con él tiemblan los bordes (el papel «hierve» un poco en cada paso)
// Todo sale del segundo: nada se guarda de un fotograma al siguiente.

export const W = 1080, H = 1920, TAU = Math.PI * 2, PASOS = 12;

// ---------------------------------------------------------------- estado del fotograma
export const E = { ctx: null, t: 0, TT: 0, B: 0, lt: 0 };
export function fija(ctx, t, lt = 0) {
  E.ctx = ctx; E.t = t; E.B = Math.floor(t * PASOS + 1e-6); E.TT = E.B / PASOS; E.lt = Math.floor(lt * PASOS + 1e-6) / PASOS;
}

// ---------------------------------------------------------------- azar con semilla
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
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
// azar('clave', 3).r(0, 10): siempre lo mismo para las mismas claves
export function azar(...xs) {
  const f = mulberry32(hash(...xs));
  return { f, r: (a, b) => a + (b - a) * f(), n: (amt) => (f() * 2 - 1) * amt, i: (a, b) => a + Math.floor(f() * (b - a + 1)), elige: (arr) => arr[Math.floor(f() * arr.length)] };
}

// ---------------------------------------------------------------- números y curvas
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, k) => a + (b - a) * k;
export const mod = (a, n) => ((a % n) + n) % n;
export const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export const curva = {
  sale: (u) => 1 - (1 - clamp(u)) ** 3,
  entra: (u) => clamp(u) ** 3,
  suave: (u) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2; },
  rebota: (u) => { u = clamp(u) - 1; return 1 + 2.70158 * u * u * u + 1.70158 * u * u; },
};
// de 0 a 1 entre el segundo t0 y t0 + d (a pasos)
export const avance = (t0, d = 0.25) => clamp((E.TT - t0) / d);
// la escala de algo que aparece de golpe en t0 (0 antes; rebota un poco y se queda en 1). Úsalo en o.s de las piezas.
export const aparece = (t0, d = 0.25) => (E.TT < t0 ? 0 : curva.rebota(clamp((E.TT - t0) / d)));
// sube y baja suave, para lo que respira (un pájaro, una lámpara): onda(0.8) va de -1 a 1 a 0,8 vueltas por segundo
export const onda = (vueltas = 1, fase = 0) => Math.sin(E.TT * TAU * vueltas + fase);
// fotogramas clave: valor(t, [[0, 10], [1.5, 40], [3, 0]], curva.suave)
export function valor(t, claves, c = curva.suave) {
  if (t <= claves[0][0]) return claves[0][1];
  for (let i = 0; i < claves.length - 1; i++) {
    const [t0, v0] = claves[i], [t1, v1] = claves[i + 1];
    if (t <= t1) { const k = c((t - t0) / (t1 - t0 || 1)); return Array.isArray(v0) ? v0.map((x, j) => lerp(x, v1[j], k)) : lerp(v0, v1, k); }
  }
  return claves[claves.length - 1][1];
}

// ---------------------------------------------------------------- geometría (listas de puntos [[x, y], ...])
export function elipse(cx, cy, rx, ry = rx, rotacion = 0, n = 36, a0 = 0, a1 = TAU) {
  const P = [], c = Math.cos(rotacion), s = Math.sin(rotacion), entera = Math.abs(a1 - a0 - TAU) < 1e-6;
  for (let i = 0; i < n; i++) {
    const a = a0 + (a1 - a0) * i / (entera ? n : n - 1), x = Math.cos(a) * rx, y = Math.sin(a) * ry;
    P.push([cx + x * c - y * s, cy + x * s + y * c]);
  }
  return P;
}
// rectángulo de esquinas redondeadas (r): la forma de casi todo
export function rect(x, y, w, h, r = 4, n = 6) {
  r = Math.min(r, w / 2, h / 2);
  const P = [], cs = [[x + w - r, y + r, -Math.PI / 2], [x + w - r, y + h - r, 0], [x + r, y + h - r, Math.PI / 2], [x + r, y + r, Math.PI]];
  for (const [cx, cy, a0] of cs) for (let i = 0; i <= n; i++) { const a = a0 + (Math.PI / 2) * i / n; P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  return P;
}
export function arco(cx, cy, r, a0, a1, n = 18, sy = 1) {
  const P = [];
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * sy]); }
  return P;
}
// una tira de punta redonda de (x1, y1) a (x2, y2), de grosor w: brazos, piernas, ramas, rayos, palos
export function capsula(x1, y1, x2, y2, w, n = 8) {
  const a = Math.atan2(y2 - y1, x2 - x1), r = w / 2, P = [];
  for (let i = 0; i <= n; i++) { const k = a - Math.PI / 2 + Math.PI * i / n; P.push([x2 + Math.cos(k) * r, y2 + Math.sin(k) * r]); }
  for (let i = 0; i <= n; i++) { const k = a + Math.PI / 2 + Math.PI * i / n; P.push([x1 + Math.cos(k) * r, y1 + Math.sin(k) * r]); }
  return P;
}
// un polígono regular o estrella: poligono(x, y, r, 5) es un pentágono; con r2, una estrella de n puntas
export function poligono(cx, cy, r, n, rot = -Math.PI / 2, r2 = null) {
  const P = [], m = r2 == null ? n : n * 2;
  for (let i = 0; i < m; i++) { const a = rot + i / m * TAU, rr = r2 == null || i % 2 === 0 ? r : r2; P.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
  return P;
}
export const gira = (P, cx, cy, a) => { const c = Math.cos(a), s = Math.sin(a); return P.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]); };
export const mueve = (P, dx, dy) => P.map(([x, y]) => [x + dx, y + dy]);
export const escala = (P, cx, cy, sx, sy = sx) => P.map(([x, y]) => [cx + (x - cx) * sx, cy + (y - cy) * sy]);
export function limites(P, pad = 0) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [x, y] of P) { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; }
  return { x0: x0 - pad, y0: y0 - pad, x1: x1 + pad, y1: y1 + pad };
}
export function remuestrea(P, cerrada, paso) {
  const out = [], n = P.length, m = cerrada ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const a = P[i], b = P[(i + 1) % n], k = Math.max(1, Math.ceil(dist(a, b) / paso));
    for (let j = 0; j < k; j++) out.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]);
  }
  if (!cerrada) out.push(P[n - 1]);
  return out;
}
export function largo(P) { let L = 0; for (let i = 1; i < P.length; i++) L += dist(P[i - 1], P[i]); return L; }
// el trozo del camino P que va de 0 a frac (para lo que se dibuja poco a poco)
export function trozo(P, frac) {
  let quiere = largo(P) * clamp(frac);
  const out = [P[0]];
  for (let i = 1; i < P.length; i++) {
    const d = dist(P[i - 1], P[i]);
    if (quiere >= d) { out.push(P[i]); quiere -= d; } else { const k = quiere / (d || 1); out.push([lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k)]); break; }
  }
  return out;
}
export const puntoEn = (P, frac) => { const S = trozo(P, frac); return S[S.length - 1]; };

// el temblor de mano del borde, que cambia en cada paso (el «hervor» del papel)
export function tiembla(P, cerrada, amt, clave, paso = 7) {
  const Q = remuestrea(P, cerrada, paso), n = Q.length, R = azar('wob', clave, E.B);
  const f1 = R.r(0.012, 0.03), f2 = R.r(0.05, 0.1), p1 = R.r(0, TAU), p2 = R.r(0, TAU), sx = R.n(amt * 0.5), sy = R.n(amt * 0.5);
  const out = new Array(n); let s = 0;
  for (let i = 0; i < n; i++) {
    const a = Q[cerrada ? (i - 1 + n) % n : Math.max(0, i - 1)], b = Q[cerrada ? (i + 1) % n : Math.min(n - 1, i + 1)];
    const nx = a[1] - b[1], ny = b[0] - a[0], l = Math.hypot(nx, ny) || 1;
    if (i) s += dist(Q[i - 1], Q[i]);
    const o = amt * (0.75 * Math.sin(s * f1 + p1) + 0.35 * Math.sin(s * f2 + p2));
    out[i] = [Q[i][0] + nx / l * o + sx, Q[i][1] + ny / l * o + sy];
  }
  return out;
}
// pasa el camino al lienzo (curvas suaves entre los puntos)
export function traza(P, cerrada) {
  const ctx = E.ctx; ctx.beginPath();
  const n = P.length; if (n < 2) return;
  if (cerrada) {
    ctx.moveTo((P[n - 1][0] + P[0][0]) / 2, (P[n - 1][1] + P[0][1]) / 2);
    for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n]; ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
    ctx.closePath();
  } else {
    ctx.moveTo(P[0][0], P[0][1]);
    for (let i = 1; i < n - 1; i++) { const p = P[i], q = P[i + 1]; ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
    ctx.lineTo(P[n - 1][0], P[n - 1][1]);
  }
}

// ---------------------------------------------------------------- cámara
// La cámara es { x, y, z, r }: el punto del mundo (x, y) cae en el centro de la pantalla, con zoom z y giro r.
// cam(540, 960) es la pantalla tal cual. El mundo se dibuja en píxeles de 1080 × 1920 como si la cámara no existiera.
export const cam = (x = 540, y = 960, z = 1, r = 0) => ({ x, y, z, r });
export function ponCamara(c, prof = 1) {
  // prof < 1: una capa de fondo que se mueve menos (paralaje); prof 0, quieta
  const z = 1 + (c.z - 1) * prof, x = 540 + (c.x - 540) * prof, y = 960 + (c.y - 960) * prof, r = (c.r || 0) * prof;
  const co = Math.cos(r) * z, si = Math.sin(r) * z;
  E.ctx.setTransform(co, si, -si, co, W / 2 - (co * x - si * y), H / 2 - (si * x + co * y));
}
export const sinCamara = () => E.ctx.setTransform(1, 0, 0, 1, 0, 0);
// la cámara a lo largo del plano: deriva(lt, T, [x, y, z], [x, y, z]) empuja despacio de una a otra
export function deriva(lt, T, a, b, c = curva.suave) { const k = c(clamp(lt / (T || 1))); return { x: lerp(a[0], b[0], k), y: lerp(a[1], b[1], k), z: lerp(a[2] ?? 1, b[2] ?? 1, k), r: lerp(a[3] ?? 0, b[3] ?? 0, k) }; }
export const entre = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: lerp(a.z, b.z, k), r: lerp(a.r || 0, b.r || 0, k) });
// un golpe de cámara en t0 (cuando algo cae o choca): sacude(c, t0, fuerza)
export function sacude(c, t0, fuerza = 14, d = 0.35) {
  const k = E.TT < t0 ? 0 : 1 - clamp((E.TT - t0) / d); if (!k) return c;
  const R = azar('sac', E.B); return { ...c, x: c.x + R.n(fuerza * k), y: c.y + R.n(fuerza * k) };
}
// dónde cae en la pantalla un punto del mundo con la cámara c
export function aPantalla(c, x, y) {
  const co = Math.cos(c.r || 0) * c.z, si = Math.sin(c.r || 0) * c.z;
  return [W / 2 + co * (x - c.x) - si * (y - c.y), H / 2 + si * (x - c.x) + co * (y - c.y)];
}
