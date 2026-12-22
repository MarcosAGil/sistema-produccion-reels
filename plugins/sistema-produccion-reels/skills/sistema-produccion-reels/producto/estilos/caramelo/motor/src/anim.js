// El tiempo del look: tramos, curvas, la cola larga y el muelle. Todo sale de t: nada se guarda de un fotograma al
// siguiente. El movimiento de caramelo tiene dos firmas:
//   colaLarga   el 80 % del recorrido en el primer 20 % del tiempo y una llegada muy lenta (cámara, lo que entra)
//   muelle      un rebote amortiguado: lo blando se aplasta al tocar, se estira, tiembla y se queda (lo que cae, lo que pulsa)
import * as THREE from 'three';

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const range = (t, a, b) => clamp((t - a) / (b - a));              // de 0 a 1 entre a y b
export const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }; // arranca y frena
export const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
export const easeIn = (t) => clamp(t) ** 3;
export const easeInOut = (t) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2; };
export const backOut = (t, s = 1.6) => { t = clamp(t) - 1; return 1 + (s + 1) * t * t * t + s * t * t; };  // se pasa y vuelve
export const mixV = (a, b, u) => a.map((x, i) => lerp(x, b[i], u));
export const pulso = (t, t0, w = 0.25) => Math.exp(-(((t - t0) / w) ** 2));  // un latido centrado en t0

// La cola larga del look: a los 0,2 del tramo ya ha hecho el 80 % del camino; el resto, frenando muy despacio.
// Es la curva de la cámara y de todo lo que llega a su sitio. (u de 0 a 1)
const A_COLA = 11.6;
export const colaLarga = (u) => { u = clamp(u); return (1 - Math.pow(2, -A_COLA * u)) / (1 - Math.pow(2, -A_COLA)); };

// El muelle: lo que pasa después de un golpe en t0. Devuelve un número que empieza en -fuerza (aplastado), cruza el 0,
// se pasa hacia arriba (estirado) y se apaga. frec: vaivenes por segundo (3 a 4 en lo blando); amort: lo que tarda en
// pararse (5 = se queda quieto en 0,6 s más o menos). Antes de t0 vale 0.
export function muelle(t, t0, { fuerza = 0.32, frec = 3.4, amort = 5.2 } = {}) {
  const u = t - t0;
  if (u < 0) return 0;
  return -fuerza * Math.exp(-amort * u) * Math.cos(2 * Math.PI * frec * u);
}

// Aplasta (s < 0) o estira (s > 0) un objeto sin cambiar su volumen: y por (1 + s), x y z por 1 / raíz(1 + s).
// base: la escala normal del objeto (número o [x, y, z]). El objeto tiene que tener el origen en su base para que
// se aplaste contra el suelo (las piezas del kit ya lo tienen).
export function aplastar(obj, s, base = 1) {
  const b = Array.isArray(base) ? base : [base, base, base];
  const k = 1 / Math.sqrt(Math.max(0.2, 1 + s));
  obj.scale.set(b[0] * k, b[1] * (1 + s), b[2] * k);
  return obj;
}

// Algo que cae desde 'alto' y toca el suelo en tToca: devuelve { y, s } (la altura de su base y el aplastado para
// aplastar()). Antes de caer, se estira un poco hacia abajo (va rápido); al tocar, se aplasta con el muelle y da un
// saltito pequeño. desde: cuándo empieza a caer (por defecto, 0,55 s antes de tocar).
export function caida(t, tToca, { alto = 4, desde = null, salto = 0.12, fuerza = 0.34 } = {}) {
  const t0 = desde ?? tToca - 0.55;
  if (t < t0) return { y: alto, s: 0, cayendo: false };
  if (t < tToca) {
    const u = (t - t0) / (tToca - t0);
    return { y: alto * (1 - u * u), s: 0.16 * u * u, cayendo: true };   // acelera y se estira con la velocidad
  }
  const u = t - tToca;
  const hop = salto * alto * 0.1 * Math.max(0, Math.sin(Math.min(u / 0.32, 1) * Math.PI)) * Math.exp(-u * 2);
  return { y: hop, s: muelle(t, tToca, { fuerza }), cayendo: false };
}

// Aparecer con muelle (lo que brota del suelo o sale de la nada): escala de 0 a 1 que se pasa un poco y vibra.
export function brota(t, t0, dura = 0.45) {
  if (t <= t0) return 0;
  const u = (t - t0) / dura;
  if (u < 1) return backOut(u, 2.2);
  return 1 + muelle(t, t0 + dura, { fuerza: -0.06, frec: 3, amort: 6 });
}

// fotogramas clave: kf(t, [[t0, valor], [t1, valor], ...], curva); el valor es un número o una lista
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

// Un vaivén vivo para lo que está quieto (respira): nunca hay un plano muerto.
export const respira = (t, amp = 1, vel = 1, fase = 0) => Math.sin(t * 1.7 * vel + fase) * 0.6 * amp + Math.sin(t * 2.9 * vel + fase * 1.7) * 0.4 * amp;

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
// azar con semilla (nunca Math.random: cada fotograma se dibuja suelto)
export function rng(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

// Un salto en parábola de un punto a otro (de peana a peana, de una mano a una caja, de la mesa al suelo): sale en t0,
// cae en t1. A y B son puntos [x, y, z] (la base de lo que salta); alto: lo que sube por encima del más alto de los dos.
// Devuelve { pos, s, u, enElAire }: s es el aplastado para aplastar() o gelatina() (se estira al subir, se aplasta al
// caer con el muelle). Para varios saltos seguidos: saltos(t, puntos, tiempos).
export function brinco(t, A, B, t0, t1, { alto = 0.8, fuerza = 0.3 } = {}) {
  const u = clamp((t - t0) / (t1 - t0));
  const y0 = lerp(A[1], B[1], u) + 4 * alto * u * (1 - u) + Math.abs(B[1] - A[1]) * 2 * u * (1 - u);
  const pos = [lerp(A[0], B[0], u), y0, lerp(A[2], B[2], u)];
  const enElAire = t > t0 && t < t1;
  const s = enElAire ? 0.14 * Math.sin(Math.PI * u) : t >= t1 ? muelle(t, t1, { fuerza }) : 0;
  return { pos, s, u, enElAire };
}
// Varios brincos seguidos por una lista de puntos: tiempos[i] es cuándo llega al punto i (el 0, cuándo arranca).
// Entre llegada y salida se queda 'pausa' s quieto (botando). Devuelve lo mismo que brinco() y el índice del tramo.
export function saltos(t, puntos, tiempos, { alto = 0.8, pausa = 0.12, fuerza = 0.3 } = {}) {
  let i = 0; while (i < puntos.length - 2 && t > tiempos[i + 1]) i++;
  if (t <= tiempos[0]) return { pos: puntos[0].slice(), s: 0, u: 0, enElAire: false, i: 0 };
  const r = brinco(t, puntos[i], puntos[i + 1], tiempos[i] + (i ? pausa : 0), tiempos[i + 1], { alto, fuerza });
  return { ...r, i };
}
// Rodar: el giro (radianes) de una rueda o una moneda de canto de radio r que ha avanzado 'distancia' sin deslizar.
// moneda de canto que rueda hacia +x: m.rotation.z = -rodar(x - x0, r) (y su eje mirando a z).
export const rodar = (distancia, r) => distancia / r;

// Para geometrías centradas: mantener el extremo inferior sobre el plano de apoyo.
// altura es la distancia desde el pivote hasta el apoyo antes de aplicar la escala.
export function reboteApoyado(obj, t, contacto, { altura=0, piso=0, escala=1, ...opciones }={}) {
  const { y,s } = caida(t,contacto,opciones);
  aplastar(obj, Math.max(-0.75,s), escala);
  obj.position.y=piso+y+altura*obj.scale.y;
  return {altura:y, compresion:s};
}
