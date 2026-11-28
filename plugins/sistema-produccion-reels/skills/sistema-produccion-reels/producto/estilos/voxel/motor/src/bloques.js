// La obra: lo que se construye bloque a bloque. Es el corazón del look: cualquier cosa (una casa, una cifra, una
// persona gigante, una máquina, una flecha) es una lista de cubos de color liso, y cada cubo cae en su segundo con un
// rebote y un aplastamiento (la caída viene de claude-animation-skills, MIT: LICENCIA-claude-animation-skills.txt).
// Cada cubo lleva uno de los tres tonos de su material (materiales.js), elegido por su sitio: así una pared de un
// solo color se lee como hecha de piezas, sin ninguna textura.
//
//   const obra = new Obra(scene, { origen: [0, 3, 0] });
//   obra.pon('madera', x, y, z, { T: 1.2 })              un bloque que cae en el segundo 1,2 (sin T: ya está puesto)
// Coordenadas: x y z son el centro del bloque; y es su cara de abajo (un bloque en y = 0 va de 0 a 1).
//   obra.anade(coords, 'piedra', { T0, T1, orden })     muchos: coords = [[x, y, z], ...] (de formas.js, por ejemplo)
//   obra.capas([...capas], { t: 'tronco', m: 'madera' }, { T0, T1, orden })   un dibujo hecho con letras, capa a capa
//   obra.golpe(b, T)                                     el último bloque, el que cierra: cae de más alto y aplasta más
//   obra.listo()                                         después de añadir todo (crea las mallas, una por tipo)
//   obra.mueve(t)                                        en cada fotograma, desde update()
// Un bloque también puede irse: { fuera: T2 } (salta y encoge) para desmontar o transformar algo.
//   obra.pivota([rx, ry, rz], [px, py, pz])              gira la obra entera sobre un punto suyo (una esquina, una
//                                                        bisagra): algo que se tuerce, se vuelca o se abre como una tapa
import * as THREE from 'three';
import { materialTonos, tonoDe, esTransparente, CUBO } from './materiales.js';
import { azar, clamp } from './anim.js';

const CERO = new THREE.Matrix4().makeScale(0, 0, 0);
const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), v4 = new THREE.Vector3(), s4 = new THREE.Vector3(), e4 = new THREE.Euler();

// Cómo cae un bloque (la caída de la fuente): baja 2,4 bloques en D segundos creciendo de la mitad a su tamaño y
// girando un poco; al llegar, bota (0,2) y se aplasta (sq) con un muelle que se apaga en una décima.
export function matrizBloque(b, t, out = m4) {
  const u = t - (b.T - b.D);
  if (u < 0) return CERO;
  let yOff, sy, sxz, rot = 0, esc = 1;
  if (t < b.T) { const p = u / b.D; yOff = b.h0 * (1 - p * p); const sc = 0.5 + 0.5 * p; sy = sxz = sc; rot = (1 - p) * (1 - p) * b.spin; }
  else {
    const v = t - b.T;
    yOff = v < 0.16 ? (b.sq > 0.3 ? 0.06 : 0.2) * Math.sin(Math.PI * v / 0.16) : 0;
    const sq = b.sq * Math.exp(-v * 15) * Math.cos(v * 36);
    sy = 1 - sq; sxz = 1 + sq * 0.45;
  }
  if (b.fuera != null && t > b.fuera) {
    const w = (t - b.fuera) / 0.22; if (w >= 1) return CERO;
    esc = 1 - w * w; yOff += 0.35 * Math.sin(Math.PI * Math.min(1, w * 1.4));
  }
  const s = b.s * esc;
  q4.setFromEuler(e4.set(rot * 0.4, rot, 0));
  return out.compose(v4.set(b.x, b.y + yOff * b.s + 0.5 * sy * s, b.z), q4, s4.set(sxz * s, sy * s, sxz * s));
}

// Los órdenes de construcción (en qué orden caen los bloques de una lista entre T0 y T1)
//   'abajo'   capa a capa, de abajo arriba, y dentro de cada capa dando la vuelta (el de la fuente: el más bonito)
//   'lista'   en el orden en que vienen       'azar'  revueltos (con semilla)       'centro'  del centro hacia fuera
//   'x'       de izquierda a derecha            'y'    de abajo arriba sin girar   'desde'   del punto `desde` hacia fuera
//   'arriba'  de arriba abajo (algo que se cuelga o que se derrite al revés)
export function ordena(lista, orden = 'abajo', { semilla = 3, desde = [0, 0, 0], angulo = 2.55 } = {}) {
  const L = lista.slice();
  const cx = L.reduce((s, b) => s + b.x, 0) / (L.length || 1), cz = L.reduce((s, b) => s + b.z, 0) / (L.length || 1);
  const ang = (b) => (((Math.atan2(b.z - cz, b.x - cx) - angulo + (b.y - (L[0]?.y || 0)) * 1.2) % 6.2832) + 6.2832) % 6.2832;
  if (orden === 'abajo') L.sort((a, b) => a.y - b.y || ang(a) - ang(b));
  else if (orden === 'arriba') L.sort((a, b) => b.y - a.y || ang(a) - ang(b));
  else if (orden === 'y') L.sort((a, b) => a.y - b.y || a.x - b.x);
  else if (orden === 'x') L.sort((a, b) => a.x - b.x || a.y - b.y || a.z - b.z);
  else if (orden === 'centro') L.sort((a, b) => Math.hypot(a.x - cx, a.y - L[0].y, a.z - cz) - Math.hypot(b.x - cx, b.y - L[0].y, b.z - cz));
  else if (orden === 'desde') L.sort((a, b) => Math.hypot(a.x - desde[0], a.y - desde[1], a.z - desde[2]) - Math.hypot(b.x - desde[0], b.y - desde[1], b.z - desde[2]));
  else if (orden === 'azar') { const r = azar(semilla); const k = new Map(L.map((b) => [b, r()])); L.sort((a, b) => k.get(a) - k.get(b)); }
  return L;
}

export class Obra {
  // origen: dónde está el bloque (0, 0, 0) de la obra; escala: el tamaño de cada bloque (1 = un bloque del mundo)
  constructor(scene, { origen = [0, 0, 0], escala = 1, sombras = true, semilla = 7 } = {}) {
    this.grupo = new THREE.Group(); this.grupo.position.set(...origen); this.grupo.scale.setScalar(escala);
    this.origen = [...origen];
    scene.add(this.grupo);
    this.bloques = []; this.mallas = {}; this.sombras = sombras; this.rnd = azar(semilla);
  }
  pon(tipo, x, y, z, { T = -10, D = 0.2, h0 = 2.4, sq = 0.22, s = 1, fuera = null } = {}) {
    const b = { tipo, x, y, z, T, D, h0, sq, s, fuera, spin: (this.rnd() - 0.5) * 0.9 };
    this.bloques.push(b); return b;
  }
  // reparte los segundos de caída de una lista entre T0 y T1 (con un temblor de 0,01 s para que no caigan a la vez)
  programa(lista, T0, T1, orden = 'abajo', op = {}) {
    const L = ordena(lista, orden, op);
    L.forEach((b, i) => { b.T = T0 + (T1 - T0) * (L.length < 2 ? 0 : i / (L.length - 1)) + (this.rnd() - 0.5) * 0.01; });
    return L;
  }
  // muchos bloques del mismo tipo; sin T0 quedan puestos desde el principio
  anade(coords, tipo, { T0 = null, T1 = null, orden = 'abajo', fuera = null, ...op } = {}) {
    const lista = coords.map(([x, y, z]) => this.pon(tipo, x, y, z, { fuera, ...op }));
    if (T0 != null) this.programa(lista, T0, T1 ?? T0 + 0.5, orden, op);
    return lista;
  }
  // Un dibujo con letras, capa a capa (de abajo arriba). Cada capa es una lista de filas: la primera fila es la de
  // atrás (z más pequeño), cada letra una columna (x). '.' o ' ' = vacío. leyenda: { letra: tipo }.
  // centrar: true pone el centro del dibujo en x = 0, z = 0. Devuelve los bloques.
  capas(capas, leyenda, { T0 = null, T1 = null, orden = 'abajo', centrar = true, y0 = 0, ...op } = {}) {
    const anchoX = Math.max(...capas.flat().map((f) => f.length)), fondoZ = Math.max(...capas.map((c) => c.length));
    const dx = centrar ? -Math.floor(anchoX / 2) : 0, dz = centrar ? -Math.floor(fondoZ / 2) : 0, lista = [];
    capas.forEach((capa, y) => capa.forEach((fila, z) => [...fila].forEach((ch, x) => {
      const tipo = leyenda[ch]; if (!tipo) return;
      lista.push(this.pon(tipo, x + dx, y + y0, z + dz, op));
    })));
    if (T0 != null) this.programa(lista, T0, T1 ?? T0 + 0.5, orden, op);
    return lista;
  }
  // Un dibujo de frente en rejilla (un icono, un símbolo, una cifra): filas de arriba abajo, en el plano x-y,
  // con 'fondo' bloques de grueso. Para dibujar de frente lo que se ve de frente (un corazón, una moneda, un rayo).
  frente(filas, leyenda, { T0 = null, T1 = null, orden = 'y', fondo = 1, y0 = 0, centrar = true, ...op } = {}) {
    const ancho = Math.max(...filas.map((f) => f.length)), dx = centrar ? -Math.floor(ancho / 2) : 0, lista = [];
    filas.forEach((fila, j) => [...fila].forEach((ch, x) => {
      const tipo = leyenda[ch]; if (!tipo) return;
      for (let z = 0; z < fondo; z++) lista.push(this.pon(tipo, x + dx, y0 + filas.length - 1 - j, -z, op));
    }));
    if (T0 != null) this.programa(lista, T0, T1 ?? T0 + 0.5, orden, op);
    return lista;
  }
  // el bloque que cierra la obra: cae desde más alto (h0 5,5) y aplasta el doble; con su polvo y su sacudida (efectos.js)
  golpe(b, T) { Object.assign(b, { T, D: 0.23, h0: 5.5, sq: 0.4, spin: 0 }); return b; }
  // desmonta (los bloques saltan y encogen entre T0 y T1, en el orden dado)
  desmonta(lista, T0, T1, orden = 'arriba', op = {}) {
    const L = ordena(lista, orden, op);
    L.forEach((b, i) => { b.fuera = T0 + (T1 - T0) * (L.length < 2 ? 0 : i / (L.length - 1)); });
    return L;
  }
  // Gira la obra entera [rx, ry, rz] (radianes) sobre un punto de la obra (en sus bloques: [-2, 0, 0] es la cara de
  // abajo del bloque de x = -2; para una esquina, súmale o réstale 0,5 en x o z). Ese punto no se mueve: una
  // estantería que se tuerce sobre su pata, una tapa que se abre sobre su bisagra, un vaso que se vuelca.
  // Usa obra.origen como sitio de la obra (si la mueves, cambia obra.origen y llama a pivota en cada fotograma).
  pivota([rx = 0, ry = 0, rz = 0] = [], [px = 0, py = 0, pz = 0] = []) {
    const s = this.grupo.scale.x, p = new THREE.Vector3(px * s, py * s, pz * s);
    this.grupo.rotation.set(rx, ry, rz);
    const r = p.clone().applyEuler(this.grupo.rotation);
    this.grupo.position.set(this.origen[0] + p.x - r.x, this.origen[1] + p.y - r.y, this.origen[2] + p.z - r.z);
    return this;
  }
  listo() {
    const por = {};
    for (const b of this.bloques) (por[b.tipo] ||= []).push(b);
    for (const [tipo, lista] of Object.entries(por)) {
      lista.forEach((b, i) => { b.i = i; });
      const im = new THREE.InstancedMesh(CUBO, materialTonos(tipo), lista.length);
      lista.forEach((b) => im.setColorAt(b.i, tonoDe(tipo, b.x, b.y, b.z)));
      im.castShadow = this.sombras && !esTransparente(tipo); im.receiveShadow = true; im.frustumCulled = false;
      if (esTransparente(tipo)) im.renderOrder = 2;
      this.grupo.add(im); this.mallas[tipo] = { im, lista };
    }
    this.mueve(0);
    return this;
  }
  mueve(t) {
    for (const { im, lista } of Object.values(this.mallas)) {
      for (const b of lista) im.setMatrixAt(b.i, matrizBloque(b, t));
      im.instanceMatrix.needsUpdate = true;
    }
  }
  // lo que ocupa (en bloques de la obra, sin el origen): para encuadrar con camara.js
  caja() {
    const B = this.bloques; if (!B.length) return { min: [0, 0, 0], max: [0, 0, 0], centro: [0, 0, 0], alto: 0, ancho: 0 };
    const min = [0, 1, 2].map((k) => Math.min(...B.map((b) => [b.x, b.y, b.z][k])) - (k === 1 ? 0 : 0.5));
    const max = [0, 1, 2].map((k) => Math.max(...B.map((b) => [b.x, b.y, b.z][k])) + (k === 1 ? 1 : 0.5));
    const o = this.grupo.position, s = this.grupo.scale.x;
    const w = (p, k) => o.getComponent(k) + p * s;
    const mn = min.map(w), mx = max.map(w);
    return { min: mn, max: mx, centro: mn.map((x, k) => (x + mx[k]) / 2), alto: mx[1] - mn[1], ancho: mx[0] - mn[0] };
  }
  // el último segundo en que cae algo (para encadenar lo siguiente)
  get fin() { let m = 0; for (const b of this.bloques) m = Math.max(m, b.T); return m; }
  // cuántos bloques han caído ya en t (para contadores: «147 bloques»)
  caidos(t) { return this.bloques.reduce((n, b) => n + (t >= b.T ? 1 : 0), 0); }
}
export { clamp };
