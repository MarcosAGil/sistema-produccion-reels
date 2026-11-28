// Las personas de caramelo: muñecos de goma blanda, como figuras de vinilo. Cuerpo de alubia (una cápsula), cabeza de
// bola, brazos y piernas de churro con articulaciones redondas, manos de bolita, ojos de regaliz brillante y mofletes
// de gominola. Sin nariz, sin dedos, sin orejas: la expresión la hacen los ojos, la boca, la cabeza y los brazos.
// Mide 2 unidades de pie y mira a +z.
//
//   const p = persona({ ropa: C.menta, pelo: C.ciruela, peinado: 'mono' });  scene.add(p.grupo);
//   p.pose(POSES.saluda(t));  p.cara({ sonrisa: 1, ojos: 1 });   o bien: p.pose(andar(t))
import * as THREE from 'three';
import { C, mat } from './materiales.js';
import { lerp } from './anim.js';

// un trozo de brazo o de pierna que cuelga de su articulación (la articulación es el grupo; gíralo y gira el trozo)
function trozo(r, largo, material) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, largo, 8, 24), material);
  m.position.y = -largo / 2; g.add(m); g.userData.largo = largo;
  return g;
}

// PIELES: unos tonos de piel en clave pastel (cálidos y claros, de oscuro a claro). Se elige uno por persona.
export const PIELES = [0xffd9c2, 0xf2bf9c, 0xd99a74, 0xa8705a, 0x7a4e3e];

// persona: piel, ropa (el cuerpo), pantalon, pelo y peinado ('casco', 'mono', 'coleta', 'rizos', 'calvo'), escala
export function persona({ piel = PIELES[0], ropa = C.menta, pantalon = C.lavanda, pelo = C.ciruela, peinado = 'casco', escala = 1, zapato = C.nube } = {}) {
  const mPiel = mat.satinado(piel), mRopa = mat.gominola(ropa, 0.6), mPant = mat.satinado(pantalon), mPelo = mat.plastico(pelo), mZap = mat.plastico(zapato);
  mPiel.roughness = 0.42; mPiel.sheen = 0.7;
  const raiz = new THREE.Group(), cadera = new THREE.Group();
  cadera.position.y = 0.62; raiz.add(cadera);
  // el tronco (una alubia) cuelga hacia arriba de la cadera
  const tronco = new THREE.Group(); cadera.add(tronco);
  const cuerpo = new THREE.Mesh(new THREE.CapsuleGeometry(0.33, 0.34, 12, 40), mRopa);
  cuerpo.position.y = 0.33 + 0.17 - 0.08; cuerpo.scale.set(1, 1, 0.82); tronco.add(cuerpo);
  // la cabeza: sobre el tronco, con su cuello invisible
  const cuello = new THREE.Group(); cuello.position.y = 0.92; tronco.add(cuello);
  const cabeza = new THREE.Group(); cuello.add(cabeza);
  const craneo = new THREE.Mesh(new THREE.SphereGeometry(0.31, 48, 32), mPiel); craneo.position.y = 0.2; cabeza.add(craneo);
  // la cara: ojos de regaliz (con un brillo), mofletes y boca
  const ojos = [];
  for (const s of [-1, 1]) {
    const o = new THREE.Mesh(new THREE.SphereGeometry(0.045, 20, 14), mat.tinta()); o.scale.set(0.85, 1.15, 0.5);
    o.position.set(s * 0.105, 0.23, 0.285); cabeza.add(o); ojos.push(o);
    const mf = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 10), mat.gominola(C.fresa, 0.3)); mf.scale.set(1, 0.6, 0.3);
    mf.position.set(s * 0.18, 0.15, 0.26); mf.material.transparent = true; mf.material.opacity = 0.55; cabeza.add(mf);
  }
  const boca = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.014, 8, 24, Math.PI), mat.tinta()); boca.rotation.z = Math.PI; boca.position.set(0, 0.125, 0.3); cabeza.add(boca);
  const bocaO = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), mat.tinta()); bocaO.scale.set(1, 1.2, 0.4); bocaO.position.set(0, 0.11, 0.29); bocaO.visible = false; cabeza.add(bocaO);
  // el pelo
  if (peinado !== 'calvo') {
    const casco = new THREE.Mesh(new THREE.SphereGeometry(0.325, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.46), mPelo);
    casco.position.y = 0.2; casco.rotation.x = -0.28; cabeza.add(casco);
    if (peinado === 'mono') { const m = new THREE.Mesh(new THREE.SphereGeometry(0.14, 24, 16), mPelo); m.position.set(0, 0.55, -0.08); cabeza.add(m); }
    if (peinado === 'coleta') { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.22, 8, 16), mPelo); m.position.set(0, 0.16, -0.36); m.rotation.x = 0.5; cabeza.add(m); }
    if (peinado === 'rizos') for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), mPelo); b.position.set(Math.cos(a) * 0.27, 0.36 + Math.sin(i * 2.1) * 0.05, Math.sin(a) * 0.27 - 0.05); cabeza.add(b); }
  }
  // brazos: hombro → codo → mano
  const brazo = (s) => {
    const hombro = trozo(0.085, 0.24, mRopa); hombro.position.set(s * 0.36, 0.72, 0); tronco.add(hombro);
    const codo = trozo(0.08, 0.22, mPiel); codo.position.y = -0.24 - 0.04; hombro.add(codo);
    const mano = new THREE.Mesh(new THREE.SphereGeometry(0.105, 24, 16), mPiel); mano.position.y = -0.22 - 0.1; codo.add(mano);
    return { hombro, codo, mano };
  };
  const bI = brazo(-1), bD = brazo(1);
  // piernas: cadera → pie
  const pierna = (s) => {
    const p = trozo(0.13, 0.36, mPant); p.position.set(s * 0.15, 0.02, 0); cadera.add(p);
    const pie = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 16), mZap); pie.scale.set(0.9, 0.55, 1.35); pie.position.set(0, -0.36 - 0.17, 0.06); p.add(pie);
    return p;
  };
  const pI = pierna(-1), pD = pierna(1);
  raiz.scale.setScalar(escala);
  raiz.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });

  const j = { cadera, tronco, cabeza, bI, bD, pI, pD };
  return {
    grupo: raiz, j, alto: 2 * escala,
    // una postura (POSES); se mezclan con mezclar(). Ángulos en radianes.
    pose(p = {}) {
      const P = { ...REPOSO, ...p };
      cadera.position.y = 0.62 + P.bajar; tronco.rotation.set(P.tronco[0], P.tronco[1], P.tronco[2]);
      cabeza.rotation.set(P.cabeza[0], P.cabeza[1], P.cabeza[2]);
      bI.hombro.rotation.set(P.bI[0], P.bI[1], -P.bI[2]); bI.codo.rotation.x = -P.cI;
      bD.hombro.rotation.set(P.bD[0], P.bD[1], P.bD[2]); bD.codo.rotation.x = -P.cD;
      pI.rotation.x = P.pI; pD.rotation.x = P.pD;
      return this;
    },
    // la cara: ojos (1 abiertos, 0 cerrados: parpadeo), sonrisa (0 seria, 1 sonríe), oh (boca de sorpresa)
    cara({ ojos: ab = 1, sonrisa = 1, oh = false } = {}) {
      for (const o of ojos) o.scale.y = 1.15 * Math.max(0.12, ab);
      boca.visible = !oh; bocaO.visible = oh;
      boca.scale.set(1, lerp(0.25, 1, sonrisa), 1);
      return this;
    },
    // dónde está la mano (para colgarle algo o para que una flecha salga de ella): mano('d') → Vector3 del mundo
    mano(lado = 'd') { const m = (lado === 'd' ? bD : bI).mano; m.updateWorldMatrix(true, false); return m.getWorldPosition(new THREE.Vector3()); },
    // para llevar algo en la mano: añade el objeto al grupo de la mano
    agarra(obj, lado = 'd') { (lado === 'd' ? bD : bI).mano.add(obj); return obj; },
  };
}

// ---------------------------------------------------------------- posturas
// bI/bD: [adelante (-) o atrás (+), giro, abrir hacia fuera (+)]; cI/cD: doblar el codo hacia delante;
// pI/pD: pierna adelante (-) o atrás (+); tronco y cabeza: [asentir (+ abajo), girar (+ a su izquierda), ladear];
// bajar: la cadera baja (sentarse, agacharse)
const REPOSO = { bI: [0, 0, 0.12], bD: [0, 0, 0.12], cI: 0.15, cD: 0.15, pI: 0, pD: 0, tronco: [0, 0, 0], cabeza: [0, 0, 0], bajar: 0 };
export const POSES = {
  depie: (t = 0) => ({ ...REPOSO, tronco: [0, 0, Math.sin(t * 1.3) * 0.015], cabeza: [Math.sin(t * 1.1) * 0.03, Math.sin(t * 0.7) * 0.06, 0] }),
  saluda: (t = 0) => ({ ...REPOSO, bD: [-0.2, 0, 2.5], cD: 0.25 + Math.sin(t * 9) * 0.35, cabeza: [0, 0, 0.12], tronco: [0, 0, -0.04] }),
  señala: (t = 0, dir = 0) => ({ ...REPOSO, bD: [-1.45, dir, 0.15], cD: 0.05, cabeza: [0.05, 0.25 + dir * 0.4, 0], tronco: [0, 0.15, 0] }),
  celebra: (t = 0) => ({ ...REPOSO, bI: [-0.2, 0, 2.6], bD: [-0.2, 0, 2.6], cI: 0.3, cD: 0.3, cabeza: [-0.15, 0, 0], bajar: Math.abs(Math.sin(t * 7)) * 0.06 }),
  sostiene: (t = 0) => ({ ...REPOSO, bI: [-0.55, 0, 0.18], bD: [-0.55, 0, 0.18], cI: 1.0, cD: 1.0, cabeza: [0.25, 0, 0] }),
  piensa: (t = 0) => ({ ...REPOSO, bD: [-0.6, 0, 0.35], cD: 2.3, bI: [-0.35, 0, 0.1], cI: 1.3, cabeza: [-0.08, 0.15, 0.12 + Math.sin(t * 1.5) * 0.03] }),
  encoge: (t = 0) => ({ ...REPOSO, bI: [-0.2, 0, 0.7], bD: [-0.2, 0, 0.7], cI: 1.4, cD: 1.4, tronco: [0, 0, 0], cabeza: [0, 0, 0.2], bajar: -0.03 }),
  sentado: (t = 0) => ({ ...REPOSO, pI: -1.45, pD: -1.45, bajar: -0.18, bI: [-0.4, 0, 0.1], bD: [-0.4, 0, 0.1], cI: 0.6, cD: 0.6, tronco: [-0.05, 0, 0] }),
  // usa el móvil (lo sujeta delante de la cara con la derecha): p.agarra(movil, 'd')
  movil: (t = 0) => ({ ...REPOSO, bD: [-0.9, -0.25, 0.25], cD: 1.55, cabeza: [0.32, 0, 0], bI: [0, 0, 0.1] }),
};
// andar: el ciclo de paso (vel en pasos por segundo); se mueve el grupo aparte (p.grupo.position.z += ...)
export function andar(t, vel = 1.8) {
  const f = t * vel * Math.PI, s = Math.sin(f);
  return { ...REPOSO, pI: s * 0.5, pD: -s * 0.5, bI: [-s * 0.45, 0, 0.12], bD: [s * 0.45, 0, 0.12], cI: 0.35, cD: 0.35, bajar: -Math.abs(Math.cos(f)) * 0.04, tronco: [0.05, 0, s * 0.04] };
}
// mezcla dos posturas (u de 0 a 1)
export function mezclar(A, B, u) {
  const o = {};
  for (const k of Object.keys(REPOSO)) { const a = A[k] ?? REPOSO[k], b = B[k] ?? REPOSO[k]; o[k] = Array.isArray(a) ? a.map((x, i) => lerp(x, b[i], u)) : lerp(a, b, u); }
  return o;
}
