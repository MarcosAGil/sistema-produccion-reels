// luz.js: el mundo vacío de un plano. Un cielo de pocas caras con su degradado (o un fondo liso), niebla del color
// del horizonte (lo lejano se funde: así se ve poco y se dibuja poco, como en las consolas de entonces) y una luz plana:
// cielo + suelo (hemisférica), un sol cálido y un relleno frío. Sin sombras calculadas: la sombra va pintada.
import * as THREE from 'three';
import { ps1 } from './materiales.js';

// Las luces del look. cielo: [arriba, medio, horizonte]; la niebla es el horizonte.
//   hemi: [color del cielo, color del suelo, fuerza]; sol: [color, fuerza, dirección]; relleno: [color, fuerza]
export const LUCES = {
  tarde:    { cielo: [0x7f5268, 0xdb7a5e, 0xffc06a], hemi: [0xffe2bc, 0x5c3f2c, 1.7], sol: [0xffc285, 1.35, [4, 6, 7]], relleno: [0xb8c4ff, 0.3] },
  dia:      { cielo: [0x3f7fd0, 0x86c0ee, 0xe2f1f6], hemi: [0xe4f2ff, 0x6a5a40, 1.55], sol: [0xfff0d0, 1.35, [5, 8, 4]], relleno: [0xa8c4ff, 0.35] },
  noche:    { cielo: [0x070a22, 0x141c48, 0x2c3a6a], hemi: [0x5a6ab0, 0x1a1420, 0.95], sol: [0x9fb0ff, 0.6, [-4, 7, 3]], relleno: [0xffb070, 0.15] },
  interior: { cielo: [0x2e2118, 0x3a2a1f, 0x4a3426], hemi: [0xffe2bc, 0x5c3f2c, 1.7], sol: [0xffc285, 1.35, [4, 6, 7]], relleno: [0xb8c4ff, 0.3], niebla: [8, 26] },
  estudio:  { cielo: [0x1e2a66, 0x3550a6, 0x7f98dc], hemi: [0xffffff, 0x5a4a6a, 1.6], sol: [0xfff0dc, 1.25, [3, 6, 6]], relleno: [0xffb0c8, 0.35] },
  niebla:   { cielo: [0x5e6a62, 0x7e8a7e, 0xa2ac9e], hemi: [0xd8e0d0, 0x4a4a40, 1.45], sol: [0xeef0e0, 0.55, [2, 8, 3]], relleno: [0xc0d0ff, 0.2], niebla: [3, 16] },
  neon:     { cielo: [0x10062a, 0x3a1460, 0xd0408a], hemi: [0xff8ac8, 0x201040, 1.25], sol: [0x6ae4ff, 0.95, [-4, 5, 5]], relleno: [0xff5090, 0.55] },
};

// mundo({ luz: 'dia', niebla: [cerca, lejos], cielo: true, fondo })
//   luz:    uno de LUCES o un objeto con la misma forma (para una luz propia de un vídeo)
//   niebla: desde dónde empieza a fundirse y dónde ya no se ve nada, en metros desde la cámara ([10, 34] por defecto)
//   cielo:  false deja el fondo liso del color del horizonte (interiores, estudio sin cúpula)
//   fondo:  un color para el fondo y la niebla en lugar del horizonte de la luz
// Devuelve la escena; en scene.userData: { sol, hemi, relleno, luz, cielo }.
export function mundo({ luz = 'dia', niebla, cielo = true, fondo } = {}) {
  const L = typeof luz === 'string' ? LUCES[luz] : { ...LUCES.dia, ...luz };
  if (!L) throw new Error(`No hay luz «${luz}». Hay: ${Object.keys(LUCES).join(', ')}`);
  const scene = new THREE.Scene();
  const hor = fondo ?? L.cielo[2];
  scene.background = new THREE.Color(hor);
  const [n0, n1] = niebla || L.niebla || [10, 34];
  scene.fog = new THREE.Fog(hor, n0, n1);
  if (cielo) {
    const g = new THREE.SphereGeometry(60, 10, 8), p = g.attributes.position, c = new Float32Array(p.count * 3);
    const A = new THREE.Color(L.cielo[0]), B = new THREE.Color(L.cielo[1]), H = new THREE.Color(hor), k = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) / 60;
      if (y <= 0.02) k.copy(H); else if (y < 0.35) k.copy(H).lerp(B, (y - 0.02) / 0.33); else k.copy(B).lerp(A, Math.min(1, (y - 0.35) / 0.5));
      c[3 * i] = k.r; c[3 * i + 1] = k.g; c[3 * i + 2] = k.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    const s = new THREE.Mesh(g, ps1(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })));
    s.renderOrder = -10; s.frustumCulled = false; scene.add(s); scene.userData.cielo = s;
  }
  const hemi = new THREE.HemisphereLight(L.hemi[0], L.hemi[1], L.hemi[2]); scene.add(hemi);
  const sol = new THREE.DirectionalLight(L.sol[0], L.sol[1]); sol.position.set(...L.sol[2]); scene.add(sol, sol.target);
  const rel = new THREE.DirectionalLight(L.relleno[0], L.relleno[1]); rel.position.set(-6, 3, 5); scene.add(rel);
  Object.assign(scene.userData, { sol, hemi, relleno: rel, luz: L });
  return scene;
}

// Una luz que sale de algo (una bombilla, una farola, una pantalla): luzPunto(color, fuerza, alcance)
export const luzPunto = (color = 0xffc77a, fuerza = 4, alcance = 0) => new THREE.PointLight(color, fuerza, alcance, 2);
