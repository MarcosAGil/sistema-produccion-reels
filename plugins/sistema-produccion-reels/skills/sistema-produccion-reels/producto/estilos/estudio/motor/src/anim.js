// El tiempo: tramos, curvas y fotogramas clave. Todo sale de t: nada se guarda de un fotograma al siguiente.
import * as THREE from 'three';

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const range = (t, a, b) => clamp((t - a) / (b - a));              // de 0 a 1 entre a y b
export const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };  // arranca y frena
export const easeOut = t => 1 - (1 - clamp(t)) ** 3;                       // llega rápido y frena largo (lo que entra)
export const easeIn = t => clamp(t) ** 3;                                  // arranca despacio y se va rápido (lo que se va)
export const easeInOut = t => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2; };
export const backOut = (t, s = 1.4) => { t = clamp(t) - 1; return 1 + (s + 1) * t * t * t + s * t * t; }; // se pasa un poco y vuelve
export const pulse = (t, t0, w = 0.25) => Math.exp(-(((t - t0) / w) ** 2));  // un latido centrado en t0
export const mixV = (a, b, u) => a.map((x, i) => lerp(x, b[i], u));

// fotogramas clave: kf(t, [[t0, valor], [t1, valor], ...]); el valor es un número o una lista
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

// pasa por varios valores sin pararse en medio (Catmull-Rom con el tiempo de cada clave); frena solo en la primera y la última
export function curva(t, keys) {
  const n = keys.length;
  if (t <= keys[0][0]) return keys[0][1];
  if (t >= keys[n - 1][0]) return keys[n - 1][1];
  let i = 0; while (t > keys[i + 1][0]) i++;
  const [t1, p1] = keys[i], [t2, p2] = keys[i + 1];
  const p0 = i > 0 ? keys[i - 1][1] : p1, p3 = i + 2 < n ? keys[i + 2][1] : p2;
  const t0 = i > 0 ? keys[i - 1][0] : t1 - (t2 - t1), t3 = i + 2 < n ? keys[i + 2][0] : t2 + (t2 - t1);
  let u = (t - t1) / (t2 - t1);
  if (i === 0) u = smooth(u) * 0.5 + u * 0.5; // arranca suave
  if (i === n - 2) u = u * 0.5 + smooth(u) * 0.5; // y llega suave
  const one = (a, b, c, d) => {
    const m1 = ((c - a) / (t2 - t0)) * (t2 - t1), m2 = ((d - b) / (t3 - t1)) * (t2 - t1);
    const u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * b + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * c + (u3 - u2) * m2;
  };
  return Array.isArray(p1) ? p1.map((_, j) => one(p0[j], p1[j], p2[j], p3[j])) : one(p0, p1, p2, p3);
}

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
// azar con semilla (nunca Math.random: cada fotograma se dibuja suelto)
export function rng(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
