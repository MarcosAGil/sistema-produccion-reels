// Las formas base: con ellas se construye cualquier cosa nueva (una lavadora es una cajaR con un cil de puerta; un
// semáforo, un cil y tres esferas). Medidas en metros, a su tamaño real. Todo hace y recibe sombra.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { uvMundo } from './materiales.js';
import { azar } from './anim.js';

export const sombras = (o) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
export const en = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); return o; };
export const grupo = (...hijos) => { const g = new THREE.Group(); hijos.forEach((h) => h && g.add(h)); return g; };

// caja de esquinas vivas, con la textura a su tamaño (escala: metros por repetición)
export const caja = (w, h, d, mat, escala = 1) => sombras(new THREE.Mesh(uvMundo(new THREE.BoxGeometry(w, h, d), escala), mat));
// caja de esquinas redondeadas (r: radio en metros): muebles, aparatos, carcasas
export const cajaR = (w, h, d, r, mat, escala = 1) => sombras(new THREE.Mesh(uvMundo(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2, h / 2, d / 2) * 0.999), escala), mat));
// cilindro (de pie, centrado); rArriba y rAbajo distintos para un cono truncado
export const cil = (rArriba, rAbajo, h, mat, seg = 32) => sombras(new THREE.Mesh(new THREE.CylinderGeometry(rArriba, rAbajo, h, seg), mat));
export const esfera = (r, mat, seg = 32) => sombras(new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.6)), mat));
export const toro = (r, grueso, mat) => sombras(new THREE.Mesh(new THREE.TorusGeometry(r, grueso, 16, 48), mat));
// un tubo que pasa por unos puntos ([[x, y, z], ...]): cables, tuberías, mangueras, asas
export function tubo(puntos, radio, mat, { cerrado = false, lados = 12 } = {}) {
  const c = new THREE.CatmullRomCurve3(puntos.map((p) => new THREE.Vector3(...p)), cerrado, 'centripetal');
  const m = sombras(new THREE.Mesh(new THREE.TubeGeometry(c, Math.max(24, puntos.length * 16), radio, lados, cerrado), mat));
  m.userData.curva = c;
  return m;
}
// una forma plana (lista de [x, y]) con grosor: siluetas, letreros, piezas recortadas
export function perfil(puntos, grueso, mat, bisel = 0.004) {
  const s = new THREE.Shape(puntos.map(([x, y]) => new THREE.Vector2(x, y)));
  return sombras(new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: grueso, bevelEnabled: bisel > 0, bevelThickness: bisel, bevelSize: bisel, bevelSegments: 2 }), mat));
}
// pone un objeto apoyado en y (su punto más bajo toca y)
export function apoyar(o, y = 0) {
  o.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(o);
  o.position.y += y - b.min.y;
  return o;
}
// las medidas de un objeto: { ancho, alto, fondo, centro }
export function medidas(o) {
  o.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(o), s = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3());
  return { ancho: s.x, alto: s.y, fondo: s.z, centro: [c.x, c.y, c.z], min: b.min.toArray(), max: b.max.toArray() };
}

// piedra irregular: un icosaedro con bultos (terrones, cantos, rocas; con escala y un material de tierra o roca)
export function geoPiedra(seed = 1, detalle = 1, bulto = 0.28) {
  const g = new THREE.IcosahedronGeometry(1, detalle), p = g.attributes.position, r = azar(seed);
  const k = Array.from({ length: 5 }, () => [r() * 6.3, r() * 6.3, r() * 6.3, 1 + r() * 2]);
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    let s = 1;
    for (const [a, b, c, f] of k) s += Math.sin(v.x * f * 2 + a) * Math.sin(v.y * f * 2 + b) * Math.sin(v.z * f * 2 + c) * bulto / k.length * 2;
    v.multiplyScalar(s); v.y *= 0.75;
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

// ---------- utilidades de geometría (para superficies hechas a mano) ----------
// una rejilla nu × nv; fn(u, v) -> [x, y, z]; 'hacia': la normal que tiene que tener (orienta los triángulos)
export function rejilla(nu, nv, fn, hacia, extra = null) {
  const pos = [], idx = [], uv = [], ex = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = fn(i / nu, j / nv); pos.push(p[0], p[1], p[2]); uv.push(i / nu, j / nv); if (extra) ex.push(extra(p)); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
    idx.push(a, b, d, a, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  if (extra) g.setAttribute('aSup', new THREE.Float32BufferAttribute(ex, 1));
  g.setIndex(idx);
  orientar(g, hacia);
  g.computeVertexNormals();
  return g;
}
export function orientar(g, hacia) {
  const p = g.attributes.position, ix = g.index.array;
  const v = (k) => new THREE.Vector3(p.getX(ix[k]), p.getY(ix[k]), p.getZ(ix[k]));
  const n = v(1).sub(v(0)).cross(v(2).sub(v(0)));
  if (n.dot(new THREE.Vector3(...hacia)) < 0) for (let k = 0; k < ix.length; k += 3) { const t = ix[k + 1]; ix[k + 1] = ix[k + 2]; ix[k + 2] = t; }
}
export const sinIndice = (g) => (g.index ? g.toNonIndexed() : g);
