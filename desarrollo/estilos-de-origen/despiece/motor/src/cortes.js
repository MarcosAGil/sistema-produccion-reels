// Cortes y comparaciones.
//
// corte(): parte un objeto con un plano que se mueve desde t, como una sierra invisible. Lo que queda cortado se ve
// macizo y de un color plano por dentro (rayado, como en un plano técnico), cada pieza con el suyo: así se ven las
// capas de una suela, el relleno de un bombón o el interior de una pila. Funciona con piezas cerradas (placas,
// tornos, lofts con tapa).
//   const c = corte(z.grupo, { quita: [1, 0, 0], colores: { espuma: 0xf2efe8, placa: 0x1a1c20 } });
//   c.pon(d)        quita todo lo que pasa de d en la dirección quita (d grande: entero)
//   c.lamina        una hoja de luz que marca por dónde corta (añádela a la escena si la quieres ver)
//
// fila() pone varios objetos uno al lado del otro, con el mismo suelo, para compararlos; pedestal() les da peana.
import * as THREE from 'three';

// las tapas que el desenfoque no debe ver (main.js las esconde mientras calcula la profundidad)
export const SIN_PROFUNDIDAD = new Set();

function rayar(m, rayado) {
  if (!rayado) return m;
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>
      float r = step(0.62, fract((gl_FragCoord.x + gl_FragCoord.y) / 16.0));
      gl_FragColor.rgb *= 0.86 + 0.14 * r;`);
  };
  m.customProgramCacheKey = () => 'rayado';
  return m;
}

// La tapa de cada malla se pinta en el plano del corte con el stencil (como el ejemplo webgl_clipping_stencil de
// three.js): sus caras de detrás suman, las de delante restan, y donde queda algo la malla está abierta; ahí se pinta
// un plano de su color. Así cada capa se ve maciza y con su color aunque haya otras dentro (una placa entre espumas).
let ORDEN = 1000;
export function corte(objeto, { quita = [1, 0, 0], colores = {}, color = 0xf08a5d, rayado = true, lamina = null } = {}) {
  const n = new THREE.Vector3(...quita).normalize();
  const plano = new THREE.Plane(n.clone().negate(), 1e4);
  const tapas = [];
  objeto.updateMatrixWorld(true);
  const caja = new THREE.Box3().setFromObject(objeto), tam = caja.getSize(new THREE.Vector3()).length() * 1.2;
  const mallas = [];
  objeto.traverse((o) => { if (o.isMesh && !o.userData.esTapa) mallas.push(o); });
  const raiz = objeto.parent || objeto;
  for (const o of mallas) {
    const mats = [].concat(o.material);
    for (const m of mats) { m.clippingPlanes = [plano]; m.clipShadows = true; m.needsUpdate = true; }
    // el color de dentro: el de su pieza (colores[nombre]), si no el de la malla (userData.interior), si no el general
    let c = o.userData.interior !== undefined ? o.userData.interior : color, p = o;
    while (p) { if (p.name && p.name in colores) { c = colores[p.name]; break; } p = p.parent; }   // colores manda
    if (c === null) continue;                  // colores: { vidrio: null }: se corta, pero no se rellena
    const k = ORDEN; ORDEN += 3;
    const cuenta = (side, op) => {
      const m = new THREE.MeshBasicMaterial({ side, clippingPlanes: [plano], depthWrite: false, depthTest: false, colorWrite: false,
        stencilWrite: true, stencilFunc: THREE.AlwaysStencilFunc, stencilFail: op, stencilZFail: op, stencilZPass: op });
      const s = new THREE.Mesh(o.geometry, m); s.userData.esTapa = true; s.renderOrder = k; s.castShadow = false; s.receiveShadow = false;
      o.add(s); SIN_PROFUNDIDAD.add(s);
    };
    cuenta(THREE.BackSide, THREE.IncrementWrapStencilOp);
    cuenta(THREE.FrontSide, THREE.DecrementWrapStencilOp);
    const tm = rayar(new THREE.MeshBasicMaterial({ color: c, stencilWrite: true, stencilRef: 0, stencilFunc: THREE.NotEqualStencilFunc,
      stencilFail: THREE.ReplaceStencilOp, stencilZFail: THREE.ReplaceStencilOp, stencilZPass: THREE.ReplaceStencilOp }), rayado);
    const t = new THREE.Mesh(new THREE.PlaneGeometry(tam, tam), tm);
    t.userData.esTapa = true; t.renderOrder = k + 1; t.castShadow = false; t.frustumCulled = false;
    t.onAfterRender = (r) => r.clearStencil();
    raiz.add(t); tapas.push(t); SIN_PROFUNDIDAD.add(t);
  }
  let hoja = null;
  if (lamina) {
    const [w, h] = lamina;
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 6; g.strokeRect(3, 3, 250, 250);
    const tx = new THREE.CanvasTexture(c);
    hoja = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, color: 0xffb08a, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    hoja.lookAt(n); hoja.renderOrder = 5;
  }
  const centro = caja.getCenter(new THREE.Vector3());
  const _q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
  return {
    plano, tapas, lamina: hoja,
    // d: quita todo lo que pasa de d en la dirección quita (d grande: entero). Las tapas miran hacia lo quitado.
    pon(d) {
      plano.constant = d;
      const P = centro.clone().addScaledVector(n, d - n.dot(centro));
      for (const t of tapas) { t.position.copy(P); t.quaternion.copy(_q); t.visible = d < 1e3; }
      if (hoja) { hoja.position.copy(P); hoja.visible = d < 1e3; }
    },
    // la medida del objeto en la dirección del corte (para saber de dónde a dónde mover d)
    limites() { const b = new THREE.Box3().setFromObject(objeto); const ps = [b.min, b.max].map((p) => n.dot(p)); return [Math.min(...ps), Math.max(...ps)]; },
  };
}

// Pone objetos en fila a lo largo de x, centrados, con un hueco entre ellos (en unidades). Devuelve sus centros.
export function fila(objetos, { hueco = 0.6, y = null } = {}) {
  const cajas = objetos.map((o) => { o.updateMatrixWorld(true); return new THREE.Box3().setFromObject(o); });
  const anchos = cajas.map((b) => b.max.x - b.min.x), total = anchos.reduce((a, b) => a + b, 0) + hueco * (objetos.length - 1);
  let x = -total / 2;
  return objetos.map((o, i) => {
    const c = cajas[i].getCenter(new THREE.Vector3());
    o.position.x += x + anchos[i] / 2 - c.x;
    if (y != null) o.position.y += y - cajas[i].min.y;
    x += anchos[i] + hueco;
    return new THREE.Vector3(o.position.x, c.y, c.z);
  });
}

// Una peana redonda (para que un producto pequeño se vea de pie, o para comparar dos en igualdad).
export function pedestal(radio = 1, alto = 0.25, color = 0x1d2024) {
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.5, specularIntensity: 0.25 });   // sin barniz: con barniz, la luz principal la quema de blanco
  const p = new THREE.Mesh(new THREE.CylinderGeometry(radio, radio * 1.02, alto, 96), m);
  p.position.y = alto / 2; p.castShadow = true; p.receiveShadow = true;
  const g = new THREE.Group(); g.add(p); g.alto = alto;
  return g;
}
