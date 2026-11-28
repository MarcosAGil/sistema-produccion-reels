// Las cifras hechas de cubos: rótulos y cifras enormes construidos sobre la rejilla de 5 × 7 de letra.js, cada casilla
// un cubo liso con la arista redondeada. Sirve para cifras y signos cortos (37 %, 365, +9); las palabras van en una
// etiqueta (figuras.js), que se lee mejor. Un rótulo se construye como cualquier obra (cae letra a letra); un marcador cambia de cifra en cada segundo
// (un contador que corre, un precio que baja) sin rehacer nada.
//
//   rotulo(obra, '37 %', { tipo: 'oro', T0, T1, orden: 'x' })   en la obra, de pie, mirando a la cámara (+z)
//   const m = new Marcador(scene, { largo: 6, tipo: 'blanco', origen, escala });   m.pon('1.250 €', t, tCambio)
//   m.grupo (moverlo, esconderlo: m.grupo.visible = false), m.im (la malla), m.ancho (lo que mide lo último puesto)
// Un marcador puede llamarse con textos de cualquier largo en cualquier orden (1 → 365 → 7): siempre cabe hasta
// 'largo' caracteres.
import * as THREE from 'three';
import { pixeles } from './letra.js';
import { material, CUBO } from './materiales.js';
import { clamp, rebote } from './anim.js';

// Un rótulo de bloques. tipo: un tipo de bloque, una lista (un color por letra, en bucle) o una función (i, letra) -> tipo.
// x0, y0, z: dónde va la esquina de abajo a la izquierda (centrar: true lo centra en x = x0). fondo: bloques de grueso.
// borde: un tipo para una segunda capa detrás, un bloque más abajo y a la derecha (un canto de otro color, en 3D).
export function rotulo(obra, texto, { tipo = 'blanco', x0 = 0, y0 = 0, z = 0, fondo = 1, centrar = true, borde = null, T0 = null, T1 = null, orden = 'x', ...op } = {}) {
  const { px, ancho } = pixeles(texto), letras = [...String(texto)];
  const tipoDe = (i) => typeof tipo === 'function' ? tipo(i, letras[i]) : Array.isArray(tipo) ? tipo[i % tipo.length] : tipo;
  const dx = centrar ? x0 - Math.floor(ancho / 2) : x0, lista = [];
  for (const [x, y, i] of px) for (let k = 0; k < fondo; k++) lista.push(obra.pon(tipoDe(i), dx + x, y0 + 6 - y, z - k, op));
  if (borde) for (const [x, y] of px) lista.push(obra.pon(borde, dx + x + 1, y0 + 5 - y, z - fondo, op));
  if (T0 != null) obra.programa(lista, T0, T1 ?? T0 + 0.6, orden, op);
  return { lista, ancho, alto: 7 };
}

// Un marcador: casillas de 5 × 7 bloques por carácter, que se encienden según el texto de cada segundo. Los bloques que
// se encienden al cambiar saltan con un rebote (en 0,14 s), los que se apagan desaparecen.
// largo: caracteres como mucho; tipo: el bloque; origen: el centro de abajo; escala: tamaño del bloque.
export class Marcador {
  constructor(scene, { largo = 6, tipo = 'blanco', origen = [0, 0, 0], escala = 1, fondo = 1 } = {}) {
    this.largo = largo; this.fondo = fondo; this.escala = escala;
    const n = largo * 6 * 9 * fondo;
    this.im = new THREE.InstancedMesh(CUBO, material(tipo), n);
    this.cap = n;                                  // la capacidad (im.count cambia con cada texto; esto no)
    this.im.castShadow = true; this.im.receiveShadow = true; this.im.frustumCulled = false;
    this.grupo = new THREE.Group(); this.grupo.position.set(...origen); this.grupo.scale.setScalar(escala);
    this.grupo.add(this.im); scene.add(this.grupo);
    this.m = new THREE.Matrix4(); this.v = new THREE.Vector3(); this.q = new THREE.Quaternion(); this.s = new THREE.Vector3();
  }
  // texto: lo que pone ahora; antes: lo que ponía (para saber qué píxeles son nuevos); tCambio: cuándo cambió
  pon(texto, t = 0, tCambio = -10, antes = '') {
    const { px, ancho } = pixeles(texto), viejos = new Set(pixeles(antes).px.map(([x, y]) => x + ',' + y));
    const u = clamp((t - tCambio) / 0.14), dx = -ancho / 2 + 0.5;
    let i = 0;
    for (const [x, y] of px) for (let k = 0; k < this.fondo; k++) {
      if (i >= this.cap) break;
      const nuevo = !viejos.has(x + ',' + y), e = nuevo ? Math.max(0.001, rebote(u, 2.6)) : 1;
      this.im.setMatrixAt(i++, this.m.compose(this.v.set(dx + x, 6.5 - y + (nuevo ? (1 - u) * 0.6 : 0), -k), this.q, this.s.set(e, e, e)));
    }
    this.im.count = Math.max(1, i);
    if (!i) this.im.setMatrixAt(0, this.m.makeScale(0, 0, 0));
    this.im.instanceMatrix.needsUpdate = true;
    this.ancho = ancho * this.escala;
    return this;
  }
}
