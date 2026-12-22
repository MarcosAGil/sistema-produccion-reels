// El constructor de objetos por capas: cualquier producto como una pila (o un racimo) de piezas con nombre, que se
// abre y se monta desde t. Cada pieza sabe dónde está cerrada (donde la pones) y adónde va abierta (abre).
//
//   const z = despiece();
//   z.pieza('suela', mallaSuela, { abre: -0.6 });             // abre un número: se mueve por el eje (arriba por defecto)
//   z.pieza('placa', mallaPlaca, { abre: [0, 0.4, 0], gira: [0, 0, 0.2] });   // o un vector, y gira al abrirse
//   scene.add(z.grupo);
//   z.abrir(u)                 // 0 cerrado, 1 abierto; las piezas salen escalonadas por su orden
//   z.abrir(u, { encaja: true })   // al cerrarse, cada pieza encaja con un pequeño rebote (montaje)
//   z.mover('placa', u)        // una sola pieza
//   z.resaltar(['placa'], k)   // las demás se vuelven fantasma (k de 0 a 1)
//   z.fantasma('placa', f)     // una sola pieza fantasma (f de 0 a 1)
//   z.punto('placa', [x, y, z]) // un punto de la pieza en el mundo (para el ancla de una etiqueta)
import * as THREE from 'three';
import { backOut, clamp, easeInOut, lerp } from './anim.js';

export function despiece({ eje = [0, 1, 0] } = {}) {
  const grupo = new THREE.Group(), piezas = [], porNombre = {};
  const E = new THREE.Vector3(...eje).normalize();

  function pieza(nombre, objeto, { abre = 0, gira = [0, 0, 0], orden = null, interior = undefined } = {}) {
    const g = new THREE.Group(); g.name = nombre;
    g.add(objeto);
    // materiales propios de la pieza (para poder volverla fantasma sin tocar a las demás)
    g.traverse((o) => { if (o.isMesh) { o.material = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone(); o.castShadow = true; o.receiveShadow = true; if (interior !== undefined) o.userData.interior = interior; } });
    const desp = typeof abre === 'number' ? E.clone().multiplyScalar(abre) : new THREE.Vector3(...abre);
    const p = { nombre, g, objeto, desp, gira: new THREE.Euler(...gira), base: new THREE.Vector3(), rotBase: new THREE.Euler(), orden: orden ?? piezas.length, u: 0, fantasma: 0 };
    piezas.push(p); porNombre[nombre] = p; grupo.add(g);
    return g;
  }

  // coloca una pieza (u de 0 a 1 ya decidido)
  function aplicar(p, u) {
    p.u = u;
    p.g.position.copy(p.base).addScaledVector(p.desp, u);
    p.g.rotation.set(p.rotBase.x + p.gira.x * u, p.rotBase.y + p.gira.y * u, p.rotBase.z + p.gira.z * u);
  }

  // abrir todo: u global de 0 a 1. escalon: cuánto se retrasa cada pieza respecto a la anterior (en fracción de u)
  // orden: 'orden' (el de pieza()), 'inverso', o una lista de nombres. encaja: al final del cierre, un pequeño rebote.
  function abrir(u, { escalon = 0.1, orden = 'orden', encaja = false, curva = easeInOut } = {}) {
    const lista = Array.isArray(orden) ? orden.map((n) => porNombre[n]) : [...piezas].sort((a, b) => (orden === 'inverso' ? b.orden - a.orden : a.orden - b.orden));
    const N = lista.length, tramo = Math.max(0.05, 1 - escalon * (N - 1));
    lista.forEach((p, k) => {
      const v = clamp((u - k * escalon) / tramo);
      aplicar(p, encaja ? 1 - backOut(1 - v, 1.2) : curva(v));
    });
  }
  // montar: lo mismo al revés (la última que salió entra la primera), con su encaje
  const montar = (u, o = {}) => abrir(1 - u, { encaja: false, ...o });

  const mover = (nombre, u, curva = easeInOut) => aplicar(porNombre[nombre], curva(clamp(u)));

  // una pieza fantasma (f de 0, normal, a 1, casi invisible): transparente y sin escribir profundidad
  function fantasma(nombre, f, { minimo = 0.12 } = {}) {
    const p = porNombre[nombre];
    if (Math.abs(f - p.fantasma) < 1e-4) return;
    p.fantasma = f;
    p.g.traverse((o) => {
      if (!o.isMesh) return;
      for (const m of [].concat(o.material)) {
        if (m.userData.op0 === undefined) m.userData.op0 = m.opacity, m.userData.tr0 = m.transparent, m.userData.dw0 = m.depthWrite;
        const tr = m.userData.tr0 || f > 0.001;
        if (tr !== m.transparent) { m.transparent = tr; m.needsUpdate = true; } // transparent cambia el programa (OPAQUE)
        m.opacity = m.userData.op0 * lerp(1, minimo, f); m.depthWrite = f > 0.5 ? false : m.userData.dw0;
      }
      o.castShadow = f < 0.5;
    });
  }
  // las demás, fantasma (k de 0 a 1), para ver las piezas que se nombran. nombres también puede ser { nombre: cuánto
  // se queda (0 a 1) }: { placa: 1, espuma1: 0.4 } deja la placa entera y la espuma a medio volver.
  function resaltar(nombres, k, o = {}) {
    const quedan = Array.isArray(nombres) || typeof nombres === 'string' ? Object.fromEntries([].concat(nombres).map((n) => [n, 1])) : nombres;
    for (const p of piezas) fantasma(p.nombre, k * (1 - (quedan[p.nombre] ?? 0)), o);
  }

  // un punto de una pieza (en su espacio, como se construyó) pasado al mundo, con la pieza donde está ahora
  const _v = new THREE.Vector3();
  function punto(nombre, p = [0, 0, 0]) {
    const q = porNombre[nombre]; grupo.updateMatrixWorld(true);
    return q.objeto.localToWorld(_v.set(...p)).clone();
  }
  // el centro de su caja (en el mundo)
  function centro(nombre) {
    const q = porNombre[nombre]; grupo.updateMatrixWorld(true);
    return new THREE.Box3().setFromObject(q.g).getCenter(new THREE.Vector3());
  }
  // ajusta lo que se abre cada pieza para que queden repartidas de abajo arriba con el mismo hueco (en unidades)
  function repartir(hueco, nombres = piezas.map((p) => p.nombre)) {
    nombres.forEach((n, i) => { porNombre[n].desp.copy(E).multiplyScalar(i * hueco); });
  }

  return { grupo, piezas, porNombre, pieza, abrir, montar, mover, resaltar, fantasma, punto, centro, repartir, eje: E };
}

// un racimo: las piezas salen hacia fuera desde el centro (un despiece radial: un motor, una flor, una granada).
// fuerza es cuánto se alejan; cada pieza se aleja en la dirección de su centro.
export function radial(z, fuerza = 1) {
  const c = new THREE.Box3().setFromObject(z.grupo).getCenter(new THREE.Vector3());
  for (const p of z.piezas) {
    const pc = new THREE.Box3().setFromObject(p.g).getCenter(new THREE.Vector3()).sub(c);
    if (pc.lengthSq() < 1e-6) pc.set(0, 1, 0);
    p.desp.copy(pc.normalize().multiplyScalar(fuerza));
  }
  return z;
}

// Ciclo de desmontaje, pausa y montaje. Las posiciones se reconstruyen en cada llamada.
export function cicloMontaje(z, t, tiempos, opciones={}) {
  const [a,b,c,d]=tiempos;
  if (![a,b,c,d,t].every(Number.isFinite) || !(a<b && b<=c && c<d)) throw Error('Tiempos de montaje incompatibles');
  const u=t<=a||t>=d?0:t<b?(t-a)/(b-a):t<=c?1:1-(t-c)/(d-c);
  z.abrir(u,{...opciones,encaja: t>c && u>0 && !!opciones.encaja});
  return u;
}
