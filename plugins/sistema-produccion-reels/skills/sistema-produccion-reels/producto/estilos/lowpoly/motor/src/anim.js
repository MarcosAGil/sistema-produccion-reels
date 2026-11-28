// anim.js: el tiempo. Curvas, tramos, rebotes y azar con semilla. Todo sale del segundo t: nada se guarda de un
// fotograma al siguiente.

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
// de 0 a 1 entre a y b, sin curva
export const tramo = (t, a, b) => clamp((t - a) / (b - a));
// de 0 a 1 entre a y b, con arranque y llegada suaves
export const suave = (a, b, t) => { const k = tramo(t, a, b); return k * k * (3 - 2 * k); };
export const entra = (k) => k * k * k;                         // acelera
export const sale = (k) => 1 - Math.pow(1 - k, 3);             // frena
export const entraSale = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
// se pasa un poco y vuelve (lo que aparece de golpe: un objeto, un rótulo, una cifra)
export const rebote = (k, s = 2.2) => { const u = clamp(k) - 1; return 1 + (s + 1) * u * u * u + s * u * u; };
// cae y bota en el suelo (de 0 a 1)
export const bota = (k) => {
  k = clamp(k); const n = 7.5625, d = 2.75;
  if (k < 1 / d) return n * k * k;
  if (k < 2 / d) return n * (k -= 1.5 / d) * k + 0.75;
  if (k < 2.5 / d) return n * (k -= 2.25 / d) * k + 0.9375;
  return n * (k -= 2.625 / d) * k + 0.984375;
};

// una curva que pasa por cada clave, con arranque y llegada suaves en cada tramo: claves [[t, valor], ...]
// el valor puede ser un número o una lista de números ([x, y, z])
export function pasa(t, claves) {
  if (t <= claves[0][0]) return claves[0][1];
  for (let i = 1; i < claves.length; i++) {
    const [t0, a] = claves[i - 1], [t1, b] = claves[i];
    if (t < t1) {
      const k = suave(t0, t1, t);
      return Array.isArray(a) ? a.map((x, j) => lerp(x, b[j], k)) : lerp(a, b, k);
    }
  }
  return claves[claves.length - 1][1];
}

// aparece: escala de 0 a 1 con rebote entre t0 y t0 + dura (0 antes, 1 después)
export const aparece = (t, t0, dura = 0.35) => (t < t0 ? 0 : rebote(tramo(t, t0, t0 + dura)));

// azar con semilla (mulberry32): const r = azar(7); r() da de 0 a 1, siempre la misma serie para la misma semilla
export function azar(semilla = 1) {
  let s = semilla | 0;
  return () => { s = (s + 0x6d2b79f5) | 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}
// ruido suave de una dimensión (de -1 a 1), para temblores y derivas que no se repiten
export function ruido(t, semilla = 0) {
  const h = (n) => { const x = Math.sin(n * 127.1 + semilla * 311.7) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };
  const i = Math.floor(t), f = t - i, k = f * f * (3 - 2 * f);
  return lerp(h(i), h(i + 1), k);
}
// a saltos de n fotogramas por segundo (lo que se mueve «a tirones», como en una consola vieja): t → t cuantizado
export const tirones = (t, fps = 12) => Math.floor(t * fps) / fps;
