// Las personas: alguien hecho con un punto (la cabeza) y líneas finas. Dos formas: persona (busto, para un grupo, un
// público, quién es quién) y cuerpo (de cuerpo entero y con postura: de pie, andando, señalando, sentado, celebrando),
// para cuando alguien hace algo. Nunca cara, ni pelo, ni ropa: lo que dice quién es, el color y la postura.
import { arco, linea, trazo } from "./trazo.js";
import { punto } from "./puntos.js";

// ---------------------------------------------------------------- persona (busto)
// Un punto (la cabeza) y medio círculo (los hombros), de pie en (x, y) (la base). alto: su altura. u: los hombros que
// se dibujan (la cabeza sale con ellos).
export function persona(g, x, y, alto, u = 1, o = {}) {
  const rc = o.radioCabeza || alto * 0.17, ancho = alto * 0.36;
  arco(g, x, y, ancho, Math.PI, Math.PI * 2, u, { ancho: 2.4, ...o });
  linea(g, x - ancho, y, x + ancho, y, u, { ancho: 2.4, ...o });
  punto(g, x, y - ancho - rc * 1.35, rc * Math.min(1, u * 3), { color: o.color, al: o.al ?? 1 });
}

// ---------------------------------------------------------------- cuerpo (entero, con postura)
// Las posturas: ángulos de cada hueso medidos desde «hacia abajo», positivos hacia donde mira (o.mira: 1 derecha,
// -1 izquierda). [muslo, espinilla] por pierna y [brazo, antebrazo] por brazo; tronco: lo que se inclina.
const POSES = {
  pie:     { tronco: 0,     piernas: [[-0.1, -0.08], [0.1, 0.08]],  brazos: [[-0.16, -0.08], [0.16, 0.08]] },
  senala:  { tronco: 0.04,  piernas: [[-0.1, -0.08], [0.1, 0.08]],  brazos: [[-0.14, -0.06], [1.45, 1.55]] },
  celebra: { tronco: 0,     piernas: [[-0.16, -0.1], [0.16, 0.1]],  brazos: [[-2.45, -2.75], [2.45, 2.75]] },
  sienta:  { tronco: -0.08, piernas: [[1.5, 0.05], [1.42, -0.02]],  brazos: [[0.35, 1.2], [0.45, 1.3]], cadera: 0.24 },
  piensa:  { tronco: 0.02,  piernas: [[-0.1, -0.08], [0.1, 0.08]],  brazos: [[-0.16, -0.08], [0.35, 2.75]] },
};
// Las que se mueven con su fase (pásale t × velocidad): teclear (las dos manos delante, a la altura de la cintura,
// subiendo y bajando a contrapaso) y dar golpes (martillar, clavar, amasar: el brazo de delante sube y baja).
function teclea(f) {
  const a = Math.sin(f) * 0.12, b = Math.sin(f + 2.1) * 0.12;
  return { tronco: 0.12, piernas: [[-0.1, -0.08], [0.1, 0.08]], brazos: [[0.35, 1.45 + a], [0.45, 1.55 + b]] };
}
function golpea(f) {
  const s = 0.5 + 0.5 * Math.sin(f), sube = Math.pow(s, 1.6);
  return { tronco: 0.1, piernas: [[-0.12, -0.08], [0.14, 0.08]], brazos: [[0.3, 1.2], [0.5 + 1.9 * sube, 1.7 + 1.0 * sube]] };
}
// La postura de andar en su fase (en radianes; pásale t × velocidad): piernas y brazos a contrapaso.
function andar(f) {
  const s = Math.sin(f), dobla = (q) => Math.max(0, -Math.sin(q)) * 0.5;
  return { tronco: 0.06, piernas: [[0.42 * s, 0.42 * s - dobla(f)], [-0.42 * s, -0.42 * s - dobla(f + Math.PI)]], brazos: [[-0.38 * s, -0.38 * s + 0.35], [0.38 * s, 0.38 * s + 0.35]], bota: Math.abs(Math.cos(f)) * 0.02 };
}

// Una persona entera de pie en (x, y) (los pies) y de alto alto.
//   o.pose: "pie", "anda", "senala", "celebra", "sienta", "piensa", "teclea", "golpea"; o.fase: la de andar, teclear
//     o golpear (t × 6 es un paso normal; t × 14 teclear; t × 9 un golpe por cada 0,7 s)
//   o.salto: 0 a 1, en el aire (sube un cuarto de su alto y encoge las piernas); l.salto(...) da la curva
//   o.colores: { cabeza, tronco, brazos, piernas }: tiñe solo esa parte
//   o.mezcla: { pose, u }: a medio camino hacia otra postura (de pie a señalando, sin corte)
//   o.mira: 1 (a la derecha) o -1
// u: lo dibujado (tronco, piernas, brazos; la cabeza sale con el tronco). Devuelve dónde quedan la cabeza, las manos
// y la cadera, para ponerle algo en la mano (un móvil, una caja) o sentarlo en algo.
export function cuerpo(g, x, y, alto, u = 1, o = {}) {
  const MUEVE = { anda: andar, teclea, golpea };
  const pose = (n) => (MUEVE[n] ? MUEVE[n](o.fase || 0) : POSES[n] || POSES.pie);
  let P = pose(o.pose || "pie");
  if (o.mezcla) {
    const Q = pose(o.mezcla.pose), m = o.mezcla.u, mz = (a, b) => a + (b - a) * m;
    P = { tronco: mz(P.tronco, Q.tronco), cadera: mz(P.cadera || 0, Q.cadera || 0), bota: mz(P.bota || 0, Q.bota || 0),
      piernas: P.piernas.map((p, i) => p.map((v, j) => mz(v, Q.piernas[i][j]))), brazos: P.brazos.map((p, i) => p.map((v, j) => mz(v, Q.brazos[i][j]))) };
  }
  const d = o.mira ?? 1, H = alto, rc = H * 0.075, Lm = H * 0.25, Le = H * 0.24, Lb = H * 0.17, La = H * 0.16;
  // el salto: o.salto (0 a 1) sube el cuerpo entero hasta un cuarto de su alto y encoge las rodillas en el aire
  const sal = Math.max(0, Math.min(1, o.salto || 0));
  if (sal > 0) P = { ...P, piernas: P.piernas.map(([a, b], i) => [a + (i ? 0.55 : 0.4) * sal, b - (i ? 0.9 : 0.7) * sal]), brazos: P.brazos };
  const baja = (P.cadera || 0) * H, sube = (P.bota || 0) * H + sal * H * 0.25;
  const cadera = [x, y - H * 0.49 + baja - sube];
  const tronco = H * 0.3, ti = P.tronco * d;
  const hombro = [cadera[0] + Math.sin(ti) * tronco, cadera[1] - Math.cos(ti) * tronco];
  const cabeza = [hombro[0] + Math.sin(ti) * (rc * 1.75), hombro[1] - Math.cos(ti) * (rc * 1.75)];
  const hueso = (a, L, ang) => [a[0] + Math.sin(ang * d) * L, a[1] + Math.cos(ang * d) * L];
  // o.colores: { cabeza, tronco, brazos, piernas } tiñe solo esa parte (la mano que trabaja, la cabeza que piensa)
  const C = o.colores || {}, T0 = { ancho: 2.6, ...o }, tr = (a, b) => Math.max(0, Math.min(1, (u - a) / (b - a)));
  const parte = (q) => (C[q] ? { ...T0, color: C[q] } : T0), T = T0;
  const tenueDe = (q) => (o.atras ? { ...parte(q), al: (o.al ?? 1) * 0.55 } : parte(q)); // lo de detrás, un poco apagado
  // tronco (y el cuello), luego las piernas y los brazos
  trazo(g, [cadera, hombro], tr(0, 0.35), { ...parte("tronco"), ancho: T.ancho * 1.15 });
  const manos = [];
  P.piernas.forEach(([a1, a2], i) => { const k = hueso(cadera, Lm, a1), p = hueso(k, Le, a2); trazo(g, [cadera, k, p], tr(0.25, 0.7), i === 0 ? tenueDe("piernas") : parte("piernas")); });
  P.brazos.forEach(([a1, a2], i) => { const k = hueso(hombro, Lb, a1), p = hueso(k, La, a2); trazo(g, [hombro, k, p], tr(0.5, 1), i === 0 ? tenueDe("brazos") : parte("brazos")); manos.push(p); });
  punto(g, cabeza[0], cabeza[1], rc * Math.min(1, u * 3), { color: C.cabeza || o.color, al: o.al ?? 1, halo: 0.8 });
  return { cabeza, manos, cadera, hombro };
}

export const POSTURAS = Object.keys(POSES).concat("anda", "teclea", "golpea");
