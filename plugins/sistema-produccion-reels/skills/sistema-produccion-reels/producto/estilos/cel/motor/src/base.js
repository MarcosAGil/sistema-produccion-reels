// base.js: los números del look cel, el estado del fotograma, el azar con semilla, el ruido y los tiempos.
// Todo sale del segundo t. Nada se guarda de un fotograma al siguiente.
//
// El hervor (line boil): cada 1/12 s (en doses a 24 por segundo) las líneas se vuelven a dibujar con otra semilla.
// Hay 4 dibujos que se repiten en ciclo, como en un cel de verdad (se dibujan 3 o 4 hojas y se alternan).

// ============ LOOK: paleta y números (medidos en la referencia «cel con line boil», mg-styles-15/05) ============
export const PAL = {
  papel: '#f4e9d0',     // crema del papel (el fondo)
  papel2: '#efe0c0',    // el papel en sombra, para la viñeta y los bordes
  blanco: '#fff6e2',    // blanco papel: brillos, guantes, ojos, tarjetas
  tinta: '#1c1613',     // la tinta negra cálida de toda línea
  rojo: '#e5402b',      // rojo tomate: el color protagonista
  amarillo: '#ffc425',  // amarillo sol: el segundo color
  lapiz: '#d9573f',     // lápiz rojo: notas y etiquetas a mano
  acuarela: '#f2cf63',  // la mancha de acuarela de detrás (amarillo aguado)
  // tintas de apoyo (fuera de la referencia, para temas que las piden: agua, plantas, pantallas, piel)
  azul: '#3e86c9',
  verde: '#55a35f',
  rosa: '#f08a8a',
  gris: '#bfb3a0',      // gris cálido: lo apagado, el metal, el plástico
  piel: ['#f6c9a0', '#dfa274', '#b97a4f', '#7d4f33'],
};
export const LOOK = {
  linea: 7,           // grosor de la tinta normal a 1080 de ancho (el contorno de una cosa grande)
  fina: 4,            // la tinta fina: detalles, hachuras, renglones
  hervor: 2.2,        // cuánto se mueve la línea al hervir (px)
  escalaHervor: 70,   // el tamaño de la ondulación del hervor (px)
  dibujosPorSegundo: 12, // en doses: 12 dibujos por segundo (24 fps, cada dibujo dura 2)
  ciclo: 4,           // cuántos dibujos distintos alternan en una pose quieta
  desfase: [-8, 6],   // el color se sale del contorno: coloreado a mano descuadrado (px)
  diente: 0.13,       // el grano del papel multiplicado encima de todo (10-15 %)
  letra: 'Nunito',    // la letra de rótulos (Nunito 900, OFL); la de pantallas, JetBrains Mono
  mono: 'JetBrains Mono',
};
export const W = 1080, H = 1920, TAU = Math.PI * 2;

// ============ ESTADO DEL FOTOGRAMA (lo pone main.js antes de cada plano) ============
// S.t: el segundo de verdad; S.tq: el segundo en doses; S.b: el número de dibujo; S.h: el dibujo del ciclo (0..3);
// S.z: el zoom de la cámara puesta (la tinta se compensa para que pese igual de cerca y de lejos).
export const S = { g: null, t: 0, tq: 0, b: 0, h: 0, z: 1 };
export function ponTiempo(t) {
  S.t = t;
  S.b = Math.floor(t * LOOK.dibujosPorSegundo + 1e-6);
  S.tq = S.b / LOOK.dibujosPorSegundo;
  S.h = S.b % LOOK.ciclo;
  S.z = 1;
}
/** El tiempo en doses (lo normal) o en unos (acción rápida: el segundo de verdad redondeado a 1/24). */
export const enDoses = (t) => Math.floor(t * 12 + 1e-6) / 12;
export const enUnos = (t) => Math.floor(t * 24 + 1e-6) / 24;
export const enTreses = (t) => Math.floor(t * 8 + 1e-6) / 8;

// ============ MATEMÁTICAS Y CURVAS ============
export const limita = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const inv = (a, b, x) => limita((x - a) / (b - a));
export const suave = (x) => { x = limita(x); return x * x * (3 - 2 * x); };
export const curva = {
  lin: (x) => limita(x),
  entra: (x) => limita(x) ** 2,
  sale: (x) => 1 - (1 - limita(x)) ** 2,
  sale3: (x) => 1 - (1 - limita(x)) ** 3,
  suave,
  /** Se pasa y vuelve (anticipa al llegar). */
  rebote: (x, s = 1.9) => { x = limita(x) - 1; return 1 + (s + 1) * x * x * x + s * x * x; },
  /** Coge impulso hacia atrás antes de salir (anticipación). */
  impulso: (x, s = 1.7) => { x = limita(x); return (s + 1) * x * x * x - s * x * x; },
  elastico: (x) => { x = limita(x); return x === 0 || x === 1 ? x : Math.pow(2, -9 * x) * Math.sin((x * 10 - 0.75) * (TAU / 3.2)) + 1; },
  seno: (x) => 0.5 - 0.5 * Math.cos(Math.PI * limita(x)),
};
/** De 0 a 1, desde t0 durante d segundos, con la curva que se diga (suave por defecto). */
export const avance = (t, t0, d = 0.4, c = suave) => c((t - t0) / d);
/** Aparece con rebote (estira y asienta): 0 antes de t0; luego de 0 a 1 pasándose un poco. */
export const salta = (t, t0, d = 0.42) => (t < t0 ? 0 : curva.rebote((t - t0) / d, 2.2));
/** Un vaivén de amplitud a y f vueltas por segundo. */
export const flota = (t, a = 6, f = 0.6, fase = 0) => a * Math.sin(TAU * f * t + fase);
/** Un golpe de d segundos desde t0: 0, sube a 1 y vuelve a 0. */
export const pulso = (t, t0, d = 0.35) => (t < t0 || t > t0 + d ? 0 : Math.sin((Math.PI * (t - t0)) / d));
/** El segundo en que sale el elemento i de una serie. */
export const escalon = (t0, i, paso = 0.17) => t0 + i * paso;
/** Claves por tramos: claves(t, [[0, 0], [0.5, 100, 'rebote'], [1, 80]]); la curva va en la clave donde acaba el tramo. */
export function claves(t, ks) {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) {
    const [t1, v1, c] = ks[i];
    if (t <= t1) {
      const [t0, v0] = ks[i - 1], u = (t - t0) / Math.max(1e-9, t1 - t0);
      const f = typeof c === 'function' ? c : curva[c || 'suave'];
      return v0 + (v1 - v0) * f(u);
    }
  }
  return ks[ks.length - 1][1];
}
/** Estirar y aplastar (squash and stretch) de un salto: { y (px hacia arriba), sx, sy } en el segundo t, saltos de
 *  d segundos desde t0, altura alto. Aplasta al despegar y al caer y se estira en el aire, sin perder volumen. */
export function bote(t, t0, d = 0.5, alto = 120) {
  const u = (t - t0) / d;
  if (u < -0.25 || u > 1.25) return { y: 0, sx: 1, sy: 1 };
  if (u < 0) { const k = Math.sin(Math.PI * (-u / 0.25)); return { y: 0, sx: 1 + 0.16 * k, sy: 1 - 0.16 * k }; }   // se agacha
  if (u > 1) { const k = Math.sin(Math.PI * ((u - 1) / 0.25)); return { y: 0, sx: 1 + 0.2 * k, sy: 1 - 0.2 * k }; } // cae
  const y = alto * 4 * u * (1 - u), v = Math.abs(1 - 2 * u), e = 0.14 * v;
  return { y, sx: 1 - e, sy: 1 + e };
}

// ============ AZAR CON SEMILLA ============
export function azar(semilla) {
  let s = (Math.imul((semilla * 1000) | 0, 2654435761) >>> 0) || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
/** Un número de 0 a 1 para cualquier lista de números (siempre el mismo). */
export function hs(...a) {
  let h = 2166136261 >>> 0;
  for (const v of a) {
    h = Math.imul(h ^ ((Math.round(v * 997) | 0) >>> 0), 16777619) >>> 0;
    h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995) >>> 0; h ^= h >>> 15;
  }
  return (h >>> 0) / 4294967296;
}
export const al = (a, b, ...s) => a + (b - a) * hs(...s);

// ============ RUIDO (simplex 3D, escrito a mano; semilla fija) ============
const G3 = [[1, 1, 0], [-1, 1, 0], [1, -1, 0], [-1, -1, 0], [1, 0, 1], [-1, 0, 1], [1, 0, -1], [-1, 0, -1], [0, 1, 1], [0, -1, 1], [0, 1, -1], [0, -1, -1]];
const PERM = (() => {
  const p = new Uint8Array(256), r = azar(0x5eed); for (let i = 0; i < 256; i++) p[i] = i;
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  const q = new Uint8Array(512); for (let i = 0; i < 512; i++) q[i] = p[i & 255]; return q;
})();
const F3 = 1 / 3, G3K = 1 / 6;
/** Ruido suave de -1 a 1. */
export function ruido(x, y, z) {
  const s = (x + y + z) * F3, i = Math.floor(x + s), j = Math.floor(y + s), k = Math.floor(z + s);
  const t = (i + j + k) * G3K, x0 = x - (i - t), y0 = y - (j - t), z0 = z - (k - t);
  let i1, j1, k1, i2, j2, k2;
  if (x0 >= y0) {
    if (y0 >= z0) { i1 = 1; j1 = 0; k1 = 0; i2 = 1; j2 = 1; k2 = 0; } else if (x0 >= z0) { i1 = 1; j1 = 0; k1 = 0; i2 = 1; j2 = 0; k2 = 1; } else { i1 = 0; j1 = 0; k1 = 1; i2 = 1; j2 = 0; k2 = 1; }
  } else {
    if (y0 < z0) { i1 = 0; j1 = 0; k1 = 1; i2 = 0; j2 = 1; k2 = 1; } else if (x0 < z0) { i1 = 0; j1 = 1; k1 = 0; i2 = 0; j2 = 1; k2 = 1; } else { i1 = 0; j1 = 1; k1 = 0; i2 = 1; j2 = 1; k2 = 0; }
  }
  const x1 = x0 - i1 + G3K, y1 = y0 - j1 + G3K, z1 = z0 - k1 + G3K;
  const x2 = x0 - i2 + 2 * G3K, y2 = y0 - j2 + 2 * G3K, z2 = z0 - k2 + 2 * G3K;
  const x3 = x0 - 1 + 3 * G3K, y3 = y0 - 1 + 3 * G3K, z3 = z0 - 1 + 3 * G3K;
  const ii = i & 255, jj = j & 255, kk = k & 255;
  const c = (gi, X, Y, Z) => { let tt = 0.6 - X * X - Y * Y - Z * Z; if (tt < 0) return 0; const g = G3[gi % 12]; tt *= tt; return tt * tt * (g[0] * X + g[1] * Y + g[2] * Z); };
  const n0 = c(PERM[ii + PERM[jj + PERM[kk]]], x0, y0, z0);
  const n1 = c(PERM[ii + i1 + PERM[jj + j1 + PERM[kk + k1]]], x1, y1, z1);
  const n2 = c(PERM[ii + i2 + PERM[jj + j2 + PERM[kk + k2]]], x2, y2, z2);
  const n3 = c(PERM[ii + 1 + PERM[jj + 1 + PERM[kk + 1]]], x3, y3, z3);
  return 32 * (n0 + n1 + n2 + n3);
}

// ============ COLOR ============
export function rgba(hex, a = 1) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
export function mezcla(a, b, k) {
  const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), c = (s) => Math.round(lerp((x >> s) & 255, (y >> s) & 255, limita(k)));
  return '#' + [16, 8, 0].map((s) => c(s).toString(16).padStart(2, '0')).join('');
}
