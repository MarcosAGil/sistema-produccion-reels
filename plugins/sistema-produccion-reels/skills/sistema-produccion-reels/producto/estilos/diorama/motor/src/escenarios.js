// Bloques de mundo ya montados con el kit: son la manera de componer un sitio, no temas. Cada uno devuelve el bloque
// (B, con sus medidas), su grupo y los sitios útiles para colocar cosas encima. En un vídeo se usan tal cual, o se
// copian al proyecto y se cambian (un parque en vez de un jardín, una plaza en vez de una calle).
import * as THREE from 'three';
import { diorama } from './bloque.js';
import { CAPAS, crearMateriales, mat } from './materiales.js';
import { arbol, arbusto, pino, rocas } from './naturaleza.js';
import { valla } from './edificios.js';
import { agua } from './agua.js';
import { caja, en } from './formas.js';
import { farola } from './objetos.js';

// un trozo de jardín: césped a rayas, un árbol, setos y una valla al fondo
export function jardin({ ancho = 12, fondo = 8, alto = 3, arboles = true, seed = 1 } = {}) {
  const B = diorama({ ancho, fondo, alto, capas: CAPAS.suelo, superficie: 'cesped', seed });
  const g = new THREE.Group(); g.add(B.grupo);
  if (arboles) {
    g.add(arbol({ x: -ancho / 2 + 1.6, z: -fondo + 1.5, alto: 4.2, copa: 1.3, seed: 3 + seed, hojasN: 1600 }));
    g.add(arbusto({ x: ancho / 2 - 1.1, z: -fondo + 0.9, r: 0.55, seed: 21 + seed }), arbusto({ x: ancho / 2 - 2.3, z: -fondo + 0.8, r: 0.42, seed: 23 + seed }));
    g.add(valla(-ancho / 2 + 0.1, ancho / 2 - 0.1, -fondo + 0.12));
  }
  return { grupo: g, B, libre: { x0: -ancho / 2 + 0.5, x1: ancho / 2 - 0.5, z0: -fondo + 2.2, z1: -0.4 } };
}

// un trozo de calle: calzada de asfalto con su línea, acera de baldosa con bordillo al fondo y una farola
//   la calzada va a lo ancho (x); acera: su fondo en metros; cebra: un paso de peatones en x
export function calle({ ancho = 14, fondo = 8, alto = 2.5, acera = 2.6, cebra = null, farolas = true, seed = 1 } = {}) {
  const M = crearMateriales();
  const B = diorama({ ancho, fondo, alto, capas: CAPAS.calle, superficie: 'asfalto', seed });
  const g = new THREE.Group(); g.add(B.grupo);
  const za = -fondo + acera, h = 0.15;
  const ac = caja(ancho, h, acera, M.acera, 1.2); ac.material = [M.hormigon, M.hormigon, M.acera, M.hormigon, M.hormigon, M.hormigon];
  g.add(en(ac, 0, h / 2, -fondo + acera / 2));
  g.add(en(caja(ancho, h + 0.02, 0.16, M.hormigon, 1), 0, h / 2 + 0.01, za + 0.08));
  const blanco = mat.pintura(0xf2f0ea), zc = (za + 0) / 2;
  for (let x = -ancho / 2 + 0.6; x < ancho / 2 - 1.5; x += 4.5) g.add(en(caja(3, 0.012, 0.15, blanco), x + 1.5, 0.006, zc));
  if (cebra !== null) for (let i = 0; i < 6; i++) g.add(en(caja(0.5, 0.012, -za - 0.6, blanco), cebra - 2.5 + i, 0.006, za / 2));
  if (farolas) for (const x of [-ancho / 2 + 2, ancho / 2 - 3]) { const f = farola(); f.position.set(x, h, za + 0.4); f.rotation.y = 0; g.add(f); }
  return { grupo: g, B, acera: { x0: -ancho / 2, x1: ancho / 2, z0: -fondo, z1: za, y: h }, calzada: { x0: -ancho / 2, x1: ancho / 2, z0: za, z1: 0, centro: zc } };
}

// un trozo de mar con su playa: el fondo baja hacia el corte; el agua se ve por arriba y por el corte
//   hondo: la profundidad junto al corte (m); playa: los metros de arena seca al fondo
export function mar({ ancho = 14, fondo = 10, hondo = 3, playa = 3, tipo = 'mar', seed = 1 } = {}) {
  const orilla = -fondo + playa;
  const relieve = (x, z) => { const u = (z - orilla) / (0 - orilla); return z < orilla ? 0.25 + (orilla - z) * 0.05 : -hondo * Math.pow(Math.max(0, u), 0.7) + Math.sin(x * 0.7 + z * 0.5) * 0.08 * u + 0.25 * (1 - Math.min(1, u * 6)); };
  const B = diorama({ ancho, fondo, alto: hondo + 1.6, capas: CAPAS.playa, superficie: 'arena', relieve, seed });
  const g = new THREE.Group(); g.add(B.grupo);
  const A = agua({ x0: -ancho / 2, x1: ancho / 2, z0: -fondo, z1: 0, suelo: relieve, tipo, caras: ['delante', 'derecha', 'izquierda'] });
  A.set(0); g.add(A.grupo);
  g.add(rocas({ zona: { x0: -ancho / 2 + 0.5, x1: ancho / 2 - 0.5, z0: orilla, z1: -0.5 }, altura: relieve, n: 18, tam: [0.15, 0.5], seed: 7 + seed }));
  return { grupo: g, B, agua: A, nivel: 0, arena: { x0: -ancho / 2, x1: ancho / 2, z0: -fondo, z1: orilla - 0.3 }, relieve };
}

// un trozo de monte: una ladera con prado abajo, roca arriba y nieve en la cumbre, y pinos en lo bajo
//   cumbre: la altura de la cima (m); [cx, cz]: dónde está la cima
export function monte({ ancho = 14, fondo = 10, cumbre = 9, cx = 1.5, cz = -6, alto = 3, pinos = 9, seed = 1 } = {}) {
  const relieve = (x, z) => {
    const d = Math.hypot((x - cx) / (ancho * 0.42), (z - cz) / (fondo * 0.55));
    const pico = cumbre * Math.exp(-d * d * 2.2) * (1 + Math.sin(x * 1.3 + z * 0.9) * 0.06 + Math.sin(x * 3.1 - z * 2.3) * 0.03);
    return pico + 0.25 * Math.sin(x * 0.5) * Math.cos(z * 0.6);
  };
  const B = diorama({ ancho, fondo, alto, capas: CAPAS.monte, superficie: 'ladera', relieve, seed });
  const g = new THREE.Group(); g.add(B.grupo);
  let k = 0;
  for (let i = 0; i < 80 && k < pinos; i++) {
    const r = (n) => { const v = Math.sin((i + 1) * 91.7 * n + seed) * 43758.5; return v - Math.floor(v); };
    const x = -ancho / 2 + 0.8 + r(1) * (ancho - 1.6), z = -fondo + 0.8 + r(2) * (fondo - 1.6), y = relieve(x, z);
    if (y > 2.4 || y < 0.1) continue;
    g.add(pino({ x, z, y: y - 0.05, alto: 1.6 + r(3) * 1.4, seed: i + seed })); k++;
  }
  g.add(rocas({ zona: { x0: -ancho / 2 + 0.5, x1: ancho / 2 - 0.5, z0: -fondo + 0.5, z1: -0.5 }, altura: relieve, n: 26, tam: [0.2, 0.7], seed: 5 + seed, tono: '#7d7770' }));
  return { grupo: g, B, relieve, cima: [cx, relieve(cx, cz), cz] };
}
