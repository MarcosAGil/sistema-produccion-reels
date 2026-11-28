// Posturas y gestos de las personas (makeHuman). Cada función devuelve un objeto de postura para h.setPose(), que se
// mezcla con mezclaPoses. Los ángulos van en radianes, como en setPose: { articulación: [x, y, z] }.
//   Hombro (lSh/rSh): x negativo, el brazo va hacia delante; z (+ en el izquierdo, - en el derecho), hacia fuera.
//   Codo (lEl/rEl): x negativo, se dobla. Cadera (lHip/rHip): x negativo, la pierna va hacia delante.
//   Rodilla (lKn/rKn): x positivo, se dobla. Cuello y cabeza: x negativo, mira arriba; y, gira a los lados.
//   drop: cuánto baja la cadera (negativo) para que los pies sigan en el suelo al doblar las rodillas.
import { ikArm, lerp, clamp } from './anim.js';
import * as THREE from 'three';

export const DEPIE = {
  lSh: [0.05, 0, 0.16], rSh: [0.05, 0, -0.16], lEl: [-0.25, 0, 0], rEl: [-0.25, 0, 0],
  lHip: [0, 0, 0.07], rHip: [0, 0, -0.07], lAn: [0, 0, -0.07], rAn: [0, 0, 0.07],
};
const ARTS = ['pelvis', 'spine', 'chest', 'neck', 'head', 'lSh', 'lEl', 'lWr', 'rSh', 'rEl', 'rWr', 'lHip', 'lKn', 'lAn', 'rHip', 'rKn', 'rAn'];

// mezcla de varias posturas: [[postura, peso], ...] sumadas sobre la primera (la base)
export function mezclaPoses(base, ...capas) {
  const o = { ...base };
  for (const [p, w] of capas) {
    if (!w) continue;
    for (const k of ARTS) {
      if (!p[k]) continue;
      const a = o[k] || [0, 0, 0];
      o[k] = [0, 1, 2].map((i) => lerp(a[i], p[k][i], w));
    }
    if (p.drop != null) o.drop = lerp(o.drop || 0, p.drop, w);
  }
  return o;
}

// de pie, respirando (t en segundos)
export const depie = (t = 0) => ({ ...DEPIE, chest: [Math.sin(t * 1.6) * 0.012, 0, 0] });

// andar: fase en pasos (1 = un paso de cada pierna). Mueve la persona hacia delante 1,4 m por fase (zancada).
export const ZANCADA = 1.4;
export function andar(fase, k = 1) {
  const a = fase * Math.PI * 2, s = Math.sin(a), c = Math.cos(a);
  return {
    pelvis: [0, s * 0.08 * k, 0], spine: [0.04 * k, 0, 0], chest: [0, -s * 0.12 * k, 0], neck: [-0.03, s * 0.06 * k, 0],
    lHip: [-s * 0.45 * k, 0, 0.04], rHip: [s * 0.45 * k, 0, -0.04],
    lKn: [Math.max(0, c) * 0.75 * k + 0.08, 0, 0], rKn: [Math.max(0, -c) * 0.75 * k + 0.08, 0, 0],
    lAn: [s * 0.15 * k, 0, 0], rAn: [-s * 0.15 * k, 0, 0],
    lSh: [s * 0.4 * k, 0, 0.12], rSh: [-s * 0.4 * k, 0, -0.12], lEl: [-0.35 - Math.max(0, s) * 0.3 * k, 0, 0], rEl: [-0.35 - Math.max(0, -s) * 0.3 * k, 0, 0],
    drop: -0.02 - Math.abs(c) * 0.025 * k,
  };
}

// correr: como andar, más abierto, con los brazos doblados y el cuerpo hacia delante. Unos 3 m por fase.
export function correr(fase, k = 1) {
  const a = fase * Math.PI * 2, s = Math.sin(a), c = Math.cos(a);
  return {
    spine: [0.18 * k, 0, 0], chest: [0.05, -s * 0.2 * k, 0], neck: [-0.15 * k, 0, 0],
    lHip: [-s * 0.8 * k - 0.1, 0, 0.04], rHip: [s * 0.8 * k - 0.1, 0, -0.04],
    lKn: [(Math.max(0, c) * 1.3 + 0.2) * k, 0, 0], rKn: [(Math.max(0, -c) * 1.3 + 0.2) * k, 0, 0],
    lSh: [s * 0.8 * k, 0, 0.15], rSh: [-s * 0.8 * k, 0, -0.15], lEl: [-1.4 * k, 0, 0], rEl: [-1.4 * k, 0, 0],
    drop: -0.05 * k - Math.abs(s) * 0.03 * k,
  };
}

// mirar arriba (k de 0 a 1): la cabeza y el pecho hacia atrás
export const mirarArriba = (k = 1) => ({ ...DEPIE, spine: [-0.06 * k, 0, 0], chest: [-0.1 * k, 0, 0], neck: [-0.45 * k, 0, 0], head: [-0.35 * k, 0, 0] });

// señalar con un brazo ('l' o 'r') hacia delante y arriba (alto: de -0.5 abajo a 1 arriba). Pon h.setMano(lado, 'señala').
export function senalar(lado = 'r', alto = 0.2, k = 1) {
  const s = lado === 'l' ? 1 : -1;
  return { ...DEPIE, [lado + 'Sh']: [lerp(0.05, -1.45 - alto * 0.9, k), 0, s * lerp(0.16, 0.1, k)], [lado + 'El']: [lerp(-0.25, -0.05, k), 0, 0], chest: [0, -s * 0.15 * k, 0] };
}

// encogerse de hombros (¿y yo qué sé?): codos doblados, manos abiertas hacia arriba. Pon las manos 'abierta'.
export const encogerse = (k = 1) => ({ ...DEPIE, spine: [0, 0, 0], neck: [0.05 * k, 0, 0.12 * k], head: [0, 0, 0.1 * k],
  lSh: [0.1, -0.3 * k, 0.35 * k], rSh: [0.1, 0.3 * k, -0.35 * k], lEl: [-1.4 * k, 0.6 * k, 0], rEl: [-1.4 * k, -0.6 * k, 0], lWr: [0, 1.2 * k, 0], rWr: [0, -1.2 * k, 0] });

// sorpresa o susto: el cuerpo hacia atrás, los brazos un poco arriba y abiertos
export const sorpresa = (k = 1) => ({ ...DEPIE, spine: [-0.12 * k, 0, 0], chest: [-0.08 * k, 0, 0], neck: [-0.1 * k, 0, 0],
  lSh: [-0.3 * k, 0, 0.6 * k], rSh: [-0.3 * k, 0, -0.6 * k], lEl: [-0.9 * k, 0, 0], rEl: [-0.9 * k, 0, 0], drop: -0.03 * k, lKn: [0.1 * k, 0, 0], rKn: [0.1 * k, 0, 0] });

// saludar con la mano (t para el vaivén). Pon la mano 'abierta'.
export const saludar = (t, lado = 'r', k = 1) => { const s = lado === 'l' ? 1 : -1; return { ...DEPIE, [lado + 'Sh']: [-0.2 * k, 0, s * 2.2 * k], [lado + 'El']: [0, 0, s * (0.4 + Math.sin(t * 9) * 0.35) * k] }; };

// sentado en una silla o un banco de 0,45 m (la persona, con su origen en el borde del asiento)
export const sentado = (k = 1) => ({ ...DEPIE, lHip: [-1.5 * k, 0, 0.08], rHip: [-1.5 * k, 0, -0.08], lKn: [1.5 * k, 0, 0], rKn: [1.5 * k, 0, 0], drop: -0.47 * k, lSh: [-0.3 * k, 0, 0.1], rSh: [-0.3 * k, 0, -0.1], lEl: [-0.8 * k, 0, 0], rEl: [-0.8 * k, 0, 0] });

// agacharse (en cuclillas, a mirar algo del suelo)
export const agacharse = (k = 1) => ({ ...DEPIE, spine: [0.5 * k, 0, 0], neck: [0.2 * k, 0, 0], lHip: [-1.6 * k, 0, 0.15], rHip: [-1.6 * k, 0, -0.15], lKn: [2.2 * k, 0, 0], rKn: [2.2 * k, 0, 0], lAn: [-0.6 * k, 0, 0], rAn: [-0.6 * k, 0, 0], drop: -0.55 * k, lSh: [-0.6 * k, 0, 0.1], rSh: [-0.6 * k, 0, -0.1], lEl: [-0.6 * k, 0, 0], rEl: [-0.6 * k, 0, 0] });

// el golpe en la cabeza: echa la cabeza atrás y se encoge (k de 0 a 1, rápido; vuelve con k bajando)
export const golpeCabeza = (k = 1) => ({ ...DEPIE, spine: [-0.05 * k, 0, 0], chest: [-0.06 * k, 0, 0], neck: [-0.35 * k, 0, 0.08 * k], head: [-0.25 * k, 0.05 * k, 0], lSh: [0.05, 0, 0.3 * k], rSh: [0.05, 0, -0.3 * k], drop: -0.02 * k });

// Llevar una mano a un punto del cuerpo o del mundo (frotarse la frente, coger algo): IK de dos huesos.
//   h: la persona; lado 'l' | 'r'; punto: [x, y, z] en coordenadas de la persona (su origen en el suelo, mira a +z).
//   Se llama después de setPose. codo: hacia dónde se dobla el codo, también en sus coordenadas.
export function mano(h, lado, punto, codo = null) {
  const s = lado === 'l' ? 1 : -1;
  h.root.updateMatrixWorld(true);
  const T = h.root.localToWorld(new THREE.Vector3(...punto));
  const P = h.root.localToWorld(new THREE.Vector3(...(codo || [s * 0.7, 1.0, -0.3])));
  const hint = h.root.localToWorld(new THREE.Vector3(0, 0, 1)).sub(h.root.getWorldPosition(new THREE.Vector3()));
  ikArm(h, lado, T, P, hint);
}
// puntos útiles del cuerpo (en sus coordenadas, persona de 1,8 m): la frente, la coronilla, la boca, la cadera
export const CUERPO = { frente: [0, 1.74, 0.11], coronilla: [0, 1.83, 0.0], boca: [0, 1.63, 0.11], caderaI: [0.21, 0.98, 0.03], caderaD: [-0.21, 0.98, 0.03], pecho: [0, 1.35, 0.15] };

// arrodillarse con una rodilla en el suelo (lado: la rodilla que apoya, 'r' o 'l'); la otra pierna en ángulo recto.
// Para montar algo bajo, atarse un zapato, hablar con un niño. Después de setPose, alSuelo(h) la deja apoyada.
export function arrodillarse(k = 1, lado = 'r') {
  const o = lado === 'r' ? 'l' : 'r', s = lado === 'r' ? -1 : 1;
  return { ...DEPIE, spine: [0.12 * k, 0, 0], neck: [0.15 * k, 0, 0],
    [lado + 'Hip']: [-0.15 * k, 0, s * -0.06 * k], [lado + 'Kn']: [1.55 * k, 0, 0], [lado + 'An']: [0.55 * k, 0, 0],
    [o + 'Hip']: [-1.45 * k, 0, s * 0.12 * k], [o + 'Kn']: [1.45 * k, 0, 0], [o + 'An']: [0, 0, 0],
    drop: -0.4 * k, lSh: [-0.5 * k, 0, 0.1], rSh: [-0.5 * k, 0, -0.1], lEl: [-0.7 * k, 0, 0], rEl: [-0.7 * k, 0, 0] };
}

// Deja a la persona apoyada en el suelo (o en y, en sus coordenadas): baja o sube la cadera hasta que lo más bajo de
// los pies o de las rodillas toca y. Llamar después de setPose y antes de mano(). Con agacharse, arrodillarse,
// sentarse en el suelo o cualquier postura nueva, así no se queda en el aire ni se hunde.
const _p = new THREE.Vector3();
export function alSuelo(h, y = 0) {
  h.root.updateMatrixWorld(true);
  let min = Infinity;
  for (const [n, baja] of [['lAn', 0.085], ['rAn', 0.085], ['lKn', 0.062], ['rKn', 0.062]]) {
    h.j[n].getWorldPosition(_p); h.root.worldToLocal(_p); min = Math.min(min, _p.y - baja);
    if (n.endsWith('An')) { h.j[n].localToWorld(_p.set(0, -0.06, 0.12)); h.root.worldToLocal(_p); min = Math.min(min, _p.y - 0.02); }
  }
  h.j.pelvis.position.y += y - min;
  h.root.updateMatrixWorld(true);
  return y - min;
}

// Coger algo con las dos manos (una caja, un tablero, un volante): las dos manos a los lados de punto (en sus
// coordenadas), separadas separacion metros a lo ancho. Después de setPose (y de alSuelo).
export function dosManos(h, punto, separacion = 0.3) {
  const [x, y, z] = punto;
  mano(h, 'l', [x + separacion / 2, y, z], [0.7, y - 0.1, z - 0.4]);
  mano(h, 'r', [x - separacion / 2, y, z], [-0.7, y - 0.1, z - 0.4]);
}
