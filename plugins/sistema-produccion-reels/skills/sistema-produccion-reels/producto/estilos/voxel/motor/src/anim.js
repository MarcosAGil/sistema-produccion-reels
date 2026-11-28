// Curvas, claves, azar con semilla y la cámara básica: todo sale de t (nada se guarda de un fotograma al siguiente).
// Las curvas y pasa() vienen del motor de explicativo-3d (código MIT de claude-animation-skills: LICENCIA-claude-animation-skills.txt).
import * as THREE from 'three';

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
export const easeIn = (t) => clamp(t) ** 3;
export const easeInOut = (t) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2; };
export const range = (t, a, b) => clamp((t - a) / (b - a));
export const V = (x, y, z) => new THREE.Vector3(x, y, z);

// claves que frenan en cada una: [[t, número | array], ...]
export function kf(t, keys, ease = smooth) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i], [t1, v1] = keys[i + 1];
    if (t <= t1) {
      const k = ease((t - t0) / (t1 - t0));
      return Array.isArray(v0) ? v0.map((x, j) => lerp(x, v1[j], k)) : lerp(v0, v1, k);
    }
  }
  return keys[keys.length - 1][1];
}

// claves que se cruzan sin pararse en medio (curva cúbica monótona); solo frena en la primera y en la última
export function pasa(t, keys) {
  if (Array.isArray(keys[0][1])) return keys[0][1].map((_, j) => pasa(t, keys.map(([k, v]) => [k, v[j]])));
  const n = keys.length;
  if (t <= keys[0][0]) return keys[0][1];
  if (t >= keys[n - 1][0]) return keys[n - 1][1];
  const d = [];
  for (let i = 0; i < n - 1; i++) d.push((keys[i + 1][1] - keys[i][1]) / (keys[i + 1][0] - keys[i][0]));
  const m = keys.map((_, i) => (i === 0 || i === n - 1 ? 0 : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b;
    if (s > 9) { const k = 3 / Math.sqrt(s); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; }
  }
  let i = 0; while (t > keys[i + 1][0]) i++;
  const [t0, y0] = keys[i], [t1, y1] = keys[i + 1], h = t1 - t0, u = (t - t0) / h;
  const h00 = 2 * u ** 3 - 3 * u ** 2 + 1, h10 = u ** 3 - 2 * u ** 2 + u, h01 = -2 * u ** 3 + 3 * u ** 2, h11 = u ** 3 - u ** 2;
  return h00 * y0 + h10 * h * m[i] + h01 * y1 + h11 * h * m[i + 1];
}

// azar con semilla (lo que parezca azar, siempre igual en cada fotograma)
export function azar(seed = 1) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ---------- la cámara ----------
export function cam(fov = 30) {
  return new THREE.PerspectiveCamera(fov, 9 / 16, 0.05, 900);
}
export function place(c, pos, mira, giro = 0) {
  c.position.set(...pos);
  c.up.set(Math.sin(giro), Math.cos(giro), 0);
  c.lookAt(...mira);
}
// el pulso de una cámara en mano, muy suave (amp 1 = unos 2 cm a la distancia normal)
export function pulso(t, amp = 1, seed = 0) {
  const f = (a, b, c) => Math.sin(t * a + seed) * 0.5 + Math.sin(t * b + seed * 2.3) * 0.3 + Math.sin(t * c + seed * 4.1) * 0.2;
  return [f(0.9, 2.1, 3.7) * 0.02 * amp, f(1.1, 2.7, 3.1) * 0.015 * amp, f(0.7, 1.9, 4.3) * 0.01 * amp];
}
// mezcla dos encuadres ({ pos, mira }) sin corte; k de 0 a 1 con su curva suave
export function mezclaCam(A, B, k, curva = easeInOut) {
  const u = curva(clamp(k));
  return { pos: A.pos.map((x, i) => lerp(x, B.pos[i], u)), mira: A.mira.map((x, i) => lerp(x, B.mira[i], u)) };
}
// una ruta que pasa por cada encuadre sin pararse en medio: [[t, { pos, mira }], ...]
export function rutaCam(t, claves) {
  return {
    pos: pasa(t, claves.map(([k, e]) => [k, e.pos])),
    mira: pasa(t, claves.map(([k, e]) => [k, e.mira])),
  };
}
// un punto alrededor de un centro: ángulo (0 = delante, en +z), distancia en el suelo y altura
export function orbita(centro, ang, dist, altura) {
  return [centro[0] + Math.sin(ang) * dist, centro[1] + altura, centro[2] + Math.cos(ang) * dist];
}

// Redondea a un paso: escalon(37.4, 6) = 36 (para contadores que avanzan de tantos en tantos).
export const escalon = (x, q) => Math.round(x / q) * q;
// rebote de salida (back.out): pasa un poco y vuelve
export const rebote = (u, s = 2.2) => { u = clamp(u) - 1; return u * u * ((s + 1) * u + s) + 1; };
