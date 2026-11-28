// Las personas del estudio: un maniquí articulado, liso y satinado, como los de un escaparate o los de dibujo. No tiene
// cara ni pelo ni ropa: es «una persona», cualquiera, y se lee por la postura. Mide 17,5 (1 unidad = 10 cm), mira
// hacia +z y apoya los pies en y = 0.
//
//   const p = maniqui({ color: 0xe2d6c6 });       scene.add(p.grupo)
//   p.pon(POSES.pie)                               una postura
//   p.pon(mezclaPoses(POSES.pie, POSES.senalar, u))    de una a otra con u (de 0 a 1)
//   p.pon(andar(t * 1.6))                          el ciclo de andar (una fase por zancada doble); se mueve con recorrer()
//   p.punto('manoD')                               un punto del cuerpo en el mundo (para una etiqueta, para coger algo)
//   p.agarrar(objeto, 'manoD')                     el objeto va pegado a esa mano
//
// Una postura es una lista de ángulos en grados, todos opcionales (lo que no se dice, a 0):
//   torso: [inclinar adelante, girar]     cabeza: [asentir, girar]
//   hombroI / hombroD: [adelante, abrir]  codoI / codoD: doblar
//   caderaI / caderaD: [adelante, abrir]  rodillaI / rodillaD: doblar
//   sentado: true deja la cadera a la altura de asiento (alto del asiento en unidades) en lugar de apoyar los pies
// I es su izquierda (en +x, porque mira hacia ti) y D su derecha.
import * as THREE from 'three';
import { lerp } from './anim.js';
import { mat } from './materiales.js';

const R = Math.PI / 180;

// las proporciones, en fracciones del alto
const PR = { cadera: 0.52, hombro: 0.815, anchoHombro: 0.118, anchoCadera: 0.058, brazo: 0.175, antebrazo: 0.15, muslo: 0.245, pierna: 0.245, pie: 0.13, cabeza: 0.062 };

export function maniqui({ alto = 17.5, color = 0xe2d6c6, juntas = null, material = null } = {}) {
  const H = alto, m = material || mat.maniqui(color);
  const mj = juntas === false ? m : mat.maniqui(juntas ?? new THREE.Color(color).multiplyScalar(0.8).getHex());
  const grupo = new THREE.Group(), partes = {};
  const capsula = (r, largo, mm = m) => { const g = new THREE.CapsuleGeometry(r, Math.max(0.01, largo - 2 * r), 8, 20); g.translate(0, -largo / 2, 0); return new THREE.Mesh(g, mm); };
  const bola = (r, mm = mj) => new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), mm);
  const nodo = (padre, x, y, z, nombre) => { const g = new THREE.Group(); g.position.set(x, y, z); padre.add(g); if (nombre) partes[nombre] = g; return g; };

  // la cadera y el tronco
  const pelvis = nodo(grupo, 0, H * PR.cadera, 0, 'pelvis');
  const cad = new THREE.Mesh(new THREE.SphereGeometry(H * 0.075, 28, 18), m); cad.scale.set(1.2, 0.85, 0.8); cad.position.y = H * 0.01; pelvis.add(cad);
  const torso = nodo(pelvis, 0, H * 0.04, 0, 'torso');
  const vientre = new THREE.Mesh(new THREE.SphereGeometry(H * 0.06, 28, 18), m); vientre.scale.set(1.05, 1.3, 0.78); vientre.position.y = H * 0.07; torso.add(vientre);
  const pecho = new THREE.Mesh(new THREE.SphereGeometry(H * 0.085, 32, 20), m); pecho.scale.set(1.25, 1.12, 0.72); pecho.position.y = H * 0.19; torso.add(pecho);
  const cuello = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.02, H * 0.024, H * 0.06, 16), m); cuello.position.y = H * 0.3; torso.add(cuello);
  const cabeza = nodo(torso, 0, H * 0.325, 0, 'cabeza');
  const craneo = new THREE.Mesh(new THREE.SphereGeometry(H * PR.cabeza, 32, 24), m); craneo.scale.set(0.9, 1.18, 1); craneo.position.set(0, H * 0.06, H * 0.004); cabeza.add(craneo);
  const yHombro = H * (PR.hombro - PR.cadera) - H * 0.04;

  // brazos y piernas: s = +1 la izquierda (+x), -1 la derecha
  for (const [lado, s] of [['I', 1], ['D', -1]]) {
    const hom = nodo(torso, s * H * PR.anchoHombro, yHombro, 0, 'hombro' + lado);
    hom.add(bola(H * 0.032));
    hom.add(capsula(H * 0.027, H * PR.brazo));
    const codo = nodo(hom, 0, -H * PR.brazo, 0, 'codo' + lado);
    codo.add(bola(H * 0.022));
    codo.add(capsula(H * 0.022, H * PR.antebrazo));
    const mano = nodo(codo, 0, -H * PR.antebrazo - H * 0.03, 0, 'mano' + lado);
    const mn = new THREE.Mesh(new THREE.SphereGeometry(H * 0.03, 20, 14), m); mn.scale.set(0.55, 1.15, 0.95); mano.add(mn);

    const cadera = nodo(pelvis, s * H * PR.anchoCadera, -H * 0.02, 0, 'cadera' + lado);
    cadera.add(bola(H * 0.038));
    cadera.add(capsula(H * 0.037, H * PR.muslo));
    const rodilla = nodo(cadera, 0, -H * PR.muslo, 0, 'rodilla' + lado);
    rodilla.add(bola(H * 0.03));
    rodilla.add(capsula(H * 0.03, H * PR.pierna));
    const tobillo = nodo(rodilla, 0, -H * PR.pierna, 0, 'tobillo' + lado);
    const pie = new THREE.Mesh(new THREE.CapsuleGeometry(H * 0.024, H * PR.pie - H * 0.048, 6, 14), m);
    pie.rotation.x = Math.PI / 2; pie.scale.set(1.25, 1, 0.75); pie.position.set(0, -H * 0.012, H * 0.035); tobillo.add(pie);
  }
  grupo.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

  // lo que cuelga de una pierna, con la cadera a 0: cuánto baja el tobillo (para apoyar los pies en el suelo)
  const bajaPierna = (a, k) => H * PR.muslo * Math.cos(a) + H * PR.pierna * Math.cos(a - k);

  function pon(P = {}) {
    const g = (k, i = 0) => { const x = P[k]; return (Array.isArray(x) ? x[i] ?? 0 : i === 0 ? x ?? 0 : 0) * R; };
    partes.torso.rotation.set(g('torso', 0), g('torso', 1), 0);
    partes.cabeza.rotation.set(g('cabeza', 0), g('cabeza', 1), 0);
    for (const [lado, s] of [['I', 1], ['D', -1]]) {
      partes['hombro' + lado].rotation.set(-g('hombro' + lado, 0), 0, s * g('hombro' + lado, 1), 'ZXY');
      partes['codo' + lado].rotation.set(-g('codo' + lado), 0, 0);
      partes['cadera' + lado].rotation.set(-g('cadera' + lado, 0), 0, s * g('cadera' + lado, 1), 'ZXY');
      partes['rodilla' + lado].rotation.set(g('rodilla' + lado), 0, 0);
      // el pie, siempre plano respecto al suelo
      partes['tobillo' + lado].rotation.set(g('cadera' + lado, 0) - g('rodilla' + lado), 0, 0);
    }
    if (P.sentado) partes.pelvis.position.y = (typeof P.sentado === 'number' ? P.sentado : 4.6) + H * 0.06;
    else {
      const bI = bajaPierna(g('caderaI', 0), g('rodillaI')), bD = bajaPierna(g('caderaD', 0), g('rodillaD'));
      partes.pelvis.position.y = Math.max(bI, bD) + H * 0.02 + H * 0.025;
    }
    return api;
  }

  const _v = new THREE.Vector3();
  // un punto del cuerpo en el mundo: 'cabeza', 'manoI', 'manoD', 'pecho', 'pies', o una parte de partes
  function punto(nombre, desp = [0, 0, 0]) {
    grupo.updateMatrixWorld(true);
    if (nombre === 'pecho') return partes.torso.localToWorld(_v.set(0, H * 0.2, H * 0.05)).clone();
    if (nombre === 'pies') return grupo.localToWorld(_v.set(0, 0, 0)).clone();
    if (nombre === 'cabeza') return partes.cabeza.localToWorld(_v.set(desp[0], H * 0.07 + desp[1], desp[2])).clone();
    return partes[nombre].localToWorld(_v.set(...desp)).clone();
  }
  // pegar un objeto a una parte (una mano, la cabeza): se mueve con ella. desp: dónde, en el espacio de esa parte
  function agarrar(objeto, parte = 'manoD', desp = [0, -0.2, 0.25]) { objeto.position.set(...desp); partes[parte].add(objeto); return objeto; }

  const api = { grupo, partes, pon, punto, agarrar, alto: H };
  pon(POSES.pie);
  return api;
}

// las posturas de siempre (ángulos en grados). Para una nueva, copia la más parecida y cambia dos o tres números.
export const POSES = {
  pie:      { hombroI: [4, 9], hombroD: [4, 9], codoI: 12, codoD: 12, caderaI: [0, 3], caderaD: [0, 3] },
  firme:    { hombroI: [0, 4], hombroD: [0, 4], codoI: 4, codoD: 4 },
  senalar:  { torso: [0, -12], cabeza: [0, -20], hombroI: [4, 9], codoI: 14, hombroD: [80, 22], codoD: 6, caderaI: [0, 3], caderaD: [0, 5] },
  pensar:   { cabeza: [8, 10], hombroI: [30, 18], codoI: 95, hombroD: [42, 6], codoD: 142, caderaI: [0, 3], caderaD: [0, 3] },
  coger:    { torso: [8, 0], hombroI: [52, 10], codoI: 62, hombroD: [52, 10], codoD: 62, caderaI: [0, 3], caderaD: [0, 3] },
  mirarMano:{ cabeza: [26, -8], hombroI: [4, 9], codoI: 12, hombroD: [34, 10], codoD: 104 },
  celebrar: { cabeza: [-14, 0], hombroI: [12, 150], codoI: 22, hombroD: [12, 150], codoD: 22, caderaI: [0, 6], caderaD: [0, 6] },
  saludar:  { cabeza: [0, 6], hombroI: [4, 9], codoI: 12, hombroD: [10, 128], codoD: 48 },
  dudar:    { cabeza: [6, 14], torso: [0, 6], hombroI: [14, 34], codoI: 96, hombroD: [14, 34], codoD: 96 },
  cansado:  { torso: [22, 0], cabeza: [24, 0], hombroI: [-4, 6], codoI: 6, hombroD: [-4, 6], codoD: 6, rodillaI: 8, rodillaD: 8, caderaI: [6, 0], caderaD: [6, 0] },
  sentado:  { sentado: 4.6, torso: [-4, 0], hombroI: [30, 8], codoI: 52, hombroD: [30, 8], codoD: 52, caderaI: [90, 6], caderaD: [90, 6], rodillaI: 90, rodillaD: 90 },
  teclear:  { sentado: 4.6, torso: [10, 0], cabeza: [14, 0], hombroI: [18, 10], codoI: 70, hombroD: [18, 10], codoD: 70, caderaI: [90, 6], caderaD: [90, 6], rodillaI: 90, rodillaD: 90 },
};

// de una postura a otra (u de 0 a 1, ya suavizado si quieres)
export function mezclaPoses(A, B, u) {
  const out = {};
  for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) {
    const a = A[k], b = B[k];
    if (k === 'sentado') { out.sentado = u < 0.5 ? a : b; continue; }
    if (Array.isArray(a) || Array.isArray(b)) { const aa = [].concat(a ?? [0, 0]), bb = [].concat(b ?? [0, 0]); out[k] = [lerp(aa[0] ?? 0, bb[0] ?? 0, u), lerp(aa[1] ?? 0, bb[1] ?? 0, u)]; }
    else out[k] = lerp(a ?? 0, b ?? 0, u);
  }
  return out;
}

// el ciclo de andar: fase en zancadas (1 = un paso de cada pie). fuerza 1 normal, 1,4 con prisa. Para que no patine,
// avanza unos 14 por zancada (un maniquí de 17,5): la fase sale de lo andado, fase = distancia / 14.
export function andar(fase, fuerza = 1) {
  const a = fase * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), f = fuerza;
  return {
    torso: [4 * f, -5 * s * f], cabeza: [-2, 4 * s * f],
    hombroI: [-22 * s * f, 7], codoI: 18 + 14 * Math.max(0, -s) * f,
    hombroD: [22 * s * f, 7], codoD: 18 + 14 * Math.max(0, s) * f,
    caderaI: [24 * s * f, 2], rodillaI: (6 + 34 * Math.max(0, c)) * f,
    caderaD: [-24 * s * f, 2], rodillaD: (6 + 34 * Math.max(0, -c)) * f,
  };
}
