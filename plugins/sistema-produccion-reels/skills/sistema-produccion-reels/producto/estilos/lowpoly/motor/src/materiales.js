// materiales.js: lo que hace que todo parezca de una consola de 1997. Cada material pasa por ps1():
//   - los vértices se pegan a la rejilla de píxeles de la imagen pequeña (360 × 640): las aristas tiemblan al moverse;
//   - las texturas se estiran «en plano» (sin corrección de perspectiva), como en la primera PlayStation;
//   - el color se reduce a 32 niveles por canal con una trama de Bayer 4 × 4 (el «dithering» de 15 bits);
//   - la sombra de abajo de cada pieza va pintada en sus vértices (aOscuro), no calculada: oclusión de juguete.
// Adaptado del shader del estilo low-poly de claude-animation-skills (MIT, LICENCIA-claude-animation-skills.txt).
import * as THREE from 'three';

export const RW = 360, RH = 640;            // la imagen se dibuja así de pequeña y se amplía ×3 con píxel gordo

// Lo que cambia en todos los materiales a la vez (main.js lo pone en cada fotograma con lo que devuelve el plano):
//   temblor: 1 = los vértices se pegan a cada píxel (lo normal); 0.5 = a cada dos (tiembla más); 0.25 = mucho
//   afin:    0 = texturas correctas; 1 = texturas que se doblan como en PS1 (0,5 lo normal)
//   niveles: niveles por canal de color (31 = 15 bits; 15 = más pobre y más trama)
export const U = { uSnap: { value: 1 }, uAfin: { value: 0.5 }, uNiv: { value: 31 } };

export function ps1(m) {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uSnap = U.uSnap; sh.uniforms.uAfin = U.uAfin; sh.uniforms.uNiv = U.uNiv;
    sh.vertexShader = 'uniform float uSnap;\nattribute float aOscuro;\nvarying float vOscuro;\nvarying vec2 vAfUv;\nvarying float vAfW;\n' +
      sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
        vOscuro = aOscuro;
        if (gl_Position.w > 0.0) { vec2 sn = vec2(${(RW / 2).toFixed(1)}, ${(RH / 2).toFixed(1)}) * uSnap;
          gl_Position.xy = floor(gl_Position.xy / gl_Position.w * sn + 0.5) / sn * gl_Position.w; }
        #ifdef USE_MAP
          vAfUv = vMapUv * gl_Position.w; vAfW = gl_Position.w;
        #endif`);
    sh.fragmentShader = 'uniform float uAfin;\nuniform float uNiv;\nvarying float vOscuro;\nvarying vec2 vAfUv;\nvarying float vAfW;\n' +
      sh.fragmentShader
        .replace('#include <map_fragment>', `#ifdef USE_MAP
          vec2 afUv = mix(vMapUv, vAfUv / vAfW, uAfin);
          diffuseColor *= texture2D(map, afUv);
        #endif`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          diffuseColor.rgb *= 1.0 - clamp(vOscuro, 0.0, 0.9);`)
        .replace('#include <dithering_fragment>', `#include <dithering_fragment>
          { const float BY[16] = float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
            ivec2 q = ivec2(mod(gl_FragCoord.xy, 4.0));
            float th = (BY[q.x + q.y * 4] + 0.5) / 16.0 - 0.5;
            gl_FragColor.rgb = clamp(floor(gl_FragColor.rgb * uNiv + th + 0.5) / uNiv, 0.0, 1.0); }`);
  };
  m.customProgramCacheKey = () => 'ps1';
  return m;
}

// Mate: lo normal. Caras planas, luz por cara. o: { map, emissive, transparent, opacity, side... }
export const mate = (color = 0xffffff, o = {}) => ps1(new THREE.MeshLambertMaterial({ color, flatShading: true, ...o }));
// Brillo: no le afecta la luz (bombillas, pantallas encendidas, el cielo, rótulos que tienen que leerse siempre)
export const brillo = (color = 0xffffff, o = {}) => ps1(new THREE.MeshBasicMaterial({ color, ...o }));
// Lo que emite un poco de luz propia pero sigue teniendo caras (una lámpara, una ventana de noche)
export const encendido = (color, fuerza = 0.6, o = {}) => mate(color, { emissive: new THREE.Color(color).multiplyScalar(fuerza), ...o });
// Frío: hielo, nieve sucia, metal frío, agua. Con luz «tarde» o «interior» (cálidas) un azul claro sale beis o marrón;
// frio() le da un emisivo azul propio para que siga leyéndose frío con cualquier luz. fuerza 0,35 lo normal.
export const frio = (color = 0xbfe4ff, fuerza = 0.35, o = {}) => mate(color, { emissive: new THREE.Color(color).multiplyScalar(fuerza).lerp(new THREE.Color(0x1a4a8a), 0.35), ...o });
// Vidrio: un cristal casi invisible (un vaso, un acuario, una ventana, una vitrina). No escribe profundidad, así que lo
// de dentro se ve; opacidad 0,10 a 0,2. Lo que importa del vidrio son sus ARISTAS: ponle un marco o un borde (ver
// recipiente() en objetos.js).
export const vidrio = (color = 0xcfeaff, opacidad = 0.14, o = {}) => brillo(color, { transparent: true, opacity: opacidad, depthWrite: false, side: THREE.DoubleSide, ...o });
// Líquido: agua, zumo, café, aceite. Transparente, con emisivo de su color (se lee con cualquier luz) y sin escribir
// profundidad. opacidad 0,5 a 0,7 para el agua; 0,9 para lo turbio (café, leche).
export const liquido = (color = 0x2f8fd8, opacidad = 0.6, o = {}) => mate(color, { transparent: true, opacity: opacidad, depthWrite: false, emissive: new THREE.Color(color).multiplyScalar(0.3), ...o });

// La paleta del look: tierra cálida de fondo y colores vivos de juguete en lo que importa. Ver GUIA.md.
export const PALETA = {
  // fondos y neutros (de la fuente: madera, yeso, hormigón)
  marron: 0x3a2a1f, madera: 0x8a5a34, crema: 0xf7dcaa, hueso: 0xf0eadb, beis: 0xd9be8f, gris: 0x8e8981, piedra: 0x9c9282,
  carbon: 0x2b2b2b, negro: 0x18110e,
  // acentos
  amarillo: 0xfff21a, oro: 0xe2b11c, naranja: 0xee8f5c, rojo: 0xd7473a, rosa: 0xf4b8c8, morado: 0x7f5268,
  azul: 0x3b6fb6, cielo: 0x6fa0b8, turquesa: 0x3fb8a8, verde: 0x7cae4a, pino: 0x3e5a3c,
  // pieles (de clara a oscura) y pelos
  piel: [0xf6d2b4, 0xe9b48e, 0xc98b66, 0x9a6444, 0x6a4230], pelo: [0x2a1a12, 0x5a3418, 0xb5762e, 0xe8c873, 0x8a8580, 0x18110e],
};

// La sombra pintada en los vértices: más oscuro abajo, nada arriba. fuerza 0,35 lo normal; 0 la quita.
// Se aplica sola a todo lo que hacen figuras.js; a una geometría tuya, pásala por oscurece(geo).
export function oscurece(geo, fuerza = 0.35, curva = 1.6) {
  geo.computeBoundingBox();
  const p = geo.attributes.position, b = geo.boundingBox, alto = Math.max(1e-6, b.max.y - b.min.y);
  const a = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) a[i] = fuerza * Math.pow(1 - (p.getY(i) - b.min.y) / alto, curva);
  geo.setAttribute('aOscuro', new THREE.BufferAttribute(a, 1));
  return geo;
}
