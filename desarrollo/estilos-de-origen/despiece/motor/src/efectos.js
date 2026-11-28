// Lo que se mueve alrededor de las piezas para contar lo invisible: una flecha que enseña hacia dónde va la fuerza o
// la energía, un brillo, una onda en el suelo cuando algo encaja o choca, y polvo. Todo desde t.
import * as THREE from 'three';
import { clamp, easeOut, range, rng } from './anim.js';

let GLOW = null;
function glowTex() {
  if (GLOW) return GLOW;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  GLOW = new THREE.CanvasTexture(c); return GLOW;
}

// un brillo (luz que se suma): b.pon(posición, tamaño, fuerza)
export function brillo(color = 0xffb08a) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
  s.renderOrder = 6;
  s.pon = (p, tam, k) => { s.position.set(...(p.isVector3 ? p.toArray() : p)); s.scale.setScalar(tam); s.material.opacity = clamp(k); s.visible = k > 0.002; };
  return s;
}

// una flecha 3D que crece de desde a hasta (u de 0 a 1), con su punta; brilla un poco (para la energía, la fuerza)
export function flecha(color = 0xf08a5d, grosor = 0.035) {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.9, roughness: 0.4, transparent: true });
  const cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(grosor, grosor, 1, 16), m);
  const punta = new THREE.Mesh(new THREE.ConeGeometry(grosor * 2.6, grosor * 6, 20), m);
  g.add(cuerpo, punta);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  g.pon = (desde, hasta, u = 1, alfa = 1) => {
    a.set(...(desde.isVector3 ? desde.toArray() : desde)); b.set(...(hasta.isVector3 ? hasta.toArray() : hasta));
    const k = easeOut(clamp(u)); g.visible = k > 0.01 && alfa > 0.01;
    d.subVectors(b, a); const L = d.length() * k, ph = grosor * 6; d.normalize();
    const lc = Math.max(0.001, L - ph);
    cuerpo.scale.set(1, lc, 1); cuerpo.position.copy(a).addScaledVector(d, lc / 2); cuerpo.quaternion.setFromUnitVectors(up, d);
    punta.position.copy(a).addScaledVector(d, lc + ph / 2); punta.quaternion.setFromUnitVectors(up, d);
    m.opacity = alfa;
  };
  return g;
}

// una onda que se abre en el suelo (algo encaja, cae o pisa): o.pon(centro, u) con u de 0 a 1
export function onda(color = 0xffffff, radio = 1.2) {
  const m = new THREE.MeshBasicMaterial({ color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const r = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 96), m);
  r.rotation.x = -Math.PI / 2; r.renderOrder = 4;
  r.pon = (c, u) => { r.visible = u > 0 && u < 1; r.position.set(c[0], c[1] + 0.004, c[2]); r.scale.setScalar(radio * (0.2 + 0.8 * easeOut(u))); m.opacity = 0.5 * (1 - u); };
  return r;
}

// polvo o chispas: n puntos que salen de un sitio a la vez y caen (p.pon(centro, segundos desde que salen))
export function polvo(n = 60, { color = 0xd8d2c8, tam = 0.025, vel = 1, gravedad = 2, vida = 1.2, semilla = 3 } = {}) {
  const a = rng(semilla), dirs = [];
  for (let i = 0; i < n; i++) { const th = a() * Math.PI * 2, el = 0.2 + a() * 0.9; dirs.push([Math.cos(th) * Math.cos(el), Math.sin(el), Math.sin(th) * Math.cos(el), 0.4 + a() * 0.8]); }
  const geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 3);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({ color, size: tam, transparent: true, depthWrite: false, map: glowTex(), blending: THREE.AdditiveBlending });
  const p = new THREE.Points(geo, m); p.frustumCulled = false;
  p.pon = (c, s) => {
    p.visible = s > 0 && s < vida;
    dirs.forEach(([x, y, z, v], i) => { const k = v * vel; pos[i * 3] = c[0] + x * k * s; pos[i * 3 + 1] = Math.max(0.005, c[1] + y * k * s - 0.5 * gravedad * s * s); pos[i * 3 + 2] = c[2] + z * k * s; });
    geo.attributes.position.needsUpdate = true; m.opacity = 1 - range(s, vida * 0.4, vida);
  };
  return p;
}
