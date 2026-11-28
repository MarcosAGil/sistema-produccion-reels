// Los materiales: lo que hace que una pieza parezca de lo que es. Cada uno es una función que devuelve un material
// nuevo (cámbiale el color o el brillo sin tocar a los demás). Las texturas se hacen una vez y se comparten.
import * as THREE from 'three';
import { carbono as texCarbono, carton as texCarton, cepillado, circuito as texCircuito, dibujoSuela, espuma as texEspuma, punto, puntoRelieve, ruido, veta } from './texturas.js';

const P = (o) => new THREE.MeshPhysicalMaterial(o);

export const mat = {
  // metales: brillan con los paneles del estudio
  aluminio: (color = 0xc9ccd1) => P({ color, metalness: 1, roughness: 0.32, roughnessMap: cepillado(), clearcoat: 0.2 }),
  titanio: (color = 0xa9adb3) => P({ color, metalness: 1, roughness: 0.28, roughnessMap: cepillado({ semilla: 11 }) }),
  acero: (color = 0xd0d2d6) => P({ color, metalness: 1, roughness: 0.2 }),
  cobre: (color = 0xd9733f) => P({ color, metalness: 1, roughness: 0.3, clearcoat: 0.4 }),
  oro: (color = 0xe8b24a) => P({ color, metalness: 1, roughness: 0.22 }),
  // plásticos y gomas
  plastico: (color = 0x24272c, brillo = 0.4) => P({ color, roughness: 1 - brillo, metalness: 0, clearcoat: brillo * 0.6, clearcoatRoughness: 0.4, bumpMap: ruido(), bumpScale: 0.3 }),
  goma: (color = 0x1d1f22) => P({ color, roughness: 0.85, metalness: 0, bumpMap: ruido({ semilla: 8, n: 2000 }), bumpScale: 0.6, sheen: 0.3, sheenColor: new THREE.Color(0x555555) }),
  suela: (color = 0x1d1f22, rep = [3, 6]) => { const m = dibujoSuela(color).clone(); m.repeat.set(...rep); m.needsUpdate = true; return P({ color: 0xffffff, map: m, roughness: 0.82, bumpMap: m, bumpScale: 1.4 }); },
  espuma: (color = 0xf2f0ea, rep = [2, 2]) => { const m = texEspuma(color).clone(); m.repeat.set(...rep); m.needsUpdate = true; return P({ color: 0xffffff, map: m, roughness: 0.78, bumpMap: m, bumpScale: 0.8, sheen: 0.5, sheenColor: new THREE.Color(0xffffff), sheenRoughness: 0.6 }); },
  // fibras y tejidos
  carbono: (rep = [2, 4]) => { const m = texCarbono().clone(); m.repeat.set(...rep); m.needsUpdate = true; return P({ color: 0xffffff, map: m, metalness: 0.35, roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.08, bumpMap: m, bumpScale: 0.4 }); },
  tejido: (color = 0xff5a3c, rep = [4, 4], filas = 48) => { const m = punto(color, { filas }).clone(), b = puntoRelieve(filas).clone(); for (const x of [m, b]) { x.repeat.set(...rep); x.needsUpdate = true; } return P({ color: 0xffffff, map: m, roughness: 0.9, bumpMap: b, bumpScale: 2, sheen: 0.8, sheenColor: new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.5), sheenRoughness: 0.5 }); },
  tela: (color = 0x3a3f47) => P({ color, roughness: 0.95, bumpMap: ruido({ semilla: 12, n: 3000, min: 1, max: 3, alfa: 0.12 }), bumpScale: 1, sheen: 0.6, sheenColor: new THREE.Color(0xffffff) }),
  // vidrio y lo que brilla por dentro
  vidrio: (color = 0xdfe9f5, opacidad = 0.18) => P({ color, transparent: true, opacity: opacidad, roughness: 0.04, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, depthWrite: false }),
  luz: (color = 0xffffff, fuerza = 1.5) => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: color, emissiveIntensity: fuerza }),
  pantalla: (mapa) => new THREE.MeshStandardMaterial({ color: 0xffffff, map: mapa, emissive: 0xffffff, emissiveMap: mapa, emissiveIntensity: 0.9, roughness: 0.3 }),
  circuito: (semilla = 4) => P({ color: 0xffffff, map: texCircuito({ semilla }), roughness: 0.55, metalness: 0.3, clearcoat: 0.5 }),
  // otros
  papel: (color = 0xd9c4a0) => P({ color, roughness: 0.95, bumpMap: ruido({ semilla: 21, n: 2500, min: 1, max: 4, alfa: 0.1 }), bumpScale: 0.6 }),
  ceramica: (color = 0xf1efe9) => P({ color, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 }),
  liquido: (color = 0x3fa9ff) => P({ color, transmission: 0.7, thickness: 0.5, roughness: 0.05, ior: 1.33, transparent: true, opacity: 0.85 }),
  // lo de todos los días: lo satinado (personas, muebles lacados, objetos sin material claro), la pintura brillante
  // (un coche, una nevera), la madera y el cartón
  mate: (color = 0xd9d5ce, brillo = 0.25) => P({ color, roughness: 0.62 - brillo * 0.4, metalness: 0, clearcoat: brillo, clearcoatRoughness: 0.5, sheen: 0.25, sheenColor: new THREE.Color(0xffffff), sheenRoughness: 0.7 }),
  pintura: (color = 0xd9483b) => P({ color, roughness: 0.35, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.08 }),
  madera: (color = 0xb07a4f, rep = [1, 1]) => { const m = veta(color).clone(); m.repeat.set(...rep); m.needsUpdate = true; return P({ color: 0xffffff, map: m, roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.35, bumpMap: m, bumpScale: 0.3 }); },
  carton: (color = 0xc49a6c, rep = [1, 1]) => { const m = texCarton(color).clone(); m.repeat.set(...rep); m.needsUpdate = true; return P({ color: 0xffffff, map: m, roughness: 0.92, bumpMap: m, bumpScale: 0.5 }); },
  // la piel de un maniquí: satinada y cálida, con un poco de brillo en los bordes (figuras.js)
  maniqui: (color = 0xe2d6c6) => P({ color, roughness: 0.42, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.35, sheen: 0.4, sheenColor: new THREE.Color(0xffffff), sheenRoughness: 0.5 }),
  // el color plano del interior de una pieza cortada (cortes.js); sin luz, siempre se lee
  interior: (color = 0xf08a5d) => new THREE.MeshBasicMaterial({ color, side: THREE.BackSide }),
};
