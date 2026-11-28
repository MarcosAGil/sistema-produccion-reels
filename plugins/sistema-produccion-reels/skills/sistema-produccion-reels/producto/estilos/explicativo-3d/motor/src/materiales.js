// Los materiales del look. Dos cosas:
//   mat: la paleta de materiales para hacer cualquier objeto (plástico de un color, metal, vidrio, cristal, agua, hielo,
//        goma, cerámica, papel, madera lisa, tela, pantalla, luz). Todo lo nuevo se hace con estos: así hereda el look sin tocar nada más.
//   materials(): los de las personas (piel, pelo, ojos, boca...), que usa personas.js.
import * as THREE from 'three';
import { steelTextures, fabricTexture, skinTexture } from './texturas.js';

export const mat = {
  // el material de casi todo: un color limpio con un barniz suave (brillo: 0,2 muy brillante, 0,6 mate)
  plastico: (color, brillo = 0.35) => new THREE.MeshPhysicalMaterial({ color, roughness: brillo, clearcoat: 0.4, clearcoatRoughness: 0.3 }),
  metal: (color = 0xc8cbd0, rugoso = 0.3) => new THREE.MeshStandardMaterial({ color, metalness: 1, roughness: rugoso }),
  // metal visto de cerca, con manchas y rayas finas
  metalRayado: (color = 0xc4c6ca) => { const s = steelTextures(3); return new THREE.MeshPhysicalMaterial({ color, map: s.color, metalness: 1, roughness: 0.42, roughnessMap: s.rough, clearcoat: 0.25, clearcoatRoughness: 0.4 }); },
  cobre: () => new THREE.MeshPhysicalMaterial({ color: 0xd9824f, metalness: 1, roughness: 0.28, clearcoat: 0.5 }),
  laton: () => new THREE.MeshPhysicalMaterial({ color: 0xe0b55a, metalness: 1, roughness: 0.25, clearcoat: 0.5 }),
  // vidrio macizo («transmission»): solo para cristal sobre cosas opacas (una bombilla, el cuerpo de un boli). three.js
  // NO dibuja a través de él lo que también es transparente (agua, hielo, otro cristal): desaparece. Para un vaso, una
  // pecera, un molde o una ventana con algo transparente dentro, mat.cristal.
  vidrio: (color = 0xffffff) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.05, transmission: 1, thickness: 0.01, ior: 1.5, transparent: true, opacity: 1, specularIntensity: 1 }),
  // cristal fino que deja ver lo de dentro (vaso, pecera, molde, escaparate): poca opacidad, un barniz que brilla con
  // el sol y sin escribir en la profundidad, así se ve lo que hay detrás aunque sea transparente. Sobre un fondo claro,
  // opacidad 0,15 a 0,3 y un canto de color (aro o tira de plástico) para que se lea su borde.
  cristal: (color = 0xeaf4ff, opacidad = 0.16) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.04, metalness: 0, transparent: true, opacity: opacidad, clearcoat: 1, clearcoatRoughness: 0.05, specularIntensity: 1, depthWrite: false, side: THREE.DoubleSide }),
  // agua que se lee sobre cualquier fondo: azul de verdad (no transparente del todo) y brillante; opacidad 0,75 a 0,9.
  // Para una superficie que ondula, la pieza superficieAgua() de efectos.js.
  agua: (color = 0x1f6fd0, opacidad = 0.88) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.18, transparent: true, opacity: opacidad, clearcoat: 0.5, clearcoatRoughness: 0.08, emissive: color, emissiveIntensity: 0.35, envMapIntensity: 0.25, depthWrite: false, side: THREE.DoubleSide }),
  // hielo: blanco azulado, un poco translúcido y con brillo propio suave (se lee como hielo, no como un terrón de
  // azúcar). Para cubitos, témpanos, escarcha. Con un brillo() pequeño en una esquina, mejor.
  hielo: (color = 0xd8efff, opacidad = 0.78) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.12, transparent: true, opacity: opacidad, clearcoat: 1, clearcoatRoughness: 0.08, emissive: 0x9fd4ff, emissiveIntensity: 0.22, depthWrite: false }),
  goma: (color = 0x222222) => new THREE.MeshStandardMaterial({ color, roughness: 0.85 }),
  ceramica: (color = 0xf4f1ea) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.25, clearcoat: 0.8 }),
  papel: (color = 0xf7f4ec) => new THREE.MeshStandardMaterial({ color, roughness: 0.95, side: THREE.DoubleSide }),
  // madera lisa (sin vetas: las vetas hacen rayas en zigzag de cerca)
  madera: (color = 0xb07a45) => new THREE.MeshStandardMaterial({ color, roughness: 0.7 }),
  tela: (color = 0x3a6fd0) => new THREE.MeshStandardMaterial({ color, roughness: 0.92, bumpMap: fabricTexture(), bumpScale: 0.6 }),
  pantalla: (color = 0x0d1220) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.08, clearcoat: 1, metalness: 0.2 }),
  // algo que da luz (una bombilla, un piloto, un rayo): no le afecta la sombra; el bloom lo hace brillar
  luz: (color = 0xfff1cc, fuerza = 1.5) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: fuerza, roughness: 0.4 }),
};

let M = null;
export function materials() {
  if (M) return M;
  const fab = fabricTexture();
  const skinN = skinTexture();
  M = {
    skin: new THREE.MeshPhysicalMaterial({ color: 0xd99b7a, roughness: 0.52, sheen: 0.6, sheenColor: new THREE.Color(0xffc8b0), sheenRoughness: 0.5, bumpMap: skinN, bumpScale: 0.6, clearcoat: 0.08 }),
    lip: new THREE.MeshStandardMaterial({ color: 0xa85e52, roughness: 0.45 }),
    hair: new THREE.MeshStandardMaterial({ color: 0x3a2618, roughness: 0.85, bumpMap: fab, bumpScale: 2 }),
    beard: new THREE.MeshStandardMaterial({ color: 0x5c4434, roughness: 0.95, bumpMap: fab, bumpScale: 3 }),
    eyeWhite: new THREE.MeshPhysicalMaterial({ color: 0xf2eee8, roughness: 0.15, clearcoat: 1 }),
    iris: new THREE.MeshPhysicalMaterial({ color: 0x4a3322, roughness: 0.2, clearcoat: 1 }),
    mouth: new THREE.MeshStandardMaterial({ color: 0x2a0d0b, roughness: 0.9 }),
    teeth: new THREE.MeshStandardMaterial({ color: 0xf0ece0, roughness: 0.4 }),
    cloth: new THREE.MeshStandardMaterial({ color: 0x1d1d20, roughness: 0.92, bumpMap: fab, bumpScale: 1.2 }),
    leather: new THREE.MeshStandardMaterial({ color: 0x3a2618, roughness: 0.6 }),
  };
  return M;
}
