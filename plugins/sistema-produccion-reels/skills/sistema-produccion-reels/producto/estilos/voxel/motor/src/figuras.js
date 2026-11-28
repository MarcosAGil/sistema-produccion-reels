// Las figuras del look: lo que no es un montón de bloques sueltos pero está hecho igual (cajas de color liso con la
// arista redondeada). Figuritas de maqueta, una casa que se construye sola, pantallas con interfaz limpia, carteles y
// rótulos en pastilla. Cada una es un modelo de CÓMO se dibuja algo de su clase; nada es de un tema.
//
//   persona({ ropa, pantalon, piel, pelo, ... })      -> { raiz, pose(), anda(t), saluda(t), senala(lado), celebra(t),
//                                                         trabaja(t), encoge(t, T), lleva(), cara(), mano(lado), delante(obj) }
//   martillo(), llave()                                -> herramientas para la mano: p.mano('derecha').add(martillo())
//   boton3d({ color, ancho, fondo })                   -> { raiz, pulsa(t, T) } un botón o una tecla que se hunde
//   teclado({ cols, filas, color, especiales })        -> { raiz, pulsa(t, [[T, fila, col], ...]) } teclas que se hunden
//   casa(obra, { ancho, fondo, alto, T0, T1, ... })    -> una casa de maqueta, por piezas (paredes, tejado, chimenea)
//   pantalla({ ancho, alto, pie })                     -> { raiz, dibuja((g, w, h, ui) => ...) } un monitor o un móvil
//                                                         ui: fondo, rect, redondo, texto, parrafo, barra, boton, cursor
//   cartel(texto, { ancho, alto })                     -> una tarjeta de pie con su poste
//   etiqueta(texto, { fondo, alto })                   -> un rótulo en pastilla que siempre mira a la cámara
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { aTextura } from './texturas.js';
import { COLORES, material } from './materiales.js';
import { anillo } from './formas.js';
import { clamp, azar } from './anim.js';

const col = (c) => COLORES[c] || c;
// la letra del look (rótulos, carteles, pantallas): Inter Tight; la de código, JetBrains Mono
export const LETRA = '"Inter Tight", "Figtree", sans-serif';
export const LETRA_MONO = '"JetBrains Mono", monospace';
// una caja de color liso con la arista redondeada (el radio, una quinta parte del lado más corto)
const geos = new Map();
export function cajaR(w, h, d, radio = 0.2) {
  const k = [w, h, d, radio].map((x) => x.toFixed(3)).join();
  if (!geos.has(k)) geos.set(k, new RoundedBoxGeometry(w, h, d, 3, Math.min(w, h, d) * radio));
  return geos.get(k);
}
const liso = (c) => new THREE.MeshStandardMaterial({ color: col(c), roughness: 0.8, metalness: 0 });
// claro u oscuro: la tinta que se lee sobre un color
export function tintaSobre(fondo) {
  const h = col(fondo); if (!/^#[0-9a-f]{6}/i.test(h)) return '#22303a';
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  return 0.299 * r + 0.587 * g + 0.114 * b > 0.6 ? '#22303a' : '#faf5ea';
}

// ---------------------------------------------------------------- figurita de maqueta
// Proporciones propias del look: 2 bloques de alto, cabeza pequeña (0,4), cuerpo de 2 × 3 × 1 (0,5 × 0,74 × 0,26),
// piernas largas y brazos finos. La cara es mínima: dos puntos por ojos y, según el gesto, una boca de una raya.
//   ropa (o camiseta): el color de arriba; pantalon, piel, pelo, zapatos: colores
//   peinado: 'corto' | 'largo' | 'calvo' | 'gorra' (con 'gorra': su color)   gafas: true
//   cara: 'normal' | 'contenta' | 'sorpresa' | 'seria'
export function persona({ ropa = null, camiseta = 'coral', pantalon = 'petroleo', piel = '#e9b993', pelo = '#4a3226', zapatos = 'tinta', ojos = 'tinta',
  peinado = 'corto', gafas = false, cara = 'normal', gorra = 'mostaza', alto = 2 } = {}) {
  const M = { ropa: liso(ropa ?? camiseta), pan: liso(pantalon), piel: liso(piel), pelo: liso(pelo), zap: liso(zapatos), ojo: liso(ojos), gor: liso(gorra) };
  const raiz = new THREE.Group(), cuerpo = new THREE.Group(); raiz.add(cuerpo);
  const pon = (padre, w, h, d, m, x, y, z, r = 0.2) => { const o = new THREE.Mesh(cajaR(w, h, d, r), m); o.position.set(x, y, z); padre.add(o); return o; };
  // cuerpo: tronco de 0,5 × 0,74 × 0,26 entre y 0,72 y 1,46
  pon(cuerpo, 0.5, 0.74, 0.26, M.ropa, 0, 1.09, 0);
  // cabeza: cubo de 0,4 sobre un cuello corto
  const cuello = new THREE.Group(); cuello.position.y = 1.47; cuerpo.add(cuello);
  pon(cuello, 0.12, 0.08, 0.12, M.piel, 0, 0.03, 0);
  const cab = new THREE.Group(); cab.position.y = 0.27; cuello.add(cab);
  pon(cab, 0.4, 0.42, 0.38, M.piel, 0, 0, 0, 0.36);
  if (peinado === 'corto') { pon(cab, 0.42, 0.14, 0.41, M.pelo, 0, 0.18, -0.02, 0.4); pon(cab, 0.42, 0.24, 0.14, M.pelo, 0, 0.06, -0.15, 0.4); }
  else if (peinado === 'largo') { pon(cab, 0.43, 0.14, 0.42, M.pelo, 0, 0.18, -0.02, 0.4); pon(cab, 0.45, 0.5, 0.14, M.pelo, 0, -0.07, -0.16, 0.4); pon(cab, 0.07, 0.36, 0.3, M.pelo, -0.21, -0.02, -0.04); pon(cab, 0.07, 0.36, 0.3, M.pelo, 0.21, -0.02, -0.04); }
  else if (peinado === 'gorra') { pon(cab, 0.44, 0.15, 0.44, M.gor, 0, 0.17, 0); pon(cab, 0.4, 0.04, 0.2, M.gor, 0, 0.12, 0.27); }
  // la cara: dos puntos, y la boca según el gesto
  const caraG = new THREE.Group(); caraG.position.z = 0.19; cab.add(caraG);
  for (const sx of [-1, 1]) pon(caraG, 0.055, 0.075, 0.03, M.ojo, sx * 0.085, 0.02, 0.005);
  if (gafas) { for (const sx of [-1, 1]) pon(caraG, 0.13, 0.11, 0.02, M.ojo, sx * 0.085, 0.02, 0.025).scale.set(1, 1, 0.5); pon(caraG, 0.06, 0.02, 0.02, M.ojo, 0, 0.04, 0.025); }
  const bocas = {
    normal: null,
    contenta: pon(caraG, 0.12, 0.03, 0.02, M.ojo, 0, -0.1, 0.005),
    sorpresa: pon(caraG, 0.06, 0.07, 0.02, M.ojo, 0, -0.11, 0.005),
    seria: pon(caraG, 0.09, 0.018, 0.02, M.ojo, 0, -0.1, 0.005),
  };
  // brazos (hombro en y 1,4) y piernas (cadera en y 0,72)
  const miembro = (x, y, w, h, d, arriba, abajo, largoAbajo) => {
    const g = new THREE.Group(); g.position.set(x, y, 0); cuerpo.add(g);
    pon(g, w, h - largoAbajo, d, arriba, 0, -(h - largoAbajo) / 2, 0);
    pon(g, w * 0.96, largoAbajo, d * 1.04, abajo, 0, -h + largoAbajo / 2, abajo === M.zap ? 0.03 : 0);
    return g;
  };
  const bI = miembro(-0.335, 1.4, 0.15, 0.64, 0.17, M.ropa, M.piel, 0.13), bD = miembro(0.335, 1.4, 0.15, 0.64, 0.17, M.ropa, M.piel, 0.13);
  const pI = miembro(-0.125, 0.72, 0.21, 0.72, 0.23, M.pan, M.zap, 0.12), pD = miembro(0.125, 0.72, 0.21, 0.72, 0.23, M.pan, M.zap, 0.12);
  raiz.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  raiz.scale.setScalar(alto / 2);
  const P0 = { brazoI: [0, 0, 0.07], brazoD: [0, 0, -0.07], piernaI: 0, piernaD: 0, cabeza: [0, 0, 0], giro: 0, salto: 0, inclina: 0 };
  // las manos: un punto al final de cada brazo donde se cuelga lo que se sujeta
  const manoD = new THREE.Group(), manoI = new THREE.Group(); manoD.position.y = manoI.position.y = -0.6;
  bD.add(manoD); bI.add(manoI);
  // lo que se lleva en brazos: delante del pecho, a la altura de las manos
  const enBrazos = new THREE.Group(); enBrazos.position.set(0, 1.0, 0.5); cuerpo.add(enBrazos);
  let gesto = null;
  const yo = {
    raiz, alto,
    // pose: brazos [x (adelante/atrás), y, z (abrir)], piernas: x, cabeza: [asiente, gira], giro del cuerpo, salto (bloques)
    pose(p = {}) {
      const q = { ...P0, ...p };
      bI.rotation.set(...q.brazoI); bD.rotation.set(...q.brazoD);
      pI.rotation.x = q.piernaI; pD.rotation.x = q.piernaD;
      cuello.rotation.set(q.cabeza[0], q.cabeza[1], q.cabeza[2] || 0);
      cuerpo.rotation.set(q.inclina, q.giro, 0); cuerpo.position.y = q.salto * 2 / alto;
      return yo;
    },
    // andando: balanceo corto de brazos y piernas, con un botecito del cuerpo
    anda(t, { ritmo = 2.2, amplitud = 0.6, ...extra } = {}) {
      const s = Math.sin(t * ritmo * Math.PI) * amplitud;
      return yo.pose({ brazoI: [s * 0.8, 0, 0.07], brazoD: [-s * 0.8, 0, -0.07], piernaI: -s, piernaD: s, salto: 0.03 * Math.abs(Math.cos(t * ritmo * Math.PI)), ...extra });
    },
    saluda(t, extra = {}) { const s = Math.sin(t * 9) * 0.28; return yo.pose({ brazoD: [0, 0, -2.25 + s], cabeza: [0, 0, 0.12], ...extra }); },
    senala(ladoS = 'derecha', extra = {}) {
      return ladoS === 'derecha' ? yo.pose({ brazoD: [-1.45, 0, -0.35], cabeza: [0, -0.3], ...extra }) : yo.pose({ brazoI: [-1.45, 0, 0.35], cabeza: [0, 0.3], ...extra });
    },
    celebra(t = 0, extra = {}) { const s = Math.abs(Math.sin(t * 7)); return yo.pose({ brazoI: [0, 0, 2.35], brazoD: [0, 0, -2.35], salto: 0.22 * s, ...extra }); },
    // trabajando con una herramienta: el brazo derecho sube despacio y baja de golpe; golpeEn(t) es true en el golpe
    trabaja(t, { ritmo = 2.6, extra = {} } = {}) {
      const u = (t * ritmo) % 1, alza = u < 0.72 ? smoothU(u / 0.72) : 1 - ((u - 0.72) / 0.28) ** 2;
      return yo.pose({ brazoD: [-0.55 - 1.9 * alza, 0, -0.12], brazoI: [-0.7, 0, 0.18], cabeza: [0.3, 0, 0], inclina: 0.12, ...extra });
    },
    golpeEn(t, { ritmo = 2.6 } = {}) { const u = (t * ritmo) % 1; return u > 0.97 || u < 0.03; },
    encoge(t = 0, T = null, extra = {}) {
      const k = T == null ? 1 : Math.sin(Math.PI * clamp((t - T) / 0.6)) ** 0.6;
      return yo.pose({ brazoI: [-0.55 * k, 0, 0.75 * k + 0.07], brazoD: [-0.55 * k, 0, -0.75 * k - 0.07], cabeza: [0.05, 0, 0.22 * k], salto: 0.06 * k, ...extra });
    },
    lleva(extra = {}) { return yo.pose({ brazoI: [-1.3, 0, 0.12], brazoD: [-1.3, 0, -0.12], ...extra }); },
    llevaAndando(t, { ritmo = 2.2, amplitud = 0.6, ...extra } = {}) {
      const s = Math.sin(t * ritmo * Math.PI) * amplitud;
      return yo.pose({ brazoI: [-1.3, 0, 0.12], brazoD: [-1.3, 0, -0.12], piernaI: -s, piernaD: s, ...extra });
    },
    mano(lado = 'derecha') { return lado === 'derecha' ? manoD : manoI; },
    delante(obj) { enBrazos.add(obj); return yo; },
    // cambia el gesto de la cara
    cara(g) { if (g === gesto) return yo; gesto = g; for (const [k, m] of Object.entries(bocas)) if (m) m.visible = k === g; return yo; },
  };
  yo.cara(cara);
  return yo.pose();
}

const smoothU = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };

// ---------------------------------------------------------------- herramientas (para la mano de una persona)
// Hechas como la persona: cajas de color liso con la arista redondeada (medidas en dieciseisavos de bloque). Salen del puño hacia delante
// (el mango por +z), así que con el brazo levantado apuntan arriba. Escala de una persona de 2 bloques.
//   p.mano('derecha').add(martillo())
export function pieza(w, h, d, mat, x, y, z) { const m = new THREE.Mesh(cajaR(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; }
export function martillo({ cabeza = 'metal', mango = 'madera' } = {}) {
  const g = new THREE.Group(), P = 1 / 16;
  g.add(pieza(1.5 * P, 1.5 * P, 11 * P, material(mango), 0, 0, 4 * P));
  g.add(pieza(2.5 * P, 6 * P, 2.5 * P, material(cabeza), 0, 1 * P, 9.5 * P));
  return g;
}
export function llave({ color = 'metal' } = {}) {
  const g = new THREE.Group(), P = 1 / 16, m = material(color);
  g.add(pieza(1.5 * P, 1.5 * P, 10 * P, m, 0, 0, 4 * P));
  g.add(pieza(1.5 * P, 4 * P, 1.5 * P, m, 0, 1.25 * P, 9.5 * P), pieza(1.5 * P, 4 * P, 1.5 * P, m, 0, 1.25 * P, 7.25 * P));
  return g;
}

// ---------------------------------------------------------------- botones y teclas (en el mundo, no en la pantalla)
// Un botón de cubos: una base oscura y un capuchón de color que se hunde al pulsarlo y vuelve con un rebote.
// ancho, fondo: en bloques; alto: lo que sobresale. La cara de abajo de la base, en y = 0 de raiz.
export function boton3d({ color = 'rojo', ancho = 1, fondo = 1, alto = 0.35, base = 'grafito' } = {}) {
  const raiz = new THREE.Group();
  const b = pieza(ancho + 0.12, 0.2, fondo + 0.12, material(base), 0, 0.1, 0); raiz.add(b);
  const cap = pieza(ancho, alto, fondo, material(color), 0, 0.2 + alto / 2, 0); raiz.add(cap);
  const y0 = cap.position.y;
  const yo = {
    raiz, cap, alto: 0.2 + alto,
    // se hunde 0,08 s antes de T, toca fondo en T y vuelve con un rebote; baja: lo que se hunde (de su alto)
    pulsa(t, T, { baja = 0.75 } = {}) { cap.position.y = y0 - alto * baja * hundido(t, T); return yo; },
  };
  return yo;
}
// lo hundida que está una tecla pulsada en T (0 a 1): baja en 0,08 s, se queda 0,06 y vuelve con un rebote
export function hundido(t, T) {
  const a = t - T;
  if (a < -0.08 || a > 0.45) return 0;
  if (a < 0) return 1 + a / 0.08;
  if (a < 0.06) return 1;
  const v = a - 0.06; return Math.max(0, Math.exp(-v * 10) * Math.cos(v * 22));
}
// Un teclado de cubos: una placa oscura y filas de teclas. cols × filas teclas de 'tecla' bloques con 'hueco' entre ellas.
// especiales: { 'fila,col': { color, ancho } } (una tecla de otro color o más ancha: intro, espacio). La cara de abajo
// en y = 0, centrado. pulsa(t, [[T, fila, col], ...]): cada tecla se hunde en su T (escribir es una lista de esas).
export function teclado({ cols = 10, filas = 3, tecla = 0.8, hueco = 0.2, color = 'hueso', base = 'grafito', especiales = {} } = {}) {
  const raiz = new THREE.Group(), paso = tecla + hueco, an = cols * paso + hueco, fo = filas * paso + hueco;
  raiz.add(pieza(an, 0.3, fo, material(base), 0, 0.15, 0));
  const teclas = [];
  for (let f = 0; f < filas; f++) {
    const fila = [];
    for (let c = 0; c < cols; c++) {
      const e = especiales[`${f},${c}`], w = e?.ancho ?? 1;
      if (e?.no) { fila.push(null); continue; }
      const b = boton3d({ color: e?.color ?? color, ancho: tecla * w + hueco * (w - 1), fondo: tecla, alto: 0.25, base });
      b.raiz.position.set(-an / 2 + hueco + c * paso + (tecla * w + hueco * (w - 1)) / 2, 0.12, -fo / 2 + hueco + f * paso + tecla / 2);
      raiz.add(b.raiz); fila.push(b);
    }
    teclas.push(fila);
  }
  const yo = {
    raiz, teclas, ancho: an, fondo: fo,
    pulsa(t, lista = []) {
      for (const fila of teclas) for (const b of fila) if (b) b.pulsa(t, -10);
      for (const [T, f, c] of lista) { const b = teclas[f]?.[c]; if (b && Math.abs(t - T) < 0.5) b.cap.position.y = Math.min(b.cap.position.y, 0.2 + 0.125 - 0.25 * 0.75 * hundido(t, T)); }
      return yo;
    },
  };
  return yo;
}

// ---------------------------------------------------------------- la casa (una casa de maqueta, por piezas)
// Se construye en una obra, en este orden: el zócalo en espiral, el suelo, las paredes por capas (con las
// esquinas de otro tono, las ventanas de cristal y el hueco de la puerta), el tejado a dos aguas en filas que van y
// vuelven, el relleno del hastial y la chimenea, que cae la última de un golpe.
// ancho, fondo: bloques de la planta (impares); alto: capas de pared. T0..T1: cuándo se construye.
// Devuelve { golpe (el bloque de la chimenea que cierra), Tgolpe, chimenea: [x, y, z], interior }.
export function casa(obra, { ancho = 7, fondo = 5, alto = 3, T0 = 0.1, T1 = 2.7, base = 'piedra', pared = 'crema', esquina = 'arena',
  tejado = 'coral', ventana = 'cristal', chimeneaX = 2, conChimenea = true } = {}) {
  const ax = (ancho - 1) / 2, az = (fondo - 1) / 2, D = T1 - T0, at = (k) => T0 + D * k;
  const puerta = (x, y, z) => x === 0 && z === az && (y === 1 || y === 2);
  const vent = (x, y, z) => y === 2 && ((z === az && Math.abs(x) === ax - 1) || (Math.abs(x) === ax && z === 0));
  const capa = (y, tipoDe) => anillo(-ax, -az, ax, az, y, y).filter(([x, , z]) => !puerta(x, y, z)).map(([x, , z]) => obra.pon(tipoDe(x, y, z), x, y, z));
  obra.programa(capa(0, () => base), at(0), at(0.15), 'abajo', { angulo: 2.55 });
  const suelo = []; for (let z = -az + 1; z <= az - 1; z++) for (let x = -ax + 1; x <= ax - 1; x++) suelo.push(obra.pon(pared, x, 0, z));
  obra.programa(suelo, at(0.11), at(0.21), 'centro');
  for (let y = 1; y <= alto; y++) {
    const l = capa(y, (x, yy, z) => (Math.abs(x) === ax && Math.abs(z) === az) ? esquina : vent(x, yy, z) ? ventana : pared);
    obra.programa(l, at(0.19 + (y - 1) * 0.12), at(0.31 + (y - 1) * 0.12), 'abajo', { angulo: 2.55 + y * 1.2 });
  }
  // el tejado: filas que vuelan un bloque por cada lado y suben de una en una
  const t0 = 0.19 + alto * 0.12, filas = az + 2, paso = (0.9 - t0) / filas;
  for (let k = 0; k < filas; k++) {
    const zs = k < filas - 1 ? [az + 1 - k, -(az + 1 - k)] : [0], y = alto + k, lista = [];
    const xs = []; for (let x = -ax - 1; x <= ax + 1; x++) xs.push(x); if (k % 2) xs.reverse();
    for (const x of xs) for (const z of zs) if (!(z === 0 && k < filas - 1)) lista.push(obra.pon(conChimenea && k === filas - 1 && x === chimeneaX ? base : tejado, x, y, z));
    if (k > 0 && k < filas - 1) for (const x of [-ax, ax]) for (let z = -(az - k); z <= az - k; z++) lista.push(obra.pon(pared, x, y, z));
    obra.programa(lista, at(t0 + k * paso), at(t0 + (k + 0.9) * paso), 'lista');
  }
  let golpe = null, chimenea = null;
  if (conChimenea) {
    const yC = alto + filas;
    const medio = obra.pon(base, chimeneaX, yC, 0, { T: at(0.93) });
    golpe = obra.golpe(obra.pon(base, chimeneaX, yC + 1, 0), T1);
    chimenea = [chimeneaX, yC + 2, 0]; void medio;
  }
  return { golpe, Tgolpe: T1, chimenea, ventana, hueco: { ancho: ancho - 2, fondo: fondo - 2, alto } };
}
// El interior de una casa (para que las ventanas no dejen ver el otro lado) y su luz cálida al encenderse.
// Se pone en la escena con la posición de la obra. enciende(k): 0 apagada, 1 encendida.
export function interior(scene, obra, hueco) {
  const m = new THREE.MeshStandardMaterial({ color: 0x6b5446, roughness: 0.9, side: THREE.BackSide, emissive: new THREE.Color(0xff9a3a), emissiveIntensity: 0 });
  const caja = new THREE.Mesh(new THREE.BoxGeometry(hueco.ancho - 0.04, hueco.alto - 0.02, hueco.fondo - 0.04), m);
  caja.position.set(0, 1 + hueco.alto / 2, 0); obra.grupo.add(caja);
  const luz = new THREE.PointLight(0xffa748, 0, 6.5, 1.2); luz.position.set(0, 2.4, 0.4); obra.grupo.add(luz);
  return { caja, luz, enciende(k) { m.emissiveIntensity = k * 0.7; luz.intensity = k * 9; caja.visible = true; } };
}

// ---------------------------------------------------------------- pantalla (monitor, móvil, tele, cajero)
// Un marco de color liso con la arista redondeada y una pantalla que brilla sola (no le afecta la luz). Lo que se
// dibuja en ella va en unidades de 16 por bloque (como antes), pero se pinta a 4 veces esa resolución: letra limpia.
//   pie: 'monitor' (con su pie), 'no' (móvil o tablet: se sostiene o se tumba), 'tele' (patas cortas)
//   dibuja((g, w, h, ui) => { ui.fondo('#1c2a44'); ui.texto('Hola', 2, 2, 1, '#fff'); ui.barra(2, 12, 28, 3, 0.6, 'menta'); })
export function pantalla({ ancho = 3, alto = 2, marco = 'grafito', pie = 'monitor', px = 16, nitidez = 4 } = {}) {
  const raiz = new THREE.Group();
  const W = Math.round(ancho * px), H = Math.round(alto * px), S = nitidez;
  const cv = document.createElement('canvas'); cv.width = W * S; cv.height = H * S;
  const g = cv.getContext('2d'), tx = aTextura(cv, true);
  const mMarco = material(marco), b = 0.16;
  const caja = new THREE.Mesh(cajaR(ancho + 2 * b, alto + 2 * b, 0.28), mMarco);
  caja.castShadow = caja.receiveShadow = true; raiz.add(caja);
  const cristal = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false }));
  cristal.position.z = 0.142; raiz.add(cristal);
  if (pie === 'monitor') {
    const cuello = new THREE.Mesh(cajaR(0.3, 0.8, 0.3), mMarco); cuello.position.set(0, -alto / 2 - 0.45, -0.05);
    const base = new THREE.Mesh(cajaR(1.4, 0.16, 0.8), mMarco); base.position.set(0, -alto / 2 - 0.86, 0);
    for (const m of [cuello, base]) { m.castShadow = m.receiveShadow = true; raiz.add(m); }
  } else if (pie === 'tele') {
    for (const sx of [-1, 1]) { const p = new THREE.Mesh(cajaR(0.16, 0.42, 0.26), mMarco); p.position.set(sx * (ancho / 2 - 0.3), -alto / 2 - 0.32, 0); p.castShadow = true; raiz.add(p); }
  }
  const sobreSuelo = pie === 'monitor' ? alto / 2 + 0.94 : pie === 'tele' ? alto / 2 + 0.53 : alto / 2 + b;
  let fam = LETRA;
  const fuente = (k, peso = 700) => `${peso} ${8 * k}px ${fam}`;
  const redondo = (x, y, w, h, r, c) => { g.fillStyle = col(c); g.beginPath(); g.roundRect(x, y, w, h, Math.min(r, h / 2, w / 2)); g.fill(); };
  const ui = {
    // la letra de lo que sigue: 'sans' (Inter Tight) o 'mono' (JetBrains Mono, para código y terminales)
    letra(f = 'sans') { fam = f === 'mono' ? LETRA_MONO : LETRA; },
    fondo(c) { g.fillStyle = col(c); g.fillRect(0, 0, W, H); },
    rect(x, y, w, h, c) { g.fillStyle = col(c); g.fillRect(x, y, w, h); },
    redondo,
    // texto con su esquina de arriba a la izquierda en (x, y); k: tamaño (k = 1 son 8 unidades de cuerpo)
    texto(s, x, y, k = 1, c = '#ffffff', peso = 700) { g.font = fuente(k, fam === LETRA_MONO ? 500 : peso); g.textBaseline = 'top'; g.fillStyle = col(c); g.fillText(s, x, y); },
    textoSombra(s, x, y, k = 1, c = '#ffffff') { ui.texto(s, x, y, k, c); },
    ancho: (s, k = 1) => { g.font = fuente(k, fam === LETRA_MONO ? 500 : 700); return g.measureText(s).width; },
    // un texto largo partido por palabras para que quepa en 'ancho' (nunca corta una palabra). Devuelve { lineas, alto, k }.
    parrafo(s, x, y, ancho, k = 1, c = '#ffffff', { interlinea = 10, alinea = 'izquierda' } = {}) {
      const palabras = String(s).split(/\s+/).filter(Boolean);
      while (k > 0.5 && Math.max(...palabras.map((p) => ui.ancho(p, k))) > ancho) k -= 0.1;
      const lineas = []; let cur = '';
      for (const p of palabras) { const prueba = cur ? cur + ' ' + p : p; if (cur && ui.ancho(prueba, k) > ancho) { lineas.push(cur); cur = p; } else cur = prueba; }
      if (cur) lineas.push(cur);
      lineas.forEach((l, i) => ui.texto(l, alinea === 'centro' ? x + (ancho - ui.ancho(l, k)) / 2 : x, y + i * interlinea * k, k, c));
      return { lineas, alto: lineas.length * interlinea * k, k };
    },
    // una barra de progreso redondeada, de 0 a 1
    barra(x, y, w, h, k, c = 'menta', fondo = '#ffffff22') {
      redondo(x, y, w, h, h / 2, fondo);
      const r = w * clamp(k); if (r > h * 0.3) redondo(x, y, Math.max(r, h), h, h / 2, c);
    },
    // un botón redondeado (pulsado: más oscuro y un poco más abajo)
    boton(x, y, w, h, c = 'petroleo', texto = '', pulsado = false) {
      const d = pulsado ? 0.6 : 0;
      if (!pulsado) redondo(x, y + 1, w, h, h * 0.3, '#00000033');
      redondo(x, y + d, w, h, h * 0.3, c);
      if (texto) { const k = h / 14; ui.texto(texto, x + (w - ui.ancho(texto, k)) / 2, y + d + (h - 8 * k * 0.74) / 2 - k, k, tintaSobre(c)); }
    },
    // el cursor que parpadea (por t)
    cursor(x, y, t, c = '#ffffff', k = 1) { if (Math.floor(t * 2.5) % 2 === 0) redondo(x, y, 4 * k, 7.5 * k, 0.8, c); },
  };
  const yo = {
    raiz, ancho, alto, W, H, ui, sobreSuelo,
    dibuja(f) { g.setTransform(S, 0, 0, S, 0, 0); g.clearRect(0, 0, W, H); fam = LETRA; f(g, W, H, ui); tx.needsUpdate = true; return yo; },
  };
  return yo.dibuja((g2, w, h, u) => u.fondo('#1d3440'));
}

// pinta un texto centrado en un lienzo, en una o varias líneas (\n), con la letra del look
function textoCentrado(g, s, W, H, { color, peso = 800, relleno = 0.8 } = {}) {
  const lineas = String(s).split('\n');
  let tam = H / lineas.length * 0.78;
  g.font = `${peso} ${tam}px ${LETRA}`;
  const ancho = Math.max(...lineas.map((l) => g.measureText(l).width));
  if (ancho > W * relleno) tam *= W * relleno / ancho;
  g.font = `${peso} ${tam}px ${LETRA}`; g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
  lineas.forEach((l, i) => g.fillText(l, W / 2, H / 2 + (i - (lineas.length - 1) / 2) * tam * 1.08 + tam * 0.04));
}

// ---------------------------------------------------------------- cartel (una tarjeta de pie con su poste)
// Una placa de color liso con la arista redondeada y el texto en la letra del look. ancho y alto en bloques.
export function cartel(texto = '', { ancho = 3, alto = 1.5, poste = 1.25, fondo = 'hueso', tinta = null, palo = 'nogal', px = 96 } = {}) {
  const raiz = new THREE.Group();
  const tabla = new THREE.Mesh(cajaR(ancho, alto, 0.16), material(fondo));
  tabla.position.y = poste + alto / 2; tabla.castShadow = tabla.receiveShadow = true; raiz.add(tabla);
  if (poste > 0) { const p = new THREE.Mesh(cajaR(0.14, poste + 0.2, 0.14), material(palo)); p.position.set(0, (poste + 0.2) / 2, -0.04); p.castShadow = true; raiz.add(p); }
  const W = Math.round(ancho * px), H = Math.round(alto * px);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), tx = aTextura(cv, true);
  const cara = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), new THREE.MeshStandardMaterial({ map: tx, transparent: true, roughness: 0.8 }));
  cara.position.set(0, poste + alto / 2, 0.082); raiz.add(cara);
  const yo = {
    raiz, texto: null,
    pon(s) {
      if (s === yo.texto) return yo; yo.texto = s;
      g.clearRect(0, 0, W, H); textoCentrado(g, s, W, H * 0.8, { color: col(tinta ?? tintaSobre(fondo)) });
      g.translate(0, 0); tx.needsUpdate = true; return yo;
    },
  };
  return yo.pon(texto);
}

// ---------------------------------------------------------------- etiqueta (una pastilla que mira a la cámara)
// Un rótulo limpio: la letra del look sobre una pastilla de color con una sombra suave debajo.
//   alto: lo que mide en el mundo la pastilla (en bloques); fondo: su color; color: la tinta (sin dar: la que se lee)
// La etiqueta se apoya por abajo en su posición (sprite.center = abajo en el medio).
export function etiqueta(texto = '', { alto = 0.9, color = null, fondo = 'hueso', borde = null, peso = 800 } = {}) {
  const mat = new THREE.SpriteMaterial({ transparent: true, depthWrite: false, toneMapped: false });
  const sp = new THREE.Sprite(mat); sp.center.set(0.5, 0); sp.renderOrder = 5;
  const yo = {
    sprite: sp, raiz: sp, texto: null,
    pon(s) {
      if (s === yo.texto) return yo; yo.texto = s;
      const T = 120, pad = T * 0.5, sombra = 14;
      const cv0 = document.createElement('canvas').getContext('2d'); cv0.font = `${peso} ${T}px ${LETRA}`;
      const w = Math.ceil(cv0.measureText(s).width + 2 * pad + 2 * sombra), h = Math.ceil(T * 1.5 + 2 * sombra);
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d');
      const bw = w - 2 * sombra, bh = h - 2 * sombra;
      g.save(); g.shadowColor = 'rgba(30,20,10,0.28)'; g.shadowBlur = sombra; g.shadowOffsetY = sombra * 0.4;
      g.fillStyle = col(fondo); g.beginPath(); g.roundRect(sombra, sombra * 0.6, bw, bh, bh / 2); g.fill(); g.restore();
      if (borde) { g.strokeStyle = col(borde); g.lineWidth = 6; g.beginPath(); g.roundRect(sombra + 3, sombra * 0.6 + 3, bw - 6, bh - 6, bh / 2); g.stroke(); }
      g.font = `${peso} ${T}px ${LETRA}`; g.fillStyle = col(color ?? tintaSobre(fondo)); g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(s, w / 2, sombra * 0.6 + bh / 2 + T * 0.05);
      if (mat.map) mat.map.dispose();
      mat.map = aTextura(cv, true); mat.needsUpdate = true;
      const esc = alto / bh; sp.scale.set(w * esc, h * esc, 1);
      return yo;
    },
  };
  return yo.pon(texto);
}
export { azar };
