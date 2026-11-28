// Cortar un objeto como una tarta: se quita la parte que mira a la cámara y en su lugar se ve una cara plana con el
// color de su interior. Vale para cualquier cosa hecha de piezas cerradas (una máquina, un depósito, un muro, un
// mueble, un aparato): sus piezas de dentro se ven tal cual, y la carcasa cortada enseña su grosor.
//
//   cortar(objeto, { punto: [0, 0, 0.1], normal: [0, 0, 1], relleno: 0xe8dcc8 })
//     quita lo que queda por delante del plano (del lado de «normal») y pinta el corte con «relleno»
//   .set(k) en lo que devuelve: k de 0 a 1 lo va cortando (el plano entra desde fuera hasta su sitio)
//
// Cómo funciona: el plano recorta los materiales (clippingPlanes) y por el hueco se ven las caras de dentro de cada
// pieza; esas caras se pintan del color del relleno con la luz de una cara plana que mira hacia «normal». Por eso
// tiene que ser una pieza cerrada (una caja, un cilindro, una esfera); un plano suelto no tiene interior.
import * as THREE from 'three';

export function cortar(objeto, { punto = [0, 0, 0], normal = [0, 0, 1], relleno = 0xe8dcc8, rayado = false, desde = 3 } = {}) {
  const n = new THREE.Vector3(...normal).normalize(), p0 = new THREE.Vector3(...punto);
  // three conserva lo que cumple n·x + c >= 0: con -n se queda lo de detrás del plano
  const plano = new THREE.Plane(n.clone().negate(), n.dot(p0));
  const tapa = new THREE.MeshStandardMaterial({ color: relleno, roughness: 0.85, side: THREE.BackSide, clippingPlanes: [plano] });
  tapa.onBeforeCompile = (sh) => {
    sh.uniforms.uN = { value: n };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPc;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWPc = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uN; varying vec3 vWPc;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        normal = normalize((viewMatrix * vec4(uN, 0.)).xyz);`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        ${rayado ? 'float ra = step(0.5, fract((vWPc.x + vWPc.y + vWPc.z) * 14.)); diffuseColor.rgb *= mix(0.86, 1.0, ra);' : ''}
        diffuseColor.rgb *= 0.93 + 0.07 * fract(sin(dot(floor(vWPc.xy*300.), vec2(12.9898,78.233)))*43758.5453);`);
  };
  tapa.customProgramCacheKey = () => 'tapa' + rayado;
  const piezas = [];
  objeto.traverse((o) => { if (o.isMesh && !o.userData.esTapa) piezas.push(o); });
  for (const o of piezas) {
    const ms = Array.isArray(o.material) ? o.material : [o.material];
    const nuevos = ms.map((m) => { const c = m.clone(); c.clippingPlanes = [plano]; c.clipShadows = true; if (m.onBeforeCompile) { c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; } return c; });
    o.material = Array.isArray(o.material) ? nuevos : nuevos[0];
    if (o.isInstancedMesh) continue;
    const t = new THREE.Mesh(o.geometry, tapa); t.userData.esTapa = true; t.castShadow = false; t.receiveShadow = true;
    o.add(t);
  }
  const c0 = plano.constant;
  return {
    plano,
    // k: 0 = entero (el plano fuera, a «desde» metros), 1 = cortado del todo
    set(k = 1) { plano.constant = c0 + (1 - Math.max(0, Math.min(1, k))) * desde; },
  };
}
