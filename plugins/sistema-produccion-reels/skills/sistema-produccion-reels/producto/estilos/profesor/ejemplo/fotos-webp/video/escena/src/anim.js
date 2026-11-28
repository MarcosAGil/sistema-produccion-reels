// El tiempo del movimiento: todo sale de t (nada se guarda de un fotograma al siguiente).
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const range = (t, a, b) => (b <= a ? (t >= a ? 1 : 0) : clamp((t - a) / (b - a)));
export const smooth = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const easeOut = (u) => 1 - (1 - clamp(u)) ** 3;        // llega rápido y frena (lo que entra)
export const easeIn = (u) => clamp(u) ** 3;                   // arranca despacio (lo que se va)
export const golpe = (u) => clamp(u) ** 4;                    // power4.in: los títulos y los sellos que caen de golpe
export const back = (u, s = 1.7) => { u = clamp(u) - 1; return u * u * ((s + 1) * u + s) + 1; }; // se pasa un poco y vuelve
export const expoOut = (u) => (u >= 1 ? 1 : 1 - 2 ** (-10 * clamp(u)));
// un latido 0 → 1 → 0 alrededor de t0 (w: medio ancho)
export const pulso = (t, t0, w = 0.2) => { const u = (t - t0) / w; return u < -1 || u > 1 ? 0 : 0.5 + 0.5 * Math.cos(Math.PI * u); };
// entra en [a, a + d] y se va en [b - s, b]: 0 → 1 → 0
export const dentro = (t, a, d, b = Infinity, s = 0.2) => Math.min(range(t, a, a + d), b === Infinity ? 1 : 1 - range(t, b - s, b));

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

// el azar, siempre con semilla
export function azar(semilla = 1) {
  let s = semilla | 0;
  return () => { s = (s + 0x6d2b79f5) | 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}

// una cifra en español: 4.000, 1,5, 34 %
export function numero(v, dec = 0) {
  const s = Math.abs(v).toFixed(dec);
  const [e, d] = s.split(".");
  const miles = e.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return (v < 0 ? "−" : "") + miles + (d ? "," + d : "");
}
// una cifra que corre de 0 (o de) a su valor en dur segundos desde a, frenando al llegar
export const corre = (t, a, valor, { dur = 0.9, de = 0, dec = 0 } = {}) => numero(lerp(de, valor, 1 - (1 - range(t, a, a + dur)) ** 3), dec);
