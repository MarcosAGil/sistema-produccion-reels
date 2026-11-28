// El tiempo del movimiento: todo sale de t (nada se guarda de un fotograma al siguiente).
import * as THREE from 'three';

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
export const easeOut = t => 1 - (1 - clamp(t)) ** 3;          // llega rápido y frena largo (lo que entra)
export const easeIn = t => clamp(t) ** 3;                     // arranca despacio y se va rápido (lo que se va)
export const easeInOut = t => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2; };
export const back = (t, s = 1.7) => { t = clamp(t) - 1; return t * t * ((s + 1) * t + s) + 1; }; // se pasa un poco y vuelve
export const range = (t, a, b) => clamp((t - a) / (b - a));
// un latido: 0 → 1 → 0 alrededor de t0
export const pulse = (t, t0, w = 0.25) => { const u = (t - t0) / w; return u < -1 || u > 1 ? 0 : 0.5 + 0.5 * Math.cos(Math.PI * u); };
export const mix = (a, b, k) => a.map((x, i) => lerp(x, b[i], k));

// fotogramas clave: [[segundo, valor (número o lista)], ...]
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

// claves sin pararse en medio (Catmull-Rom): pasa por cada valor sin frenar en él
export function curva(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  const n = keys.length;
  if (t >= keys[n - 1][0]) return keys[n - 1][1];
  let i = 0; while (t > keys[i + 1][0]) i++;
  const [t1, p1] = keys[i], [t2, p2] = keys[i + 1];
  const p0 = (keys[i - 1] || keys[i])[1], p3 = (keys[i + 2] || keys[i + 1])[1];
  const u = smooth((t - t1) / (t2 - t1));
  const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u);
  return Array.isArray(p1) ? p1.map((_, j) => f(p0[j], p1[j], p2[j], p3[j])) : f(p0, p1, p2, p3);
}

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
// el azar, siempre con semilla
export function azar(semilla = 1) {
  let s = semilla | 0;
  return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
// un temblor suave (un golpe, un frenazo), de t: nunca deriva sola
export function shake(t, amp = 1, seed = 0) {
  const f = (a, b, c) => Math.sin(t * a + seed) * 0.5 + Math.sin(t * b + seed * 2.3) * 0.3 + Math.sin(t * c + seed * 4.1) * 0.2;
  return [f(13, 29, 51) * 0.02 * amp, f(17, 33, 47) * 0.02 * amp, f(9, 21, 63) * 0.015 * amp];
}

// la distancia recorrida a velocidades que cambian: d0 al empezar y [[segundo, velocidad], ...] (entre claves, la
// velocidad cambia en línea recta, así que acelera y frena sin tirones). Antes de la primera clave, quieto en d0.
export function recorrido(t, d0, vel) {
  let d = d0;
  for (let i = 0; i < vel.length - 1; i++) {
    const [t0, v0] = vel[i], [t1, v1] = vel[i + 1];
    if (t <= t0) break;
    const u = Math.min(t, t1) - t0, a = (v1 - v0) / (t1 - t0);
    d += v0 * u + 0.5 * a * u * u;
  }
  const [tl, vl] = vel[vel.length - 1];
  if (t > tl) d += vl * (t - tl);
  return d;
}
