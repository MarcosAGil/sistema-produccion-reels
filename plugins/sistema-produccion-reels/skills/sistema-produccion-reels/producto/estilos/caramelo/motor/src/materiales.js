// La paleta y los materiales de caramelo. Todo es un juguete de golosina en un estudio pastel: gominola con luz por
// dentro, plástico brillante de cápsula, goma satinada, cromo de espejo y vidrio esmerilado. Cada material es una
// función que devuelve uno nuevo (cámbiale el color sin tocar a los demás).
import * as THREE from 'three';

// Los colores del look (medidos en la referencia: ciclorama rosa lila, gominola rosa chicle, cápsula crema y lila, el
// ciruela de la letra). Un plano lleva UN color vivo (chicle o el que haga de héroe) y el resto de la familia pastel.
export const C = {
  // el estudio
  fondo: 0xf1e4ec,      // la pared del ciclorama a media altura
  fondoAlto: 0xe4d4ee,  // arriba, más lila
  suelo: 0xf4e6f0,      // el suelo, el más claro
  bruma: 0xf6e8f1,      // lo lejano se funde con esto
  // los vivos (uno por plano)
  chicle: 0xff5aa6,     // el héroe: la palabra, la cifra, lo que importa
  fresa: 0xff6f91,
  // los pastel (el resto)
  melocoton: 0xffb08a,
  crema: 0xebdccd,
  lila: 0xc6b9f3,
  lavanda: 0xb7a6ec,
  menta: 0x9fe3c8,
  cielo: 0xa9cdfb,
  mantequilla: 0xffe08a,
  nube: 0xfbf6f8,       // el blanco del look (nunca blanco puro)
  // la tinta (letra, ojos, lo que tiene que leerse) y la oscuridad (los reflejos del cromo)
  ciruela: 0x4a2e4e,
  noche: 0x2a1830,
};
// los mismos, en texto (para el lienzo 2D)
export const CSS = Object.fromEntries(Object.entries(C).map(([k, v]) => [k, '#' + v.toString(16).padStart(6, '0')]));

const P = (o) => new THREE.MeshPhysicalMaterial(o);
const claro = (color, k) => new THREE.Color(color).lerp(new THREE.Color(0xffffff), k);

export const mat = {
  // gominola: rosa chicle, melocotón... brillo mojado arriba (barniz), un velo claro en los bordes y un poco de luz
  // propia (parece que la luz entra y se queda dentro). Lo blando y lo que importa.
  gominola: (color = C.chicle, brillo = 1) => P({
    color, roughness: 0.2, metalness: 0, clearcoat: 0.75 * brillo, clearcoatRoughness: 0.05,
    sheen: 0.9, sheenColor: claro(color, 0.55), sheenRoughness: 0.35,
    emissive: new THREE.Color(color).multiplyScalar(0.16), specularIntensity: 0.7,
  }),
  // plástico de cápsula: liso, barnizado, reflejos nítidos de las cajas de luz. Lo que es de fábrica.
  plastico: (color = C.crema) => P({ color, roughness: 0.3, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06, specularIntensity: 0.5 }),
  // goma satinada: casi mate, con un velo suave. Personas, muebles, lo de casa.
  satinado: (color = C.lila) => P({
    color, roughness: 0.5, metalness: 0, clearcoat: 0.3, clearcoatRoughness: 0.4,
    sheen: 0.5, sheenColor: claro(color, 0.6), sheenRoughness: 0.5, emissive: new THREE.Color(color).multiplyScalar(0.05),
  }),
  // perla: el plástico con un tornasol (para lo especial, sin pasarse: uno por plano)
  perla: (color = C.nube) => P({ color, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, iridescence: 1, iridescenceIOR: 1.35, iridescenceThicknessRange: [200, 520] }),
  // cromo: espejo casi perfecto; refleja el estudio pastel y las banderas oscuras (sin ellas sería un gris plano)
  cromo: (color = 0xf4f3f6) => P({ color, metalness: 1, roughness: 0.045 }),
  // metal de color (una moneda, un botón): metal cálido y pulido
  metal: (color = 0xf2c46b, rugoso = 0.18) => P({ color, metalness: 1, roughness: rugoso, clearcoat: 0.4, clearcoatRoughness: 0.1 }),
  // vidrio esmerilado: deja pasar la luz borrosa (hielo, agua, una pantalla de cristal, una burbuja)
  vidrio: (color = 0xf3ecff, rugoso = 0.32) => P({ color, roughness: rugoso, metalness: 0, transmission: 1, thickness: 0.6, ior: 1.4, clearcoat: 1, clearcoatRoughness: 0.08, attenuationColor: new THREE.Color(color), attenuationDistance: 2.5 }),
  // OJO: en three.js un objeto con transmission (vidrio) no se ve a través de OTRO vidrio. Usa vidrio solo para lo de
  // fuera (el vaso, la bombilla, la burbuja suelta) y lo de dentro, en hielo() o liquido(), que son opacos.
  // hielo: OPACO (se ve dentro de un vaso, de agua o de otro vidrio) pero con cara de hielo: un núcleo cielo más hondo,
  // los cantos casi blancos y brillantes (como la luz que se dobla en el borde de un cubito de verdad), velos de aire
  // por dentro y un barniz de espejo. El brillo de los cantos lo pone el shader (mira hacia dónde mira cada punto), así
  // que se lee como hielo desde cualquier ángulo y no como una nube de azúcar. Un cubito, un glaciar, cristal macizo.
  //   fuerza: lo que brillan los cantos (1); nucleo: el color de dentro; grietas: los planos blancos de dentro (1)
  //   helada: de 0 (es agua: lisa, del color del agua, sin cantos ni grietas) a 1 (hielo). Para que el agua SE CONGELE
  //   delante de la cámara, cambia m.userData.hielo.hHelada.value en cada fotograma: la escarcha entra desde los
  //   cantos hacia dentro. agua: el color que tiene con helada 0.
  hielo: (color = 0xd6eaff, { nucleo = 0x7fb2ef, fuerza = 1, grietas = 1, helada = 1, agua = C.cielo } = {}) => {
    const m = P({
      color, roughness: 0.06, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02, specularIntensity: 1, ior: 1.31,
      iridescence: 0.25, iridescenceIOR: 1.3, iridescenceThicknessRange: [180, 380],
      emissive: new THREE.Color(C.cielo).multiplyScalar(0.1),
    });
    const u = { hNucleo: { value: new THREE.Color(nucleo) }, hFuerza: { value: fuerza }, hGrietas: { value: grietas }, hHelada: { value: helada }, hAgua: { value: new THREE.Color(agua) } };
    m.userData.hielo = u;
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = 'varying vec3 vHielo;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vHielo = position;');
      sh.fragmentShader = 'uniform vec3 hNucleo; uniform float hFuerza; uniform float hGrietas; uniform float hHelada; uniform vec3 hAgua; varying vec3 vHielo;\n'
        + 'float hRuido(vec3 p){ return fract(sin(dot(floor(p), vec3(12.9898, 78.233, 37.719))) * 43758.5453); }\n'
        + 'float hNiebla(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); float n = 0.0;'
        + ' for (int k = 0; k < 8; k++) { vec3 o = vec3(float(k & 1), float((k >> 1) & 1), float((k >> 2) & 1));'
        + ' n += hRuido(i + o) * mix(1.0 - f.x, f.x, o.x) * mix(1.0 - f.y, f.y, o.y) * mix(1.0 - f.z, f.z, o.z); } return n; }\n'
        + sh.fragmentShader
          .replace('#include <color_fragment>', `#include <color_fragment>
            float hCanto = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 1.6);
            float hAire = smoothstep(0.55, 0.85, hNiebla(vHielo * 6.0 + 3.1)) * 0.6 + smoothstep(0.7, 0.95, hNiebla(vHielo * 13.0)) * 0.4;
            // grietas: planos finos y claros dentro (lo que hace que un cubito no sea un caramelo de menta)
            float hG1 = 1.0 - smoothstep(0.0, 0.035, abs(hNiebla(vHielo * 3.2 + vec3(1.7, 0.0, 4.2)) - 0.5));
            float hG2 = 1.0 - smoothstep(0.0, 0.025, abs(hNiebla(vHielo * 5.5 + vec3(7.3, 2.1, 0.4)) - 0.5));
            float hGrieta = max(hG1, hG2 * 0.7) * hGrietas;
            // la escarcha entra desde los cantos: con hHelada a medias, el borde ya es hielo y el centro aún agua
            float hFrente = clamp(hCanto * 0.7 + hNiebla(vHielo * 9.0) * 0.45, 0.0, 1.0);
            float hYa = smoothstep(1.0 - hHelada * 1.25, 1.12 - hHelada * 1.25, hFrente) * smoothstep(0.0, 0.15, hHelada);
            hYa = max(hYa, smoothstep(0.75, 1.0, hHelada));
            vec3 hHielo = mix(hNucleo, diffuseColor.rgb, clamp(hCanto * 1.6 + hAire * 0.5, 0.0, 1.0));
            hHielo = mix(hHielo, vec3(0.97, 0.99, 1.0), hGrieta * 0.75);
            diffuseColor.rgb = mix(hAgua, hHielo, hYa);`)
          .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
            totalEmissiveRadiance += vec3(0.93, 0.97, 1.0) * (pow(hCanto, 2.2) * 0.75 + hAire * 0.16 + hGrieta * 0.22) * hFuerza * hYa;
            totalEmissiveRadiance += hAgua * 0.1 * (1.0 - hYa);`);
    };
    m.customProgramCacheKey = () => 'hielo2';
    return m;
  },
  // líquido: agua, zumo, café, pintura. Opaco y mojado (barniz muy liso), algo de luz propia; dentro de un vaso de
  // vidrio se ve entero. Para mucha agua (un mar, un estanque), mejor un campo() de bolas del color.
  liquido: (color = C.cielo) => P({
    color, roughness: 0.06, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02, specularIntensity: 1,
    sheen: 0.4, sheenColor: claro(color, 0.7), sheenRoughness: 0.25, emissive: new THREE.Color(color).multiplyScalar(0.12),
  }),
  // pantalla encendida: la textura de interfaz con luz propia (interfaz.js)
  pantalla: (mapa) => new THREE.MeshStandardMaterial({ color: 0xffffff, map: mapa, emissive: 0xffffff, emissiveMap: mapa, emissiveIntensity: 0.62, roughness: 0.18, metalness: 0 }),
  // lo que se enciende (una bombilla, un punto que avisa)
  luz: (color = C.mantequilla, fuerza = 1.6) => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: color, emissiveIntensity: fuerza }),
  // la tinta en 3D: ojos, bocas, lo oscuro pequeño (brilla un poco: es caramelo de regaliz)
  tinta: (color = C.noche) => P({ color, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.03 }),
};

// Varios tonos de la misma familia para un campo de piezas (el campo clonador, un montón de monedas): el color del
// material lo pone cada pieza con setColorAt; esto da tonos de 0,93 a 1,05 del valor, como la referencia.
export function tono(color, r) {
  const c = new THREE.Color(color), hsl = {};
  c.getHSL(hsl);
  return c.setHSL(hsl.h, hsl.s, Math.min(0.97, hsl.l * (0.93 + 0.12 * r)));
}
