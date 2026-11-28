// El mundo de este vídeo: el jardín entero, montado una vez. Los planos lo comparten y lo ponen en su sitio con pon().
// Para otro proyecto cambia lo que se construye (HUECO, el montón, la manguera...) aquí; las piezas están en jardin.js.
import * as THREE from 'three';
import { bloque, briznas, piedrasCorte, casa, arbol, arbusto, valla, monton, terrones, pala, manguera, chorro, agua, flechas, CASA } from './jardin.js';
import { crearMateriales, uvMundo, U } from './materiales.js';
import { azar, lerp } from './anim.js';

// la piscina: 4 m de ancho (x), 8 m hacia la casa (z), de 1,8 m de hondo en el corte a 1,2 m al fondo
export const HUECO = { x0: -2, x1: 2, atras: -8, fondoDelante: -1.8, fondoAtras: -1.2 };
export const MONTON = { x: 3.9, z: -3.7, radio: 1.45, alto: 0.95 };
export const SOL = [-0.5, 0.78, 0.62];

let J = null;
export function mundo(makeStage) {
  if (J) return J;
  const M = crearMateriales();
  const scene = makeStage({ sol: SOL });
  const H = HUECO;
  U.uHueco.value.set(H.x0, H.x1, H.fondoDelante, H.fondoAtras);
  U.uFondoZ.value = H.atras;

  const B = bloque(H); scene.add(B.grupo);
  const dentroHueco = (x, z) => x > H.x0 - 0.012 && x < H.x1 + 0.012 && z > H.atras - 0.012;
  const bajoMonton = (x, z) => ((x - MONTON.x) / (MONTON.radio * 0.85)) ** 2 + ((z - MONTON.z) / (MONTON.radio * 0.7)) ** 2 < 1;
  scene.add(briznas({
    zonas: [
      { x0: -9, x1: 9, z0: -2.2, z1: 0, densidad: 2600 },
      { x0: -7, x1: 7, z0: -9.5, z1: -2.2, densidad: 700 },
      { x0: -9, x1: 9, z0: -0.02, z1: 0.035, densidad: 2600, alto: 0.09, cae: 0.85, inclina: 0.4 },
      { x0: H.x0 - 0.04, x1: H.x0 + 0.03, z0: H.atras, z1: 0, densidad: 2600, alto: 0.09, y: 0, inclina: 0.3, libre: (x, z) => bajoMonton(x, z) },
      { x0: H.x1 - 0.03, x1: H.x1 + 0.04, z0: H.atras, z1: 0, densidad: 2600, alto: 0.09, y: 0, inclina: 0.3, libre: (x, z) => bajoMonton(x, z) },
    ],
    evita: (x, z) => dentroHueco(x, z) || bajoMonton(x, z),
  }));
  scene.add(piedrasCorte({ evita: (x, y) => x > H.x0 - 0.2 && x < H.x1 + 0.2 && y > H.fondoDelante - 0.15 }));

  // la casa, el patio, los vecinos, la valla y los árboles
  scene.add(casa({ x: CASA.x, z: CASA.z, ancho: CASA.ancho, fondo: CASA.fondo }));
  const patio = new THREE.Mesh(uvMundo(new THREE.BoxGeometry(9, 0.08, 2.7), 1.2), M.baldosas);
  patio.position.set(CASA.x + 0.3, 0.035, CASA.z + 1.35); patio.receiveShadow = true; scene.add(patio);
  scene.add(casa({ x: -18.5, z: -20, ancho: 10, fondo: 7, pared: 0xeee3cf, persiana: 0x3f5f4a, puerta: false }));
  scene.add(casa({ x: 19.5, z: -21, ancho: 10, fondo: 7, pared: 0xe4e1dc, persiana: 0x7c3428, puerta: false }));
  scene.add(valla(-14, -6.2, -18.5), valla(7, 14.5, -18.5));
  scene.add(arbol({ x: -8.6, z: -9.5, alto: 5.6, copa: 1.7, seed: 3 }));
  scene.add(arbol({ x: 9.2, z: -11.5, alto: 4.9, copa: 1.5, seed: 8, tono: 1 }));
  scene.add(arbol({ x: -13.5, z: -16.5, alto: 6.2, copa: 2, seed: 13 }));
  scene.add(arbol({ x: 14, z: -17.5, alto: 5.8, copa: 1.9, seed: 17, tono: 1 }));
  scene.add(arbusto({ x: -6.2, z: -13.0, r: 0.65, seed: 21 }), arbusto({ x: 6.6, z: -12.9, r: 0.6, seed: 22 }), arbusto({ x: -3.4, z: -13.0, r: 0.42, seed: 23 }));

  // el montón, la pala y los terrones
  const mon = monton(MONTON); scene.add(mon.mesh);
  const pa = pala(); pa.position.set(MONTON.x - 0.35, 0.18, MONTON.z + 0.25); pa.rotation.set(-0.25, 0.5, 0.32); scene.add(pa);
  const ter = terrones(); scene.add(ter.mesh);

  // la manguera, del grifo de la fachada al borde del agujero
  const grifo = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.12, 12), M.laton);
  grifo.rotation.x = Math.PI / 2; grifo.position.set(-4.6, 0.65, CASA.z + 0.06); scene.add(grifo);
  const mg = manguera([
    [-4.6, 0.63, CASA.z + 0.14], [-4.62, 0.3, CASA.z + 0.2], [-4.7, 0.04, CASA.z + 0.55], [-5.3, 0.045, CASA.z + 2.3],
    [-5.1, 0.045, -8.8], [-3.9, 0.045, -6.3], [-3.3, 0.045, -4.0], [-2.75, 0.045, -2.25], [-2.25, 0.05, -1.55],
    [-2.03, 0.075, -1.4], [-1.9, 0.04, -1.36],
  ]);
  scene.add(mg.grupo);
  const ch = chorro(); scene.add(ch.grupo);
  const ag = agua(H); scene.add(ag.grupo);
  // las flechas del agua que se va: hacia los lados y hacia abajo, en el corte, junto al agua
  const fl = flechas([
    { x: H.x0 - 0.15, y: -0.9, ang: Math.PI }, { x: H.x0 - 0.15, y: -1.5, ang: Math.PI * 1.15 },
    { x: H.x1 + 0.15, y: -0.9, ang: 0 }, { x: H.x1 + 0.15, y: -1.5, ang: -0.15 },
    { x: -1.1, y: H.fondoDelante - 0.15, ang: -Math.PI / 2 }, { x: 0, y: H.fondoDelante - 0.15, ang: -Math.PI / 2 }, { x: 1.1, y: H.fondoDelante - 0.15, ang: -Math.PI / 2 },
  ]);
  scene.add(fl.grupo);

  // en qué punto del agua cae el chorro
  const caida = new THREE.Vector3(-1.2, 0, -1.5);
  J = {
    scene, B, mon, ter, ch, ag, fl, manguera: mg, HUECO: H,
    // el estado de todo en un segundo. Cada plano lo llama en su update con lo que toca.
    pon({ t, cavado = 1, montonK = cavado, cavarDe = null, nivel = -9, chorroOp = 0, humedo = [0, 0], flechasOp = 0, sol = SOL, centroSombra = [0, 0, -5] }) {
      B.set(cavado);
      mon.set(montonK);
      if (cavarDe) {
        const [t0, t1] = cavarDe, fondo = B.fondo;
        ter.set(t, t0, t1,
          (r) => { const z = lerp(-0.6, H.atras + 0.8, r()); return new THREE.Vector3(lerp(H.x0 + 0.4, H.x1 - 0.4, r()), fondo(z) + 0.1, z); },
          (r) => { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.7; return new THREE.Vector3(MONTON.x + Math.cos(a) * d * MONTON.radio * 0.6, MONTON.alto * Math.cbrt(montonK) * 0.75, MONTON.z + Math.sin(a) * d * MONTON.radio * 0.4); });
      } else ter.set(t, 1e9, 1e9, () => 0, () => 0);
      const fondo = B.fondo;
      const n = Math.max(nivel, fondo(0) - 0.01);
      caida.set(-1.25, Math.max(n, fondo(-1.5)), -1.5);
      ag.set(n, fondo, chorroOp > 0.05 && n > fondo(0) + 0.02 ? { x: caida.x, z: caida.z, fuerza: chorroOp } : null);
      ch.set(t, mg.punta, mg.dir, caida, chorroOp);
      U.uHumedo.value.set(humedo[0], humedo[1], -0.25, 0);
      fl.set(t, flechasOp);
      scene.userData.ponSol(sol, centroSombra);
    },
  };
  return J;
}
