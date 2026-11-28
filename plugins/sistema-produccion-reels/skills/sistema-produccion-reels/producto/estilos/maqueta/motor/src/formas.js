// Las formas base: con ellas se hace todo lo que no está en objetos.js. Cada forma sale APOYADA (su base en y = 0,
// centrada en x y z), con sombra, y blanca si no se dice otra cosa. Se colocan con .position y se juntan en un grupo.
// La unidad es el metro: una persona mide 1,75; una mesa, 0,75 de alto; un móvil, 0,15.
//
//   caja(ancho, alto, fondo, { r, mat })       una caja con los cantos redondeados (r: el radio del canto)
//   cilindro(radio, alto, { arriba, lados })   un cilindro (arriba: el radio de arriba, para un tronco de cono)
//   esfera(radio)                              una bola apoyada
//   capsula(radio, largo)                      una píldora de pie (brazos, piernas, postes)
//   cono(radio, alto)                          un cono de pie
//   placa(ancho, fondo, { grosor, r })         una lámina horizontal (un tablero, un plano, una alfombra)
//   extruir(perfil, fondo, { bisel })          una silueta 2D [[x, y], ...] con grosor: la forma de casi todo lo plano
//   torno(perfil, { lados })                   un perfil [[radio, y], ...] girado: vasos, botellas, lámparas, peones
//   tubo(puntos, radio)                        un tubo por puntos [x, y, z]: cables, asas, tuberías, raíles
//   peana({ ancho, fondo, alto })              la base de una maqueta: un tablero blanco con el canto de balsa
//   apoyar(obj, y)                             lo sube o baja para que su punto más bajo quede en y (0 por defecto)
//   grupo(...hijos)                            un THREE.Group con esos hijos
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat as M } from './materiales.js';

const elMat = (m) => (m && m.isMaterial ? m : M(m || 'blanco'));
export function malla(geo, m, { sombra = true, recibe = true } = {}) {
  const x = new THREE.Mesh(geo, elMat(m)); x.castShadow = sombra; x.receiveShadow = recibe; return x;
}
export function grupo(...hijos) { const g = new THREE.Group(); for (const h of hijos) if (h) g.add(h); return g; }

export function caja(ancho, alto, fondo, { r, mat, seg = 3 } = {}) {
  const rr = Math.min(r ?? Math.min(ancho, alto, fondo) * 0.08, Math.min(ancho, alto, fondo) / 2 - 1e-4);
  const geo = rr > 0.0005 ? new RoundedBoxGeometry(ancho, alto, fondo, seg, rr) : new THREE.BoxGeometry(ancho, alto, fondo);
  geo.translate(0, alto / 2, 0);
  return malla(geo, mat);
}
export function cilindro(radio, alto, { arriba, lados = 48, mat, abierto = false } = {}) {
  const geo = new THREE.CylinderGeometry(arriba ?? radio, radio, alto, lados, 1, abierto); geo.translate(0, alto / 2, 0);
  return malla(geo, mat);
}
export function esfera(radio, { mat, lados = 40 } = {}) {
  const geo = new THREE.SphereGeometry(radio, lados, Math.round(lados * 0.7)); geo.translate(0, radio, 0);
  return malla(geo, mat);
}
export function capsula(radio, largo, { mat } = {}) {
  const geo = new THREE.CapsuleGeometry(radio, Math.max(0.0001, largo - radio * 2), 8, 24); geo.translate(0, largo / 2, 0);
  return malla(geo, mat);
}
export function cono(radio, alto, { mat, lados = 40 } = {}) {
  const geo = new THREE.ConeGeometry(radio, alto, lados); geo.translate(0, alto / 2, 0);
  return malla(geo, mat);
}
export function placa(ancho, fondo, { grosor = 0.02, r, mat } = {}) {
  return caja(ancho, grosor, fondo, { r: r ?? Math.min(grosor * 0.45, 0.02), mat });
}

// una silueta 2D en el plano x-y (y hacia arriba), con grosor 'fondo' hacia z, centrada en z y apoyada en y = 0
//   perfil: [[x, y], ...] (en orden, sin repetir el primero); huecos: [[[x, y], ...], ...] (ventanas, agujeros)
export function extruir(perfil, fondo, { bisel = 0.012, huecos = [], mat, curvas = 6 } = {}) {
  const s = new THREE.Shape(perfil.map(([x, y]) => new THREE.Vector2(x, y)));
  for (const h of huecos) s.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))));
  const b = Math.min(bisel, fondo / 3);
  const geo = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.0001, fondo - b * 2), bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: curvas });
  geo.computeBoundingBox(); const bb = geo.boundingBox;
  geo.translate(0, -bb.min.y, -(bb.min.z + bb.max.z) / 2);
  return malla(geo, mat);
}
// un perfil [[radio, y], ...] de abajo arriba, girado alrededor del eje y
export function torno(perfil, { lados = 48, mat } = {}) {
  const geo = new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(Math.max(0, r), y)), lados);
  return malla(geo, mat);
}
export function tubo(puntos, radio = 0.02, { mat, lados = 12, tramos, cerrado = false } = {}) {
  const c = new THREE.CatmullRomCurve3(puntos.map((p) => new THREE.Vector3(...p)), cerrado, 'catmullrom', 0.2);
  const geo = new THREE.TubeGeometry(c, tramos ?? Math.max(16, puntos.length * 12), radio, lados, cerrado);
  const m = malla(geo, mat); m.curva = c; return m;
}

// la base de una maqueta: un tablero blanco de 'alto' de grosor con el canto de balsa. Lo que va encima, a y = alto.
export function peana({ ancho = 3, fondo = 3, alto = 0.12, mat = 'blanco', canto = 'balsa' } = {}) {
  const g = new THREE.Group();
  const base = caja(ancho, alto * 0.82, fondo, { r: 0.008, mat: canto }); g.add(base);
  const tapa = caja(ancho, alto * 0.18, fondo, { r: 0.006, mat }); tapa.position.y = alto * 0.82; g.add(tapa);
  g.userData.alto = alto;
  return g;
}

export function apoyar(obj, y = 0) {
  obj.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(obj);
  obj.position.y += y - bb.min.y;
  return obj;
}
// la caja que envuelve un objeto: { centro: [x, y, z], radio, tam: [x, y, z] } (para retrato() de camara.js)
export function medida(obj) {
  obj.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(obj), c = bb.getCenter(new THREE.Vector3()), s = bb.getSize(new THREE.Vector3());
  return { centro: [c.x, c.y, c.z], radio: s.length() / 2, tam: [s.x, s.y, s.z] };
}
// que todo lo de dentro dé y reciba sombra
export function sombras(obj, da = true, recibe = true) { obj.traverse((x) => { if (x.isMesh) { x.castShadow = da; x.receiveShadow = recibe; } }); return obj; }
