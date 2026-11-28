// Caminos y recorridos: para un proceso (esto pasa a esto y luego a esto), algo que viaja de un sitio a otro, un ciclo
// que vuelve a empezar o una fuerza que va por un camino. En el estudio, un camino es un tubo de luz del color de
// acento que se dibuja por el suelo o por el aire con su punta de flecha, y lo que viaja lo sigue de cara.
//
//   const k = camino([[-3, 0.05, 0], [0, 0.05, 1.5], [3, 0.05, 0]]); scene.add(k.grupo); k.pon(u)
//   recorrer(paquete, k.curva, u)                       // lo pone en el punto u del camino, mirando hacia delante
//   const ps = estaciones(3, { hueco: 4 })              // sitios en fila para las etapas de un proceso (con peana)
import * as THREE from 'three';
import { clamp, easeOut } from './anim.js';
import { pedestal } from './cortes.js';

// una curva suave que pasa por puntos [[x, y, z], ...] (cerrado: un ciclo)
export const curva = (puntos, cerrado = false) => new THREE.CatmullRomCurve3(puntos.map((p) => new THREE.Vector3(...p)), cerrado, 'centripetal');

// el camino: un tubo que brilla, con su punta, que crece de 0 a 1 con pon(u). discontinuo: a trozos (lo que todavía
// no ha pasado, lo previsto). Con flecha: false, sin punta (un ciclo).
export function camino(puntos, { color = 0xf08a5d, grosor = 0.05, flecha = true, discontinuo = false, cerrado = false, brillo = 0.9 } = {}) {
  const c = Array.isArray(puntos) ? curva(puntos, cerrado) : puntos;
  const L = c.getLength(), seg = Math.max(64, Math.round(L * 24)), lados = 12;
  const geo = new THREE.TubeGeometry(c, seg, grosor, lados, cerrado);
  const m = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: brillo, roughness: 0.4 });
  const tubo = new THREE.Mesh(geo, m);
  const grupo = new THREE.Group(); grupo.add(tubo);
  const punta = new THREE.Mesh(new THREE.ConeGeometry(grosor * 2.8, grosor * 7, 24), m); grupo.add(punta);
  punta.visible = flecha;
  // a trozos: se esconden las caras de los tramos impares (la geometría va por tramos a lo largo del camino)
  if (discontinuo) {
    const idx = geo.index.array, nuevo = [], porTramo = lados * 6, largoTrozo = Math.max(2, Math.round(seg / (L * 3)));
    for (let i = 0; i < seg; i++) if (Math.floor(i / largoTrozo) % 2 === 0) for (let j = 0; j < porTramo; j++) nuevo.push(idx[i * porTramo + j]);
    geo.setIndex(nuevo);
  }
  const total = geo.index.count, up = new THREE.Vector3(0, 1, 0);
  const pon = (u, alfa = 1) => {
    const k = clamp(u);
    grupo.visible = k > 0.002 && alfa > 0.01;
    geo.setDrawRange(0, Math.floor((total * k) / 6) * 6);
    m.transparent = alfa < 1; m.opacity = alfa;
    if (flecha) { const p = c.getPointAt(Math.min(0.999, k)), d = c.getTangentAt(Math.min(0.999, k)); punta.position.copy(p).addScaledVector(d, grosor * 2.5); punta.quaternion.setFromUnitVectors(up, d); }
  };
  pon(1);
  grupo.traverse((o) => { if (o.isMesh) o.castShadow = false; });
  return { grupo, pon, curva: c, largo: L };
}

// pone un objeto en el punto u (0 a 1) de una curva, de cara hacia donde va (solo gira en y: no se inclina).
// alto: lo que se levanta del camino. Devuelve el punto.
const _d = new THREE.Vector3();
export function recorrer(objeto, c, u, { alto = 0, mirar = true, giro = 0 } = {}) {
  const k = clamp(u), p = c.getPointAt(k);
  objeto.position.set(p.x, p.y + alto, p.z);
  if (mirar) { c.getTangentAt(k, _d); objeto.rotation.y = Math.atan2(_d.x, _d.z) + giro; }
  return p;
}

// n sitios en fila (a lo largo de x) para las etapas de un proceso, cada uno con su peana: devuelve
// { grupo, sitios: [Vector3 encima de cada peana], peanas }. aparecer(u) las sube del suelo una detrás de otra.
export function estaciones(n = 3, { hueco = 4, radio = 1.2, alto = 0.25, color = 0x1d2024 } = {}) {
  const grupo = new THREE.Group(), peanas = [], sitios = [];
  for (let i = 0; i < n; i++) {
    const p = pedestal(radio, alto, color); p.position.x = (i - (n - 1) / 2) * hueco; grupo.add(p); peanas.push(p);
    sitios.push(new THREE.Vector3(p.position.x, alto, 0));
  }
  const aparecer = (u) => peanas.forEach((p, i) => { const k = easeOut(clamp(u * n - i)); p.scale.set(k || 0.0001, k || 0.0001, k || 0.0001); p.visible = k > 0.001; });
  return { grupo, sitios, peanas, aparecer };
}
